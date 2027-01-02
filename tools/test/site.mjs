// The docs site (site/, npm run site) stays in step with Storybook: both are made from the same .mdx pages,
// stories and types, and this fails a change that would leave the site behind.
// Before a browser: every block the pages import from Storybook has a version on the site (site/src/blocks.tsx),
// every component, block and pattern folder has a page, and every component's props can be read from its types.
// Then it builds the site and opens every page in a browser: the page draws its title and its examples with no
// error, every link to another page of the site leads to one, and no Storybook address is left unanswered. The
// site's own frame passes axe's WCAG 2.2 AA checks in every theme and doesn't scroll sideways at 320px (the
// stories inside the pages are Storybook's check's: tools/test/storybook.mjs).
//   node tools/test/site.mjs
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { ENGINE, PROJECT, PAGES, FOLDERS, browser, done, fail, inParallel, onlyComponents, openUrl, sitePageKey, read, report, tokens } from './lib.mjs';
import { parts, sitePages, storyIdPart } from '../site/pages.mjs';
import { LANGUAGES, siteRoutes, siteSections } from '../site/head.mjs';
import { REDIRECTS } from '../site/host.mjs';
import { componentProps } from '../site/props.mjs';
import { usedUtilities } from '../site/vite.config.mjs';
import { components } from '../build/registry.mjs';
import { proseTags } from '../../site/src/prose.ts';

// What sticks out past the right edge of a 320px screen, outside anything that scrolls by itself: the failure names it,
// since it can show in one browser only (WebKit's /foundations/colors, 282px wider, Cross-browser on 28 Nov 2026).
const STICKS_OUT = () => {
  const name = (e) => e.tagName.toLowerCase() + (e.id ? `#${e.id}` : '') + [...e.classList].slice(0, 2).map((c) => `.${c}`).join('');
  const out = [...document.querySelectorAll('body *')].filter((e) => {
    const r = e.getBoundingClientRect();
    if (!r.width || r.right <= document.documentElement.clientWidth + 1 || getComputedStyle(e).position === 'fixed') return false;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return false;
    return true;
  });
  // The outermost ones: their children stick out because they do.
  const say = (list) => list.slice(0, 3).map((e) => `${[e.parentElement, e].filter((x) => x && x !== document.body).map(name).join(' > ')} (${Math.round(e.getBoundingClientRect().width)}px)`).join(', ');
  const outer = out.filter((e) => !out.includes(e.parentElement));
  if (outer.length) return say(outer);
  // None is past the edge in the layout (WebKit's /foundations/colors-and-themes on 29 Nov 2026 named nothing): name the widest
  // boxes instead, scrolled ones too, so the report still says where to look.
  const widest = [...document.querySelectorAll('body *')].filter((e) => e.scrollWidth > document.documentElement.clientWidth)
    .sort((a, b) => b.scrollWidth - a.scrollWidth).filter((e, i, all) => !all.slice(0, i).some((p) => p.contains(e) && p.scrollWidth === e.scrollWidth));
  return widest.length ? 'nothing past the edge; widest content: ' + widest.slice(0, 3).map((e) => `${name(e)} (${e.scrollWidth}px)`).join(', ') : 'nothing wider than the screen inside the page; the page itself is';
};

// An example squeezed until it can't be read, in the page (a frame lays itself out): a short word broken across lines,
// a field too narrow to type in, a Do or Don't with nothing to see. DescriptionList's Do and Don't stood a letter a
// line, and Skeleton's Don't was blank, because their stage takes its content's width and theirs was 0 (22 December
// 2026). A story about long text or overflow is narrow on purpose, and hyphenated text breaks where a dictionary says.
const SQUEEZED = () => {
  const out = [];
  // What is off the screen is laid out too, or its words measure as nothing.
  const all = document.createElement('style');
  all.textContent = '#article [data-site-demo] :not([hidden]) { content-visibility: visible !important; }';
  document.head.append(all);
  // Text kept for screen readers sits in a box a pixel wide.
  const forReaders = (e) => { for (let x = e; x && !x.matches('[data-site-demo]'); x = x.parentElement) if (x.clientWidth <= 1 && getComputedStyle(x).position === 'absolute') return true; return false; };
  const seen = (e) => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.getBoundingClientRect().height > 0 && !e.closest('[inert]:not([data-site-demo])') && !forReaders(e);
  for (const demo of document.querySelectorAll('#article [data-site-demo]')) {
    const figure = demo.closest('.sb-dodont__item');
    const name = figure ? figure.querySelector('.sb-dodont__caption')?.textContent.slice(0, 50) : demo.closest('section')?.querySelector('h3')?.textContent || 'the first example';
    if (!figure && /long|overflow|stress|narrow/i.test(name)) continue;
    const say = (what) => out.push(`"${name}": ${what}`);
    if (figure && ![...demo.querySelectorAll('*')].some((e) => { const r = e.getBoundingClientRect(); return r.width > 24 && r.height > 3 && seen(e); })) say('nothing to see');
    for (const e of demo.querySelectorAll('textarea, input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="hidden"])')) {
      const w = e.getBoundingClientRect().width;
      if (w > 1 && w < 30 && seen(e)) say(`a field ${Math.round(w)}px wide`);
    }
    const walk = document.createTreeWalker(demo, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const n = /** @type {Text} */ (walk.currentNode), p = n.parentElement;
      if (!n.data.trim() || p.closest('code, pre, style, svg') || getComputedStyle(p).hyphens === 'auto') continue;
      const cut = [...n.data.matchAll(/[\p{Script=Latin}\p{N}]{3,12}(?=[.,:;!?)]*(?:\s|$))/gu)].filter((m) => /[\s(]/.test(n.data[m.index - 1] ?? ' ')).find((m) => {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        return new Set([...r.getClientRects()].filter((x) => x.width > 0.5).map((x) => Math.round(x.top / 4))).size > 1;
      });
      if (cut && seen(p)) { say(`"${cut[0]}" broken across lines`); break; }
    }
  }
  all.remove();
  return out;
};

const R = [];
const t = (name, ok, detail) => { R.push({ name, ok: !!ok, detail }); return !!ok; };

// ── Without a browser ──────────────────────────────────────────────────────────────────────────────────────────
// The site keeps the utility classes its pages use, a breakpoint's too: 2xl:flex is .\32 xl\:flex in the CSS.
{
  const kept = usedUtilities('.\\32 xl\\:flex { display: flex; }\n.\\32 xs\\:p-2 { padding: 0; }\n.md\\:flex { display: flex; }', new Set(['2xl:flex', 'md:flex']));
  t('the site keeps a used utility class whose name starts with a digit (2xl:flex) and drops an unused one', kept.includes('32 xl') && kept.includes('md\\:flex') && !kept.includes('32 xs'), kept);
}
// A <Name> in prose is text, but one in a code span stays as written: a span of two backticks, and one that goes on
// to the next line, too.
{
  const md = 'Use <Avatar> or `<Avatar>`, `` <Badge>`x` `` and `<Card\n  padded>`.\n\n<b>bold</b> <kbd>K</kbd>';
  const out = proseTags(md, false);
  t('the site writes a component name in prose as text, and leaves code spans, of any backticks and lines, as they are',
    out === 'Use &lt;Avatar> or `<Avatar>`, `` <Badge>`x` `` and `<Card\n  padded>`.\n\n<b>bold</b> <kbd>K</kbd>', out);
}
// A README's token table ends right above "<!-- token-table:end -->", which Markdown drew as an empty last row (a row
// with no cells on a phone, axe's aria-required-children); and "https://" in quotes became a link to https://%22.
{
  const md = '| a | b | c |\n| - | - | - |\n| 1 | 2 | 3 |\n<!-- token-table:end -->\n\nSuch as "https://", or https://example.com. `<!-- kept -->`';
  const out = proseTags(md, false);
  t('the site leaves out an HTML comment under a table, keeps a scheme alone as text, and leaves code spans as they are',
    out === '| a | b | c |\n| - | - | - |\n| 1 | 2 | 3 |\n\nSuch as "https:\\/\\/", or https://example.com. `<!-- kept -->`', out);
}
// The frame's icons are copies (site/src/icons.ts), so they don't bring every icon with them: each still draws what
// src/material's icon of that name does.
{
  const ICON = /^export const (\w+): IconData = \{ name: ["'](\w+)["'], d: ["']([^"']+)["'] \};/gm;
  const own = [...read('site/src/icons.ts').matchAll(ICON)];
  const material = new Map();
  for (const f of fs.readdirSync(path.join(PROJECT, 'src', 'material', 'part'))) for (const m of fs.readFileSync(path.join(PROJECT, 'src', 'material', 'part', f), 'utf8').matchAll(ICON)) material.set(m[2], m[3]);
  const differ = own.filter((m) => material.get(m[2]) !== m[3]).map((m) => m[2]);
  t(`the site's ${own.length} frame icons draw what src/material's do`, own.length > 0 && !differ.length, `${differ.join(', ')}: copy the drawing again from src/material/part`);
}
const pages = sitePages(PROJECT);
// Each of the site's other languages has every phrase the site says (site/src/words.ts), with the same {values} in it,
// and none it no longer says; the words it gives the search are for pages there are.
{
  const said = new Set(siteSections(PROJECT).flatMap((s) => [s.label, s.lead]).concat(pages.flatMap((p) => [p.section, p.group]),
    ['Phone', 'Tablet', 'Desktop', 'Alpha', 'Beta', 'Deprecated', 'Showcase', 'About'],
    tokens().color.themes.filter((x) => x.id.endsWith('-light')).map((x) => x.name.replace(/ Light$/, '')),
    siteRoutes(PROJECT).filter((r) => r.language === 'en' && ['/', '/showcase'].includes(r.path)).map((r) => r.description)).filter(Boolean));
  for (const f of /** @type {string[]} */ (fs.readdirSync(path.join(PROJECT, 'site', 'src'), { recursive: true })).filter((f) => /\.tsx?$/.test(f))) {
    // Each phrase in a call of say(): one, or the two of a condition. A comparison's own text isn't said.
    for (const [, call] of read(`site/src/${f}`).matchAll(/\bsay\(((?:[^()']|'[^']*')*)/g)) {
      for (const [, phrase] of call.replace(/===\s*'[^']*'/g, '').matchAll(/'([^']+)'/g)) said.add(phrase);
    }
  }
  const values = (x) => [...x.matchAll(/\{\w+\}/g)].map(String).sort().join();
  const places = new Set(pages.map((p) => p.path));
  for (const { id } of LANGUAGES.filter((l) => l.id !== 'en')) {
    const { words, search } = JSON.parse(read(`site/content/${id}.json`));
    const wrong = [...[...said].filter((p) => !words[p]).map((p) => `no "${p}"`), ...Object.keys(words).filter((p) => !said.has(p)).map((p) => `"${p}" is said nowhere`),
      ...Object.entries(words).filter(([p, w]) => values(p) !== values(w)).map(([p]) => `"${p}" has other {values}`), ...Object.keys(search).filter((p) => !places.has(p)).map((p) => `search words for ${p}, which is no page`)];
    t(`site/content/${id}.json has each of the site's ${said.size} phrases`, !wrong.length, wrong.slice(0, 8).join('; '));
  }
}
const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(path.join(dir, e.name), out); else if (/\.(mdx|tsx)$/.test(e.name)) out.push(path.join(dir, e.name));
  }
  return out;
};
// The names the pages and the docs' helpers import from Storybook's blocks, and the ones the site exports.
const used = new Map();
for (const f of [...walk(path.join(PROJECT, 'docs')), ...walk(path.join(PROJECT, 'src'))]) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/import \{([^}]*)\} from '@storybook\/addon-docs\/blocks'/g)) {
    for (const n of m[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean)) if (!used.has(n)) used.set(n, path.relative(PROJECT, f));
  }
}
const blocks = read('site/src/blocks.tsx');
const have = new Set([...blocks.matchAll(/^export (?:function|const) (\w+)/gm), ...[...blocks.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((x) => [0, x.trim()]))].map((m) => m[1]));
const missing = [...used].filter(([n]) => !have.has(n));
t(`the site has each of the ${used.size} Storybook blocks the pages use`, !missing.length,
  missing.map(([n, f]) => `${n} (${f})`).join(', ') + ': add it to site/src/blocks.tsx, so the site can draw the page');

const paged = new Set(pages.map((p) => p.file));
const folders = FOLDERS.flatMap((d) => fs.readdirSync(path.join(PROJECT, 'src', d), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `src/${d}/${e.name}/${e.name}.mdx`));
const unpaged = folders.filter((f) => !paged.has(f));
t(`each of the ${folders.length} component, block and pattern folders has a page on the site`, !unpaged.length,
  `no page for ${unpaged.join(', ')}: the folder needs its <Name>.mdx with a <Meta of={…} />`);

const props = await componentProps([...components(PROJECT), ...parts(PROJECT)], PROJECT);
const propless = pages.filter((p) => p.component && read(p.file).includes('<Controls') && !props[p.component]?.length).map((p) => p.component);
t('each component page with a props table has props the site can read from the types', !propless.length,
  `nothing read for ${propless.join(', ')}: tools/site/props.mjs found no exported component with props in its <Name>.tsx`);

// ── The built site, in a browser ───────────────────────────────────────────────────────────────────────────────
// Into the check's own folder, so a site someone built stays as it is, and as a development build either way the check
// runs (alone or under Vitest), so React reports invalid markup and unknown tags as errors the pages are held to.
const out = fs.mkdtempSync(path.join(PROJECT, '.test-tmp-site-'));
// The address it's built for, as SERUPA_SITE_URL gives it where the site goes live: in its canonical links and sitemap.
const SITE_URL = 'https://serupa.test';
const clear = () => fs.rmSync(out, { recursive: true, force: true });
process.on('exit', clear);
const built = spawnSync(process.execPath, [path.join(PROJECT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--config', path.join(PROJECT, 'tools', 'site', 'vite.config.mjs'), '--outDir', out, '--emptyOutDir', '--logLevel', 'error'],
  { cwd: PROJECT, encoding: 'utf8', env: { ...process.env, NODE_ENV: 'development', SERUPA_SITE_URL: SITE_URL } });
if (!t('the site builds (npm run build-site)', built.status === 0, (built.stderr || built.stdout || '').trim().split('\n').slice(0, 12).join('\n')) || !fs.existsSync(path.join(out, 'index.html'))) {
  clear();
  done(report('Docs site', R));
  fail('The site did not build, so its pages can\'t be opened.');
}

// The site keeps only the utility classes its sources name (tools/site/vite.config.mjs): every page is checked for a
// class utilities.css has that the built stylesheet lost, which would leave that part of the page unstyled.
const classesIn = (css) => new Set([...css.matchAll(/\.((?:\\.|[\w-])+)/g)].map((m) => m[1].replace(/\\(.)/g, '$1')));
const UTILITIES = classesIn(fs.readFileSync(path.join(PROJECT, 'src', 'styles', 'utilities.css'), 'utf8'));
const SHEETS = fs.readdirSync(path.join(out, 'assets')).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(out, 'assets', f), 'utf8'));
const STYLED = classesIn(SHEETS.join('\n'));
// Every page downloads the main stylesheet before it shows anything: with every utility class it was 2.4 MB.
const sheet = Math.max(...SHEETS.map((css) => Buffer.byteLength(css)));
t('the site\'s stylesheet is under 1 MB', sheet < 1024 * 1024, `it is ${(sheet / 1024 / 1024).toFixed(2)} MB`);
// Every page runs the main script before it answers a tap: importing the frame's dozen icons from src/material put
// all 4,000 in it (1.3 MB to 3.2 MB, 18 December 2026), because the Icons page loads that module whole.
const script = Math.max(...fs.readdirSync(path.join(out, 'assets')).filter((f) => /^index-.*\.js$/.test(f)).map((f) => fs.statSync(path.join(out, 'assets', f)).size));
t('the site\'s main script is under 1.6 MB', script < 1.6 * 1024 * 1024, `it is ${(script / 1024 / 1024).toFixed(2)} MB: look for a module it now imports whole`);

// Served as Cloudflare Pages serves it (tools/site/host.mjs): /a/b from a/b.html, the rewrites in _redirects (a
// story's frame is index.html), 404.html with a 404 for any other address, and the headers in _headers, the
// Content-Security-Policy among them, so a script or style the policy would block on the live site fails here.
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
const glob = (pattern) => new RegExp('^' + pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
/** @type {{ match: RegExp, headers: [string, string][] }[]} */
const headerRules = [];
for (const line of (fs.existsSync(path.join(out, '_headers')) ? fs.readFileSync(path.join(out, '_headers'), 'utf8') : '').split('\n')) {
  if (/^\S/.test(line)) headerRules.push({ match: glob(line.trim()), headers: [] });
  else if (line.trim() && headerRules.length) { const i = line.indexOf(':'); headerRules.at(-1).headers.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]); }
}
const rewrites = (fs.existsSync(path.join(out, '_redirects')) ? fs.readFileSync(path.join(out, '_redirects'), 'utf8') : '').split('\n')
  .map((l) => l.trim().split(/\s+/)).filter((l) => l[2] === '200').map(([from, to]) => ({ match: glob(from), to }));
