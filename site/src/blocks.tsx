// Storybook's doc blocks, as the site draws them. The .mdx pages and the docs' own blocks (docs/blocks.tsx) import
// these names from '@storybook/addon-docs/blocks'; the site's Vite config points that import here, so one page
// source serves both. Add a name here when a page starts using another of Storybook's blocks
// (tools/test/site.mjs fails until it's here).
import * as React from 'react';
import { Badge } from '../../src/components/Badge/Badge';
import { Button } from '../../src/components/Button/Button';
import { CodeBlock } from '../../src/components/CodeBlock/CodeBlock';
import { CopyButton } from '../../src/components/CopyButton/CopyButton';
import { Heading } from '../../src/components/Heading/Heading';
import { Loader } from '../../src/components/Loader/Loader';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../src/components/Table/Table';
import { Tab, TabList, TabPanel, Tabs } from '../../src/components/Tabs/Tabs';
import { Markdown, elements } from './markdown';
import since from '../../docs/since.json';
import { sinceText, type Since } from '../../docs/since';
import { pages, type ComponentDoc, type Page } from './pages';
import { href } from './router';
import { Drawn } from './drawn';
import { ENGLISH, inLanguage, langProps, useExampleLanguage, type ExampleLanguage } from './language';
import { LanguageMenu } from './LanguageMenu';
import { PageWords } from './Shell';
import { say } from './words';
import { StoryView, entryOf, parameter, sourceOf, type StoryEntry } from './stories';

export { Markdown };
// Storybook's Markdown overrides, which docs/blocks.tsx repeats when it adds its own table: the site's Markdown draws
// every element its own way (markdown.tsx) and leaves the options' overrides aside, so these only have to exist.
export const AnchorMdx = 'a';
export const CodeOrSourceMdx = 'code';
export const HeadersMdx: Record<string, string> = {};

export interface Docs {
  /** The stories of the page's stories file, as Storybook's context lists them. */
  componentStories: () => StoryEntry[];
  page: Page | null;
  /** The page's component and the ones it exports beside it, with their props. */
  docs: ComponentDoc[];
}
export const DocsContext = React.createContext<Docs>({ componentStories: () => [], page: null, docs: [] });
const useDocs = () => React.useContext(DocsContext);

/** In Storybook this names the page and ties it to its stories; the site reads both from the file before it loads. */
export function Meta(_props: { title?: string; of?: unknown; name?: string }) { return null; }

const STATUS = {
  alpha: { tone: 'warning', label: 'Alpha', title: 'Still taking shape: it may change in any release' },
  beta: { tone: 'info', label: 'Beta', title: 'Its API may still change in a minor release' },
  deprecated: { tone: 'danger', label: 'Deprecated', title: 'Going in the next major release' },
} as const;

