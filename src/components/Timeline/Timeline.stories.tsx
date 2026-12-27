import type { Meta, StoryObj } from '@storybook/react-vite';
import * as React from 'react';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { Skeleton } from '../Skeleton/Skeleton';
import { Schedule } from '../../material/outlined';
import { Timeline, TimelineItem } from './Timeline';

const events = <>
  <TimelineItem title="Order placed" time="12 Mar, 09:14" dateTime="2026-03-12T09:14" tone="primary" icon="shopping_cart">Two items, paid by card.</TimelineItem>
  <TimelineItem title="Payment confirmed" time="12 Mar, 09:15" dateTime="2026-03-12T09:15" tone="success" icon="check" />
  <TimelineItem title="Delivery delayed" time="13 Mar, 18:40" dateTime="2026-03-13T18:40" tone="warning" icon={Schedule}>The courier missed the evening run. New estimate: 15 March.</TimelineItem>
  <TimelineItem title="Out for delivery" time="15 Mar, 08:02" dateTime="2026-03-15T08:02" />
</>;

const meta = {
  title: 'Components/Data display/Timeline',
  component: Timeline,
  args: { children: events, 'aria-label': 'Order history' },
} satisfies Meta<typeof Timeline>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Dots instead of icons, in each status color. */
export const Dots: Story = {
  args: {
    children: <>
      <TimelineItem title="Neutral" time="Now" />
      <TimelineItem title="Primary" time="1 minute ago" tone="primary" />
      <TimelineItem title="Success" time="5 minutes ago" tone="success" />
      <TimelineItem title="Warning" time="1 hour ago" tone="warning" />
      <TimelineItem title="Danger" time="Yesterday" tone="danger" />
      <TimelineItem title="Info" time="Last week" tone="info" />
    </>,
  },
};
/** Events along a line, for milestones and order tracking. Past the width it has, it scrolls sideways in its own box. */
export const Horizontal: Story = { args: { orientation: 'horizontal', 'aria-label': 'Order tracking' } };
/** `stackWhenNarrow`: in a box under 480px wide, the events go down a line instead of scrolling. */
export const HorizontalStacked: Story = {
  name: 'Horizontal, stacked when narrow',
  args: { orientation: 'horizontal', stackWhenNarrow: true, 'aria-label': 'Order tracking' },
  render: (args) => <div style={{ maxWidth: 360 }}><Timeline {...args} /></div>,
};
/** From 768px up, events take turns on either side of a centered line. */
export const Alternate: Story = { args: { align: 'alternate' } };

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: {
    children: <>
      <TimelineItem title="Order placed for delivery to the warehouse on the far side of town" time="12 Mar, 09:14" dateTime="2026-03-12T09:14" tone="primary" icon="shopping_cart">Two items, paid by card. Donaudampfschifffahrtsgesellschaftskapitänskajüte.</TimelineItem>
      <TimelineItem title="Donaudampfschifffahrtsgesellschaftskapitänskajüte" time="13 Mar, 18:40" dateTime="2026-03-13T18:40" tone="warning" icon={Schedule} />
    </>,
  },
  render: (args) => <div className="w-60"><Timeline {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: the status in the title, so it reads without the marker's color. */
export const DoStatusInTitle: Story = { name: 'Do: say the status in the title' };
/** Don't: a generic title where only the marker's color says something went wrong. */
export const DontColorOnly: Story = { tags: ['!visual'],
  name: "Don't: status only in the color",
  args: { children: <>
    <TimelineItem title="Update" time="12 Mar, 09:14" dateTime="2026-03-12T09:14" tone="primary">Two items, paid by card.</TimelineItem>
    <TimelineItem title="Update" time="12 Mar, 09:15" dateTime="2026-03-12T09:15" tone="success" />
    <TimelineItem title="Update" time="13 Mar, 18:40" dateTime="2026-03-13T18:40" tone="warning">New estimate: 15 March.</TimelineItem>
    <TimelineItem title="Update" time="15 Mar, 08:02" dateTime="2026-03-15T08:02" />
  </> },
};

// Loading and failed: skeleton titles and times hold each event's place, and a failure offers Retry.
function States(args: React.ComponentProps<typeof Timeline>) {
  const [state, setState] = React.useState<'loading' | 'loaded' | 'failed'>('loading');
  return (
    <div className="grid gap-3" style={{ maxWidth: 560 }}>
      <SegmentedControl aria-label="State" size="sm" value={state} onValueChange={setState}
        options={[{ value: 'loading', label: 'Loading' }, { value: 'loaded', label: 'Loaded' }, { value: 'failed', label: 'Failed' }]} />
      {state === 'failed' ? <Alert tone="danger" actions={<Button size="sm" variant="outline" onClick={() => setState('loading')}>Retry</Button>}>The order history didn't load. Check your connection and try again.</Alert>
        : state === 'loaded' ? <Timeline {...args} />
        : <Timeline {...args} aria-busy>
            {[0, 1, 2, 3].map((i) => <TimelineItem key={i}
              title={<Skeleton size="lg" className="w-40" label={i === 0 ? 'Loading history' : ''} />}
              time={<Skeleton size="md" className="w-24" label="" />} />)}
          </Timeline>}
    </div>
  );
}
/** Loading: skeleton titles and times, so nothing moves when the events arrive. Failed: an Alert with Retry. */
export const LoadingAndErrors: Story = { name: 'Loading and failed', render: (args) => <States {...args} /> };
