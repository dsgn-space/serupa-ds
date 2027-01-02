import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '../Badge/Badge';
import { Toaster, toast } from '../Toast';
import { BottomNav, BottomNavLink } from './BottomNav';

const Page = () => (
  <main className="p-4">
    <h1 className="mx-0 mt-0 mb-2" style={{ fontSize: 'var(--text-xl)' }}>Inbox</h1>
    {Array.from({ length: 4 }, (_, i) => <p key={i} className="mx-0 mt-0 mb-3">Message {i + 1}: the page scrolls under the bar, and the spacer keeps its last line clear of it.</p>)}
  </main>
);

function WithToastDemo(args: React.ComponentProps<typeof BottomNav>) {
  React.useEffect(() => { toast({ title: 'Message archived', duration: 0 }); return () => toast.dismiss(); }, []);
  return <><Bar {...args} /><Toaster placement="bottom" /></>;
}

function Bar(args: React.ComponentProps<typeof BottomNav>) {
  return (
    <>
      <Page />
      <BottomNav {...args}>
        <BottomNavLink href="#home" icon="home">Home</BottomNavLink>
        <BottomNavLink href="#inbox" icon="inbox" current>Inbox</BottomNavLink>
        <BottomNavLink href="#search" icon="search">Search</BottomNavLink>
        <BottomNavLink href="#account" icon="person">Account</BottomNavLink>
      </BottomNav>
    </>
  );
}

const meta = {
  title: 'Components/Navigation/BottomNav',
  component: BottomNav,
  parameters: { layout: 'fullscreen', docs: { story: { height: '18rem' } } },
  // Stories show it at every width, so the screenshots (wider than a phone) have it; on a page it hides from 768px.
  args: { 'aria-label': 'Main', hideFrom: false },
  render: (args) => <Bar {...args} />,
} satisfies Meta<typeof BottomNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Four destinations, Inbox current. Set `current` on the link for the page that's showing. */
export const Default: Story = {};
/** A bottom Toaster sits above the bar, not under it. */
export const WithToast: Story = {
  render: (args) => <WithToastDemo {...args} />,
};
/** Unread counts on the icons: a number on Inbox, a lone dot on Account ("something new"). Each is read after the
 *  link's name. Past 99 the count shows "99+". */
export const WithBadges: Story = {
  render: (args) => (
    <>
      <Page />
      <BottomNav {...args}>
        <BottomNavLink href="#home" icon="home">Home</BottomNavLink>
        <BottomNavLink href="#inbox" icon="inbox" current badge={<Badge variant="solid" tone="danger" count={4} />}>Inbox</BottomNavLink>
        <BottomNavLink href="#activity" icon="notifications" badge={<Badge variant="solid" tone="danger" count={120} />}>Activity</BottomNavLink>
        <BottomNavLink href="#account" icon="person" badge={<Badge dot tone="danger" aria-label="New sign-in" />}>Account</BottomNavLink>
      </BottomNav>
    </>
  ),
};
// The stress story (G14): five links with long labels; each label cuts with an ellipsis in its own column.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <>
      <Page />
      <BottomNav {...args}>
        <BottomNavLink href="#a" icon="home" current>Donaudampfschifffahrtsgesellschaft</BottomNavLink>
        <BottomNavLink href="#b" icon="inbox">Notifications and messages</BottomNavLink>
        <BottomNavLink href="#c" icon="search">Search</BottomNavLink>
        <BottomNavLink href="#d" icon="calendar_today">Calendar</BottomNavLink>
        <BottomNavLink href="#e" icon="person">Account settings</BottomNavLink>
      </BottomNav>
    </>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: an icon and one or two short words for each destination. */
export const DoShortLabels: Story = {
  name: 'Do: one or two short words',
  render: (args) => <BottomNav {...args}>
    <BottomNavLink href="#home" icon="home" current>Home</BottomNavLink>
    <BottomNavLink href="#inbox" icon="inbox">Inbox</BottomNavLink>
    <BottomNavLink href="#search" icon="search">Search</BottomNavLink>
    <BottomNavLink href="#account" icon="person">Account</BottomNavLink>
  </BottomNav>,
};
/** Don't: long labels, which wrap and crowd the bar on a phone. */
export const DontLongLabels: Story = { tags: ['!visual'],
  name: "Don't: write long labels",
  render: (args) => <BottomNav {...args}>
    <BottomNavLink href="#home" icon="home" current>Your home feed</BottomNavLink>
    <BottomNavLink href="#inbox" icon="inbox">Messages and mentions</BottomNavLink>
    <BottomNavLink href="#search" icon="search">Search everything</BottomNavLink>
    <BottomNavLink href="#account" icon="person">Account settings</BottomNavLink>
  </BottomNav>,
};
