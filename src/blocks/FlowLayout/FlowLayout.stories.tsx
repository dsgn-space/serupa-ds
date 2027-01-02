import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../components/Button/Button';
import { Field } from '../../components/Field/Field';
import { Heading } from '../../components/Heading/Heading';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { FlowLayout } from './FlowLayout';

/* Flow layout: the frame of a task in steps, as a block an app copies. FlowLayout.mdx says what each part is for. */
const meta = {
  title: 'Blocks/Flow layout',
  component: FlowLayout,
  parameters: { layout: 'fullscreen', docs: { story: { height: '28rem' } } },
  args: {
    product: 'Acme Bank', steps: ['Recipient', 'Amount', 'Review'], current: 1, stepsLabel: 'Transfer steps', closeHref: '#accounts',
    children: (
      <div className="flex flex-col gap-6">
        <Heading level={1} size="2xl">Send money to Lena Vogel</Heading>
        <Field label="You send" hint="$1,240.50 available"><NumberInput variant="display" currency="USD" defaultValue={100} min={0} /></Field>
        <Button size="lg" className="w-full">Continue</Button>
      </div>
    ),
  },
} satisfies Meta<typeof FlowLayout>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A task in three steps, on its second. */
export const Default: Story = {};

/** Steps that are done are buttons, and Back goes one step back. */
export const GoBack: Story = { args: { onStepClick: () => {}, onBack: () => {} } };

/** One step: no steps to show, only the way out. */
export const OneStep: Story = { args: { steps: undefined } };
