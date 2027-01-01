import type { Meta, StoryObj } from '@storybook/react-vite';
import { LatePayment } from './LatePayment';

/* Late payment: a payment was missed, and the ways to put it right. LatePayment.mdx says why each part is there and what
   stays the app's job. Its day is Thursday 2 April 2026, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Late payment',
  component: LatePayment,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof LatePayment>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Four days late, with half of it today. Choose another way and what happens next follows. */
export const Default: Story = { args: { defaultChoice: 'split' } };

/** All of it today. */
export const PayToday: Story = {};

/** Another day, within a month: the fee stops while they wait. */
export const AnotherDay: Story = { args: { defaultChoice: 'later' } };

/** They can't pay: the fee stops for two weeks, and a person calls. */
export const CannotPay: Story = { args: { defaultChoice: 'help' } };

/** Two months late: the fee reached its most and stays there. */
export const MostFee: Story = { args: { payment: { item: 'Washing machine', amount: 560_000, due: '2026-02-02' } } };

/** It can't go through: the page says nothing has changed. Press Pay. */
export const SettleFails: Story = { args: { onSettle: () => Promise.reject(new Error('offline')) } };

/** Offline: the choices still show, and “You’re offline” says what has to wait. */
export const Offline: Story = { args: { online: false } };
