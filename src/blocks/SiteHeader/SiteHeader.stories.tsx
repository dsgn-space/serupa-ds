import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../components/Button/Button';
import { Container } from '../../components/Container/Container';
import { Heading } from '../../components/Heading/Heading';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { useName } from '../../../.storybook/content';
import { ANA } from './siteHeaderPictures';
import { SiteHeader } from './SiteHeader';

/* Site header: the bar at the top of a shop or a public site, as a block an app copies. SiteHeader.mdx says what each
   part is for. The stories put it on a small page (a skip link, main and an h1) so the page rules hold. */
const meta = {
  title: 'Blocks/Site header',
  component: SiteHeader,
  parameters: { layout: 'fullscreen', docs: { story: { height: '12rem' } } },
  decorators: [(Story) => <div className="bg-bg text-fg"><SkipLink /><Story /><Container as="main" size="lg" id="main" className="py-8 outline-none"><Heading level={1}>Clothes</Heading></Container></div>],
} satisfies Meta<typeof SiteHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

const Shop = (args: React.ComponentProps<typeof SiteHeader>) => <SiteHeader {...args} person={{ name: useName('Ana Lima'), src: ANA }} />;
/** A shop: its pages, search, the account and a cart that says how many it holds. */
export const Default: Story = { args: { current: 'Clothes', cart: 2 }, render: (args) => <Shop {...args} /> };

/** A public site with a way in, in place of an account. */
export const PublicSite: Story = { args: {
  product: 'Acme Boards', person: null, search: false, current: 'Help',
  links: [{ label: 'Product', href: '#product' }, { label: 'Pricing', href: '#pricing' }, { label: 'Help', href: '#help' }],
  children: <Button href="#sign-in" variant="outline">Sign in</Button>,
} };

/** An empty cart, and nobody signed in. */
export const EmptyCart: Story = { args: { cart: 0 } };
