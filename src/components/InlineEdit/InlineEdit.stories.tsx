import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { InlineEdit } from './InlineEdit';

const meta = {
  title: 'Components/Forms/InlineEdit',
  component: InlineEdit,
  args: { label: 'Project name', defaultValue: 'Apollo launch plan', placeholder: 'Add a name' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof InlineEdit>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Every size, side by side. */
export const Sizes: Story = {
  render: () => <div className="grid gap-2 max-w-sm">
    {(['sm', 'md', 'lg'] as const).map((s) => <InlineEdit key={s} size={s} label={`Name (${s})`} defaultValue={`A ${s} title`} />)}
  </div>,
};
/** Empty, read-only and disabled. */
export const States: Story = {
  render: () => <div className="grid gap-2 max-w-sm">
    <InlineEdit label="Description" placeholder="Add a description" />
    <InlineEdit label="Owner" defaultValue="Ada Lovelace" readOnly />
    <InlineEdit label="Workspace" defaultValue="Serupa" disabled />
  </div>,
};
/** `validate` returns what's wrong, and the field stays open until it's fixed. */
export const WithValidation: Story = {
  name: 'With validation',
  render: function Render() {
    const [name, setName] = React.useState('apollo-plan');
    return <div className="grid gap-1 max-w-sm">
      <InlineEdit label="Slug" value={name} onValueChange={setName}
        validate={(v) => (v.trim() === '' ? 'Enter a slug.' : /\s/.test(v) ? 'Use dashes instead of spaces.' : null)} inputProps={{ spellCheck: false, maxLength: 40 }} />
      <span className="text-fg-secondary px-3" style={{ fontSize: 'var(--text-xs)' }}>serupa.app/{name}</span>
    </div>;
  },
};
// validate returning a Promise, as a check on the server would: "apollo" is taken.
/** `validate` can wait for your server. */
export const WithServerCheck: Story = {
  name: 'With a server check',
  render: () => <div className="max-w-sm">
    <InlineEdit label="Slug" defaultValue="apollo-plan" inputProps={{ spellCheck: false }}
      validate={(v) => new Promise((done) => { setTimeout(() => done(v === 'apollo' ? 'That slug is taken.' : null), 600); })} />
  </div>,
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: { defaultValue: 'Apollo launch plan for the third quarter, every region and team, Donaudampfschifffahrtsgesellschaftskapitänskajüte' },
  render: (args) => <div style={{ width: 220 }}><InlineEdit {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a placeholder for text that can be empty, so there's still something to click. */
export const DoPlaceholder: Story = { name: 'Do: show a placeholder when empty', args: { defaultValue: '', placeholder: 'Add a name' } };
/** Don't: an empty value with no placeholder, which leaves nothing to see or click. */
export const DontEmpty: Story = { tags: ['!visual'], name: "Don't: leave it blank", args: { defaultValue: '', placeholder: undefined } };
