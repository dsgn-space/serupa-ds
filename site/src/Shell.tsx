// The frame every page sits in: a skip link, the top bar (sections, search, theme), the section's pages beside the
// content, and the footer under the content. All of it is Serupa's own components.
import * as React from 'react';
import { Button } from '../../src/components/Button/Button';
import { CommandPalette, type Command } from '../../src/components/CommandPalette/CommandPalette';
import { Drawer } from '../../src/components/Drawer/Drawer';
import { IconButton } from '../../src/components/IconButton/IconButton';
import { Kbd } from '../../src/components/Kbd/Kbd';
import { Link } from '../../src/components/Link/Link';
import { Menu, MenuRadioGroup, MenuRadioItem } from '../../src/components/Menu/Menu';
import { Navbar, NavbarLink } from '../../src/components/Navbar/Navbar';
import { Sidebar, SidebarItem, SidebarSection } from '../../src/components/Sidebar/Sidebar';
import { SkipLink } from '../../src/components/SkipLink/SkipLink';
import { Tooltip } from '../../src/components/Tooltip/Tooltip';
import { useApple } from '../../src/internal/keys';
import { SerupaProvider } from '../../src/internal/provider';
import { pageLanguage } from './language';
import { pages, sectionOf, sections, type NavSection } from './pages';
import { href, navigate, takeFocus, usePath } from './router';
import { englishProps, openIn, say, searchWords, siteLanguage, siteLanguages, spokenProps, translated } from './words';
import { ThemeControls } from './theme';
import { searchPages } from './search';
import { registerSiteIcons } from './icons';

registerSiteIcons();

// Every page, for the search: its section is its group, and its summary shows under the name and finds it by what it
// does, as do the words people type for it in the page's language. A page's own name is as the page has it.
const commandsNow = (): Command[] => [
  ...sections.filter((s) => s.lead).map((s) => ({ id: s.path, label: say(s.label), group: say('Sections'), keywords: [s.label], onSelect: () => navigate(s.path) })),
  ...pages.map((p) => ({ id: p.path, label: p.name, group: say(p.section), description: p.summary || undefined, keywords: [p.group, ...searchWords(p.path), ...p.also].filter(Boolean), onSelect: () => navigate(p.path) })),
];

/** The components inside speak the page's language, inside a page whose text is English too. */
export function PageWords({ children }: { children: React.ReactNode }) {
  if (!translated()) return children;
  const { locale, labels } = pageLanguage();
  return <SerupaProvider locale={locale} labels={labels}><div className="contents" {...spokenProps()}>{children}</div></SerupaProvider>;
}

/** The switch between the site's languages: the same page at the other's address. */
function SiteLanguageMenu({ path }: { path: string }) {
  return <Menu placement="bottom-end" trigger={<IconButton icon="language" label={`${say('Language')}: ${siteLanguages.find((l) => l.id === siteLanguage())?.name}`} variant="ghost" />}>
    <MenuRadioGroup label={say('Language')} value={siteLanguage()} onValueChange={(id: string) => openIn(id, path)}>
      {siteLanguages.map((l) => <MenuRadioItem key={l.id} value={l.id}><span lang={l.id}>{l.name}</span></MenuRadioItem>)}
    </MenuRadioGroup>
  </Menu>;
}

// The site's own pages, after the docs' sections.
const EXTRA: Array<[string, string]> = [['/showcase', 'Showcase'], ['/themes', 'Theme gallery'], ['/about', 'About']];

function SectionNav({ section, path }: { section: NavSection; path: string }) {
  const nav = React.useRef<HTMLElement>(null);
  // A page opened by its address, or from the search, may be far down a long list: bring its entry into view inside the
  // list, without moving the page. An entry already in view stays where it is, so a click in the list moves nothing.
  React.useEffect(() => {
    const at = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    let box = at?.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box === nav.current ? null : box.parentElement;
    if (!at || !box) return;
    const a = at.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top - b.top - (b.height - a.height) / 2;
  }, [path]);
  return <Sidebar ref={nav} aria-label={say(section.label)} className="site-sidebar">
    {section.groups.map((g) => <SidebarSection key={g.title} title={g.title ? say(g.title) : undefined}>
      {g.pages.map((p) => <SidebarItem key={p.path} href={p.path} label={p.name} current={p.path === path} />)}
    </SidebarSection>)}
  </Sidebar>;
}

