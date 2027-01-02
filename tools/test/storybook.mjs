// Storybook (npm run build-storybook first): every story and docs page renders without errors (and no docs page
// prints a Markdown table as raw text), every docs page's own content passes axe's WCAG 2.2 AA checks in blue-light
// and blue-dark, and every
// story passes axe's WCAG 2.2 AA checks in every theme, and once more in blue-light with data-contrast="more"
// (text in a disabled control is exempt from contrast, as WCAG 1.4.3 says). In the first theme, each story also
// takes the WCAG 1.4.12 text spacing (line height 1.5, letter spacing 0.12em, word spacing 0.16em, paragraph
// spacing 2em) and no text may end up cut off by a box that hides its overflow (text ending in an ellipsis is
// shortened on purpose and passes). The same goes for text at 200% (WCAG 1.4.4: the root font size doubled, as a
// browser's text size setting does, and every rem with it). And at 320 CSS pixels wide (1280 at 400% zoom, WCAG 1.4.10 reflow) the story
// may not make the page scroll sideways; a table, grid or code block that scrolls inside its own box is fine.
//   node tools/test/storybook.mjs
// SERUPA_A11Y_JSON=a11y.json also writes each story's and docs page's result, for the health page (tools/health.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { THEMES as SHOWN_THEMES } from '../design-qa.mjs';
import { PAGES, PROJECT, browser, fixClock, inParallel, inParallelRetry, openUrl, report, serve, onlyComponents } from './lib.mjs';

const DIR = path.join(PROJECT, 'storybook-static');
if (!fs.existsSync(path.join(DIR, 'index.json'))) {
  // In CI a missing build is a failure, not a skip, so the check can't pass by accident.
  if (process.env.CI) { console.log('FAIL  storybook-static/ is missing (npm run build-storybook)'); process.exit(1); }
  console.log('SKIP  Storybook is not built (npm run build-storybook)'); process.exit(0);
}
const { base, close } = serve(DIR);
const { entries } = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8'));
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const THEMES = SHOWN_THEMES;   // the themes with pictures and axe runs (tools/design-qa.mjs)
// The more-contrast axis swaps text, border and focus-ring tokens: one more axe run, in the first theme, checks
// that it never takes a story below AA.
const RUNS = [...THEMES, 'blue-light+more'];

const b = await browser();
// Several pages at once (PAGES), each in its own context, collecting its own page errors.
async function fresh(w) {
  await w.context?.close();
  w.context = await b.newContext({ viewport: { width: 1000, height: 800 } });
  await fixClock(w.context);   // the same today as the screenshots (lib.mjs CLOCK)
  w.page = await w.context.newPage();
  // Each with where it came from: Firefox's nightly run reported a docs page's error as a bare "Error".
  w.page.on('pageerror', (e) => { const at = (e.stack || '').split('\n').map((l) => l.trim()).find((l) => /:\d+:\d+\)?$/.test(l)); w.errors.push(`${e.name}: ${e.message}${at ? ` (${at})` : ''}`); });
  w.page.on('console', (m) => { if (m.type() === 'error') { const l = m.location(); w.errors.push(m.text() + (l?.url ? ` at ${l.url.split('/').pop()}:${l.lineNumber}` : '')); } });
  w.used = 0;
  return w;
}
const workers = await Promise.all(Array.from({ length: PAGES }, () => fresh({ errors: [] })));
// The browser keeps memory from page to page (a local run of every story grew past 10 GB and crashed a tab), so
// each worker starts a new context every RECYCLE entries.
const RECYCLE = 5;
const recycled = (check) => async (e, w) => { if (++w.used > RECYCLE) await fresh(w); return check(e, w); };
const R = [];
const t = (name, ok, detail) => ({ name, ok: !!ok, detail });

