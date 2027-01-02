import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fab } from './Fab';
import { OfflineBanner } from '../OfflineBanner/OfflineBanner';

const meta = {
  title: 'Components/Actions/Fab',
  component: Fab,
  args: { icon: 'add', label: 'New project', placement: 'static' },
  argTypes: {
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    placement: { control: 'inline-radio', options: ['static', 'bottom-end', 'bottom-start', 'top-end', 'top-start'] },
  },
  parameters: { docs: { description: { component: 'The examples use placement="static" so they stay in the page; a real FAB is fixed to a corner (bottom-end by default).' } } },
} satisfies Meta<typeof Fab>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** An icon, a small one, and one with its label. */
export const Kinds: Story = {
  render: () => <div className="flex gap-4 items-center">
    <Fab icon="add" label="New project" placement="static" />
    <Fab icon="add" label="Add" size="sm" placement="static" />
    <Fab icon="edit" label="Compose" extended placement="static" />
  </div>,
};

/** For a page with less room. */
export const Small: Story = { args: { size: 'sm' } };
/** The label shows beside the icon, when the icon alone isn't clear. */
export const Extended: Story = { args: { icon: 'edit', label: 'Compose', extended: true } };
/** `extended="auto"`: scroll the page down and it folds to its icon; scroll back up and the label returns. */
export const ExtendedAuto: Story = {
  name: 'Extended, shrinks on scroll',
  args: { icon: 'edit', label: 'Compose', extended: 'auto' },
  render: (args) => <div className="p-4" style={{ minHeight: '200vh' }}><p>Scroll down: the button folds to its icon. Scroll up: the label comes back.</p><Fab {...args} /></div>,
};
/** The label, at the small size. */
export const ExtendedSmall: Story = { name: 'Extended, small', args: { icon: 'edit', label: 'Compose', extended: true, size: 'sm' } };
/** It can't be used now. */
export const Disabled: Story = {
  render: (args) => <div className="flex gap-4 items-center">
    <Fab {...args} disabled />
    <Fab {...args} size="sm" disabled />
    <Fab {...args} icon="edit" label="Compose" extended disabled />
  </div>,
};
/** The button keeps its size while the action runs. */
export const Loading: Story = {
  render: (args) => <div className="flex gap-4 items-center">
    <Fab {...args} icon="upload" label="Upload" loading />
    <Fab {...args} icon="upload" label="Upload" extended loading />
  </div>,
};
/** For an action that deletes. */
export const Destructive: Story = {
  render: (args) => <div className="flex gap-4 items-center">
    <Fab {...args} icon="delete" label="Delete selected" destructive />
    <Fab {...args} icon="delete" label="Delete selected" extended destructive />
  </div>,
};

// A transformed box is the containing block for position: fixed, so here each FAB sits in a corner of the frame
// (24px in) rather than of the screen.
/** `placement` chooses the corner of the screen. The frame stands in for the screen here. Leave room at the end of the page, so the button never covers the last item. */
export const Positions: Story = {
  name: 'Positions (in a frame)',
  render: () => (
    <div aria-label="Screen" role="group" className="relative border border-separator rounded-lg" style={{ transform: 'translateZ(0)', height: 280, maxWidth: 480 }}>
      <Fab icon="add" label="Add (bottom-end)" placement="bottom-end" />
      <Fab icon="chat" label="Chat (bottom-start)" placement="bottom-start" />
      <Fab icon="search" label="Search (top-end)" size="sm" placement="top-end" />
      <Fab icon="edit" label="Compose" extended placement="top-start" />
    </div>
  ),
};

// With an OfflineBanner at the same edge, the Fab sits above the bar instead of under it (GR157).
/** The button moves up, so the banner doesn't cover it. */
export const WithOfflineBanner: Story = {
  parameters: { layout: 'fullscreen', docs: { story: { height: '20rem' } } },
  render: (args) => (
    <div className="min-h-80">
      <Fab {...args} placement="bottom-end" />
      <OfflineBanner online={false} />
    </div>
  ),
};

/** Text that's longer than there's room for. */
export const LongLabel: Story = {
  args: { label: 'Create a new project from a template' },
  render: (args) => (
    <div style={{ width: 200 }}>
      <Fab {...args} extended />
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: one FAB, for the action people come to the screen for. */
export const DoOneFab: Story = { name: 'Do: one per screen', args: { icon: 'add', label: 'New project' } };
/** Don't: several FABs, which compete and cover the content. */
export const DontSeveral: Story = { tags: ['!visual'],
  name: "Don't: several on one screen",
  render: () => <div className="flex gap-4 items-center">
    <Fab icon="add" label="New project" placement="static" />
    <Fab icon="upload" label="Import" placement="static" />
    <Fab icon="share" label="Share" placement="static" />
  </div>,
};