/** The page's title, with where it sits and, for a component that isn't stable, its status. */
export function Title({ children, lead, actions }: { children?: React.ReactNode; /** A component's short page: its one sentence, in place of the release it came in. */ lead?: string; actions?: React.ReactNode }) {
  const { page } = useDocs();
  const status = page && page.status !== 'stable' ? STATUS[page.status] : null;
  return <header className="site-title">
    <div className="site-title__text">
      {page && <p className="site-eyebrow">{[page.section, page.group].filter(Boolean).join(' · ')}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Heading level={1} className="site-h1">{children ?? page?.name}</Heading>
        {status && <Badge tone={status.tone} title={status.title}>{status.label}</Badge>}
      </div>
      {lead && <p className="site-lead">{lead}</p>}
      {!lead && page?.component && <SinceLine name={page.component} />}
    </div>
    {page && <GetIt page={page}>{actions}</GetIt>}
  </header>;
}

const PACKAGE = '@diki-stwn/serupa-ds';
/** How to bring in a component, block or pattern, a press away: a component's import line, or the command that writes
 *  a block or pattern into the app, with a prompt that has a coding agent add it the Serupa way (a component's guide
 *  has its own "Copy for AI" further down). Other pages have neither. */
function getIt(page: Page): { line: string; prompt?: string } | null {
  if (page.component) return { line: `import { ${page.component} } from '${PACKAGE}';` };
  const kind = /^src\/(blocks|patterns)\/(\w+)\//.exec(page.file);
  if (!kind?.[2]) return null;
  const name = kind[2], what = kind[1] === 'blocks' ? 'block' : 'pattern';
  const line = `npx serupa-add ${name}`;
  return { line, prompt: `Add the ${name} ${what} from the Serupa design system (${PACKAGE}): run \`${line}\`, which writes src/serupa/${name}.tsx as source this app owns. Before changing it, read node_modules/${PACKAGE}/skills/serupa/SKILL.md and follow it, and look up each component it uses with \`npx serupa-docs <Component>\`. Keep Serupa's components and tokens rather than writing your own, and keep it WCAG 2.2 AA in every theme.` };
}

const H1 = elements.h1;
export function PageHeading(props: React.ComponentProps<typeof H1>) {
  const { page } = useDocs();
  return <><H1 {...props} />{page && !page.component && <GetIt page={page} />}</>;
}

function GetIt({ page, children }: { page: Page; children?: React.ReactNode }) {
  const it = getIt(page);
  if (!it) return null;
  return <div className="site-get" data-print="hide">
    <code className="site-get__line">{it.line}</code>
    <CopyButton value={it.line} variant="ghost" size="sm" iconOnly>{page.component ? 'Copy the import' : 'Copy the command'}</CopyButton>
    {it.prompt && <CopyButton value={it.prompt} variant="outline" size="sm">Copy for AI</CopyButton>}
    {children}
  </div>;
}

/** Which release the component came in and last changed its API, and its props new in the latest releases (docs/since.json). */
function SinceLine({ name }: { name: string }) {
  const text = sinceText((since as Record<string, Since>)[name]);
  return text ? <div className="site-since"><Markdown plain>{text}</Markdown></div> : null;
}

/** What the component is, from its stories' description or the doc comment on its export. */
export function Description() {
  const { componentStories, docs, page } = useDocs();
  const meta = componentStories()[0]?.meta;
  const own = (meta?.parameters?.docs as { description?: { component?: string } } | undefined)?.description?.component;
  const text = own ?? docs.find((d) => d.name === page?.component)?.description;
  return text ? <div className="site-lead"><Markdown plain>{text}</Markdown></div> : null;
}

// Nothing opens over the page until someone asks. A story that opens a dialog, a menu or a tooltip as it arrives (an
// open palette, a dialog shown on arrival) would cover the page it documents, and a page with eight of them opens
// eight. The browser's own calls that put an element on top of the page are held back for a story nobody has touched
// yet: the stage hears of it and shows a button in the story's place, which runs the story for real.
const ARMED = 'data-site-armed';
const HELD = 'site:held';
const TIP = '[role=tooltip], [data-component=tooltip]';
const isTip = (el: Element) => el.matches(TIP);
function holdBack<K extends 'showModal' | 'showPopover' | 'togglePopover'>(proto: Record<K, (...args: never[]) => unknown> | undefined, method: K) {
  const real = proto?.[method];
  if (!proto || typeof real !== 'function') return;
  proto[method] = function held(this: HTMLElement, ...args: never[]) {
    const stage = this.closest('[data-site-demo]');
    // A tooltip is the exception: it is a line of text beside its button, takes no focus and covers nothing to use. A
    // visual one (the whole of a cut-off value, TruncatedText's) has no role, so it is known by its component.
    // So is an overlay in an anatomy diagram: the diagram copies it in place, then closes it and puts the page's
    // scroll and focus back (docs/anatomy.tsx); held, the diagram had only a button to number. A modal dialog opens
    // there as a plain one (show), so for that moment it doesn't cover the page or make the rest of it inert.
    if (!stage || stage.hasAttribute(ARMED) || isTip(this)) return real.apply(this, args);
    if (stage.closest('.sb-anatomy')) return method === 'showModal' ? (this as HTMLElement as HTMLDialogElement).show() : real.apply(this, args);
    // The story's effects run before its stage's, so the stage may not be listening yet: leave it a note as well.
    stage.setAttribute('data-site-held', '');
    stage.dispatchEvent(new CustomEvent(HELD));
    return undefined;
  };
}
if (typeof window !== 'undefined') {
  holdBack(window.HTMLDialogElement?.prototype as never, 'showModal');
  holdBack(window.HTMLElement?.prototype as never, 'showPopover');
  holdBack(window.HTMLElement?.prototype as never, 'togglePopover');
}

/** A story's stage. It starts inert and wakes a moment later: a story that takes focus as it mounts (an error
 *  summary, a field with autoFocus) would otherwise pull the page down to it before anyone has read a line. A story
 *  that opens something over the page waits behind a button (see holdBack above). */
function Stage({ entry, className, language = ENGLISH }: { entry: StoryEntry; className?: string; language?: ExampleLanguage }) {
  const [awake, setAwake] = React.useState(false);
  // 'live': drawn, and held back until someone points at it or tabs into it. 'held': it tried to open something on
  // arrival, so the button stands in for it. 'run': someone pressed the button.
  const [mode, setMode] = React.useState<'live' | 'held' | 'run'>('live');
  const stage = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { const t = setTimeout(() => setAwake(true), 400); return () => clearTimeout(t); }, []);
  React.useEffect(() => {
    const el = stage.current;
    if (!el || mode !== 'live') return;
    const hold = () => { el.removeAttribute('data-site-held'); setMode('held'); };
    if (el.hasAttribute('data-site-held')) hold();
    el.addEventListener(HELD, hold);
    return () => el.removeEventListener(HELD, hold);
  }, [mode]);
  // A tooltip follows its button to the edge of the window and waits there once the button has scrolled away: a page
  // of them would pile up at the edge. While most of a stage is out of view, its tooltips are hidden (site.css).
  // All of it out of view, its endless motion (a spinner, a progress bar) waits too: each kept the page redrawing as it
  // scrolled.
  React.useEffect(() => {
    const el = stage.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e) return;
      el.toggleAttribute('data-site-off', !e.isIntersecting);
      el.toggleAttribute('data-site-away', e.intersectionRatio < 0.75 && e.intersectionRect.height < (e.rootBounds?.height ?? 0) * 0.75);
    }, { rootMargin: '-72px 0px 0px 0px', threshold: [0, 0.25, 0.5, 0.75, 1] });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  // Run from the button, the example replaced it. Once what it opened has closed, the button comes back, so the
  // example can be opened again, and focus goes to it rather than falling to the top of the page (WCAG 2.4.3).
  const again = React.useRef<HTMLElement>(null);
  const reran = React.useRef(false);
  React.useEffect(() => {
    const el = stage.current;
    if (mode === 'held' && reran.current) { reran.current = false; again.current?.focus({ preventScroll: true }); }
    if (!el || mode !== 'run') return;
    let frame = 0;
    const closed = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // A tooltip left showing on the field that took focus back (a cut-off value's) isn't what the example opened.
        if ([...el.querySelectorAll('dialog[open], :popover-open')].some((o) => !isTip(o))) return;
        reran.current = true;
        setMode('held');
      });
    };
    const toggled = (e: Event) => { if ((e as ToggleEvent).newState === 'closed') closed(); };
    el.addEventListener('toggle', toggled, true);
    el.addEventListener('close', closed, true);
    return () => { cancelAnimationFrame(frame); el.removeEventListener('toggle', toggled, true); el.removeEventListener('close', closed, true); };
  }, [mode]);
  const arm = () => stage.current?.setAttribute(ARMED, '');
  // A story that takes the whole screen (a bar fixed to the window) is shown here in the page, not in a frame of its own
  // (an anatomy picture, a Do or Don't): its stage holds its fixed parts (site.css), so they stay in the picture rather
  // than pinning themselves to the window over the docs.
  const whole = parameter(entry, 'layout') === 'fullscreen' ? '' : undefined;
  return <div ref={stage} className={className} data-site-demo="" data-site-whole={whole} inert={!awake} {...(mode === 'held' ? {} : langProps(language))} {...(mode === 'run' ? { [ARMED]: '', tabIndex: -1 } : {})} onPointerEnter={arm} onFocus={arm}>
    {mode === 'held'
      ? <PageWords><div className="site-held">
        <p>{say('This example opens over the page.')}</p>
        <Button ref={(n: HTMLElement | null) => { again.current = n; }} variant="outline" startIcon="play_arrow" onClick={() => setMode('run')}>{say('Open the example')}<span className="sr-only">: {entry.name}</span></Button>
      </div></PageWords>
      : <Drawn key={mode}><StoryView entry={entry} language={language} /></Drawn>}
  </div>;
}