// Opens an entry in a theme and returns what kept it from being ready ('' when it is).
async function open(w, e, run) {
  const [theme, contrast = 'default'] = run.split('+');
  const [brand, mode] = theme.split('-');
  const { page } = w;
  w.errors = [];
  // a11y.manual stops the a11y addon's own axe run after each story: it shares window.axe with this check's run.
  const notOpen = await openUrl(page, `${base}/iframe.html?id=${e.id}&viewMode=${e.type === 'docs' ? 'docs' : 'story'}&globals=brand:${brand};mode:${mode};contrast:${contrast};a11y.manual:!true`);
  if (notOpen) return notOpen;
  const drawn = await page.waitForFunction(() => document.body.classList.contains('sb-show-errordisplay') || document.querySelector('#storybook-root')?.children.length > 0 || document.querySelector('#storybook-docs')?.children.length > 0, null, { timeout: 15000 }).then(() => true, () => false);
  if (!drawn) return 'did not render in 15 s';
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForTimeout(150);
  return '';
}

// The story already open in another run: the theme and contrast change in place, through Storybook's own channel, as
// its toolbar changes them, instead of loading the page again (a load is most of a story's time, and axe-core is
// added again with each one). '' when it rendered; anything else and the caller opens the page as usual.
async function switchTo(w, run) {
  const [theme, contrast = 'default'] = run.split('+');
  const [brand, mode] = theme.split('-');
  w.errors = [];
  const ok = await w.page.evaluate(({ brand, mode, contrast }) => new Promise((done) => {
    const ch = /** @type {any} */ (window).__STORYBOOK_ADDONS_CHANNEL__;
    if (!ch) { done(false); return; }
    const timer = setTimeout(() => done(false), 10000);
    ch.once('storyRendered', () => { clearTimeout(timer); done(true); });
    ch.emit('updateGlobals', { globals: { brand, mode, contrast } });
  }), { brand, mode, contrast }).catch(() => false);
  if (!ok) return 'did not switch';
  await w.page.evaluate(() => document.fonts.ready.then(() => undefined));
  await w.page.waitForTimeout(150);
  return '';
}

