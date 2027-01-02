// Building blocks for the Storybook pages. Everything here reads tokens.json, README.md and the component
// guidelines at build time, so the documentation can't drift from the system.
import * as React from 'react';
import { AnchorMdx, CodeOrSourceMdx, DocsContext, HeadersMdx, Markdown } from '@storybook/addon-docs/blocks';
import pkg from '../package.json';
import tokens from '../tokens.json';
import readme from '../README.md?raw';
import foundations from './foundations.md?raw';
import { Accordion, AccordionItem } from '../src/components/Accordion/Accordion';
import { Icon } from '../src/components/Icon/Icon';
import { Button } from '../src/components/Button/Button';
import { CopyButton } from '../src/components/CopyButton/CopyButton';
import { SearchInput } from '../src/components/SearchInput/SearchInput';
import { Field } from '../src/components/Field/Field';
import { Select } from '../src/components/Select/Select';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../src/components/Table/Table';
import { customIcons, isIconData } from '../src/icons';
import { Check, ContentCopy } from '../src/material/builtin';
import { announce } from '../src/internal/announce';
import { writeText } from '../src/internal/clipboard';
import type { IconData } from '../src/material/types';
import { DEFAULT_LABELS, idLabels, type SerupaLabels } from '../src/internal/labels';
import labelsSource from '../src/internal/labels.ts?raw';
import chartTokens from '../src/components/Chart/chart.tokens.json';
import { majorsIn, upcomingMajor, type Major } from './upgrades';
import { transformsAfter } from '../bin/migrate/transforms.mjs';
import acr from './acr.json';
import { labelWord } from './labelWord';
import { AnatomyDiagram, parseAnatomy, type Anatomy } from './anatomy';
import { DoDont, doDontAt } from './doDont';
// What the blocks need from every component folder at once (each one's docs page id, other names, label uses, tokens)
// is read once by tools/build/registry.mjs, not here: a glob of every README, story file and stylesheet made each
// page ask a development server for some 650 files.
import { componentDocs as docsId } from './generated/pages';

type Token = { name: string; value: string | Record<string, string>; usage?: string };
type Group = { note?: string; tokens: Token[] };
type TypeStyle = { name: string; fontSize: string; lineHeight: string; fontWeight: string };
type TypeGroup = { name: string; note?: string; styles: TypeStyle[] };
const T = tokens as unknown as Record<string, Group> & { type: { groups: TypeGroup[] }; color: Group & { themes: { id: string; name: string }[] } };

/* Heading ids (GR361). markdown-to-jsx gives each heading an id from its text, without looking at the rest of the
   page, so a guide's "States" section and the "States" story under it shared one, as did the Changelog's "Fixed" in
   every release. One slugify per page block: an id already used in the block, a story's name on the page, or a
   heading the page writes itself (reserve) takes -1, -2…, as Storybook's own story headings do. */
type Slugify = (text: string, base: (text: string) => string) => string;
function useSlugify(reserve: readonly string[] = []): Slugify {
  const ctx = React.useContext(DocsContext);
  let stories: string[] = [];
  try { stories = ctx.componentStories().map((x) => x.name); } catch { /* a page of docs/ alone has no stories */ }
  const taken = new Map<string, number>();
  let seeded = false;
  return (text, base) => {
    if (!seeded) { seeded = true; for (const r of [...reserve, ...stories]) taken.set(base(r), 0); }
    const id = base(text);
    let out = id;
    while (taken.has(out)) { const n = (taken.get(id) || 0) + 1; taken.set(id, n); out = id + '-' + n; }
    taken.set(out, 0);
    return out;
  };
}
/** Markdown whose headings have ids no other heading on the page has (useSlugify). */
export function DocMarkdown({ children, reserve, slugify }: { children: string; reserve?: readonly string[]; slugify?: Slugify }) {
  const own = useSlugify(reserve);
  // Storybook's own overrides are repeated: options.overrides replaces them rather than adding to them.
  return <Markdown options={{ slugify: slugify || own, overrides: { code: CodeOrSourceMdx, a: AnchorMdx, ...HeadersMdx, table: WideTable } }}>{children}</Markdown>;
}

/** A guide's table that is wider than the page (a long type in a props table) scrolls in its own box, a named region
 *  Tab reaches, instead of pushing the page sideways (it pushed CommandPalette's 429px past the page at 1280px). One
 *  that fits lays out as before and is no tab stop. Named by its column headings. */
function WideTable(props: React.ComponentProps<'table'>) {
  const ref = React.useRef<HTMLTableElement>(null);
  const [label, setLabel] = React.useState('Table');
  React.useEffect(() => {
    const heads = [...(ref.current?.querySelectorAll('thead th') ?? [])].map((th) => th.textContent?.trim()).filter(Boolean);
    if (heads.length) setLabel(`Table: ${heads.join(', ')}`);
  }, []);
  return <Wide label={label}><table ref={ref} {...props} /></Wide>;
}

