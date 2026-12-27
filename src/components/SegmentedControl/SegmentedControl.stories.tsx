import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SegmentedControl } from './SegmentedControl';
import { Field } from '../Field/Field';

const PERIODS = [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }];
const meta = {
  title: 'Components/Forms/SegmentedControl',
  component: SegmentedControl,
  args: { 'aria-label': 'Period', options: PERIODS, defaultValue: 'week', size: 'md', fullWidth: false, disabled: false, invalid: false, readOnly: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof SegmentedControl>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `sm` beside a chart's title, `md` by default, `lg` as a page's main switch. */
export const Sizes: Story = {
  render: (args) => <div className="grid gap-4 justify-items-start">
    {(['sm', 'md', 'lg'] as const).map((s) => <SegmentedControl key={s} {...args} aria-label={'Period, ' + s} size={s} />)}
  </div>,
};
/** An icon beside each label. */
export const WithIcons: Story = { args: { 'aria-label': 'View', defaultValue: 'list', options: [{ value: 'list', icon: 'list', label: 'List' }, { value: 'board', icon: 'view_kanban', label: 'Board' }, { value: 'calendar', icon: 'calendar_month', label: 'Calendar' }] } };
/** Only icons, each with a name for screen readers. */
export const IconOnly: Story = { args: { 'aria-label': 'Text alignment', size: 'sm', defaultValue: 'left', options: [{ value: 'left', icon: 'format_align_left', 'aria-label': 'Left' }, { value: 'center', icon: 'format_align_center', 'aria-label': 'Center' }, { value: 'right', icon: 'format_align_right', 'aria-label': 'Right' }] } };
/** The segments share the whole width. */
export const FullWidth: Story = { args: { fullWidth: true }, decorators: [(Story) => <div className="max-w-sm"><Story /></div>] };
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true } };
/** The red edge goes with an error message from Field. */
export const Invalid: Story = { render: (args) => <Field label="Period" required error="Choose the period to report on"><SegmentedControl {...args} /></Field> };
/** Text that's longer than there's room for. */
export const LongLabels: Story = {
  args: { 'aria-label': 'Report', defaultValue: 'long', options: [{ value: 'long', label: 'Donaudampfschifffahrtsgesellschaftskapitänskajüte' }, { value: 'wrap', label: 'Quarterly revenue by region and product line' }, { value: 'short', label: 'Day' }] },
  decorators: [(Story) => <div className="max-w-3xs"><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: one or two words a segment, so the segments stay short and even. */
export const DoShortLabels: Story = {
  name: 'Do: short labels',
  args: { 'aria-label': 'Sort by', defaultValue: 'newest', options: [{ value: 'newest', label: 'Newest' }, { value: 'oldest', label: 'Oldest' }, { value: 'popular', label: 'Popular' }] },
};
/** Don't: sentences as labels, which make uneven segments that cut off in a narrow space. */
export const DontSentences: Story = { tags: ['!visual'],
  name: "Don't: sentences as labels",
  args: { 'aria-label': 'Sort by', defaultValue: 'newest', options: [{ value: 'newest', label: 'Newest first' }, { value: 'oldest', label: 'Show the oldest ones first' }, { value: 'popular', label: 'Most popular this week' }] },
  decorators: [(Story) => <div className="max-w-xs"><Story /></div>],
};
