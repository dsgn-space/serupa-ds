import type { Meta, StoryObj } from '@storybook/react-vite';
import { InstalmentPicker } from './InstalmentPicker';

/* Instalment picker: paying for one thing later. InstalmentPicker.mdx says why each part is there and what stays the
   app's job. Its day is Wednesday 25 March 2026, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Instalment picker',
  component: InstalmentPicker,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof InstalmentPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Six payments on top of what's owed already. Change the choice and the months ahead follow. */
export const Default: Story = { args: { defaultMonths: 6 } };

/** All of it in 30 days, for the shop's price. */
export const Free: Story = {};

/** Someone who owes nothing yet: the months hold this alone. */
export const FirstTime: Story = { args: { defaultMonths: 3, owed: {} } };

/** The order can't go through: the page says nothing new is owed. Press Confirm plan. */
export const OrderFails: Story = { args: { onAgree: () => Promise.reject(new Error('offline')) } };

/** Offline: the choices still work, and “You’re offline” says what has to wait. */
export const Offline: Story = { args: { online: false } };
