import type { Meta, StoryObj } from '@storybook/react-vite';
import { ClassSchedule } from './ClassSchedule';

/* Class schedule: a week at the gym. ClassSchedule.mdx says why each part is there and what stays the app's job. Its
   clock is Wednesday 25 March 2026, 8:10, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Class schedule',
  component: ClassSchedule,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ClassSchedule>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Today, with a class tonight. Pick a day, reserve, get in line, or cancel. */
export const Default: Story = {};

/** In line for a full class, with who's ahead. */
export const InLine: Story = { args: { defaultMine: { '0-4': 'line' } } };

/** Too late to cancel for free: Cancel says what it costs first. */
export const LateCancel: Story = { args: { now: '2026-03-25T15:00' } };

/** A week with no classes: the page says so, and when the next ones come. */
export const Empty: Story = { args: { classes: [] } };

/** The classes are on their way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The classes didn't load: the page says so, and Try again loads them again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the week as it was loaded, with “You’re offline” at the top and what needs the connection. */
export const Offline: Story = { args: { online: false } };

/** A place that can't be saved: it's put back, and a message says so. */
export const SaveFails: Story = { tags: ['!visual'], args: { onChange: () => new Promise((_, no) => setTimeout(() => no(new Error('offline')), 600)) } };
