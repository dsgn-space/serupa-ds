import type { Meta, StoryObj } from '@storybook/react-vite';
import { RepaymentSchedule } from './RepaymentSchedule';
import { demoPlans } from './payPlans';

/* Repayment schedule: what's owed, month by month. RepaymentSchedule.mdx says why each part is there and what stays the
   app's job. Its dates are fixed, in 2026, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Repayment schedule',
  component: RepaymentSchedule,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof RepaymentSchedule>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Three plans as one run of months. Press a month, pay the next payment, or pay one off. */
export const Default: Story = {};

/** One plan, with one payment left. */
export const LastPayment: Story = { args: { plans: demoPlans.slice(2) } };

/** Nothing owed: the page says so, and what will show up here. */
export const Empty: Story = { args: { plans: [] } };

/** The plans are on their way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The plans didn't load: the page says so, and Try again loads them again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the payments as they were loaded, with “You’re offline” at the top and what needs the connection. */
export const Offline: Story = { args: { online: false } };

/** A payment that fails: the dialog says nothing was paid. Press Pay it now. */
export const PaymentFails: Story = { tags: ['!visual'], args: { onPay: () => Promise.reject(new Error('offline')) } };
