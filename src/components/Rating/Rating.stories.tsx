import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Rating } from './Rating';
import { Field } from '../Field/Field';

const meta = {
  title: 'Components/Forms/Rating',
  component: Rating,
  args: { 'aria-label': 'Your rating', defaultValue: 3, max: 5, size: 'md', allowHalf: false, clearable: false, readOnly: false, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof Rating>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** `allowHalf` takes half stars. */
export const HalfStars: Story = { name: 'Half stars', args: { allowHalf: true, defaultValue: 3.5, clearable: true } };
/** With a label and a hint from Field. */
export const InAField: Story = {
  name: 'In a field',
  args: { 'aria-label': undefined },
  render: function Render(args) {
    const [v, setV] = React.useState<number | null>(null);
    return <Field label="How was your stay?" hint="Choose it again to clear.">
      <Rating {...args} value={v} onValueChange={setV} clearable name="stay" />
    </Field>;
  },
};
/** The value can be read and copied, but not changed. Beside an average, show the number of reviews in text. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true, defaultValue: undefined, value: 4.3, 'aria-label': 'Average' } };
/** Use the size of the controls beside it. The large one suits touch screens. */
export const Sizes: Story = {
  render: () => <div className="flex flex-col gap-3">
    <Rating aria-label="Small" size="sm" defaultValue={2} />
    <Rating aria-label="Medium" defaultValue={3} />
    <Rating aria-label="Large" size="lg" defaultValue={4} />
  </div>,
};
/** The red edge goes with an error message from Field. */
export const Invalid: Story = {
  args: { 'aria-label': undefined, defaultValue: undefined },
  render: (args) => <Field label="How was your stay?" error="Choose a rating to send your review." required>
    <Rating {...args} name="stay-required" />
  </Field>,
};
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true, defaultValue: 2 } };

/** Long words and many items, in a narrow space. */
export const Overflow: Story = {
  args: { max: 10, defaultValue: 7 },
  render: (args) => <div className="w-40"><Rating {...args} /></div>,
};
/** Ten large stars in a 288px grid column, as in a form on a phone: they shrink alike to fit. */
export const InAGrid: Story = {
  name: 'In a grid',
  args: { max: 10, size: 'lg', defaultValue: 7 },
  render: (args) => <div className="grid max-w-2xs"><div><Rating {...args} /></div></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a label that says what's being rated. */
export const DoSayWhatsRated: Story = {
  name: "Do: say what's being rated",
  render: (args) => <Field label="How was the delivery?"><Rating {...args} aria-label={undefined} /></Field>,
};
/** Don't: stars on their own, where people have to guess what they rate. */
export const DontBareStars: Story = { tags: ['!visual'],
  name: "Don't: stars with no label",
};