/** The story in a frame of its own, or null when its page can't be found. height is the story's docs.story.height
 *  parameter, Storybook's own: a strip of a page (a Container, a PageSection) says how much of a screen it needs. */
function OwnFrame({ entry, language = ENGLISH }: { entry: StoryEntry; language?: ExampleLanguage }) {
  const page = pages.find((p) => p.stories === entry.file);
  if (!page) return null;
  return <iframe className="site-demo__frame" style={{ blockSize: heightOf(entry) }} title={`${entry.name}, example`} src={href(inLanguage(`/frame/${page.id}--${entry.slug}`, language))} loading="lazy" />;
}
const heightOf = (entry: StoryEntry) => (parameter(entry, 'docs') as { story?: { height?: string } } | undefined)?.story?.height;

/** One story in its frame: the live example, and its code on request. */
function Demo({ entry }: { entry: StoryEntry }) {
  const [code, setCode] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const language = useExampleLanguage();
  const toggle = () => {
    setOpen((o) => !o);
    if (code == null) void sourceOf(entry).then(setCode, () => setCode(''));
  };
  // A whole screen (a pattern, a page shell, a bar fixed to the window) is a page of its own in a frame, as it is in
  // Storybook's canvas: its ids, its fixed parts and its rules on the page (:root:has()) stay inside, so two screens
  // on one page don't answer each other's labels and links, and its layout answers the frame's width, not the window's.
  const own = parameter(entry, 'layout') === 'fullscreen' && pages.some((p) => p.stories === entry.file);
  return <div className="site-demo" data-layout={String(parameter(entry, 'layout') ?? 'padded')}>
    {own
      ? <div className="site-demo__stage" data-site-demo=""><OwnFrame entry={entry} language={language} /></div>
      : <Stage entry={entry} className="site-demo__stage" language={language} />}
    <PageWords><div className="site-demo__bar" data-print="hide">
      <LanguageMenu />
      <Button variant="ghost" size="sm" startIcon="code" aria-expanded={open} aria-controls={id} onClick={toggle}>{say(open ? 'Hide code' : 'Show code')}</Button>
      <CopyButton value={() => sourceOf(entry)} variant="ghost" size="sm">{say('Copy code')}<span className="sr-only">: {entry.name}</span></CopyButton>
    </div></PageWords>
    <div id={id} className="site-demo__code" hidden={!open}>
      {open && (code == null ? <Loader size="sm" label="Loading the code" /> : <CodeBlock language="tsx" title={`${entry.exportName} in ${entry.file.split('/').pop()}`} code={code} />)}
    </div>
  </div>;
}

