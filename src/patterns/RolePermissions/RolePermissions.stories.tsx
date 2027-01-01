import type { Meta, StoryObj } from '@storybook/react-vite';
import { RolePermissions } from './RolePermissions';

/* Roles and permissions: a grid of what each role can do, where a permission brings what it needs, saved together.
   RolePermissions.mdx says why each part is there and what stays the app's job. */
const meta = {
  title: 'Patterns/Roles and permissions',
  component: RolePermissions,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof RolePermissions>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Four roles, the owner's locked. */
export const Default: Story = {};

/** Changes that can't be saved. Tick or clear a box and press Save: the page says so, and the changes stay. */
export const SaveFails: Story = { tags: ['!visual'], args: { onSave: () => Promise.reject(new Error('offline')) } };

/** While the roles load: one placeholder. */
export const Loading: Story = { args: { loading: true } };

/** Couldn't load: it says so, with Try again. */
// With onRetry, as an app passes it: Try again shows only when there is something to try again.
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the page as it was loaded, with “You’re offline” at the top and what still works. */
export const Offline: Story = { args: { online: false } };