const moved = new Map((fs.existsSync(path.join(out, '_redirects')) ? fs.readFileSync(path.join(out, '_redirects'), 'utf8') : '').split('\n').map((l) => l.trim().split(/\s+/)).filter((l) => l[2] === '301').map(([from, to]) => [from, to]));
const isFile = (f) => f.startsWith(out) && fs.existsSync(f) && fs.statSync(f).isFile();
// While true, the built files answer 404, as an old version's do once a new one is live, until the browser asks for a
// page again (which, on the host, would be the new version's, naming its own files).
let gone = false;
const server = http.createServer(async (req, res) => {
  const at = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/(.)\/$/, '$1');
  // The new version's page takes a moment to arrive, as it does from the host: the old page stays on screen meanwhile.
  if (gone && !at.startsWith('/assets/')) { gone = false; await new Promise((r) => setTimeout(r, 500)); }
  if (gone) {
    res.writeHead(404, { 'content-type': 'text/html' });
    fs.createReadStream(path.join(out, '404.html')).pipe(res);
    return;
  }
  if (moved.has(at)) { res.writeHead(301, { location: moved.get(at) }); res.end(); return; }
  const rewrite = rewrites.find((r) => r.match.test(at));
  const asked = rewrite ? rewrite.to : at;
  const f = [path.join(out, asked), path.join(out, asked + '.html'), path.join(out, asked, 'index.html')].find(isFile);
  const headers = { 'content-type': f ? TYPES[path.extname(f)] || 'application/octet-stream' : 'text/html' };
  for (const rule of headerRules) if (rule.match.test(at)) for (const [k, v] of rule.headers) headers[k.toLowerCase()] = v;
  res.writeHead(f ? 200 : 404, headers);
  fs.createReadStream(f ?? path.join(out, '404.html')).pipe(res);
}).listen(0);
const base = `http://127.0.0.1:${/** @type {import('node:net').AddressInfo} */ (server.address()).port}`;

// Each address has a page of its own, with the head a crawler or a link preview reads before any script runs.
const routes = siteRoutes(PROJECT);
const titles = new Map(routes.map((r) => [r.path, r.title]));
const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pageHtml = (r) => { const f = path.join(out, r.path === '/' ? 'index.html' : r.path.slice(1) + '.html'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; };
const headless = routes.filter((r) => {
  const html = pageHtml(r);
  return !html.includes(`<title>${esc(r.title)}</title>`) || !html.includes(`<meta name="description" content="${esc(r.description)}"`)
    || !html.includes(`<html lang="${r.language}"`) || !html.includes(`<link rel="canonical" href="${SITE_URL}${r.translated ? r.path : r.english}"`) || !html.includes(`<meta property="og:image" content="${SITE_URL}/og.png"`);
}).map((r) => r.path);
const jumpy = routes.filter((r) => {
  const font = pageHtml(r).match(/<link rel="preload" href="([^"]+)" as="font" type="font\/woff2" crossorigin/)?.[1];
  return !font || !fs.existsSync(path.join(out, font));
}).map((r) => r.path);
t('each page asks for its text font first, so its lines do not move as the font comes', !jumpy.length, `not asked for by ${jumpy.slice(0, 8).join(', ')}`);
t(`each of the ${routes.length} addresses has a page with its own title, description, canonical address and preview picture`, !headless.length,
  `missing or not its own for ${headless.slice(0, 8).join(', ')}`);
// A page that is gone leads to the one that took its place, in every language, and never hides a page there is.
{
  const there = new Set(routes.map((r) => r.path));
  const astray = [...moved].filter(([from, to]) => there.has(from) || !there.has(to.split('#')[0])).map(([from, to]) => `${from} → ${to}`);
  t(`the addresses of the ${Object.keys(REDIRECTS).length} pages that are gone lead to a page there is, in every language`, moved.size === Object.keys(REDIRECTS).length * LANGUAGES.length && !astray.length, astray.slice(0, 8).join(', ') || `${moved.size} rules in _redirects`);
  const res = await fetch(base + '/id/themes');
  t('/id/themes opens the showcase in Indonesian', res.status === 200 && new URL(res.url).pathname === '/id/showcase', `${res.status} ${res.url}`);
}
const sitemap = fs.existsSync(path.join(out, 'sitemap.xml')) ? fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8') : '';
// A page still in English in another language's part of the site is left out: the English address is the one to find.
const unmapped = routes.filter((r) => sitemap.includes(`<loc>${SITE_URL}${r.path}</loc>`) !== r.translated).map((r) => r.path);
const robots = fs.existsSync(path.join(out, 'robots.txt')) ? fs.readFileSync(path.join(out, 'robots.txt'), 'utf8') : '';
t('the sitemap lists every address with a text of its own, and robots.txt points to it', !unmapped.length && robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`),
  unmapped.length ? `missing from sitemap.xml, or there though still in English: ${unmapped.slice(0, 8).join(', ')}` : 'robots.txt has no Sitemap line');

// Each page's HTML holds the page itself (tools/site/prerender.mjs), so a visitor reads it before any script has run,
// and the browser takes it over rather than drawing it again (any mismatch is an error on the page, checked below).
const undrawn = routes.filter((r) => {
  const f = path.join(out, r.path === '/' ? 'index.html' : r.path.slice(1) + '.html');
  const html = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  return !/<div id="root"><div class="site/.test(html) || !/<h1[\s>]/.test(html);
}).map((r) => r.path);
t(`each of the ${routes.length} addresses has its page drawn in its HTML, with its title`, !undrawn.length, `empty or without an h1: ${undrawn.slice(0, 8).join(', ')}`);

// What a page logged as an error: its first line, and for a hydration mismatch the lines of React's diff after it
// (+ the client's, - the server's), so a failure names the text that differed rather than React's generic message.
const said = (text) => {
  const [first, ...rest] = text.split('\n');
  return /hydrat|didn't match/i.test(first) ? [first, ...rest.filter((l) => /^\s*[+-] /.test(l)).slice(0, 8).map((l) => l.trim())].join(' ') : first;
};
const b = await browser();
// The site's own pages, which no .mdx gives it: what Serupa is, and the patterns as screens.
const OWN = ['/about', '/showcase'];
const known = new Set(['/', ...pages.map((p) => p.path), ...['foundations', 'components', 'patterns', 'blocks', 'guides'].map((s) => '/' + s), ...OWN]);
const workers = await Promise.all(Array.from({ length: PAGES }, async () => {
  const context = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(said(String(e))));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(said(m.text())); });
  return { context, page, errors };
}));

// A page is ready once its article is there and no longer loading (or, for the front page and the indexes, its h1).
const ready = (page, doc) => page.waitForFunction((d) => document.documentElement.hasAttribute('data-site-live') && (d ? !!document.querySelector('#article:not([aria-busy]) h1') : !!document.querySelector('main h1')), doc, { timeout: 30000 }).then(() => '', (e) => String(e.message).split('\n')[0]);

/** The pages with a story that waits behind "Open the example", and how many each has. */
const heldPages = new Map();
// SERUPA_ONLY (run.mjs --since, a narrowed pull request or queue group): only the pages of the components, blocks and
// patterns it covers, as Storybook's check does; a change beyond their folders (site/, this check, shared code) leaves
// it unset and opens every page. Every page took 6 of the checks' 15 minutes in each run (16 Nov).
// A change to the site's own code (SERUPA_SITE_WHOLE, run.mjs) opens every page, whatever components it also covers.
const only = process.env.SERUPA_SITE_WHOLE ? null : onlyComponents();
const opened = only ? pages.filter((p) => only.has(sitePageKey(p.file))) : pages;
if (only) console.log(`Opening the ${opened.length} of ${pages.length} pages SERUPA_ONLY covers`);
await inParallel(opened, workers, async (p, w) => {
  w.errors.length = 0;
  const failed = await openUrl(w.page, base + p.path) || await ready(w.page, true);
  if (!t(`${p.path} opens (${p.file})`, !failed, failed)) return;
  // The stories wake a moment after the page (site/src/blocks.tsx), and a late error is still an error. The article is
  // there before the browser takes the page over (it is drawn ahead of time), so the wait starts once every stage has
  // woken: before that an anatomy diagram may still be opening its story's popover to copy it, for a moment.
  await w.page.waitForFunction(() => !document.querySelector('[data-site-demo][inert]'), null, { timeout: 15000 }).catch(() => {});
  // What starts closed (Fold in docs/blocks.tsx) is checked too.
  await w.page.evaluate(() => document.querySelectorAll('.sb-fold > * > * > button[aria-expanded="false"]').forEach((b) => b instanceof HTMLElement && b.click()));
  await w.page.waitForTimeout(500);
  // A busy machine takes longer to copy it and close it again (over 2 s at a twelfth of the speed), so what is open is
  // given time to close. One that stays open is still found below.
  await w.page.waitForFunction(() => ![...document.querySelectorAll('.sb-anatomy__stage :is(dialog, [popover])')].some((e) => e.matches(':modal, :popover-open')), null, { timeout: 10000 }).catch(() => {});
  // Each part an anatomy list names has its number in the picture (a story with a part it hides drew a list of four
  // under a picture of three), and a props table's defaults are values, not a pattern's demo data.
  // In view, as an example out of it holds its motion still, and a part may only be fading in.
  await w.page.evaluate(() => document.querySelector('figure.sb-anatomy')?.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const numbered = await w.page.waitForFunction(() => [...document.querySelectorAll('figure.sb-anatomy')].every((a) => Number(/\d+/.exec(a.getAttribute('aria-label') ?? '')?.[0]) === a.querySelectorAll('.sb-anatomy__n').length), null, { timeout: 8000 }).then(() => '', () => 'a number is missing from the picture');
  t(`${p.path}: the anatomy picture numbers every part in its list`, !numbered, numbered);
  await w.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  const long = await w.page.evaluate(() => [...document.querySelectorAll('.site-table--props td[data-label="Default"]')].map((c) => c.textContent ?? '').filter((x) => x.length > 60));
  t(`${p.path}: the props table's defaults are short values`, !long.length, long.map((x) => x.slice(0, 60)).join(' | '));
  const seen = await w.page.evaluate(() => ({
    h1: [...document.querySelectorAll('#article h1')].filter((h) => !h.closest('[data-site-demo]')).map((h) => h.textContent.trim()),
    broken: document.querySelectorAll('.site-broken').length,
    // A link written relative to its file (CONTRIBUTING.md, ../../blocks/StatsRow/StatsRow.mdx) as the browser follows it.
    links: [...new Set([...document.querySelectorAll('#article a[href]')].filter((a) => !a.closest('[data-site-demo]')).map((a) => {
      const h = a.getAttribute('href');
      return /^(?:\/|#|\?|[a-z][a-z0-9+.-]*:)/i.test(h) ? h : new URL(/** @type {HTMLAnchorElement} */ (a).href).pathname;
    }))],
    // A link to a part of this page whose id isn't on it (a section that is on another page now) goes nowhere.
    noTarget: [...new Set([...document.querySelectorAll('#article a[href^="#"]')].filter((a) => !a.closest('[data-site-demo], .sb-anatomy') && a.getAttribute('href').length > 1
      && !document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)))).map((a) => a.getAttribute('href')))],
    demos: document.querySelectorAll('.site-demo').length,
    picks: [...document.querySelectorAll('.site-picker select')].filter((s) => !s.closest('[data-site-demo]')).map((s) => /** @type {HTMLSelectElement} */ (s).options.length),
    headings: [...document.querySelectorAll('#article h2')].filter((h) => !h.closest('[data-site-demo]')).map((h) => h.textContent.trim()),
    api: [...document.querySelectorAll('#article table')].some((x) => x.querySelector('th')?.textContent === 'Prop' && !!((document.getElementById('props')?.compareDocumentPosition(x) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING)),
    // What sits on top of the page: an open modal dialog, or an open menu or panel. A tooltip shown beside its button
    // is left: it is a line of text that takes no focus.
    over: [...document.querySelectorAll('dialog, [popover]')].filter((e) => e.matches(':modal, :popover-open') && e.getAttribute('role') !== 'tooltip').map((e) => String(e.className || e.localName).split(' ')[0] + (e.closest('.sb-anatomy__stage') ? ' (in an anatomy picture)' : e.closest('[data-site-armed]') ? ' (in an example pointed at)' : '')),
    heldInFrame: document.querySelectorAll('.site-demo .site-held').length,
    classes: [...new Set([...document.querySelectorAll('[class]')].flatMap((e) => [...e.classList]))],
    // A reference inside an example (a label's for, an aria-labelledby, -describedby or -controls, a #link) that leads
    // to an element outside that example: a label that focuses another example's field, a link into another example.
    crossed: [...document.querySelectorAll('[data-site-demo]')].flatMap((demo) => [...demo.querySelectorAll('label[for], [aria-labelledby], [aria-describedby], [aria-controls], a[href^="#"]')].flatMap((el) => {
      const ids = el.matches('label[for]') ? [el.getAttribute('for')] : el.matches('a[href^="#"]') ? [decodeURIComponent(el.getAttribute('href').slice(1))]
        : ['aria-labelledby', 'aria-describedby', 'aria-controls'].flatMap((a) => (el.getAttribute(a) || '').split(/\s+/));
      return ids.filter((id) => { const to = id && document.getElementById(id); return to && !demo.contains(to); });
    })),
  }));
  t(`${p.path}: each example's labels and links stay inside it`, !seen.crossed.length, `they lead out of their example to #${[...new Set(seen.crossed)].slice(0, 6).join(', #')}`);
  const unstyled = seen.classes.filter((c) => UTILITIES.has(c) && !STYLED.has(c));
  t(`${p.path} has the utility classes it uses`, !unstyled.length, `the site's stylesheet left out ${unstyled.slice(0, 8).join(', ')}`);
  // A story that opens something as it arrives waits behind a button (site/src/blocks.tsx): the page itself comes first.
  t(`${p.path} opens nothing over the page on arrival`, !seen.over.length, `open on top of the page: ${[...new Set(seen.over)].join(', ')}`);
  // An anatomy picture keeps its copy of the story's overlay and closes the live one, and closes it again whenever the
  // story opens it again: a Tour shown once more as it laid out stayed over the docs page (nightly, 21 Dec). Its
  // button is pressed here, as the story would open it, and a moment later nothing is over the page.
  const again = await w.page.evaluate(() => {
    const opened = [...document.querySelectorAll('.sb-anatomy__stage')].filter((s) => s.querySelector('.sb-anatomy__frozen')?.childElementCount)
      .map((s) => [...s.querySelectorAll('[aria-haspopup][aria-expanded="false"]')].find((b) => !b.closest('.sb-anatomy__frozen'))).filter(Boolean);
    for (const b of opened) /** @type {HTMLElement} */ (b).click();
    return opened.length;
  });
  if (again) {
    await w.page.waitForTimeout(300);
    const still = await w.page.evaluate(() => [...document.querySelectorAll('.sb-anatomy__stage :is(dialog, [popover])')].filter((e) => e.matches(':modal, :popover-open') && e.getAttribute('role') !== 'tooltip').map((e) => String(e.className || e.localName).split(' ')[0]));
    t(`${p.path}: an anatomy picture closes its story's overlay when it opens again`, !still.length, `open on top of the page: ${[...new Set(still)].join(', ')}`);
  }
  if (seen.heldInFrame) heldPages.set(p.path, seen.heldInFrame);
  t(`${p.path} draws with no error`, !w.errors.length && !seen.broken, [...w.errors.slice(0, 3), seen.broken ? `${seen.broken} part(s) of the page show an error instead of their content` : ''].filter(Boolean).join(' | '));
  t(`${p.path} has one title`, seen.h1.length === 1, `its h1s: ${JSON.stringify(seen.h1)}`);
  const title = await w.page.title();
  t(`${p.path} keeps the title its address serves`, title === titles.get(p.path), `it sets "${title}", its page says "${titles.get(p.path)}" (tools/site/head.mjs)`);
  const crampedWide = await w.page.evaluate(SQUEEZED);
  // On a 320px phone the page doesn't scroll sideways (WCAG 1.4.10); a wide example scrolls in its own box.
  await w.page.setViewportSize({ width: 320, height: 640 });
  // The frame swaps its sidebar for a drawer on the next render, and the examples lay out again after it: the page has
  // up to 2s to stop scrolling sideways, then is measured two frames later. Two frames alone weren't always enough on a
  // busy runner (/components/chat, 228px wider once on 14 Nov, fine on the next run).
  await w.page.waitForFunction(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth, null, { timeout: 2000, polling: 100 }).catch(() => {});
  const wide = await w.page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(document.documentElement.scrollWidth - document.documentElement.clientWidth)))));
  // Nor does an example's own box, unless what's wide scrolls by itself (a table, a grid, code): a story that shows a
  // narrow column gives it a max-width, not a width, so on a phone the column is the screen's.
  // What's drawn is measured, not the box's scroll width, which a closed popup waiting off to the side adds to.
  const boxes = await w.page.evaluate(() => [...document.querySelectorAll('#article [data-site-demo]')].map((d) => {
    if (getComputedStyle(d).overflowX === 'visible') return '';
    const box = d.getBoundingClientRect();
    const e = [...d.querySelectorAll('*')].find((e) => {
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height || (r.left >= box.left - 1 && r.right <= box.right + 1) || getComputedStyle(e).position === 'fixed' || getComputedStyle(e).visibility === 'hidden') return false;
      for (let a = e.parentElement; a && a !== d; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return false;
      return true;
    });
    if (!e) return '';
    // The first part that leaves the box, by tag and class, with how far it reaches past it.
    const r = e.getBoundingClientRect();
    const past = Math.round(Math.max(box.left - r.left, r.right - box.right));
    return `${d.closest('section, [id]')?.querySelector('h2, h3')?.textContent || 'an example'} (${e.tagName.toLowerCase()}${[...e.classList].slice(0, 2).map((c) => `.${c}`).join('')}, ${past}px out)`;
  }).filter(Boolean));
  // A written table of three columns or more stands each row as a block on a phone, each cell after the first under
  // its column's name: squeezed into 320px instead, it broke words a letter a line (site.css, markdown.tsx). A props
  // table does too, or what each prop does stands past the edge; that cell, its last, needs no name.
  const squeezed = await w.page.evaluate(() => [...document.querySelectorAll('#article .site-table table')]
    .filter((t) => !t.closest('[data-site-demo]') && t.querySelectorAll('thead th').length >= 3)
    .filter((t) => [...t.querySelectorAll('tbody tr')].some((tr) => getComputedStyle(tr).display !== 'block'
      || [...tr.children].slice(1, t.closest('.site-table--props') ? -1 : undefined).some((td) => td.textContent.trim() && !td.getAttribute('data-label'))))
    .map((t) => [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim()).join(' | ')));
  const cramped = await w.page.evaluate(SQUEEZED);
  // A row's name in a written table's first column keeps its words whole at 320px: broken anywhere, the column shrank
  // to two letters and Page Down stood "Pa ge Do wn" beside a wide second column.
  const broken = await w.page.evaluate(() => [...document.querySelectorAll('#article :is(.site-table:not(.site-table--props), .sb-doc-table) tbody tr > :first-child')]
    .filter((c) => !c.closest('[data-site-demo]') && getComputedStyle(c.closest('tr')).display !== 'block')
    .flatMap((c) => {
      const out = [], walk = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (n.parentElement.closest('code, .site-code')) continue;   // code breaks anywhere on purpose: a long selector can't fit
        for (const m of n.textContent.matchAll(/[\p{L}\p{N}]+/gu)) {   // a run of letters: one-time or "(optional)" may wrap at its punctuation
          const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
          const lines = new Set([...r.getClientRects()].filter((x) => x.width).map((x) => Math.round(x.top)));
          if (lines.size > 1) out.push(m[0]);
        }
      }
      return out;
    }));
  const sticks = wide > 0 ? await w.page.evaluate(STICKS_OUT) : '';
  await w.page.setViewportSize({ width: 1280, height: 800 });
  t(`${p.path} doesn't scroll sideways at 320px`, wide <= 0, `the page is ${wide}px wider than the screen: ${sticks}`);
  t(`${p.path}: no example scrolls sideways in its box at 320px`, !boxes.length, `wider than their box: ${boxes.join(', ')}`);
  t(`${p.path}: no example is squeezed until it can't be read`, !crampedWide.length && !cramped.length, [...crampedWide.map((x) => `at 1280px, ${x}`), ...cramped.map((x) => `at 320px, ${x}`)].slice(0, 6).join('; '));
  t(`${p.path}: its written tables stack their rows at 320px`, !squeezed.length, `squeezed into the width: ${squeezed.slice(0, 3).join('; ')}`);
  t(`${p.path}: a written table's first column keeps its words whole at 320px`, !broken.length, `broken across lines: ${broken.slice(0, 6).join(', ')}`);
  // Storybook's own links have been pointed at the site's pages by now; one that is left has no page here.
  const lost = seen.links.filter((h) => h.startsWith('?path=') || (h.startsWith('/') && !known.has(h.split('#')[0].replace(/\/$/, '') || '/')));
  t(`${p.path}: every link to another page of the site leads to one`, !lost.length, `no page for ${lost.slice(0, 8).join(', ')}`);
  // A link to a file of the repository on GitHub names one that is there (a guide linked as ../Menu/README.md led to none).
  const REPO = /^https:\/\/github\.com\/dsgn-space\/serupa-ds\/(?:blob|tree)\/main\/([^#?]+)/;
  const gone = seen.links.filter((h) => REPO.test(h) && !fs.existsSync(path.join(PROJECT, decodeURIComponent(/** @type {RegExpExecArray} */ (REPO.exec(h))[1]))));
  t(`${p.path}: every link to a file of the repository names one it has`, !gone.length, `no file for ${gone.join(', ')}`);
  t(`${p.path}: every link to a part of the page finds it`, !seen.noTarget.length, `nothing on the page has the id of ${seen.noTarget.slice(0, 8).join(', ')}`);
  // A block's or pattern's page is one live example with a menu of all its stories, and the short basics: a frame for each
  // story, over notes for whoever builds it, ran to 14 screens nobody read (1 January 2027).
  if (p.part && p.stories) {
    const stories = [...read(p.stories).matchAll(/^export const \w+: Story\b/gm)].length;
    t(`${p.path} shows its ${stories} stories in one example, without the notes for its builder`,
      seen.demos === 1 && (stories < 2 ? !seen.picks.length : seen.picks.join() === String(stories)) && !seen.headings.includes('What each part is for'),
      `${seen.demos} examples, menus of ${seen.picks.join(', ') || 'none'}, headings: ${seen.headings.join(' · ')}`);
  }
  if (p.stories && /<(Primary|Stories|Canvas)\b/.test(read(p.file))) t(`${p.path} shows its stories`, seen.demos > 0, 'the page has no example in a frame');
  if (p.part) {
    if (props[p.part]?.length) t(`${p.path} shows its props`, seen.api, 'the page has no Props table');
    t(`${p.path} says what it is built with, each a link`, seen.links.some((l) => l.startsWith(base + '/components/') || l.startsWith('/components/')) && seen.headings.includes('Built with'), `headings: ${seen.headings.join(' · ')}`);
  }
  if (p.component && read(p.file).includes('<Controls')) t(`${p.path} shows its props`, seen.api, 'the page has no API table');
});

