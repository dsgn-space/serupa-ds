import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SignaturePad, type SignatureValue } from './SignaturePad';
import { Field } from '../Field/Field';

const meta = {
  title: 'Components/Forms/SignaturePad',
  component: SignaturePad,
  args: { 'aria-label': 'Signature' },
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
} satisfies Meta<typeof SignaturePad>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** In a Field: its label names the group, and its hint and error describe it. With `required`, the form isn't sent without a signature. */
export const InField: Story = {
  name: 'In a field',
  render: () => (
    <Field label="Sign to accept the terms" hint="Draw or type your name." error="Draw or type your name to sign before you continue." required>
      <SignaturePad name="signature" />
    </Field>
  ),
};

/** Starting on Type: the typed full name is the signature. */
export const Typed: Story = { args: { defaultMethod: 'type' } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true, defaultValue: { method: 'type', name: 'Dewi Lestari', svg: '' } } };

/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true } };

function WithValueDemo() {
  const [value, setValue] = React.useState<SignatureValue | null>(null);
  return (
    <div className="grid gap-3">
      <SignaturePad aria-label="Courier signature" onValueChange={(v) => setValue(v)} />
      <p className="m-0">{value ? (value.method === 'type' ? 'Typed: ' + value.name : 'Drawn, ' + value.svg.length + ' characters of SVG') : 'Not signed yet'}</p>
    </div>
  );
}
/** `onValueChange` gives the method, the SVG and the typed name; `signatureToPng` makes a PNG of the SVG. */
export const WithValue: Story = { render: () => <WithValueDemo /> };

// The stress story (G14): a long name in the typing field, and a narrow column.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: { defaultMethod: 'type', 'aria-label': 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung signature' },
  decorators: [(Story) => <div style={{ maxWidth: 280 }}><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a Field label that says what signing means. */
export const DoSayWhatItMeans: Story = { name: 'Do: say what signing means', render: () => <Field label="Sign to accept the terms"><SignaturePad /></Field> };
/** Don't: a bare pad, so people don't know what they're agreeing to. */
export const DontBarePad: Story = { tags: ['!visual'], name: "Don't: show a bare pad" };
