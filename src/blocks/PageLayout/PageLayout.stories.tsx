import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Heading } from '../../components/Heading/Heading';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { PageHeader } from '../PageHeader/PageHeader';
import { PageLayout } from './PageLayout';

/* Page layout: a page on its own, as a block an app copies. PageLayout.mdx says what each part is for. */
const meta = {
  title: 'Blocks/Page layout',
  component: PageLayout,
  parameters: { layout: 'fullscreen', docs: { story: { height: '26rem' } } },
  args: {
    children: (<>
      <PageHeader title="Addresses" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card><Heading level={2} size="lg">Home</Heading></Card>
        <Card><Heading level={2} size="lg">Office</Heading></Card>
      </div>
    </>),
  },
} satisfies Meta<typeof PageLayout>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The bar, and the page's parts 32px apart. */
export const Default: Story = {};

/** One thing at the other end of the bar, and a narrower page. */
export const WithAction: Story = { args: { product: 'Acme Docs', size: 'prose', actions: <Button size="sm">Share</Button> } };

/** The page is on its way: main says it's busy. */
export const Loading: Story = { args: { busy: true, children: <><PageHeader title="Addresses" /><Card><Skeleton shape="text" lines={4} label="Loading addresses" /></Card></> } };

/** Two panes side by side, edge to edge under the bar, each scrolling on its own. */
export const Panes: Story = { args: { layout: 'panes', children: (
  <div className="grid min-h-0 grow grid-cols-1 md:grid-cols-3">
    <div className="border-e border-separator p-4"><Heading level={1} size="xl">Messages</Heading></div>
    <div className="p-4 md:col-span-2"><Heading level={2} size="lg">Dewi Lestari</Heading></div>
  </div>
) } };
