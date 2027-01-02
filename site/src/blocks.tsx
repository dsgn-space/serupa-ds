// Storybook's doc blocks, as the site draws them. The .mdx pages and the docs' own blocks (docs/blocks.tsx) import
// these names from '@storybook/addon-docs/blocks'; the site's Vite config points that import here, so one page
// source serves both. Add a name here when a page starts using another of Storybook's blocks
// (tools/test/site.mjs fails until it's here).
import * as React from 'react';
import { Badge } from '../../src/components/Badge/Badge';
import { Breadcrumb, BreadcrumbItem } from '../../src/components/Breadcrumb/Breadcrumb';
import { Button } from '../../src/components/Button/Button';
import { CodeBlock } from '../../src/components/CodeBlock/CodeBlock';
import { ContextualHelp } from '../../src/components/ContextualHelp/ContextualHelp';
import { CopyButton } from '../../src/components/CopyButton/CopyButton';
import { Heading } from '../../src/components/Heading/Heading';
import { Field } from '../../src/components/Field/Field';
import { Icon } from '../../src/components/Icon/Icon';
import { Loader } from '../../src/components/Loader/Loader';
import { Select } from '../../src/components/Select/Select';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../src/components/Table/Table';
import { Tab, TabList, TabPanel, Tabs } from '../../src/components/Tabs/Tabs';
import { Markdown, elements } from './markdown';
import { groupId, pages, sectionOf, type ComponentDoc, type Page } from './pages';
import { href } from './router';
import { Drawn } from './drawn';
import { ENGLISH, inLanguage, langProps, languageName, languages, ownName, pageLanguage, pickLanguage, useSampleLanguage, type ExampleLanguage } from './language';
import { CopyPage } from './CopyPage';
import { ExampleCodeBlock, codeOf, type Snippet } from './code';
import translatedByAi from './translated-by-ai.json';
import { ExpandMore } from './icons';
import { PageList, PageWords } from './Shell';
import { englishProps, say } from './words';
import { StoryView, entryOf, parameter, type StoryEntry } from './stories';

export { Markdown };
// Storybook's Markdown overrides, which docs/blocks.tsx repeats when it adds its own table: the site's Markdown draws
// every element its own way (markdown.tsx) and leaves the options' overrides aside, so these only have to exist.
export const AnchorMdx = 'a';
export const CodeOrSourceMdx = 'code';
export const HeadersMdx: Record<string, string> = {};

export interface GuideProps {
  /** The component's README.md. */
  source: string;
  /** Draws a part of it, with its anatomy diagram and its Do and don't pairs (docs/blocks.tsx GuideText). */
  Text: React.ComponentType<{ children: string; slugify: Slugify }>;
  slugify: Slugify;
}
type Slugify = (text: string, base: (text: string) => string) => string;
export interface Docs {
  /** The stories of the page's stories file, as Storybook's context lists them. */
  componentStories: () => StoryEntry[];
  page: Page | null;
  /** The page's component and the ones it exports beside it, with their props. */
  docs: ComponentDoc[];
  /** How a component's guide is drawn here (Guide.tsx): the docs' own Guide block draws this instead of itself. */
  guide?: React.ComponentType<GuideProps>;
}
export const DocsContext = React.createContext<Docs>({ componentStories: () => [], page: null, docs: [] });
export const useDocs = () => React.useContext(DocsContext);

/** In Storybook this names the page and ties it to its stories; the site reads both from the file before it loads. */
export function Meta(_props: { title?: string; of?: unknown; name?: string }) { return null; }

const STATUS = {
  alpha: { tone: 'warning', label: 'Alpha', title: 'Still taking shape: it may change in any release' },
  beta: { tone: 'info', label: 'Beta', title: 'Its API may still change in a minor release' },
  deprecated: { tone: 'danger', label: 'Deprecated', title: 'Going in the next major release' },
} as const;

/** Where the page sits: its section and its group, each a link to that place on the section's index, and its name. A page
 *  that opens its own section (Getting started) has nothing above it. */