// With no script at all, a component page shows its text and its examples.
{
  const context = await b.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
  const page = await context.newPage();
  const failed = await openUrl(page, base + '/components/button');
  const seen = failed ? null : await page.evaluate(() => ({ h1: document.querySelector('#article h1')?.textContent?.trim() ?? '', demos: document.querySelectorAll('.site-demo [data-component="button"]').length }));
  t('/components/button shows its title and its examples with no script', !failed && seen?.h1 === 'Button' && seen.demos > 0, failed || `its h1 is "${seen?.h1}", with ${seen?.demos} buttons in its examples`);
  await context.close();
}

// Before its scripts run, a page with a block wider than the screen (the palette) still scrolls only up and down at
// 320px: WebKit, hydrating late, was measured there, 282px too wide (Cross-browser nightly, 28 Nov to 3 Dec 2026).
{
  const context = await b.newContext({ viewport: { width: 320, height: 800 }, javaScriptEnabled: false });
  const page = await context.newPage();
  const failed = await openUrl(page, base + '/foundations/colors-and-themes');
  const wider = failed ? 0 : await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  t('/foundations/colors-and-themes scrolls only up and down at 320px with no script', !failed && wider <= 0, failed || `the page is ${wider}px wider than the screen`);
  await context.close();
}

// A page scrolled before its scripts arrive stays where the reader is once the browser takes it over.
{
  const context = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  /** @type {() => void} */
  let go = () => {};
  const held = new Promise((resolve) => { go = () => resolve(undefined); });
  await page.route(/\/assets\/index-[^/]*\.js$/, async (route) => { await held; await route.continue(); });
  // Not to "domcontentloaded": that waits for the scripts, which are held.
  const failed = await page.goto(base + '/components/button', { waitUntil: 'commit' }).then(() => page.waitForSelector('#article h1')).then(() => '', (e) => String(e.message).split('\n')[0]);
  let before = 0, after = 0;
  if (!failed) {
    await page.evaluate(() => window.scrollTo(0, 900));
    before = await page.evaluate(() => window.scrollY);
    go();
    await ready(page, true);
    await page.waitForTimeout(500);
    after = await page.evaluate(() => window.scrollY);
  }
  go();
  t('/components/button stays where it was scrolled to as its scripts arrive', !failed && before > 0 && after === before, failed || `scrolled to ${before}, then moved to ${after}`);
  await context.close();
}

// Audit 5 and the bug hunt: an index's filter is its own; a Storybook address keeps its #section; the token explorer's
// "more contrast" reads the tokens keyed by mode too.
{
  const context = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await openUrl(page, base + '/components'); await ready(page, false);
  await page.getByRole('searchbox', { name: 'Filter components' }).fill('combobox');
  await page.evaluate(() => { const a = document.createElement('a'); a.href = '/patterns'; document.body.append(a); a.click(); a.remove(); });
  await page.waitForFunction(() => location.pathname.endsWith('/patterns'));
  await ready(page, false);
  const stale = await page.evaluate(() => document.body.textContent.includes('Nothing matches'));
  t('an index\'s filter stays with it: the next section shows all its pages', !stale);

  await openUrl(page, base + '/?path=/docs/components-button--docs#props'); await ready(page, true);
  await page.waitForFunction(() => location.pathname.endsWith('/components/button')).catch(() => {});
  const at = await page.evaluate(() => location.pathname + location.hash);
  t('a Storybook address with a #section opens the site\'s page at that section', at.endsWith('/components/button#props'), at);

  // Hunt 4: a hash that isn't valid percent-encoding threw URIError as the page drew, and the page broke.
  await openUrl(page, base + '/components/button#%'); await ready(page, true);
  const drew = await page.evaluate(() => !!document.querySelector('#article h1') && !document.body.textContent.includes('This page couldn’t be shown'));
  t('a page opened at "#%" still draws', drew);

  // A part that starts closed opens for a link to it, and stays closed otherwise.
  await openUrl(page, base + '/foundations/typography#type-tokens'); await ready(page, true);
  await page.waitForFunction(() => document.querySelector('.sb-fold [data-state="open"]'), null, { timeout: 5000 }).catch(() => {});
  const folds = await page.evaluate(() => [...document.querySelectorAll('.sb-fold > [data-state="open"]')].map((d) => d.querySelector('button')?.textContent?.trim()));
  t('a link to a part that starts closed opens that part alone', folds.length === 1 && folds[0] === 'Type tokens', `open: ${folds.join(', ') || 'none'}`);

  await openUrl(page, base + '/foundations/tokens-and-classes'); await ready(page, true);
  const explorer = page.locator('[data-token-explorer]');
  await explorer.waitFor({ timeout: 30000 }).catch(() => {});
  await explorer.getByLabel('Brand', { exact: true }).selectOption('blue');
  await explorer.getByLabel('Mode', { exact: true }).selectOption('light-more');
  await explorer.getByRole('searchbox').fill('fg');
  await page.waitForTimeout(300);
  const track = await explorer.evaluate((e) => [...e.querySelectorAll('tbody tr')].find((r) => r.querySelector('code')?.textContent === '--fg')?.querySelector('[data-label] code')?.textContent ?? '');
  t('the token explorer with more contrast shows a mode-keyed token\'s more-contrast value (--fg: zinc-950)', track === 'zinc-950', `--fg shows ${track || 'nothing'}`);
  await context.close();
}

