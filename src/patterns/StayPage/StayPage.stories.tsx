import type { Meta, StoryObj } from '@storybook/react-vite';
import { StayPage } from './StayPage';

/* Stay page: one place to stay, from its photos to Reserve. StayPage.mdx says why each part is there and what stays the
   app's job. Its day is Wednesday 11 March 2026, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Stay page',
  component: StayPage,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof StayPage>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A weekend from a search: the price is the whole stay. Open a photo, or change the dates. */
export const Default: Story = { args: { defaultDates: { start: '2026-03-13', end: '2026-03-16' } } };

/** Before any dates: what a night costs, and a button that leads to them. */
export const NoDates: Story = {};

/** Someone has these nights: one button moves to the nearest that are free. */
export const Taken: Story = { args: { defaultDates: { start: '2026-03-20', end: '2026-03-23' } } };

/** The place is on its way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The place didn't load: the page says so, and Try again loads it again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the place as it loaded, with “You’re offline” at the top and what needs a connection. */
export const Offline: Story = { args: { online: false, defaultDates: { start: '2026-03-13', end: '2026-03-16' } } };
