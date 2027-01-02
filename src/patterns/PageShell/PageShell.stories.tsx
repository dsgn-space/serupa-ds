import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Navbar, NavbarLink, NavbarMenu, NavbarMenuLink } from '../../components/Navbar/Navbar';
import { Sidebar, SidebarItem, SidebarSection } from '../../components/Sidebar/Sidebar';
import { BottomNav, BottomNavLink } from '../../components/BottomNav/BottomNav';
import { Button } from '../../components/Button/Button';
import { CommandPalette, type Command } from '../../components/CommandPalette/CommandPalette';
import { Avatar } from '../../components/Avatar/Avatar';
import { Heading } from '../../components/Heading/Heading';
import { AppShell } from '../../components/AppShell/AppShell';
import { Card } from '../../components/Card/Card';
import { Stack } from '../../components/Stack/Stack';
import { Text } from '../../components/Text/Text';
import { Badge } from '../../components/Badge/Badge';
import { AvatarGroup } from '../../components/AvatarGroup/AvatarGroup';
import { Grid } from '../../components/Grid/Grid';
import { IconTile } from '../../components/IconTile/IconTile';
import { Link } from '../../components/Link/Link';
import { Progress } from '../../components/Progress/Progress';
import { Brand } from '../../blocks/AppHeader/AppHeader';
import { useName, useNameMap } from '../../../.storybook/content';
import { ADA, ANA, BUDI, CHEN, DEWI } from './pageShellPictures';

/* Patterns are whole screens built from the components, for apps to copy (FEC1). Unlike a component's stories they
   are pages, so tools/test/storybook.mjs also runs the page rules on them: one main landmark, everything inside a
   landmark, two landmarks of a kind told apart by their names, an h1 and no skipped heading level, no id twice.
   It also checks that the first Tab stop is a skip link, and that following it puts focus in main, below the sticky
   Navbar. */
const meta = {
  title: 'Patterns/Page shell',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** What Search finds: the workspace's pages, then its projects. */
const commands: Command[] = [
  { id: 'home', label: 'Home', group: 'Pages', icon: 'home', href: '#home' },
  { id: 'projects', label: 'Projects', group: 'Pages', icon: 'folder', href: '#workspace-projects' },
  { id: 'team', label: 'Team', group: 'Pages', icon: 'group', href: '#team' },
  { id: 'redesign', label: 'Website redesign', group: 'Projects', href: '#projects/website-redesign' },
  { id: 'billing', label: 'Billing migration', group: 'Projects', href: '#projects/billing-migration' },
];

const PROJECTS = [
  { name: 'Website redesign', icon: 'web', about: 'New home page, help center and pricing.', done: 70, state: 'On track', tone: 'success', due: 'Due 14 March', team: ['Ana Lima', 'Chen Wei', 'Dewi Lestari'] },
  { name: 'Mobile app', icon: 'phone_iphone', about: 'Sign in with a passkey, and work offline.', done: 45, state: 'At risk', tone: 'warning', due: 'Due 2 April', team: ['Budi Santoso', 'Chen Wei'] },
  { name: 'Billing migration', icon: 'credit_card', about: 'Every customer on the new invoices.', done: 80, state: 'On track', tone: 'success', due: 'Due 21 March', team: ['Dewi Lestari', 'Ana Lima'] },
  { name: 'Design tokens v2', icon: 'palette', about: 'One set of names across web, iOS and Android.', done: 25, state: 'On track', tone: 'success', due: 'Due 30 May', team: ['Ana Lima', 'Budi Santoso'] },
  { name: 'Onboarding emails', icon: 'mail', about: 'Five short emails in the first two weeks.', done: 10, state: 'Just started', tone: 'neutral', due: 'Due 18 April', team: ['Dewi Lestari'] },
  { name: 'Status page', icon: 'monitor_heart', about: 'What’s up, what’s down, and since when.', done: 95, state: 'In review', tone: 'info', due: 'Due 8 March', team: ['Chen Wei', 'Budi Santoso'] },
] as const;
const PEOPLE = ['Ana Lima', 'Budi Santoso', 'Chen Wei', 'Dewi Lestari'];
const PHOTOS: Record<string, string> = { 'Ana Lima': ANA, 'Budi Santoso': BUDI, 'Chen Wei': CHEN, 'Dewi Lestari': DEWI };

/* The page shell: a skip link first, a sticky Navbar (the banner), a Sidebar beside main, and a footer. The Navbar
   and the Sidebar are both navigation landmarks, so the Sidebar gets its own name ("Workspace"), told apart from the
   Navbar's "Main navigation". main takes the SkipLink's focus, and the Navbar's scroll-padding keeps
   it below the bar. The signed-in person follows Storybook's Content menu (.storybook/content.ts). */
const Me = () => <Avatar name={useName('Ada Lovelace')} src={ADA} size="sm" />;
/* Whether the window is at least this wide now, following it as it resizes. */
function useWide(query: string) {
  const subscribe = React.useCallback((done: () => void) => { const m = window.matchMedia(query); m.addEventListener('change', done); return () => m.removeEventListener('change', done); }, [query]);
  return React.useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => true);
}

