// What each address of the docs site says about itself before any script runs: its title, a description, and the
// tags link previews and search engines read. The site draws its pages in the browser, so without these every
// address would share the one index.html's title and description (tools/site/vite.config.mjs writes a copy of
// index.html for each address with its own head, the sitemap and robots.txt; tools/test/site.mjs checks them).
//   node tools/site/head.mjs   prints each address with its title and description
import fs from 'node:fs';
import path from 'node:path';
import { sitePages } from './pages.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

/** The site's languages, English first (site/src/words.ts). */
export const LANGUAGES = /** @type {{ id: string, name: string, dir?: string }[]} */ (JSON.parse(fs.readFileSync(path.join(ROOT, 'site', 'src', 'site-languages.json'), 'utf8')));
/** A path in a language, as site/src/words.ts pathIn gives it: "/components" is "/id/components" in Indonesian. */
export const pathIn = (p, id) => (id === 'en' ? p : `/${id}${p === '/' ? '' : p}`);
/** What a language's file calls each of the site's own phrases, given in English. */
function wordsOf(id, root) {
  /** @type {Record<string, string>} */
  const words = id === 'en' ? {} : JSON.parse(fs.readFileSync(path.join(root, 'site', 'content', `${id}.json`), 'utf8')).words;
  return (/** @type {string} */ english) => words[english] ?? english;
}

export const SITE_NAME = 'Serupa';
/** The front page's title, and the description of any page that has none of its own. */
export const HOME_TITLE = 'Serupa design system';
export const DEFAULT_DESCRIPTION = 'Serupa is a design system by Diki: design tokens, a theme for every accent color and accessible React components, with the guides for using them.';

/** The inline HTML tags Markdown text may hold (a component's <Name> isn't one, and stays). */
const TAGS = /<\/?(?:kbd|code|em|strong|b|i|abbr|span|br)\b[^>]*>/g;
/** Markdown as plain text: links as their words, no code ticks, emphasis or inline HTML tags. The tags go until none
 * is left, so one hidden inside another (`<<b>b>`) doesn't come back whole. */
