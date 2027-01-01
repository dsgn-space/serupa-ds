import type { Meta, StoryObj } from '@storybook/react-vite';
import { HotelManagement } from './HotelManagement';

/* Hotel management: a small hotel's whole app on one set of rooms and stays. HotelManagement.mdx says why each part is
   there and what stays the app's job. Its day is Friday 13 March 2026, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Hotel management',
  component: HotelManagement,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof HotelManagement>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The day at the front desk. Check someone in, move Tom Becker to a room that's ready, or open a bill; the other screens follow. */
export const Default: Story = {};

/** Two weeks of every room. Press a guest to open their stay, or a free night to book it. */
export const RoomCalendar: Story = { args: { defaultScreen: 'calendar' } };

/** The rooms in the order guests need them. Start cleaning one, then mark it ready, and the front desk can give it out. */
export const Housekeeping: Story = { args: { defaultScreen: 'housekeeping' } };

/** A guest whose room isn't ready: why, and a room that is, one press away. */
export const RoomNotReady: Story = { args: { defaultStay: 'stay-101-0' } };

/** The day is on its way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The stays didn't load: the page says so, and Try again loads them again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** The stays loaded but which rooms are clean didn't. Housekeeping says so, and the front desk still checks people in. */
export const Partial: Story = { args: { roomsFailed: true, defaultScreen: 'housekeeping', onRetry: () => {} } };

/** A day with nobody arriving or leaving: each list says so, and New booking is the way to fill it. */
export const Empty: Story = { args: { stays: [] } };

/** Offline: the day as it was loaded, with “You’re offline” at the top and what needs the connection. */
export const Offline: Story = { args: { online: false } };

/** A change that can't be saved: check someone in, and they go back on the list with a message that says so. */
export const SaveFails: Story = { tags: ['!visual'], args: { onChange: () => new Promise((_, no) => setTimeout(() => no(new Error('offline')), 600)) } };
