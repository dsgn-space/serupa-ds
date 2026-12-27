import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ToggleGroup } from './ToggleGroup';
import { ToggleButton } from '../ToggleButton/ToggleButton';

const meta = {
  title: 'Components/Actions/ToggleGroup',
  component: ToggleGroup,
  args: {
    'aria-label': 'Text alignment', selectionMode: 'single', defaultValue: ['left'],
    children: [
      <ToggleButton key="l" value="left" icon="format_align_left" aria-label="Align left" />,
      <ToggleButton key="c" value="center" icon="format_align_center" aria-label="Align center" />,
      <ToggleButton key="r" value="right" icon="format_align_right" aria-label="Align right" />,
    ],
  },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] }, children: { control: false } },
} satisfies Meta<typeof ToggleGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Any number can be on at once. Name the group and each button that is only an icon. */
export const Multiple: Story = {
  args: {
    'aria-label': 'Text style', selectionMode: 'multiple', defaultValue: ['bold', 'underline'],
    children: [
      <ToggleButton key="b" value="bold" icon="format_bold" aria-label="Bold" />,
      <ToggleButton key="i" value="italic" icon="format_italic" aria-label="Italic" />,
      <ToggleButton key="u" value="underline" icon="format_underlined" aria-label="Underline" />,
    ],
  },
};

/** Words instead of icons, with a gap between them. One is always on. */
export const WithLabels: Story = {
  args: {
    'aria-label': 'View', required: true, defaultValue: ['week'], attached: false, variant: 'ghost', size: 'sm',
    children: [
      <ToggleButton key="d" value="day">Day</ToggleButton>,
      <ToggleButton key="w" value="week">Week</ToggleButton>,
      <ToggleButton key="m" value="month">Month</ToggleButton>,
    ],
  },
};

/** It can't be used now. */
export const Disabled: Story = { args: { disabled: true } };

/** Text that's longer than there's room for. */
export const LongLabels: Story = {
  args: {
    children: [
      <ToggleButton key="d" value="day">Every day of the week</ToggleButton>,
      <ToggleButton key="w" value="week">Weekdays only</ToggleButton>,
      <ToggleButton key="m" value="month">Once a month</ToggleButton>,
    ],
    defaultValue: ['week'],
    'aria-label': 'Schedule',
  },
  render: (args) => <div className="w-60"><ToggleGroup {...args} /></div>,
};

/** Variants: outline (default) where the group stands alone, ghost inside a toolbar that already has an edge. */
export const Variants: Story = {
  render: (args) => <div className="flex flex-col gap-3 items-start">
    {(['outline', 'ghost'] as const).map((v) => <ToggleGroup key={v} {...args} variant={v} aria-label={`Text alignment, ${v}`} />)}
  </div>,
};

/** Vertical: stacked, for a side panel; the arrow keys move up and down. */
export const Vertical: Story = { args: { orientation: 'vertical' } };

/** Every size, side by side. */
export const Sizes: Story = {
  render: (args) => <div className="flex flex-col gap-3 items-start">
    {(['sm', 'md', 'lg'] as const).map((size) => <ToggleGroup key={size} {...args} size={size} aria-label={`Text alignment, ${size}`} />)}
  </div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: the size on the group, so every toggle in it matches. */
export const DoGroupSize: Story = { name: 'Do: size the group', args: { size: 'sm' } };
/** Don't: a size on each toggle, which leaves one row with buttons of different heights. */
export const DontMixedSizes: Story = { tags: ['!visual'],
  name: "Don't: size each toggle",
  args: { children: [
    <ToggleButton key="l" value="left" icon="format_align_left" aria-label="Align left" size="sm" />,
    <ToggleButton key="c" value="center" icon="format_align_center" aria-label="Align center" size="lg" />,
    <ToggleButton key="r" value="right" icon="format_align_right" aria-label="Align right" />,
  ] },
};
