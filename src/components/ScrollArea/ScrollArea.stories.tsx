import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScrollArea } from './ScrollArea';

const lines = (n: number) => Array.from({ length: n }, (_, i) => <p key={i} className="mx-0 mt-0 mb-2">Activity {i + 1}: Dewi updated the delivery address for order {1040 + i}.</p>);
const tags = ['Design', 'Engineering', 'Finance', 'Legal', 'Marketing', 'Operations', 'People', 'Product', 'Research', 'Sales', 'Support'];

const meta = {
  title: 'Components/Layout and type/ScrollArea',
  component: ScrollArea,
  args: { 'aria-label': 'Recent activity', style: { maxHeight: 200, maxWidth: 360, padding: 'var(--spacing-3)', border: '1px solid var(--separator)', borderRadius: 'var(--rounded-lg)' }, children: lines(12) },
} satisfies Meta<typeof ScrollArea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Vertical, the default: a list longer than its box. While it scrolls it's a Tab stop and a named region. */
export const Vertical: Story = {};

/** With fade: the edge with more past it fades out, so it reads as more to see. */
export const Faded: Story = { args: { fade: true } };

/** Horizontal: a row of chips that runs past its box. */
export const Horizontal: Story = {
  args: {
    orientation: 'horizontal', fade: true, 'aria-label': 'Teams', style: { maxWidth: 320 },
    children: <div className="flex gap-2 w-max py-1">{tags.map((t) => <span key={t} className="py-1 px-3 border border-separator rounded-full">{t}</span>)}</div>,
  },
};

/** Both ways: a wide table-like grid in a box with a height. */
export const Both: Story = {
  args: {
    orientation: 'both', 'aria-label': 'Schedule', style: { maxHeight: 160, maxWidth: 320 },
    children: <div style={{ width: 560 }}>{lines(10)}</div>,
  },
};

/** Content that fits: no scrollbar, no Tab stop, no region. */
export const Fits: Story = { args: { children: lines(2) } };

// The stress story (G14): long words in a narrow box.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: { style: { maxHeight: 120, maxWidth: 200 }, children: <p className="m-0" style={{ overflowWrap: 'anywhere' }}>Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung and a sentence long enough to wrap many times in a narrow column, so the box scrolls down.</p> },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Don't: no size, so it never scrolls and pushes the page down instead. */
export const DontNoSize: Story = { tags: ['!visual'], name: "Don't: leave out the size", args: { style: { maxWidth: 360, padding: 'var(--spacing-3)', border: '1px solid var(--separator)', borderRadius: 'var(--rounded-lg)' } } };
