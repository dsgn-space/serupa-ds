import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useLocale } from '../../internal/provider';
import { BarList } from './BarList';

const meta = {
  title: 'Components/Data display/BarList',
  component: BarList,
  args: {
    label: 'Pages', valueLabel: 'Visitors',
    items: [{ label: '/', value: 4210 }, { label: '/pricing', value: 2380 }, { label: '/docs/getting-started', value: 1204 }, { label: '/blog', value: 640 }, { label: '/careers', value: 38 }],
  },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
} satisfies Meta<typeof BarList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Ranked counts: the bars show how they compare, the numbers say how many. */
export const Default: Story = {};
/** An icon before each label, when it helps people find a row. */
export const WithIcons: Story = { args: { label: 'Devices', items: [{ label: 'Phone', value: 5120, icon: 'smartphone' }, { label: 'Computer', value: 3044, icon: 'computer' }, { label: 'Tablet', value: 308, icon: 'tablet' }] } };
/** Each row leads somewhere, such as the same page filtered by it. */
export const Links: Story = { args: { items: [{ label: '/', value: 4210, href: '#home' }, { label: '/pricing', value: 2380, href: '#pricing' }, { label: '/blog', value: 640, href: '#blog' }] } };
/** `max` is the total and `formatValue` a percentage, so a bar shows its share of the whole. */
export const Shares: Story = {
  render: function Render(args) {
    const percent = new Intl.NumberFormat(useLocale(), { style: 'percent' });
    return <BarList {...args} label="Countries" valueLabel="Share" max={1} formatValue={(v) => percent.format(v)} items={[{ label: 'Indonesia', value: 0.62 }, { label: 'Singapore', value: 0.21 }, { label: 'Malaysia', value: 0.17 }]} />;
  },
};
// The stress story (G14): long words, a number far smaller than the largest; the visual baselines show how it copes.
/** A long label ends in an ellipsis, and the number stays. */
export const LongText: Story = {
  args: { items: [{ label: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung', value: 1204500 }, { label: '/a/path/long/enough/to/run/past/the/end/of/the/row', value: 903 }, { label: '/none', value: 0 }] },
  decorators: [(Story) => <div style={{ maxInlineSize: 240 }}><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: largest first, so the row that matters most is at the top. */
export const DoLargestFirst: Story = { name: 'Do: largest first' };
/** Don't: an order that hides which one leads. */
export const DontMixedOrder: Story = { tags: ['!visual'], name: "Don't: a mixed order", args: { items: [{ label: '/blog', value: 640 }, { label: '/', value: 4210 }, { label: '/careers', value: 38 }, { label: '/pricing', value: 2380 }] } };
