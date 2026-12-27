import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field } from './Field';
import { Input } from '../Input/Input';
import { Textarea } from '../Textarea/Textarea';
import { Select } from '../Select/Select';
import { Checkbox } from '../Checkbox/Checkbox';
import { Radio, RadioGroup } from '../Radio/Radio';

const meta = {
  title: 'Components/Forms/Field',
  component: Field,
  args: { label: 'Email', hint: "We'll send the receipt here.", required: true },
  render: (args) => <Field {...args}><Input type="email" placeholder="you@example.com" /></Field>,
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
} satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
// The error takes the hint's place, and says again what the hint asked for.
/** The error takes the hint's place and is read out with the field. */
export const WithError: Story = { name: 'With an error', args: { hint: 'Like name@example.com', error: 'Enter an email address like name@example.com' } };
/** A warning doesn't stop people from going on. */
export const WithWarning: Story = { name: 'With a warning', args: { label: 'Project name', hint: undefined, required: false, warning: 'A project with this name was archived last year' }, render: (args) => <Field {...args}><Input defaultValue="Atlas" /></Field> };
/** Shows while your server checks the value. */
export const Checking: Story = { args: { label: 'Username', hint: 'Letters, numbers and dashes', required: false, checking: 'Checking the name…' }, render: (args) => <Field {...args}><Input defaultValue="ada-l" /></Field> };
/** Mark the few optional fields when most are required. Say once before the form what the * means. */
export const Optional: Story = { args: { label: 'Company', hint: undefined, required: false, optional: true }, render: (args) => <Field {...args}><Input autoComplete="organization" /></Field> };
/** It can't be used now. */
export const Disabled: Story = { args: { disabled: true } };

/** Field works with every form control, not only Input. */
export const OtherControls: Story = {
  name: 'Other controls',
  render: () => <div className="flex flex-col gap-4">
    <Field label="Message" hint="Up to 280 characters"><Textarea showCount maxLength={280} /></Field>
    <Field label="Country"><Select placeholder="Choose a country" options={['Indonesia', 'Malaysia', 'Singapore']} /></Field>
  </div>,
};

/** `group` gives a set of checkboxes or radios one label. */
export const Group: Story = {
  name: 'Group of checkboxes or radios',
  render: () => <div className="flex flex-col gap-4">
    <Field group label="Notifications" hint="Choose any">
      <Checkbox defaultChecked>Email</Checkbox><Checkbox>SMS</Checkbox>
    </Field>
    <Field group required label="Plan" error="Choose a plan">
      <RadioGroup><Radio value="free">Free</Radio><Radio value="pro">Pro</Radio></RadioGroup>
    </Field>
  </div>,
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: {
    label: 'The email address we should send every receipt and invoice to',
    hint: 'We send one receipt per payment, plus a monthly summary for Donaudampfschifffahrtsgesellschaftskapitänskajüte.',
    error: 'Enter an email address like name@example.com, without spaces before or after it',
  },
  decorators: [(Story) => <div className="max-w-60"><Story /></div>],
};

/** The label beside the control, for a page of settings. */
export const Horizontal: Story = {
  name: 'Horizontal (a settings form)',
  render: () => <div className="flex flex-col gap-4">
    <Field orientation="horizontal" label="Display name" hint="Shown on your profile."><Input defaultValue="Ani" /></Field>
    <Field orientation="horizontal" label="Language"><Select options={['Bahasa Indonesia', 'English']} /></Field>
    <Field orientation="horizontal" label="Bio" optional error="Keep it under 160 characters."><Textarea rows={2} /></Field>
  </div>,
  decorators: [(Story) => <div style={{ maxWidth: 560 }}><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: format help in the hint, which stays in view while people type. */
export const DoHintForFormat: Story = {
  name: 'Do: format help in the hint',
  render: () => <div className="w-full" style={{ maxWidth: 280 }}><Field label="Date of birth" hint="For example, 31/12/1990"><Input inputMode="numeric" autoComplete="bday" /></Field></div>,
};
/** Don't: format help only in the placeholder, gone at the first keystroke. */
export const DontPlaceholderFormat: Story = { tags: ['!visual'],
  name: "Don't: format help in the placeholder",
  render: () => <div className="w-full" style={{ maxWidth: 280 }}><Field label="Date of birth"><Input inputMode="numeric" autoComplete="bday" placeholder="DD/MM/YYYY" /></Field></div>,
};
