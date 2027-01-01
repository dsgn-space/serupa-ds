import type { Meta, StoryObj } from '@storybook/react-vite';
import { FrontDesk } from './FrontDesk';

/* Front desk: who arrives and leaves today. FrontDesk.mdx says why each part is there and what stays the app's job. Its
   day is Friday 13 March 2026, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Front desk',
  component: FrontDesk,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FrontDesk>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A day in progress. Check someone in, move Tom Becker to a room that's ready, or open Ana Putri's bill. */
export const Default: Story = {};

/** Nobody arrives or leaves: each list says so. */
export const Empty: Story = { args: { arrivals: [], departures: [] } };

/** The day is on its way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The day didn't load: the page says so, and Try again loads it again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the day as it was loaded, with “You’re offline” at the top and what needs the connection. */
export const Offline: Story = { args: { online: false } };

/** A change that can't be saved: check someone in, and they go back on the list with a message that says so. */
export const SaveFails: Story = { tags: ['!visual'], args: { onChange: () => new Promise((_, no) => setTimeout(() => no(new Error('offline')), 600)) } };
