import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateRangePicker, type DateRange } from './DateRangePicker';
import { Field } from '../Field/Field';

const meta = {
  title: 'Components/Forms/DateRangePicker',
  component: DateRangePicker,
  args: { 'aria-label': 'Dates', size: 'md', months: 2, invalid: false, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, months: { control: 'inline-radio', options: [1, 2] } },
} satisfies Meta<typeof DateRangePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Both dates are set, and the calendar shows the days between them. */
export const WithValue: Story = { args: { defaultValue: { start: new Date(2025, 2, 10), end: new Date(2025, 2, 14) } } };
/** With a label and a hint. Days before today can't be picked. A day that can't be picked can still sit inside a range, so check for it yourself when it mustn't. */
export const InField: Story = {
  name: 'In a field',
  render: function Render() {
    const [stay, setStay] = React.useState<DateRange>({ start: null, end: null });
    return <Field label="Stay" hint="mm/dd/yyyy, from today on"><DateRangePicker value={stay} onValueChange={setStay} min={new Date()} /></Field>;
  },
};
/** One month instead of two, for a narrow place. */
export const OneMonth: Story = { args: { months: 1 } };
/** Use the size of the controls beside it. The large one suits touch screens. */
export const Sizes: Story = {
  render: () => <div className="flex flex-col items-start gap-3">
    {(['sm', 'md', 'lg'] as const).map((s) => <DateRangePicker key={s} size={s} aria-label={s} defaultValue={{ start: new Date(2025, 2, 10), end: new Date(2025, 2, 14) }} />)}
  </div>,
};
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true, defaultValue: { start: new Date(2025, 2, 10), end: new Date(2025, 2, 14) } } };
/** The red edge goes with an error message from Field. */
export const Invalid: Story = { args: { invalid: true, defaultValue: { start: new Date(2025, 2, 14), end: new Date(2025, 2, 10) } } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true, defaultValue: { start: new Date(2025, 2, 10), end: new Date(2025, 2, 14) } } };

/** Text that's longer than there's room for. */
export const OverflowNarrow: Story = {
  name: 'Overflow',
  args: { defaultValue: { start: new Date(2025, 11, 24), end: new Date(2026, 0, 6) } },
  render: (args) => <div style={{ width: 200 }}><DateRangePicker {...args} /></div>,
};
/** Common ranges, such as the last 7 days, beside the calendar. */
export const WithPresets: Story = { args: { presets: true, defaultValue: { start: new Date(2025, 2, 10), end: new Date(2025, 2, 14) } } };

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** A range people can leave empty. The × clears it and puts focus back in the field. Empty, disabled and read-only fields have none. */
export const Clearable: Story = { args: { clearable: true, defaultValue: { start: new Date(2025, 2, 10), end: new Date(2025, 2, 14) } } };

/** Do: one Field label for the range, the format in the hint, and each end named for the task. */
export const DoNameEnds: Story = { name: 'Do: label the range and its ends', render: () => <Field label="Stay" hint="mm/dd/yyyy"><DateRangePicker startLabel="Check-in" endLabel="Check-out" /></Field> };
/** Don't: a bare range with no label or format. */
export const DontBareRange: Story = { tags: ['!visual'], name: "Don't: leave the range unlabeled" };
