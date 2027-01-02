// The docs site (site/): a second home for the pages Storybook shows, built from the same files with Serupa's own
// components. Nothing is written twice: each page is the .mdx Storybook reads, with Storybook's doc blocks swapped
// for the site's (site/src/blocks.tsx), each example is a story, and each props table comes from the types.
//   npm run site         on your computer, at http://localhost:6007
//   npm run build-site   into site-static/ (what tools/test/site.mjs opens), with what a host needs to serve it as a
//                        website (tools/site/host.mjs): a page per address, 404.html, _headers, the sitemap
// Cloudflare Pages can serve it (tools/README.md, "The docs site"): set SERUPA_SITE_URL there to the site's address.
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import mdx from '@mdx-js/rollup';
import remarkGfm from 'remark-gfm';
import { Features } from 'lightningcss';
import postcss from 'postcss';
import { buildUtilities } from '../utilities/build.mjs';
import { buildRegistry, components } from '../build/registry.mjs';
import { writeLocalHealth } from '../health.mjs';
import { builtWith, parts, patternGroups, sitePages } from './pages.mjs';
import { describe, DEFAULT_DESCRIPTION, LANGUAGES } from './head.mjs';
import { componentProps } from './props.mjs';
import { colorsOf, exampleCode } from './example-code.mjs';
import { guidePages, writeHostFiles } from './host.mjs';
import { drawPages } from './prerender.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const SITE = path.join(ROOT, 'site');
const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
// Each language pack's name in English and in itself, worked out here once, so the page drawn ahead of time and the
// browser show the same words: WebKit's Intl calls Czech "Čeština" where Node's says "čeština", which failed hydration
// on every page that lists the languages (Cross-browser run 52650231460).
const nameIn = (id, language) => { try { return new Intl.DisplayNames([language], { type: 'language' }).of(id) ?? id; } catch { return id; } };
const LANGUAGE_NAMES = Object.fromEntries(fs.readdirSync(path.join(ROOT, 'src', 'labels')).filter((f) => /\.ts$/.test(f) && !/\.test\.ts$/.test(f)).map((f) => f.slice(0, -3)).map((id) => [id, { en: nameIn(id, 'en'), own: nameIn(id, id) }]));

// src/styles/index.css imports the generated utilities.css, and the docs' blocks the lists in src/generated/ and
// docs/generated/: make them first, as Storybook does.
buildUtilities(ROOT);
buildRegistry(ROOT);
writeLocalHealth(ROOT);

// A value as JavaScript source for a module this file writes: JSON, with the characters that could end a script or a
// line written as escapes, so text from a page or a doc comment stays text whatever it holds.
const js = (value) => JSON.stringify(value).replace(/[<>\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

const PAGES = 'virtual:site-pages', PROPS = 'virtual:site-props', CODE = 'virtual:site-code';

// The utility classes the site's pages use, out of the 25,000 utilities.css has (1.8 MB, most of the site's stylesheet):
// a class is kept when its name is written anywhere the site draws from (the stories, the pages, the guides, the
// blocks, the components and the site's own files), as a word in the source, so nothing the pages show loses its look.
// Only for the build: `npm run site` keeps every class.
// What separates the words a class name could be: anything a class can't hold.
const WORD_GAP = /[^\w:./[\]%#!@-]+/;
const SCANNED = ['src', 'docs', 'site/src', '.storybook'].map((d) => path.join(ROOT, d));
function usedWords() {
  const words = new Set();
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, e.name);
      if (e.isDirectory()) walk(file);
      else if (/\.(tsx?|mdx?|json)$/.test(e.name) && !/\.test\.tsx?$/.test(e.name)) for (const w of fs.readFileSync(file, 'utf8').split(WORD_GAP)) words.add(w);
    }
  };
  for (const dir of SCANNED) walk(dir);
  for (const file of ['README.md', 'docs/foundations.md']) if (fs.existsSync(path.join(ROOT, file))) for (const w of fs.readFileSync(path.join(ROOT, file), 'utf8').split(WORD_GAP)) words.add(w);
  return words;
}
/** utilities.css with only the classes the site uses. */
export function usedUtilities(css, words = usedWords()) {
  const tree = postcss.parse(css);
  tree.walkRules((rule) => {
    // A class name as CSS writes it: a hex escape (2xl is \32 xl, its space ending the escape) or an escaped character.
    const classes = [...rule.selector.matchAll(/\.((?:\\[0-9a-fA-F]{1,6}\s?|\\.|[\w-])+)/g)]
      .map((m) => m[1].replace(/\\([0-9a-fA-F]{1,6})\s?|\\(.)/g, (_, hex, c) => (hex ? String.fromCodePoint(parseInt(hex, 16)) : c)));
    if (classes.length && !classes.some((c) => words.has(c))) rule.remove();
  });
  // An at-rule (a layer, a breakpoint) left with nothing in it goes too.
  tree.walkAtRules((at) => { if (at.nodes && !at.nodes.length) at.remove(); });
  tree.walkAtRules((at) => { if (at.nodes && !at.nodes.length) at.remove(); });
  return tree.toString();
}
function utilities() {
  // The stylesheets' @imports are joined without passing through plugins, so the classes go in where index.css
  // imports them, already cut down.
  const file = path.join(ROOT, 'src', 'styles', 'utilities.css');
  return {
    name: 'serupa-site-utilities',
    enforce: /** @type {const} */ ('pre'),
    apply: /** @type {const} */ ('build'),
    transform(code, id) {
      if (id.split('?')[0] !== path.join(ROOT, 'src', 'styles', 'index.css')) return null;
      const at = '@import "./utilities.css";';
      if (!code.includes(at)) throw new Error(`src/styles/index.css no longer has ${at}: tools/site/vite.config.mjs cuts it down for the site`);
      return { code: code.replace(at, usedUtilities(fs.readFileSync(file, 'utf8'))), map: null };
    },
  };
}

