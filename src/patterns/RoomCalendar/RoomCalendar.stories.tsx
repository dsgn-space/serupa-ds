import type { Meta, StoryObj } from '@storybook/react-vite';
import { RoomCalendar } from './RoomCalendar';

/* Room calendar: every room's nights for two weeks. RoomCalendar.mdx says why each part is there and what stays the
   app's job. Its day is Friday 13 March 2026, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Room calendar',
  component: RoomCalendar,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof RoomCalendar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Two weeks of fifteen rooms. Press a guest to open their stay or move them, or a free night to book it. */
export const Default: Story = {};

/** No stays yet: every night is free to book, except in the room that's closed. */
export const Empty: Story = { args: { stays: [] } };

/** The stays are on their way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The stays didn't load: the page says so, and Try again loads them again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the rooms as they were loaded, with “You’re offline” at the top and what needs the connection. */
export const Offline: Story = { args: { online: false } };

/** A change that can't be saved: move someone, and they go back with a message that says so. */
export const SaveFails: Story = { tags: ['!visual'], args: { onChange: () => new Promise((_, no) => setTimeout(() => no(new Error('offline')), 600)) } };
