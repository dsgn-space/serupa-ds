// The site's pages (site/, npm run site): one for every .mdx page Storybook has, from the same files, so the two
// can't list different things. A page's title is its <Meta title="…" />, or the title of the stories its
// <Meta of={…} /> names; its address on the site comes from that title:
//   Components/Actions/Button  →  /components/button        (a component's group is left out: names are unique)
//   Foundations/Colors         →  /foundations/colors
//   Getting started            →  /getting-started
// The site's Vite config hands this list to the page (virtual:site-pages), and tools/test/site.mjs checks it.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

/** A page for working on Serupa, not with it, says so in an MDX comment and stays in Storybook: `{/* storybook only *\/}`. */
const STORYBOOK_ONLY = /\{\/\*\s*storybook only\s*\*\/\}/;

/** Storybook's id for a title or a story's export name: lowercase, with a hyphen for each run of anything else. */
export const storybookId = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** A story's id part from its export name, as Storybook makes it (AsLink → as-link). */
export const storyIdPart = (exportName) => exportName.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase();

const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (e.name !== 'generated') walk(path.join(dir, e.name), out); } else if (e.name.endsWith('.mdx')) out.push(path.join(dir, e.name));
  }
  return out;
};

/** Text without the HTML tags in it (<kbd>?</kbd> is "?"), taken out again until none is left. */
const untag = (s) => { let was; do { was = s; s = s.replace(/<\/?[a-z][^<>]*>/g, ''); } while (s !== was); return s; };

/** The first sentence of a guide (README.md), without its Markdown links, code ticks or emphasis: what the component is
 *  for. A tag in code (`<form>`) is a word of it and stays; one outside code is markup and goes. */
export function summaryOf(guide) {
  const intro = (/^# .*\n+([^\n#`|<{-][^\n]*)/m.exec(guide) || [])[1] ?? '';
  const first = (/^.*?[.!?](?=\s|$)/.exec(intro) || [intro])[0].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  return first.split('`').map((x, i) => (i % 2 ? x : untag(x))).join('').replace(/\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g, '$1$2');
}

/** The other names a guide gives under its first paragraph ("**Also called:** modal, popup."), so the docs' search
 *  finds Dialog for "modal" as the package's registry does (tools/build/registry.mjs). */
export function alsoOf(guide) {
  return ((/^\*\*Also called:\*\* (.+?)\.?\s*$/m.exec(guide) || [])[1] ?? '').split(/,\s*/).filter(Boolean);
}
/** The words a page without a guide gives the search in an MDX comment, `{/* also: dark mode, color scheme *\/}`:
 *  what people type looking for it that its title and description don't say ("validation" for Forms). */
export function alsoComment(mdx) {
  return (/\{\/\*\s*also:\s*([\s\S]*?)\s*\*\/\}/.exec(mdx)?.[1] ?? '').split(/,\s*/).map((w) => w.trim()).filter(Boolean);
}

/** A component's status from the doc comment on its export (as tools/build/registry.mjs reads it). */
function statusOf(file, name) {
  if (!fs.existsSync(file)) return 'stable';
  const text = fs.readFileSync(file, 'utf8');
  const at = new RegExp(`^export (?:const|function) ${name}\\b`, 'm').exec(text);
  const before = at ? text.slice(0, at.index).trimEnd() : '';
  if (!before.endsWith('*/')) return 'stable';
  return (/@(alpha|beta|deprecated)\b/.exec(before.slice(before.lastIndexOf('/**'))) || [])[1] ?? 'stable';
}

/** The story each component's "Languages and RTL" section shows, by its export name: one whose words, dates or numbers
 *  change with the language, as a reader sees it. A component without one has no section, since picking a language there
 *  would do nothing. tools/test/site.mjs checks that each of these does change. A new component whose words
 *  or dates people see gets a line here. */
const SPEAKS = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'languages.json'), 'utf8'));

/** The job each pattern is for ("Shopping and orders"), by its Storybook id: the heading its row is under in
 *  src/patterns/Introduction.mdx, so the page that lists them and the site's groups can't differ. In the page's order. */
export function patternGroups(root = ROOT) {
  const file = path.join(root, 'src', 'patterns', 'Introduction.mdx');
  const jobs = new Map();
  let job = '';
  for (const line of fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n') : []) {
    job = /^### (.+?)\s*$/.exec(line)?.[1] ?? (/^## /.test(line) ? '' : job);
    const id = /^\| \[[^\]]+\]\(\?path=\/docs\/(patterns-[\w-]+?)--docs\)/.exec(line)?.[1];
    if (id && job) jobs.set(id, job);
  }
  return jobs;
}

/** The folders of the blocks and patterns: their names are unique, among the components' too. */
export const parts = (root = ROOT) => ['blocks', 'patterns'].flatMap((kind) => fs.readdirSync(path.join(root, 'src', kind), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name));

/** What a block or pattern is built with, from its own imports, and for a block the patterns built with it: the
 *  addresses of their pages, each list A to Z. A component has neither. */
