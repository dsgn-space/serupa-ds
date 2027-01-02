'use client';
import * as React from 'react';
import { CalendarMonth, CreditCard, Dashboard, Description, Extension, Folder, Group, Inbox, Settings, ViewKanban } from '../../material/icons';
import { AppShell } from '../../components/AppShell/AppShell';
import { Avatar } from '../../components/Avatar/Avatar';
import { Container, type ContainerSize } from '../../components/Container/Container';
import { Drawer } from '../../components/Drawer/Drawer';
import { IconButton } from '../../components/IconButton/IconButton';
import type { IconSource } from '../../components/Icon/Icon';
import { Sidebar, SidebarItem, SidebarSection } from '../../components/Sidebar/Sidebar';
import { Brand } from '../AppHeader/AppHeader';
import { ANA } from './workspacePictures';

/* Workspace: the frame around every screen of an app people are signed in to. The places they move between run down the
   side, each with an icon and a word, the product at the top and the person at the bottom; on a phone they fold into a
   bar with a menu. For an app to copy. What it carries (WCAG 2.2):
   - 2.4.1: a skip link first, past the navigation to main.
   - 3.2.3: the same places in the same order on every screen, on a phone too.
   - 1.3.1, 2.4.8: the places are one navigation landmark, in titled groups, and the page people are on is the current
     one (aria-current), shaded and not only colored.
   - 1.4.10: below 1024px the side folds into a bar at the top, so main has the whole width and nothing scrolls sideways.
   - 2.4.3: the phone's menu is a Drawer: focus goes into it, Escape closes it, and focus comes back to the button. */

export interface WorkspaceLink {
  /** The page's name, as its own h1 says it. */
  label: string;
  href: string;
  icon: IconSource;
  /** Something waiting there, such as a count Badge. */
  badge?: React.ReactNode;
}
export interface WorkspaceGroup {
  /** A small heading over the group. */
  title?: string | undefined;
  links: readonly WorkspaceLink[];
}
export interface WorkspacePerson {
  name: string;
  /** Under the name: a team, a role, an account number. */
  detail?: string | undefined;
  /** Their photo; without one, their initials. */
  src?: string | undefined;
}

export interface WorkspaceProps {
  /** The product's name. Default: "Acme". */
  product?: string | undefined;
  /** Its mark, as AppHeader's. */
  mark?: React.ReactNode;
  /** The places in the app, in groups. Default: a demo project tool's. */
  nav?: readonly WorkspaceGroup[] | undefined;
  /** The label of the page people are on, or of the one it sits under. */
  current?: string | undefined;
  /** Beside the product's name, on a phone too: a bell, a search button. */
  actions?: React.ReactNode;
  /** Who is signed in, at the bottom. null for nobody. Default: a demo person. */
  person?: WorkspacePerson | null | undefined;
  /** The widest the page's content gets, as Container's. Default: "xl". */
  size?: ContainerSize | undefined;
  /** "page" (default): the content has the page's padding and width, and the page scrolls. "panes": the content fills
      the space beside the sidebar edge to edge, as tall as the screen from lg up, for panes that scroll on their own:
      an inbox, a map beside its list. */
  layout?: 'page' | 'panes' | undefined;
  /** "plain" (default), as every pattern has it, or "muted" for a page that is only Cards. */
  background?: 'muted' | 'plain' | undefined;
  /** The page's content is on its way: main says it's busy. Default: false. */
  busy?: boolean | undefined;
  /** The page: its h1, and what's under it. */
  children?: React.ReactNode;
}

const PRODUCT = 'Acme';
const NAV: WorkspaceGroup[] = [
  { links: [
    { label: 'Dashboard', href: '#dashboard', icon: Dashboard },
    { label: 'Inbox', href: '#inbox', icon: Inbox },
    { label: 'Projects', href: '#projects', icon: Folder },
    { label: 'Boards', href: '#boards', icon: ViewKanban },
    { label: 'Calendar', href: '#calendar', icon: CalendarMonth },
    { label: 'Files', href: '#files', icon: Description },
  ] },
  { title: 'Workspace', links: [
    { label: 'Team', href: '#team', icon: Group },
    { label: 'Integrations', href: '#integrations', icon: Extension },
    { label: 'Billing', href: '#billing', icon: CreditCard },
    { label: 'Settings', href: '#settings', icon: Settings },
  ] },
];
const PERSON: WorkspacePerson = { name: 'Ana Lima', detail: 'Acme Design', src: ANA };

/** The frame of a signed-in app: its places down the side, or in a menu on a phone, and the page in main. */
export function Workspace({ product = PRODUCT, mark, nav = NAV, current, actions, person = PERSON, size = 'xl', layout = 'page', background = 'plain', busy = false, children }: WorkspaceProps) {
  const [open, setOpen] = React.useState(false);
  const places = nav.map((g, i) => (
    <SidebarSection key={g.title ?? i} title={g.title}>
      {g.links.map((l) => <SidebarItem key={l.label} href={l.href} icon={l.icon} label={l.label} badge={l.badge} current={l.label === current} onClick={() => setOpen(false)} />)}
    </SidebarSection>
  ));
  const who = person ? (
    <a href="#account" className="flex min-w-0 items-center gap-3 rounded-md p-2 text-sm text-fg no-underline">
      <Avatar size="sm" name={person.name} src={person.src} alt="" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{person.name}</span>
        {person.detail ? <span className="truncate text-fg-secondary">{person.detail}</span> : null}
      </span>
    </a>
  ) : undefined;
  const brand = <Brand product={product} mark={mark} />;
  return (
    <AppShell background={background} sidebarFrom="lg" padded={false}
      header={(<>
        <header className="flex items-center justify-between gap-3 border-b border-separator bg-bg-raised px-4 py-2 lg:hidden">
          <p className="m-0 flex min-w-0 text-base font-semibold">{brand}</p>
          <div className="flex items-center gap-1">
            {actions}
            <IconButton icon="menu" label="Menu" variant="ghost" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} />
          </div>
        </header>
        <Drawer open={open} onOpenChange={setOpen} placement="start" size="sm" title={product} footer={who}>
          <Sidebar aria-label={product} className="w-full border-0">{places}</Sidebar>
        </Drawer>
      </>)}
      sidebar={(
        <Sidebar aria-label={product} className="sticky top-0 h-dvh" footer={who}
          header={(
            <div className="flex items-center justify-between gap-2">
              <p className="m-0 flex min-w-0 px-2 py-1 text-base font-semibold">{brand}</p>
              {actions}
            </div>
          )}>{places}</Sidebar>
      )}>
      {layout === 'panes' ? <div className="flex min-w-0 flex-col lg:h-dvh" aria-busy={busy || undefined}>{children}</div>
        : <Container size={size} className="py-6 lg:py-8" aria-busy={busy || undefined}>{children}</Container>}
    </AppShell>
  );
}