// What a block's or pattern's page says for whoever builds or copies it, in Storybook only: what each part does for
// WCAG, and the lists the site's index pages already are. The site shows the screen and the short basics.
const NOT_ON_SITE = new Set(['What each part is for', 'What each one holds', 'The blocks', 'The patterns']);
// What 20 patterns with a form repeat among the app's jobs: the site says it once, in the Forms guide.
const SAID_ONCE = /^"Error: " in the page's/;
const textOf = (node) => node.value ?? (node.children ?? []).map(textOf).join('');
/** Leaves those sections out of the pages under src/blocks and src/patterns, each up to the next h2. */
function siteSectionsOnly() {
  return (tree, file) => {
    if (!/[\\/]src[\\/](blocks|patterns)[\\/]/.test(file.path ?? '')) return;
    let out = false;
    tree.children = tree.children.filter((node) => {
      if (node.type === 'heading' && node.depth <= 2) out = NOT_ON_SITE.has(node.children.map((c) => c.value ?? '').join(''));
      if (node.type === 'list') node.children = node.children.filter((item) => !SAID_ONCE.test(textOf(item)));
      return !out && (node.type !== 'list' || node.children.length > 0);
    });
  };
}

/** The script that opens an address without a language in the one the visitor picked (site/src/words.ts openIn), before
 *  anything shows. Nobody is sent anywhere until they have picked one. A frame has no language of its own. */
function openKeptLanguage(base) {
  const ids = LANGUAGES.map((l) => l.id).filter((id) => id !== 'en');
  return `(function(){try{var k=localStorage.getItem('serupa-site-language'),b=${js(base.replace(/\/$/, ''))},p=location.pathname.slice(b.length),l=${js(ids)};`
    + `if(l.indexOf(k)>=0&&l.concat('frame').indexOf(p.split('/')[1])<0&&!/[?&]path=/.test(location.search))location.replace(b+'/'+k+(p==='/'?'':p)+location.search+location.hash)}catch(e){}})()`;
}

const storyFiles = () => ['components', 'patterns', 'blocks'].flatMap((g) => fs.readdirSync(path.join(ROOT, 'src', g)).map((n) => `src/${g}/${n}/${n}.stories.tsx`)).filter((f) => fs.existsSync(path.join(ROOT, f)));

/** CHANGELOG.md as text, cut to the current major: the releases the site shows (docs/blocks.tsx Releases). Before Vite's
 *  own ?raw, which would take all of it. */