/** A story in its frame: <Canvas of={Stories.Default} />. */
export function Canvas({ of }: { of?: unknown }) {
  const entry = entryOf(of);
  return entry ? <Demo entry={entry} /> : null;
}

/** A story on its own, without a frame: the docs' diagrams draw over it. One with the siteFrame parameter (a page shell,
 *  whose layout answers the window) gets a frame, so it lays itself out for the width it has here. Not Storybook's own
 *  docs.story.inline: false: its frame starts in the light theme and turns the docs page around it light too. */
export function Story({ of }: { of?: unknown }) {
  const entry = entryOf(of);
  if (!entry) return null;
  return parameter(entry, 'siteFrame') === true ? <div className="w-full" data-site-demo=""><OwnFrame entry={entry} /></div> : <Stage entry={entry} />;
}

/** The first story: the component as it usually looks. On a component's page the guide draws it under its lead
 *  (placed, docs/blocks.tsx Guide), so what the component is comes before it; the .mdx page's own Primary is empty. */
export function Primary({ placed }: { placed?: boolean }) {
  const { componentStories, page } = useDocs();
  const first = componentStories()[0];
  if (page?.component && !placed) return null;
  return first ? <Demo entry={first} /> : null;
}

// A Do or Don't story's description opens with its verdict ("Do: a label above the field, …"), which its heading
// ("Do: a label above") has just said: under the heading it starts at the advice.
const VERDICT = /^(Do|Don['’]t):\s*/;
const lead = (entry: { name: string; description: string }) => {
  const said = VERDICT.exec(entry.description), named = VERDICT.exec(entry.name);
  const word = (m: RegExpExecArray) => (m[1] ?? '').replace('’', "'");
  if (!said || !named || word(named) !== word(said)) return entry.description;
  const rest = entry.description.slice(said[0].length);
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

/** Every story of the page, each under its name. */
export function Stories({ title, includePrimary = true }: { title?: string; includePrimary?: boolean }) {
  // A Do or a Don't is drawn in the guide's "Do and don't" section, beside its rule: not again among the examples.
  const all = useDocs().componentStories().filter((entry) => !VERDICT.test(entry.name));
  const list = includePrimary ? all : all.slice(1);
  return <>
    {title ? <Heading level={2} className="site-h site-h2">{title}</Heading> : null}
    {list.map((entry) => <section key={entry.id} className="site-story" aria-labelledby={entry.slug}>
      <Heading level={3} id={entry.slug} className="site-h site-h3">{entry.name}</Heading>
      {entry.description && <Markdown plain>{lead(entry)}</Markdown>}
      <Demo entry={entry} />
    </section>)}
  </>;
}

// A long table starts with its first rows; the rest are a press away, so the guide under it isn't a screen further down.
const FIRST = 8;
/* eslint-disable jsx-a11y-x/no-interactive-element-to-noninteractive-role -- on a phone CSS may draw this table as blocks (site.css), and the roles give a browser that then drops its table semantics those back, as in markdown.tsx */
function PropsTable({ doc, stack = false }: { doc: ComponentDoc; /** On a phone each prop stands as a block, as the docs' written tables do (site.css), rather than scrolling sideways. */ stack?: boolean }) {
  const [all, setAll] = React.useState(doc.props.length <= FIRST + 2);
  const defaults = doc.props.some((p) => p.default != null);
  const rows = all ? doc.props : doc.props.slice(0, FIRST);
  return <>
    <Table size="sm" caption={`${doc.name} props`} hideCaption role="table" containerProps={{ className: `site-table site-table--props${stack ? ' site-table--stack' : ''}` }}>
      <TableHead role="rowgroup">
        <TableRow role="row">
          <TableHeaderCell role="columnheader">Prop</TableHeaderCell>
          <TableHeaderCell role="columnheader">Type</TableHeaderCell>
          {defaults && <TableHeaderCell role="columnheader">Default</TableHeaderCell>}
          <TableHeaderCell role="columnheader">What it does</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody role="rowgroup">
        {rows.map((p) => <TableRow key={p.name} role="row">
          <TableCell role="cell"><code className="site-code site-code--name">{p.name}</code>{p.required && <span className="site-required"> required</span>}</TableCell>
          <TableCell role="cell" data-label="Type"><code className="site-code">{p.type}</code></TableCell>
          {defaults && <TableCell role="cell" data-label="Default">{p.default != null ? <code className="site-code">{p.default}</code> : null}</TableCell>}
          <TableCell role="cell" data-label="What it does">
            {p.deprecated != null && <Badge tone="danger" className="me-2">Deprecated</Badge>}
            {p.deprecated || p.description ? <Markdown plain>{[p.deprecated, p.description].filter(Boolean).join(' ')}</Markdown> : null}
          </TableCell>
        </TableRow>)}
      </TableBody>
    </Table>
    {!all && <div className="site-more"><Button variant="outline" size="sm" endIcon="expand_more" onClick={() => setAll(true)}>Show all {doc.props.length} props</Button></div>}
  </>;
}
/* eslint-enable jsx-a11y-x/no-interactive-element-to-noninteractive-role */

/** True inside a page's Markdown: there <Controls /> draws nothing, and the page draws the API after the guide and the
 * examples, so a reader learns what the component is for and sees it at work before the props reference (as Radix and
 * shadcn order theirs). Storybook keeps its live controls beside the primary story. */
export const ApiAtEnd = React.createContext(false);

/** The props, read from the TypeScript types: the component's own, and those of the parts it exports beside it. */
export function Controls() {
  return React.useContext(ApiAtEnd) ? null : <PropsSection title="API" note="Read from the component’s TypeScript types, so it is always what this version takes." />;
}
export function PropsSection({ title, note }: { title: string; note?: string }) {
  const { docs } = useDocs();
  if (!docs.length) return null;
  return <section id={title === 'API' ? undefined : 'props'} aria-labelledby="api" className={note ? undefined : 'site-part'}>
    <Heading level={2} id="api" className="site-h site-h2">{title}</Heading>
    {note && <p className="site-p">{note}</p>}
    {docs.length === 1 ? <PropsTable doc={docs[0]!} stack={!note} /> : <Tabs defaultValue={docs[0]!.name} size="sm">
      <TabList aria-label="Components">{docs.map((d) => <Tab key={d.name} value={d.name}>{d.name}</Tab>)}</TabList>
      {docs.map((d) => <TabPanel key={d.name} value={d.name}><PropsTable doc={d} stack={!note} /></TabPanel>)}
    </Tabs>}
  </section>;
}

/** A snippet of code in a page: <Source language="tsx" code="…" />. */
export function Source({ code = '', language }: { code?: string; language?: string; dark?: boolean }) {
  return <CodeBlock className="site-pre" language={language} code={code} />;
}
