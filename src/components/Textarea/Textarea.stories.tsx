import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from './Textarea';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Field } from '../Field/Field';

const meta = {
  title: 'Components/Forms/Textarea',
  component: Textarea,
  args: { placeholder: 'Tell us more', 'aria-label': 'Message', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, resize: { control: 'inline-radio', options: ['vertical', 'none'] } },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Sizes: sm for a short note in a dense form, md by default, lg for a touch-first form. */
export const Sizes: Story = {
  render: (args) => <div className="grid gap-4">
    {(['sm', 'md', 'lg'] as const).map((s) => <Textarea key={s} {...args} aria-label={'Message, ' + s} size={s} />)}
  </div>,
};
/** Grows as people type, up to `maxRows`. */
export const AutoResize: Story = { name: 'Auto-resize', args: { autoResize: true, maxRows: 6, placeholder: 'Grows as you type, up to 6 lines' } };
/** A comment box: Attach and Send in a row under the text, inside the box, with the count at its start. */
export const Actions: Story = {
  name: 'With actions',
  args: { 'aria-label': 'Comment', placeholder: 'Add a comment', autoResize: true, rows: 2, maxRows: 8, showCount: true, maxLength: 2000,
    actions: <><IconButton icon="attach_file" label="Attach a file" size="sm" variant="ghost" /><Button size="sm">Comment</Button></> },
};
/** The count under the box, at its end. */
export const Count: Story = { name: 'Character count', args: { showCount: true, maxLength: 280, defaultValue: 'A short note' } };
/** In a Field, the count shares a row with the hint or the error: the message at the start, the count at the end. */
export const CountInField: Story = {
  name: 'Character count in a Field',
  render: () => <div className="flex flex-col gap-6">
    <Field label="Bio" hint="Shown on your public profile. Keep it to a line or two."><Textarea showCount maxLength={280} defaultValue="A short note" /></Field>
    <Field label="Delivery note" error="Say where to leave the parcel."><Textarea showCount maxLength={140} /></Field>
  </div>,
};

/** Invalid, read-only and disabled. */
export const States: Story = {
  render: () => <div className="flex flex-col gap-3">
    <Textarea aria-label="Invalid" invalid defaultValue="Too short" />
    <Textarea aria-label="Read-only" readOnly defaultValue="Read-only" />
    <Textarea aria-label="Disabled" disabled defaultValue="Disabled" />
  </div>,
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <div style={{ width: 220 }}>
      <Textarea {...args} showCount maxLength={280} defaultValue={'Please call before delivery. Donaudampfschifffahrtsgesellschaftskapitänskajüte is the building at the end of the lane, past the second gate.'} />
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: rows sized to the answer, so people see how much to write. */
export const DoSizeRows: Story = {
  name: 'Do: size rows to the answer',
  args: { 'aria-label': 'Describe the problem', placeholder: 'What happened, and what did you expect?', rows: 5 },
};
/** Don't: one row for a description, which reads as a one-line answer. */
export const DontOneRow: Story = { tags: ['!visual'],
  name: "Don't: one row for a long answer",
  args: { 'aria-label': 'Describe the problem', placeholder: 'What happened, and what did you expect?', rows: 1 },
};
