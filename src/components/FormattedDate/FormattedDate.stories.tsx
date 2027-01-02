import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormattedDate } from './FormattedDate';
import { SerupaProvider } from '../../internal/provider';

const meta = {
  title: 'Components/Content/FormattedDate',
  component: FormattedDate,
  args: { value: '2026-11-20' },
  argTypes: {
    dateStyle: { control: 'inline-radio', options: ['full', 'long', 'medium', 'short'] },
    timeStyle: { control: 'inline-radio', options: ['full', 'long', 'medium', 'short'] },
  },
} satisfies Meta<typeof FormattedDate>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

// The same day in each dateStyle.
/** Four lengths, each written the way the locale writes it. */
export const DateStyles: Story = {
  render: () => (
    <dl className="grid gap-x-4 gap-y-1 m-0" style={{ gridTemplateColumns: 'auto 1fr' }}>
      {(['full', 'long', 'medium', 'short'] as const).map((s) => <React.Fragment key={s}><dt>{s}</dt><dd className="m-0"><FormattedDate value="2026-11-20" dateStyle={s} /></dd></React.Fragment>)}
    </dl>
  ),
};

// A moment with its time, in a time zone given so the picture is the same everywhere.
/** A date and time in the time zone you name. Without one, it's the reader's own time zone, and UTC in server HTML. */
export const WithTime: Story = { args: { value: '2026-11-20T02:30:00Z', dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' } };

// An event's dates: the month and year are said once.
/** What two dates share is said once. */
export const Range: Story = {
  render: () => (
    <ul role="list" className="list-none p-0 m-0 grid gap-1">
      <li><FormattedDate value="2026-11-20" to="2026-11-22" /></li>
      <li><FormattedDate value="2026-11-28" to="2026-12-03" /></li>
      <li><FormattedDate value="2026-12-30" to="2027-01-02" dateStyle="long" /></li>
    </ul>
  ),
};

// Only the parts asked for: a month and year, a weekday and day.
/** Only the parts you ask for, in the locale's own order. */
export const Parts: Story = {
  render: () => (
    <p className="m-0">
      <FormattedDate value="2026-11-20" options={{ month: 'long', year: 'numeric' }} /> · <FormattedDate value="2026-11-20" options={{ weekday: 'short', month: 'short', day: 'numeric' }} />
    </p>
  ),
};

// Indonesian and Egyptian Arabic (its own digits and calendar names).
/** The same dates in Indonesian and Arabic. */
export const Locales: Story = {
  render: () => (
    <div className="grid gap-2">
      <SerupaProvider locale="id"><p className="m-0">Jatuh tempo <FormattedDate value="2026-11-20" dateStyle="long" /> · <FormattedDate value="2026-11-20" to="2026-11-22" /></p></SerupaProvider>
      <SerupaProvider locale="ar-EG"><p dir="rtl" className="m-0"><FormattedDate value="2026-11-20" dateStyle="full" /></p></SerupaProvider>
    </div>
  ),
};

// The stress story (G14): the longest style, a date and time, in a narrow column; it wraps like the sentence around it.
/** Long words and many items, in a narrow space. */
export const LongTextNarrow: Story = {
  name: 'Long text',
  args: { value: '2026-09-30T14:45:00Z', dateStyle: 'full', timeStyle: 'full', timeZone: 'America/Argentina/Buenos_Aires' },
  render: (args) => <p className="w-40 m-0">Starts <FormattedDate {...args} /></p>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: spell out the month where numeric dates can be misread across regions. */
export const DoUnambiguousMonth: Story = {
  name: 'Do: spell out the month',
  args: { value: '2026-11-12', dateStyle: 'long' },
  render: (args) => <p className="m-0">Invoice due <FormattedDate {...args} /></p>,
};
/** Don't: numeric short dates when day and month order differs by region. */
export const DontAmbiguousNumeric: Story = {
  tags: ['!visual'],
  name: "Don't: numeric short dates",
  args: { value: '2026-11-12', dateStyle: 'short' },
  render: (args) => <p className="m-0">Invoice due <FormattedDate {...args} /></p>,
};
