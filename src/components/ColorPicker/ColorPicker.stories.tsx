import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorPicker } from './ColorPicker';
import { Field } from '../Field/Field';

const SWATCHES = [
  { value: '#1d4ed8', label: 'Blue' }, { value: '#7c3aed', label: 'Violet' }, { value: '#047857', label: 'Emerald' },
  { value: '#b91c1c', label: 'Red' }, { value: '#b45309', label: 'Amber' }, { value: '#fde047', label: 'Yellow' },
  { value: '#18181b', label: 'Black' }, { value: '#ffffff', label: 'White' },
];
const meta = {
  title: 'Components/Forms/ColorPicker',
  component: ColorPicker,
  args: { 'aria-label': 'Label color', swatches: SWATCHES, defaultValue: '#1d4ed8' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof ColorPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `sm` in a toolbar, `md` by default, `lg` as a form's main choice. */
export const Sizes: Story = {
  render: (args) => <div className="grid gap-4 justify-items-start">
    {(['sm', 'md', 'lg'] as const).map((s) => <ColorPicker key={s} {...args} aria-label={'Label color, ' + s} size={s} />)}
  </div>,
};
/** Warns when text in the picked color would be hard to read. */
export const ContrastCheck: Story = {
  name: 'Contrast check',
  render: function Render() {
    // Amber passes AA (5:1 on white), so the sample text stays readable, and still shows the warning against 7:1.
    const [color, setColor] = React.useState<string>('#b45309');
    return <div className="grid gap-3">
      <Field label="Text color" hint="Checked for 7:1 (AAA) against the white card it goes on">
        <ColorPicker swatches={SWATCHES} value={color} onValueChange={setColor} contrastWith="#ffffff" minContrast={7} />
      </Field>
      <p className="m-0 p-3 border border-separator rounded-md" style={{ background: '#ffffff', color }}>The quick brown fox</p>
    </div>;
  },
};
/** Only the colors you offer, with no field for others. */
export const SwatchesOnly: Story = { name: 'Swatches only', args: { custom: false, size: 'sm' } };
/** 44px swatches and a large hex field, beside large fields and buttons or on a touch screen. */
export const Large: Story = { args: { size: 'lg' } };

/** Text that's longer than there's room for. */
export const LongLabels: Story = {
  args: { swatches: [{ value: '#1d4ed8', label: 'Deep ocean blue for headings' }, { value: '#047857', label: 'Forest green for success' }, { value: '#b91c1c', label: 'Signal red for errors' }] },
  render: (args) => <div className="w-40"><ColorPicker {...args} /></div>,
};

/** The red edge goes with an error message from Field. */
export const Invalid: Story = {
  args: { 'aria-label': undefined, defaultValue: undefined },
  render: (args) => <Field label="Label color" error="Choose a color for the label." required><ColorPicker {...args} /></Field>,
};
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true } };

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: `contrastWith` when people pick freely, so they see the ratio against where the color goes. */
export const DoShowContrast: Story = { name: 'Do: show the contrast', args: { contrastWith: '#ffffff' } };
/** Don't: a free choice with no contrast shown, so people pick colors that can't be read. */
export const DontPickBlind: Story = { tags: ['!visual'], name: "Don't: let people pick blind" };
