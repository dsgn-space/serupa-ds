import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { OrderHistory, itemWords, matchOrders, type PastOrder } from './OrderHistory';
// The page's digits as Latin ones, so the words read the same in every language the tests run in.
const latin = (t: string | null | undefined) => (t ?? '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x966));

const active = () => document.activeElement as HTMLElement;
const toasted = (text: string) => [...document.querySelectorAll('li')].some((e) => e.textContent?.includes(text) && e.querySelector('button[aria-label="Dismiss"]'));
const heads = () => [...document.querySelectorAll('main h2[data-order-heading]')].map((e) => e.textContent ?? '');
const headings = () => heads().map((t) => t.replace(/^.*, order /, 'Order '));   // the number each ends with
const count = () => document.getElementById('order-count')?.textContent ?? '';
const o = (number: string, state: PastOrder['state'], items: string[]): PastOrder => ({ number, placed: '2025-03-04', total: 10, state, items });
const few = [o('A-1', 'delivered', ['Linen shirt']), o('A-2', 'shipped', ['Clay mug', 'Tea towel']), o('A-3', 'cancelled', ['Linen shirt', 'Notebook', 'Desk lamp', 'Rain jacket'])];

// Order history: orders as a list headed by their state in words and their number, links and buttons named with the order,
// the count said as the search or filter changes, Show more that moves focus to the first new order.
describe('Patterns/Order history', () => {
  test('finding orders, and their items in words', () => {
    expect(matchOrders(few, ' linen ', '').map((x) => x.number)).toEqual(['A-1', 'A-3']);
    expect(matchOrders(few, 'a-2', '').map((x) => x.number)).toEqual(['A-2']);
    expect(matchOrders(few, 'linen', 'cancelled').map((x) => x.number)).toEqual(['A-3']);
    expect(matchOrders(few, '', '')).toHaveLength(3);
    expect([itemWords(['A']), itemWords(['A', 'B']), itemWords(['A', 'B', 'C', 'D'])]).toEqual(['A', 'A and B', 'A, B and 2 more']);
  });

  test('one main and h1, the skip link first, orders headed by their state in words and their number, links named with the order', async () => {
    const screen = await render(<OrderHistory orders={few} />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Orders']);
    expect(heads()).toEqual(['Delivered, order A-1', 'Shipped, order A-2', 'Canceled, order A-3']);
    expect(document.querySelectorAll('main ul > li')[1]?.textContent).toContain('Order A-2');
    expect(document.body.textContent).toContain('Linen shirt, Notebook and');
    expect(screen.getByRole('link', { name: 'View order A-2' }).elements()).toHaveLength(1);
    expect(screen.getByRole('button', { name: /^Buy again/ }).elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Buy again: order A-1', 'Buy again: order A-2']);
    expect(screen.getByRole('search', { name: 'Orders' }).elements()).toHaveLength(1);
    expect(document.getElementById('order-count')?.getAttribute('role')).toBe('status');
  });

  test('searching and filtering say how many match; no match says so, and Clear filters brings every order back', async () => {
    const screen = await render(<OrderHistory orders={few} />);
    await screen.getByRole('searchbox', { name: /^Search orders/ }).fill('linen');
    await expect.poll(headings).toEqual(['Order A-1', 'Order A-3']);
    expect(count()).toMatch(/^\S+ of \S+ orders$/);
    await screen.getByRole('combobox', { name: 'Show' }).selectOptions('shipped');
    await expect.element(screen.getByRole('heading', { level: 2, name: 'No orders match “linen”' })).toBeVisible();
    await screen.getByRole('button', { name: /^Clear filters/ }).click();
    await expect.poll(headings).toEqual(['Order A-1', 'Order A-2', 'Order A-3']);
    expect((document.querySelector('main input[type="search"]') as HTMLInputElement).value).toBe('');
    expect(active()).toBe(document.querySelector('main input[type="search"]'));   // not lost with the button
  });

  test('an order on its way says when it arrives, and Track takes the place of Buy again; its items\u2019 pictures aren\u2019t read', async () => {
    const screen = await render(<OrderHistory orders={[{ number: 'B-1', placed: '2025-12-20', total: 10, state: 'shipped', items: ['Linen shirt'], pictures: ['data:,'], arrives: '2025-12-23', trackHref: '#track' }]} />);
    await expect.element(screen.getByRole('link', { name: 'Track order B-1' })).toHaveAttribute('href', '#track');
    expect(screen.getByRole('button', { name: /^Buy again/ }).elements()).toHaveLength(0);
    expect(document.querySelector('main ul > li')!.textContent).toMatch(/^Arriving .*, order B-1Shipped/);
    expect(document.querySelector('main ul > li img')!.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  test('a new pageSize shows that many at once', async () => {
    const many = Array.from({ length: 4 }, (_, i) => o(`B-${i}`, 'delivered', ['Linen shirt']));
    const screen = await render(<OrderHistory orders={many} pageSize={3} />);
    expect(headings()).toHaveLength(3);
    await screen.rerender(<OrderHistory orders={many} pageSize={2} />);
    expect(headings()).toHaveLength(2);
  });

  test('Show more adds the next orders and puts focus on the first new one', async () => {
    const screen = await render(<OrderHistory pageSize={5} />);
    expect(headings()).toHaveLength(5);
    await screen.getByRole('button', { name: /Show more orders/ }).click();
    await expect.poll(() => headings().length).toBe(10);
    await expect.poll(() => active().textContent).toBe(heads()[5]);
  });

  test('two on one page: Show more focuses the first new order on its own page', async () => {
    const screen = await render(<><OrderHistory pageSize={5} /><OrderHistory pageSize={5} /></>);
    await screen.getByRole('button', { name: /Show more orders/ }).nth(1).click();
    const second = () => document.querySelectorAll('main')[1]!.querySelectorAll('h2[data-order-heading]');
    await expect.poll(() => second().length).toBe(10);
    await expect.poll(() => active()).toBe(second()[5]);
  });

  test('Buy again says what went into the cart, or that it couldn\'t', async () => {
    let ok = true;
    const onBuyAgain = vi.fn(() => (ok ? Promise.resolve() : Promise.reject(new Error('stock'))));
    const screen = await render(<OrderHistory orders={few} onBuyAgain={onBuyAgain} />);
    await screen.getByRole('button', { name: 'Buy again: order A-2' }).click();
    expect(onBuyAgain).toHaveBeenCalledWith('A-2');
    await expect.poll(() => toasted('Added to your cart: Clay mug and Tea towel')).toBe(true);
    ok = false;
    await screen.getByRole('button', { name: 'Buy again: order A-1' }).click();
    await expect.poll(() => toasted('Couldn’t add order A-1 to your cart.')).toBe(true);
  });

  test('no orders yet, loading, and a failed load', async () => {
    const onRetry = vi.fn();
    const screen = await render(<OrderHistory orders={[]} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'No orders yet' })).toBeVisible();
    await screen.rerender(<OrderHistory loading />);
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading orders']);
    await screen.rerender(<OrderHistory loadFailed onRetry={onRetry} />);
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('the search\'s clear button brings every order back; Buy again on a long order counts the rest', async () => {
    const screen = await render(<OrderHistory orders={few} onBuyAgain={() => Promise.resolve()} />);
    await screen.getByRole('searchbox', { name: /^Search orders/ }).fill('mug');
    await expect.poll(headings).toEqual(['Order A-2']);
    await screen.getByRole('button', { name: /^Clear/ }).click();
    await expect.poll(headings).toEqual(['Order A-1', 'Order A-2', 'Order A-3']);
    await screen.rerender(<OrderHistory orders={[{ ...few[2]!, state: 'delivered' }]} onBuyAgain={() => Promise.resolve()} />);
    await screen.getByRole('button', { name: 'Buy again: order A-3' }).click();
    await expect.poll(() => toasted('Added to your cart: Linen shirt, Notebook and')).toBe(true);
  });
});

describe('OrderHistory: a second press before the first send settles sends nothing', () => {
  const twice = (l: { element: () => Element }) => { const b = l.element() as HTMLElement; b.click(); b.click(); };
  test('pressing Buy again twice adds the order once', async () => {
    const onBuyAgain = vi.fn((..._a: unknown[]) => new Promise<never>(() => {}));
    const screen = await render(<OrderHistory orders={few} onBuyAgain={onBuyAgain} />);
    twice(screen.getByRole('button', { name: 'Buy again: order A-2' }));
    await expect.poll(() => onBuyAgain.mock.calls.length).toBe(1);
    await new Promise((r) => setTimeout(r, 50));
    expect(onBuyAgain).toHaveBeenCalledTimes(1);
  });

  test('two orders bought again at once both show they are busy until each is done', async () => {
    const done: Record<string, () => void> = {};
    const screen = await render(<OrderHistory orders={few} onBuyAgain={(n: string) => new Promise<void>((ok) => { done[n] = ok; })} />);
    const one = screen.getByRole('button', { name: 'Buy again: order A-1' }).element() as HTMLButtonElement;
    const two = screen.getByRole('button', { name: 'Buy again: order A-2' }).element() as HTMLButtonElement;
    one.click(); two.click();
    await new Promise((r) => setTimeout(r, 30));
    const both = [one.getAttribute('aria-busy'), two.getAttribute('aria-busy')];
    done['A-1']!();
    await new Promise((r) => setTimeout(r, 30));
    expect([both, two.getAttribute('aria-busy')]).toEqual([['true', 'true'], 'true']);
  });

  test('one order is counted as one order', async () => {
    const screen = await render(<OrderHistory orders={[o('A-1', 'delivered', ['Mug'])]} />);
    expect(latin(count())).toBe('1 order');
    await screen.unmount();
  });
});
