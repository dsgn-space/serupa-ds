import type { Meta, StoryObj } from '@storybook/react-vite';
import { StayCheckout } from './StayCheckout';

/* Booking checkout: the last page before a stay is booked. StayCheckout.mdx says why each part is there and what stays
   the app's job. */
const meta = {
  title: 'Patterns/Booking checkout',
  component: StayCheckout,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof StayCheckout>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Two ways to pay, and the whole bill beside them. Fill in a name and an email to book it. */
export const Default: Story = { args: { onBack: () => {} } };

/** Booking fails: nothing typed is lost, and the page says nothing was charged. Fill it in and press Book. */
export const BookingFails: Story = { args: { onBook: () => Promise.reject(new Error('full')) } };

/** Offline: the form still works, and “You’re offline” says what has to wait. */
export const Offline: Story = { args: { online: false } };
