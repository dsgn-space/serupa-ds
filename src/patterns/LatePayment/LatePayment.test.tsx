import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { LatePayment, type LateAnswer } from './LatePayment';

// Late payment: four ways to put a missed payment right, each saying what happens next.
const button = (name: string | RegExp) => page.getByRole('button', { name });
const title = (name: string) => page.getByRole('heading', { level: 1, name });
const choose = (name: string) => page.getByRole('radio', { name }).click();
// In English whatever the browser's language, so a date or an amount is written one way.
const show = (ui: React.ReactElement) => render(ui, { wrapper: ({ children }) => <SerupaProvider locale="en-US">{children}</SerupaProvider> });

describe('Patterns/Late payment', () => {
  test('it says how late and what it costs, and paying it ends it', async () => {
    const onSettle = vi.fn<(answer: LateAnswer) => unknown>();
    await show(<LatePayment onSettle={onSettle} />);
    await expect.element(title('Your phone payment is 4 days late')).toBeInTheDocument();
    await button(/^Pay Rp\s649,000/).click();
    await expect.element(title('Paid, and you’re back on track')).toHaveFocus();
    expect(onSettle).toHaveBeenCalledWith({ kind: 'now', today: 649_000 });
  });

  test('half today says when the other half is', async () => {
    const onSettle = vi.fn<(answer: LateAnswer) => unknown>();
    await show(<LatePayment onSettle={onSettle} />);
    await choose('Pay half today');
    await expect.element(page.getByRole('region', { name: 'What happens next' }).getByText('April 16')).toBeInTheDocument();
    await button(/^Pay Rp\s324,500/).click();
    await expect.element(title('You’re set until April 16')).toBeInTheDocument();
    expect(onSettle).toHaveBeenCalledWith({ kind: 'split', today: 324_500, later: { amount: 324_500, day: '2026-04-16' } });
  });

  test('another day has to be chosen, and the button says which', async () => {
    const onSettle = vi.fn<(answer: LateAnswer) => unknown>();
    await show(<LatePayment onSettle={onSettle} />);
    await choose('Pay on another day');
    await button('Move it').click();
    const day = page.getByRole('textbox', { name: 'Which day?' });
    await expect.element(day).toHaveFocus();
    await expect.element(day).toHaveAccessibleDescription(/Choose a day/);
    expect(onSettle).not.toHaveBeenCalled();
    await day.fill('4/10/2026');
    await userEvent.tab();
    await button('Move it to April 10').click();
    expect(onSettle).toHaveBeenCalledWith({ kind: 'later', today: 0, later: { amount: 649_000, day: '2026-04-10' } });
  });

  test('someone who can’t pay gets a call, and a failure changes nothing', async () => {
    const onSettle = vi.fn<(answer: LateAnswer) => unknown>().mockRejectedValueOnce(new Error('offline'));
    await show(<LatePayment defaultChoice="help" onSettle={onSettle} />);
    await button('Call me').click();
    await expect.element(page.getByText('Nothing has changed')).toBeInTheDocument();
    await button('Call me').click();
    await expect.element(title('We’ll call you tomorrow')).toBeInTheDocument();
  });

  test('the fee stops at its most, and one day is one day', async () => {
    const screen = await show(<LatePayment payment={{ item: 'Phone', amount: 100_000, due: '2026-01-02' }} />);
    await expect.element(button(/^Pay Rp\s130,000/)).toBeInTheDocument();
    await expect.element(page.getByText(/The late fee is Rp\s30,000, and won’t go up\./)).toBeInTheDocument();
    await screen.rerender(<LatePayment payment={{ item: 'Phone', amount: 100_000, due: '2026-04-01' }} />);
    await expect.element(title('Your phone payment is 1 day late')).toBeInTheDocument();
  });
});
