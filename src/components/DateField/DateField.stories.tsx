import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateField, type DateFieldChangeDetails } from './DateField';
import { Field } from '../Field/Field';
import { Button } from '../Button/Button';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';

const meta = {
  title: 'Components/Forms/DateField',
  component: DateField,
  args: { 'aria-label': 'Date of birth' },
} satisfies Meta<typeof DateField>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A date of birth, the date it's for: the Field's label names the three boxes, and its hint says their order. Type a
 *  day over 31 or a month over 12 and leave the boxes to see what it says. */
export const Playground: Story = {
  args: { 'aria-label': undefined, order: 'dmy', autoComplete: 'bday', max: '2026-11-14' },
  render: (args) => <Field label="Date of birth"><DateField {...args} /></Field>,
};

/** The month as a menu of its names (`monthInput="select"`), for people who know it by name; the value is the same. */
export const MonthNames: Story = {
  name: 'Month by name',
  render: () => <Field label="Date of birth"><DateField monthInput="select" autoComplete="bday" order="dmy" /></Field>,
};


/** In a Field: its label names the three boxes as a group, and its hint takes the place of the DateField's own. */
export const InField: Story = {
  name: 'In a field',
  render: () => (
    <Field label="Date of birth" hint="As it's written on your birth certificate">
      <DateField name="dob" autoComplete="bday" order="dmy" />
    </Field>
  ),
};

/** With an error: only the box the problem is in is marked, as GOV.UK does. */
export const Invalid: Story = {
  render: () => (
    <Field label="Passport expiry date" error="The expiry date must include a year, for example 27 11 2031">
      <DateField name="expiry" defaultValue="" order="dmy" />
    </Field>
  ),
};

const MESSAGES: Record<string, string> = {
  'missing-day': 'Date of birth must include a day',
  'missing-month': 'Date of birth must include a month',
  'missing-year': 'Year must include 4 numbers',
  'not-a-date': 'Date of birth must be a real date',
  'after-max': 'Date of birth must be in the past',
  'before-min': 'Date of birth must be after 1900',
  empty: 'Enter your date of birth',
};
function CheckedDemo() {
  const [value, setValue] = React.useState('');
  const [details, setDetails] = React.useState<DateFieldChangeDetails | null>(null);
  const [shown, setShown] = React.useState(false);
  const error = shown && details && details.problem ? MESSAGES[details.problem] : undefined;
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setShown(true); }} className="grid gap-3 justify-items-start">
      <Field label="Date of birth" error={error}>
        <DateField name="dob" autoComplete="bday" order="dmy" min="1900-01-01" max="2026-11-09" value={value} onValueChange={(v, d) => { setValue(v); setDetails(d); }} />
      </Field>
      <Button type="submit">Continue</Button>
      <p className="m-0">Value: {value || '(none yet)'}</p>
    </form>
  );
}
/**
 * Controlled, with the error worded from `onValueChange`'s problem once the form is sent, and only the wrong boxes
 * marked.
 */
export const Checked: Story = { render: () => <CheckedDemo /> };

/** The locale sets the order: month, day, year in en-US. */
export const UnitedStates: Story = {
  name: 'United States',
  render: () => (
    <SerupaProvider locale="en-US">
      <Field label="Date of birth"><DateField defaultValue="2007-03-27" /></Field>
    </SerupaProvider>
  ),
};

/** In Indonesian: Tanggal, Bulan, Tahun. */
export const Indonesian: Story = {
  render: () => (
    <SerupaProvider locale="id-ID" labels={idLabels}>
      <Field label="Tanggal lahir"><DateField name="lahir" autoComplete="bday" defaultValue="1945-08-17" /></Field>
    </SerupaProvider>
  ),
};

/** Use the size of the controls beside it. The large one suits touch screens. */
export const Sizes: Story = {
  render: () => (
    <div className="grid gap-4">
      <DateField aria-label="Small" size="sm" defaultValue="2031-11-12" />
      <DateField aria-label="Medium" size="md" defaultValue="2031-11-12" />
      <DateField aria-label="Large" size="lg" defaultValue="2031-11-12" />
    </div>
  ),
};

/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true, defaultValue: '1990-05-01' } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true, defaultValue: '1990-05-01' } };

// The stress story (G14): a long label and hint, and a column too narrow for the three boxes in a row.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: () => (
    <div style={{ maxWidth: 200 }}>
      <Field label="Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung start date" hint="The date on the letter from the insurance office, which is usually at the top right">
        <DateField defaultValue="2024-01-31" />
      </Field>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** A date people can leave empty. The × clears it and puts focus back in the field. Empty, disabled and read-only fields have none. */
export const Clearable: Story = { args: { clearable: true, defaultValue: '2030-05-01' } };

/** Do: the hint says where to find the date. */
export const DoWhereHint: Story = { name: 'Do: say where to find the date', render: () => <Field label="Passport expiry date" hint="On the photo page, under your nationality"><DateField order="dmy" /></Field> };
/** Don't: a hint that says the label again, in the place of the order and example. */
export const DontRepeatLabel: Story = { tags: ['!visual'], name: "Don't: say the label again", render: () => <Field label="Date of birth" hint="Enter your date of birth"><DateField order="dmy" /></Field> };
