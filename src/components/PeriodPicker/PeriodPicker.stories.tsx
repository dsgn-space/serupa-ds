import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field } from '../Field/Field';
import { PeriodPicker } from './PeriodPicker';

// The stories' clock is 12 March 2025 (tools/test/lib.mjs), so March 2025, Q1 2025 and 2025 are the current periods.
const meta = {
  title: 'Components/Forms/PeriodPicker',
  component: PeriodPicker,
  args: { 'aria-label': 'Report month', unit: 'month', size: 'md' },
  argTypes: {
    unit: { control: 'inline-radio', options: ['month', 'quarter', 'year'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  decorators: [(Story, c) => <div data-room-for-overlay="" className="max-w-xs" style={{ minHeight: c.args.defaultOpen ? 320 : undefined }}><Story /></div>],   // room for the panel only where it opens by itself: a closed one opens over the page
} satisfies Meta<typeof PeriodPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Open on months, February 2025 chosen and March 2025 (this month) in the primary color. */
export const Months: Story = { args: { defaultValue: '2025-02', defaultOpen: true } };
/** Quarters instead of months. */
export const Quarters: Story = { args: { 'aria-label': 'Quarter', unit: 'quarter', defaultValue: '2025-Q1', defaultOpen: true } };
/** Years, twelve to a page: 2016 to 2027. */
export const Years: Story = { args: { 'aria-label': 'Fiscal year', unit: 'year', defaultValue: '2023', defaultOpen: true } };
/** Billing can't go further back than June 2024 or past this month: the periods outside are faded and struck through. */
export const MinAndMax: Story = { name: 'Min and max', args: { min: '2024-06', max: '2025-03', defaultValue: '2025-01', defaultOpen: true } };
/** A month people can leave empty. The × clears it and puts focus back in the field. Empty, disabled and read-only fields have none. */
export const Clearable: Story = { args: { clearable: true, defaultValue: '2025-03' } };

/** Do: keep it to the periods that have data, from the month the account opened to this one. */
export const DoBoundToData: Story = { name: 'Do: only periods with data', args: { 'aria-label': 'Statement month', min: '2024-06', max: '2025-03', defaultValue: '2025-03', defaultOpen: true } };
/** Don't: every month, including ones with no statement and ones still to come. */
export const DontOpenEnded: Story = { tags: ['!visual'], name: "Don't: every month", args: { 'aria-label': 'Statement month', defaultValue: '2025-03', defaultOpen: true } };
/** A month that's already set. */
export const Chosen: Story = { name: 'With a period chosen', args: { defaultValue: '2025-03' } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true, defaultValue: '2025-03' } };
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true, defaultValue: '2025-03' } };
/** Use the size of the controls beside it. The large one suits touch screens. */
export const Sizes: Story = {
  render: (args) => <div className="grid gap-2">{(['sm', 'md', 'lg'] as const).map((s) => <PeriodPicker key={s} {...args} size={s} aria-label={'Month, ' + s} defaultValue="2025-03" />)}</div>,
};
/** With a label, a hint and an error from Field. */
export const InAField: Story = {
  name: 'In a field',
  args: { 'aria-label': undefined },
  render: (args) => <Field label="Billing month" hint="The invoice covers the whole month." error="Choose a month." required><PeriodPicker {...args} /></Field>,
};
/** In Indonesian and German: month names and the quarter's short name follow the locale. */
export const Locales: Story = {
  render: (args) => (
    <div className="grid gap-2">
      <PeriodPicker {...args} aria-label="Bulan laporan" locale="id-ID" defaultValue="2025-08" />
      <PeriodPicker {...args} aria-label="Berichtsmonat" locale="de-DE" defaultValue="2025-12" />
      <PeriodPicker {...args} aria-label="Kuartal" unit="quarter" locale="id-ID" defaultValue="2025-Q3" />
    </div>
  ),
};
/** Arabic (Egypt) right to left: Eastern Arabic digits, and the arrows follow the reading direction. */
export const RightToLeft: Story = {
  name: 'Right to left',
  args: { 'aria-label': 'شهر التقرير', locale: 'ar-EG', defaultValue: '2025-02', defaultOpen: true },
  render: (args) => <div dir="rtl" lang="ar"><PeriodPicker {...args} /></div>,
};
// The stress story (G14): a long placeholder in a narrow column, and a long month name.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <div className="w-40 grid gap-2">
      <PeriodPicker {...args} placeholder="Choose the month the statement covers" />
      <PeriodPicker {...args} locale="pt-BR" defaultValue="2025-09" />
    </div>
  ),
};