function Trail({ page }: { page: Page }) {
  const section = sectionOf(page.path);
  const list = React.useContext(PageList);
  if (!section || section.path === page.path) return null;
  return <PageWords><Breadcrumb className="site-trail" data-print="hide">
    <BreadcrumbItem href={section.path}>{say(section.label)}</BreadcrumbItem>
    {page.group && section.lead && <BreadcrumbItem href={`${section.path}#${groupId(page.group)}`}>{say(page.group)}</BreadcrumbItem>}
    <BreadcrumbItem>
      <span className={list ? 'site-trail__name' : undefined} {...englishProps()}>{page.name}</span>
      {/* Where the section's list isn't beside the page (site.css), the page's name opens it. */}
      {list && <button type="button" className="site-trail__pages" aria-haspopup="dialog" aria-expanded={list.open} onClick={list.show}><span {...englishProps()}>{page.name}</span><span className="sr-only">, {say(section.label)}</span><Icon icon={ExpandMore} /></button>}
    </BreadcrumbItem>
  </Breadcrumb></PageWords>;
}

/** The page's title, with where it sits, the other names it goes by and, for a component that isn't stable, its status. */
export function Title({ children }: { children?: React.ReactNode }) {
  const { page } = useDocs();
  const status = page && page.status !== 'stable' ? STATUS[page.status] : null;
  return <header className="site-title">
    {page && <Trail page={page} />}
    <div className="site-title__row">
      <div className="flex flex-wrap items-center gap-3">
        <Heading level={1} className="site-h1">{children ?? page?.name}</Heading>
        {status && <Badge tone={status.tone} title={status.title}>{status.label}</Badge>}
      </div>
      {page?.component && <CopyPage page={page} component={page.component} />}
    </div>
    {page?.component && page.also.length > 0 && <p className="site-also">Also called: {page.also.join(', ')}</p>}
    {page && <GetIt page={page} />}
  </header>;
}

const PACKAGE = '@diki-stwn/serupa-ds';
/** How to bring in a block or pattern, a press away: the command that writes it into the app, with a prompt that has a
 *  coding agent add it the Serupa way. Other pages have neither. */
function getIt(page: Page): { line: string; prompt: string } | null {
  if (!page.part || !page.adds) return null;
  const name = page.part, what = page.section === 'Blocks' ? 'block' : 'pattern';
  const line = `npx serupa-add ${name}`;
  return { line, prompt: `Add the ${name} ${what} from the Serupa design system (${PACKAGE}): run \`${line}\`, which writes src/serupa/${name}.tsx as source this app owns. Before changing it, read node_modules/${PACKAGE}/skills/serupa/SKILL.md and follow it, and look up each component it uses with \`npx serupa-docs <Component>\`. Keep Serupa's components and tokens rather than writing your own, and keep it WCAG 2.2 AA in every theme.` };
}

const H1 = elements.h1;
export function PageHeading(props: React.ComponentProps<typeof H1>) {
  const { page } = useDocs();
  return <>{page && !page.component && <Trail page={page} />}<H1 {...props} />{page && !page.component && <GetIt page={page} />}</>;
}

function GetIt({ page }: { page: Page }) {
  const it = getIt(page);
  if (!it) return null;
  return <div className="site-get" data-print="hide">
    <code className="site-get__line">{it.line}</code>
    <CopyButton value={it.line} variant="ghost" size="sm" iconOnly>Copy the command</CopyButton>
    <CopyButton value={it.prompt} variant="outline" size="sm">Copy for AI</CopyButton>
  </div>;
}

