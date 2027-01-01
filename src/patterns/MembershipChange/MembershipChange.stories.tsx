import type { Meta, StoryObj } from '@storybook/react-vite';
import { MembershipChange } from './MembershipChange';

/* Membership change: pause, change plan or cancel. MembershipChange.mdx says why each part is there and what stays the
   app's job. Its next payment is 5 April 2026, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Membership change',
  component: MembershipChange,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MembershipChange>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A pause, and what it does to the year. Try the other two. */
export const Default: Story = {};

/** Another plan, and what it comes to. */
export const ChangePlan: Story = { args: { defaultTab: 'plan' } };

/** Cancel: one sentence on what happens, and one button. */
export const Cancel: Story = { args: { defaultTab: 'cancel' } };

/** A change that can't be saved: the page says nothing has changed. Press the button. */
export const SaveFails: Story = { args: { onChange: () => Promise.reject(new Error('offline')) } };

/** Offline: the choices still show what they do, and “You’re offline” says what has to wait. */
export const Offline: Story = { args: { online: false } };