function currentReleases() {
  const file = path.join(ROOT, 'CHANGELOG.md');
  return {
    name: 'serupa-site-releases',
    enforce: /** @type {const} */ ('pre'),
    load(id) {
      if (id !== `${file}?raw`) return null;
      const text = fs.readFileSync(file, 'utf8'), releases = [...text.matchAll(/^## \[(\d+)\./gm)];
      return `export default ${js(text.slice(0, releases.find((m) => m[1] !== releases[0]?.[1])?.index))};`;
    },
  };
}

/** The site's own data: its page list, each component's props, each example's code, and the stories' names for the doc blocks. */
function site() {
  /** @type {Promise<Awaited<ReturnType<typeof componentProps>>> | null} */
  let props = null;
  return {
    name: 'serupa-site',
    resolveId: (id) => (id === PAGES || id === PROPS || id === CODE || id.startsWith(PROPS + '/') || id.startsWith(CODE + '/') ? '\0' + id : null),
    async load(id) {
      // A page with no guide of its own (a pattern, a block, a foundation) shows on its index card what its <meta>
      // description says, so every card in a grid has its line.
      if (id === '\0' + PAGES) return `export default ${js(sitePages(ROOT).map((p) => ({ ...p, summary: p.summary || (describe(p, ROOT) === DEFAULT_DESCRIPTION ? '' : describe(p, ROOT)) })))};\nexport const patternJobs = ${js([...new Set(patternGroups(ROOT).values())])};`;
      // One chunk per component, block and pattern, fetched with its page.
      if (id === '\0' + PROPS) return `export default {${[...components(ROOT), ...parts(ROOT)].map((n) => `${js(n)}: () => import(${js(`${PROPS}/${n}`)})`).join(', ')}};`;
      if (id.startsWith('\0' + PROPS + '/')) {
        props ||= componentProps([...components(ROOT), ...parts(ROOT)], ROOT);
        const name = id.slice(PROPS.length + 2);
        return `export default ${js((await props)[name] ?? [])};\nexport const builtWith = ${js(builtWith(name, ROOT))};`;
      }
      // The code of a stories file's examples, fetched when someone opens one's code.
      if (id === '\0' + CODE) return `export default {${storyFiles().map((f) => `${js(f)}: () => import(${js(`${CODE}/${f.replace(/\.tsx$/, '')}`)})`).join(', ')}};`;
      if (id.startsWith('\0' + CODE + '/')) {
        const file = id.slice(CODE.length + 2) + '.tsx';
        this.addWatchFile(path.join(ROOT, file));
        props ||= componentProps([...components(ROOT), ...parts(ROOT)], ROOT);
        const defaults = Object.fromEntries(Object.entries(await props).filter(([name]) => !parts(ROOT).includes(name)).flatMap(([, docs]) => docs).map((d) => [d.name, Object.fromEntries(d.props.filter((p) => p.default != null).map((p) => [p.name, p.default]))]));
        const found = await exampleCode(file, defaults, ROOT);
        return `export default ${js(Object.fromEntries(Object.entries(found).map(([name, code]) => [name, { code, colors: colorsOf(code) }])))};`;
      }
      return null;
    },
    // A stories file tells the site what it holds as it loads, so a doc block handed one story (<Canvas of={…} />)
    // can find its file's meta, its name and its source.
    transform(code, id) {
      const file = id.split('?')[0];
      if (!file.endsWith('.stories.tsx') || id.includes('?')) return null;
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      // Each story's export name, the story, and the doc comment above it (what Storybook shows under its name).
      const list = [...code.matchAll(/^export const (\w+)\b/gm)].map((m) => {
        // A plain // line between the comment and the story is for whoever edits it.
        const before = code.slice(0, m.index).trimEnd().replace(/(?:\n[ \t]*\/\/.*)+$/, '').trimEnd();
        // Only a doc comment (/** … */) right above it: a plain /* … */ there is no description.
        const last = before.endsWith('*/') ? before.slice(before.lastIndexOf('/*')) : '';
        const doc = last.startsWith('/**') ? last : '';
        const description = doc.replace(/^\/\*\*\s?|\s*\*\/$/g, '').replace(/^\s*\* ?/gm, '').replace(/\s*\n\s*/g, ' ').trim();
        // typeof: a line of sample code inside a story's string can look like an export.
        return `[${js(m[1])}, typeof ${m[1]} === 'undefined' ? undefined : ${m[1]}, ${js(description)}]`;
      });
      return {
        code: `${code}\nimport { registerStories as __siteRegister } from ${js(path.join(SITE, 'src', 'stories.tsx').split(path.sep).join('/'))};\n`
          + `__siteRegister(${js(rel)}, meta, [${list.join(', ')}]);\n`,
        map: null,
      };
    },
    // Each component's guide at its page's address with .md (host.mjs writes them for the built site).
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const page = guidePages(ROOT).find((p) => `${p.path}.md` === decodeURI((req.url ?? '').split('?')[0]));
        if (!page) return next();
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(page.markdown(''));
      });
    },
    // The types changed: read the props again on the next request.
    handleHotUpdate({ file }) { if (/src[\\/](components|blocks|patterns)[\\/].*\.tsx?$/.test(file) && !/\.(stories|test)\.tsx$/.test(file)) props = null; },
    // theme.js runs in <head>, before the first paint, so a visitor with a dark system never sees a light page first.
    transformIndexHtml: (html) => html.replace('<!-- language.js -->', () => `<script>${openKeptLanguage(process.env.SERUPA_SITE_BASE || '/')}</script>`).replace('<!-- theme.js -->', () => `<script>${fs.readFileSync(path.join(ROOT, 'src', 'theme.js'), 'utf8').replaceAll('__VERSION__', version)}</script>`),
  };
}