function Shell({ collapsed = false, adaptive = false }: { collapsed?: boolean; adaptive?: boolean }) {
  // Adaptive: the full Sidebar from 1024px, its icon rail from 768px, and a BottomNav below that.
  const wide = useWide('(min-width: 1024px)');
  const rail = adaptive ? !wide : collapsed;
  const names = useNameMap(PEOPLE);
  // Search: ⌘K or Ctrl+K anywhere, or the Search button, opens a CommandPalette of the workspace's pages and projects.
  const [searching, setSearching] = React.useState(false);
  // AppShell lays it out: the skip link, the sticky Navbar, the Sidebar beside main and the footer (sticking below the
  // bar, gone on a phone, where the Navbar's menu has the same links under "Workspace"), main and the footer.
  return (
    <AppShell
      background="muted"
      sidebarFrom={adaptive ? 'md' : 'sm'}
      header={<Navbar sticky
        brand={<a href="#home" className="text-base font-semibold text-fg no-underline"><Brand /></a>}
        actions={<><Button variant="ghost" size="sm" startIcon="search" aria-keyshortcuts="Control+K Meta+K" onClick={() => setSearching(true)}>Search</Button>
          <Button variant="ghost" size="sm">Docs</Button><Me /></>}>
        <NavbarLink href="#dashboard" current>Dashboard</NavbarLink>
        <NavbarLink href="#projects">Projects</NavbarLink>
        <NavbarLink href="#reports">Reports</NavbarLink>
        {/* The Sidebar's links, for a phone, where the Sidebar is gone (the adaptive shell has a BottomNav instead). */}
        {adaptive ? null : <NavbarMenu label="Workspace" className="sm:hidden">
          <NavbarMenuLink href="#home" current>Home</NavbarMenuLink>
          <NavbarMenuLink href="#workspace-projects">Projects</NavbarMenuLink>
          <NavbarMenuLink href="#team">Team</NavbarMenuLink>
        </NavbarMenu>}
      </Navbar>}
      sidebar={<Sidebar aria-label="Workspace" collapsed={rail}>
        <SidebarSection>
          <SidebarItem href="#home" icon="home" label="Home" current />
          <SidebarItem href="#workspace-projects" icon="folder" label="Projects" />
          <SidebarItem href="#team" icon="group" label="Team" />
        </SidebarSection>
      </Sidebar>}
      footer="© 2026 Acme"
      bottomNav={adaptive ? (
        <BottomNav aria-label="Workspace" hideFrom="md">
          <BottomNavLink href="#home" icon="home" current>Home</BottomNavLink>
          <BottomNavLink href="#workspace-projects" icon="folder">Projects</BottomNavLink>
          <BottomNavLink href="#team" icon="group">Team</BottomNavLink>
        </BottomNav>
      ) : null}>
      <Stack gap={6}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Stack gap={1}>
            <Heading level={1}>Projects</Heading>
            <Text tone="muted">Six active projects in the Acme workspace.</Text>
          </Stack>
          <Button startIcon="add">New project</Button>
        </div>
        <Stack as="section" gap={3} aria-labelledby="recent">
          <Heading level={2} size="lg" id="recent">Changed this week</Heading>
          <Grid as="ul" columns={{ base: 1, md: 2, lg: 3 }} gap={4}>
            {PROJECTS.map((p) => (
              <Card as="li" key={p.name} className="flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <IconTile icon={p.icon} tone="primary" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Heading level={3} size="base"><Link tone="neutral" underline="hover" href={`#projects/${p.name.toLowerCase().replaceAll(' ', '-')}`}>{p.name}</Link></Heading>
                    <Text tone="muted" size="sm">{p.about}</Text>
                  </div>
                </div>
                <Progress size="sm" value={p.done} showValue label="Done so far" />
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                  <span className="flex flex-wrap items-center gap-2"><Badge tone={p.tone}>{p.state}</Badge><Text as="span" tone="muted" size="sm">{p.due}</Text></span>
                  <AvatarGroup size="sm" aria-label="Team">{p.team.map((n) => <Avatar key={n} name={names(n)} src={PHOTOS[n]} />)}</AvatarGroup>
                </div>
              </Card>
            ))}
          </Grid>
        </Stack>
      </Stack>
      <CommandPalette open={searching} onOpenChange={setSearching} commands={commands} placeholder="Search pages and projects" />
    </AppShell>
  );
}

export const Default: Story = { render: () => <Shell /> };

/** The Sidebar collapsed to an icon rail, for more room in main: each item keeps its name, read out and shown as a
    tooltip, so the rail is as usable as the full Sidebar. */
export const CollapsedSidebar: Story = { render: () => <Shell collapsed /> };

/** The navigation follows the window: a BottomNav on a phone (below 768px), the Sidebar's icon rail on a tablet or a
    narrow window (768 to 1023px), and the full Sidebar from 1024px. The same three places at every width, in the same
    order. Resize the window to see it switch. */
export const AdaptiveNavigation: Story = { tags: ['!visual'], render: () => <Shell adaptive /> };
