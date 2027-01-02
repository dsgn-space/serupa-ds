import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AuthCard } from '../AuthCard/AuthCard';
import { AuthLayout } from './AuthLayout';

/* Sign-in page: the page around a sign-in form, as a block an app copies. AuthLayout.mdx says what each part is for. */
const meta = {
  title: 'Blocks/Sign-in page',
  component: AuthLayout,
  parameters: { layout: 'fullscreen' },
  args: { children: <AuthCard check={() => true} forgotHref="#forgot" idPrefix="layout" labels={{ title: 'Sign in to Acme' }} /> },
} satisfies Meta<typeof AuthLayout>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The form, and beside it a picture with a customer's words. Under 1024px the picture goes. */
export const Default: Story = {};

/** The picture alone. */
export const NoQuote: Story = { args: { quote: null } };

/** Another product's name. */
export const YourName: Story = { args: { product: 'Acme Bank' } };