/** After the build: a page per address with its own head and the page drawn into it, 404.html, the host's headers and
 *  the sitemap. Not for the second build that draws the pages (prerender.mjs), which runs in Node. */
function host() {
  let base = '/', mode = 'production', ssr = false;
  return {
    name: 'serupa-site-host',
    apply: 'build',
    configResolved(config) { base = config.base; mode = config.mode; ssr = !!config.build.ssr; },
    async writeBundle(options) {
      if (ssr) return;
      // Awaited, so the build ends once the pages, 404, _headers and sitemap are written, and fails if they can't be.
      await writeHostFiles(/** @type {string} */ (options.dir), { base, siteUrl: process.env.SERUPA_SITE_URL || '', root: ROOT,
        draw: (paths) => drawPages(import.meta.filename, mode, paths) });
    },
  };
}

export default defineConfig({
  root: SITE,
  // The folder the site is served from, for a host that doesn't serve it from its root.
  base: process.env.SERUPA_SITE_BASE || '/',
  // The icons, the web manifest and the link-preview picture, copied as they are.
  publicDir: path.join(SITE, 'public'),
  // Only .mdx is a page: a README.md is read as text (?raw), as Storybook reads it.
  plugins: [{ enforce: 'pre', ...mdx({ remarkPlugins: [remarkGfm, siteSectionsOnly], mdExtensions: [] }) }, utilities(), currentReleases(), site(), host()],
  resolve: {
    alias: [
      // The pages import Storybook's doc blocks; here they get the site's, with the same names.
      { find: '@storybook/addon-docs/blocks', replacement: path.join(SITE, 'src', 'blocks.tsx') },
      // A stories file's icon control lists every icon, 3 MB the site has no controls to use for.
      { find: /^.*\/\.storybook\/icon-arg$/, replacement: path.join(SITE, 'src', 'icon-arg.ts') },
    ],
  },
  // On Cloudflare Pages (CF_PAGES), warnings and errors only: the list of every file written is 850 lines.
  logLevel: process.env.CF_PAGES ? 'warn' : 'info',
  // __SITE__ tells a docs block it draws on the site, not in Storybook (docs/blocks.tsx).
  define: { __VERSION__: js(version), __SITE__: 'true', __LANGUAGE_NAMES__: JSON.stringify(LANGUAGE_NAMES) },
  // Keep :dir(rtl) as the package ships it (see .storybook/main.ts).
  css: { lightningcss: { exclude: Features.DirSelector } },
  build: {
    outDir: path.join(ROOT, 'site-static'), emptyOutDir: true, chunkSizeWarningLimit: 4000,
    // No gzip size for each of the 850 files: Cloudflare Pages' builder failed with "an internal error" while Vite
    // was printing that list (26 Dec 2026), and nothing reads the sizes (the package's own budgets are tools/test/size.mjs).
    reportCompressedSize: false,
    // The components say "use client" for React Server Components; in one browser bundle the line means nothing.
    rolldownOptions: { onLog: (level, log, handler) => { if (log.code !== 'MODULE_LEVEL_DIRECTIVE') handler(level, log); } },
  },
  server: { port: 6007, fs: { allow: [ROOT] } },
  preview: { port: 6007 },
});
