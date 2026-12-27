import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading } from './Heading';

const meta = {
  title: 'Components/Layout and type/Heading',
  component: Heading,
  args: { level: 2, children: 'Recent activity' },
  argTypes: {
    level: { control: 'inline-radio', options: [1, 2, 3, 4, 5, 6] },
    size: { control: 'select', options: [undefined, 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'] },
  },
} satisfies Meta<typeof Heading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Each level has a size of its own. */
export const Levels: Story = {
  render: () => <div className="flex flex-col gap-3">
    <Heading level={1}>Level 1, text-3xl</Heading>
    <Heading level={2}>Level 2, text-2xl</Heading>
    <Heading level={3}>Level 3, text-lg</Heading>
    <Heading level={4}>Level 4, text-base</Heading>
    <Heading level={5}>Level 5, text-sm</Heading>
    <Heading level={6}>Level 6, text-xs</Heading>
  </div>,
};

/** Choose the level for the page's outline, and the size for its look. */
export const LevelAndSize: Story = {
  name: 'Level and size apart',
  render: () => <div className="flex flex-col gap-3">
    <Heading level={1} size="lg">An h1 that looks lg</Heading>
    <Heading level={3} size="4xl">An h3 that looks 4xl</Heading>
  </div>,
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <div className="w-60">
      <Heading {...args} level={1}>Quarterly results for every region, team and product line</Heading>
      <Heading {...args}>{'Donaudampfschifffahrtsgesellschaftskapitänskajüte'}</Heading>
    </div>
  ),
};

/** Every size, whatever the level. */
export const Sizes: Story = {
  render: () => <div className="flex flex-col gap-3">
    {(['sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'] as const).map((size) => <Heading key={size} level={2} size={size}>An h2 that looks {size}</Heading>)}
  </div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a short heading, quick to scan. */
export const DoShort: Story = { name: 'Do: keep it short', args: { children: 'Billing' } };
/** Don't: a sentence as the heading, which wraps and is slow to scan. */
export const DontSentence: Story = { tags: ['!visual'],
  name: "Don't: a sentence as the heading",
  args: { children: 'Here you can see and change everything about how and when you are billed' },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
};