// Links between component guides (../Loader/README.md) become links to their Storybook pages, to the same section
// when they name one (#props).
function relink(md: string): string {
  return md.replace(/\]\((?:\.\.\/)?(?:src\/components\/)?(\w+)\/README\.md(#[\w-]+)?\)/g, (_, name: string, hash?: string) => `](?path=/docs/${docsId[name] || `components-${name.toLowerCase()}`}--docs${hash ?? ''})`)
    .replace(/\]\(README\.md(#[\w-]+)?\)/g, (_, hash?: string) => `](?path=/docs/introduction--docs${hash ?? ''})`);
}

// The guide in pieces, with the anatomy diagram after the "## Anatomy" heading and the text before its list.
function anatomyAt(md: string): (string | Anatomy)[] {
  const at = md.search(/^## Anatomy\s*$/m);
  if (at < 0) return [md];
  const end = md.slice(at + 1).search(/^## /m), section = end < 0 ? md.slice(at) : md.slice(at, at + 1 + end);
  const list = section.search(/^1\. /m), anatomy = parseAnatomy(section);
  if (list < 0 || !anatomy.parts.length) return [md];
  // The line that names the story is for whoever writes the guide: the picture shows it.
  return [md.slice(0, at + list).replace(/^Drawn from the .*$/m, ''), anatomy, md.slice(at + list)];
}

/** Part of a guide: its text, with the anatomy diagram and the Do and don't pairs drawn where it writes them. */
function GuideText({ children, slugify }: { children: string; slugify: Slugify }) {
  return anatomyAt(children).flatMap((part) => (typeof part === 'string' ? doDontAt(part) : [part])).map((part, i) => (typeof part === 'string'
    ? <DocMarkdown key={i} slugify={slugify}>{relink(part)}</DocMarkdown>
    : Array.isArray(part) ? <DoDont key={i} pairs={part.map((p) => ({ do: { ...p.do, text: relink(p.do.text) }, dont: { ...p.dont, text: relink(p.dont.text) } }))} />
    : <AnatomyDiagram key={i} {...part} />));
}

/** A component's guidelines (its README.md), without the title the page already has. The site draws them its own way
 *  (site/src/Guide.tsx), which its docs context brings. */
export function Guide({ source }: { source: string }) {
  const slugify = useSlugify();
  const OnSite = (React.useContext(DocsContext) as { guide?: React.ComponentType<{ source: string; Text: typeof GuideText; slugify: Slugify }> }).guide;
  return OnSite ? <OnSite source={source} Text={GuideText} slugify={slugify} /> : <GuideText slugify={slugify}>{source.replace(/^# .*\n+/, '')}</GuideText>;
}

/** Data a block loads when it's drawn, not with every page: the changelog weighs as much as the rest of the docs
 * together, and only the upgrade guide reads it. Null until it arrives. */
function useLoaded<T>(load: () => Promise<T>): T | null {
  const [data, setData] = React.useState<T | null>(null);
  React.useEffect(() => {
    let live = true;
    void load().then((d) => { if (live) setData(() => d); });
    return () => { live = false; };
  }, [load]);
  return data;
}
const loadChangelog = () => import('../CHANGELOG.md?raw').then((m) => m.default);
// Other names, label uses, component tokens and waiting changesets: some 480 KB only a few sections show.
const loadFacts = () => import('./generated/facts');

const ROOT = readme;
// True on the docs site, whose build defines it (tools/site/vite.config.mjs); Storybook leaves it undefined.
declare const __SITE__: boolean | undefined;
const onSite = typeof __SITE__ !== 'undefined' && __SITE__;

/** The README's introduction, before its first section. On the site it leaves out the paragraph on running the docs
 * from the repo (Storybook and the site at localhost), which is for someone with the repo open, not a visitor. */
export function ReadmeIntro() {
  const intro = ROOT.slice(0, ROOT.indexOf('\n## ')).replace(/^# .*\n+/, '');
  return <Markdown>{relink(onSite ? intro.replace(/^The documentation is Storybook\b.*\n?/m, '') : intro)}</Markdown>;
}
/** What is said in Storybook only, such as its toolbar's tabs. */
export function InStorybook({ children }: { children: React.ReactNode }) {
  return onSite ? null : <>{children}</>;
}
const slug = (heading: string) => heading.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
/** The page each `##` section of docs/foundations.md is on, by its id. In the file one section links to another with
 * `#id`; on a page that doesn't have that section, the link goes to the page that does. A `###` subsection a link
 * names (listed after a "#") keeps its #id, so the link lands on it. */
const SECTION_PAGE: Record<string, string> = Object.fromEntries(Object.entries({
  'foundations-colors-and-themes': ['Themes', 'Alias tokens'],
  'foundations-typography': ['Typography'],
  'foundations-layout-and-shape': ['Page layout', '#Spacing rhythm', 'Spacing', 'Control sizes', 'Corner radius', 'Elevation and layers'],
  'foundations-motion': ['Motion'],
  'foundations-icons-and-illustration': ['Iconography', 'Illustration style'],
  'foundations-content-and-voice': ['Content and voice', 'Data formats'],
  'foundations-accessibility': ['Who does what', 'States'],
  'foundations-tokens-and-classes': ['Text', 'Backgrounds', 'Padding and margin', 'Borders and outlines', 'Effects', 'Layout', 'Flexbox and grid', 'Sizing', 'Filters', 'Tables', 'Transforms', 'SVG', 'Interactivity'],
}).flatMap(([page, sections]) => sections.map((s) => {
  const id = slug(s.replace(/^#/, ''));
  // A section its page is named after is the page; any other one is a place on it.
  return [id, page === `foundations-${id}` ? `${page}--docs` : `${page}--docs#${id}`];
})));

/** A part of a page that starts closed, an Accordion of one item: the details, for who needs them. A link to it, or to
 *  something in it, opens it. */
export function Fold({ title, level = 2, slugify, children }: { title: string; level?: number; slugify?: Slugify; children: React.ReactNode }) {
  const own = useSlugify();
  // Once: slugify counts what it has given, so asking again as the part opens would give "waits-1".
  const [id] = React.useState(() => (slugify || own)(title, slug));
  const ref = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState<string[]>([]);
  const [target, setTarget] = React.useState('');
  // The id goes on the heading, where the page's list of sections looks for it; Accordion has no prop for it.
  React.useLayoutEffect(() => { ref.current!.querySelector('.srp-accordion__heading')!.id = id; }, [id]);
  React.useEffect(() => {
    const go = () => {
      const hash = window.location.hash.slice(1), el = hash ? document.getElementById(hash) : null;
      if (el && ref.current!.contains(el)) { setOpen(['0']); setTarget(hash); }
    };
    go();
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, []);
  // Open at once for a link, with no unfolding: the page scrolls to where the target will stay.
  React.useLayoutEffect(() => {
    if (!target) return;
    for (const a of ref.current!.querySelector('.srp-accordion__panel')!.getAnimations()) a.finish();
    document.getElementById(target)?.scrollIntoView();
    setTarget('');
  }, [target]);
  return <Accordion ref={ref} className="sb-fold" headingLevel={level as 2} value={open} onValueChange={setOpen}>
    <AccordionItem title={title}><div className="sb-fold__body">{children}</div></AccordionItem>
  </Accordion>;
}

// Markdown in pieces: each section named in `names`, at whatever level, apart from the text around it.
function foldsIn(md: string, names: string[]): (string | { title: string; level: number; body: string })[] {
  const out: (string | { title: string; level: number; body: string })[] = [];
  let text: string[] = [], fold: { title: string; level: number; lines: string[] } | null = null, code = false;
  const close = () => {
    if (fold) out.push({ title: fold.title, level: fold.level, body: fold.lines.join('\n') });
    else if (text.join('').trim()) out.push(text.join('\n'));
    fold = null; text = [];
  };
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) code = !code;
    const [, marks, title] = (!code && /^(#+) (.*)$/.exec(line)) || [];
    if (marks && title) {
      if (names.includes(title)) { close(); fold = { title, level: marks.length, lines: [] }; continue; }
      if (fold && marks.length <= (fold as { level: number }).level) close();
    }
    (fold ? (fold as { lines: string[] }).lines : text).push(line);
  }
  close();
  return out;
}

// A section's headings, each a level down.
function demote(md: string): string {
  let code = false;
  return md.split('\n').map((line) => { if (line.startsWith('```')) code = !code; return !code && /^##+ /.test(line) ? `#${line}` : line; }).join('\n');
}

/** Sections of README.md and docs/foundations.md by their headings (## level), each with its subsections. */
/** A section whose heading the page writes itself (reserve, such as its title) comes without that heading, so the page
 * doesn't say "Typography" twice, and its subsections step up a level under the title. */
export function ReadmeSections({ headings, reserve, fold, before, inStorybook = [], children }: { headings: string[]; /** Headings the page writes itself, such as its title: theirs keep the plain id. */ reserve?: string[];
  /** The subsections that start closed, by heading; true closes each whole section, one level down, for a list of them. */ fold?: string[] | true;
  /** The subsection that children go above, by heading. Without it, they go above the first one that starts closed. */ before?: string;
  /** Sections only Storybook shows, folded: the site leaves them out. */ inStorybook?: string[];
  /** What the page shows among the sections. */ children?: React.ReactNode }) {
  const slugify = useSlugify(reserve);
  const parts = [ROOT, foundations].flatMap((md) => md.split(/\n(?=## )/));
  const md = headings.map((h) => {
    const part = parts.find((p) => p.startsWith(`## ${h}\n`));
    if (!part) return `> Missing README section: ${h}`;
    if (fold === true) return demote(part);
    if (!reserve?.includes(h)) return part;
    // Its heading is the page's own title now, so its subsections step up a level (### to ##), outside code: a page
    // never skips from its title to an h3.
    let code = false;
    return part.slice(part.indexOf('\n') + 1).split('\n').map((line) => {
      if (line.startsWith('```')) code = !code;
      return !code && /^###+ /.test(line) ? line.slice(1) : line;
    }).join('\n');
  }).join('\n\n');
  const linked = relink(md.replace(/\]\(#([\w-]+)\)/g, (link, id: string) => {
    const page = SECTION_PAGE[id];
    return page && !headings.some((h) => slug(h) === id) ? `](?path=/docs/${page})` : link;
  }));
  const names = [...(fold === true ? headings : fold ?? []), ...inStorybook];
  const parted = (text: string) => foldsIn(text, names).filter((x) => !(onSite && typeof x !== 'string' && inStorybook.includes(x.title)));
  const cut = [...linked.matchAll(/^#+ (.+)$/gm)].find((h) => h[1] === before)?.index ?? -1, above = cut < 0 ? [] : parted(linked.slice(0, cut));
  const drawn = [...above, ...parted(linked.slice(Math.max(cut, 0)))];
  const first = cut < 0 ? drawn.findIndex((x) => typeof x !== 'string') : above.length;
  const draw = (x: (typeof drawn)[number], i: number) => (typeof x === 'string'
    ? <DocMarkdown key={i} slugify={slugify}>{x}</DocMarkdown>
    : <Fold key={i} title={x.title} level={x.level} slugify={slugify}><DocMarkdown slugify={slugify}>{x.body}</DocMarkdown></Fold>);
  const at = first < 0 ? drawn.length : first;
  return <>{drawn.slice(0, at).map(draw)}{children}{drawn.slice(at).map((x, i) => draw(x, at + i))}</>;
}


/** A table or swatch grid wider than a narrow screen scrolls in its own box instead of pushing the page sideways
 * (WCAG 1.4.10 at 320px). While it does, it's a named region Tab reaches, so the arrow keys scroll it; when it fits,
 * it's no tab stop. */
function Wide({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    check();
    return () => ro.disconnect();
  }, []);
  return <div ref={ref} className={scrolls ? 'sb-wide sb-wide--scrolls' : 'sb-wide'} role={scrolls ? 'region' : undefined} aria-label={scrolls ? label : undefined} tabIndex={scrolls ? 0 : undefined}>{children}</div>;
}

type Column = string | { label: string; head?: React.ReactNode; style?: React.CSSProperties };
type Row = { key: string; cells: React.ReactNode[] };
/* eslint-disable jsx-a11y-x/no-interactive-element-to-noninteractive-role -- on a phone CSS draws this table as blocks (site.css), and a browser that then drops its table semantics gets them back from the roles */
/** A list of the docs' own data, in the system's Table. On a phone each row stands as a block, its first cell as the
 *  row's name (site.css), unless wide says the columns are to be compared: then it scrolls in its box. */
function DataTable({ caption, showCaption, wide, columns, rows }: { caption: string; showCaption?: boolean; wide?: boolean; columns: Column[]; rows: Row[] }) {
  const cols = columns.map((c) => (typeof c === 'string' ? { label: c } : c));
  return <div className="sb-unstyled sb-data"><Table size="sm" caption={caption} hideCaption={!showCaption} className={wide ? undefined : 'sb-doc-table sb-doc-table--stack'} role="table">
    <TableHead role="rowgroup"><TableRow role="row">{cols.map((c) => <TableHeaderCell key={c.label} role="columnheader" style={c.style}>{'head' in c && c.head ? c.head : c.label}</TableHeaderCell>)}</TableRow></TableHead>
    <TableBody role="rowgroup">{rows.map((r) => <TableRow key={r.key} role="row">{r.cells.map((x, i) => (i
      ? <TableCell key={i} role="cell" data-label={cols[i].label}>{x}</TableCell>
      : <TableHeaderCell key={i} scope="row" role="rowheader">{x}</TableHeaderCell>))}</TableRow>)}</TableBody>
  </Table></div>;
}
/* eslint-enable jsx-a11y-x/no-interactive-element-to-noninteractive-role */

const code = (s?: string) => (s || '').split(/`([^`]+)`/).map((x, i) => (i % 2 ? <code key={i}>{x}</code> : x));
// An alias's value reads as the CSS that resolves it (var(--spacing-1)), not the token file's {spacing-1} syntax.
const val = (v: Token['value']) => { const s = typeof v === 'string' ? v : Object.values(v)[0]; return typeof s === 'string' ? s.replace(/\{([^}]+)\}/g, (_, n: string) => `var(--${n})`) : s; };

// What a token is for keeps a readable measure when the table is wider than a phone (spacing-96's 384px preview):
// the table scrolls in its box, and the words don't stand two to a line down a row as tall as a screen.
const USE: Column = { label: 'Use', style: { minWidth: '12rem' } };
// A value that names another token breaks only before the name, never inside it: var(--outline-width-2) wraps as
// "var(" over "--outline-width-2)", not "var(--" over "outline-" over "width-2)".
const whole = (v: ReturnType<typeof val>) => typeof v !== 'string' ? v : v.split(/(--[\w.-]+)/).map((x, i) => (i % 2 ? <React.Fragment key={i}><wbr /><span style={{ whiteSpace: 'nowrap' }}>{x}</span></React.Fragment> : x));

/** Every token in a group, with its value, what it's for and a live preview. data-token-sheet marks each token block
 * for the visual snapshots (tools/test/visual.mjs), so a changed token value shows as a changed picture. */
export function TokenTable({ group, preview }: { group: string; preview?: 'space' | 'radius' | 'shadow' | 'duration' | 'none' }) {
  const g = T[group];
  const show = (t: Token) => {
    const v = `var(--${t.name.replace(/[\\.]/g, '\\$&')})`;   // --spacing-0\.5: a dot in a custom property's name is escaped in CSS
    if (preview === 'space') return <div style={{ height: 12, width: v, background: 'var(--accent)', borderRadius: 2 }} />;
    if (preview === 'radius') return <div style={{ height: 40, width: 40, border: '2px solid var(--fg-accent)', borderRadius: v }} />;
    // The tile sits in a muted well with room around it, so its shadow shows (and isn't clipped by the cell) on
    // every row, not only on the striped ones.
    if (preview === 'shadow') return <div style={{ display: 'inline-block', padding: 16, borderRadius: 8, background: 'var(--bg-sunken)' }}><div style={{ height: 40, width: 64, background: 'var(--bg-raised)', boxShadow: t.name.startsWith('text-') ? undefined : v, textShadow: t.name.startsWith('text-') ? v : undefined, borderRadius: 6, display: 'grid', placeItems: 'center' }}>{t.name.startsWith('text-') ? 'Aa' : ''}</div></div>;
    if (preview === 'duration' && /^(duration|delay)-/.test(t.name)) return <span className="srp-sb-pulse" style={{ display: 'inline-block', height: 12, width: 12, borderRadius: 6, background: 'var(--accent)', animationDuration: `calc(${v} * 2 + 200ms)` }} />;
    return null;
  };
  // A font size and the line height that goes with it are one decision, so they share a row.
  const pair = '--line-height', sizes = group === 'fontSize';
  const columns: Column[] = sizes ? ['Token', 'Size', 'Pixels', 'Line height'] : ['Token', 'Value', ...(preview && preview !== 'none' ? ['Preview'] : []), USE];
  const rows: Row[] = g.tokens.filter((t) => !sizes || !t.name.endsWith(pair)).map((t) => ({ key: t.name, cells: [
    <code key="name" style={{ whiteSpace: 'nowrap' }}>--{t.name}</code>, <code key="value">{whole(val(t.value))}</code>,
    ...(sizes ? [/\((\d+px)\)/.exec(t.usage ?? '')?.[1], <code key="line">{val(g.tokens.find((x) => x.name === t.name + pair)?.value ?? '')}</code>]
      : [...(preview && preview !== 'none' ? [show(t)] : []), code(t.usage)]),
  ] }));
  return <div data-token-sheet={group} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12, marginBlockEnd: 24 }}>
    {g.note && <p style={{ margin: 0 }}>{code(g.note)}</p>}
    {sizes && <p style={{ margin: 0 }}>{code('The line height is a token too, named after its size: `--text-sm--line-height`.')}</p>}
    <DataTable caption={`${CATEGORY[group] ?? group} tokens`} wide={preview === 'space'} columns={columns} rows={rows} />
  </div>;
}

const SHADES = /^([a-z]+)-(50|100|200|300|400|500|600|700|800|900|950)$/;
/** Black or white, whichever reads better over a hex color. */
const inkOn = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.179 ? '#000' : '#fff';
};
/** One family's shades: a press on one copies its hex value. The row is one Tab stop, and the arrow keys go along it. */
function Shades({ family, list }: { family: string; list: Token[] }) {
  const [at, setAt] = React.useState(0);
  const [copied, setCopied] = React.useState('');
  React.useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(''), 2000); return () => clearTimeout(t); }, [copied]);
  const copy = async (t: Token, hex: string, button: Element) => {
    try { await writeText(hex, button); } catch { announce(`Couldn’t copy ${hex}`); return; }
    setCopied(t.name); announce(`Copied ${hex}`);
  };
  const keys = (e: React.KeyboardEvent<HTMLElement>) => {
    const all = [...e.currentTarget.querySelectorAll('button')], from = all.indexOf(e.target as HTMLButtonElement);
    const step = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1);
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : step ? from + step : -1;
    if (from < 0 || !all[to] || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); all[to].focus();
  };
  return <div className="sb-palette__row" role="toolbar" aria-label={`${family} shades`} onKeyDown={keys}>
    {list.map((t, i) => {
      const hex = String(val(t.value)), done = copied === t.name;
      return <button key={t.name} type="button" className="sb-palette__shade" tabIndex={i === at ? 0 : -1} data-copied={done || undefined} aria-label={`Copy ${t.name} ${hex}`}
        onFocus={() => setAt(i)} onClick={(e) => void copy(t, hex, e.currentTarget)}>
        <span className="sb-palette__swatch" style={{ background: `var(--${t.name})`, color: inkOn(hex) }}><Icon icon={done ? Check : ContentCopy} /></span>
        <span>{t.name.split('-')[1]}</span><code>{hex}</code>
      </button>;
    })}
  </div>;
}
/** The palette: every color family, 50 to 950. */
export function Palette() {
  const fam: Record<string, Token[]> = {};
  for (const t of T.color.tokens) { const m = SHADES.exec(t.name); if (m && (typeof t.value === 'string' || Object.keys(t.value).length === 1)) (fam[m[1]] ||= []).push(t); }
  return <div data-token-sheet="palette" className="sb-unstyled sb-palette">
    {Object.entries(fam).map(([f, list]) => <div key={f} className="sb-palette__family"><strong>{f}</strong><Shades family={f} list={list} /></div>)}
  </div>;
}

/** The alias colors: a live swatch in the theme picked in the toolbar, and the palette color in every theme. */
export function Aliases() {
  const themes = T.color.themes;
  const list = T.color.tokens.filter((t) => typeof t.value === 'object' && Object.keys(t.value).length > 1);
  return <div data-token-sheet="aliases"><DataTable caption="Alias colors" wide columns={['Alias', 'Now', ...themes.map((th) => th.name), USE]}
    rows={list.map((t) => ({ key: t.name, cells: [
      <code key="name">--{t.name}</code>,
      <div key="now" style={{ height: 24, width: 40, borderRadius: 4, background: `var(--${t.name})`, border: '1px solid var(--separator)' }} />,
      ...themes.map((th) => <code key={th.id}>{String((t.value as Record<string, string>)[th.id]).replace(/[{}]/g, '')}</code>),
      code(t.usage),
    ] }))} /></div>;
}

/** The chart colors (CH1) in the theme picked in the toolbar: the 8 series as touching bars with the gap between
 * them, and the two heatmap ramps, a system color at Chart's shades. */
export function ChartColors() {
  // The series: the system color each of Chart's --chart-series-1 to -8 points at, in order.
  const series = Object.entries(chartTokens.chart.color).filter(([k]) => k.startsWith('series-')).map(([, v]) => v.$value.replace(/^\{color\.|\}$/g, ''));
  const swatch = (key: string, label: string, fill: string, title = label) => <div key={key} title={title} style={{ flex: 1, minWidth: 0 }}>
    <div style={{ height: 40, background: fill }} />
    <code style={{ display: 'block', fontSize: 10, color: 'var(--fg-secondary)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</code>
  </div>;
  const row = (cells: React.ReactNode[], gap: boolean) => <div style={{ display: 'flex', gap: gap ? 2 : 0, background: 'var(--bg)', padding: 2, borderRadius: 6 }}>{cells}</div>;
  const shade = (color: string, pct: number) => swatch(`${color}-${pct}`, `${color} ${pct}%`, `color-mix(in srgb, var(--${color}) ${pct}%, transparent)`);
  return <div data-token-sheet="chart-colors" style={{ display: 'grid', gap: 16 }}>
    <div><strong>Series</strong>{row(series.map((n, i) => swatch(n, `${i + 1} ${n}`, `var(--${n})`)), true)}</div>
    <div><strong>Sequential</strong>{row([20, 40, 60, 80, 100].map((p) => shade('blue', p)), false)}</div>
    <div><strong>Diverging</strong>{row([...[100, 60, 40].map((p) => shade('orange', p)), swatch('middle', 'neutral', 'var(--fill-secondary)', 'fill-secondary'), ...[40, 60, 100].map((p) => shade('blue', p))], false)}</div>
  </div>;
}

/** The type scale: each type-* style rendered in its own family, size, line height and weight. */
export function TypeScale({ group }: { /** One group alone. */ group: 'Type roles' | 'Type scale' }) {
  return <div data-token-sheet={group.toLowerCase().replace(' ', '-')}>{T.type.groups.filter((g) => g.name === group).map((g) => <div key={g.name} style={{ marginBottom: 24 }}>
    {/* The name beside its sample, or above it on a phone, where a 128px sample has the whole width to wrap in. */}
    {g.styles.map((s) => <div key={s.name} style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'baseline', padding: '8px 0', borderBottom: '1px solid var(--separator)' }}>
      <div style={{ flex: '0 0 180px', fontSize: 12 }}><code>{s.name}</code><br />{s.fontSize} / {s.lineHeight} · {s.fontWeight}</div>
      <div className={s.name} style={{ flex: '1 1 16rem', minWidth: 0, overflowWrap: 'anywhere' }}>The quick brown fox jumps over the lazy dog</div>
    </div>)}
  </div>)}</div>;
}

// The whole icon set (3 MB) is fetched when the gallery is on the page, not with every page that uses these blocks.
const materialIcons = (): Promise<IconData[]> => import('../src/material/icons')
    // A to Z, with the names that start with a number (10k, 3d_rotation) after them, so the gallery opens on words.
  .then((m) => (Object.values(m) as unknown[]).filter(isIconData).sort((x, y) => Number(/^\d/.test(x.name)) - Number(/^\d/.test(y.name)) || x.name.localeCompare(y.name)));

/** Every Material Symbol, plus your custom icons: search by name, and a click copies an icon's name. */
export function IconGallery() {
  const [q, setQ] = React.useState('');
  const [copied, setCopied] = React.useState('');
  const [limit, setLimit] = React.useState(28);
  const [all, setAll] = React.useState<IconData[] | null>(null);
  React.useEffect(() => { let live = true; void materialIcons().then((list) => { if (live) setAll(list); }); return () => { live = false; }; }, []);
  const term = q.trim().toLowerCase().replace(/\s+/g, '_');
  React.useEffect(() => setLimit(28), [term]);
  const copy = (text: string) => {
    try { navigator.clipboard.writeText(text); } catch { /* no clipboard: the text still shows */ }
    setCopied(text);
  };
  const custom = customIcons.filter((n) => !term || n.includes(term));
  const material = (all ?? []).filter((d) => !term || d.name.includes(term));
  const tile = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 } as const;
  const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))', gap: 8 } as const;
  const label = { fontSize: 12, color: 'var(--fg-secondary)', overflowWrap: 'anywhere', textAlign: 'center' } as const;
  const heading = { margin: '0 0 8px', fontSize: 16, fontWeight: 600 } as const;
  const tileFor = (n: string, icon: React.ReactNode) => <Button key={n} variant="outline" wrap onClick={() => copy(n)} title={`<Icon name="${n}" />`} style={{ height: 'auto', padding: '12px 4px', '--button-icon-size-md': 'var(--spacing-6)' } as React.CSSProperties}><span style={tile}>
    {icon}
    {/* A long name wraps after an underscore (1x_mobiledata_ / badge), not inside a word. */}
    <span style={label}>{n.split('_').flatMap((part, i, all) => i < all.length - 1 ? [`${part}_`, <wbr key={i} />] : [part])}</span>
  </span></Button>;
  // sb-unstyled: keeps Storybook's docs styles off the buttons.
  return <div className="sb-unstyled" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
    <div style={{ maxWidth: 320 }}><SearchInput aria-label="Find an icon" placeholder="Find an icon, such as arrow" value={q} onChange={(e) => setQ(e.target.value)} /></div>
    <p role="status" style={{ margin: 0, minHeight: 20, color: 'var(--fg-secondary)' }}>{copied ? <>Copied <code>{copied}</code></> : null}</p>
    {custom.length ? <section>
      <h3 style={heading}>Your custom icons</h3>
      <div style={grid}>{custom.map((n) => tileFor(n, <Icon name={n} />))}</div>
    </section> : null}
    <section>
      <h3 style={heading}>Material Symbols{all ? ` (${material.length})` : ''}</h3>
      {!all ? <p style={{ margin: 0, color: 'var(--fg-secondary)' }}>Loading the icons…</p> : material.length ? <div style={grid}>{material.slice(0, limit).map((d) => tileFor(d.name, <Icon icon={d} />))}</div> : <p style={{ margin: 0 }}>No icon matches.</p>}
      {material.length > limit ? <div style={{ marginTop: 8 }}><Button variant="secondary" size="sm" onClick={() => setLimit(limit + 480)}>Show more ({material.length - limit} left)</Button></div> : null}
    </section>
  </div>;
}

/** "Know it by another name?": every other name a component is known by (snackbar, dropzone, modal), filtered as you
 * type, each linked to the Serupa component that does the job. */
export function OtherNames() {
  const facts = useLoaded(loadFacts);
  const [q, setQ] = React.useState('');
  const term = q.trim().toLowerCase();
  if (!facts) return null;
  const { otherNames } = facts;
  const rows = otherNames.filter((r) => !term || r.other.toLowerCase().includes(term) || r.name.toLowerCase().includes(term));
  return <div className="sb-unstyled" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    <div style={{ maxWidth: 320 }}><SearchInput aria-label="Find a name" placeholder="Find a name, such as snackbar" value={q} onChange={(e) => setQ(e.target.value)} /></div>
    <p role="status" style={{ margin: 0, color: 'var(--fg-secondary)' }}>{rows.length ? `${rows.length} of ${otherNames.length} names` : 'No component goes by that name. Try the tables above, or the sidebar search.'}</p>
    {rows.length ? <DataTable caption="Other names" columns={['You may know it as', 'In Serupa']} rows={rows.map((r) => ({ key: `${r.other}-${r.name}`, cells: [
      r.other, <a key="name" href={`?path=/docs/${docsId[r.name] || `components-${r.name.toLowerCase()}`}--docs`} target="_top">{r.name}</a>] }))} /> : null}
  </div>;
}

/** Icons at the system's sizes, with what each is for. */
export function IconSizes() {
  const sizes: ['xs' | 'sm' | 'md' | 'lg' | 'xl', number, string][] = [['xs', 14, '`sm` buttons, `text-xs`'], ['sm', 16, '`md` buttons, inline with `text-sm`'], ['md', 20, '`lg` buttons, list rows, `text-base`'], ['lg', 24, 'The default: toolbars, navigation'], ['xl', 40, 'Empty states']];
  // In even columns, each icon on the same line in a box as tall as the largest, so the sizes and their names line up
  // across a row however many lines a use takes.
  return <div className="sb-unstyled" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(8rem, 1fr))', gap: 24, alignItems: 'start' }}>
    {sizes.map(([step, s, use]) => <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center', fontSize: 12 }}>
      <span style={{ display: 'flex', alignItems: 'flex-end', height: 40 }}><Icon name="favorite" size={step} /></span><strong>{code(`\`${step}\``)} {s}px</strong><span style={{ color: 'var(--fg-secondary)' }}>{code(use).map((x) => typeof x === 'string' ? x : React.cloneElement(x, { style: { whiteSpace: 'nowrap' } }))}</span>
    </div>)}
  </div>;
}

// Which components say each label: the doc comment above its key (or group of keys) in SerupaLabels.
const sharedLabelUse: Record<string, string> = {};
{
  let use = '';
  for (const line of labelsSource.slice(labelsSource.indexOf('export interface '), labelsSource.indexOf('\n}\n')).split('\n').slice(1)) {
    const doc = /^\s*\/\*\*\s*(.*?)\s*\*\/$/.exec(line), key = /^\s*(\w+):/.exec(line);
    if (doc) use = doc[1]; else if (key) sharedLabelUse[key[1]] = use;
  }
}
// A function label is shown with a letter for each argument ("n of m"); one that takes a list (cascadePath), a key it
// looks up (chartKind) or nothing it can show (invalidValue) can't be, so it says so (labelWord).
const word = labelWord;
/** Every word the components say on their own, in English and Indonesian, with where it's used. */
export function LabelTable() {
  const facts = useLoaded(loadFacts);
  if (!facts) return null;
  // Each component's own words (src/components/<Name>/labels.ts), whose doc comments say where each is used too.
  const labelUse = { ...sharedLabelUse, ...facts.componentLabelUse };
  return <DataTable caption="Built-in words" columns={['Key', 'English', { label: 'Indonesian (idLabels)', head: <>Indonesian (<code>idLabels</code>)</> }, 'Where']}
    rows={(Object.keys(DEFAULT_LABELS) as (keyof SerupaLabels)[]).map((k) => ({ key: k, cells: [<code key="key">{k}</code>, word(DEFAULT_LABELS[k]), word(idLabels[k]), labelUse[k]] }))} />;
}

const LEVELS: [string, string, string, string][] = [
  ['-1 · Sunken', 'bg-sunken', 'transparent', 'none'], ['1 · Raised', 'bg-raised', 'separator', 'shadow-xs'], ['2 · Overlay, lifted', 'bg-raised', 'separator', 'shadow-md'],
  ['3 · Overlay, floating', 'bg-raised', 'separator', 'shadow-lg'], ['4 · Overlay, modal', 'bg-raised', 'separator', 'shadow-xl'],
];
/** The elevation levels drawn with their tokens, on a light and a dark page (bg) side by side. */
export function ElevationLevels() {
  return <div data-token-sheet="elevation-levels" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, margin: '16px 0 24px' }}>
    {(['light', 'dark'] as const).map((mode) => <div key={mode} data-theme={`blue-${mode}`} style={{ background: 'var(--bg)', color: 'var(--fg)', padding: 24, borderRadius: 8, border: '1px solid var(--separator)', display: 'grid', gap: 16 }}>
      <div style={{ fontSize: 14 }}><strong>0 · Page</strong> <span style={{ color: 'var(--fg-secondary)' }}>{mode}: <code>bg</code></span></div>
      {LEVELS.map(([name, bg, edge, shadow]) => <div key={name} style={{ background: `var(--${bg})`, border: `1px solid ${edge === 'transparent' ? 'transparent' : `var(--${edge})`}`, boxShadow: shadow === 'none' ? 'none' : `var(--${shadow})`, borderRadius: 8, padding: '12px 16px', fontSize: 14 }}>
        <strong>{name}</strong> <span style={{ color: 'var(--fg-secondary)' }}>{mode}: <code>{bg}</code>{shadow !== 'none' && <>, <code>{shadow}</code></>}</span>
      </div>)}
    </div>)}
  </div>;
}

// The token explorer's index: every shared token in tokens.json and every component token (<name>.tokens.json),
// with the components whose CSS reads it. Built once, when the page first draws.
type Themed = { value: Record<string, string>; contrastMore?: Record<string, string> };
type Found = { css: string; group: string; category: string; value?: string; themed?: Themed; text: string; usage: string; usedBy: string[] };
const COLOR = new Map(T.color.tokens.map((t) => [t.name, t.value]));
// A color token's value in one theme, following references ({blue-600}) to the literal color.
function resolve(value: Token['value'], theme: string, depth = 0): string {
  const v = typeof value === 'string' ? value : value[theme] ?? Object.values(value)[0];
  const ref = /^\{([^}]+)\}$/.exec(v)?.[1];
  return ref && COLOR.has(ref) && depth < 8 ? resolve(COLOR.get(ref)!, theme, depth + 1) : v;
}
// A themed token in one theme, as the palette color it reads (ref) and the color that comes out; with more contrast,
// its contrastMore value where it has one.
function themedValue(t: Themed, theme: string, more: boolean) {
  // contrastMore is keyed by theme for a brand's colors, and by mode alone ("light", "dark") for the rest.
  const raw = (more && (t.contrastMore?.[theme] ?? t.contrastMore?.[themeParts(theme).mode])) || t.value[theme];
  return { ref: String(raw).replace(/[{}]/g, ''), value: resolve(raw, theme) };
}
type Facts = Awaited<ReturnType<typeof loadFacts>>;
let INDEX: Found[] | undefined;
let COMPONENTS: string[] | undefined;
function tokenIndex({ componentTokens, tokenUsers }: Facts): Found[] {
  if (INDEX) return INDEX;
  const users = (css: string, own?: string) => [...new Set([...(tokenUsers[css] ?? []), ...(own ? [own] : [])])].sort();
  const out: Found[] = [];
  for (const [group, g] of Object.entries(T)) {
    if (!g || typeof g !== 'object' || !Array.isArray((g as Group).tokens)) continue;
    for (const t of (g as Group & { tokens: (Token & { contrastMore?: Record<string, string> })[] }).tokens) {
      const css = `--${t.name}`;
      const themed = typeof t.value === 'object' && Object.keys(t.value).length > 1 ? { value: t.value, contrastMore: t.contrastMore } : undefined;
      const value = themed ? undefined : group === 'color' ? resolve(t.value, T.color.themes[0].id) : val(t.value);
      // Search reads every value it can show: each theme's, with and without more contrast.
      const shown = themed ? T.color.themes.flatMap((th) => [false, true].flatMap((m) => Object.values(themedValue(themed, th.id, m)))) : [value!];
      const usedBy = users(css);
      out.push({ css, group, category: group, value, themed, text: [css, group, t.usage ?? '', ...usedBy, ...shown].join('\n').toLowerCase(), usage: t.usage ?? '', usedBy });
    }
  }
  for (const t of componentTokens) {
    const usedBy = users(t.css, t.component);
    out.push({ css: t.css, group: t.component, category: 'component', value: t.value, text: [t.css, t.component, t.usage, ...usedBy, t.value].join('\n').toLowerCase(), usage: t.usage, usedBy });
  }
  return (INDEX = out);
}
// The text to paste into CSS: a dot (or a backslash) in a token name is escaped there (--spacing-1\.5), every one.
const asVar = (css: string) => `var(${css.replace(/[\\.]/g, '\\$&')})`;
const isColor = (v: string) => /^(#|rgb|hsl|oklch|oklab|color\(|transparent$)/.test(v);
// The token groups of tokens.json, by the names the Foundations pages give them.
const CATEGORY: Record<string, string> = {
  color: 'Color', spacing: 'Spacing', radius: 'Corner radius', shadow: 'Shadow', borders: 'Borders', typography: 'Typography', fontSize: 'Font size',
  layout: 'Layout', sizing: 'Sizing', flexGrid: 'Flex and grid', filters: 'Filters', transforms: 'Transforms', opacity: 'Opacity', transitions: 'Motion', component: 'Component tokens',
};
// Brands in the order tokens.json lists them (blue-light, blue-dark, red-light…), and each theme's brand and mode.
const themeParts = (id: string) => { const i = id.lastIndexOf('-'); return { brand: id.slice(0, i), mode: id.slice(i + 1) }; };
const BRANDS = [...new Map(T.color.themes.map((th) => [themeParts(th.id).brand, th.name.replace(/ (Light|Dark)$/, '')])).entries()];
const MODES: [string, string][] = [['light', 'Light'], ['dark', 'Dark'], ['light-more', 'Light, more contrast'], ['dark-more', 'Dark, more contrast']];

/* eslint-disable jsx-a11y-x/no-interactive-element-to-noninteractive-role -- on a phone CSS draws this table as blocks (site.css), and a browser that then drops its table semantics gets them back from the roles */
// The explorer starts on one theme and a screenful of rows: a color in every theme is a row taller than the screen.
const FIRST = themeParts(T.color.themes[0].id), ROWS = 20, USERS = 4;
/** Every token, shared and component: search by name, value, use or component, narrow by brand, mode, category and
 * component, see its value in each theme left and which components read it, and copy it as var(--name). */
export function TokenExplorer() {
  const facts = useLoaded(loadFacts);
  const [q, setQ] = React.useState('');
  const [brand, setBrand] = React.useState(FIRST.brand);
  const [mode, setMode] = React.useState(FIRST.mode);
  const [category, setCategory] = React.useState('');
  const [component, setComponent] = React.useState('');
  const [limit, setLimit] = React.useState(ROWS);
  const term = q.trim().toLowerCase().replace(/^var\(|\)$/g, '');
  React.useEffect(() => setLimit(ROWS), [term, brand, mode, category, component]);
  if (!facts) return null;
  const all = tokenIndex(facts);
  const components = (COMPONENTS ??= [...new Set(all.flatMap((t) => t.usedBy))].sort());
  const more = mode.endsWith('-more');
  const themes = T.color.themes.filter((th) => { const p = themeParts(th.id); return (!brand || p.brand === brand) && (!mode || p.mode === mode.replace('-more', '')); });
  const one = themes.length === 1;
  const hits = all.filter((t) => (!term || t.text.includes(term)) && (!category || t.category === category) && (!component || t.usedBy.includes(component)));
  const filtered = !!(term || category || component) || brand !== FIRST.brand || mode !== FIRST.mode;
  const clear = () => { setQ(''); setBrand(FIRST.brand); setMode(FIRST.mode); setCategory(''); setComponent(''); };
  const swatch = (v: string) => isColor(v) ? <span aria-hidden="true" style={{ display: 'inline-block', width: 14, height: 14, marginInlineEnd: 6, verticalAlign: 'middle', borderRadius: 3, border: '1px solid var(--separator)', background: v }} /> : null;
  const shown = (v: { ref?: string; value: string }) => <>{swatch(v.value)}{v.ref && v.ref !== v.value ? <><code>{v.ref}</code> </> : null}<code>{v.value}</code></>;
  const select = (label: string, value: string, set: (v: string) => void, any: string, options: [string, string][]) => <Field label={label}>
    <Select value={value} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => set(e.target.value)} options={[{ value: '', label: any }, ...options.map(([v, l]) => ({ value: v, label: l }))]} />
  </Field>;
  const atTop = { verticalAlign: 'top' } as const;
  const valueHead = one ? `Value in ${themes[0].name}${more ? ', more contrast' : ''}` : 'Value';
  // sb-unstyled: keeps Storybook's docs styles off the controls.
  return <div className="sb-unstyled" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} data-token-explorer>
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 11rem), 1fr))', alignItems: 'end' }}>
      <div style={{ gridColumn: '1 / -1', maxWidth: 360 }}><Field label="Find a token"><SearchInput placeholder="Such as accent or Button" value={q} onChange={(e) => setQ(e.target.value)} /></Field></div>
      {select('Brand', brand, setBrand, 'All brands', BRANDS)}
      {select('Mode', mode, setMode, 'All modes', MODES)}
      {select('Category', category, setCategory, 'All categories', Object.entries(CATEGORY))}
      {select('Component', component, setComponent, 'All components', components.map((n) => [n, n]))}
    </div>
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
      <p role="status" style={{ margin: 0, color: 'var(--fg-secondary)' }}>
        {hits.length === all.length ? `${all.length} tokens.` : `${hits.length} of ${all.length} tokens match.`}
        {one ? ` Colors show ${themes[0].name}${more ? ' with more contrast' : ''}.` : themes.length < T.color.themes.length ? ` Colors show ${themes.length} themes.` : ''}
      </p>
      {filtered ? <Button variant="secondary" size="sm" onClick={clear}>Clear filters</Button> : null}
    </div>
    {/* On a phone the rows stand as blocks (sb-doc-table--stack, site.css); the roles keep it a table to screen readers. */}
    {hits.length ? <Table size="sm" caption="Design tokens" hideCaption className="sb-doc-table--stack" role="table">
      <TableHead role="rowgroup"><TableRow role="row"><TableHeaderCell role="columnheader" style={{ minWidth: '12rem' }}>Token</TableHeaderCell><TableHeaderCell role="columnheader">{valueHead}</TableHeaderCell><TableHeaderCell role="columnheader" style={{ minWidth: '7rem' }}>Used by</TableHeaderCell><TableHeaderCell role="columnheader" style={{ minWidth: '11rem' }}>Use</TableHeaderCell></TableRow></TableHead>
      <TableBody role="rowgroup">{hits.slice(0, limit).map((t) => <TableRow key={t.css} role="row">
        <TableCell role="cell" style={atTop}><div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><code style={{ overflowWrap: 'break-word', minWidth: 0 }}>{t.css}</code><CopyButton value={asVar(t.css)} iconOnly size="sm" variant="ghost">{`Copy ${asVar(t.css)}`}</CopyButton></div><div style={{ color: 'var(--fg-secondary)', fontSize: 12 }}>{t.group}</div></TableCell>
        <TableCell role="cell" data-label={valueHead} style={atTop}>{t.themed
          ? one ? <div style={{ whiteSpace: 'nowrap' }}>{shown(themedValue(t.themed, themes[0].id, more))}</div>
          : themes.map((th) => <div key={th.id} style={{ whiteSpace: 'nowrap' }}><span style={{ color: 'var(--fg-secondary)' }}>{th.name}: </span>{shown(themedValue(t.themed!, th.id, more))}</div>)
          : <div style={{ overflowWrap: 'anywhere' }}>{shown({ value: t.value! })}</div>}</TableCell>
        <TableCell role="cell" data-label="Used by" style={atTop}>{t.usedBy.length ? t.usedBy.slice(0, USERS).map((n, i) => <React.Fragment key={n}>{i ? ', ' : ''}<a href={`?path=/docs/${docsId[n] || `components-${n.toLowerCase()}`}--docs`} target="_top">{n}</a></React.Fragment>) : <span style={{ color: 'var(--fg-secondary)' }}>No component</span>}{t.usedBy.length > USERS ? ` and ${t.usedBy.length - USERS} more` : ''}</TableCell>
        <TableCell role="cell" data-label="Use" style={atTop}>{code(t.usage)}</TableCell>
      </TableRow>)}</TableBody>
    </Table> : <p style={{ margin: 0 }}>No token matches.</p>}
    {hits.length > limit ? <div><Button variant="secondary" size="sm" onClick={() => setLimit(limit + 200)}>Show more ({hits.length - limit} left)</Button></div> : null}
  </div>;
}
/* eslint-enable jsx-a11y-x/no-interactive-element-to-noninteractive-role */

type Transform = { version: string; id: string; title: string };

/** The upgrade guide (40): each major's breaking changes, the next one first while its changesets wait for a release,
 * and what `npx serupa-migrate` changes for it. */
export function UpgradeGuide() {
  const changelog = useLoaded(loadChangelog);
  const facts = useLoaded(loadFacts);
  if (changelog === null || facts === null) return null;
  const auto = transformsAfter(null) as Transform[];
  const next = upcomingMajor(pkg.version, facts.pendingChangesets, auto.map((t) => t.version));
  const majors: Major[] = [...(next ? [next] : []), ...majorsIn(changelog)];
  return <>{majors.map((m) => {
    const prev = Number(m.version.split('.')[0]) - 1;
    const mine = auto.filter((t) => t.version === m.version);
    const intro = m.next && !m.entries.length
      ? `Not released yet. These props are deprecated now and go in ${m.version}.`
      : m.next
      ? `Not released yet: these changes are waiting for the next major, so they may still change.`
      : m.date ? `Released ${m.date}.` : '';
    const run = mine.length
      ? `**Made for you:** \`npx serupa-migrate src --from ${prev}\` (add \`--write\` to change the files) makes ${mine.length === 1 ? 'this change' : 'these changes'}:\n\n${mine.map((t) => `- ${t.title}`).join('\n')}`
      : '';
    const body = m.entries.length ? m.entries.join('\n')
      : m.next ? `- Nothing is removed yet. The old names still work in ${prev}.x and warn in development, so you can switch now, before the release.`
      : '- No entry of this release is marked breaking; [the Changelog](?path=/docs/changelog--docs) has what changed.';
    return <Fold key={m.version} title={`${m.version}${m.next ? ' (next)' : ''}`} level={3}><Markdown>{[intro, run, body].filter(Boolean).join('\n\n')}</Markdown></Fold>;
  })}</>;
}

// "2027-01-02" as "January 2, 2027", the same day wherever the page is read.
const dayOf = (date: string) => new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));

/** The releases, newest first: the latest open, each earlier one of its major on a row of its own, and older majors a
 *  row each. The site has the current major alone; CHANGELOG.md, which ships in the package, has them all. */
export function Releases() {
  const changelog = useLoaded(loadChangelog);
  const slugify = useSlugify();
  // A screen's room while it loads, so what follows doesn't jump down the page under the reader.
  if (changelog === null) return <div style={{ minBlockSize: '100vh' }} />;
  const all = changelog.split(/\n(?=## \[\d)/).slice(1).map((release) => {
    const [, version, date] = /^## \[([^\]]+)\] - (\S+)/.exec(release)!;
    return { version, major: version.split('.')[0], day: dayOf(date), notes: release.slice(release.indexOf('\n') + 1) };
  });
  const [latest, ...rest] = all, older = Map.groupBy(rest.filter((r) => r.major !== latest.major), (r) => r.major);
  return <>
    <DocMarkdown slugify={slugify}>{`## ${latest.version}\n\n${latest.day}\n${latest.notes}`}</DocMarkdown>
    {rest.filter((r) => r.major === latest.major).map((r) => <Fold key={r.version} title={`${r.version}, ${r.day}`} slugify={slugify}><DocMarkdown slugify={slugify}>{r.notes}</DocMarkdown></Fold>)}
    {!onSite && [...older].map(([major, list]) => <Fold key={major} title={`Version ${major}`} slugify={slugify}><DocMarkdown slugify={slugify}>{demote(list.map((r) => `## ${r.version} (${r.day})\n${r.notes}`).join('\n'))}</DocMarkdown></Fold>)}
  </>;
}
type Criterion = { id: string; name: string; level: string; conformance: string; remarks: string };
const ACR = acr as { standard: string; product: string; reviewed: { version: string; date: string }; criteria: Criterion[] };
// The partly met criteria in a line each; the report has the whole story. One with no line here shows its remarks.
const PARTLY: Record<string, string> = {
  '1.4.3': 'The white label on a filled button is under 4.5:1 in the bright brands, such as orange and sky. More contrast fixes it.',
  '1.4.11': 'A form field’s edge at rest, and a bright brand’s fill on white, are softer than 3:1. More contrast fixes it.',
  '2.2.2': 'Loading indicators and the blinking caret have no pause of their own. They stop when the wait ends.',
};
/** How many criteria each conformance level covers, from docs/acr.json (162). */
export function ConformanceSummary() {
  const count = (c: string) => ACR.criteria.filter((x) => x.conformance === c).length;
  const partial = ACR.criteria.filter((x) => x.conformance === 'Partially Supports');
  const stale = ACR.reviewed.version.split('.')[0] !== pkg.version.split('.')[0];
  return <>
    <p style={{ marginBlockStart: 16 }}>Of the {ACR.criteria.length} {ACR.standard} criteria at levels A and AA, the components support {count('Supports')}, partly support {count('Partially Supports')}{count('Does Not Support') ? `, don't support ${count('Does Not Support')}` : ''}, and {count('Not Applicable')} are the app's alone (page titles, media, navigation across pages). Reviewed for version {ACR.reviewed.version} on {ACR.reviewed.date}.</p>
    {stale && <p role="note"><strong>This review is for {ACR.reviewed.version.split('.')[0]}.x; the current version is {pkg.version}.</strong> A new major is reviewed before its report is updated.</p>}
    {partial.length > 0 && <ul>{partial.map((x) => <li key={x.id}><strong>{x.name} ({x.id})</strong>: {PARTLY[x.id] ?? code(x.remarks)}</li>)}</ul>}
  </>;
}
/** The Accessibility Conformance Report (18): every WCAG criterion at A and AA, as VPAT 2.5's table has it. */
export function ConformanceReport() {
  return <DataTable showCaption caption={`${ACR.standard} Level A and AA: ${ACR.product}, version ${ACR.reviewed.version}`} columns={['Criteria', 'Conformance level', 'Remarks and explanations']}
    rows={ACR.criteria.map((x) => ({ key: x.id, cells: [`${x.id} ${x.name} (Level ${x.level})`, x.conformance, code(x.remarks)] }))} />;
}
