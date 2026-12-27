import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd } from './Kbd';
import { Button } from '../Button/Button';

const meta = {
  title: 'Components/Content/Kbd',
  component: Kbd,
  args: { keys: ['mod', 'K'], size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
} satisfies Meta<typeof Kbd>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** One key. */
export const Single: Story = { args: { keys: undefined, children: 'Esc' } };
/** In a sentence, the keys follow the person's platform. Kbd only shows the keys: you handle the shortcut. */
export const InText: Story = { render: () => <p className="m-0">Press <Kbd>/</Kbd> to search, or <Kbd keys={['mod', 'shift', 'P']} /> for commands.</p> };
/** `size="sm"` inside a control: 16px quiet keys with no +, so they don't crowd the button's edges. */
export const InControl: Story = {
  render: () => <div className="flex gap-3 items-center">
    <Button variant="outline" size="sm" startIcon="search">Find <Kbd keys={['mod', 'K']} size="sm" /></Button>
    <Button variant="outline" startIcon="search">Search <Kbd keys={['mod', 'K']} size="sm" /></Button>
  </div>,
};
/** Every key with a symbol or a name of its own. */
export const NamedKeys: Story = {
  render: () => <div className="flex flex-wrap gap-3">
    {['mod', 'ctrl', 'alt', 'shift', 'enter', 'backspace', 'tab', 'esc', 'space', 'up', 'down', 'left', 'right'].map((k) => <Kbd key={k} keys={[k]} />)}
  </div>,
};

/** Text that's longer than there's room for. */
export const LongKeys: Story = {
  render: () => (
    <p className="m-0" style={{ width: 200 }}>Press <Kbd keys={['mod', 'shift', 'alt', 'P']} /> to open every command, or <Kbd>Page Down</Kbd> to move on.</p>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: `mod` for a shortcut that follows the platform: ⌘K on a Mac, Ctrl+K elsewhere. */
export const DoMod: Story = {
  name: 'Do: use mod',
  render: () => <p className="m-0">Press <Kbd keys={['mod', 'K']} /> to search.</p>,
};
/** Don't: Ctrl written in for a shortcut that is ⌘ on a Mac, so Mac users press the wrong keys. */
export const DontHardcodeCtrl: Story = { tags: ['!visual'],
  name: "Don't: write Ctrl for everyone",
  render: () => <p className="m-0">Press <Kbd keys={['ctrl', 'K']} /> to search.</p>,
};
