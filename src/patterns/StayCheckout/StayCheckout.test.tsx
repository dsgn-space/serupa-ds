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
  await page.getByRole('textbox', { name: /Your name/ }).fill('Ana Putri');
  await page.getByRole('textbox', { name: /Email/ }).fill('ana@example.com');
};

describe('Patterns/Booking checkout', () => {
  test('the button says the total, paying now takes the discount off, and onBook gets it all', async () => {
    const onBook = vi.fn(() => 'AB-12'), onBack = vi.fn();
    await render(<Page onBook={onBook} onBack={onBack} />);
    await button('Back').click();
    expect(onBack).toHaveBeenCalled();
    await expect.element(button(/^Book for Rp.3,300,000$/)).toBeInTheDocument();
    await expect.element(page.getByRole('radio', { name: /When you arrive/ })).toHaveAccessibleDescription('Cancel for free until Sat, Mar 14. No card needed now.');
    await page.getByRole('radio', { name: /^Now/ }).click();
    await fill();
    await page.getByRole('textbox', { name: /Anything we should know/ }).fill('Late');
    await button(/^Book and pay Rp.2,970,000$/).click();
    await expect.element(page.getByRole('heading', { level: 1, name: 'See you on Monday, March 16' })).toHaveFocus();
    await expect.element(page.getByText('AB-12')).toBeInTheDocument();
    await expect.element(page.getByText('This booking can’t be refunded.')).toBeInTheDocument();
    expect(onBook).toHaveBeenCalledWith({ rate: 'prepaid', total: 2_970_000, name: 'Ana Putri', email: 'ana@example.com', request: 'Late' });
  });

  test('a missing name and half an email are said in a summary, and go as they’re fixed', async () => {
    const onBook = vi.fn();
    await render(<Page onBook={onBook} />);
    await page.getByRole('textbox', { name: /Email/ }).fill('ana@');
    await button(/^Book for/).click();
    await expect.element(page.getByRole('link', { name: 'Enter your name.' })).toBeInTheDocument();
    await expect.element(page.getByRole('link', { name: 'Enter a whole email address, like ana@example.com.' })).toBeInTheDocument();
    await page.getByRole('textbox', { name: /Your name/ }).fill('Ana');
    await expect.element(page.getByRole('link', { name: 'Enter your name.' })).not.toBeInTheDocument();
    expect(onBook).not.toHaveBeenCalled();
  });

  test('a booking that fails keeps what was typed and says nothing was charged', async () => {
    await render(<Page onBook={() => Promise.reject(new Error('full'))} />);
    await fill();
    await button(/^Book for/).click();
    await expect.element(page.getByText(/nothing was charged/)).toBeInTheDocument();
    await expect.element(page.getByRole('textbox', { name: /Your name/ })).toHaveValue('Ana Putri');
  });
});
