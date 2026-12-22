// The frame every page sits in: a skip link, the top bar (sections, search, theme), the section's pages beside the
// content, and the footer. All of it is Serupa's own components.
import * as React from 'react';
import { Button } from '../../src/components/Button/Button';
import { CommandPalette, type Command } from '../../src/components/CommandPalette/CommandPalette';
import { Drawer } from '../../src/components/Drawer/Drawer';
import { IconButton } from '../../src/components/IconButton/IconButton';
import { Kbd } from '../../src/components/Kbd/Kbd';
import { Link } from '../../src/components/Link/Link';
import { Navbar, NavbarLink } from '../../src/components/Navbar/Navbar';
import { Sidebar, SidebarItem, SidebarSection } from '../../src/components/Sidebar/Sidebar';
import { SkipLink } from '../../src/components/SkipLink/SkipLink';
import { pages, sectionOf, sections, type NavSection } from './pages';
import { navigate, usePath } from './router';
import { ThemeControls } from './theme';
import { searchPages } from './search';
import { registerSiteIcons } from './icons';

registerSiteIcons();

// Every page, for the search: its section is its group, and its summary shows under the name and finds it by what it does.
const commands: Command[] = [
  ...sections.filter((s) => s.lead).map((s) => ({ id: s.path, label: s.label, group: 'Sections', onSelect: () => navigate(s.path) })),
  ...pages.map((p) => ({ id: p.path, label: p.name, group: p.section, description: p.summary || undefined, keywords: [p.group, ...p.also].filter(Boolean), onSelect: () => navigate(p.path) })),
];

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
  return <Sidebar ref={nav} aria-label={section.label} className="site-sidebar">
    {section.groups.map((g) => <SidebarSection key={g.title} title={g.title || undefined}>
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

export function Shell({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  const path = usePath();
  const section = sectionOf(path);
  // A section's own index page lists its pages itself; the list beside the content is for the pages inside it.
  const side = section && section.path !== path || section?.id === 'start' ? section : undefined;
  const [search, setSearch] = React.useState(false);
  const [query, setQuery] = useKeptQuery();
  const found = React.useMemo(() => searchPages(commands, query), [query]);
  const [browse, setBrowse] = React.useState(false);
  React.useEffect(() => { setBrowse(false); }, [path]);
  // The drawer's list is drawn when it first opens, not hidden in every page; it stays, so closing doesn't empty it.
  const [browsed, setBrowsed] = React.useState(false);
  if (browse && !browsed) setBrowsed(true);
  return <div className="site">
    <SkipLink />
    <Navbar sticky size="full" aria-label="Main"
      brand={<a href="/" className="site-brand" aria-label="Serupa, home"><svg className="site-brand__mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 2h2v2h-2zM5 2h2v2h-2zM17 2h2v2h-2zM20 2h2v2h-2zM2 5h2v2h-2zM5 5h2v2h-2zM8 5h2v2h-2zM14 5h2v2h-2zM17 5h2v2h-2zM20 5h2v2h-2zM5 8h2v2h-2zM8 8h2v2h-2zM14 8h2v2h-2zM17 8h2v2h-2zM11 11h2v2h-2zM5 14h2v2h-2zM8 14h2v2h-2zM14 14h2v2h-2zM17 14h2v2h-2zM2 17h2v2h-2zM5 17h2v2h-2zM8 17h2v2h-2zM14 17h2v2h-2zM17 17h2v2h-2zM20 17h2v2h-2zM2 20h2v2h-2zM5 20h2v2h-2zM17 20h2v2h-2zM20 20h2v2h-2z" /></svg>Serupa</a>}
      // Search and the theme switches are for the screen: a printed page leaves them out.
      actions={<div className="contents" data-print="hide">
        <Button className="site-search" variant="outline" size="sm" startIcon="search" onClick={() => setSearch(true)}>Search <Kbd keys={['mod', 'K']} size="sm" /></Button>
        <IconButton className="site-search-compact" icon="search" label="Search" variant="ghost" onClick={() => setSearch(true)} />
        <ThemeControls />
      </div>}>
      {sections.map((s) => <NavbarLink key={s.id} href={s.path} current={section?.id === s.id}>{s.label}</NavbarLink>)}
      {EXTRA.map(([to, label]) => <NavbarLink key={to} href={to} current={path === to}>{label}</NavbarLink>)}
    </Navbar>
    {/* The site matches the words itself (searchPages): in any order, and past a slip of the keys. */}
    <CommandPalette commands={found} filter={false} query={query} onQueryChange={setQuery} open={search} onOpenChange={setSearch} placeholder="Search the docs" emptyText="No page matches" />
    <div className="site-body" data-side={side ? '' : undefined} data-aside={aside ? '' : undefined}>
      {side && <Side section={side} path={path} />}
      <main id="main" className="site-main">
        {side && <div className="site-browse" data-print="hide">
          <Button variant="outline" size="sm" startIcon="menu" onClick={() => setBrowse(true)}>{side.label}</Button>
          <Drawer open={browse} onOpenChange={setBrowse} title={side.label} placement="start">
            {(browse || browsed) && <SectionNav section={side} path={path} />}
          </Drawer>
        </div>}
        {children}
      </main>
      {aside && <aside className="site-aside" aria-label="On this page" data-print="hide">{aside}</aside>}
    </div>
    <footer className="site-footer">
      <p>Serupa {__VERSION__}, designed and built by Diki.</p>
      <p className="flex flex-wrap gap-4">
        <Link href="/about" tone="neutral" underline="hover">The story</Link>
        <Link href="/changelog" tone="neutral" underline="hover">Changelog</Link>
        <Link href="/accessibility-statement" tone="neutral" underline="hover">Accessibility</Link>
        <Link href="/versioning-and-tools" tone="neutral" underline="hover">Versioning</Link>
      </p>
    </footer>
  </div>;
}
