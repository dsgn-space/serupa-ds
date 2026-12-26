import type { Meta, StoryObj } from '@storybook/react-vite';
import { TypeToConfirm } from './TypeToConfirm';

const meta = {
  title: 'Components/Forms/TypeToConfirm',
  component: TypeToConfirm,
  args: { phrase: 'acme/web', confirmLabel: 'Delete this repository', onConfirm: (): unknown => undefined, style: { maxWidth: 420 } },
} satisfies Meta<typeof TypeToConfirm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** The button works once the name is typed. Put it in a Dialog or a danger zone set apart from the rest. */
export const Default: Story = {};
/** Say what will be lost. */
export const WithHint: Story = { args: { hint: 'This deletes its issues, pull requests and releases. It can’t be undone.' } };
// An action that takes a while: the button shows loading until the promise settles.
/** The button waits until the action is done. */
export const Slow: Story = { args: { onConfirm: () => new Promise((r) => setTimeout(r, 1500)) } };
/** It can't be used now. */
export const Disabled: Story = { args: { disabled: true } };
// The stress story (G14): a long phrase with no spaces and a long button label; the phrase breaks anywhere.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: {
    phrase: 'donaudampfschifffahrtsgesellschaftskapitaenswitwenrentenversicherung/production-eu-west',
    confirmLabel: 'Delete this organisation, its repositories, members and billing history for good',
  },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Don't: a word like "DELETE" and a "Confirm" button, which check nothing about which thing it is. */
export const DontGenericWord: Story = { tags: ['!visual'], name: "Don't: type a generic word", args: { phrase: 'DELETE', confirmLabel: 'Confirm' } };
