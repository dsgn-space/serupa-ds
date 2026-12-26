import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ButtonGroup } from './ButtonGroup';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Menu, MenuItem } from '../Menu/Menu';

const meta = {
  title: 'Components/Actions/ButtonGroup',
  component: ButtonGroup,
  args: {
    'aria-label': 'Clipboard',
    children: [<Button key="c" variant="outline" startIcon="content_copy">Copy</Button>, <Button key="x" variant="outline" startIcon="content_cut">Cut</Button>, <Button key="p" variant="outline" startIcon="content_paste">Paste</Button>],
  },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, children: { control: false } },
} satisfies Meta<typeof ButtonGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Sizes: sm for a dense toolbar or table row, md by default, lg beside large fields. */
export const Sizes: Story = {
  render: (args) => <div className="grid gap-4 justify-items-start">
    {(['sm', 'md', 'lg'] as const).map((s) => <ButtonGroup key={s} aria-label={'Clipboard, ' + s} size={s}>{args.children}</ButtonGroup>)}
  </div>,
};

/** `attached={false}` leaves a gap between the buttons, for actions that don't belong to one control. */
export const Spaced: Story = { args: { attached: false, 'aria-label': undefined, children: [<Button key="c" variant="outline">Cancel</Button>, <Button key="s">Save</Button>] } };

/** The same group stacked, for a narrow place such as a map's zoom buttons. */
export const Vertical: Story = {
  args: { orientation: 'vertical', 'aria-label': 'Zoom', children: [<IconButton key="i" variant="outline" icon="add" label="Zoom in" />, <IconButton key="o" variant="outline" icon="remove" label="Zoom out" />] },
};

/** Small icon-only buttons, in a row and a column: each keeps a 24px target where the next one overlaps it. */
export const SmallIcons: Story = {
  render: () => (
    <div className="flex gap-4 items-start">
      <ButtonGroup size="sm" aria-label="Text alignment">
        {['format_align_left', 'format_align_center', 'format_align_right'].map((i) => <IconButton key={i} variant="outline" icon={i} label={i.replace('format_align_', 'Align ')} />)}
      </ButtonGroup>
      <ButtonGroup size="sm" orientation="vertical" aria-label="Zoom">
        <IconButton variant="outline" icon="add" label="Zoom in" />
        <IconButton variant="outline" icon="remove" label="Zoom out" />
      </ButtonGroup>
    </div>
  ),
};

/** A main action with a menu of others beside it. [SplitButton](../SplitButton/README.md) does this for you. */
export const SplitButton: Story = {
  args: { 'aria-label': 'Publish', children: [<Button key="p">Publish</Button>, <Menu key="m" placement="bottom-end" trigger={<IconButton variant="primary" icon="expand_more" label="More publish options" />}><MenuItem>Schedule</MenuItem><MenuItem>Save as draft</MenuItem></Menu>] },
};

/** Six buttons in a 288px column: the attached row doesn't fit, so it wraps as separate buttons. */
export const Narrow: Story = {
  args: { 'aria-label': 'Format', children: ['Bold', 'Italic', 'Underline', 'Strike', 'Code', 'Link'].map((t) => <Button key={t} variant="outline">{t}</Button>) },
  decorators: [(Story) => <div className="max-w-2xs"><Story /></div>],
};

/** Text that's longer than there's room for. */
export const LongLabels: Story = {
  render: (args) => (
    <div className="max-w-60">
      <ButtonGroup {...args}>
        <Button variant="outline">Copy every selected row</Button>
        <Button variant="outline">Cut</Button>
        <Button variant="outline">{'Donaudampfschifffahrtsgesellschaft'}</Button>
      </ButtonGroup>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: the same variant on every button in an attached group. */
export const DoSameVariant: Story = {
  name: 'Do: give every button one variant',
  args: { 'aria-label': 'Align', children: [<Button key="l" variant="outline">Left</Button>, <Button key="c" variant="outline">Center</Button>, <Button key="r" variant="outline">Right</Button>] },
};
/** Don't: mixed variants, which break the group into pieces that look unrelated. */
export const DontMixVariants: Story = { tags: ['!visual'],
  name: "Don't: mix variants",
  args: { 'aria-label': 'Align', children: [<Button key="l">Left</Button>, <Button key="c" variant="outline">Center</Button>, <Button key="r" variant="ghost">Right</Button>] },
};