// SERUPA_SHARD=2/4 checks every fourth story and every fourth docs page, starting with the second (CI runs the shards
// in parallel). The docs pages were all in the first shard, which made it the slowest by four minutes.
const [shard, shards] = (process.env.SERUPA_SHARD || '1/1').split('/').map(Number);
// SERUPA_ONLY (run.mjs --since on a pull request): only the stories and docs pages of the components it touches.
const only = onlyComponents();
// ./src/components/<Name>/…, or a page of docs/ by its file (./docs/Changelog.mdx is "docs/Changelog.mdx").
const mine = (e) => { const p = e.importPath.split('/'); return !only || only.has(p[1] === 'docs' ? `docs/${p[2]}` : p[3]); };
const docs = Object.values(entries).filter((e) => e.type === 'docs' && mine(e)).filter((_, i) => i % shards === shard - 1);
const stories = Object.values(entries).filter((e) => e.type === 'story' && mine(e)).filter((_, i) => i % shards === shard - 1);
// axe on a docs page's own content (GR348): its prose, tables, the props table and the docs' own blocks. The stories
// on it are checked on their own in every theme, and Storybook's object editor (.rejt-tree) puts its <li>s outside a
// list upstream, so both are left out.
async function docsAxe(w) {
  // An anatomy picture (docs/anatomy.tsx) turns inert, and so leaves the tab order, once its story has opened what it opens.
  await w.page.waitForFunction(() => [...document.querySelectorAll('.sb-anatomy__stage')].every((x) => x instanceof HTMLElement && x.inert), null, { timeout: 5000 }).catch(() => {});
  if (!(await w.page.evaluate(() => 'axe' in window))) await w.page.addScriptTag({ content: axe });
  return w.page.evaluate(async () => {
    const r = await window.axe.run({ include: [['#storybook-docs']], exclude: [['.docs-story'], ['.rejt-tree']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'] } });
    // The token plan's amber text on its own 8% tint is 4.49:1 on white, and the plan keeps it (Diki, 12 December 2026).
    // A subtle badge on a shaded surface (a selected, striped or hovered row, a sunken panel) lays its tint over the
    // shade: the plan's layers add up (4.0 to 4.5:1), and Diki accepts it (12 December 2026).
    const stacked = (n) => { const d = n.any?.[0]?.data, e = document.querySelector(n.target.join(' ')); return !!d && d.contrastRatio >= 4 && !!e?.closest('.srp-badge--subtle'); };
    // A calendar's days of another month, a placeholder and a Stepper's steps not reached yet step back in fg-tertiary, 3:1 or more (Diki, 23 and 24 December 2026, 1 January 2027).
    const stepsBack = (n) => { const d = n.any?.[0]?.data; return !!d && d.contrastRatio >= 3 && !!document.querySelector(n.target.join(' '))?.matches('.srp-calendar__day--outside, .srp-event-calendar__day--outside .srp-event-calendar__date, .srp-select[data-empty] .srp-select__field, :is(.srp-cascade-select__value, .srp-period-picker__value)[data-empty], .srp-inline-edit__text--placeholder, .srp-stepper__step[data-state="upcoming"] :is(.srp-stepper__indicator, .srp-stepper__title, .srp-stepper__description)'); };
    // White text on the bright fills (the success and warning solids, and the bright brands' accent) is under 4.5:1, an
    // accepted exception (Diki, 13 December 2026), held to BRIGHT_WHITE_FLOOR (1.9:1).
    const brightWhite = (d) => d.fgColor === '#ffffff' && ['#ea580c', '#f59e0b', '#84cc16', '#16a34a', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#ec4899'].includes(d.bgColor) && d.contrastRatio >= 1.9;
    const planned = (n) => { const d = n.any?.[0]?.data; return !!d && ((d.fgColor === '#b45309' && d.contrastRatio >= 4.45) || brightWhite(d) || stacked(n) || stepsBack(n)); };
    return r.violations.map((v) => ({ ...v, nodes: v.id === 'color-contrast' ? v.nodes.filter((n) => !planned(n)) : v.nodes }))
      .filter((v) => v.nodes.length).map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(', ')}`);
  });
}
async function checkDocs(e, w) {
  const out = [];
  const notReady = await open(w, e, 'blue-light');
  // What starts closed (Fold in docs/blocks.tsx) is checked too, here and in the dark theme below.
  const unfold = async () => {
    await w.page.evaluate(() => document.querySelectorAll('.sb-fold > * > * > button[aria-expanded="false"]').forEach((b) => b instanceof HTMLElement && b.click()));
    // Each panel grows to its height: a button half out of it is too small to press, for axe.
    await w.page.waitForFunction(() => !document.getAnimations().some((a) => a.effect instanceof KeyframeEffect && a.effect.target?.closest('.sb-fold') && a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity), null, { timeout: 5000 }).catch(() => {});
  };
  await unfold();
  const ok = !notReady && await w.page.evaluate(() => !document.body.classList.contains('sb-show-errordisplay') && (document.querySelector('#storybook-docs')?.textContent || '').trim().length > 50);
  const missing = await w.page.evaluate(() => [...document.querySelectorAll('blockquote')].map((q) => q.textContent).filter((x) => /Missing README section/.test(x)));
  // A Markdown table the MDX compiler didn't understand prints as text ("| Block | Use it for |" then "| --- |").
  const rawTables = await w.page.evaluate(() => [...document.querySelectorAll('#storybook-docs p')].map((q) => q.textContent || '').filter((x) => /\|\s*:?-{3,}:?\s*\|/.test(x)).map((x) => 'raw Markdown table: ' + x.slice(0, 60)));
  missing.push(...rawTables);
  out.push(t(`docs · ${e.title}`, ok && !w.errors.length && !missing.length, [notReady, ...w.errors, ...missing].filter(Boolean).slice(0, 3).join(' | ')));
  // Headings (GR361): each id once, so a link to a section or the table of contents lands on it, and no level skipped.
  // Headings inside a story's canvas belong to the story, not to the page.
  const headings = notReady ? null : await w.page.evaluate(() => {
    const hs = [...document.querySelectorAll('#storybook-docs :is(h1, h2, h3, h4, h5, h6)')].filter((h) => !h.closest('.docs-story, .sb-story, #storybook-root'));
    const ids = hs.map((h) => h.id).filter(Boolean), twice = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
    const skips = [];
    hs.reduce((prev, h) => { const l = +h.tagName[1]; if (prev && l > prev + 1) skips.push(`h${prev} to h${l} at "${h.textContent.trim().slice(0, 30)}"`); return l; }, 0);
    return { twice, skips };
  });
  if (headings) out.push(t(`docs · ${e.title} · headings: each id once, no level skipped`, !headings.twice.length && !headings.skips.length,
    [...headings.twice.map((id) => `id "${id}" twice`), ...headings.skips].slice(0, 4).join(' | ')));
  // Links to other pages (a README's "see also", the component and token tables): each lands on a page in the index,
  // not on Storybook's "Couldn't find story" screen. Read from the page, so a wrong id from any block is caught.
  const links = notReady ? null : await w.page.evaluate(() => [...document.querySelectorAll('#storybook-docs a[href*="?path=/"]')]
    .map((a) => /[?&]path=\/(?:docs|story)\/([^&#]+)/.exec(a.getAttribute('href') || '')?.[1]).filter(Boolean));
  if (links) { const dead = [...new Set(links.filter((id) => !entries[decodeURIComponent(id)]))]; out.push(t(`docs · ${e.title} · every link to another page lands on one`, !dead.length, dead.slice(0, 4).join(' | '))); }
  if (!notReady) { const v = await docsAxe(w); out.push(t(`docs · ${e.title} · axe (WCAG 2.2 AA), blue-light`, !v.length, v.slice(0, 3).join(' | '))); }
  // In a dark mode the whole docs page follows the theme, so dark components aren't shown on white.
  const darkNotReady = await open(w, e, 'blue-dark');
  await unfold();
  const dark = await w.page.evaluate(() => {
    const bg = (s) => { const el = document.querySelector(s); return el ? getComputedStyle(el).backgroundColor : null; };
    const want = getComputedStyle(document.body).backgroundColor, text = getComputedStyle(document.querySelector('.sbdocs-content') || document.body).color;
    const off = ['html', '.sbdocs-wrapper', '.sbdocs-preview', '.docs-story'].filter((s) => bg(s) !== null && bg(s) !== want);
    // Code in a dark theme: every syntax color 4.5:1 on its block. Boolean switches: the chosen half still looks
    // different from the other, and both halves read 4.5:1 on what's behind them. (Radios show their state with
    // the native dot.)
    const rgb = (c) => c.match(/[\d.]+/g).map(Number);
    const lum = (c) => { const v = c.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratio = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    const code = [];
    for (const pre of document.querySelectorAll('.docblock-source, .sbdocs-content pre')) {
      const bg = getComputedStyle(pre).backgroundColor;
      for (const sp of pre.querySelectorAll('span')) { if (!sp.textContent.trim()) continue; const r = ratio(getComputedStyle(sp).color, bg); if (r < 4.5) code.push(`${sp.className || 'text'} ${r.toFixed(2)}`); }
    }
    const behind = (el) => { for (; el; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor; if (rgb(c)[3] !== 0) return c; } return want; };
    const looks = (sp) => { const c = getComputedStyle(sp); return [c.backgroundColor, c.color, c.boxShadow].join(); };
    const flat = [];
    for (const l of document.querySelectorAll('.docblock-argstable label:has(> input[role="switch"])')) {
      const [a, b] = l.querySelectorAll(':scope > span');
      if (!a || !b) continue;
      if (looks(a) === looks(b)) flat.push(`${l.getAttribute('aria-label')} same`);
      for (const sp of [a, b]) { const c = getComputedStyle(sp).color, r = rgb(c)[3] === undefined || rgb(c)[3] === 1 ? ratio(c, behind(sp)) : 0; if (r < 4.5) flat.push(`${l.getAttribute('aria-label')} ${sp.textContent} ${r.toFixed(2)}`); }
    }
    return { theme: document.documentElement.getAttribute('data-theme'), want, text, off, code: [...new Set(code)].slice(0, 4), flat: [...new Set(flat)].slice(0, 4) };
  });
  out.push(t(`docs · ${e.title} · dark: the page, story frames, text, code and controls follow the theme`, !darkNotReady && dark.theme === 'blue-dark' && dark.want === 'rgb(9, 9, 11)' && !dark.off.length && dark.text !== 'rgb(46, 52, 56)' && !dark.code.length && !dark.flat.length, darkNotReady || JSON.stringify(dark)));
  if (!darkNotReady) { const v = await docsAxe(w); out.push(t(`docs · ${e.title} · axe (WCAG 2.2 AA), blue-dark`, !v.length, v.slice(0, 3).join(' | '))); }
  // Reflow on the docs themselves (WCAG 1.4.10): at 320px, a 1280px screen at 400% zoom, the page scrolls only up and
  // down. Inline code and table cells break where they must, and wide code blocks and stories scroll in their own box.
  // Stories that measure themselves re-lay out a moment after the resize, so the page has up to 2s to settle. One
  // still wider names the outermost box that sticks out. When nothing does, the page was still settling: it gets one
  // more second, read after two frames (PhoneInput, 14 Nov: "scrolls sideways … first to stick out: nothing in the docs"
  // once on a busy runner, and fine on the re-run).
  await w.page.setViewportSize({ width: 320, height: 640 });
  const settled = (timeout) => w.page.waitForFunction(() => document.documentElement.scrollWidth <= 321, null, { timeout, polling: 100 }).then(() => true, () => false);
  const culprit = () => w.page.evaluate(async () => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    if (document.documentElement.scrollWidth <= 321) return null;
    // Not what sits in a box that scrolls or clips (a wide code block's lines): that box keeps it in.
    const kept = (el) => { for (let a = el.parentElement; a && a.id !== 'storybook-docs'; a = a.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(a).overflowX)) return true; return false; };
    const out = [...document.querySelectorAll('#storybook-docs *')].find((el) => el.getBoundingClientRect().right > 322 && el.parentElement.getBoundingClientRect().right <= 322 && !kept(el));
    return out ? `${out.tagName.toLowerCase()}${out.id ? '#' + out.id : ''}${typeof out.className === 'string' && out.className ? '.' + out.className.split(' ')[0] : ''} "${out.textContent.trim().slice(0, 40)}"` : '';
  });
  let found = (await settled(2000)) ? null : await culprit();
  if (found === '') found = (await settled(1000)) ? null : await culprit();
  const wide = found === null ? null : `it scrolls sideways to ${await w.page.evaluate(() => document.documentElement.scrollWidth)}px; first to stick out: ${found || 'nothing in the docs'}`;
  await w.page.setViewportSize({ width: 1000, height: 800 });
  // A known page that no longer scrolls sideways fails too, so the list only shrinks.
  const known = DOCS_REFLOW_KNOWN.has(e.id);
  out.push(t(`docs · ${e.title} · at 320px wide the page scrolls only up and down${known ? ' (a known gap, RF1)' : ''}`, known ? !!wide : !wide, known ? (wide ? '' : 'it no longer scrolls sideways at 320px: take it out of DOCS_REFLOW_KNOWN') : wide || ''));
  return out;
}
// WCAG 1.4.12's text spacing, as a user's style sheet sets it.
const SPACING = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
// The text a box with overflow hidden or clip cuts off: for each element with text of its own, the nearest such
// box around it, when the text reaches past its edges. Text cut off with an ellipsis doesn't count.
const cutOff = () => {
  const out = [];
  for (const el of document.querySelectorAll('#storybook-root *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    if (!r.width) continue;
    for (let a = el.parentElement; a && a.id !== 'storybook-root'; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (/auto|scroll/.test(cs.overflowX + cs.overflowY)) break;   // a box that scrolls: the text is still there to read
      if (!/hidden|clip/.test(cs.overflowX + cs.overflowY)) continue;
      const box = a.getBoundingClientRect();
      if (box.width < 3 || box.height < 3) break;   // visually hidden text
      const ellipsis = cs.textOverflow === 'ellipsis' || getComputedStyle(el).textOverflow === 'ellipsis';
      if (!ellipsis && (r.right > box.right + 1 || r.bottom > box.bottom + 1 || r.left < box.left - 1 || r.top < box.top - 1)) out.push(`"${el.textContent.trim().slice(0, 30)}" in .${String(a.className).split(' ')[0] || a.tagName}`);
      break;
    }
  }
  return [...new Set(out)];
};
// The stories that still scroll sideways at 320px (queue item RF1: a long word or a row of buttons that doesn't
// wrap, or a story with a fixed width).
// One that stops failing fails here too, so the list only shrinks.
const REFLOW_KNOWN = new Set([
]);
// The docs pages that still scroll sideways at 320px. Each one fixed comes off the list (one still on it that
// passes fails); a page not on it that scrolls sideways fails.
const DOCS_REFLOW_KNOWN = new Set([
]);
// The stories whose text a box still cuts off at 200% (queue item TX1).
const TEXT_200_KNOWN = new Set([
]);
// A pattern story is a whole page (FEC1), so it also gets the rules a component's story can't: axe's page rules
// (one main, everything in a landmark, landmarks of a kind told apart by name, an h1, no skipped heading level), no id
// twice, and a skip link as the first Tab stop that puts focus in main, below the sticky Navbar. Returns the problems.
const PAGE_RULES = ['landmark-one-main', 'region', 'landmark-unique', 'page-has-heading-one', 'heading-order', 'landmark-no-duplicate-banner',
  'landmark-no-duplicate-contentinfo', 'landmark-no-duplicate-main', 'landmark-banner-is-top-level', 'landmark-contentinfo-is-top-level', 'landmark-main-is-top-level'];
async function pageRules(page) {
  const out = await page.evaluate(async (rules) => {
    // Storybook's own hidden screens (no preview, error) hold links ahead of the story, which would make axe take the
    // story's skip link for an ordinary one; they aren't part of the page, so they go before the page rules run.
    for (const n of document.querySelectorAll('body > .sb-nopreview, body > .sb-errordisplay, body > .sb-wrapper')) n.remove();
    const r = await window.axe.run(document, { runOnly: { type: 'rule', values: rules } });
    const v = r.violations.map((x) => `page: ${x.id} (${x.nodes.map((n) => n.target.join(' ')).slice(0, 2).join(', ')})`);
    const ids = [...document.querySelectorAll('#storybook-root [id]')].map((n) => n.id);
    const twice = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
    if (twice.length) v.push(`page: the id ${twice.slice(0, 3).map((x) => `"${x}"`).join(', ')} is used twice`);
    return v;
  }, PAGE_RULES);
  // A story that opens on a modal dialog (a delete that failed) keeps Tab inside the dialog, as it should: the page
  // behind it is inert, so its skip link is checked by the story without the dialog.
  if (await page.evaluate(() => !!document.querySelector('dialog:modal, [aria-modal="true"]'))) return out;
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => {
    const a = document.activeElement;
    const target = a instanceof HTMLAnchorElement && a.hash ? document.getElementById(decodeURIComponent(a.hash.slice(1))) : null;
    return target && target.closest('main') ? '' : `the first Tab stop is ${a ? `<${a.tagName.toLowerCase()}> "${(a.textContent || '').trim().slice(0, 30)}"` : 'nothing'}, not a skip link to main`;
  });
  if (skip) return [...out, `page: ${skip}`];
  // From the bottom of the page, so main has to scroll back into view and the bar's scroll-padding is what keeps it clear.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.keyboard.press('Enter');
  await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
  const landed = await page.evaluate(() => {
    const a = document.activeElement, main = document.querySelector('main');
    if (!main || !a || !main.contains(a)) return `following the skip link leaves focus on <${a ? a.tagName.toLowerCase() : 'nothing'}>, not in main (give main tabIndex={-1})`;
    const bar = document.querySelector('.srp-navbar--sticky');
    const under = bar ? bar.getBoundingClientRect().bottom - a.getBoundingClientRect().top : 0;
    return under > 1 ? `after the skip link, the top ${Math.round(under)}px of main is under the sticky Navbar (WCAG 2.4.11)` : '';
  });
  return landed ? [...out, `page: ${landed}`] : out;
}
// One theme of a story: switched in place when the page is already loaded, else opened. Its problems, whether it was
// switched, whether the page is loaded now, and whether axe ran.
async function themeRun(w, e, th, loaded) {
  const switched = loaded && !(await switchTo(w, th));
  const notReady = switched ? '' : await open(w, e, th);
  if (notReady) return { switched, loaded: false, checked: false, problems: [`${th}: ${notReady}`] };
  const shown = await w.page.evaluate((th) => !document.body.classList.contains('sb-show-errordisplay') && document.querySelector('#storybook-root')?.children.length > 0 && document.documentElement.getAttribute('data-theme') === th.split('+')[0] && (document.documentElement.getAttribute('data-contrast') === 'more') === th.endsWith('+more') && getComputedStyle(document.documentElement).backgroundColor === getComputedStyle(document.body).backgroundColor, th);
  if (!shown || w.errors.length) return { switched, loaded: true, checked: false, problems: [`${th}: ${w.errors[0] || 'did not render'}`] };
  if (!(await w.page.evaluate(() => 'axe' in window))) await w.page.addScriptTag({ content: axe });
  const v = await w.page.evaluate(async () => {
    const r = await window.axe.run('#storybook-root', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'] } });
    // WCAG 1.4.3 exempts text that is part of an inactive control: a disabled Field's dimmed label and hint, or the dimmed text in a disabled Input box (PhoneInput's "+62").
    const inactive = (n) => document.querySelector(n.target.join(' '))?.closest('.srp-field--disabled, .srp-input--disabled, .srp-date-field--disabled, :disabled, [aria-disabled="true"]');
    // The token plan's amber text on its own 8% tint is 4.49:1 on white, and the plan keeps it (Diki, 12 December 2026).
    // A subtle badge on a shaded surface (a selected, striped or hovered row, a sunken panel) lays its tint over the
    // shade: the plan's layers add up (4.0 to 4.5:1), and Diki accepts it (12 December 2026).
    const stacked = (n) => { const d = n.any?.[0]?.data, e = document.querySelector(n.target.join(' ')); return !!d && d.contrastRatio >= 4 && !!e?.closest('.srp-badge--subtle'); };
    // A calendar's days of another month, a placeholder and a Stepper's steps not reached yet step back in fg-tertiary, 3:1 or more (Diki, 23 and 24 December 2026, 1 January 2027).
    const stepsBack = (n) => { const d = n.any?.[0]?.data; return !!d && d.contrastRatio >= 3 && !!document.querySelector(n.target.join(' '))?.matches('.srp-calendar__day--outside, .srp-event-calendar__day--outside .srp-event-calendar__date, .srp-select[data-empty] .srp-select__field, :is(.srp-cascade-select__value, .srp-period-picker__value)[data-empty], .srp-inline-edit__text--placeholder, .srp-stepper__step[data-state="upcoming"] :is(.srp-stepper__indicator, .srp-stepper__title, .srp-stepper__description)'); };
    // White text on the bright fills (the success and warning solids, and the bright brands' accent) is under 4.5:1, an
    // accepted exception (Diki, 13 December 2026), held to BRIGHT_WHITE_FLOOR (1.9:1).
    const brightWhite = (d) => d.fgColor === '#ffffff' && ['#ea580c', '#f59e0b', '#84cc16', '#16a34a', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#ec4899'].includes(d.bgColor) && d.contrastRatio >= 1.9;
    const planned = (n) => { const d = n.any?.[0]?.data; return !!d && ((d.fgColor === '#b45309' && d.contrastRatio >= 4.45) || brightWhite(d) || stacked(n) || stepsBack(n)); };
    return r.violations.map((x) => ({ ...x, nodes: x.id === 'color-contrast' ? x.nodes.filter((n) => !inactive(n) && !planned(n)) : x.nodes }))
      .filter((x) => x.nodes.length).map((x) => `${x.id} (${x.nodes.map((n) => n.target.join(' ')).slice(0, 2).join(', ')})`);
  });
  return { switched, loaded: true, checked: true, problems: v.length ? [`${th}: ${v.join('; ')}`] : [] };
}
async function checkStory(e, w) {
  const out = [];
  const problems = [];
  // The first run opens the page and the others switch it in place; the first theme and its extra checks (they add
  // style sheets and resize the page) come last, on a fresh load.
  let loaded = false;
  for (const th of [...RUNS.slice(1), RUNS[0]]) {
    // A story that keeps state across a re-render can look different after a switch: a fresh load decides, as it did
    // before switching.
    // The first theme, with its extra checks, always starts from a fresh load.
    let found = await themeRun(w, e, th, loaded && th !== RUNS[0]);
    if (found.switched && found.problems.length) found = await themeRun(w, e, th, false);
    loaded = found.loaded;
    problems.push(...found.problems);
    if (!found.checked) continue;
    if (th === RUNS[0] && e.title.startsWith('Patterns/')) problems.push(...(await pageRules(w.page)));
    if (th === RUNS[0]) {
      await w.page.setViewportSize({ width: 320, height: 256 });
      await w.page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
      const wide = await w.page.evaluate(() => document.documentElement.scrollWidth);
      await w.page.setViewportSize({ width: 1000, height: 800 });
      if ((wide > 321) !== REFLOW_KNOWN.has(e.id)) problems.push(wide > 321 ? `reflow (WCAG 1.4.10): at 320px wide the page scrolls sideways to ${wide}px` : 'reflow: no longer scrolls sideways at 320px; take it out of REFLOW_KNOWN');
      // Only what the bigger text or the spacing cuts off: text already cut off without it is the story's own (a
      // scrolled list).
      const before = await w.page.evaluate(cutOff);
      const big = await w.page.addStyleTag({ content: 'html{font-size:200%!important}' });
      await w.page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
      const cutBig = (await w.page.evaluate(cutOff)).filter((x) => !before.includes(x));
      if ((cutBig.length > 0) !== TEXT_200_KNOWN.has(e.id)) problems.push(cutBig.length ? `text at 200% (WCAG 1.4.4) cuts off ${cutBig.slice(0, 3).join(', ')}` : 'text at 200%: nothing cut off any more; take it out of TEXT_200_KNOWN');
      await big.evaluate((n) => n.remove());
      await big.dispose();
      await w.page.addStyleTag({ content: SPACING });
      await w.page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
      const cut = (await w.page.evaluate(cutOff)).filter((x) => !before.includes(x));
      if (cut.length) problems.push(`text spacing (WCAG 1.4.12) cuts off ${cut.slice(0, 3).join(', ')}`);
    }
  }
  out.push({ ...t(`${e.title} · ${e.name}: renders and passes WCAG 2.2 AA in every theme and with more contrast, with text at 200%, wider text spacing and at 320px`, !problems.length, problems.slice(0, 3).join('\n      ')), story: e });
  return out;
}
const docsResults = (await inParallel(docs, workers, recycled(checkDocs))).flat();
const storyResults = (await inParallelRetry(stories, workers, recycled(checkStory), (e) => e.id)).flat();
R.push(...docsResults, ...storyResults);
if (process.env.SERUPA_A11Y_JSON) {
  const one = (r) => ({ name: r.name.split(':')[0], ok: r.ok, detail: r.ok ? '' : String(r.detail || '').slice(0, 300) });
  fs.writeFileSync(process.env.SERUPA_A11Y_JSON, JSON.stringify({
    runs: RUNS,
    stories: storyResults.map((r) => ({ ...one(r), id: r.story.id, file: r.story.importPath.replace(/^\.\//, '') })),
    docs: docsResults.filter((r) => /axe/.test(r.name)).map(one),
  }, null, 1));
}
await b.close();
close();
console.log(`(${docs.length} docs pages, ${stories.length} stories × ${RUNS.length} runs: six themes and more contrast; 200% text, text spacing and 320px in the first)`);
process.exitCode = report('Storybook', R) ? 0 : 1;   // not process.exit: that cuts off a long report still going down a pipe