// A press inside an example leaves the page where it is. The main region once took focus on any press that landed on
// nothing focusable (closing a calendar with a press beside it, say), and the browser scrolled its top into view.
{
  const w = workers[0];
  await openUrl(w.page, base + '/guides/localization'); await ready(w.page, true);
  // The last one in sight: a Fold that starts closed holds others.
  const stage = w.page.locator('#article .site-demo__stage').filter({ visible: true }).last();
  await stage.scrollIntoViewIfNeeded();
  await w.page.waitForTimeout(300);
  const before = await w.page.evaluate(() => window.scrollY);
  // The stage's own padding: no control sits there.
  await stage.click({ position: { x: 4, y: 4 } });
  await w.page.waitForTimeout(300);
  const after = await w.page.evaluate(() => window.scrollY);
  t('/guides/localization: a press inside an example keeps the page where it was', before > 0 && after === before, `the page was at ${before}px before the press and at ${after}px after it`);
}

// Another page without a reload tells a screen reader so: the focus goes to the new page's heading, from a page whose
// text has to load, from the search and on the way back. It once stayed on a link that was gone, and nothing was said.
{
  const p = workers[0].page;
  const focused = (name) => p.waitForFunction((n) => { const e = document.activeElement; return e?.tagName === 'H1' && e.textContent === n; }, name, { timeout: 5000 }).then(() => '', () => p.evaluate(() => document.activeElement?.outerHTML.slice(0, 120) ?? 'nothing'));
  await openUrl(p, base + '/components/button'); await ready(p, true);
  await p.setViewportSize({ width: 1280, height: 800 });
  const at = [];
  await p.locator('.site-side a', { hasText: /^Card$/ }).focus();
  await p.keyboard.press('Enter');
  at.push(['a link to Card', await focused('Card')]);
  // The search opens with ⌘K where the browser says it's on an Apple device, as Playwright's WebKit does, and Ctrl+K elsewhere.
  await p.keyboard.press((await p.evaluate(() => /Mac|iPhone|iPad|iPod/.test(navigator.platform + navigator.userAgent))) ? 'Meta+k' : 'Control+k');
  await p.getByRole('combobox', { name: /search/i }).fill('checkbox');
  await p.getByRole('option', { name: /^Checkbox/ }).first().waitFor();
  await p.keyboard.press('Enter');
  at.push(['the search to Checkbox', await focused('Checkbox')]);
  await p.goBack();
  at.push(['back to Card', await focused('Card')]);
  const lost = at.filter(([, on]) => on);
  t('another page without a reload puts the focus on its heading (a link, the search, back)', !lost.length, lost.map(([how, on]) => `${how}: the focus is on ${on}`).join('; '));
  await openUrl(p, base + '/?path=/docs/components-forms-nothing--docs'); await ready(p, true);
  t('a Storybook link to a page the site does not have says so', (await p.locator('h1').first().textContent()) === 'Page not found', await p.locator('h1').first().textContent());
}

// A component's own focus ring stays its own on the page. The site's ring for its scrolling regions once took over
// CodeBlock's: drawn outside the code, which the block clips, it showed as one line along the top.
{
  const w = workers[0];
  await openUrl(w.page, base + '/components/codeblock'); await ready(w.page, true);
  const pre = w.page.locator('#article [data-site-demo] [role="region"][tabindex="0"]').first();
  await pre.scrollIntoViewIfNeeded();
  await w.page.waitForTimeout(500);   // the example draws once it is in view
  // After a key press, as a keyboard user reaches it, so the ring shows.
  await w.page.keyboard.press('Shift');
  await pre.focus();
  const offset = await pre.evaluate((el) => (el.matches(':focus-visible') ? parseFloat(getComputedStyle(el).outlineOffset) : NaN));
  t('/components/codeblock: the code\'s focus ring is drawn inside it, where the block doesn\'t clip it', offset < 0, Number.isNaN(offset) ? 'Tab didn\'t reach the code' : `the ring is drawn ${offset}px outside the code`);
}

// A component's page says what it is before it shows it: the guide's lead comes under the title, then the first
// example, once (site/src/Guide.tsx).
{
  const w = workers[0];
  await openUrl(w.page, base + '/components/button'); await ready(w.page, true);
  const order = await w.page.evaluate(() => {
    const lead = [...document.querySelectorAll('#article p')].find((p) => p.textContent.startsWith('Triggers an action'));
    const demos = [...document.querySelectorAll('#article [data-site-demo]')];
    const when = document.querySelector('#when-to-use');
    const before = demos.filter((d) => when && when.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_PRECEDING);
    return { lead: !!lead, leadFirst: !!lead && !!demos[0] && !!(lead.compareDocumentPosition(demos[0]) & Node.DOCUMENT_POSITION_FOLLOWING), above: before.length };
  });
  t('/components/button: the lead comes before the first example, which shows once above the guide', order.lead && order.leadFirst && order.above === 1,
    !order.lead ? 'no lead paragraph' : !order.leadFirst ? 'the example comes before the lead' : `${order.above} examples above the guide`);
}

// The search finds a page by the other names it gives (a guide's "**Also called:**", a page's {/* also: … */}): someone who types "modal"
// or "snackbar" is looking for Dialog or Toast, and "dark mode" for Colors and themes. It takes the words in any order and forgives a slip
// of the keys (site/src/search.ts).
{
  const w = workers[0];
  await w.page.setViewportSize({ width: 1280, height: 900 });
  await openUrl(w.page, base + '/components/button'); await ready(w.page, true);
  await w.page.locator('.site-search').click();
  const missed = [];
  for (const [query, page] of [['modal', 'Dialog'], ['snackbar', 'Toast'], ['spinner', 'Loader'], ['collapsible', 'Accordion'], ['facepile', 'AvatarGroup'], ['dark mode', 'Colors and themes'], ['validation', 'Forms'], ['i18n', 'Localization'],
    // Words in any order, and a slip of the keys (Gemini's site review, 19 December): what people really type.
    ['pick a date', 'DatePicker'], ['brand color', 'Colors and themes'], ['buton', 'Button'], ['dialgo', 'Dialog'], ['combobx', 'Combobox'],
    // Tools and formats people know by name, and another form of a page's own name.
    ['npm', 'Getting started'], ['upgrade', 'Changelog'], ['zod', 'Forms'], ['tailwind', 'Tokens and classes'], ['css variables', 'Tokens and classes'], ['figma', 'Tokens and classes'], ['theme switcher', 'Colors and themes'], ['credit card', 'Checkout'],
    // Gemini's site reviews, 25 December: a task said as words, and the theme settings by name.
    ['sorting table', 'Table'], ['save bar', 'SaveStatus'], ['density', 'Colors and themes'], ['theming', 'Colors and themes'],
    ['release notes', 'Changelog'], ['side menu', 'Sidebar'], ['palette', 'Colors and themes']]) {
    await w.page.keyboard.press('ControlOrMeta+A'); await w.page.keyboard.type(query); await w.page.waitForTimeout(150);
    const found = await w.page.evaluate(() => [...document.querySelectorAll('[role="option"]')].map((o) => o.firstChild?.textContent?.trim() || o.textContent.trim()));
    if (!found.some((f) => f.startsWith(page))) missed.push(`"${query}" lists ${found.slice(0, 3).join(', ') || 'nothing'}, not ${page}`);
  }
  // A page that names the word as what it is about comes before one whose summary only mentions it (Gemini's site
  // review, 19 December: "install" listed CodeBlock above Getting started).
  // A keyword said whole comes before a label that only holds its letters (Gemini's site review, 31 December: "vite"
  // listed Accept invite first), and the plain-page build is found by what people call it.
  for (const [query, page] of [['install', 'Getting started'], ['empty state', 'Empty'], ['date picker', 'DatePicker'], ['vite', 'Getting started'], ['script tag', 'Getting started'], ['no bundler', 'Getting started']]) {
    await w.page.keyboard.press('ControlOrMeta+A'); await w.page.keyboard.type(query); await w.page.waitForTimeout(150);
    const first = await w.page.evaluate(() => { const o = document.querySelector('[role="option"]'); return o ? o.firstChild?.textContent?.trim() || o.textContent.trim() : ''; });
    if (!first.startsWith(page)) missed.push(`"${query}" lists ${first || 'nothing'} first, not ${page}`);
  }
  // A component found by its name said as words comes in the first two, beside the page of the same name, above pages
  // whose summary only mentions it; and a summary shows as text, with no markup in it (<kbd>?</kbd>).
  for (const [query, page] of [['empty state', 'EmptyState'], ['hotkeys dialog', 'KeyboardShortcuts']]) {
    await w.page.keyboard.press('ControlOrMeta+A'); await w.page.keyboard.type(query); await w.page.waitForTimeout(150);
    const found = await w.page.evaluate(() => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent.trim()));
    if (!found.slice(0, 2).some((f) => f.startsWith(page))) missed.push(`"${query}" lists ${found.slice(0, 3).join(', ') || 'nothing'}, not ${page} in the first two`);
    if (found.some((f) => /<\/?[a-z]+>/.test(f))) missed.push(`"${query}" shows markup: ${found.find((f) => /<\/?[a-z]+>/.test(f))}`);
  }
  // A tag a summary names in code is a word of it: Form is "A <form> checked against one schema.", not "A  checked".
  for (const [query, words] of [['form', '<form>'], ['select', '<select>']]) {
    await w.page.keyboard.press('ControlOrMeta+A'); await w.page.keyboard.type(query); await w.page.waitForTimeout(150);
    const all = await w.page.evaluate(() => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent.trim()).join(' | '));
    if (!all.includes(words)) missed.push(`"${query}": no summary says ${words}: ${all.slice(0, 200)}`);
  }
  await w.page.keyboard.press('Escape');
  t('the search finds a page by its other names, by words in any order and past a typo', !missed.length, missed.join('; '));
}

// The search reopens on the last one, whichever page its result opened (a docs page, a section's index, the front page
// each draw their own frame), and selects it, so typing starts a new search: it was kept after "table" and lost after
// "alert" (Diki, 19 December).
{
  const w = workers[0];
  await openUrl(w.page, base + '/components/button'); await ready(w.page, true);
  const kept = [];
  for (const query of ['alert', 'patterns', 'table']) {
    await w.page.locator('.site-search').click();
    await w.page.keyboard.press('ControlOrMeta+A'); await w.page.keyboard.type(query); await w.page.waitForTimeout(150);
    await w.page.keyboard.press('Enter'); await w.page.waitForTimeout(400);
    await w.page.locator('.site-search').click(); await w.page.waitForTimeout(150);
    const at = await w.page.evaluate(() => { const f = /** @type {HTMLInputElement | null} */ (document.querySelector('dialog[open] [role="combobox"]')); return f && [f.value, f.selectionStart, f.selectionEnd]; });
    if (!at || at[0] !== query || at[1] !== 0 || at[2] !== query.length) kept.push(`after "${query}" (${w.page.url().replace(base, '')}) it reopened on ${JSON.stringify(at)}`);
    await w.page.keyboard.press('Escape');
  }
  t('the search reopens on the last one, selected, whichever page its result opened', !kept.length, kept.join('; '));
}

// On a phone a docs page holds what the phone shows: the closed search and drawer hold no list, and the list a wide
// window has beside the content is let go of. All three were drawn in every page, hidden, more than half of its
// elements, and a phone took seconds to bring them to life (/components/datagrid, 22 Dec 2026). Each comes when asked for.
{
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(said(String(e))));
  await openUrl(page, base + '/components/datagrid'); await ready(page, true);
  await page.waitForFunction(() => !document.querySelector('[data-site-demo][inert]'), null, { timeout: 15000 }).catch(() => {});
  const hidden = await page.evaluate(() => ({ side: document.querySelectorAll('.site-side *').length, drawer: document.querySelectorAll('.site-browse dialog a').length, search: document.querySelectorAll('.srp-command-palette [role=option]').length }));
  t('/components/datagrid on a phone holds no hidden page lists', !hidden.side && !hidden.drawer && !hidden.search, JSON.stringify(hidden));
  // The page's name in its breadcrumb opens the list, with no other button for it; every name in the list starts under
  // the drawer's title, 16px in, and a row's highlight stops 8px from the edges.
  const opener = page.locator('.site-trail [aria-current="page"] button');
  const was = await opener.evaluate((e) => ({ name: e.textContent, popup: e.getAttribute('aria-haspopup'), open: e.getAttribute('aria-expanded'), others: document.querySelectorAll('.site-browse > button').length }));
  await opener.click();
  await page.locator('.site-browse dialog').getByRole('link', { name: 'Table', exact: true }).waitFor();
  const lined = await page.evaluate(() => {
    const d = document.querySelector('.site-browse dialog'), at = (e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().left); };
    const row = [...d.querySelectorAll('a')].find((a) => a.textContent === 'Table'), box = row.getBoundingClientRect(), panel = d.firstElementChild.getBoundingClientRect();
    return { title: at(d.querySelector('h2')), text: at([...row.querySelectorAll('*')].find((e) => !e.children.length && e.textContent === 'Table') ?? row), left: Math.round(box.left - panel.left), right: Math.round(panel.right - box.right) };
  });
  t('on a phone the page\'s name in the breadcrumb opens the list, lined up under its title', was.name === 'DataGrid, Components' && was.popup === 'dialog' && was.open === 'false' && !was.others && lined.title === 16 && lined.text === 16 && lined.left === 8 && Math.abs(lined.right - 8) <= 1, JSON.stringify({ was, lined }));
  const link = page.locator('.site-browse dialog').getByRole('link', { name: 'Table', exact: true });
  const went = await link.click({ timeout: 5000 }).then(() => page.waitForURL(/\/components\/table$/, { timeout: 5000 })).then(() => '', (e) => String(e.message).split('\n')[0]);
  t('on a phone the section\'s drawer lists its pages and opens one', !went, went);
  // Turned or widened past the breakpoint, the list is there beside the content.
  await page.setViewportSize({ width: 1280, height: 800 });
  const beside = await page.locator('.site-side').getByRole('link', { name: 'DataGrid', exact: true }).waitFor({ timeout: 5000 }).then(() => '', (e) => String(e.message).split('\n')[0]);
  t('widened, the page has its section\'s list beside it', !beside, beside);
  // The site's own pages load when someone goes to one.
  const showcase = await page.locator('.srp-navbar').getByRole('link', { name: 'Showcase' }).click({ timeout: 5000 }).then(() => page.waitForFunction(() => /whole screens/i.test(document.querySelector('main h1')?.textContent ?? ''), null, { timeout: 10000 })).then(() => '', (e) => String(e.message).split('\n')[0]);
  t('a link from a docs page opens the showcase', !showcase && !errors.length, showcase || errors.join('; '));
  await context.close();
}

// An example out of view holds its endless motion still: the DataGrid page's loading rows shimmered below the fold and
// a phone redid the page on every frame it scrolled (23 Dec 2026). In view, it moves.
{
  const context = await b.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await openUrl(page, base + '/components/datagrid'); await ready(page, true);
  await page.waitForSelector('.srp-data-grid__loading .srp-skeleton:not(.srp-skeleton--waiting)', { state: 'attached', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(500);
  const endless = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.timeline instanceof DocumentTimeline && a.effect?.getTiming().iterations === Infinity).length);
  const top = await endless();
  await page.locator('.srp-data-grid__loading').first().evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(500);
  const shown = await endless();
  t('/components/datagrid: the loading rows shimmer in view and stand still out of it', top === 0 && shown > 0, `${top} endless animations run at the top of the page, ${shown} with the rows in view`);
  await context.close();
}

