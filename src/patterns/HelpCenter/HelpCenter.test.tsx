import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { HelpCenter, messageProblems } from './HelpCenter';

// A field's own error text, not the copy the polite live region may be saying at the same moment (announce.ts): both
// match getByText, and a locator that finds two fails.
const own = (text: string) => page.getByText(text).elements().filter((e) => !e.closest('[data-srp-announcer], [data-srp-announcer-assertive]'));
const shown = (text: string) => own(text).filter((e) => e.checkVisibility()).length;
const active = () => document.activeElement as HTMLElement;

// Help center: topics as named links, the FAQ, and a message form that names what's missing, survives a failed send
// and says what happens next.
describe('Patterns/Help center', () => {
  test('a message needs a topic and some words, in the order of the form', () => {
    expect(messageProblems({ topic: '', message: '  ' }).map((p) => p.field)).toEqual(['topic', 'message']);
    expect(messageProblems({ topic: 'Billing', message: 'Charged twice' })).toEqual([]);
  });

  test('one main and h1, topics linked by their titles, the questions, and the form last, saying who answers and when', async () => {
    const screen = await render(<HelpCenter email="budi@example.com" replyTime="within two hours" />);
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Help']);
    await expect.element(screen.getByRole('link', { name: 'Billing' })).toHaveAttribute('href', '#help-billing');
    // The copy is in American spelling, like the rest of the library's.
    await expect.element(screen.getByText('Plans, invoices, refunds and canceling.')).toBeVisible();
    expect(screen.getByRole('heading', { level: 3 }).elements().map((h) => h.textContent).slice(0, 4))
      .toEqual(['Getting started', 'Your account', 'Billing', 'Your data']);
    await expect.element(screen.getByRole('button', { name: 'How do I cancel my plan?' })).toBeVisible();
    const h2s = screen.getByRole('heading', { level: 2 }).elements().map((h) => h.textContent);
    expect(h2s.at(-1)).toBe('Write to us');
    expect(document.querySelector('#contact')!.textContent).toContain('answers within two hours, by email to budi@example.com');
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('one search over the topics and the questions says how many match, and points to a person when none do', async () => {
    const screen = await render(<HelpCenter />);
    const search = screen.getByRole('searchbox', { name: 'Search for an answer' });
    const status = () => document.querySelector('main [role="search"] [role="status"]')!.textContent;
    await search.fill('billing');
    await expect.poll(status).toMatch(/^[2٢] results$/);
    expect(screen.getByRole('link', { name: 'Your account' }).elements()).toHaveLength(0);
    await search.fill('mfa');
    await expect.poll(status).toMatch(/^[1١] result$/);
    await expect.element(screen.getByRole('button', { name: 'How do I turn on two-step verification?' })).toBeVisible();
    await search.fill('zebra');
    await expect.poll(status).toContain('Nothing matches “zebra”');
    await screen.getByRole('button', { name: 'Clear', exact: false }).click();
    await expect.poll(status).toBe('');
    expect(screen.getByRole('link', { name: 'Your account' }).elements()).toHaveLength(1);
  });

  test('Send names what\'s missing and focuses it; a fixed problem goes at once', async () => {
    const onSend = vi.fn();
    const screen = await render(<HelpCenter onSend={onSend} />);
    await screen.getByRole('button', { name: 'Send' }).click();
    await expect.poll(() => shown('Choose what your message is about.')).toBe(1);
    await expect.poll(() => shown('Write what happened, or what you’re trying to do.')).toBe(1);
    expect(active().id).toBe('help-topic');
    await screen.getByRole('combobox', { name: /^What is it about/ }).selectOptions('Billing');
    expect(own('Choose what your message is about.')).toHaveLength(0);
    await expect.poll(() => shown('Write what happened, or what you’re trying to do.')).toBe(1);
    expect(onSend).not.toHaveBeenCalled();
  });

  test('a send that fails says so and keeps every word; trying again sends it and says what happens next', async () => {
    let fail = true;
    const onSend = vi.fn(() => (fail ? Promise.reject(new Error('offline')) : Promise.resolve()));
    const screen = await render(<HelpCenter onSend={onSend} />);
    await screen.getByRole('combobox', { name: /^What is it about/ }).selectOptions('Billing');
    await screen.getByRole('textbox', { name: /^Your message/ }).fill('I was charged twice.');
    await screen.getByRole('button', { name: 'Send' }).click();
    await expect.element(screen.getByText(/^Couldn’t send your message./)).toBeVisible();
    await expect.element(screen.getByRole('textbox', { name: /^Your message/ })).toHaveValue('I was charged twice.');
    fail = false;
    await screen.getByRole('button', { name: 'Send' }).click();
    await expect.poll(() => active().textContent).toBe('We got your message');
    expect(onSend.mock.calls.at(-1)).toEqual([{ topic: 'Billing', message: 'I was charged twice.' }]);
    expect(screen.getByRole('textbox', { name: /^Your message/ }).elements()).toHaveLength(0);
  });

  test('it can open on any step: what\'s missing named, a failed send with the words kept, or sent without taking focus', async () => {
    const screen = await render(<HelpCenter failed="empty" initial={{ topic: 'Billing' }} />);
    await expect.poll(() => shown('Write what happened, or what you’re trying to do.')).toBe(1);
    expect(own('Choose what your message is about.')).toHaveLength(0);
    await screen.rerender(<HelpCenter key="send" failed="send" initial={{ topic: 'Billing', message: 'I was charged twice.' }} />);
    await expect.element(screen.getByText(/^Couldn’t send your message./)).toBeVisible();
    await expect.element(screen.getByRole('textbox', { name: /^Your message/ })).toHaveValue('I was charged twice.');
    await screen.rerender(<HelpCenter key="sent" start="sent" email="budi@example.com" />);
    await expect.element(screen.getByRole('heading', { name: 'We got your message' })).toBeVisible();
    expect(document.querySelector('main')!.textContent).toContain('by email to budi@example.com');
    expect(active().textContent).not.toBe('We got your message');
  });

  test('while loading, one placeholder; a failed load says so, with Try again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<HelpCenter loading />);
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading help articles']);
    expect(document.querySelectorAll('main h1')).toHaveLength(1);
    await screen.rerender(<HelpCenter loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load the help articles' })).toBeVisible();
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('HelpCenter: one send at a time', () => {
  test('a second press before the first send settles sends nothing', async () => {
    const onSend = vi.fn(() => new Promise<void>(() => {}));
    const screen = await render(<HelpCenter onSend={onSend} />);
    await screen.getByRole('combobox', { name: /^What is it about/ }).selectOptions('Billing');
    await screen.getByRole('textbox', { name: /^Your message/ }).fill('I was charged twice.');
    const form = (screen.getByRole('button', { name: 'Send' }).element() as HTMLButtonElement).form!;
    form.requestSubmit();
    form.requestSubmit();
    await expect.poll(() => onSend.mock.calls.length).toBe(1);
    await new Promise((r) => setTimeout(r, 50));
    expect(onSend).toHaveBeenCalledTimes(1);
  });
});
