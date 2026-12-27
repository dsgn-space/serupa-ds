import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Popover, type PopoverProps } from './Popover';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Field } from '../Field/Field';
import { Input } from '../Input/Input';
import { Checkbox } from '../Checkbox/Checkbox';

// Room on every side of the trigger, so the panel opens where the story asks instead of flipping.
const centered = (Story: React.ComponentType) => <div data-room-for-overlay="" className="flex items-center justify-center" style={{ minHeight: 520 }}><Story /></div>;

const meta = {
  title: 'Components/Overlays/Popover',
  component: Popover,
  args: {
    title: 'Share',
    trigger: <Button variant="outline" startIcon="share">Share</Button>,
    children: ((close: () => void) => (
      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); close(); }}>
        <Field label="Email"><Input type="email" placeholder="name@example.com" /></Field>
        <div className="flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={close}>Cancel</Button><Button size="sm" type="submit">Invite</Button></div>
      </form>
    )) as PopoverProps['children'],
  },
  argTypes: { placement: { control: 'select', options: ['bottom', 'bottom-start', 'bottom-end', 'top', 'top-start', 'top-end', 'right', 'right-start', 'left', 'left-start'] }, trigger: { control: false }, children: { control: false } },
  // A story with open: true shows its panel open in its own canvas, where the Storybook test checks it in all six
  // themes. On the docs page it opens on a click instead, so the open panels don't all take focus and scroll the
  // page down to the last one.
  render: function Render(args: PopoverProps, ctx) {
    const popover = <Popover {...args} open={ctx.viewMode === 'docs' ? undefined : args.open} />;
    return ctx.parameters.centered ? popover : <div data-room-for-overlay="" className="py-6 px-4 sm:px-32" style={{ minHeight: 260 }}>{popover}</div>;
  },
} satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { open: true } };

/** A short explanation from an icon button. The trigger must be one element that takes a ref. Don't open a popover from inside another. */
export const Info: Story = {
  render: () => (
    <div className="p-6 min-h-40">
      <Popover aria-label="About billing" placement="right-start" initialFocus="panel" trigger={<IconButton icon="info" label="About billing" />}>
        You're billed on the 1st of each month. Changes apply from the next bill.
      </Popover>
    </div>
  ),
};

/** The popover opens below the button, and moves to the other side when there's no room. */
export const Bottom: Story = { name: 'Placement: bottom', args: { open: true, placement: 'bottom' }, decorators: [centered], parameters: { centered: true } };
/** The popover opens above the button, and moves to the other side when there's no room. */
export const Top: Story = { name: 'Placement: top', args: { open: true, placement: 'top' }, decorators: [centered], parameters: { centered: true } };
/** The popover opens to the right of the button, and moves to the other side when there's no room. */
export const Right: Story = { name: 'Placement: right', args: { open: true, placement: 'right' }, decorators: [centered], parameters: { centered: true } };
/** The popover opens to the left of the button, and moves to the other side when there's no room. */
export const Left: Story = { name: 'Placement: left', args: { open: true, placement: 'left' }, decorators: [centered], parameters: { centered: true } };
/** Below the button, lined up with its end edge. */
export const BottomEnd: Story = { name: 'Placement: bottom-end', args: { open: true, placement: 'bottom-end' }, decorators: [centered], parameters: { centered: true } };
/** Above the button, lined up with its start edge. */
export const TopStart: Story = { name: 'Placement: top-start', args: { open: true, placement: 'top-start' }, decorators: [centered], parameters: { centered: true } };
/** Above the button, lined up with its end edge. */
export const TopEnd: Story = { name: 'Placement: top-end', args: { open: true, placement: 'top-end' }, decorators: [centered], parameters: { centered: true } };
/** To the right of the button, lined up with its bottom. */
export const RightEnd: Story = { name: 'Placement: right-end', args: { open: true, placement: 'right-end' }, decorators: [centered], parameters: { centered: true } };
/** To the left of the button, lined up with its top. */
export const LeftStart: Story = { name: 'Placement: left-start', args: { open: true, placement: 'left-start' }, decorators: [centered], parameters: { centered: true } };
/** To the left of the button, lined up with its bottom. */
export const LeftEnd: Story = { name: 'Placement: left-end', args: { open: true, placement: 'left-end' }, decorators: [centered], parameters: { centered: true } };

// sheet: along the foot of the screen, full width (sheet="mobile" does this only under 640px).
/** On a phone it opens as a sheet from the bottom of the screen. */
export const Sheet: Story = { args: { open: true, sheet: true, title: 'Share' } };
/** Without a title, name it with `aria-label`. */
export const WithoutTitle: Story = {
  name: 'Without a title',
  args: {
    open: true, title: undefined, 'aria-label': 'About billing', initialFocus: 'panel', placement: 'right-start',
    trigger: <IconButton icon="info" label="About billing" variant="secondary" />,
    children: 'You’re billed on the 1st of each month. Changes apply from the next bill.',
  },
};
/** A few choices, with buttons that apply or clear them. */
export const Filters: Story = {
  name: 'With checkboxes and actions',
  args: {
    open: true, title: 'Filter projects', placement: 'bottom-start',
    trigger: <Button variant="secondary" startIcon="filter_list">Filters</Button>,
    children: (close: () => void) => (
      <div className="flex flex-col gap-3">
        <Checkbox defaultChecked>Active</Checkbox>
        <Checkbox>Archived</Checkbox>
        <Checkbox disabled>Shared with me (none yet)</Checkbox>
        <div className="flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={close}>Reset</Button><Button size="sm" onClick={close}>Apply</Button></div>
      </div>
    ),
  },
  decorators: [(Story) => <div data-room-for-overlay="" style={{ minHeight: 300 }}><Story /></div>],
};
/** Long words and many items, in a narrow space. */
export const LongContent: Story = {
  name: 'Long content',
  args: {
    open: true, title: 'What changes on the new plan', placement: 'bottom-start', initialFocus: 'panel',
    trigger: <Button variant="outline" startIcon="info">Plan details</Button>,
    children: <>
      <p>Your workspace moves to the Team plan on the 1st of next month. Every member keeps their projects, files and comments, and nothing needs to be exported or set up again.</p>
      <p className="mt-2">Storage goes from 10 GB to 100 GB, guests can comment on any project they’re invited to, and owners get a log of who changed what. You can switch back at any time from Billing.</p>
    </>,
  },
  decorators: [(Story) => <div data-room-for-overlay="" style={{ minHeight: 360 }}><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a few fields, small enough to read at a glance. */
export const DoKeepSmall: Story = { name: 'Do: keep it small', args: { open: true }, parameters: { centered: true }, decorators: [centered] };
/** Don't: a long form in a popover, which needs scrolling: use a Drawer or a Dialog. */
export const DontLongForm: Story = { tags: ['!visual'],
  name: "Don't: a long form",
  args: {
    open: true, title: 'Edit profile', trigger: <Button variant="outline" startIcon="edit">Edit profile</Button>,
    children: <div className="flex flex-col gap-3">
      {([['First name', 'given-name'], ['Last name', 'family-name'], ['Email', 'email', 'email'], ['Phone', 'tel', 'tel'], ['Company', 'organization'], ['Job title', 'organization-title'], ['City', 'address-level2'], ['Country', 'country-name']] as const).map(([l, auto, type]) => <Field key={l} label={l}><Input type={type} autoComplete={auto} /></Field>)}
    </div>,
  },
  parameters: { centered: true }, decorators: [centered],
};
