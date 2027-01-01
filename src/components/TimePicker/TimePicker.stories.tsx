import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TimePicker } from './TimePicker';
import { Field } from '../Field/Field';

const meta = {
  title: 'Components/Forms/TimePicker',
  component: TimePicker,
  args: { 'aria-label': 'Time', size: 'md', step: 30, invalid: false, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  decorators: [(Story) => <div className="w-56"><Story /></div>],
} satisfies Meta<typeof TimePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Times outside `min` and `max` can't be picked. */
export const WorkingHours: Story = {
  render: function Render() {
    const [t, setT] = React.useState<string | null>('09:00');
    return <Field label="Start time" hint="Between 8 AM and 6 PM"><TimePicker value={t} onValueChange={setT} min="08:00" max="18:00" step={15} /></Field>;
  },
};
/** A 24-hour clock, whatever the locale. */
export const TwentyFourHour: Story = { name: '24-hour', args: { hour12: false, defaultValue: '14:30' } };
/** Use the size of the controls beside it. The large one suits touch screens. */
export const Sizes: Story = {
  render: () => <div className="flex flex-col gap-3">
    {(['sm', 'md', 'lg'] as const).map((s) => <TimePicker key={s} size={s} aria-label={s} defaultValue="09:30" />)}
  </div>,
};
/** The red edge goes with an error message from Field. */
export const Invalid: Story = { args: { invalid: true } };
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true, defaultValue: '10:00' } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true, defaultValue: '10:00' } };

/** Text that's longer than there's room for. */
export const OverflowNarrow: Story = {
  name: 'Overflow',
  args: { defaultValue: '23:30' },
  decorators: [(Story) => <div style={{ width: 120 }}><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** A time people can leave empty. The × clears it and puts focus back in the field. Empty, disabled and read-only fields have none. */
export const Clearable: Story = { args: { clearable: true, defaultValue: '10:00' } };

/** Do: a label that says which time it is. */
export const DoSayWhichTime: Story = { name: 'Do: say which time it is', render: () => <Field label="Start time"><TimePicker /></Field> };
/** Don't: "Time", which doesn't say whether it's the start, the end or a reminder. */
export const DontJustTime: Story = { tags: ['!visual'], name: "Don't: label it just \u201cTime\u201d", render: () => <Field label="Time"><TimePicker /></Field> };
