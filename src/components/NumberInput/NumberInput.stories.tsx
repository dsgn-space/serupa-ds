import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NumberInput } from './NumberInput';
import { Field } from '../Field/Field';

const meta = {
  title: 'Components/Forms/NumberInput',
  component: NumberInput,
  args: { 'aria-label': 'Quantity', defaultValue: 1, min: 0, max: 99, step: 1, size: 'md', steppers: true, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  decorators: [(Story) => <div className="max-w-3xs"><Story /></div>],
} satisfies Meta<typeof NumberInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `sm` for a table cell or a dense form, `md` by default, `lg` for a touch-first form. */
export const Sizes: Story = {
  render: (args) => <div className="grid gap-4">
    {(['sm', 'md', 'lg'] as const).map((s) => <NumberInput key={s} {...args} aria-label={'Quantity, ' + s} size={s} />)}
  </div>,
};
/** Each step adds 0.25. */
export const Decimals: Story = { args: { 'aria-label': 'Price', defaultValue: 9.5, step: 0.25, max: undefined, startIcon: 'attach_money' } };
/** Money, written and typed the way each locale does it. */
export const Locales: Story = {
  render: () => <div className="grid gap-3">
    <Field label="Harga (id-ID, rupiah)"><NumberInput locale="id-ID" defaultValue={1500000} step={500} min={0} formatOptions={{ style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }} /></Field>
    <Field label="Gewicht (de-DE)" hint="9,5 or 9.5 both work"><NumberInput locale="de-DE" defaultValue={9.5} step={0.1} /></Field>
    <Field label="Rate (en-US, percent)"><NumberInput locale="en-US" defaultValue={0.15} min={0} max={1} formatOptions={{ style: 'percent' }} /></Field>
  </div>,
};
/** You keep the value in state, and can change it from outside. */
export const Controlled: Story = {
  render: function Render() {
    const [guests, setGuests] = React.useState<number | null>(2);
    return <Field label="Guests" hint={guests == null ? 'Enter a number' : `${guests} ${guests === 1 ? 'guest' : 'guests'}`}>
      <NumberInput value={guests} onValueChange={setGuests} min={1} max={8} />
    </Field>;
  },
};
/** The value is kept in cents, so no money is lost to rounding. */
export const Currency: Story = {
  render: function Render() {
    const [cents, setCents] = React.useState<number | null>(1999);
    return <div className="grid gap-3">
      <Field label="Price (en-US, US dollars)" hint={`Stored as ${cents ?? 'nothing'} cents`}><NumberInput locale="en-US" currency="USD" minorUnits value={cents} onValueChange={setCents} min={0} /></Field>
      <Field label="Preis (de-DE, euros)"><NumberInput locale="de-DE" currency="EUR" defaultValue={19.99} min={0} /></Field>
      <Field label="Harga (id-ID, rupiah)"><NumberInput locale="id-ID" currency="IDR" defaultValue={150000} step={1000} min={0} /></Field>
      <Field label="Price (ja-JP, yen)"><NumberInput locale="ja-JP" currency="JPY" defaultValue={1980} step={10} min={0} /></Field>
    </div>;
  },
};

/** The amount is the page's main figure: large over one line, for a transfer, a top-up or a donation. */
export const Display: Story = {
  render: () => <div className="max-w-sm grid gap-6">
    <Field label="You send" hint="$1,240.50 available"><NumberInput variant="display" currency="USD" defaultValue={100} min={0} /></Field>
    <Field label="You send" error="Enter an amount up to $1,240.50."><NumberInput variant="display" currency="USD" defaultValue={2000} min={0} /></Field>
  </div>,
};

/** Text that's longer than there's room for. */
export const LongValue: Story = {
  args: { defaultValue: 123456789012, max: undefined },
  decorators: [(Story) => <div style={{ width: 140 }}><Story /></div>],
};

// Invalid shows through its Field's error; disabled and read-only both turn the steppers off.
/** Invalid, disabled and read-only. */
export const States: Story = {
  render: () => <div className="max-w-xs grid gap-3">
    <Field label="Invalid" error="Order at most 99."><NumberInput defaultValue={120} min={0} max={99} /></Field>
    <Field label="Disabled"><NumberInput defaultValue={4} disabled /></Field>
    <Field label="Read-only"><NumberInput defaultValue={12} readOnly /></Field>
  </div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** For a quantity: − at the start, + at the end, and the number between them. */
export const SplitSteppers: Story = { name: 'Split steppers', args: { 'aria-label': 'Quantity', steppers: 'split', min: 1, max: 10, defaultValue: 2 } };
/** A limit people can leave empty. The × clears it and puts focus back in the field. Empty, disabled and read-only fields have none. */
export const Clearable: Story = { args: { 'aria-label': 'Guest limit', clearable: true, defaultValue: 40, max: undefined } };

/** Do: the unit in the label, and min, max and step set to the real limits. */
export const DoUnitInLabel: Story = {
  name: 'Do: put the unit in the label',
  render: () => <div className="max-w-60"><Field label="Weight (kg)"><NumberInput defaultValue={2.5} min={0} max={30} step={0.5} /></Field></div>,
};
/** Don't: a bare number, where people have to guess the unit. */
export const DontNoUnit: Story = { tags: ['!visual'],
  name: "Don't: leave the unit out",
  render: () => <div className="max-w-60"><Field label="Weight"><NumberInput defaultValue={2.5} /></Field></div>,
};
