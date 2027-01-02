import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../components/Button/Button';
import { Container } from '../../components/Container/Container';
import { Heading } from '../../components/Heading/Heading';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { ActionBar } from './ActionBar';

/* Action bar: the one thing to do next at the foot of a page, as a block an app copies. ActionBar.mdx says what each
   part is for. The stories put it on a small page (a skip link, main and an h1) so the page rules hold. */
const meta = {
  title: 'Blocks/Action bar',
  component: ActionBar,
  parameters: { layout: 'fullscreen', docs: { story: { height: '18rem' } } },
  decorators: [(Story) => (
    <div className="flex min-h-64 flex-col bg-bg text-fg"><SkipLink />
      <main id="main" className="flex grow flex-col outline-none">
        <Container size="lg" className="grow py-8"><Heading level={1}>Choose your room</Heading></Container>
        <Story />
      </main>
    </div>
  )],
} satisfies Meta<typeof ActionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

const price = <><p className="m-0 text-lg font-semibold tabular-nums">Rp 2,250,000</p><p className="m-0 text-sm text-fg-secondary">Garden room, 3 nights</p></>;

/** What was chosen, and the way on. */
export const Default: Story = { args: { label: 'Your stay', children: price, action: <Button size="lg">Continue</Button> } };

/** Sticky: it stays at the foot of the window while the page scrolls. */
export const Sticky: Story = { args: { ...Default.args, action: <Button size="lg">Continue</Button>, sticky: true } };

/** What just happened, in words and a tint. */
export const Right: Story = { args: { tone: 'success', children: <><p className="m-0 text-lg font-semibold">Right</p><p className="m-0">A label stays once you type.</p></>, action: <Button size="lg">Next question</Button> } };

/** The same when it went wrong. */
export const NotQuite: Story = { args: { tone: 'danger', children: <><p className="m-0 text-lg font-semibold">Not quite</p><p className="m-0">The answer is a visible label.</p></>, action: <Button size="lg">Next question</Button> } };
