import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stepper } from './Stepper';
import { Button } from '../Button/Button';

const STEPS = [{ title: 'Account', description: 'Email and password' }, { title: 'Profile', optional: true }, { title: 'Billing', description: 'Card or invoice' }, { title: 'Review' }];
const meta = {
  title: 'Components/Navigation/Stepper',
  component: Stepper,
  args: { steps: STEPS, current: 1, orientation: 'horizontal', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['circles', 'bar'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    current: { control: { type: 'range', min: 0, max: 4 } },
  },
} satisfies Meta<typeof Stepper>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `sm` for a stepper inside a Card or Dialog, `md` on a page. */
export const Sizes: Story = {
  render: (args) => <div className="grid gap-8">
    <Stepper {...args} size="sm" />
    <Stepper {...args} size="md" />
  </div>,
};
/** People can go back to a step they've done. */
export const Interactive: Story = {
  render: function Render() {
    const [step, setStep] = React.useState(0);
    return <div className="flex flex-col gap-6">
      <Stepper steps={STEPS} current={step} onStepClick={setStep} />
      <div className="flex gap-2">
        <Button variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        <Button disabled={step === STEPS.length} onClick={() => setStep(step + 1)}>{step >= STEPS.length - 1 ? 'Finish' : 'Next'}</Button>
      </div>
    </div>;
  },
};
/** One step under the other, for a narrow place or longer text. */
export const Vertical: Story = { args: { orientation: 'vertical', current: 2 } };
/** A step that went wrong says what to fix. */
export const WithError: Story = { args: { current: 2, steps: [{ title: 'Upload' }, { title: 'Check', status: 'error', description: '3 rows need fixing' }, { title: 'Import' }] } };
/** A step that needs a look, but doesn't stop people. */
export const WithWarning: Story = { args: { current: 2, steps: [{ title: 'Details' }, { title: 'Photos', status: 'warning', description: 'Add at least one' }, { title: 'Publish' }] } };
/** A step whose work is running shows a spinner in place of its number or check, and is read out as loading. */
export const WithLoading: Story = { args: { current: 1, steps: [{ title: 'Upload' }, { title: 'Check', status: 'loading', description: 'Reading 240 rows' }, { title: 'Import' }] } };
/** `variant="bar"`: a thin bar over each title, for a few steps with short titles. */
export const Bar: Story = { args: { variant: 'bar', current: 2 } };
/** The bars in every state: done, in need of a look, wrong, loading and to come. */
export const BarStates: Story = { args: { variant: 'bar', current: 3, steps: [{ title: 'Details' }, { title: 'Photos', status: 'warning' }, { title: 'Price', status: 'error' }, { title: 'Review', status: 'loading' }, { title: 'Publish' }] } };
/** A form people can fill in any order: `clickable="all"` makes every step but the current one a button. */
export const NonLinear: Story = {
  name: 'In any order',
  render: function Render() {
    const [step, setStep] = React.useState(1);
    return <Stepper steps={STEPS} current={step} onStepClick={setStep} clickable="all" />;
  },
};
/** Too narrow for the titles side by side (a phone, or 400% zoom): the circles, and the current step under them. */
export const Narrow: Story = { args: { current: 1 }, decorators: [(S) => <div className="max-w-xs"><S /></div>] };

/** Text that's longer than there's room for. */
export const LongLabels: Story = {
  args: { steps: [{ title: 'Account and sign-in details', description: 'Email address, password and two-step verification' }, { title: 'Donaudampfschifffahrtsgesellschaftskapitänskajüte', optional: true }, { title: 'Billing', description: 'Card or invoice' }, { title: 'Review everything and confirm' }] },
  render: (args) => <div className="max-w-xs"><Stepper {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a word or two a step, with detail in the description and "Optional" from the optional flag. */
export const DoShortTitles: Story = { name: 'Do: short step titles' };
/** Don't: whole sentences as titles, with "(optional)" written into one. */
export const DontLongTitles: Story = { tags: ['!visual'],
  name: "Don't: sentences as step titles",
  args: { steps: [{ title: 'Create your account with an email and a password' }, { title: 'Tell us about yourself (optional)' }, { title: 'Choose how you would like to pay' }, { title: 'Check everything and finish' }] },
};
