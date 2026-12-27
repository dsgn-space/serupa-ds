import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PasswordInput } from './PasswordInput';
import { Field } from '../Field/Field';

const meta = {
  title: 'Components/Forms/PasswordInput',
  component: PasswordInput,
  args: { 'aria-label': 'Password', placeholder: 'Your password' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (args) => <div className="max-w-xs"><PasswordInput {...args} /></div>,
} satisfies Meta<typeof PasswordInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Sizes: sm for a dense form, md by default, lg for a touch-first sign-in. */
export const Sizes: Story = {
  render: (args) => <div className="grid gap-4 max-w-xs">
    {(['sm', 'md', 'lg'] as const).map((s) => <PasswordInput key={s} {...args} aria-label={'Password, ' + s} size={s} />)}
  </div>,
};

/** With a label and what the password needs. */
export const InAField: Story = {
  render: () => <div className="max-w-xs"><Field label="New password" hint="At least 12 characters"><PasswordInput autoComplete="new-password" /></Field></div>,
};

/** The button shows and hides the password. */
export const Shown: Story = { args: { defaultValue: 'correct horse battery staple', defaultRevealed: true } };

// Disabled: the field and its show/hide button are both off. Read-only: the value can't change, but it can still be shown.
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { defaultValue: 'correct horse', disabled: true } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { defaultValue: 'correct horse', readOnly: true } };

/** The red edge goes with an error message from Field. */
export const Invalid: Story = {
  render: () => <div className="max-w-xs"><Field label="Password" error="That password is wrong."><PasswordInput defaultValue="hunter2" /></Field></div>,
};

// Caps Lock on: a key event with Caps Lock held shows the hint, as typing with it on does.
/** Warns when Caps Lock is on. */
export const CapsLockOn: Story = {
  args: { defaultValue: 'PASSWORD', 'aria-label': 'Password' },
  play: ({ canvasElement }) => {
    const input = canvasElement.querySelector('input')!;
    input.focus();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'A', bubbles: true, modifierCapsLock: true }));
  },
};

/** Text that's longer than there's room for. */
export const LongValue: Story = {
  args: { defaultValue: 'correct horse battery staple and a much longer passphrase', defaultRevealed: true },
  render: (args) => <div style={{ width: 200 }}><PasswordInput {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Don't: the rules only in an error, after people have tried. */
export const DontRulesOnlyInError: Story = { tags: ['!visual'],
  name: "Don't: rules only in an error",
  render: () => <div className="max-w-xs"><Field label="New password" error="Use at least 12 characters"><PasswordInput autoComplete="new-password" defaultValue="hunter2" /></Field></div>,
};
