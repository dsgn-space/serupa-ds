import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemberCheckIn } from './MemberCheckIn';

/* Member check-in: the desk at the gym's door. MemberCheckIn.mdx says why each part is there and what stays the app's
   job. Its clock is fixed at 17:44, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Member check-in',
  component: MemberCheckIn,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MemberCheckIn>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Two letters found three people. Press Enter to check in to let in the first, or keep typing. */
export const Default: Story = { args: { defaultSearch: 'an' } };

/** The field on its own, ready for the next person. */
export const Ready: Story = {};

/** A payment that didn't go through: why, what's owed, and two ways in. */
export const PaymentDue: Story = { args: { defaultSearch: 'andi' } };

/** Outside the hours of their plan: when they can come, and a way in this once. */
export const WrongHours: Story = { args: { defaultSearch: 'anisa' } };

/** Nobody by that name. */
export const NobodyFound: Story = { args: { defaultSearch: 'zed' } };

/** A gym with no members yet. */
export const Empty: Story = { args: { members: [] } };

/** The members are on their way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The members didn't load: the page says so, and Try again loads them again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the members as they were loaded, with “You’re offline” at the top and what happens to a check-in. */
export const Offline: Story = { args: { online: false } };

/** A check-in that can't be saved: it's put back, and a message says so. */
export const SaveFails: Story = { tags: ['!visual'], args: { defaultSearch: 'ana', onChange: () => new Promise((_, no) => setTimeout(() => no(new Error('offline')), 600)) } };
