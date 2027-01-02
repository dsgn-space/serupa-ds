import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Chart } from '../Chart/Chart';
import { StatTabs } from './StatTabs';

const DAYS = ['Apr 16', 'Apr 17', 'Apr 18', 'Apr 19', 'Apr 20', 'Apr 21', 'Apr 22'];
const VALUES: Record<string, { name: string; values: number[] }> = {
  visitors: { name: 'Visitors', values: [820, 932, 901, 934, 1290, 1330, 640] },
  views: { name: 'Page views', values: [2100, 2460, 2380, 2510, 3320, 3490, 1710] },
  signups: { name: 'Sign-ups', values: [41, 38, 52, 47, 66, 71, 29] },
};
const meta = {
  title: 'Components/Data display/StatTabs',
  component: StatTabs,
  args: {
    'aria-label': 'Traffic this week',
    items: [
      { value: 'visitors', label: 'Visitors', stat: '6,847', change: { amount: '12%', direction: 'up' } },
      { value: 'views', label: 'Page views', stat: '17,970', change: { amount: '9%', direction: 'up' } },
      { value: 'signups', label: 'Sign-ups', stat: '344', change: { amount: '3%', direction: 'down' } },
    ],
    children: (value: string) => <Chart aria-label={VALUES[value]!.name} categories={DAYS} series={[VALUES[value]!]} hideLegend unfinished height={200} />,
  },
  decorators: [(Story) => <div className="max-w-2xl"><Story /></div>],
} satisfies Meta<typeof StatTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Choose a number to see it over time. Today isn't over, so the chart's last step is dashed. */
export const Default: Story = {};
/** Only the numbers, when there's nothing to compare them with. */
export const NumbersOnly: Story = { args: { items: [{ value: 'visitors', label: 'Visitors', stat: '6,847' }, { value: 'views', label: 'Page views', stat: '17,970' }] } };
/** One can't be chosen yet. */
export const Disabled: Story = { args: { items: [{ value: 'visitors', label: 'Visitors', stat: '6,847' }, { value: 'views', label: 'Page views', stat: '17,970' }, { value: 'signups', label: 'Sign-ups', stat: '–', disabled: true }] } };
/** On a phone the row scrolls sideways, and its edge fades where there's more. */
export const Narrow: Story = { decorators: [(Story) => <div style={{ maxInlineSize: 320 }}><Story /></div>] };
// The stress story (G14): long words, more items than fit; the visual baselines show how it copes.
/** Long words and large numbers, in a narrow space. */
export const LongText: Story = {
  args: { items: [{ value: 'visitors', label: 'Donaudampfschifffahrtsgesellschaft', stat: 'Rp1.204.500.000', change: { amount: '1.204%', direction: 'up' } }, { value: 'views', label: 'Average time on page', stat: '12 min 48 s', change: { amount: '0', direction: 'flat' } }] },
  decorators: [(Story) => <div style={{ maxInlineSize: 320 }}><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: words that say what each number counts. */
export const DoShortLabels: Story = { name: 'Do: short, plain labels' };
/** Don't: one number on its own, which leaves nothing to switch to. */
export const DontOneNumber: Story = { tags: ['!visual'], name: "Don't: a single number", args: { items: [{ value: 'visitors', label: 'Visitors', stat: '6,847' }] } };
