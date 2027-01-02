import type { Meta, StoryObj } from '@storybook/react-vite';
import { RoomPicker } from './RoomPicker';

/* Room picker: one hotel's rooms for your dates. RoomPicker.mdx says why each part is there and what stays the app's job.
   Its day is Wednesday 11 March 2026, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Room picker',
  component: RoomPicker,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof RoomPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A weekend: two rooms are free, and the third offers its nearest dates. Choose another, or open its photos. */
export const Default: Story = { args: { defaultRoom: 'garden', defaultDates: { start: '2026-03-13', end: '2026-03-16' } } };

/** Before any dates: each room's lowest price for a night. */
export const NoDates: Story = {};

/** Four guests: only the suite sleeps them, so it comes first. */
export const Group: Story = { args: { defaultGuests: 4, defaultDates: { start: '2026-03-13', end: '2026-03-16' } } };

/** Every room is full on one of the nights: each offers its own nearest dates. */
export const Full: Story = { args: { defaultDates: { start: '2026-03-20', end: '2026-03-23' } } };

/** The rooms are on their way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The rooms didn't load: the page says so, and Try again loads them again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the rooms as they loaded, with “You’re offline” at the top and what needs a connection. */
export const Offline: Story = { args: { online: false, defaultDates: { start: '2026-03-13', end: '2026-03-16' } } };
