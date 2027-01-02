import type { Meta, StoryObj } from '@storybook/react-vite';
import { TOTE } from './orderStatusPictures';
import { OrderStatus, type OrderInfo } from './OrderStatus';

/* Order status: where an order is, what happened to it, what's in it, and a way to cancel while that's possible.
   OrderStatus.mdx says why each part is there and what stays the app's job. The links go nowhere here. */
const placed: OrderInfo = {
  number: '1043', stage: 'placed', arriving: 'Thursday, March 6',
  events: [{ id: 'e1', at: '2025-03-02T09:30:00', title: 'Order placed' }],
  items: [{ id: 'i1', name: 'Canvas tote', options: 'Natural', quantity: 1, price: 18, picture: TOTE }],
  delivery: 4,
  payment: { brand: 'Visa', last4: '4242' },
  address: ['Ana Lima', 'Jl. Braga No. 12', 'Bandung 40111', 'Indonesia'],
};
const meta = {
  title: 'Patterns/Order status',
  component: OrderStatus,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof OrderStatus>;
export default meta;
type Story = StoryObj<typeof meta>;

/** An order on its way: the day it arrives, the steps, the items and the tracking history, with the sums and the address beside them. */
export const Default: Story = {};

/** Just placed, so it can still be cancelled: Cancel order asks first, and "Keep order" is the way out. */
export const CanCancel: Story = { args: { order: placed, onCancel: () => new Promise((ok) => setTimeout(ok, 600)) } };

/** Running late: a warning above the steps says why and when it's due now. */
export const Delayed: Story = {
  args: { order: { ...placed, number: '1040', stage: 'shipped', arriving: 'Friday, March 7', delay: 'Flooding in Jakarta has delayed deliveries by a day. Your order is now due on Friday, March 7.', carrier: { name: 'JNE', href: '#jne' } } },
};

/** Delivered: every step is done. */
export const Delivered: Story = { args: { order: { ...placed, number: '1038', stage: 'delivered', arriving: undefined } } };

/** Canceled: the steps give way to a line that says so and what happens to the money. */
export const Canceled: Story = {
  args: { order: { ...placed, number: '1039', cancelled: true, events: [{ id: 'e2', at: '2025-03-02T10:02:00', title: 'Order canceled' }, ...placed.events] } },
};

/** The order is on its way from the server: its number stays, with a placeholder under it. */
export const Loading: Story = { args: { loading: true } };

/** The order didn't load: the page says so, and Try again loads it again. */
// With onRetry, as an app passes it: Try again shows only when there is something to try again.
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the page as it was loaded, with “You’re offline” at the top and what still works. */
export const Offline: Story = { args: { online: false } };
