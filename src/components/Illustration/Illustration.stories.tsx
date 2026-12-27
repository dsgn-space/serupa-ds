import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Illustration } from './Illustration';
import { EmptyState } from '../EmptyState/EmptyState';
import { Button } from '../Button/Button';

const meta = {
  title: 'Components/Feedback/Illustration',
  component: Illustration,
  args: { name: 'empty' },
} satisfies Meta<typeof Illustration>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Nothing here yet. */
export const Empty: Story = {};
/** A search that found nothing. */
export const Search: Story = { args: { name: 'search' } };
/** Something went wrong. */
export const ErrorPicture: Story = { name: 'Error', args: { name: 'error' } };
/** There's no connection. */
export const Offline: Story = { args: { name: 'offline' } };
/** People aren't allowed to see this. */
export const NoAccess: Story = { args: { name: 'no-access' } };
/** Something is done. */
export const Success: Story = { args: { name: 'success' } };
/** Every size, side by side. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-end gap-6">
      <Illustration {...args} size="sm" />
      <Illustration {...args} size="md" />
      <Illustration {...args} size="lg" />
    </div>
  ),
};
/** In place of an EmptyState's icon. */
export const InEmptyState: Story = {
  render: () => (
    <EmptyState
      icon={<Illustration name="search" />}
      title="No results for “mars”"
      description="Check the spelling or try a broader search."
      actions={<Button variant="outline">Clear search</Button>}
    />
  ),
};
// The stress story (G14): a long label on a small picture. The label isn't drawn, so the picture must not change.
/** Long words and many items, in a narrow space. */
export const LongText: Story = { args: { size: 'sm', label: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung: nothing here yet, and a label long enough to wrap twice' } };

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: the picture that matches the title: `search` for no results. */
export const DoMatchTitle: Story = {
  name: 'Do: match the picture to the title',
  render: () => <EmptyState icon={<Illustration name="search" />} title="No results for “mars”" description="Check the spelling or try a broader search." />,
};
/** Don't: a picture that says something else, such as `success` for no results. */
export const DontMismatch: Story = { tags: ['!visual'],
  name: "Don't: pick a picture that says something else",
  render: () => <EmptyState icon={<Illustration name="success" />} title="No results for “mars”" description="Check the spelling or try a broader search." />,
};
