import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DatePicker } from './DatePicker';
import { Field } from '../Field/Field';
import { Button } from '../Button/Button';
import { TimePicker } from '../TimePicker/TimePicker';
import { TimeZonePicker } from '../TimeZonePicker/TimeZonePicker';

const meta = {
  title: 'Components/Forms/DatePicker',
  component: DatePicker,
  args: { 'aria-label': 'Date', size: 'md', invalid: false, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  // One field's width, except for the story that sets out three side by side.
  decorators: [(Story, ctx) => (ctx.parameters.wide ? <Story /> : <div className="w-64"><Story /></div>)],
} satisfies Meta<typeof DatePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** A date that's already set, written the way the person's locale writes it. For a day, pass `new Date(2026, 9, 24)`: `new Date("2026-10-24")` is the day before, west of Greenwich. */
export const WithValue: Story = { args: { defaultValue: new Date(2025, 10, 22) } };
/** With a label and a hint. Days before today can't be picked. */
export const InField: Story = {
  name: 'In a field',
  render: function Render() {
    const [due, setDue] = React.useState<Date | null>(null);
    return <Field label="Due date" hint="mm/dd/yyyy, from today on"><DatePicker value={due} onValueChange={setDue} min={new Date()} /></Field>;
  },
};
// A date far back: type it, or open the calendar and click its heading for the months, then again for the years.
/** The calendar opens on years as well as months, so a far date takes a few presses. */
export const DateOfBirth: Story = {
  name: 'Date of birth',
  render: function Render() {
    const [born, setBorn] = React.useState<Date | null>(null);
    return <Field label="Date of birth" hint="mm/dd/yyyy. In the calendar, click the month for the months and years."><DatePicker value={born} onValueChange={setBorn} max={new Date()} /></Field>;
  },
};
/** Use the size of the controls beside it. The large one suits touch screens. */
export const Sizes: Story = {
  render: () => <div className="flex flex-col gap-3">
    {(['sm', 'md', 'lg'] as const).map((s) => <DatePicker key={s} size={s} aria-label={s} defaultValue={new Date(2025, 10, 22)} />)}
  </div>,
};
/** The field, the names and the first day of the week follow `locale`. */
export const German: Story = { args: { locale: 'de-DE', defaultValue: new Date(2025, 10, 22), buttonLabel: 'Datum wählen' } };
/** The red edge goes with an error message from Field. */
export const Invalid: Story = { args: { invalid: true } };
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true, defaultValue: new Date(2025, 10, 22) } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true, defaultValue: new Date(2025, 10, 22) } };

/** Text that's longer than there's room for. */
export const OverflowNarrow: Story = {
  name: 'Overflow',
  args: { defaultValue: '2026-12-31' },
  decorators: [(Story) => <div style={{ width: 140 }}><Story /></div>],
};

/** DatePicker, TimePicker and TimeZonePicker in one Field group, checked together, with one error. */
export const DateAndTime: Story = {
  name: 'Date and time',
  parameters: { wide: true },
  render: function Render() {
    const [day, setDay] = React.useState<string | null>(null);
    const [time, setTime] = React.useState<string | null>('09:00');
    const [zone, setZone] = React.useState<string | null>('Asia/Jakarta');
    const [error, setError] = React.useState<string | undefined>();
    const form = React.useRef<HTMLFormElement>(null);
    const [tries, setTries] = React.useState(0);
    const check = () => { setError(!day ? 'Choose a date.' : !time ? 'Choose a time.' : !zone ? 'Choose a time zone.' : undefined); setTries((n) => n + 1); };
    // After a failed check, focus moves to the part at fault, where the group's error is read with the legend.
    React.useEffect(() => { if (tries) form.current?.querySelector<HTMLElement>('input[aria-invalid="true"]')?.focus(); }, [tries]);
    return (
      <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); check(); }} className="grid gap-4 justify-items-start">
        <Field group label="Meeting starts" hint="In the time zone you choose" error={error}>
          <div className="flex flex-wrap gap-3">
            <div className="w-48"><Field label="Date"><DatePicker value={day} onValueChange={(_, { iso }) => setDay(iso)} invalid={!!error && !day} /></Field></div>
            <div className="w-32"><Field label="Time"><TimePicker value={time} onValueChange={setTime} step={900} invalid={!!error && !time} /></Field></div>
            <div className="w-60"><Field label="Time zone"><TimeZonePicker value={zone} onValueChange={setZone} invalid={!!error && !zone} /></Field></div>
          </div>
        </Field>
        <Button type="submit">Schedule</Button>
      </form>
    );
  },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** A date people can leave empty. The × clears it and puts focus back in the field. Empty, disabled and read-only fields have none. */
export const Clearable: Story = { args: { 'aria-label': 'End date', clearable: true, defaultValue: new Date(2025, 10, 22) } };

/** Do: a Field label, with the format in the hint for people who type. */
export const DoLabelAndFormat: Story = {
  name: 'Do: label it and give the format',
  render: () => <Field label="Due date" hint="mm/dd/yyyy"><DatePicker /></Field>,
};
/** Don't: no label or format; people can't tell what the date is for or how to type it. */
export const DontBareField: Story = { tags: ['!visual'], name: "Don't: leave it unlabeled", args: { 'aria-label': 'Date' } };
