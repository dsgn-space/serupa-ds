import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from './Skeleton';

const meta = {
  title: 'Components/Feedback/Skeleton',
  component: Skeleton,
  args: { shape: 'text', lines: 3, size: 'md', tone: 'neutral', delay: 0 },
  argTypes: {
    shape: { control: 'inline-radio', options: ['text', 'circle', 'rect'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    tone: { control: 'inline-radio', options: ['neutral', 'inverse'] },
  },
  render: (args) => <div style={{ maxWidth: 360 }}><Skeleton {...args} /></div>,
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** A profile loading: an avatar beside its name, then a paragraph and a picture. Set `aria-busy` on the area that's loading. */
export const Profile: Story = {
  render: () => <div className="flex items-start gap-4" style={{ maxWidth: 420 }}>
    <Skeleton shape="circle" size="lg" delay={0} label="" />
    <div className="flex flex-col gap-3 grow">
      <Skeleton lines={3} delay={0} label="Loading profile" />
      <Skeleton shape="rect" delay={0} label="" />
    </div>
  </div>,
};

/** Lines, circles and boxes, to match what's coming. */
export const Shapes: Story = {
  render: () => <div className="flex flex-col gap-4" style={{ maxWidth: 360 }}>
    {(['sm', 'md', 'lg'] as const).map((s) => <div key={s} className="flex items-center gap-3"><Skeleton shape="circle" size={s} delay={0} label="" /><Skeleton size={s} lines={2} delay={0} label="" /></div>)}
    <Skeleton shape="rect" className="aspect-video h-auto" delay={0} label="" />
  </div>,
};

/** Inverse: white bones on media or a scrim that stays dark in every theme (a photo, a video), not on surface-inverse, which turns light in dark mode. */
export const Inverse: Story = {
  render: () => <div className="p-4 rounded-md" style={{ background: 'var(--zinc-950)', maxWidth: 360 }}><Skeleton tone="inverse" lines={2} delay={0} label="" /></div>,
};

// The stress story (G14): many lines in a narrow column.
/** Long words and many items, in a narrow space. */
export const Overflow: Story = { args: { lines: 20 }, render: (args) => <div style={{ width: 120 }}><Skeleton {...args} /></div> };

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: match the shape of what's coming, and label one skeleton while the rest stay decorative. */
export const DoMatchLayout: Story = {
  name: 'Do: match the layout and label one skeleton',
  render: () => (
    <div className="flex items-center gap-3" style={{ maxWidth: 360 }} aria-busy="true">
      <Skeleton shape="circle" size="lg" delay={0} label="" />
      <Skeleton lines={2} delay={0} label="Loading profile" />
    </div>
  ),
};
/** Don't: stack unrelated blocks with repeated labels. */
export const DontGenericBars: Story = {
  tags: ['!visual'],
  name: "Don't: generic bars with repeated labels",
  render: () => (
    <div className="flex flex-col gap-3" style={{ maxWidth: 360 }}>
      <Skeleton shape="rect" delay={0} />
      <Skeleton lines={4} delay={0} />
    </div>
  ),
};
