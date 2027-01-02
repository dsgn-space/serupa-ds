import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { WhatsNew, byMonth } from './WhatsNew';

const active = () => document.activeElement as HTMLElement;
const articles = () => [...document.querySelectorAll('article h3')].map((h) => h.textContent);

// What's new: months as headings, each change an article named by its heading, kinds in words, what's new since your
// last visit marked, the filter's count in a status, and Show older updates moving focus to what it adds.
describe('Patterns/What’s new', () => {
  test('changes by month, newest first', () => {
    const c = (id: string, date: string) => ({ id, date, kind: 'new' as const, title: id, body: '' });
    expect(byMonth([c('a', '2026-01-05'), c('b', '2026-02-01'), c('c', '2026-01-20')]).map((g) => [g.month, g.changes.map((x) => x.id)]))
      .toEqual([['2026-02', ['b']], ['2026-01', ['c', 'a']]]);
  });

  test('one main and h1, the skip link first, months as headings and changes as named articles, the new ones marked', async () => {
    const screen = await render(<WhatsNew />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'What’s new']);
    expect(document.querySelectorAll('h2')).toHaveLength(2);
    expect(screen.getByRole('article', { name: 'Dark mode' }).elements()).toHaveLength(1);
    expect(screen.getByRole('img', { name: 'New since your last visit' }).elements()).toHaveLength(2);
    // The pictures show what the words say: nothing in them is read or focused.
    expect(document.querySelectorAll('article [aria-hidden="true"][inert]')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Copy link' }).elements()).toHaveLength(0);
    expect(screen.getByRole('link', { name: 'Try it: Dark mode' }).elements()).toHaveLength(1);
  });

  test('Show older updates moves focus to the first change it adds, and goes once there are none left', async () => {
    const screen = await render(<WhatsNew />);
    await screen.getByRole('button', { name: 'Show older updates' }).click();
    await expect.poll(() => active().textContent).toBe('Pasting a list makes one card per line again');
    expect(articles()).toHaveLength(7);
    expect(screen.getByRole('button', { name: 'Show older updates' }).elements()).toHaveLength(0);
  });

  test('all seen marks nothing', async () => {
    const screen = await render(<WhatsNew lastSeen="2026-03-31" />);
    expect(screen.getByRole('img', { name: 'New since your last visit' }).elements()).toHaveLength(0);
  });

  test('while loading, one placeholder; a failed load says so, with Try again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<WhatsNew loading />);
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading what’s new']);
    expect(document.querySelectorAll('main h1')).toHaveLength(1);
    await screen.rerender(<WhatsNew loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load what’s new' })).toBeVisible();
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('WhatsNew: Gemini, 25 December', () => {
  const months = () => document.querySelectorAll('main h2').length;

  test('BUG-007: months of 0 or less shows one month, and Show older updates adds one each press', async () => {
    const screen = await render(<WhatsNew months={0} />);
    expect(months()).toBe(1);
    await screen.getByRole('button', { name: 'Show older updates' }).click();
    await expect.poll(months).toBe(2);
  });

  test('BUG-012: no changes at all says so', async () => {
    const screen = await render(<WhatsNew changes={[]} />);
    await expect.element(screen.getByText('No updates yet.')).toBeVisible();
    expect(screen.getByRole('article').elements()).toHaveLength(0);
  });

  test('BUG-013: a new months prop shows that many months at once', async () => {
    const screen = await render(<WhatsNew months={1} />);
    expect(months()).toBe(1);
    await screen.rerender(<WhatsNew months={2} />);
    expect(months()).toBe(2);
  });

  test('BUG-014: a change from later on the day of the last visit is not new', async () => {
    const screen = await render(<WhatsNew lastSeen="2026-03-12" changes={[{ id: 'x', date: '2026-03-12T15:30:00Z', kind: 'new', title: 'Same day', body: 'A change.' }]} />);
    await expect.element(screen.getByRole('article', { name: 'Same day' })).toBeVisible();
    expect(screen.getByRole('img', { name: 'New since your last visit' }).elements()).toHaveLength(0);
  });
});