// Where the list stands beside the content (site.css); narrower, it is in a drawer.
const WIDE = '(min-width: 64rem)';
const watchWide = (fn: () => void) => { const m = window.matchMedia(WIDE); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn); };
// The page drawn ahead of time has the list, for a wide window and for a crawler to follow.
const isWide = () => typeof window === 'undefined' || window.matchMedia(WIDE).matches;

/** The list beside the content. A phone never shows it, so there it isn't drawn: taking the page over, the browser
 *  empties the one drawn ahead of time rather than bringing a hundred and more hidden links to life. */
function Side({ section, path }: { section: NavSection; path: string }) {
  const wide = React.useSyncExternalStore(watchWide, isWide, isWide);
  if (wide) return <div key="list" className="site-side" data-print="hide"><SectionNav section={section} path={path} /></div>;
  return <div key="none" ref={empty} className="site-side" data-print="hide" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />;
}
const empty = (el: HTMLElement | null) => { el?.replaceChildren(); };

// The last search, kept for the whole visit. Each kind of page (a docs page, a section's index, the front page) draws
// its own Shell, and a tab left open across a release reloads when it moves to another page (reload.ts), so a search
// held in Shell's state alone was lost after some results and kept after others. It lives here and in the tab's
// sessionStorage instead, and the search reopens on it every time, selected, so typing starts a new one. null until
// the first Shell has read it: the page drawn ahead of time has no search, so hydration starts from "" too.
const SEARCH = 'serupa-site-search';
// More rows than the open list shows at once.
const FIRST = 20;
let kept: string | null = null;
function useKeptQuery(): [string, (q: string) => void] {
  const [query, set] = React.useState(kept ?? '');
  React.useEffect(() => {
    if (kept !== null) return;
    try { kept = sessionStorage.getItem(SEARCH) || ''; } catch { kept = ''; }
    if (kept) set(kept);
  }, []);
  return [query, React.useCallback((q: string) => {
    kept = q;
    set(q);
    try { sessionStorage.setItem(SEARCH, q); } catch { /* storage off: kept for this page only */ }
  }, [])];
}

/** The list of the section's pages, where it is in a drawer: the page's name in its breadcrumb opens it (blocks.tsx). */
export const PageList = React.createContext<{ open: boolean; show: () => void } | null>(null);

/** The search, an icon at every width, with its keys in the tooltip. */
function SearchButton({ onClick }: { onClick: () => void }) {
  const apple = useApple();
  // The button has its name and its keys itself, so the tooltip is for the eyes only.
  return <Tooltip visual placement="bottom" content={<span className="inline-flex items-center gap-2">{say('Search')} <Kbd keys={['mod', 'K']} size="sm" /></span>}>
    <IconButton className="site-search" icon="search" label={say('Search')} hideTitle variant="ghost" aria-keyshortcuts={apple ? 'Meta+K' : 'Control+K'} onClick={onClick} />
  </Tooltip>;
}