export function builtWith(name, root = ROOT) {
  const pages = sitePages(root), page = pages.find((p) => p.part === name);
  /** @type {(p: { part: string | null, file: string, stories: string | null }) => Set<string>} */
  const importsOf = (p) => {
    const own = path.join(root, path.dirname(p.file), `${p.part}.tsx`);
    // The page shell is a story to copy, with no file of its own.
    const source = fs.readFileSync(fs.existsSync(own) ? own : path.join(root, /** @type {string} */ (p.stories)), 'utf8');
    return new Set([...source.matchAll(/^(?:import|export)\b[^;]*?from '(?:\.\.\/)+(?:(?:components|blocks)\/)?([A-Z]\w*)\/\1'/gm)].map((m) => m[1]));
  };
  if (!page) return { blocks: [], components: [], patterns: [] };
  const uses = importsOf(page), paths = (list) => list.sort((a, b) => a.name.localeCompare(b.name, 'en')).map((p) => p.path);
  return {
    blocks: paths(pages.filter((p) => p.part && p !== page && uses.has(p.part))),
    components: paths(pages.filter((p) => p.component && uses.has(p.component))),
    patterns: page.section === 'Blocks' ? paths(pages.filter((p) => p.part && p.section === 'Patterns' && importsOf(p).has(name))) : [],
  };
}

/**
 * Every page, in no particular order.
 * @returns {{ file: string, title: string, id: string, path: string, section: string, group: string, name: string, summary: string, also: string[], status: string, stories: string | null, example: string | null, component: string | null, part: string | null, adds: boolean, languages: string | null }[]}
 */
export function sitePages(root = ROOT) {
  const files = [...walk(path.join(root, 'docs')), ...walk(path.join(root, 'src'))];
  const pages = [];
  const jobs = patternGroups(root);
  for (const abs of files) {
    const file = path.relative(root, abs).split(path.sep).join('/');
    const mdx = fs.readFileSync(abs, 'utf8');
    if (STORYBOOK_ONLY.test(mdx)) continue;
    const meta = /<Meta\s+([^>]*?)\s*\/>/.exec(mdx)?.[1];
    if (meta == null) throw new Error(`${file}: no <Meta … />, so it has no title`);
    let title = /title="([^"]+)"/.exec(meta)?.[1];
    let stories = null, example = null, languages = null;
    const of = /of=\{(\w+)\}/.exec(meta)?.[1];
    if (!title && of) {
      const from = new RegExp(`import \\* as ${of} from '([^']+)'`).exec(mdx)?.[1];
      if (!from) throw new Error(`${file}: <Meta of={${of}} /> but no import * as ${of}`);
      const storiesAbs = path.resolve(path.dirname(abs), from) + '.tsx';
      stories = path.relative(root, storiesAbs).split(path.sep).join('/');
      const source = fs.readFileSync(storiesAbs, 'utf8');
      title = /const meta[\s\S]*?\btitle: '([^']+)'/.exec(source)?.[1];
      // The first story, which is the one that shows it as it is.
      const first = /^export const (\w+): Story\b/m.exec(source)?.[1];
      if (first) example = storyIdPart(first);
      const own = /^src\/components\/(\w+)\/\1\.mdx$/.exec(file)?.[1];
      if (own) languages = SPEAKS[own] ?? null;
    }
    if (!title) throw new Error(`${file}: its <Meta /> gives no title`);
    const parts = title.split('/');
    const name = parts.at(-1), section = parts[0], group = parts.length > 2 ? parts.slice(1, -1).join('/') : jobs.get(storybookId(title)) ?? '';
    // The folder of a component, block or pattern: its guide's first sentence and its status.
    const folder = /^src\/(components|blocks|patterns)\/(\w+)\/\2\.mdx$/.exec(file);
    const readme = folder && path.join(path.dirname(abs), 'README.md');
    const guide = readme && fs.existsSync(readme) ? fs.readFileSync(readme, 'utf8') : '';
    const summary = guide ? summaryOf(guide) : '', also = guide ? alsoOf(guide) : alsoComment(mdx);
    const component = folder?.[1] === 'components' ? folder[2] : null;
    const part = folder && folder[1] !== 'components' ? folder[2] : null;
    if (folder?.[1] === 'patterns' && !group) throw new Error(`${file}: list it under a job in src/patterns/Introduction.mdx, which groups the patterns on the site`);
    pages.push({
      file, title, id: storybookId(title), section, group, name, summary, also, stories, example, component, part, languages,
      // The page shell is a story to copy: serupa-add has no file of its own to write.
      adds: !!part && fs.existsSync(path.join(path.dirname(abs), `${part}.tsx`)),
      path: '/' + (parts.length > 1 ? [section, name] : [name]).map(storybookId).join('/'),
      status: component ? statusOf(path.join(path.dirname(abs), `${component}.tsx`), component) : 'stable',
    });
  }
  const seen = new Map();
  for (const p of pages) {
    if (seen.has(p.path)) throw new Error(`${p.file} and ${seen.get(p.path)} would both be the site's ${p.path}: give one another title`);
    seen.set(p.path, p.file);
  }
  return pages;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  for (const p of sitePages().sort((a, b) => a.path.localeCompare(b.path))) console.log(`${p.path}\t${p.file}`);
}