// "Show code" gives the example's own code, colored, to copy as it stands (tools/site/example-code.mjs; example-code.mjs
// type-checks every one). "Copy page" copies the guide as Markdown, which has an address of its own for an assistant to read.
{
  // Only Chromium takes clipboard permissions (Firefox refuses the context: "Unknown permission: clipboard-read"), so
  // in the other engines the page's clipboard is a stand-in that keeps what it copies, and the checks read that back.
  const real = ENGINE === 'chromium';
  const context = await b.newContext({ viewport: { width: 1280, height: 800 }, ...(real ? { permissions: ['clipboard-read', 'clipboard-write'] } : {}) });
  if (!real) await context.addInitScript(() => {
    let kept = '';
    const clip = { writeText: async (t) => { kept = String(t); }, readText: async () => kept, write: async (items) => { kept = await (await items[0].getType('text/plain')).text(); } };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, get: () => clip });
  });
  const page = await context.newPage();
  await openUrl(page, base + '/components/togglebutton'); await ready(page, true);
  const demo = page.locator('#pressed ~ .site-demo, :has(> #pressed) .site-demo').first();
  await demo.getByRole('button', { name: /^Show code/ }).click();
  await demo.locator('.site-snippet').waitFor({ timeout: 10000 }).catch(() => {});
  const code = await demo.evaluate((d) => ({ text: d.querySelector('.site-snippet code')?.textContent ?? '', kinds: [...CSS.highlights.keys()].filter((k) => CSS.highlights.get(k).size > 0).length }));
  t('Show code: the example\'s import and its own props, colored', code.text.includes("import { ToggleButton } from '@diki-stwn/serupa-ds';") && code.text.includes('defaultPressed') && !/Story|args|render/.test(code.text) && code.kinds >= 3, JSON.stringify(code).slice(0, 300));
  await demo.locator('.site-snippet').getByRole('button').click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  t('its copy button copies that code, without the line numbers', copied.trim() === code.text.trim(), copied.slice(0, 200));
  await page.getByRole('button', { name: /^Copy page/ }).click();
  await page.locator('.site-copy').getByRole('button', { name: /^Copied/ }).waitFor({ timeout: 5000 }).catch(() => {});
  const guide = await page.evaluate(() => navigator.clipboard.readText());
  const file = await page.request.get(base + '/components/togglebutton.md');
  const text = await file.text(), bare = (/** @type {string} */ x) => x.replace(/https?:\/\/[^/\s)]+(?=\/)/g, '').trim();   // each names the host it's on
  t('Copy page copies the guide as Markdown, the same as its .md address gives', file.ok() && /^text\/plain/.test(file.headers()['content-type'] ?? '') && /^# ToggleButton$/m.test(guide) && bare(guide) === bare(text), `${file.status()} ${file.headers()['content-type']}; copied ${guide.length} characters, the file has ${text.length}`);
  await page.getByRole('button', { name: 'More ways to use this page' }).click();
  const ways = await page.getByRole('menuitem').evaluateAll((all) => all.map((a) => [a.textContent, a.getAttribute('href')]));
  t('its menu opens the Markdown, Claude and ChatGPT', ways.length === 3 && String(ways[0]?.[1]).endsWith('/components/togglebutton.md') && /^https:\/\/claude\.ai\//.test(String(ways[1]?.[1])) && /^https:\/\/chatgpt\.com\//.test(String(ways[2]?.[1])) && ways.slice(1).every(([, to]) => decodeURIComponent(String(to)).includes('/components/togglebutton.md')), JSON.stringify(ways));
  await page.keyboard.press('Escape');
  // One structure for every component's page, and nothing on it that is about the project rather than the component.
  const order = ['When to use', 'When not to use', 'Examples', 'Anatomy', "Do and don't", 'Keyboard', 'Languages and RTL', 'Props'];
  const heads = await page.locator('#article h2').allTextContents();
  t('the page has the sections every component has, in the same order', JSON.stringify(heads) === JSON.stringify(order.filter((h) => heads.includes(h))) && heads.length >= 7, heads.join(', '));
  // What the package's guide says beside that stays there, and the copied text is the page's.
  const words = await page.locator('#article').innerText();
  t('the page and its Markdown leave out what only the guide in the package says', [words, guide].every((x) => !/How to use|Component tokens|Drawn from the/.test(x)) && /^## Keyboard$/m.test(guide), guide.split('\n').filter((l) => /^#/.test(l)).join(', '));
  const trail = await page.locator('.site-trail a').evaluateAll((all) => all.map((a) => [a.textContent, a.getAttribute('href')]));
  t('its breadcrumb goes to Components and to its group there', JSON.stringify(trail) === JSON.stringify([['Components', '/components'], ['Actions', '/components#actions']]), JSON.stringify(trail));
  // Keys are drawn as keys in the keyboard table, and the words between them stay words.
  const keys = await page.locator('#keyboard ~ * td:first-child, :has(> #keyboard) td:first-child').first().evaluate((td) => ({ keys: [...td.querySelectorAll('kbd')].length, text: td.textContent }));
  t('the keyboard table draws its keys with Kbd', keys.keys > 0, JSON.stringify(keys));
  // The search is an icon, and its tooltip has its name and its keys; the button itself says both to a screen reader.
  const find = page.locator('.site-search');
  await find.hover();
  // The menu's own button has focus back, so its tooltip can still be there as this one opens.
  const tip = page.locator('[data-component="tooltip"][data-state="open"]', { hasText: 'Search' });
  const tipText = await tip.innerText({ timeout: 10000 }).catch((e) => `no tooltip: ${e.message}`);
  const keyed = await find.evaluate((e) => [e.getAttribute('aria-label'), e.getAttribute('aria-keyshortcuts'), e.textContent.trim()]);
  t('the search is an icon at every width, whose tooltip shows its keys', /^Search\s*(⌘\s*Command|Ctrl\s*Control)\s*K$/.test(tipText) && keyed[0] === 'Search' && /^(Meta|Control)\+K$/.test(keyed[1] ?? '') && !keyed[2], JSON.stringify([tipText, keyed]));
  await page.mouse.move(0, 400);
  // The side menu keeps its place under the header at the very end of the page: the footer is beside it, not under it.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  const end = await page.evaluate(() => ({ side: document.querySelector('.site-side')?.getBoundingClientRect().top, bar: document.querySelector('.site-bar, header')?.getBoundingClientRect().bottom, search: document.querySelector('.site-search')?.getBoundingClientRect().height,
    links: [...document.querySelectorAll('.site-prevnext a')].map((a) => [a.textContent, Math.round(a.getBoundingClientRect().height)]) }));
  t('at the end of the page the side menu still starts at the header, not under it', end.side !== undefined && end.side >= (end.bar ?? 0) - 1, JSON.stringify(end));
  t('the header\'s Search and the previous and next links are 32px tall, and the links say which is which', end.search === 32 && end.links.length === 2 && /^Previous: /.test(String(end.links[0]?.[0])) && /^Next: /.test(String(end.links[1]?.[0])) && end.links.every(([, h]) => h === 32), JSON.stringify(end));
  // The palette: a press on a shade copies its hex value and shows a check, and each family is one Tab stop.
  await openUrl(page, base + '/foundations/colors-and-themes'); await ready(page, true);
  const shade = page.getByRole('button', { name: 'Copy blue-500 #3b82f6' });
  await shade.click();
  const hex = await page.evaluate(() => navigator.clipboard.readText());
  const [done, size] = await shade.evaluate((e) => [e.hasAttribute('data-copied'), Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height)]);
  await page.keyboard.press('ArrowRight');
  const at = await page.evaluate(() => [document.activeElement?.getAttribute('aria-label'), document.activeElement?.parentElement?.querySelectorAll('[tabindex="0"]').length]);
  t('a palette shade is 44px or more, copies its hex value and shows a check; → goes to the next one', hex === '#3b82f6' && done && Number(size) >= 44 && at[0] === 'Copy blue-600 #2563eb' && at[1] === 1, JSON.stringify([hex, done, size, at]));
  await context.close();
}

// Each component's "Languages and RTL" section (tools/site/languages.json) shows an example a language changes, as a reader
// sees it: a picker that does nothing is worse than none.
{
  const picked = sitePages(PROJECT).filter((p) => p.languages);
  const named = Object.keys(JSON.parse(read('tools/site/languages.json')));
  t(`tools/site/languages.json names components there are (${named.length})`, picked.length === named.length, named.filter((n) => !picked.some((p) => p.component === n)).join(', '));
  const still = [];
  await inParallel(picked, workers, async (p, w) => {
    /** @param {string} id */
    const seen = async (id) => {
      await openUrl(w.page, `${base}/frame/${p.id}--${storyIdPart(p.languages)}?lang=${id}`);
      await w.page.waitForFunction((l) => document.documentElement.lang.startsWith(l) && !!document.querySelector('[data-site-frame] > *'), id, { timeout: 15000 });
      return w.page.evaluate(async () => {
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 100)));
        const e = /** @type {HTMLElement} */ (document.querySelector('[data-site-frame]'));
        return e.innerText + /** @type {HTMLInputElement[]} */ ([...e.querySelectorAll('input, textarea')]).filter((x) => x.checkVisibility()).map((x) => `${x.placeholder} ${x.value}`).join(' ');
      // Without the marks no one sees (U+200E, the isolates around a name): Arabic's "72‎%‎" is "72%", as a reader
      // sees it, and as Firefox's innerText gives it, which leaves them out where Chromium's keeps them.
      }).then((text) => text.replace(/\p{Cf}/gu, ''));
    };
    const same = await seen('en').then(async (en) => en === await seen('ar')).catch((e) => String(e.message).split('\n')[0]);
    if (same) still.push(`${p.component} (${p.languages})${same === true ? '' : `: ${same}`}`);
  });
  t('each "Languages and RTL" example changes in Arabic', !still.length, `the same in both: ${still.join('; ')}. Name another story in tools/site/languages.json, or none`);
}

// Printed, a component's page is its guide: the screen's controls (search, the theme switches, the section list,
// "On this page", each example's Show code and Copy page) are left out, and the bar's links wrap
// instead of running under each other on the narrower page.
{
  const w = workers[0];
  await w.page.setViewportSize({ width: 1280, height: 900 });
  await openUrl(w.page, base + '/components/button'); await ready(w.page, true);
  await w.page.emulateMedia({ media: 'print' });
  const shown = await w.page.evaluate(() => ['.site-search', '.site-side', '.site-aside', '.site-browse', '.site-demo__bar', '.site-copy', '.site-prevnext']
    .filter((s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length > 0)));
  await w.page.emulateMedia({ media: 'screen' });
  t('/components/button printed leaves out the screen\'s controls', !shown.length, `still printed: ${shown.join(', ')}`);
}

// Each card on the Components index shows its component, drawn small (site/src/Index.tsx Preview): every card gets
// one as it comes near the screen, none opens anything over the page, each fits its card's width, is hidden from
// assistive technology and out of the tab order, and a click on it opens the component's page.
{
  const w = workers[0];
  await w.page.setViewportSize({ width: 1280, height: 900 });
  await openUrl(w.page, base + '/components'); await ready(w.page, true);
  const height = await w.page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 800) { await w.page.evaluate((top) => window.scrollTo(0, top), y); await w.page.waitForTimeout(300); }
  await w.page.waitForTimeout(800);
  const cards = await w.page.evaluate(() => {
    const boxes = [...document.querySelectorAll('.site-card__preview')];
    const name = (b) => b.closest('li')?.querySelector('h2, h3')?.textContent;
    return {
      count: boxes.length,
      empty: boxes.filter((b) => !b.querySelector('.site-card__stage')?.childElementCount).map(name),
      shown: boxes.filter((b) => b.getAttribute('aria-hidden') !== 'true' || !(b instanceof HTMLElement && b.inert)).map(name),
      // What's drawn, not the stage, which is a page's width and centered.
      wide: boxes.filter((b) => { const r = b.getBoundingClientRect(); return [...b.querySelector('.site-card__stage')?.children ?? []].some((c) => { const s = c.getBoundingClientRect(); return s.width > 0 && (s.left < r.left - 1 || s.right > r.right + 1); }); }).map(name),
      over: [...document.querySelectorAll('dialog[open], :popover-open')].map((e) => e.className),
      // A bar or button a story pins to the screen's edge is pinned to its picture, and shows whole there.
      pinned: boxes.filter((b) => { const r = b.getBoundingClientRect(); return [...b.querySelectorAll('.srp-bottom-nav, .srp-fab, .srp-offline-banner')].some((e) => { const s = e.getBoundingClientRect(); return s.top < r.top - 1 || s.bottom > r.bottom + 1 || s.left < r.left - 1 || s.right > r.right + 1; }); }).map(name),
    };
  });
  t('/components: every component card shows a preview', cards.count >= 100 && !cards.empty.length, `${cards.count} previews; none drawn in ${cards.empty.join(', ')}`);
  t('/components: no preview opens a dialog, menu or tooltip over the page', !cards.over.length, cards.over.join(', '));
  t('/components: every preview fits its card\'s width', !cards.wide.length, cards.wide.join(', '));
  t('/components: a BottomNav, FAB or OfflineBanner shows whole in its picture, not past its edge', !cards.pinned.length, cards.pinned.join(', '));
  t('/components: the previews are pictures, hidden from assistive technology and out of the tab order', !cards.shown.length, cards.shown.join(', '));
  await w.page.evaluate(() => window.scrollTo(0, 0));
  // By where it is: Playwright won't click an inert element, which is the point.
  const at = await w.page.locator('.site-card__preview').first().boundingBox();
  if (at) await w.page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
  await w.page.waitForURL(/\/components\/[a-z]/, { timeout: 5000 }).catch(() => {});
  t('/components: a click on a preview opens its component\'s page', /\/components\/[a-z]/.test(w.page.url()), w.page.url());
}