/** english: the page's text isn't in the site's other languages, so there it says so and is marked as English. */
export function Shell({ children, aside, english = false }: { children: React.ReactNode; aside?: React.ReactNode; english?: boolean }) {
  const path = usePath();
  const section = sectionOf(path);
  // A section's own index page lists its pages itself; the list beside the content is for the pages inside it.
  const side = section && section.path !== path || section?.id === 'start' ? section : undefined;
  const [search, setSearch] = React.useState(false);
  const [query, setQuery] = useKeptQuery();
  const commands = React.useMemo(commandsNow, []);
  const foreign = english && translated();
  // Drawing every page's row takes a slow phone half a second, so the search opens with the first ones and the rest
  // follow once it shows.
  const opened = React.useDeferredValue(search);
  const matches = React.useMemo(() => searchPages(commands, query), [commands, query]);
  const found = React.useMemo(() => (opened ? matches : matches.slice(0, FIRST)), [opened, matches]);
  const [browse, setBrowse] = React.useState(false);
  React.useEffect(() => { setBrowse(false); }, [path]);
  const main = React.useRef<HTMLElement>(null);
  // After every render, because a page whose text is still loading has no heading yet.
  React.useEffect(() => takeFocus(main.current));
  // The drawer's list is drawn when it first opens, not hidden in every page; it stays, so closing doesn't empty it.
  const [browsed, setBrowsed] = React.useState(false);
  if (browse && !browsed) setBrowsed(true);
  const list = React.useMemo(() => (side ? { open: browse, show: () => setBrowse(true) } : null), [side, browse]);
  return <div className="site">
    <PageWords>
    <SkipLink />
    <Navbar sticky size="full" aria-label={say('Main')}
      brand={<a href={href('/')} className="site-brand" aria-label={say('Serupa, home')}><svg className="site-brand__mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 2h2v2h-2zM5 2h2v2h-2zM17 2h2v2h-2zM20 2h2v2h-2zM2 5h2v2h-2zM5 5h2v2h-2zM8 5h2v2h-2zM14 5h2v2h-2zM17 5h2v2h-2zM20 5h2v2h-2zM5 8h2v2h-2zM8 8h2v2h-2zM14 8h2v2h-2zM17 8h2v2h-2zM11 11h2v2h-2zM5 14h2v2h-2zM8 14h2v2h-2zM14 14h2v2h-2zM17 14h2v2h-2zM2 17h2v2h-2zM5 17h2v2h-2zM8 17h2v2h-2zM14 17h2v2h-2zM17 17h2v2h-2zM20 17h2v2h-2zM2 20h2v2h-2zM5 20h2v2h-2zM17 20h2v2h-2zM20 20h2v2h-2z" /></svg>Serupa</a>}
      // Search and the theme switches are for the screen: a printed page leaves them out.
      actions={<div className="contents" data-print="hide">
        <SearchButton onClick={() => setSearch(true)} />
        <SiteLanguageMenu path={path} />
        <ThemeControls />
      </div>}>
      {sections.map((s) => <NavbarLink key={s.id} href={s.path} current={section?.id === s.id}>{say(s.label)}</NavbarLink>)}
      {EXTRA.map(([to, label]) => <NavbarLink key={to} href={to} current={path === to}>{say(label)}</NavbarLink>)}
    </Navbar>
    {/* The site matches the words itself (searchPages): in any order, and past a slip of the keys. */}
    <CommandPalette commands={found} filter={false} query={query} onQueryChange={setQuery} open={search} onOpenChange={setSearch} placeholder={say('Search the docs')} emptyText={say('No page matches')} />
    </PageWords>
    <div className="site-body" data-side={side ? '' : undefined} data-aside={aside ? '' : undefined}>
      {side && <PageWords><Side section={side} path={path} /></PageWords>}
      <main ref={main} id="main" className="site-main">
        {side && <PageWords><div className="site-browse" data-print="hide">
          {/* A page with a breadcrumb opens the list from its own name there; the section's first page has none. */}
          {side.path === path && <Button variant="outline" size="sm" startIcon="menu" aria-haspopup="dialog" aria-expanded={browse} onClick={() => setBrowse(true)}>{say(side.label)}</Button>}
          <Drawer className="site-pages" open={browse} onOpenChange={setBrowse} title={say(side.label)} placement="start">
            {(browse || browsed) && <SectionNav section={side} path={path} />}
          </Drawer>
        </div></PageWords>}
        <PageList value={list}>{foreign ? <><p className="site-untranslated">{say('This page isn’t translated yet, so it’s in English.')}</p><div {...englishProps()}>{children}</div></>
          : english ? children : <PageWords>{children}</PageWords>}</PageList>
      </main>
      {aside && <aside className="site-aside" aria-label={foreign ? 'On this page' : say('On this page')} lang={foreign ? 'en' : undefined} data-print="hide">{aside}</aside>}
      <PageWords><footer className="site-footer">
        <p>{say('Serupa {version}, designed and built by Diki.', { version: __VERSION__ })}</p>
        <p className="flex flex-wrap gap-4">
          <Link href="/about" tone="neutral" underline="hover">{say('The story')}</Link>
          <Link href="/changelog" tone="neutral" underline="hover">{say('Changelog')}</Link>
          <Link href="/accessibility-statement" tone="neutral" underline="hover">{say('Accessibility')}</Link>
          <Link href="/versioning-and-tools" tone="neutral" underline="hover">{say('Versioning')}</Link>
        </p>
      </footer></PageWords>
    </div>
  </div>;
}
