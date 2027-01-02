import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { StayCheckout } from './StayCheckout';

// Booking checkout: the bill's total is the button's, both ways to pay say their terms, and a failure keeps the form.
const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const Page = (props: React.ComponentProps<typeof StayCheckout>) => <SerupaProvider locale="en-US"><StayCheckout {...props} /></SerupaProvider>;
const fill = async () => {
  await page.getByRole('textbox', { name: /Full name/ }).fill('Ana Putri');
  await page.getByRole('textbox', { name: /Email/ }).fill('ana@example.com');
};

describe('Patterns/Booking checkout', () => {
  test('the page says the total, paying now takes the discount off, and onBook gets it all', async () => {
    const onBook = vi.fn(() => 'AB-12'), onBack = vi.fn();
    await render(<Page onBook={onBook} onBack={onBack} />);
    await button('Back').click();
    expect(onBack).toHaveBeenCalled();
    await expect.element(button('Confirm booking')).toBeInTheDocument();
    await expect.element(page.getByRole('radio', { name: /at the hotel$/ })).toHaveAccessibleDescription('Free cancellation until Sat, Mar 14. No payment needed today.');
    await page.getByRole('radio', { name: / now$/ }).click();
    await fill();
    await page.getByRole('textbox', { name: /Special requests/ }).fill('Late');
    await button(/^Confirm and pay Rp.2,970,000$/).click();
    await expect.element(page.getByRole('heading', { level: 1, name: 'Your booking is confirmed' })).toHaveFocus();
    await expect.element(page.getByText('AB-12')).toBeInTheDocument();
    await expect.element(page.getByText('Non-refundable')).toBeInTheDocument();
    expect(onBook).toHaveBeenCalledWith({ rate: 'prepaid', total: 2_970_000, name: 'Ana Putri', email: 'ana@example.com', request: 'Late' });
  });

  test('a missing name and half an email are said in a summary, and go as they’re fixed', async () => {
    const onBook = vi.fn();
    await render(<Page onBook={onBook} />);
    await page.getByRole('textbox', { name: /Email/ }).fill('ana@');
    await button('Confirm booking').click();
    await expect.element(page.getByRole('link', { name: 'Enter your name.' })).toBeInTheDocument();
    await expect.element(page.getByRole('link', { name: 'Enter a whole email address, like ana@example.com.' })).toBeInTheDocument();
    await page.getByRole('textbox', { name: /Full name/ }).fill('Ana');
    await expect.element(page.getByRole('link', { name: 'Enter your name.' })).not.toBeInTheDocument();
    expect(onBook).not.toHaveBeenCalled();
  });

  test('a booking that fails keeps what was typed and says nothing was charged', async () => {
    await render(<Page onBook={() => Promise.reject(new Error('full'))} />);
    await fill();
    await button('Confirm booking').click();
    await expect.element(page.getByText(/nothing was charged/)).toBeInTheDocument();
    await expect.element(page.getByRole('textbox', { name: /Full name/ })).toHaveValue('Ana Putri');
  });
});
