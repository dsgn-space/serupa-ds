import type { Meta, StoryObj } from '@storybook/react-vite';
import { SendMoney } from './SendMoney';

/* Send money: recipient, amount, review, then send. SendMoney.mdx says why each part is there and
   what stays the app's job. */
const meta = {
  title: 'Patterns/Send money',
  component: SendMoney,
  parameters: { layout: 'fullscreen' },
  args: { onSend: () => new Promise((ok) => setTimeout(ok, 600)) },
} satisfies Meta<typeof SendMoney>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The amount step: what the recipient gets, the rate, the fee and the total follow as you type. */
export const Default: Story = { args: { defaultTo: 'lena', defaultAmount: 100 } };

/** The first step: pick who to send to, or search for them. */
export const ChooseRecipient: Story = {};

/** Sending fails at the last step. Press Continue, then Send: it says nothing was sent, and stays on the review. */
export const SendFails: Story = { tags: ['!visual'], args: { ...Default.args, onSend: () => new Promise((_, no) => setTimeout(() => no(new Error('offline')), 600)) } };

/** Offline: the page as it was loaded, with “You’re offline” at the top and what still works. */
export const Offline: Story = { args: { online: false } };