// Each card on the Patterns and Blocks indexes shows its screen (site/src/Picture.tsx): the story's own page, drawn ahead
// of time, without its scripts, the whole width of the card, in the page's theme and after a change of it, hidden from
// assistive technology and out of the tab order. A click on it opens the page.
for (const { address, least } of [{ address: '/patterns', least: 75 }, { address: '/blocks', least: 15 }]) {
  const w = workers[0];
  await w.page.setViewportSize({ width: 1280, height: 900 });
  await openUrl(w.page, base + address); await ready(w.page, true);
  const height = await w.page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 800) { await w.page.evaluate((top) => window.scrollTo(0, top), y); await w.page.waitForTimeout(150); }
  await w.page.evaluate(() => /** @type {any} */ (window).Serupa.theme.set({ brand: 'violet', mode: 'dark' }));
  await w.page.waitForTimeout(800);
  const cards = await w.page.evaluate(() => {
    const boxes = [...document.querySelectorAll('.site-card__preview')];
    const name = (b) => b.closest('li')?.querySelector('h2, h3')?.textContent;
    const page = (b) => b.querySelector('iframe')?.contentDocument;
    return {
      count: boxes.length,
      empty: boxes.filter((b) => !page(b)?.querySelector('#root [data-component], #root main')).map(name),
      scripts: boxes.filter((b) => page(b)?.querySelector('script')).map(name),
      theme: boxes.filter((b) => page(b)?.documentElement.dataset.theme !== 'violet-dark').map(name),
      wide: boxes.filter((b) => { const r = b.getBoundingClientRect(), s = b.querySelector('iframe')?.getBoundingClientRect(); return !s || Math.abs(s.left - r.left) > 2 || Math.abs(s.right - r.right) > 2; }).map(name),
      shown: boxes.filter((b) => b.getAttribute('aria-hidden') !== 'true' || !(b instanceof HTMLElement && b.inert)).map(name),
    };
  });
  await w.page.evaluate(() => /** @type {any} */ (window).Serupa.theme.set({ brand: 'blue', mode: 'auto' }));
  t(`${address}: every card shows its screen`, cards.count >= least && !cards.empty.length, `${cards.count} pictures; none drawn in ${cards.empty.join(', ')}`);
  t(`${address}: the pictures run no scripts`, !cards.scripts.length, cards.scripts.join(', '));
  t(`${address}: the pictures follow the page's theme`, !cards.theme.length, cards.theme.join(', '));
  t(`${address}: every picture fills its card's width`, !cards.wide.length, cards.wide.join(', '));
  t(`${address}: the pictures are hidden from assistive technology and out of the tab order`, !cards.shown.length, cards.shown.join(', '));
  await w.page.evaluate(() => window.scrollTo(0, 0));
  const at = await w.page.locator('.site-card__preview').first().boundingBox();
  if (at) await w.page.mouse.click(at.x + at.width / 2, at.y + 20);
  await w.page.waitForURL(new RegExp(`${address}/[a-z]`), { timeout: 5000 }).catch(() => {});
  t(`${address}: a click on a picture opens its page`, new RegExp(`${address}/[a-z]`).test(w.page.url()), w.page.url());
}

// Each card on the Foundations and Guides indexes has a drawing (site/src/Index.tsx DRAWN), whole inside its picture
// and hidden from assistive technology: a new page without one would stand out as the only card of words.
for (const address of ['/foundations', '/guides']) {
  const w = workers[0];
  await openUrl(w.page, base + address); await ready(w.page, true);
  const cards = await w.page.evaluate(() => [...document.querySelectorAll('.site-card')].map((card) => {
    const box = card.querySelector('.site-card__preview--drawn'), r = box?.getBoundingClientRect(), d = box?.querySelector('.site-pixels')?.getBoundingClientRect();
    return { name: card.querySelector('h2')?.textContent, whole: !!r && !!d && d.width > 0 && d.left >= r.left && d.right <= r.right && d.top >= r.top && d.bottom <= r.bottom, hidden: box?.getAttribute('aria-hidden') === 'true' };
  }));
  const bad = cards.filter((c) => !c.whole || !c.hidden).map((c) => c.name);
  t(`${address}: every card has a drawing, whole and hidden from assistive technology`, cards.length > 0 && !bad.length, `${cards.length} cards; not in ${bad.join(', ')}`);
}

// The Changelog opens on the latest release, with each earlier one of its major in a row, and none of an older major.
{
  const w = workers[0], [latest = '', before = ''] = [...fs.readFileSync(path.join(PROJECT, 'CHANGELOG.md'), 'utf8').matchAll(/^## \[(\d[^\]]*)\]/gm)].map((m) => m[1] ?? '');
  await openUrl(w.page, base + '/changelog'); await ready(w.page, true);
  await w.page.getByRole('heading', { name: latest, exact: true }).waitFor({ timeout: 10000 }).catch(() => {});
  const heads = (await w.page.locator('main h2').allTextContents()).filter((h) => /^\d/.test(h.trim()));
  const major = latest.split('.')[0], others = heads.filter((h) => /^\d+\./.test(h.trim()) && !h.trim().startsWith(major + '.'));
  t('/changelog opens on the latest release, the earlier ones of its major in a row each', heads[0]?.trim() === latest && !others.length && (!before.startsWith(major + '.') || heads.some((h) => h.trim().startsWith(before + ', '))), heads.join(' | '));
}

// "On this page" is the contents' rail (site/src/Doc.tsx): pointing at it opens the list, inside the window even on a
// page with more headings than the window is tall.
{
  const w = workers[0];
  await w.page.setViewportSize({ width: 1280, height: 720 });
  await openUrl(w.page, base + '/components/button'); await ready(w.page, true);
  const rail = w.page.locator('.site-aside .srp-toc--rail');
  const hovered = await rail.hover({ timeout: 10000 }).then(() => '', (e) => String(e.message).split('\n')[0]);
  await w.page.waitForTimeout(500);
  const panel = hovered ? null : await w.page.evaluate(() => {
    const el = document.querySelector('.site-aside .srp-toc__panel');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { shown: getComputedStyle(el).opacity === '1', top: r.top, bottom: r.bottom, left: r.left, right: r.right, links: el.querySelectorAll('a').length };
  });
  t('/components/button: pointing at the rail opens "On this page", inside the window', !!panel && panel.shown && panel.links > 0 && panel.top >= 0 && panel.left >= 0 && panel.bottom <= 720 && panel.right <= 1280, hovered || JSON.stringify(panel));
  await w.page.mouse.move(0, 0);
  await w.page.setViewportSize({ width: 1280, height: 800 });
}

// A theme change on a page with a screen: the screen follows it, with no View Transition of its own inside the one
// the page runs (site/src/Frame.tsx), and the page is still there afterwards.
{
  const context = await workers[0].page.context().browser().newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  let crashed = false;
  page.on('crash', () => { crashed = true; });
  await page.goto(base + '/');
  const frame = page.frameLocator('.site-screen__page');
  await page.locator('.site-screen').scrollIntoViewIfNeeded();
  const drawn = await frame.locator('[data-site-frame]').waitFor({ timeout: 15000 }).then(() => '', (e) => String(e.message).split('\n')[0]);
  const inner = page.frames().find((f) => f.url().includes('/frame/'));
  const before = inner ? await inner.evaluate(() => document.documentElement.getAttribute('data-theme')) : null;
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole('button', { name: 'Switch to the dark theme' }).click();
  await page.waitForTimeout(1500);
  const after = crashed || !inner ? null : await inner.evaluate(() => ({ theme: document.documentElement.getAttribute('data-theme'), fades: typeof document.startViewTransition })).catch(() => null);
  const outer = crashed ? null : await page.evaluate(() => document.documentElement.getAttribute('data-theme')).catch(() => null);
  t('/: the light and dark switch changes the page and its screen together, the screen with no crossfade of its own',
    !drawn && !crashed && !!after && !!outer && outer.endsWith('-dark') && after.theme === outer && after.theme !== before && after.fades === 'undefined',
    drawn || JSON.stringify({ crashed, before, outer, after }));
  // A link in "On this page" glides to its heading: the sticky bar's own focus scroll doesn't jump there first.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(base + '/components/button');
  const link = page.locator('.site-aside .srp-toc__panel a').last();
  // Down the page a screen a frame and back first: WebKit's software rendering (CI) paints each part of a long page slowly
  // the first time, which held the main thread for the whole glide, so the first frame it drew was the end (16 Nov).
  // Once painted, it glides as Chromium does. This measures the glide, not the first paint.
  await page.evaluate(() => new Promise((done) => {
    const step = () => { if (scrollY + innerHeight < document.documentElement.scrollHeight - 1) { scrollBy(0, innerHeight); requestAnimationFrame(step); } else { scrollTo(0, 0); requestAnimationFrame(() => requestAnimationFrame(done)); } };
    requestAnimationFrame(step);
  }));
  const glide = await page.locator('.site-aside .srp-toc--rail').hover({ timeout: 15000 }).then(() => link.evaluate((a) => new Promise((done) => {
    const ys = [], t0 = performance.now();
    const tick = () => { ys.push(Math.round(window.scrollY)); if (performance.now() - t0 < 1500) requestAnimationFrame(tick); else done(ys); };
    a.addEventListener('click', () => requestAnimationFrame(tick), { once: true });
    /** @type {HTMLElement} */ (a).click();
  }))).catch((e) => String(e.message).split('\n')[0]);
  const end = Array.isArray(glide) ? glide[glide.length - 1] : 0;
  t('/components/button: a link in "On this page" glides to its heading rather than jumping there',
    Array.isArray(glide) && end > 720 && glide.filter((y) => y > 0 && y < end).length >= 2,   // WebKit glides in ~300ms: two or three frames on CI
    Array.isArray(glide) ? 'the page was at ' + glide.slice(0, 8).join(', ') + ' on the first frames, and ended at ' + end : glide);
  await context.close();
}

// A story held back on arrival runs when asked: its button puts the story's dialog, menu or tooltip on top of the page.
// Every one of them, on every page: an example whose open state only its args set (open: true) stayed open over the
// page, deaf to Escape, until the site let its onOpenChange close it (FabMenu, 18 Dec). A narrowed run may open no page
// with one: it leaves this to the runs that open every page.
if ((heldPages.size || !only) && t('some page has a story that waits behind its button', heldPages.size > 0, 'no page shows "Open the example": is anything still held back?')) {
  const w = workers[0];
  const stuck = [];
  for (const [at, count] of heldPages) {
    await openUrl(w.page, base + at); await ready(w.page, true);
    for (let i = 0; i < count; i++) {
      const button = w.page.locator('.site-demo .site-held button').nth(i);
      const named = await button.textContent({ timeout: 5000 }).then((n) => n?.replace(/^Open the example:?\s*/, '') || `#${i + 1}`, () => `#${i + 1}`);
      await button.scrollIntoViewIfNeeded().catch(() => {});
      const pressed = await button.click({ timeout: 10000 }).then(() => '', (e) => String(e.message).split('\n')[0]);
      const opened = pressed || await w.page.waitForFunction(() => [...document.querySelectorAll('dialog, [popover]')].some((e) => e.matches(':modal, :popover-open')), null, { timeout: 5000 }).then(() => '', (e) => String(e.message).split('\n')[0]);
      if (opened) { stuck.push(`${at} "${named}" didn't open: ${opened}`); continue; }
      // Closed, it can be opened again: the button comes back, with focus on it.
      await w.page.keyboard.press('Escape');
      const back = await w.page.waitForFunction(() => document.activeElement?.closest('.site-demo .site-held') != null, null, { timeout: 5000 }).then(() => '', () => 'no');
      if (back) { stuck.push(`${at} "${named}": Escape left it open, or focus didn't come back to its button`); await openUrl(w.page, base + at); await ready(w.page, true); }
    }
  }
  t(`every example behind "Open the example" (${[...heldPages.values()].reduce((a, b) => a + b, 0)} on ${heldPages.size} pages) opens, closes on Escape, and gives focus back to its button`, !stuck.length, stuck.slice(0, 8).join(' | '));
}

// A Do and its Don't show a component that fills its width (an Accordion) as wide as each other, not each as wide as its words.
if (!only || only.has('Accordion')) {
  const w = workers[0];
  await openUrl(w.page, base + '/components/accordion'); await ready(w.page, true);
  const widths = await w.page.evaluate(() => [...(document.querySelector('.sb-dodont__pair')?.querySelectorAll('.srp-accordion') ?? [])].map((a) => Math.round(a.getBoundingClientRect().width)));
  t('/components/accordion: the Do and the Don\'t are as wide as each other', widths.length === 2 && widths[0] === widths[1] && widths[0] >= 280, `widths ${widths.join(', ')}`);
}

// A pattern's screen is laid out for a laptop on a wide window, so one with a sidebar shows it, and for the phone on a phone.
if (!only || only.has('Dashboard')) {
  const context = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const frame = () => page.evaluate(() => { const f = /** @type {HTMLIFrameElement} */ (document.querySelector('.site-demo__frame')), r = f.getBoundingClientRect(), d = /** @type {Element} */ (f.closest('.site-demo')).getBoundingClientRect(); return { laidOut: f.clientWidth, drawn: Math.round(r.width), box: Math.round(d.width) }; });
  await openUrl(page, base + '/patterns/dashboard'); await ready(page, true);
  const wide = await frame();
  t('/patterns/dashboard: its screen is laid out for a laptop and drawn to fit its box', wide.laidOut >= 1024 && Math.abs(wide.box - wide.drawn) <= 3, JSON.stringify(wide));
  await page.setViewportSize({ width: 390, height: 800 });
  const narrow = await frame();
  t('/patterns/dashboard: on a phone its screen is as wide as its box', narrow.laidOut === narrow.drawn && Math.abs(narrow.box - narrow.drawn) <= 3, JSON.stringify(narrow));
  await context.close();
}

// A component a language changes has one example in the language someone picks ("Languages and RTL", site/src/blocks.tsx):
// Arabic until then, whatever the browser speaks, and the pick is kept for the next page, with the page around it still
// English. The words of a language are fetched only once the example comes near or it is picked, so the top of a page
// costs a phone nothing more.
{
  const context = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', locale: 'ar-EG' });
  const page = await context.newPage();
  const errors = [], packs = [];
  page.on('pageerror', (e) => errors.push(said(String(e))));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(said(m.text())); });
  page.on('request', (r) => { const m = /\/assets\/((?:id|ja|ar|de|zh)-[^/]*\.js)$/.exec(r.url()); if (m) packs.push(m[1]); });
  const awake = () => page.waitForFunction(() => !document.querySelector('[data-site-demo][inert]'), null, { timeout: 15000 }).catch(() => {});
  const SECTION = 'section[aria-labelledby="languages-and-rtl"]';
  const stage = page.locator(`${SECTION} .site-demo__stage`);
  const now = () => page.evaluate((section) => {
    const e = document.querySelector(`${section} .site-demo__stage`);
    return { page: `${document.documentElement.lang} ${getComputedStyle(document.documentElement).direction}`, lang: e?.getAttribute('lang') ?? '', dir: e ? getComputedStyle(e).direction : '', text: e?.textContent ?? '',
      others: document.querySelectorAll('#article .site-demo__stage[lang]').length };
  }, SECTION);
  const choice = page.locator(SECTION).getByLabel('Language', { exact: true });
  /** @param {string} id */
  const pick = (id) => choice.selectOption(id, { timeout: 10000 });
  const note = page.locator(SECTION).getByRole('button', { name: 'About this translation' });
  const said = (e) => String(e.message).split('\n')[0];
  await openUrl(page, base + '/components/calendar'); await ready(page, true); await awake();
  const first = await now();
  t('the top of a page fetches no language, in an Arabic browser too', !first.lang && first.dir === 'ltr' && /January|February|March|April|May|June|July|August|September|October|November|December/.test(first.text) && !packs.length,
    JSON.stringify({ ...first, text: first.text.slice(0, 80), packs }));
  const turned = await page.locator(SECTION).scrollIntoViewIfNeeded().then(() => stage.and(page.locator('[lang="ar"]')).waitFor({ timeout: 10000 })).then(() => '', said);
  const arabic = await now();
  t('near the screen, that one example turns to Arabic and reads right to left, and the rest of the page stays English', !turned && arabic.others === 1 && arabic.dir === 'rtl' && /[\u0600-\u06ff]/.test(arabic.text) && arabic.page === 'en ltr' && packs.length === 1,
    turned || JSON.stringify({ ...arabic, text: arabic.text.slice(0, 80), packs }));
  // The words were translated by a machine, which the note says in English and then in the language, each marked as its own.
  await note.click();
  const told = await page.getByRole('dialog', { name: 'About this translation' }).evaluate((e) => [...e.querySelectorAll('p')].map((p) => [p.closest('[lang]')?.getAttribute('lang'), getComputedStyle(p).direction, p.textContent])).catch((e) => [[said(e)]]);
  t('the note says a machine translated it, in English and in Arabic', told.length === 2 && /^AI translated/.test(String(told[0][2])) && String(told[1][0]).startsWith('ar') && told[1][1] === 'rtl' && /[\u0600-\u06ff]/.test(String(told[1][2])), JSON.stringify(told));
  await page.keyboard.press('Escape');
  const japanese = await pick('ja').then(() => stage.and(page.locator('[lang="ja"]')).waitFor({ timeout: 10000 })).then(() => '', said);
  t('Japanese picked after Arabic reads left to right again', !japanese && (await now()).dir === 'ltr', japanese);
  await openUrl(page, base + '/components/pagination'); await ready(page, true); await awake();
  const kept = await stage.and(page.locator('[lang="ja"]')).waitFor({ timeout: 10000 }).then(() => '', said);
  t('the picked language is kept on the next page', !kept, kept);
  // A whole screen is a page of its own in a frame: its document takes the language.
  await openUrl(page, base + '/showcase'); await ready(page, false);
  const screen = page.frameLocator('iframe.site-screen__page');
  const framed = await page.getByLabel('Example language', { exact: true }).selectOption('ar', { timeout: 10000 })
    .then(() => screen.locator('html[lang="ar"][dir="rtl"] [data-site-frame] > *').first().waitFor({ timeout: 30000 })).then(() => '', said);
  t('/showcase shows its screen in the picked language, right to left', !framed, framed);
  await page.getByLabel('Example language', { exact: true }).selectOption('en');
  await openUrl(page, base + '/components/pagination'); await ready(page, true); await awake();
  await page.locator(SECTION).scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  const back = await now();
  t('English has no note about its translation', !(await note.count()));
  t('English picked again is kept too, not turned to Arabic', !back.lang && back.dir === 'ltr', JSON.stringify({ lang: back.lang, dir: back.dir }));
  t('the language picker works with no error', !errors.length, errors.slice(0, 3).join(' | '));
  await context.close();
}

