import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Navbar, NavbarLink, NavbarMenu, NavbarMenuGroup, NavbarMenuLink } from './Navbar';
import { Button } from '../Button/Button';
import { Avatar } from '../Avatar/Avatar';
import { TruncatedText } from '../TruncatedText/TruncatedText';
import { useName } from '../../../.storybook/content';

const links = [
  <NavbarLink key="d" href="#" current>Dashboard</NavbarLink>,
  <NavbarLink key="p" href="#">Projects</NavbarLink>,
  <NavbarLink key="t" href="#">Team</NavbarLink>,
  <NavbarLink key="r" href="#">Reports</NavbarLink>,
];

// The signed-in person follows Storybook's Content menu (.storybook/content.ts).
const Me = () => <Avatar name={useName('Ada Lovelace')} size="sm" />;

const meta = {
  title: 'Components/Navigation/Navbar',
  component: Navbar,
  subcomponents: { NavbarLink, NavbarMenu, NavbarMenuGroup, NavbarMenuLink },
  parameters: { layout: 'fullscreen', docs: { story: { height: '8rem' } } },   // a strip of a page, not a screen of blank
  args: {
    brand: <a href="#" className="text-base font-semibold text-fg no-underline">Acme</a>,
    actions: <><Button variant="ghost" size="sm">Docs</Button><Me /></>,
    children: links,
  },
  argTypes: { size: { control: 'select', options: ['md', 'lg', 'xl', '2xl', 'full'] }, brand: { control: false }, actions: { control: false }, children: { control: false } },
} satisfies Meta<typeof Navbar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** On a phone, the links fold into a menu. */
export const SmallScreen: Story = { parameters: { docs: { story: { height: '20rem' } }, viewport: { defaultViewport: 'mobile1' } }, render: (args) => <div style={{ maxWidth: 375, minHeight: 280 }}><Navbar {...args} /></div> };

/** Sign in and Sign up in place of the account. Register your router's link once with `configure({ link })`, so links don't reload the page. */
export const SignedOut: Story = { args: { actions: <><Button variant="ghost" size="sm">Sign in</Button><Button size="sm">Sign up</Button></> } };

/** Long words and many items, in a narrow space. */
export const Overflow: Story = {
  parameters: { docs: { story: { height: '20rem' } } },
  args: {
    // A long name in the brand link: TruncatedText cuts it and shows it whole on hover and on the link's focus.
    brand: <a href="#" className="text-base font-semibold text-fg no-underline"><TruncatedText>Acme Corporation International</TruncatedText></a>,
    children: [...links, <NavbarLink key="s" href="#">Settings and billing</NavbarLink>, <NavbarLink key="w" href="#">Donaudampfschifffahrtsgesellschaftskapitänskajüte</NavbarLink>],
  },
  render: (args) => <div style={{ maxWidth: 360 }}><Navbar {...args} /></div>,
};

/** Every size, side by side. */
export const Sizes: Story = {
  parameters: { docs: { story: { height: '30rem' } } },
  render: (args) => <div className="flex flex-col gap-4">
    {(['prose', 'md', 'lg', 'xl', '2xl', 'full'] as const).map((size) => <Navbar key={size} {...args} size={size} aria-label={`Main, ${size}`} brand={<a href="#" className="text-base font-semibold text-fg no-underline">size="{size}"</a>} />)}
  </div>,
};

// Dropdown panels (a mega menu): a nav item opens grouped links, each with a line saying what's there.
const menus = [
  <NavbarLink key="d" href="#m1" current>Dashboard</NavbarLink>,
  <NavbarMenu key="p" label="Products">
    <NavbarMenuGroup title="Analytics">
      <NavbarMenuLink href="#m2" description="Charts and reports for your team">Dashboards</NavbarMenuLink>
      <NavbarMenuLink href="#m3" description="Get told when a number moves">Alerts</NavbarMenuLink>
    </NavbarMenuGroup>
    <NavbarMenuGroup title="Payments">
      <NavbarMenuLink href="#m4" description="Invoices, plans and receipts">Billing</NavbarMenuLink>
      <NavbarMenuLink href="#m5" description="Card, bank transfer and QRIS">Checkout</NavbarMenuLink>
    </NavbarMenuGroup>
  </NavbarMenu>,
  <NavbarMenu key="r" label="Resources">
    <NavbarMenuLink href="#m6">Docs</NavbarMenuLink>
    <NavbarMenuLink href="#m7">Blog</NavbarMenuLink>
  </NavbarMenu>,
  <NavbarLink key="t" href="#m8">Team</NavbarLink>,
];
/** A link can open a menu of pages. */
export const Menus: Story = { parameters: { docs: { story: { height: '22rem' } } }, args: { children: menus }, render: (args) => <div className="min-h-80"><Navbar {...args} /></div> };
/** On a phone, those pages show under their heading. */
export const MenusSmallScreen: Story = { parameters: { docs: { story: { height: '20rem' } } }, name: 'Menus, small screen', args: { children: menus }, render: (args) => <div style={{ maxWidth: 375, minHeight: 280 }}><Navbar {...args} /></div> };

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: links to the main pages only, a word or two each. */
export const DoFewLinks: Story = {
  name: 'Do: keep to the main pages',
  args: { actions: undefined, children: ['Projects', 'Team', 'Reports'].map((l, i) => <NavbarLink key={l} href={`#${l.toLowerCase()}`} current={i === 0}>{l}</NavbarLink>) },   // few enough to stay in the bar in half a docs page
};
/** Don't: every page in the bar, which folds most of them away and buries the main ones. */
export const DontEveryPage: Story = { tags: ['!visual'],
  name: "Don't: put every page in the bar",
  args: { children: ['Dashboard', 'Projects', 'Team', 'Reports', 'Billing', 'Integrations', 'Audit log', 'Settings', 'Help center'].map((l, i) => <NavbarLink key={l} href={`#${l.toLowerCase().replace(/ /g, '-')}`} current={i === 0}>{l}</NavbarLink>) },
};
