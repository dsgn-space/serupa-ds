import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SearchInput } from './SearchInput';

const meta = {
  title: 'Components/Forms/SearchInput',
  component: SearchInput,
  args: { 'aria-label': 'Search projects', placeholder: 'Search projects', size: 'md', loading: false, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  decorators: [(Story) => <div className="max-w-xs"><Story /></div>],
} satisfies Meta<typeof SearchInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Sizes: sm in a table's toolbar, md by default, lg as a page's main search. */
export const Sizes: Story = {
  render: (args) => <div className="grid gap-4">
    {(['sm', 'md', 'lg'] as const).map((s) => <SearchInput key={s} {...args} aria-label={'Search projects, ' + s} size={s} />)}
  </div>,
};
/** With text, a button clears it. */
export const WithText: Story = { args: { defaultValue: 'Atlas' } };
/** A spinner shows while the results come. */
export const Loading: Story = { args: { defaultValue: 'Atl', loading: true } };
/** The red edge goes with an error message from Field. */
export const Invalid: Story = { args: { defaultValue: 'Atlas!!', invalid: true } };
// Disabled and read-only: the clear button hides, since the text can't change.
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { defaultValue: 'Atlas', disabled: true } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { defaultValue: 'Atlas', readOnly: true } };
const PROJECTS = ['Atlas', 'Borealis', 'Cascade', 'Delta', 'Ember'];
/** Narrows a list as people type. */
export const Filtering: Story = {
  render: function Render() {
    const [q, setQ] = React.useState('');
    const shown = PROJECTS.filter((p) => p.toLowerCase().includes(q.toLowerCase()));
    return <div className="flex flex-col gap-3">
      <SearchInput aria-label="Filter projects" placeholder="Filter projects" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="m-0">{shown.map((p) => <li key={p}>{p}</li>)}</ul>
    </div>;
  },
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <div style={{ width: 200 }}>
      <SearchInput {...args} defaultValue={'Donaudampfschifffahrtsgesellschaftskapitänskajüte'} />
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: the placeholder says what can be searched. */
export const DoSayWhat: Story = { name: 'Do: say what it searches', args: { 'aria-label': 'Search invoices', placeholder: 'Search invoices by number or customer' } };
/** Don't: a bare "Search...", which leaves people guessing what they can find. */
export const DontBareSearch: Story = { tags: ['!visual'], name: "Don't: just say search", args: { 'aria-label': 'Search', placeholder: 'Search...' } };
