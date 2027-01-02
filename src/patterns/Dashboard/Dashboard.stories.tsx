import type { Meta, StoryObj } from '@storybook/react-vite';
import { Dashboard } from './Dashboard';

/* Dashboard: the page an account lands on, with key numbers over a chart, recent projects and activity. Dashboard.mdx says
   why each part is there and what stays the app's job. The links go nowhere here. */
const meta = {
  title: 'Patterns/Dashboard',
  component: Dashboard,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Dashboard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A few weeks in: pick a number to see its chart, with the latest projects and activity under it. */
export const Default: Story = {};

/** While the data loads: one named skeleton per part, and main says it's busy. */
export const Loading: Story = { args: { loading: true } };

/** The first visit, before any project: what a project is, and the one button that starts one. */
export const FirstRun: Story = {
  args: { data: { weeks: [], metrics: [], projects: [], activity: [] } },
};

/** The dashboard failed to load: what happened and Try again, said once, in place of the numbers. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Partly loaded: the numbers and projects came in, the activity didn't; its place says so, with Try again. */
export const Partial: Story = { args: { activityFailed: true, onRetry: () => {} } };

/** Offline: the page as it was loaded, with “You’re offline” at the top and what still works. */
export const Offline: Story = { args: { online: false } };
