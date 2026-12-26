import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PinInput } from './PinInput';
import { Field } from '../Field/Field';

const meta = {
  title: 'Components/Forms/PinInput',
  component: PinInput,
  args: { 'aria-label': 'Verification code', length: 6, size: 'md', type: 'numeric', mask: false, invalid: false, disabled: false, readOnly: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, type: { control: 'inline-radio', options: ['numeric', 'alphanumeric'] } },
} satisfies Meta<typeof PinInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Partly filled, at the large size. */
export const Filled: Story = { args: { defaultValue: '492', size: 'lg' } };

/** With a label, a hint and an error from Field. Say how many characters the code has and where it was sent. Let people extend any time limit on it. */
export const InAField: Story = {
  args: { 'aria-label': undefined },
  render: (args) => (
    <Field label="Verification code" hint="We sent a 6-digit code to your phone." error="That code has expired. Enter the new 6-digit code we sent to your phone.">
      <PinInput {...args} defaultValue="381904" />
    </Field>
  ),
};

/** The digits are hidden, for a PIN. */
export const Masked: Story = { args: { 'aria-label': 'PIN', length: 4, mask: true, defaultValue: '27' } };

/** Letters and digits, for an invite code. */
export const Alphanumeric: Story = { args: { 'aria-label': 'Invite code', type: 'alphanumeric', length: 5, defaultValue: 'K7Q', size: 'sm' } };

/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true, defaultValue: '1234' } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true, defaultValue: '1234' } };

/** Long words and many items, in a narrow space. */
export const Overflow: Story = {
  args: { length: 12, defaultValue: '492817' },
  render: (args) => <div style={{ width: 200 }}><PinInput {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: keep the code after an error, so people can fix one character. */
export const DoKeepCode: Story = {
  name: 'Do: keep the code on an error',
  render: (args) => <Field label="Verification code" error="That code doesn't match. Check the last digits."><PinInput {...args} aria-label={undefined} defaultValue="492817" /></Field>,
};
/** Don't: clear the boxes on an error, so people type all six again. */
export const DontClearCode: Story = { tags: ['!visual'],
  name: "Don't: clear the code on an error",
  render: (args) => <Field label="Verification code" error="That code doesn't match. Check the last digits."><PinInput {...args} aria-label={undefined} /></Field>,
};
