import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { RepaymentSchedule } from './RepaymentSchedule';
import { demoPlans, linesOf, payOff } from './payPlans';

// Repayment schedule: the next payment, the months left, and a plan paid off early.
const button = (name: string | RegExp) => page.getByRole('button', { name });
const title = (name: RegExp) => page.getByRole('heading', { level: 1, name });
const part = (fields: object) => expect.objectContaining(fields) as unknown;
// In English whatever the browser's language, so a date or an amount is written one way.
const show = (ui: React.ReactElement) => render(ui, { wrapper: ({ children }) => <SerupaProvider locale="en-US">{children}</SerupaProvider> });

describe('Patterns/Repayment schedule', () => {
  test('the sums: payments in order of their day, and paying early saves the months that haven’t come', () => {
    const lines = linesOf(demoPlans);
    expect(lines.slice(0, 4).map((l) => l.day)).toEqual(['2026-03-29', '2026-04-05', '2026-04-12', '2026-04-29']);
    expect(lines.at(-1)?.day).toBe('2026-08-05');
    expect(payOff(demoPlans[0]!)).toEqual({ amount: 1_797_000, saves: 138_000 });
    expect(payOff(demoPlans[2]!)).toEqual({ amount: 390_000, saves: 0 });
  });

  test('a month says what it’s made of', async () => {
    await show(<RepaymentSchedule />);
    const april = page.getByRole('region', { name: 'Upcoming payments' }).getByRole('listitem').nth(1);
    await expect.element(april.getByText(/^Rp\s1,595,000$/)).toBeInTheDocument();
    await expect.element(april.getByText('Motorbike repair, Apr 12')).toBeInTheDocument();
  });

  test('the next payment is confirmed, taken, and followed by the one after it', async () => {
    const onPay = vi.fn<(payment: unknown) => unknown>();
    await show(<RepaymentSchedule onPay={onPay} />);
    await button('Pay now').click();
    const dialog = page.getByRole('dialog', { name: 'Pay for the phone' });
    await expect.element(dialog.getByText('account ending in 4021')).toBeInTheDocument();
    await dialog.getByRole('button', { name: /^Pay Rp/ }).click();
    await expect.element(title(/^Payments$/)).toHaveFocus();
    await expect.element(page.getByText('Due Sunday, April 5')).toBeInTheDocument();
    await expect.element(page.getByText('4 of 6 paid')).toBeInTheDocument();
    expect(onPay).toHaveBeenCalledWith(part({ all: false, amount: 645_000 }));
  });

  test('a plan paid off goes, and with nothing left the page says so', async () => {
    await show(<RepaymentSchedule plans={demoPlans.slice(0, 1)} />);
    await button(/^Pay off early: phone/).click();
    const dialog = page.getByRole('dialog', { name: 'Pay off the phone' });
    await expect.element(dialog.getByText('Saved by paying early')).toBeInTheDocument();
    await dialog.getByRole('button', { name: /^Pay Rp\s1,797,000/ }).click();
    await expect.element(title(/^Payments$/)).toHaveFocus();
    await expect.element(page.getByText('You’re all paid up')).toBeInTheDocument();
  });

  test('a payment that fails says nothing was paid, and Cancel leaves it', async () => {
    await show(<RepaymentSchedule onPay={() => Promise.reject(new Error('offline'))} />);
    await button('Pay now').click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: /^Pay Rp/ }).click();
    await expect.element(dialog.getByText('Nothing was paid')).toBeInTheDocument();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect.element(dialog).not.toBeInTheDocument();
    await button('Pay now').click();
    await expect.element(dialog).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(page.getByText('3 of 6 paid')).toBeInTheDocument();
  });

  test('plans that load later replace what was there', async () => {
    const screen = await show(<RepaymentSchedule loading plans={[]} />);
    await expect.element(title(/^Payments$/)).toBeInTheDocument();
    await screen.rerender(<RepaymentSchedule />);
    await expect.element(page.getByText('Due Sunday, March 29')).toBeInTheDocument();
  });
});
