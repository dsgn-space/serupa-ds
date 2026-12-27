import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ToggleButton } from './ToggleButton';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';

const meta = {
  title: 'Components/Actions/ToggleButton',
  component: ToggleButton,
  args: { children: 'Show grid', startIcon: 'grid_on' },
  argTypes: { variant: { control: 'inline-radio', options: ['outline', 'ghost'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof ToggleButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** On from the start. */
export const Pressed: Story = { args: { defaultPressed: true } };

/** Several in a [ButtonGroup](../ButtonGroup/README.md), each on or off by itself. */
export const Toolbar: Story = {
  render: () => (
    <ButtonGroup aria-label="Text formatting">
      <ToggleButton icon="format_bold" aria-label="Bold" defaultPressed />
      <ToggleButton icon="format_italic" aria-label="Italic" />
      <ToggleButton icon="format_underlined" aria-label="Underline" />
    </ButtonGroup>
  ),
};

/** No frame until it's hovered or on, for a quiet toolbar. */
export const Ghost: Story = {
  render: () => (
    <div className="flex gap-1">
      <ToggleButton variant="ghost" icon="format_bold" aria-label="Bold" defaultPressed />
      <ToggleButton variant="ghost" icon="format_italic" aria-label="Italic" />
      <ToggleButton variant="ghost" icon="format_list_bulleted" aria-label="Bulleted list" />
    </div>
  ),
};

/** You keep the value in state, and can change it from outside. */
export const Controlled: Story = {
  render: function Render() {
    const [muted, setMuted] = React.useState(false);
    return <ToggleButton pressed={muted} onPressedChange={setMuted} icon={muted ? 'volume_off' : 'volume_up'} aria-label="Mute" />;
  },
};

/** Text that's longer than there's room for. */
export const LongLabel: Story = {
  args: { children: 'Show the alignment grid on every page' },
  render: (args) => <div style={{ width: 180 }}><ToggleButton {...args} /></div>,
};

/** Every size, side by side. */
export const Sizes: Story = {
  render: (args) => <div className="flex flex-wrap gap-3 items-center">
    {(['sm', 'md', 'lg'] as const).map((size) => <ToggleButton key={size} {...args} size={size}>Show grid, {size}</ToggleButton>)}
  </div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: related toggles grouped, with a name for the group. */
export const DoGroup: Story = { ...Toolbar, name: 'Do: group related toggles' };
/** Don't: related toggles scattered, in mixed sizes, with no group to name them. */
export const DontScatter: Story = { tags: ['!visual'],
  name: "Don't: scatter them",
  render: () => <div className="flex gap-4 items-center">
    <ToggleButton icon="format_bold" aria-label="Bold" defaultPressed size="lg" />
    <ToggleButton icon="format_italic" aria-label="Italic" />
    <ToggleButton icon="format_underlined" aria-label="Underline" size="sm" />
  </div>,
};
