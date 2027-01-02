import type { Meta, StoryObj } from '@storybook/react-vite';
import { Housekeeping } from './Housekeeping';
import { demoRooms } from './housekeepingDemo';

/* Housekeeping: the rooms to clean, in the order guests need them. Housekeeping.mdx says why each part is there and what
   stays the app's job. */
const meta = {
  title: 'Patterns/Housekeeping',
  component: Housekeeping,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Housekeeping>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A morning in progress. Mark 201 ready, start on 206, or report something broken. */
export const Default: Story = {};

/** Every room is ready: nothing left to clean. */
export const Empty: Story = { args: { rooms: demoRooms.map((r) => ({ ...r, state: 'ready' as const, problem: undefined })) } };

/** The rooms are on their way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The rooms didn't load: the page says so, and Try again loads them again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the rooms as they were loaded, with “You’re offline” at the top and what needs the connection. */
export const Offline: Story = { args: { online: false } };

/** A change that can't be saved: start cleaning a room, and it goes back with a message that says so. */
export const SaveFails: Story = { tags: ['!visual'], args: { onChange: () => new Promise((_, no) => setTimeout(() => no(new Error('offline')), 600)) } };