// The site in its other languages, at /id, /ja and /ar (right to left): the frame, the section pages and the examples speak it, a docs page
// says it's still in English and is marked so, links stay in the language, and the search finds a page by the words
// people type there, in Japanese with no spaces between them and in Arabic with "the" written onto the word (site/src/words.ts, search.ts).
for (const [id, section, note, query, found] of [['id', 'Komponen', 'belum diterjemahkan', 'pilih tanggal', 'DatePicker'], ['ja', 'コンポーネント', '翻訳されていない', '日付を選ぶ', 'DatePicker'], ['ar', 'المكونات', 'لم تُترجم', 'اختيار تاريخ', 'DatePicker']]) {
  const direction = LANGUAGES.find((l) => l.id === id)?.dir ?? 'ltr';
  const context = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(said(String(e))));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(said(m.text())); });
  await openUrl(page, `${base}/${id}/components`); await ready(page, false);
  const index = await page.evaluate(() => ({ lang: document.documentElement.lang, dir: getComputedStyle(document.documentElement).direction, card: getComputedStyle(document.querySelector('.site-card .srp-card__description')).direction, h1: document.querySelector('main h1')?.textContent, title: document.title }));
  t(`/${id}/components is in its language and reads its way, its cards' English left to right`, index.lang === id && index.dir === direction && index.card === 'ltr' && index.h1 === section && index.title === titles.get(`/${id}/components`), JSON.stringify(index));
  await page.locator('.site-search').click();
  await page.keyboard.type(query); await page.waitForTimeout(200);
  const first = await page.evaluate(() => document.querySelector('[role="option"]')?.textContent ?? '');
  t(`/${id}: the search finds ${found} by "${query}"`, first.startsWith(found), first.slice(0, 60) || 'nothing');
  await page.keyboard.press('Enter');
  const went = await page.waitForURL(`${base}/${id}/components/datepicker`, { timeout: 5000 }).then(() => ready(page, true)).catch((e) => String(e.message).split('\n')[0]);
  await page.waitForFunction(() => !document.querySelector('[data-site-demo][inert]'), null, { timeout: 15000 }).catch(() => {});
  const doc = await page.evaluate(() => ({
    note: document.querySelector('.site-untranslated')?.textContent ?? '', article: document.querySelector('#article')?.closest('[lang]')?.getAttribute('lang'), reads: getComputedStyle(document.querySelector('#article')).direction,
    example: document.querySelector('#article .site-demo__stage')?.getAttribute('lang'),
    out: [...document.querySelectorAll('.site a[href^="/"]')].filter((a) => !a.closest('[data-site-demo]')).map((a) => a.getAttribute('href')).filter((h) => !/^\/(id|ja|ar)(\/|$)/.test(h ?? '')),
  }));
  t(`/${id}/components/datepicker says it's in English, and its examples speak ${id}`, !went && doc.note.includes(note) && doc.article === 'en' && doc.reads === 'ltr' && doc.example === id, went || JSON.stringify({ ...doc, out: undefined }));
  await openUrl(page, `${base}/${id}/about`); await ready(page, false);
  const title = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('main h1')); return parseFloat(s.lineHeight) / parseFloat(s.fontSize); });
  t(`/${id}/about: a large English title keeps English line spacing`, title < 1.2, `its lines are ${title} times its size apart`);
  t(`/${id}/components/datepicker: its links stay in the language`, !doc.out.length, [...new Set(doc.out)].slice(0, 6).join(', '));
  await page.setViewportSize({ width: 320, height: 640 });
  for (const at of ['', '/components', '/showcase', '/components/datepicker']) {
    await openUrl(page, `${base}/${id}${at}`); await ready(page, at.includes('datepicker'));
    await page.waitForTimeout(300);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    t(`/${id}${at} doesn't scroll sideways at 320px`, wide <= 0, `the page is ${wide}px wider: ${wide > 0 ? await page.evaluate(STICKS_OUT) : ''}`);
  }
  // The components' own words are longer in some languages: beside them an example's title still keeps its words whole.
  for (const at of ['/components/chart', '/components/kanban']) {
    await openUrl(page, `${base}/${id}${at}`); await ready(page, true);
    await page.waitForFunction(() => !document.querySelector('[data-site-demo][inert]'), null, { timeout: 15000 }).catch(() => {});
    const cramped = await page.evaluate(SQUEEZED);
    t(`/${id}${at}: no example is squeezed until it can't be read at 320px`, !cramped.length, cramped.slice(0, 4).join('; '));
  }
  t(`/${id}: its pages draw with no error`, !errors.length, errors.slice(0, 3).join(' | '));
  await context.close();
}

// The language menu in the top bar opens the same page in the picked language, and an address without a language opens in
// it from then on, until English is picked again. Nothing changes before someone picks (site/src/words.ts openIn).
{
  const context = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', locale: 'ja-JP' });
  const page = await context.newPage();
  const errors = [];
  // Leaving a page cuts off the examples it is still loading, and Firefox reports each as an error on the page it leaves
  // ("error loading dynamically imported module", Cross-browser on 31 Dec 2026 and 1 Jan 2027), which nobody meets: from
  // the moment a new page is asked for until it has loaded, that error is the old page's, not the new one's.
  let leaving = false;
  page.on('request', (r) => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) leaving = true; });
  page.on('load', () => { leaving = false; });
  const cutOff = (text) => leaving && /error loading dynamically imported module/.test(text);
  page.on('pageerror', (e) => { if (!cutOff(String(e))) errors.push(said(String(e))); });
  page.on('console', (m) => { if (m.type() === 'error' && !cutOff(m.text())) errors.push(said(m.text())); });
  const at = () => new URL(page.url()).pathname + new URL(page.url()).hash;
  /** Picks a language in the top bar and waits for its address. */
  const pick = async (name, to) => {
    await page.locator('.srp-navbar').getByRole('button', { name: /: (English \(US\)|Bahasa Indonesia|日本語|العربية)$/ }).click();
    await page.getByRole('menuitemradio', { name, exact: true }).click();
    return page.waitForURL(base + to, { timeout: 10000 }).then(() => ready(page, false)).then((x) => x || '', (e) => String(e.message).split('\n')[0]);
  };
  await openUrl(page, base + '/components'); await ready(page, false);
  t('a Japanese browser gets the English page until someone picks a language', at() === '/components', at());
  await page.locator('.srp-navbar').getByRole('button', { name: 'Language: English (US)' }).click();
  const names = await page.getByRole('menuitemradio').allTextContents();
  t("the top bar's menu has the site's languages by their own names", names.join() === LANGUAGES.map((l) => l.name).join(), names.join());
  await page.keyboard.press('Escape');
  const arabic = await pick('العربية', '/ar/components');
  t('Arabic picked in the top bar opens the same page in Arabic, right to left', !arabic && await page.evaluate(() => getComputedStyle(document.documentElement).direction) === 'rtl', arabic || at());
  await openUrl(page, base + '/components/button?x=1#when-to-use'); await ready(page, true);
  t('an address without a language then opens in Arabic, at the same place', at() === '/ar/components/button#when-to-use' && page.url().includes('?x=1'), page.url());
  await openUrl(page, base + '/ja/components'); await ready(page, false);
  t('an address with a language stays in it', at() === '/ja/components', at());
  const english = await pick('English (US)', '/components');
  await openUrl(page, base + '/showcase'); await ready(page, false);
  t('English picked again is kept too', !english && at() === '/showcase', english || at());
  t("the top bar's links are in sight on a 1280px laptop", await page.locator('.srp-navbar__nav a').last().isVisible());
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/', '/ar']) {
    await openUrl(page, base + path); await ready(page, false);
    if (path === '/') await page.waitForTimeout(300);
    const out = await page.evaluate(() => [...document.querySelectorAll('.srp-navbar a, .srp-navbar button')].filter((e) => e.checkVisibility()).map((e) => ({ e, r: e.getBoundingClientRect() }))
      .filter(({ r }, i, all) => r.width && (r.left < 0 || r.right > innerWidth || all.some((o, j) => j > i && o.r.width && !o.e.contains(all[i].e) && !all[i].e.contains(o.e) && Math.min(o.r.right, r.right) - Math.max(o.r.left, r.left) > 1 && Math.min(o.r.bottom, r.bottom) - Math.max(o.r.top, r.top) > 1))).map(({ e }) => e.getAttribute('aria-label') || e.textContent));
    t(`${path}: the top bar's buttons fit at 320px`, !out.length, out.join(', '));
  }
  t('the language menu works with no error', !errors.length, errors.slice(0, 3).join(' | '));
  await context.close();
}

