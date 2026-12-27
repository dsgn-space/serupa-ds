import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Toolbar } from './Toolbar';
import { Button } from '../Button/Button';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';
import { Divider } from '../Divider/Divider';
import { IconButton } from '../IconButton/IconButton';
import { Menu, MenuItem } from '../Menu/Menu';
import { ToggleButton } from '../ToggleButton/ToggleButton';

const Formatting = () => [
  <ButtonGroup key="f" aria-label="Style">
    <ToggleButton icon="format_bold" aria-label="Bold" defaultPressed />
    <ToggleButton icon="format_italic" aria-label="Italic" />
    <ToggleButton icon="format_underlined" aria-label="Underline" />
  </ButtonGroup>,
  <Divider key="d1" orientation="vertical" />,
  <IconButton key="l" variant="ghost" icon="link" label="Insert link" />,
  <IconButton key="i" variant="ghost" icon="image" label="Insert image" disabled />,
  <Divider key="d2" orientation="vertical" />,
  <Menu key="m" trigger={<Button variant="ghost" endIcon="expand_more">More</Button>}><MenuItem>Clear formatting</MenuItem><MenuItem>Word count</MenuItem></Menu>,
];

const meta = {
  title: 'Components/Actions/Toolbar',
  component: Toolbar,
  args: { 'aria-label': 'Text formatting', orientation: 'horizontal', children: Formatting() },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, children: { control: false } },
} satisfies Meta<typeof Toolbar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/**
 * The toolbar sets its controls' size, so `sm`, `md` and `lg` line up with the fields around it. Name the toolbar
 * and each control that is only an icon.
 */
export const Sizes: Story = {
  render: (args) => <div className="grid gap-4 justify-items-start">
    {(['sm', 'md', 'lg'] as const).map((s) => <Toolbar key={s} {...args} aria-label={'Text formatting, ' + s} size={s}>{Formatting()}</Toolbar>)}
  </div>,
};

/** Tools down the side of a canvas. */
export const Vertical: Story = {
  args: { orientation: 'vertical', 'aria-label': 'Drawing tools', children: [
    <ToggleButton key="s" icon="arrow_selector_tool" aria-label="Select" defaultPressed />,
    <ToggleButton key="p" icon="edit" aria-label="Pen" />,
    <ToggleButton key="e" icon="ink_eraser" aria-label="Eraser" />,
    <Divider key="d" />,
    <IconButton key="u" variant="ghost" icon="undo" label="Undo" />,
  ] },
};

/** Buttons for what's selected. */
export const Actions: Story = {
  args: { 'aria-label': 'Selected files', children: [
    <Button key="d" variant="outline" startIcon="download">Download</Button>,
    <Button key="m" variant="outline" startIcon="drive_file_move">Move</Button>,
    <Button key="x" variant="outline" startIcon="delete" destructive>Delete</Button>,
  ] },
};

/** Long words and many items, in a narrow space. */
export const Overflow: Story = {
  render: (args) => <div style={{ width: 200 }}><Toolbar {...args} /></div>,
};

// overflow: the row doesn't wrap; what has no room (lowest data-priority, then last) moves into More at the end.
/** What doesn't fit moves into a menu at the end. Give the controls that must stay the highest `data-priority`. */
export const MoreMenu: Story = {
  args: { overflow: true, 'aria-label': 'Text formatting', children: [
    <ButtonGroup key="f" aria-label="Style" data-priority={2}>
      <ToggleButton icon="format_bold" aria-label="Bold" defaultPressed />
      <ToggleButton icon="format_italic" aria-label="Italic" />
    </ButtonGroup>,
    <Divider key="d1" orientation="vertical" />,
    <IconButton key="l" variant="ghost" icon="link" label="Insert link" data-priority={1} />,
    <IconButton key="i" variant="ghost" icon="image" label="Insert image" />,
    <Button key="c" variant="ghost">Clear formatting</Button>,
  ] },
  render: (args) => <div style={{ width: 200 }}><Toolbar {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: related controls in groups, with a divider between the groups. */
export const DoGroupControls: Story = { name: 'Do: group related controls' };
/** Don't: a form's Cancel and Save in a toolbar; Tab should reach each one, so use a ButtonGroup. */
export const DontFormButtons: Story = { tags: ['!visual'],
  name: "Don't: put form buttons in a toolbar",
  args: { 'aria-label': 'Form actions', children: [<Button key="c" variant="secondary">Cancel</Button>, <Button key="s">Save</Button>] },
};
