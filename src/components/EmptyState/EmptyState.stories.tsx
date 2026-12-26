import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmptyState } from './EmptyState';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { iconArg } from '../../../.storybook/icon-arg';

const meta = {
  title: 'Components/Feedback/EmptyState',
  component: EmptyState,
  args: {
    icon: 'folder_open',
    title: 'No projects yet',
    description: 'Create a project to start tracking your work.',
    actions: <><Button startIcon="add">New project</Button><Button variant="outline">Import</Button></>,
  },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] }, variant: { control: 'inline-radio', options: ['plain', 'dashed'] }, actions: { control: false }, icon: iconArg },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** A search that found nothing says what was searched, and how to start again. */
export const NoResults: Story = {
  render: () => (
    <Card style={{ maxWidth: 480 }}>
      <EmptyState size="sm" icon="search_off" title="No results" description={'Nothing matches "quarterly".'} actions={<Button variant="outline" size="sm">Clear the search</Button>} />
    </Card>
  ),
};

/** Offers other searches when the words may be misspelled. */
export const NoResultsWithSuggestions: Story = {
  name: 'No results, with suggestions',
  render: () => (
    <Card style={{ maxWidth: 480 }}>
      <EmptyState size="sm" icon="search_off" title="No results for “quartely”" description="Check the spelling, or search with fewer filters."
        suggestions={['quarterly', 'quarter']} onSuggestion={() => undefined} onClearFilters={() => undefined} />
    </Card>
  ),
};

/** A dashed frame, for a place that takes files or new items. */
export const Dashed: Story = { args: { variant: 'dashed', icon: 'upload', title: 'Drop files here', description: 'PNG, JPG or PDF, up to 10 MB.', actions: <Button variant="outline">Choose files</Button> } };

/** For a card or a panel. */
export const Small: Story = { args: { size: 'sm' } };

/** Without an icon or a button, when there's nothing to do. */
export const TextOnly: Story = {
  name: 'Text only',
  args: { icon: undefined, actions: undefined, title: 'Nothing here', description: 'Items you archive show up here.' },
};

/** A small dashed frame, for one missing picture or file. */
export const DashedSmall: Story = {
  name: 'Dashed, small',
  args: { variant: 'dashed', size: 'sm', icon: 'add_photo_alternate', title: 'Add a cover image', description: undefined, actions: <Button variant="outline" size="sm">Upload</Button> },
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <div className="w-full" style={{ maxWidth: 280 }}>
      <EmptyState {...args} title="No projects match every one of the filters you picked" description={'Try fewer filters, or search for Donaudampfschifffahrtsgesellschaftskapitänskajüte by name instead.'}
        suggestions={['Donaudampfschifffahrtsgesellschaft', 'quarterly planning for the whole organisation']} onSuggestion={() => undefined} onClearFilters={() => undefined} />
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: say what's empty, why, and what to do next. */
export const DoSayWhatNext: Story = {
  name: 'Do: say what to do next',
  args: { icon: 'receipt_long', title: 'No invoices yet', description: 'Invoices you send show up here.', actions: <Button startIcon="add">New invoice</Button> },
};
/** Don't: a bare "No data", which leaves people stuck. */
export const DontNoData: Story = { tags: ['!visual'],
  name: "Don't: just say no data",
  args: { icon: 'receipt_long', title: 'No data', description: undefined, actions: undefined },
};