/** What the component is, from its stories' description or the doc comment on its export. */
export function Description() {
  const { componentStories, docs, page } = useDocs();
  const meta = componentStories()[0]?.meta;
  const own = (meta?.parameters?.docs as { description?: { component?: string } } | undefined)?.description?.component;
  const text = own ?? docs.find((d) => d.name === page?.component)?.description;
  return text ? <Markdown plain>{text}</Markdown> : null;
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
 *  parameter, Storybook's own: a strip of a page (a Container, a PageSection) says how much of a screen it needs. A block's
 *  or a pattern's is laid out at a laptop's width and drawn a little smaller (site.css), so a screen with a sidebar shows it. */
function OwnFrame({ entry, language = ENGLISH }: { entry: StoryEntry; language?: ExampleLanguage }) {
  const page = pages.find((p) => p.stories === entry.file);
  if (!page) return null;
  return <iframe className="site-demo__frame" data-laptop={page.part ? '' : undefined} style={{ '--site-frame-height': heightOf(entry) } as React.CSSProperties} title={`${entry.name}, example`} src={href(inLanguage(`/frame/${page.id}--${entry.slug}`, language))} loading="lazy" />;
}
const heightOf = (entry: StoryEntry) => (parameter(entry, 'docs') as { story?: { height?: string } } | undefined)?.story?.height;

/** One story in its frame: the live example, and its code on request. */
export function Demo({ entry, language = pageLanguage() }: { entry: StoryEntry; language?: ExampleLanguage }) {
  // undefined until it's asked for, null when there is none.
  const [code, setCode] = React.useState<Snippet | null | undefined>(undefined);
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const toggle = () => {
    setOpen((o) => !o);
    if (!code) void codeOf(entry).then(setCode, () => setCode(null));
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
      <Button variant="ghost" size="sm" startIcon="code" aria-expanded={open} aria-controls={id} onClick={toggle}>{say(open ? 'Hide code' : 'Show code')}<span className="sr-only">: {entry.name}</span></Button>
    </div></PageWords>
    <div id={id} className="site-demo__code" hidden={!open}>
      {open && (code === undefined ? <Loader size="sm" label="Loading the code" /> : code ? <ExampleCodeBlock snippet={code} name={entry.name} /> : <p className="site-p">The code couldn’t be loaded. Check your connection, then open it again.</p>)}
    </div>
  </div>;
}

// An example on the site in another language says its words were translated by a machine, in English and in it.
const TRANSLATED = 'AI translated this text for the example. It may contain errors.';
const notes: Record<string, string> = translatedByAi;

/** One example in another language: the component's own words, dates, numbers and direction. For the components a
 *  language changes (page.languages, tools/site/pages.mjs). On an English page it is in Arabic until someone picks
 *  another, since English is what every example above it shows. The choice is kept for the next page. */
export function Languages() {
  const { componentStories, page } = useDocs();
  const section = React.useRef<HTMLElement>(null);
  const language = useSampleLanguage(section);
  const first = componentStories().find((s) => s.exportName === page?.languages);
  if (!first) return null;
  const note = notes[language.id];
  return <section ref={section} aria-labelledby="languages-and-rtl">
    <Heading level={2} id="languages-and-rtl" className="site-h site-h2">Languages and RTL</Heading>
    <p className="site-p">The component’s own words, dates and numbers follow the language around it, and its layout mirrors in a right-to-left one. The text an app passes in stays as written.</p>
    <div className="site-language">
      <Field label="Language"><Select value={language.id} onChange={(e) => pickLanguage(e.target.value)}
        options={languages().map((l) => ({ value: l, label: l === ENGLISH.id ? 'English' : `${languageName(l)} (${ownName(l)})` }))} /></Field>
      {note && <ContextualHelp variant="info" label="About this translation"><p>{TRANSLATED}</p><p {...langProps(language)} className="mt-2">{note}</p></ContextualHelp>}
    </div>
    <Demo entry={first} language={language} />
  </section>;
}

/** A story in its frame: <Canvas of={Stories.Default} />. */
export function Canvas({ of }: { of?: unknown }) {
  const { page, componentStories } = useDocs();
  const entry = entryOf(of);
  if (!entry) return null;
  // A block's or pattern's page has one live example, and a menu of its states: a screen for each was up to 14 frames.
  const all = componentStories();
  return page?.part && all.length > 1 ? <Picker label="Example" entries={all} /> : <Demo entry={entry} />;
}

/** Several stories in one frame, with a menu to pick which: a screen's states, a popup's placements. A link to one of
 *  them (#offline) opens the page with it picked. nameOf: what the menu calls each. labelledBy: the heading
 *  over it that already says what it picks. */
function Picker({ label, labelledBy, entries, nameOf = (e) => e.name }: { label?: string; labelledBy?: string; entries: StoryEntry[]; nameOf?: (entry: StoryEntry) => string }) {
  const [slug, setSlug] = React.useState(entries[0]!.slug);
  const box = React.useRef<HTMLDivElement>(null);
  const arrived = React.useRef(false);
  React.useEffect(() => {
    if (arrived.current) return;
    arrived.current = true;
    const asked = entries.find((e) => e.slug === window.location.hash.slice(1));
    if (!asked) return;
    setSlug(asked.slug);
    box.current?.scrollIntoView();
  }, [entries]);
  const entry = entries.find((e) => e.slug === slug) ?? entries[0]!;
  const pick = { value: entry.slug, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => setSlug(e.target.value), options: entries.map((e) => ({ value: e.slug, label: nameOf(e) })) };
  return <div ref={box} className="site-picker">
    {labelledBy ? <div className="site-picker__field"><Select aria-labelledby={labelledBy} {...pick} /></div> : <Field label={label} className="site-picker__field"><Select {...pick} /></Field>}
    {entry.description && <div className="site-picker__text" aria-live="polite"><Markdown plain>{lead(entry)}</Markdown></div>}
    <Demo key={entry.id} entry={entry} />
  </div>;
}

/** A story on its own, without a frame: the docs' diagrams draw over it. One with the siteFrame parameter (a page shell,
 *  whose layout answers the window) gets a frame, so it lays itself out for the width it has here. Not Storybook's own
 *  docs.story.inline: false: its frame starts in the light theme and turns the docs page around it light too. */
export function Story({ of }: { of?: unknown }) {
  const entry = entryOf(of);
  if (!entry) return null;
  return parameter(entry, 'siteFrame') === true ? <div className="w-full" data-site-demo=""><OwnFrame entry={entry} /></div> : <Stage entry={entry} />;
}

/** The first story: the component as it usually looks. On a component's page the guide places it, with the examples and
 *  the props (Guide.tsx), so the .mdx page's own blocks for them are empty. */
export function Primary() {
  const { componentStories, page } = useDocs();
  const first = componentStories()[0];
  if (page?.component) return null;
  return first ? <Demo entry={first} /> : null;
}

// A Do or Don't story's description opens with its verdict ("Do: a label above the field, …"), which its heading
// ("Do: a label above") has just said: under the heading it starts at the advice.
const VERDICT = /^(Do|Don['’]t):\s*/;
const lead = (entry: { name: string; description: string }) => {
  const said = VERDICT.exec(entry.description), named = VERDICT.exec(entry.name);
  const word = (m: RegExpExecArray) => (m[1] ?? '').replace('’', "'");
  // So does one that opens with the example's own name ("Offline: the page as it was loaded").
  const opening = said && named && word(named) === word(said) ? said[0] : entry.description.startsWith(`${entry.name}: `) ? `${entry.name}: ` : '';
  const rest = entry.description.slice(opening.length);
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

// What tools/test/contract.mjs asks of each component, a story with more text than there is room for, is for the
// pictures that check it. One with something of its own to show says so in its description, and stays.
const STRESS = new Set(['Long words and many items, in a narrow space.', "Text that's longer than there's room for."]);

/** The example a component's page opens with: its Default story, which says what it shows, or else its first one. Not a
 *  Default that opens over the page as it arrives (a command palette): that one waits behind a button, among the examples. */
export function leadOf(entries: StoryEntry[]): StoryEntry | undefined {
  return entries.find((e) => e.exportName === 'Default' && e.meta.component && !['open', 'defaultOpen'].some((a) => e.moduleExport.args?.[a] === true)) ?? entries[0];
}

// Stories named alike ("Placement: top", "Placement: left") are one example with a menu.
const KIND = /^(\w+): /;
const kindOf = (entry: StoryEntry) => KIND.exec(entry.name)?.[1];

/** Every story of the page, each under its name. On a component's page, only where the guide places them; a block's or
 *  pattern's are all in its one example (Canvas). */
export function Stories({ title, includePrimary = true, placed = false }: { title?: string; includePrimary?: boolean; placed?: boolean }) {
  const { page, componentStories } = useDocs();
  // A Do or a Don't is drawn in the guide's "Do and don't" section, beside its rule, and a story made for the
  // Anatomy section is drawn there: not again among the examples.
  // Storybook's own !autodocs tag keeps a story off its docs page, and off this one.
  const every = componentStories();
  const list = every.filter((entry) => !VERDICT.test(entry.name) && entry.exportName !== 'Anatomy' && !STRESS.has(entry.description) && !entry.moduleExport.tags?.includes('!autodocs')
    && (includePrimary || entry !== every[0] && entry !== leadOf(every)));
  const groups = list.flatMap((entry) => {
    const kind = kindOf(entry), alike = kind ? list.filter((e) => kindOf(e) === kind) : [];
    return alike.length < 3 ? [[entry]] : alike[0] === entry ? [alike] : [];
  });
  if (page?.part || page?.component && !placed || !list.length) return null;
  return <>
    {title ? <Heading level={2} className="site-h site-h2">{title}</Heading> : null}
    {groups.map(([entry, ...rest]) => entry && rest.length > 0 ? <section key={entry.id} className="site-story" aria-labelledby={kindOf(entry)!.toLowerCase()}>
      <Heading level={3} id={kindOf(entry)!.toLowerCase()} className="site-h site-h3">{kindOf(entry)}</Heading>
      <Picker labelledBy={kindOf(entry)!.toLowerCase()} entries={[entry, ...rest]} nameOf={(e) => e.name.replace(KIND, '')} />
    </section> : entry && <section key={entry.id} className="site-story" aria-labelledby={entry.slug}>
      <Heading level={3} id={entry.slug} className="site-h site-h3">{entry.name}</Heading>
      {entry.description && <Markdown plain>{lead(entry)}</Markdown>}
      <Demo entry={entry} />
    </section>)}
  </>;
}

// A long table starts with its first rows; the rest are a press away, so the guide under it isn't a screen further down.
const FIRST = 8;
// The types' own comments name another prop as plain words ("Use with onValueChange"), for an editor's tooltip: here it
// is code. Only names no sentence has as a word (onValueChange, not open), and not inside code already.
const CODE = /(`[^`]*`)/;
const asCode = (text: string, names: ReadonlySet<string>) => text.split(CODE).map((part, i) => (i % 2 ? part
  : part.replace(/(?<![\w.-])[a-z]+[A-Z]\w*(?![\w(=-])/g, (word) => (names.has(word) ? `\`${word}\`` : word)))).join('');
function PropsTable({ doc }: { doc: ComponentDoc }) {
  const names = React.useMemo(() => new Set(doc.props.map((p) => p.name)), [doc]);
  const [all, setAll] = React.useState(doc.props.length <= FIRST + 2);
  const defaults = doc.props.some((p) => p.default != null);
  const rows = all ? doc.props : doc.props.slice(0, FIRST);
  return <>
    {/* On a phone each prop stands as a block (site.css), and the roles keep it a table to a screen reader. */}
    {/* eslint-disable jsx-a11y-x/no-interactive-element-to-noninteractive-role -- as in markdown.tsx's DocTable */}
    <Table size="sm" caption={`${doc.name} props`} hideCaption role="table" containerProps={{ className: 'site-table site-table--stack site-table--props' }}>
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
          <TableCell role="cell">
            {p.deprecated != null && <Badge tone="danger" className="me-2">Deprecated</Badge>}
            {p.deprecated || p.description ? <Markdown plain>{asCode([p.deprecated, p.description].filter(Boolean).join(' '), names)}</Markdown> : null}
          </TableCell>
        </TableRow>)}
      </TableBody>
    </Table>
    {/* eslint-enable jsx-a11y-x/no-interactive-element-to-noninteractive-role */}
    {!all && <div className="site-more"><Button variant="outline" size="sm" endIcon="expand_more" onClick={() => setAll(true)}>Show all {doc.props.length} props</Button></div>}
  </>;
}

/** The props, read from the TypeScript types: the component's own, and those of the parts it exports beside it. */
export function Controls({ placed = false }: { placed?: boolean }) {
  const { docs } = useDocs();
  if (!placed || !docs.length) return null;
  return docs.length === 1 ? <PropsTable doc={docs[0]!} /> : <Tabs defaultValue={docs[0]!.name} size="sm">
    <TabList aria-label="Components">{docs.map((d) => <Tab key={d.name} value={d.name}>{d.name}</Tab>)}</TabList>
    {docs.map((d) => <TabPanel key={d.name} value={d.name}><PropsTable doc={d} /></TabPanel>)}
  </Tabs>;
}

/** A snippet of code in a page: <Source language="tsx" code="…" />. */
export function Source({ code = '', language }: { code?: string; language?: string; dark?: boolean }) {
  return <CodeBlock className="site-pre" language={language} code={code} />;
}
