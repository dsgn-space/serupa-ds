import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sparkline } from './Sparkline';
import { useLocale } from '../../internal/provider';

const WEEKS = [12, 14, 11, 15, 18, 16, 21, 19, 17, 20, 22, 18];
const meta = {
  title: 'Components/Data display/Sparkline',
  component: Sparkline,
  args: { data: WEEKS, label: 'Sign-ups, last 12 weeks' },
} satisfies Meta<typeof Sparkline>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** A trend at a glance, with its words for screen readers. */
export const Default: Story = {};
/** With the area under the line filled. */
export const Area: Story = { args: { area: true } };
/** `format` writes the values as money for screen readers. */
export const Currency: Story = { args: { data: [1200, 1350, 990, 1610, 1480], label: 'Revenue, last 5 days', format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } } };
/** Values that don't change draw a level line. */
export const Flat: Story = { args: { data: [5, 5, 5, 5], label: 'Open incidents' } };
/** One value draws a dot. */
export const OneValue: Story = { args: { data: [7], label: 'Deploys today' } };
/** The same `min` and `max` in every row, so the lines can be compared. */
export const SharedScale: Story = {
  render: () => (
    <table>
      <tbody>
        <tr><th scope="row">North</th><td><Sparkline data={[3, 5, 4, 8, 9]} label="North, sales by month" min={0} max={20} /></td></tr>
        <tr><th scope="row">South</th><td><Sparkline data={[12, 15, 14, 18, 19]} label="South, sales by month" min={0} max={20} /></td></tr>
      </tbody>
    </table>
  ),
};
/** Inside a sentence. */
export const InText: Story = {
  render: (args) => <p>Sign-ups are up 50% <Sparkline {...args} /> since the spring campaign.</p>,
};
// The stress story (G14): 365 values and a long label. The line stays one stroke wide and inside its box.
/** Long words and many items, in a narrow space. */
export const LongText: Story = { args: { data: Array.from({ length: 365 }, (_, i) => Math.round(50 + 30 * Math.sin(i / 9) + ((i * 37) % 11))), label: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung claims, every day of the year, for a label long enough to wrap twice' } };

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: the latest number as text beside it; the line is the shape of the trend. */
export const DoShowLatest: Story = {
  name: 'Do: show the latest number',
  render: function Render(args) {
    const n = new Intl.NumberFormat(useLocale());
    return <p className="m-0 flex items-center gap-2"><strong>{n.format(WEEKS.at(-1) ?? 0)}</strong> sign-ups this week <Sparkline {...args} /></p>;
  },
};
