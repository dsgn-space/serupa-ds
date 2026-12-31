import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tooltip } from './Tooltip';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Kbd } from '../Kbd/Kbd';
import { Field } from '../Field/Field';
import { PasswordInput } from '../PasswordInput/PasswordInput';

const meta = {
  title: 'Components/Overlays/Tooltip',
  component: Tooltip,
  args: { content: 'Download as PDF', placement: 'top', defaultOpen: true, children: <IconButton icon="download" label="Download" variant="secondary" hideTitle /> },
  argTypes: { placement: { control: 'select', options: ['top', 'bottom', 'left', 'right', 'top-start', 'top-end', 'bottom-start', 'bottom-end', 'left-start', 'right-end'] }, children: { control: false } },
  decorators: [(Story) => <div className="py-14 px-4 sm:px-32"><Story /></div>],
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Point at a button or move the focus to it. */
export const OnHover: Story = {
  name: 'On hover and focus',
  args: { defaultOpen: undefined },
  render: () => <div className="flex gap-3">
    <Tooltip content="Download as PDF"><IconButton icon="download" label="Download" variant="secondary" hideTitle /></Tooltip>
    <Tooltip content="Ctrl + S" placement="bottom"><Button variant="secondary">Save</Button></Tooltip>
    <Tooltip content="Only owners can delete a project" placement="right"><Button variant="outline" destructive aria-disabled="true">Delete</Button></Tooltip>
  </div>,
};

/** The tooltip opens below the button, and moves to the other side when there's no room. The trigger must be one element that takes a ref. */
export const Bottom: Story = { name: 'Placement: bottom', args: { placement: 'bottom' } };
/** The tooltip opens to the left of the button, and moves to the other side when there's no room. */
export const Left: Story = { name: 'Placement: left', args: { placement: 'left' } };
/** The tooltip opens to the right of the button, and moves to the other side when there's no room. */
export const Right: Story = { name: 'Placement: right', args: { placement: 'right' } };
/** Below the button, lined up with its start edge. */
export const BottomStart: Story = { name: 'Placement: bottom-start', args: { placement: 'bottom-start' } };
/** Above the button, lined up with its end edge. */
export const TopEnd: Story = { name: 'Placement: top-end', args: { placement: 'top-end' } };
/** To the right of the button, lined up with its bottom. */
export const RightEnd: Story = { name: 'Placement: right-end', args: { placement: 'right-end' } };
/** To the left of the button, lined up with its top. */
export const LeftStart: Story = { name: 'Placement: left-start', args: { placement: 'left-start' } };
/** To the left of the button, lined up with its bottom. */
export const LeftEnd: Story = { name: 'Placement: left-end', args: { placement: 'left-end' } };
/** Above the button, lined up with its start edge. */
export const TopStart: Story = {
  name: 'Placement: top-start',
  args: { placement: 'top-start', content: 'Saves a copy to your device', children: <Button variant="secondary" startIcon="download">Download</Button> },
};
/** Below the button, lined up with its end edge. */
export const BottomEnd: Story = {
  name: 'Placement: bottom-end',
  args: { placement: 'bottom-end', content: 'Saves a copy to your device', children: <Button variant="secondary" startIcon="download">Download</Button> },
};

/** A button with a label can have a hint too, such as its shortcut. */
export const OnText: Story = {
  name: 'On a text button',
  args: { content: 'Ctrl + S', children: <Button variant="secondary" startIcon="save">Save</Button> },
};
/** What an icon button does, with its keys as [Kbd](../Kbd/README.md). The button has its own name and `aria-keyshortcuts`, so the keys aren't read out as loose letters. */
export const WithShortcut: Story = {
  name: 'With a shortcut',
  args: {
    placement: 'bottom', content: <span className="inline-flex items-center gap-2">Search <Kbd keys={['mod', 'K']} size="sm" /></span>,
    children: <IconButton icon="search" label="Search" variant="ghost" hideTitle aria-keyshortcuts="Meta+K Control+K" />,
  },
};
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  name: 'Long text',
  args: {
    placement: 'bottom',
    content: 'Exports every page of this report, with its charts and comments, as one PDF file. Large reports can take a minute.',
  },
  decorators: [(Story) => <div style={{ minHeight: 120 }}><Story /></div>],
};
/** Says why an action isn't available. `aria-disabled` keeps the button reachable. */
export const OnDisabledLooking: Story = {
  name: 'Explaining an unavailable action',
  args: {
    placement: 'right', content: 'Only owners can delete a project',
    children: <Button variant="outline" destructive aria-disabled="true" startIcon="delete">Delete</Button>,
  },
};
/** `disabled` turns the tooltip off and leaves the button as it was. */
export const Disabled: Story = {
  name: 'Disabled (never shows)',
  args: { disabled: true },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a word or two that names an icon-only button. */
export const DoNameIcon: Story = {
  name: 'Do: name an icon button',
  args: { content: 'Download', defaultOpen: true, children: <IconButton icon="download" label="Download" variant="secondary" hideTitle /> },
};
/** Don't: a rule people need, hidden in a tooltip: nothing on the page shows it, and touch screens never do. */
export const DontNeededInfo: Story = { tags: ['!visual'],
  name: "Don't: hide what people need",
  render: () => (
    <Field className="min-w-44" label="New password">
      <div className="flex items-center gap-2">
        <PasswordInput autoComplete="new-password" />
        <Tooltip content="At least 12 characters, with a number and a symbol"><IconButton icon="info" label="Password rules" variant="ghost" hideTitle /></Tooltip>
      </div>
    </Field>
  ),
};
