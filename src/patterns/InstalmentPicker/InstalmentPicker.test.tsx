import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { InstalmentPicker, type InstalmentPlan } from './InstalmentPicker';
import { addMonths, payDays, quote } from './instalments';

// Instalment picker: every choice with its whole cost, what next month comes to, and an order that says what was agreed.
const agree = (amount: RegExp) => page.getByRole('button', { name: amount });
// In English whatever the browser's language, so a date or an amount is written one way.
const show = (ui: React.ReactElement) => render(ui, { wrapper: ({ children }) => <SerupaProvider locale="en-US">{children}</SerupaProvider> });

describe('Patterns/Instalment picker', () => {
  test('the sums: one payment is free and days stay at the month’s end', () => {
    expect(quote(4_200_000, 1)).toEqual({ each: 4_200_000, cost: 0, total: 4_200_000 });
    expect(quote(4_200_000, 6)).toEqual({ each: 784_000, cost: 504_000, total: 4_704_000 });
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(payDays('2026-03-25', 1)).toEqual(['2026-04-24']);
  });

  test('a choice changes what next month comes to, and agreeing says what was agreed', async () => {
    const onAgree = vi.fn<(plan: InstalmentPlan) => unknown>();
    await show(<InstalmentPicker onAgree={onAgree} />);
    await expect.element(page.getByText(/^Including your other plans, you’ll pay Rp\s5,795,000 in April/)).toBeInTheDocument();
    await page.getByRole('radio', { name: /3 monthly payments of Rp\s1,484,000/ }).click();
    await expect.element(page.getByText(/you’ll pay Rp\s3,079,000 in April/)).toBeInTheDocument();
    await agree(/^Confirm plan$/).click();
    await expect.element(page.getByRole('heading', { level: 1, name: 'Your order is confirmed' })).toHaveFocus();
    expect(onAgree).toHaveBeenCalledWith({ months: 3, each: 1_484_000, total: 4_452_000, days: ['2026-04-25', '2026-05-25', '2026-06-25'] });
  });

  test('an order that can’t go through says nothing is owed, and can be tried again', async () => {
    const onAgree = vi.fn<(plan: InstalmentPlan) => unknown>().mockRejectedValueOnce(new Error('offline'));
    await show(<InstalmentPicker owed={{}} onAgree={onAgree} />);
    await agree(/^Confirm plan$/).click();
    await expect.element(page.getByText('The order didn’t go through')).toBeInTheDocument();
    await agree(/^Confirm plan$/).click();
    await expect.element(page.getByRole('heading', { level: 1, name: /order is confirmed/ })).toBeInTheDocument();
  });
});
