import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from '../Select/Select';
import { FilterBar, type FilterField, type FilterValues } from './FilterBar';

const fields: FilterField[] = [
  { id: 'status', label: 'Status', type: 'select', multiple: true, options: [{ value: 'open', label: 'Open' }, { value: 'pending', label: 'Pending' }, { value: 'closed', label: 'Closed' }] },
  { id: 'owner', label: 'Owner', type: 'select', options: ['Ana', 'Budi', 'Citra', 'Dewi'] },
  { id: 'due', label: 'Due', type: 'date-range' },
  { id: 'archived', label: 'Archived', type: 'boolean' },
  { id: 'q', label: 'Title', type: 'text', placeholder: 'Words in the title' },
];

const meta = {
  title: 'Components/Forms/FilterBar',
  component: FilterBar,
  args: { fields, defaultValue: { status: ['open', 'pending'], due: { start: '2026-11-02', end: '2026-11-08' } }, resultsCount: 24 },
} satisfies Meta<typeof FilterBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** With no filters, only the button that adds one shows. */
export const Empty: Story = { name: 'No filters yet', args: { defaultValue: {}, resultsCount: 132 } };

/** Filters can hold choices, a person, dates, on or off, and text. */
export const Every: Story = {
  name: 'Every kind of filter',
  args: { defaultValue: { status: ['closed'], owner: 'Citra', due: { start: '2026-11-02', end: null }, archived: true, q: 'login' }, resultsCount: 1 },
};

/** A `count` on each option says what choosing it leaves, and a `range` filter's `histogram` shows where the results are. */
export const CountsAndRange: Story = {
  name: 'Counts and a price range',
  args: {
    fields: [
      { id: 'brand', label: 'Brand', type: 'select', multiple: true, options: [{ value: 'aldo', label: 'Aldo', count: 485 }, { value: 'birk', label: 'Birkenstock', count: 195 }, { value: 'clarks', label: 'Clarks', count: 82 }, { value: 'geox', label: 'Geox', count: 9 }] },
      { id: 'price', label: 'Price', type: 'range', min: 20, max: 840, step: 5, format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }, histogram: [0, 9, 4, 2, 12, 7, 17, 15, 31, 26, 22, 21, 26, 18, 24, 19, 20, 22, 19, 21, 26, 23, 25, 30, 31, 31, 29, 28, 22, 25, 30, 21, 19, 22, 16, 11, 17, 10, 10, 11, 10, 7, 9, 6, 6, 4, 5, 2] },
    ],
    defaultValue: { brand: ['aldo'], price: { min: 190, max: 560 } },
    resultsCount: 212,
  },
};

/** Room for your own controls at the end, such as a sort. */
export const WithActions: Story = {
  name: 'With a sort',
  args: { actions: <Select aria-label="Sort" size="sm" options={['Newest', 'Oldest', 'Due date']} style={{ width: 140 }} /> },
};

function Live() {
  const [value, setValue] = React.useState<FilterValues>({ status: ['open'] });
  const rows = 132 - Object.keys(value).length * 37;
  return <div className="flex flex-col gap-2"><FilterBar fields={fields} value={value} onValueChange={setValue} resultsCount={Math.max(0, rows)} /><code>{JSON.stringify(value)}</code></div>;
}
/** You keep the value in state, and can change it from outside. */
export const Controlled: Story = { render: () => <Live /> };

// The stress story (G14): long words, long labels, more chips than fit; the visual baselines show how it copes.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: {
    fields: [...fields, { id: 'long', label: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung', type: 'select', multiple: true, options: ['A label long enough to wrap twice in a narrow column', 'Another one'] }],
    defaultValue: { long: ['A label long enough to wrap twice in a narrow column', 'Another one'], status: ['open', 'pending', 'closed'], owner: 'Dewi', archived: true },
    resultsCount: 12345,
  },
  decorators: [(Story) => <div className="max-w-xs"><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: `resultsCount`, so people see what their filters did. */
export const DoShowCount: Story = { name: 'Do: show the results count' };
/** Don't: no count, so people can't tell whether a filter narrowed anything. */
export const DontHideCount: Story = { tags: ['!visual'], name: "Don't: leave out the count", args: { resultsCount: undefined } };
