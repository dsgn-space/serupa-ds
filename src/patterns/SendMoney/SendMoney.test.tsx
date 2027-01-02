import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { SendMoney, amountProblem, transferQuote } from './SendMoney';

const active = () => document.activeElement as HTMLElement;
const alertText = () => [...document.querySelectorAll('[role="alert"]')].map((e) => e.textContent).join(' ');
const norm = (t: string | null | undefined) => (t ?? '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/٫/g, '.').replace(/٬/g, ',');
const h1 = () => document.querySelector('h1')?.textContent;
type Screen = Awaited<ReturnType<typeof render>>;
const fill = (screen: Screen, n: string) => screen.getByRole('spinbutton', { name: /^You send/ }).fill(n);
const next = (screen: Screen) => screen.getByRole('button', { name: 'Continue' }).click();

// Send money: recipient, amount, review, sent. One h1 a step that takes focus, the quote following the amount, and
// nothing sent before the review.
describe('Patterns/Send money', () => {
  test('the quote, and what\'s wrong with an amount', () => {
    expect(transferQuote(100, 0.92, { rate: 0.005, min: 1 })).toEqual({ fee: 1, total: 101, receives: 92 });
    expect(transferQuote(1000, 7.12, { rate: 0.005, min: 1 })).toEqual({ fee: 5, total: 1005, receives: 7120 });
    expect(transferQuote(0, 1, { rate: 0.005, min: 1 }).fee).toBe(0);
    expect(amountProblem(null, 0, 100)).toBe('Enter an amount.');
    expect(amountProblem(100, 101, 100)).toBe('The total with fees is more than your 100 balance.');
    expect(amountProblem(50, 51, 100)).toBeUndefined();
  });

  test('first, the recipients: one main and h1, the skip link first, search filters and says when nobody matches', async () => {
    const screen = await render(<SendMoney />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    expect([document.querySelectorAll('main').length, h1()]).toEqual([1, 'Who are you sending money to?']);
    const list = screen.getByRole('list', { name: 'Recipients' });
    expect(list.getByRole('button').elements()).toHaveLength(3);
    const search = screen.getByRole('searchbox', { name: 'Search recipients' });
    await search.fill('sparkasse');
    await expect.poll(() => list.getByRole('button').elements().length).toBe(1);
    await expect.element(screen.getByRole('status').filter({ hasText: /recipient/ })).toBeInTheDocument();
    await search.fill('nobody');
    await expect.element(screen.getByRole('heading', { name: 'No recipients found' })).toBeVisible();
    await screen.getByRole('button', { name: 'Clear search' }).click();
    await expect.poll(() => list.getByRole('button').elements().length).toBe(3);
  });

  test('an amount that can\'t be sent says why on the field, which takes focus', async () => {
    const onSend = vi.fn();
    const screen = await render(<SendMoney defaultTo="lena" onSend={onSend} />);
    expect(norm(document.body.textContent)).toMatch(/1[.,]?240[.,]50\D*available/);
    await next(screen);
    await expect.element(screen.getByText('Enter an amount.')).toBeVisible();
    expect(active().id).toBe('send-amount');
    await fill(screen, '2000');
    await next(screen);
    await expect.element(screen.getByText(/The total with fees is more than your/)).toBeVisible();
    expect(h1()).toBe('Send money to Lena Vogel');
    expect(onSend).not.toHaveBeenCalled();
  });

  test('the whole way: the quote follows, going back keeps everything, a failed send stays put, then it\'s on its way', async () => {
    const onSend = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined);
    const screen = await render(<SendMoney onSend={onSend} />);
    await screen.getByRole('button', { name: /^Lena Vogel/ }).click();
    await expect.poll(() => active().textContent).toBe('Send money to Lena Vogel');
    await fill(screen, '100');
    await expect.poll(() => norm(document.getElementById('send-quote')!.textContent)).toMatch(/Lena Vogel gets .*92/);
    await screen.getByRole('textbox', { name: /^Reference/ }).fill('Rent');
    await next(screen);
    await expect.poll(() => active().textContent).toBe('Review your transfer');
    expect(norm(document.body.textContent)).toMatch(/Lena Vogel gets.*92/);
    await screen.getByRole('button', { name: 'Edit amount' }).click();
    await expect.poll(() => active().textContent).toBe('Send money to Lena Vogel');
    expect((screen.getByRole('textbox', { name: /^Reference/ }).element() as HTMLInputElement).value).toBe('Rent');
    await screen.getByRole('button', { name: /Recipient/ }).click();
    await expect.poll(h1).toBe('Who are you sending money to?');
    await screen.getByRole('button', { name: /^Lena Vogel/ }).click();
    await next(screen);
    await screen.getByRole('button', { name: 'Change recipient' }).click();
    await screen.getByRole('button', { name: /^Lena Vogel/ }).click();
    await next(screen);
    await screen.getByRole('button', { name: /^Send / }).click();
    await expect.poll(alertText).toContain('No money was sent.');
    expect(h1()).toBe('Review your transfer');
    await screen.getByRole('button', { name: /^Send / }).click();
    await expect.poll(() => norm(active().textContent)).toMatch(/92.* is on its way to Lena Vogel/);
    expect(onSend).toHaveBeenLastCalledWith({ to: 'lena', amount: 100, fee: 1, receives: 92, reference: 'Rent' });
    await screen.getByRole('button', { name: 'Make another transfer' }).click();
    await expect.poll(() => active().textContent).toBe('Who are you sending money to?');
  });

  test('a double press of Send sends one transfer', async () => {
    const onSend = vi.fn(() => new Promise<void>(() => {}));
    const screen = await render(<SendMoney defaultTo="lena" defaultAmount={100} onSend={onSend} />);
    await next(screen);
    const button = screen.getByRole('button', { name: /^Send / }).element() as HTMLButtonElement;
    button.click();
    button.click();
    await expect.poll(() => onSend.mock.calls.length).toBe(1);
  });

  test('a recipient who leaves the list during the review takes it back to the choice, never to a receipt', async () => {
    const all = [
      { id: 'dewi', name: 'Dewi Lestari', bank: 'Bank Mandiri', currency: 'IDR', rate: 15890, arrives: 'Today' },
      { id: 'lena', name: 'Lena Vogel', bank: 'Sparkasse', currency: 'EUR', rate: 0.92, arrives: 'Tomorrow' },
    ];
    const screen = await render(<SendMoney recipients={all} defaultTo="lena" defaultAmount={100} />);
    await next(screen);
    await expect.poll(h1).toBe('Review your transfer');
    await screen.rerender(<SendMoney recipients={[all[0]!]} defaultTo="lena" defaultAmount={100} />);
    await expect.poll(h1).toBe('Who are you sending money to?');
  });

  test('to rupiah, what arrives is whole rupiah, as it is shown (rupiah isn\'t paid in cents)', async () => {
    expect(transferQuote(12.34, 15890, { rate: 0.005, min: 1 }, { from: 2, to: 0 }).receives).toBe(196083);
    const onSend = vi.fn((_t: { receives: number }) => Promise.resolve());
    const screen = await render(<SendMoney defaultTo="dewi" onSend={onSend} />);
    await fill(screen, '12.34');
    await next(screen);
    await screen.getByRole('button', { name: /^Send / }).click();
    await expect.poll(() => onSend.mock.calls.length).toBe(1);
    expect(onSend.mock.calls[0]![0].receives).toBe(196083);
  });
});