const plain = (s) => {
  let text = s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1');
  for (let before = ''; before !== text;) { before = text; text = text.replace(TAGS, ''); }
  return text.replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim();
};
/** The first sentence of a paragraph. */
const sentence = (s) => (/^.*?[.!?](?=\s|$)/.exec(s) || [s])[0];
/** The first paragraph of prose in Markdown: not a heading, a list, a table, a quote, code or a tag. */
const firstProse = (md) => /^(?![ \t]*(?:[<#|>`{-]|\d+\.|import |export ))[ \t]*([A-Za-z"“(][^\n]*)$/m.exec(md)?.[1] ?? '';

/** A description the page gives itself, for when its first sentence doesn't say what the page is: an MDX comment
 * `{/* description: … *\/}` anywhere in its .mdx, or for a component, whose .mdx is generated, `<!-- description: … -->`
 * in its README.md. */
const own = (text) => /(?:\{\/\*|<!--)\s*description:\s*([\s\S]*?)\s*(?:\*\/\}|-->)/.exec(text)?.[1].replace(/\s+/g, ' ') ?? '';

/**
 * A page's description: one its .mdx gives itself, else its guide's first sentence (a component, block or pattern),
 * else the first sentence of the README.md or docs/foundations.md section its page shows first (<ReadmeSections />,
 * <ReadmeIntro />), else of the page's own first paragraph under its title, else the site's.
 * @param {{ file: string, name: string, summary: string }} page
 */
export function describe(page, root = ROOT) {
  const mdx = fs.readFileSync(path.join(root, page.file), 'utf8').replace(/^```[\s\S]*?^```/gm, '');
  const guide = path.join(root, path.dirname(page.file), 'README.md');
  const given = own(mdx) || (/^src\/components\//.test(page.file) && fs.existsSync(guide) ? own(fs.readFileSync(guide, 'utf8')) : '');
  if (given) return given;
  if (page.summary) return plain(page.summary);
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const foundations = fs.readFileSync(path.join(root, 'docs', 'foundations.md'), 'utf8');
  let text = '';
  const heading = /<ReadmeSections\s+headings=\{\["([^"]+)"/.exec(mdx)?.[1];
  if (heading) {
    const part = [readme, foundations].flatMap((md) => md.split(/\n(?=## )/)).find((p) => p.startsWith(`## ${heading}\n`));
    if (part) text = firstProse(part.slice(part.indexOf('\n')));
  } else if (/<ReadmeIntro\b/.test(mdx)) {
    text = firstProse(readme.slice(readme.indexOf('\n'), readme.indexOf('\n## ')));
  }
  if (!text) text = firstProse(mdx.split(/^# .*$/m)[1] ?? '');
  return sentence(plain(text)) || DEFAULT_DESCRIPTION;
}

/** The section indexes: their names, addresses and leads, as the site's top bar shows them (site/src/sections.json). */
export function siteSections(root = ROOT) {
  /** @type {{ id: string, label: string, path: string, lead?: string }[]} */
  const list = JSON.parse(fs.readFileSync(path.join(root, 'site', 'src', 'sections.json'), 'utf8'));
  const count = sitePages(root).filter((p) => p.component).length;
  return list.map((s) => ({ ...s, count }));
}

// The site's own pages, whose names a docs page may share.
const OWN_NAMES = ['The story', 'Theme gallery', 'Showcase'];
/**
 * A docs page's title. A name two pages share ("Introduction" in Blocks and in Patterns, or a docs page named like one of
 * the site's own) takes its section too, so a tab or a search result tells them apart; the one whose section
 * has that name keeps the name alone. site/src/pages.ts titleOf says the same.
 * @param {{ name: string, section: string }} page
 * @param {{ name: string }[]} all
 */
export function pageTitle(page, all) {
  const shared = page.section !== page.name && (OWN_NAMES.includes(page.name) || all.some((q) => q !== page && q.name === page.name));
  return shared ? `${page.name} · ${page.section} · ${SITE_NAME}` : `${page.name} · ${SITE_NAME}`;
}

/**
 * Every address the site answers, with the title its page sets (site/src/*.tsx set the same one as they draw) and its
 * description. /frame/<story> is left out: it is one story drawn alone for a frame on the site's own pages, not a page
 * to share or find. Every address is there in each language; translated says whether its text is, since a page that is
 * still in English there shouldn't be found beside the English one.
 * @returns {{ path: string, title: string, description: string, language: string, english: string, translated: boolean }[]}
 */
export function siteRoutes(root = ROOT) {
  return LANGUAGES.flatMap(({ id }) => routesIn(id, root));
}
function routesIn(language, root) {
  const say = wordsOf(language, root);
  const own = [
    { path: '/', title: HOME_TITLE, description: DEFAULT_DESCRIPTION },
    { path: '/about', title: `The story · ${SITE_NAME}`, description: 'Why Serupa exists and how it is made: the story, the principles it holds to and the decisions on record.' },
    { path: '/themes', title: `Theme gallery · ${SITE_NAME}`, description: 'One piece of product under every Serupa theme at once, each brand color in light and dark, with more contrast, density and roundness.' },
    { path: '/showcase', title: `Showcase · ${SITE_NAME}`, description: 'Every Serupa pattern as a whole screen, at a phone’s, a tablet’s or a laptop’s width, in its loading, empty and error states.' },
  ];
  // The front page and the story are in English only, as the docs' pages are.
  const mine = own.map((r) => (r.path === '/' || r.path === '/about' ? r : { ...r, title: r.title.replace(/^(.*) · /, (_, name) => `${say(name)} · `), description: say(r.description), translated: true }));
  const indexes = siteSections(root).filter((s) => s.lead).map((s) => ({ path: s.path, title: `${say(s.label)} · ${SITE_NAME}`, description: say(/** @type {string} */ (s.lead)).replace('{count}', String(s.count)), translated: true }));
  const all = sitePages(root);
  const pages = all.map((p) => ({ path: p.path, title: pageTitle(p, all), description: describe(p, root) }));
  return [...mine, ...indexes, ...pages].map((r) => ({ ...r, path: pathIn(r.path, language), language, english: r.path, translated: language === 'en' || 'translated' in r }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  for (const r of siteRoutes()) console.log(`${r.path}\t${r.title}\t${r.description}`);
}
