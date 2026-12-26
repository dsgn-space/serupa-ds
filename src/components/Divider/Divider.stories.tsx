import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Divider } from './Divider';

const meta = {
  title: 'Components/Layout and type/Divider',
  component: Divider,
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }, label: { control: 'text' } },
} satisfies Meta<typeof Divider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => <div className="flex flex-col gap-4 text-sm text-fg"><span>Above</span><Divider {...args} /><span>Below</span></div>,
};

/** A word in the middle of the line, such as "or" between two ways to sign in. */
export const WithLabel: Story = { ...Playground, args: { label: 'or' } };

/** Between items in a row. It takes the row's height, so put it in a row, such as `<Stack direction="row">`. */
export const Vertical: Story = {
  render: () => <div className="flex items-stretch gap-3 text-sm text-fg h-6"><span>Edit</span><Divider orientation="vertical" /><span>Share</span><Divider orientation="vertical" /><span>Delete</span></div>,
};

/** Text that's longer than there's room for. */
export const LongLabel: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4 text-sm text-fg w-60">
      <span>Above</span>
      <Divider {...args} label="or continue with a single sign-on provider" />
      <Divider {...args} label={'Donaudampfschifffahrtsgesellschaftskapitänskajüte'} />
      <span>Below</span>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Don't: a sentence as the label, which reads as a heading squeezed into a line. */
export const DontSentenceLabel: Story = { tags: ['!visual'], ...Playground, name: "Don't: a sentence as the label", args: { label: 'Or you can continue with one of these other options' } };
