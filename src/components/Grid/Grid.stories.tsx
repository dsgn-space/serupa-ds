import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Grid } from './Grid';

const Box = ({ children, wrap }: { children?: React.ReactNode; wrap?: boolean }) => <div className={`rounded-md bg-bg-sunken p-3 text-sm text-fg${wrap ? ' wrap-anywhere' : ''}`}>{children}</div>;
const cells = (n: number) => Array.from({ length: n }, (_, i) => <Box key={i}>Cell {i + 1}</Box>);

const meta = {
  title: 'Components/Layout and type/Grid',
  component: Grid,
  args: { children: cells(6) },
  argTypes: {
    columns: { control: 'select', options: ['auto', 1, 2, 3, 4, 6, 12] },
    gap: { control: 'select', options: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24] },
    children: { control: false },
  },
} satisfies Meta<typeof Grid>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Three equal columns. */
export const ThreeColumns: Story = { args: { columns: 3, gap: 6 } };

// A number of columns per screen width: one on a phone, two from 640px, four from 1024px.
/** One column on a phone, two on a tablet and four on a desktop. */
export const PerScreenWidth: Story = { args: { columns: { base: 1, sm: 2, lg: 4 }, gap: { base: 2, md: 4 }, children: cells(8) } };

/** As many columns as fit, each at least 10rem wide. */
export const AutoFit: Story = { args: { minColumnWidth: '10rem', gap: 2, children: cells(9) } };

/** As many columns as fit, and never more than three. */
export const UpToThree: Story = { args: { columns: 3, minColumnWidth: '12rem', gap: 4 } };

/** The items stretch to fill the row when there are few. */
export const Fill: Story = { args: { fill: true, minColumnWidth: '12rem', gap: 4, children: cells(2) } };

/** A real list, so screen readers say how many items it has. */
export const AsList: Story = {
  render: () => <Grid as="ul" columns={2}>{['Invoices', 'Receipts', 'Contracts', 'Reports'].map((t) => <li key={t}><Box>{t}</Box></li>)}</Grid>,
};

/** Long words and many items, in a narrow space. */
export const Overflow: Story = {
  args: { columns: 3, gap: 2, children: [<Box key="a" wrap>Donaudampfschifffahrtsgesellschaftskapitänskajüte</Box>, <Box key="b">A cell with a long sentence that wraps</Box>, <Box key="c">Short</Box>] },
  render: (args) => <div className="w-60"><Grid {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: `columns="auto"` with a `minColumnWidth`, so a narrow screen gets fewer, wider columns. */
export const DoAutoColumns: Story = {
  name: 'Do: let the columns fit',
  args: { minColumnWidth: '8rem', gap: 2, children: cells(4) },
  decorators: [(Story) => <div className="max-w-xs"><Story /></div>],
};
/** Don't: a fixed four columns, which stay four on a phone and squeeze each cell. */
export const DontFixedColumns: Story = { tags: ['!visual'],
  name: "Don't: fix the column count",
  args: { columns: 4, gap: 2, children: cells(4) },
  decorators: [(Story) => <div className="max-w-xs"><Story /></div>],
};
