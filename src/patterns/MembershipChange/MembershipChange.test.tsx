import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { MembershipChange } from './MembershipChange';
import { demoPlans, totalOf, yearOf } from './membership';

// Membership change: pause, change plan or cancel, what the year comes to, and a way back.
const button = (name: string) => page.getByRole('button', { name });
const title = (name: string) => page.getByRole('heading', { level: 1, name });
const open = (name: string) => page.getByRole('radio', { name, exact: true }).click();
// In English whatever the browser's language, so a date or an amount is written one way.
const show = (ui: React.ReactElement) => render(ui, { wrapper: ({ children }) => <SerupaProvider locale="en-US">{children}</SerupaProvider> });

describe('Patterns/Membership change', () => {
  test('the year: a pause skips its months, a plan changes the price, and a cancel takes nothing', () => {
    const plan = demoPlans[1]!;
    expect(totalOf(yearOf(plan, '2026-04-05'))).toBe(5_400_000);
    expect(yearOf(plan, '2026-04-05', { kind: 'pause', months: 2 }).map((m) => m.state).slice(0, 3)).toEqual(['paused', 'paused', 'on']);
    expect(totalOf(yearOf(plan, '2026-04-05', { kind: 'plan', plan: demoPlans[0]! }))).toBe(3_480_000);
    expect(totalOf(yearOf(plan, '2026-04-05', { kind: 'cancel' }))).toBe(0);
    expect(yearOf(plan, '2026-01-31')[1]!.day).toBe('2026-02-28');
  });

  test('a pause says until when, and can be taken back', async () => {
    const onChange = vi.fn<(change: unknown) => unknown>();
    await show(<MembershipChange onChange={onChange} />);
    await page.getByRole('radio', { name: '2 months' }).click();
    await expect.element(page.getByText(/^Rp\s900,000 less than now/)).toBeInTheDocument();
    await button('Pause until June 5').click();
    await expect.element(title('Paused until June 5')).toHaveFocus();
    await button('Take it back').click();
    await expect.element(title('Your membership')).toHaveFocus();
    expect(onChange.mock.calls).toEqual([[{ kind: 'pause', months: 2 }], [null]]);
  });

  test('a larger plan says it costs more', async () => {
    const onChange = vi.fn<(change: unknown) => unknown>();
    await show(<MembershipChange onChange={onChange} />);
    await open('Change plan');
    await page.getByRole('radio', { name: 'Classes' }).click();
    await expect.element(page.getByText(/^Rp\s2,400,000 more than now/)).toBeInTheDocument();
    await button('Change to Classes').click();
    await expect.element(title('Classes from April 5')).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith({ kind: 'plan', plan: demoPlans[2] });
  });

  test('cancelling is one button, and a failure changes nothing', async () => {
    const onChange = vi.fn<(change: unknown) => unknown>().mockRejectedValueOnce(new Error('offline'));
    await show(<MembershipChange defaultTab="cancel" onChange={onChange} />);
    await button('Cancel my membership').click();
    await expect.element(page.getByText('Nothing has changed')).toBeInTheDocument();
    await button('Cancel my membership').click();
    await expect.element(title('Your membership ends on April 4')).toHaveFocus();
  });
});