// The front page and the site's own pages: each draws, has one title, and links only to pages the site has.
{
  const w = workers[0];
  for (const at of ['/', ...OWN]) {
    w.errors.length = 0;
    const failed = await openUrl(w.page, base + at) || await ready(w.page, false);
    if (!t(`${at} opens`, !failed, failed)) continue;
    // A screen (site/src/Screen.tsx) is a story on a page of its own, in a frame: it has drawn once that page has content.
    const screens = w.page.locator('iframe.site-screen__page');
    // The showcase draws its screen once the pattern's stories have loaded, after the page is ready (WebKit can take longer).
    if (at === '/showcase') await screens.first().waitFor({ state: 'attached', timeout: 30000 }).catch(() => {});
    let drawn = '';
    if (await screens.count()) {
      await screens.first().scrollIntoViewIfNeeded();
      drawn = await screens.first().contentFrame().locator('[data-site-frame] > *').first().waitFor({ timeout: 30000 }).then(() => '', (e) => String(e.message).split('\n')[0]);
    }
    if (at === '/showcase') t('/showcase shows a pattern as a screen', (await screens.count()) === 1 && !drawn, drawn || 'the page has no screen');
    else if (await screens.count()) t(`${at} draws its screen`, !drawn, drawn);
    await w.page.waitForTimeout(500);
    const seen = await w.page.evaluate(() => ({
      h1: [...document.querySelectorAll('main h1')].map((h) => h.textContent.trim()),
      broken: document.querySelectorAll('.site-broken').length,
      links: [...new Set([...document.querySelectorAll('main a[href]')].map((a) => {
        const h = a.getAttribute('href');
        return /^(?:\/|#|\?|[a-z][a-z0-9+.-]*:)/i.test(h) ? h : new URL(/** @type {HTMLAnchorElement} */ (a).href).pathname;
      }))],
    }));
    const inScreen = await screens.count() ? await screens.first().contentFrame().locator('.site-broken').count() : 0;
    t(`${at} draws with no error`, !w.errors.length && !seen.broken && !inScreen, [...w.errors.slice(0, 3), seen.broken || inScreen ? 'part of the page shows an error instead of its content' : ''].filter(Boolean).join(' | '));
    t(`${at} has one title`, seen.h1.length === 1, `its h1s: ${JSON.stringify(seen.h1)}`);
    const title = await w.page.title();
    t(`${at} keeps the title its address serves`, title === titles.get(at), `it sets "${title}", its page says "${titles.get(at)}" (tools/site/head.mjs)`);
    const lost = seen.links.filter((h) => h.startsWith('/') && !known.has(h.split('#')[0].replace(/\/$/, '') || '/'));
    t(`${at}: every link to another page of the site leads to one`, !lost.length, `no page for ${lost.slice(0, 8).join(', ')}`);
  }
  // The showcase's theme settings are the front page's: one picked there is still on here, one picked here reaches the
  // framed screen, and the attributes to copy say what is on.
  {
    const fresh = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await fresh.newPage();
    await openUrl(page, base + '/'); await ready(page, false);
    await page.getByRole('group', { name: 'Density' }).getByRole('button', { name: 'Compact' }).click();
    await openUrl(page, base + '/showcase'); await ready(page, false);
    const choose = (group, name) => page.getByRole('group', { name: group }).getByRole('button', { name, exact: true }).click();
    await choose('Roundness', 'Round'); await choose('Contrast', 'High contrast'); await choose('Light and dark', 'Dark');
    await page.getByLabel('Brand', { exact: true }).selectOption('violet');
    const frame = page.locator('iframe.site-screen__page').contentFrame();
    await frame.locator('[data-site-frame] > *').first().waitFor({ timeout: 30000 }).catch(() => {});
    const want = { density: 'compact', radius: 'round', contrast: 'more', theme: 'violet-dark' };
    const on = async () => JSON.stringify(await frame.locator('html').evaluate((e) => ({ density: e.dataset.density, radius: e.dataset.radius, contrast: e.dataset.contrast, theme: e.dataset.theme })));
    let got = await on();
    for (let n = 0; n < 20 && got !== JSON.stringify(want); n++) { await page.waitForTimeout(100); got = await on(); }
    t("/showcase: the front page's density and the theme picked here reach the screen", got === JSON.stringify(want), got);
    await fresh.close();
  }
  // A story's own page that names no story says so, rather than staying blank.
  const none = await openUrl(w.page, base + '/frame/patterns-nothing--default') || await ready(w.page, false);
  t('/frame/… with no such story says there is none', !none, none);
  // An address with no page is a real 404, and still shows the site's own "no page here". In a page of its own: the
  // frame page above can still be navigating, which Firefox and WebKit let interrupt this one (the Cross-browser run).
  const lost404 = await w.page.context().newPage();
  const response = await lost404.goto(base + '/components/no-such-component');
  const missing = await ready(lost404, false);
  const said = await lost404.evaluate(() => document.querySelector('main h1')?.textContent?.trim() ?? '');
  await lost404.close();
  t('an address with no page answers 404 and says there is no page', response?.status() === 404 && !missing && said === 'Page not found',
    `status ${response?.status()}, heading "${said}"${missing ? `, ${missing}` : ''}`);
}

// A tab opened before a new version went live asks for files the host no longer has (each version's files are named by
// their content) as soon as it moves to another page: it loads the page again, the new version's, rather than saying
// "Something went wrong", even for a moment while the new version's page is on its way (it flashed over the whole page,
// 19 December 2026). From the front page, and from a docs page to another.
for (const [from, to] of [['/', '/changelog'], ['/components/button', '/components/badge']]) {
  const context = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  // Whether the error showed at any moment, kept in the tab's session storage, which outlives the reload.
  await page.addInitScript(() => {
    // An error boundary's message, not the words: a page's own text can say "couldn’t load" (Badge's changes do).
    const said = () => {
      const shown = document.querySelector('[data-component="error-boundary"]');
      if (shown && !sessionStorage.getItem('serupa-test-broke')) sessionStorage.setItem('serupa-test-broke', `${location.pathname}: ${shown.textContent}`);
    };
    new MutationObserver(said).observe(document, { childList: true, subtree: true, characterData: true });
  });
  const failed = await openUrl(page, base + from) || await ready(page, false);
  gone = true;
  await page.evaluate((to) => /** @type {HTMLAnchorElement} */ (document.querySelector(`a[href$="${to}"]`)).click(), to);
  const shown = failed || await ready(page, true);
  const broken = await page.evaluate(() => document.body.textContent?.includes('Something went wrong'));
  const flashed = await page.evaluate(() => sessionStorage.getItem('serupa-test-broke'));
  gone = false;
  t(`a page still opens when the version it was loaded from is gone (it loads the new one), ${from} to ${to}`, !shown && !broken && !flashed,
    shown || (broken ? 'it says "Something went wrong"' : `it flashes an error before the new version's page arrives, on ${flashed}`));
  await context.close();
}

// The Countdown page's live example ticks on the site, as it would in an app (its other examples hold a fixed time).
{
  const context = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const failed = await openUrl(page, base + '/components/countdown') || await ready(page, true);
  const read = () => page.evaluate(() => document.querySelector('#article')?.textContent ?? '');
  const before = failed ? '' : await read();
  await page.waitForTimeout(2200);
  t('/components/countdown has an example that ticks', !failed && before !== await read(), failed || 'nothing on the page changed in two seconds');
  await context.close();
}

// The search finds a component by another name it's known by (its README's "**Also called:**" line): "snackbar" is a
// Toast, "modal" a Dialog, so someone who comes from another system needn't know Serupa's word first.
{
  const context = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const failed = await openUrl(page, base + '/getting-started') || await ready(page, true);
  for (const [word, name] of [['snackbar', 'Toast'], ['modal', 'Dialog']]) {
    let found = '';
    if (!failed) {
      await page.getByRole('button', { name: /^Search/ }).first().click();
      const box = page.getByRole('combobox');
      await box.fill(word);
      found = await page.getByRole('option').first().innerText({ timeout: 2000 }).catch(() => '');
      await page.keyboard.press('Escape');
    }
    t(`the search finds ${name} by "${word}"`, !failed && found.split('\n')[0].trim() === name, failed || `its first result is "${found.split('\n')[0] || 'nothing'}"`);
  }
  await context.close();
}

// A page that shows no changes, no test list and no token explorer doesn't download the changelog, the tests' names
// or every component's tokens, the heaviest data in the docs: they load when a section that reads them is drawn
// (docs/blocks.tsx), not with every page.
{
  const changelog = (/[A-Za-z][A-Za-z ,]{40,}/.exec(fs.readFileSync(path.join(PROJECT, 'CHANGELOG.md'), 'utf8').split('\n').find((l) => /^- .{80,}/.test(l)) ?? '')?.[0] ?? '').slice(0, 40);
  // The longest description of a component token (<Name>.tokens.json), which only the token explorer shows.
  const said = [];
  for (const n of fs.readdirSync(path.join(PROJECT, 'src', 'components'))) {
    const dir = path.join(PROJECT, 'src', 'components', n);
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.tokens.json'))) {
      JSON.stringify(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), (k, v) => { if (k === '$description' && typeof v === 'string') said.push(v); return v; });
    }
  }
  const tokens = said.map((d) => /[A-Za-z][A-Za-z ,]{40,}/.exec(d)?.[0] ?? '').sort((a, c) => c.length - a.length)[0]?.slice(0, 40) ?? '';
  const context = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  /** @type {Promise<string>[]} */
  const scripts = [];
  page.on('response', (r) => { if (r.url().endsWith('.js')) scripts.push(r.text().catch(() => '')); });
  const failed = await openUrl(page, base + '/foundations/colors-and-themes') || await ready(page, true);
  await page.waitForTimeout(1000);
  const loaded = await Promise.all(scripts);
  for (const [what, marker] of [['the changelog', changelog], ['every component\'s tokens', tokens]]) {
    const carried = loaded.some((js) => js.includes(marker));
    t(`/foundations/colors-and-themes doesn't download ${what}`, !failed && marker.length === 40 && !carried,
      failed || (marker.length < 40 ? `nothing of ${what} to look for` : `a script it loads carries ${what} ("${marker}")`));
  }
  await context.close();
}

// On a phone, a page doesn't jump as it arrives: the footer once showed under the loading page, then jumped away when
// the page came (a layout shift of 0.11; under 0.1 is good, by Core Web Vitals). The CPU runs four times slower, as on
// a mid-range phone, so the loading page shows for long enough to be measured.
{
  const context = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await context.newCDPSession(page).then((cdp) => cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })).catch(() => {});
  await page.addInitScript(() => {
    /** @type {any} */ (window).__shift = 0;
    new PerformanceObserver((list) => { for (const e of /** @type {any[]} */ (list.getEntries())) if (!e.hadRecentInput) /** @type {any} */ (window).__shift += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  const failed = await openUrl(page, base + '/components/button') || await ready(page, true);
  await page.waitForTimeout(1000);
  const shift = await page.evaluate(() => /** @type {any} */ (window).__shift);
  t('/components/button doesn\'t jump as it arrives on a phone (layout shift under 0.1)', !failed && shift < 0.1, failed || `layout shift ${shift.toFixed(3)}`);
  await context.close();
}

// The front page's boxes change the page they are on: each choice lands on <html>, where the tokens read it, and in the
// screen's frame; another language opens that language's page with them; and leaving takes them off.
{
  const context = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'light', reducedMotion: 'reduce' });
  const page = await context.newPage();
  // Until it has loaded, the screen's frame has a document with nothing in it. On a busy machine the page sometimes looked
  // into it then, and the whole page said "Something went wrong" (23 December 2026).
  await page.addInitScript(() => {
    const real = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'contentDocument').get, loaded = new WeakSet();
    document.addEventListener('load', (e) => loaded.add(e.target), true);
    Object.defineProperty(HTMLIFrameElement.prototype, 'contentDocument', { configurable: true, get() { return loaded.has(this) ? real.call(this) : new Document(); } });
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const on = () => page.evaluate(() => { const { radius, density, contrast, icons } = document.documentElement.dataset; return [radius, density, contrast, icons].join(); });
  const press = (group, name) => page.getByRole('group', { name: group, exact: true }).getByRole('button', { name, exact: true }).click();
  const went = await (async () => {
    await page.goto(base + '/'); await ready(page, false);
    for (const [group, name] of [['Roundness', 'Sharp'], ['Density', 'Compact'], ['Contrast', 'High contrast'], ['Icons', 'Outline'], ['Light and dark', 'Dark']]) await press(group, name);
  })().then(() => '', (e) => String(e.message).split('\n')[0]);
  const chosen = went ? '' : await on(), WANT = 'sharp,compact,more,outline';
  t('/: the boxes change the roundness, density, contrast, icons and theme of the page', chosen === WANT && await page.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'blue-dark', went || chosen);
  if (!went) {
    await page.locator('.site-screen').scrollIntoViewIfNeeded();
    const framed = await page.frameLocator('.site-screen__page').locator('html[data-radius="sharp"][data-density="compact"][data-icons="outline"]').waitFor({ state: 'attached', timeout: 15000 }).then(() => '', (e) => String(e.message).split('\n')[0]);
    t('/: its screen takes the same settings', !framed, framed);
    // The slot machine lands on another color, says its name, and Finish closes it with the focus back on its square.
    const spin = page.getByRole('button', { name: 'Random color' });
    await spin.click();
    const machine = page.getByRole('dialog', { name: 'Random color' });
    const name = await machine.getByRole('status').textContent({ timeout: 5000 }).catch((e) => String(e.message).split('\n')[0]);
    const brand = await page.evaluate(() => document.documentElement.getAttribute('data-theme').replace(/-dark$/, ''));
    t('/: the slot machine picks another color and says its name', brand !== 'blue' && name.toLowerCase() === brand, `the page is ${brand}, the machine says "${name}"`);
    await machine.getByRole('button', { name: 'Finish' }).click();
    const closed = await machine.waitFor({ state: 'hidden', timeout: 5000 }).then(() => spin.evaluate((e) => e === document.activeElement), () => false);
    t('/: Finish closes the slot machine and gives the focus back', closed);
    await press('Language', '日本語');
    const there = await page.waitForURL(`${base}/ja`, { timeout: 10000 }).then(() => ready(page, false)).then((x) => x || '', (e) => String(e.message).split('\n')[0]);
    const kept = there ? '' : await on();
    t('/: another language opens with the same settings', kept === WANT, there || kept);
    await page.locator('.site-box--door').first().click().catch(() => { /* the check below says so */ });
    const left = await page.waitForURL(`${base}/ja/foundations`, { timeout: 10000 }).then(() => page.waitForFunction(() => !document.querySelector('.site-home'), null, { timeout: 10000 })).then(() => on(), (e) => String(e.message).split('\n')[0]);
    t('/: its settings stay on the front page', left === ',,,', left);
  }
  t('/: its boxes work with no error', !errors.length, errors.slice(0, 3).join(' | '));
  await context.close();
}

// The site's own frame: the front page, the site's own pages, an index and a page of each kind, in every theme and on
// a phone.
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const FRAME = ['/', ...OWN, '/components', '/components/button', '/foundations/colors-and-themes', '/getting-started'];
const themes = tokens().color.themes.map((x) => x.id);
// A page to each worker: one after the other, the eight pages in every theme took three of the check's six minutes (16 Nov).
await inParallel(FRAME, workers, async (at, w) => {
  const failed = await openUrl(w.page, base + at) || await ready(w.page, pages.some((p) => p.path === at));
  if (!t(`${at} opens for the frame's checks`, !failed, failed)) return;
  // An anatomy picture (docs/anatomy.tsx) turns inert, and so leaves the tab order, once its story has opened what it opens.
  await w.page.waitForFunction(() => [...document.querySelectorAll('.sb-anatomy__stage')].every((x) => x instanceof HTMLElement && x.inert), null, { timeout: 5000 }).catch(() => {});
  // The showcase's screen arrives after the page (its State select is disabled until then).
  if (at === '/showcase') await w.page.waitForSelector('.site-screen__page', { timeout: 10000 }).catch(() => {});
  // Run in the page from outside rather than added as a <script>, which the site's Content-Security-Policy blocks.
  await w.page.evaluate(axe);
  for (const theme of themes) {
    await w.page.evaluate((th) => { const [brand, mode] = th.split('-'); window.Serupa.theme.set({ brand, mode }); }, theme);
    // A color still fading (a control that just woke, the theme's own change) is read mid-way and fails by chance:
    // wait for the transitions under way, two seconds at most.
    await w.page.evaluate(() => Promise.race([new Promise((done) => setTimeout(done, 2000)),
      Promise.all(document.getAnimations().filter((x) => x instanceof CSSTransition && x.playState === 'running').map((x) => x.finished.catch(() => {})))]));
    const v = await w.page.evaluate(async () => {
      // The stories are checked where they live (Storybook's check); here it's the frame and the page's own text.
      const r = await window.axe.run({ exclude: [['[data-site-demo]']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'] } });
      // The token plan's amber text on its own 8% tint is 4.49:1 on white, and the plan keeps it (Diki, 12 December 2026).
      // White text on the bright fills (orange-600, amber-500, lime-500, green-600, emerald-500, teal-500, cyan-500, sky-500,
      // pink-500) is under 4.5:1, an accepted exception (Diki, 13 December 2026), held to BRIGHT_WHITE_FLOOR (1.9:1).
      const brightWhite = (d) => d.fgColor === '#ffffff' && ['#ea580c', '#f59e0b', '#84cc16', '#16a34a', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#ec4899'].includes(d.bgColor) && d.contrastRatio >= 1.9;
      // A calendar's days of another month, a placeholder and a Stepper's steps not reached yet step back in fg-tertiary, 3:1 or more (Diki, 23 and 24 December 2026, 1 January 2027).
      const stepsBack = (n) => { const d = n.any?.[0]?.data; return !!d && d.contrastRatio >= 3 && !!document.querySelector(n.target.join(' '))?.matches('.srp-calendar__day--outside, .srp-event-calendar__day--outside .srp-event-calendar__date, .srp-select[data-empty] .srp-select__field, :is(.srp-cascade-select__value, .srp-period-picker__value)[data-empty], .srp-inline-edit__text--placeholder, .srp-stepper__step[data-state="upcoming"] :is(.srp-stepper__indicator, .srp-stepper__title, .srp-stepper__description)'); };
      const planned = (n) => { const d = n.any?.[0]?.data; return !!d && ((d.fgColor === '#b45309' && d.contrastRatio >= 4.45) || brightWhite(d) || stepsBack(n)); };
      return r.violations.map((x) => ({ ...x, nodes: x.id === 'color-contrast' ? x.nodes.filter((n) => !planned(n)) : x.nodes }))
        .filter((x) => x.nodes.length).map((x) => `${x.id}: ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(', ')}`);
    });
    t(`${at} · axe (WCAG 2.2 AA), ${theme}`, !v.length, v.slice(0, 4).join(' | '));
  }
  await w.page.evaluate(() => window.Serupa.theme.reset());
});
const w = workers[0];
await w.page.setViewportSize({ width: 320, height: 640 });
for (const at of FRAME) {
  w.errors.length = 0;
  const failed = await openUrl(w.page, base + at) || await ready(w.page, pages.some((p) => p.path === at));
  if (failed) { t(`${at} opens at 320px`, false, failed); continue; }
  // Opened on a phone, the page takes over the server's HTML without a mismatch: a first render that reads the
  // window's width draws something else than the server did, and React throws the page away and draws it again.
  await w.page.waitForFunction(() => document.readyState === 'complete', null, { timeout: 30000 }).catch(() => {});
  await w.page.waitForTimeout(500);
  t(`${at} hydrates on a 320px phone with no error`, !w.errors.length, w.errors.slice(0, 3).join(' | '));
  const wide = await w.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  t(`${at} doesn't scroll sideways at 320px`, wide <= 0, `the page is ${wide}px wider than the screen: ${wide > 0 ? await w.page.evaluate(STICKS_OUT) : ''}`);
}

for (const x of workers) await x.context.close();
await b.close();
server.close();
clear();
done(report('Docs site', R));
