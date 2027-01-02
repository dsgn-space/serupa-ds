import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from '../../components/Avatar/Avatar';
import { Heading } from '../../components/Heading/Heading';
import { Link } from '../../components/Link/Link';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { useName } from '../../../.storybook/content';
import { AppHeader } from './AppHeader';

/* App header: the product's mark and name at the top of a page, as a block an app copies. AppHeader.mdx says what
   each part is for. The stories put it on a small page (a skip link, main and an h1) so the page rules hold. */
const meta = {
  title: 'Blocks/App header',
  component: AppHeader,
  parameters: { layout: 'fullscreen', docs: { story: { height: '10rem' } } },
  decorators: [(Story) => <div className="bg-bg text-fg"><SkipLink /><Story /><main id="main" className="px-4 py-6 outline-none"><Heading level={1}>Projects</Heading></main></div>],
} satisfies Meta<typeof AppHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The product's mark and name. */
export const Default: Story = {};

/** A link back to the page this one came from, at the other end. */
export const WithLink: Story = { args: { product: 'Acme People', children: <Link underline="hover" href="#team">Your team</Link> } };

const Me = () => <Avatar size="sm" name={useName('Ana Lima')} />;
/** The person signed in, at the other end. */
export const WithAvatar: Story = { args: { children: <Me /> } };

/** No mark: the name alone. */
export const NameOnly: Story = { args: { mark: null } };
