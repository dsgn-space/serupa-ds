import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack } from './Stack';
import { Button } from '../Button/Button';

const Box = ({ children, wrap }: { children?: React.ReactNode; wrap?: boolean }) => <div className={`rounded-md bg-bg-sunken p-3 text-sm text-fg${wrap ? ' wrap-anywhere' : ''}`}>{children}</div>;

const meta = {
  title: 'Components/Layout and type/Stack',
  component: Stack,
  args: { gap: 4, children: [<Box key="1">One</Box>, <Box key="2">Two</Box>, <Box key="3">Three</Box>] },
  argTypes: {
    direction: { control: 'inline-radio', options: ['column', 'row'] },
    gap: { control: 'select', options: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24] },
    align: { control: 'select', options: [undefined, 'stretch', 'start', 'center', 'end', 'baseline'] },
    justify: { control: 'select', options: ['start', 'center', 'end', 'between'] },
    children: { control: false },
  },
} satisfies Meta<typeof Stack>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Side by side, here with two buttons at the end. */
export const Row: Story = {
  render: () => (
    <Stack direction="row" gap={2} justify="end">
      <Button variant="secondary">Cancel</Button>
      <Button>Save</Button>
    </Stack>
  ),
};

// One value per screen width: the fields stack on a phone and sit side by side from 768px, with more space on a
// wide screen. Drawn by media queries, so the server's HTML is already laid out.
/** Stacked on a phone and side by side from 768px. */
export const PerScreenWidth: Story = {
  render: () => <Stack direction={{ base: 'column', md: 'row' }} gap={{ base: 2, lg: 6 }}><Box>One</Box><Box>Two</Box><Box>Three</Box></Stack>,
};

/** `gap` takes the steps of the spacing scale. */
export const Gaps: Story = {
  render: () => <Stack gap={6}>{([1, 2, 4, 8] as const).map((g) => <Stack key={g} direction="row" gap={g}><Box>gap={g}</Box><Box>B</Box><Box>C</Box></Stack>)}</Stack>,
};

/** Items move onto a new line when there's no room. */
export const Wrap: Story = {
  render: () => <div style={{ maxWidth: 260 }}><Stack direction="row" gap={2} wrap>{['Design', 'Research', 'Engineering', 'Marketing', 'Sales'].map((t) => <Box key={t}>{t}</Box>)}</Stack></div>,
};

/** A real list, so screen readers say how many items it has. */
export const AsList: Story = {
  render: () => <Stack as="ul" gap={2}>{['Invoices', 'Receipts', 'Contracts'].map((t) => <li key={t}><Box>{t}</Box></li>)}</Stack>,
};

/** How items of different heights line up. */
export const Align: Story = {
  render: () => <Stack gap={4}>{(['start', 'center', 'end', 'baseline', 'stretch'] as const).map((a) => (
    <Stack key={a} direction="row" gap={2} align={a} className="min-h-16 rounded-md border border-separator p-2">
      <Box>align="{a}"</Box><div className="rounded-md bg-bg-sunken p-3 text-2xl text-fg">Tall</div>
    </Stack>
  ))}</Stack>,
};

/** Long words and many items, in a narrow space. */
export const Overflow: Story = {
  args: { direction: 'row', wrap: true, gap: 2, children: [<Box key="1" wrap>Donaudampfschifffahrtsgesellschaftskapitänskajüte</Box>, <Box key="2">A box with a long label</Box>, <Box key="3">Three</Box>, <Box key="4">Four</Box>] },
  render: (args) => <div className="w-60"><Stack {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a larger gap between groups and a smaller one inside them, so the groups read as groups. */
export const DoNestedGaps: Story = {
  name: 'Do: space groups apart',
  render: () => (
    <Stack gap={6} className="w-full">
      <Stack gap={2}><Box>Name</Box><Box>Email</Box></Stack>
      <Stack gap={2}><Box>Street</Box><Box>City</Box></Stack>
    </Stack>
  ),
};
/** Don't: one gap for everything, so nothing shows which items belong together. */
export const DontOneGap: Story = { tags: ['!visual'],
  name: "Don't: use one gap everywhere",
  args: { gap: 4, className: 'w-full', children: [<Box key="n">Name</Box>, <Box key="e">Email</Box>, <Box key="s">Street</Box>, <Box key="c">City</Box>] },
};
