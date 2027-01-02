import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { LoanReview, type LoanAnswer } from './LoanReview';
import { affordable, affordableOne, lateElsewhere, nextStep, paperMissing, shareOf, tooMuch } from './loanSums';

// Loan application review: the amount that fits, an answer that can be taken back, and a no that shows its letter.
const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const heading = (name: string | RegExp) => page.getByRole('heading', { name });
// In English whatever the browser's language, so a date or an amount is written one way.
const show = (ui: React.ReactElement) => render(ui, { wrapper: ({ children }) => <SerupaProvider locale="en-US">{children}</SerupaProvider> });

describe('Patterns/Loan application review', () => {
  test('the sums: the most that fits stays under the limit, and nothing fits without an income', () => {
    expect(affordable(tooMuch)).toBe(15_500_000);
    expect(shareOf(tooMuch, 15_500_000)).toBeLessThanOrEqual(0.35);
    expect(shareOf(tooMuch, 16_000_000)).toBeGreaterThan(0.35);
    expect(nextStep(affordableOne)).toEqual({ kind: 'approve', amount: 12_000_000 });
    expect(nextStep({ ...affordableOne, income: 0 })).toEqual({ kind: 'no' });
  });

  test('the amount that fits is ready to offer, more than that says why not, and the answer can be taken back', async () => {
    const onAnswer = vi.fn<(answer: LoanAnswer | null) => unknown>();
    await show(<LoanReview onAnswer={onAnswer} />);
    const slider = page.getByRole('slider', { name: 'How much to lend' });
    (slider.element() as HTMLElement).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.element(button(/^Offer Rp\s16,000,000/)).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard('{ArrowLeft}');
    await button(/^Offer Rp\s15,500,000/).click();
    await expect.element(heading(/You’re lending Rp\s15,500,000/)).toHaveFocus();
    await button('Take it back').click();
    await expect.element(heading('Your answer')).toHaveFocus();
    expect(onAnswer.mock.calls).toEqual([[{ kind: 'yes', amount: 15_500_000 }], [null]]);
  });

  test('a no shows the letter, needs a reason, and sends the reasons the customer reads', async () => {
    const onAnswer = vi.fn<(answer: LoanAnswer | null) => unknown>();
    await show(<LoanReview application={lateElsewhere} onAnswer={onAnswer} />);
    await expect.element(page.getByRole('slider')).not.toBeInTheDocument();
    await button('Say no').click();
    const dialog = page.getByRole('dialog', { name: 'Say no to Joko Susilo' });
    await expect.element(dialog.getByText(/more than 30 days late/)).toBeInTheDocument();
    const reasons = dialog.getByRole('checkbox');
    for (const box of reasons.elements()) if ((box as HTMLInputElement).checked || box.getAttribute('aria-checked') === 'true') await userEvent.click(box);
    await dialog.getByRole('button', { name: 'Say no' }).click();
    await expect.element(dialog.getByText(/Choose at least one reason/)).toBeInTheDocument();
    await dialog.getByRole('checkbox', { name: 'Past payments' }).click();
    await dialog.getByRole('button', { name: 'Say no' }).click();
    await expect.element(heading('You said no')).toHaveFocus();
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'no', reasons: [expect.stringContaining('another lender')] });
  });

  test('a no can be given up, and a missing paper is asked for', async () => {
    const onAnswer = vi.fn<(answer: LoanAnswer | null) => unknown>();
    const screen = await show(<LoanReview onAnswer={onAnswer} />);
    await button('Say no').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await button('Say no').click();
    await expect.element(page.getByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await screen.rerender(<LoanReview application={paperMissing} onAnswer={onAnswer} />);
    await button('Ask for a new February payslip').click();
    await expect.element(heading('You asked for a new February payslip')).toBeInTheDocument();
    expect(onAnswer).toHaveBeenCalledWith({ kind: 'ask', missing: 'February payslip' });
  });

  test('an answer that can’t be saved is taken back and says so', async () => {
    await show(<LoanReview application={affordableOne} onAnswer={() => Promise.reject(new Error('offline'))} />);
    await button(/^Lend Rp\s12,000,000/).click();
    await expect.element(page.getByText('Your answer wasn’t saved').first()).toBeInTheDocument();
    await expect.element(button(/^Lend Rp\s12,000,000/)).toBeInTheDocument();
  });
});
