import type { Meta, StoryObj } from '@storybook/react-vite';
import { HotelBooking } from './HotelBooking';

/* Hotel booking: a small hotel's own website. HotelBooking.mdx says why each part is there and what stays the app's
   job. Its day is Wednesday 11 March 2026, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Hotel booking site',
  component: HotelBooking,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof HotelBooking>;
export default meta;
type Story = StoryObj<typeof meta>;
const dates = { start: '2026-03-13', end: '2026-03-16' };

/** A weekend already picked. Change the dates or the guests and the rooms follow, or choose one and book it. */
export const Default: Story = { args: { defaultDates: dates } };

/** Before any dates: what a night costs from, and where to choose them. */
export const NoDates: Story = {};

/** Every room is full on one of the nights: each says which, and offers the nearest dates it's free. */
export const NothingFree: Story = { args: { defaultDates: { start: '2026-03-20', end: '2026-03-22' } } };

/** The rooms are on their way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The rooms didn't load: the page says so, and Try again loads them again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the rooms as they loaded, with “You’re offline” at the top and what needs a connection. */
export const Offline: Story = { args: { online: false, defaultDates: dates } };

/** A booking that can't be made: choose a room, fill in a name and an email, then Book. The form keeps it all and says nothing was charged. */
export const BookingFails: Story = { tags: ['!visual'], args: { defaultDates: dates, onBook: () => new Promise((_, no) => setTimeout(() => no(new Error('offline')), 600)) } };
