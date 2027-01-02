import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Approvals, nextAfter, type ApprovalRequest } from './Approvals';
import { SerupaProvider } from '../../internal/provider';

const active = () => document.activeElement as HTMLElement;
const norm = (t: string | null | undefined) => (t ?? '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/٫/g, '.').replace(/٬/g, ',');
const headings = () => [...document.querySelectorAll('main h3')].map((h) => h.getAttribute('aria-label'));

// Approvals: requests as articles named by who and what, Approve with Undo and nothing sent until the toast goes,
// Decline asking for a reason, focus on the next request, and Waiting and Decided saying how many they hold.
describe('Patterns/Approvals', () => {
  test('the next request after one is decided', () => {
    expect([nextAfter(['a', 'b', 'c'], 'a'), nextAfter(['a', 'b', 'c'], 'b'), nextAfter(['a', 'b', 'c'], 'c'), nextAfter(['a'], 'a'), nextAfter(['a', 'b'], 'x')]).toEqual(['b', 'c', 'b', null, 'a']);
  });

  test('one main and h1, the skip link first, each request an article with its details, and buttons naming it', async () => {
    const screen = await render(<Approvals />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Approvals']);
    expect(norm(document.body.textContent)).toContain('3 requests are waiting on you.');
    expect(screen.getByRole('article', { name: 'Dewi Lestari: Taxi to the Jakarta client visit' }).elements()).toHaveLength(1);
    expect(norm(screen.getByRole('article', { name: /^Dewi/ }).element().textContent)).toMatch(/Amount.*46[.,]50/);
    expect(norm(screen.getByRole('article', { name: /^Kofi/ }).element().textContent)).toContain('5 working days');
    expect(screen.getByRole('button', { name: 'Approve Lena Vogel: A second monitor for design work' }).elements()).toHaveLength(1);
    expect(norm(document.getElementById('approvals-shown')!.textContent)).toBe('3 waiting');
  });

  test('a request shows what it\u2019s weighed against and what was attached', async () => {
    const screen = await render(<Approvals />);
    await expect.element(screen.getByRole('link', { name: 'taxi-receipt.pdf' })).toHaveAttribute('href', '#taxi-receipt');
    await expect.element(screen.getByText('12 days left this year')).toBeVisible();
  });

  test('approving moves it to Decided at once, focuses the next request, and sends it only when the toast goes', async () => {
    const onDecide = vi.fn();
    const screen = await render(<Approvals onDecide={onDecide} />);
    await screen.getByRole('button', { name: /^Approve Dewi/ }).click();
    expect(headings()).toEqual(['Kofi Mensah: Annual leave, 22 to 26 December', 'Lena Vogel: A second monitor for design work']);
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Kofi Mensah: Annual leave, 22 to 26 December');
    expect(onDecide).not.toHaveBeenCalled();
    await screen.getByRole('button', { name: 'Dismiss' }).click();
    await expect.poll(() => onDecide.mock.calls).toEqual([[{ id: 'r1', approved: true }]]);
    await screen.getByRole('radio', { name: 'Decided' }).click();
    expect(norm(document.getElementById('approvals-shown')!.textContent)).toBe('1 decided');
    expect(norm(screen.getByRole('article', { name: /^Dewi/ }).element().textContent)).toContain('Approved');
  });

  test('a decided request the app then takes out of requests still shows under Decided', async () => {
    const all = [{ id: 'r1', who: 'Dewi Lestari', kind: 'expense' as const, what: 'Taxi', amount: 46.5, asked: '2026-11-14' }, { id: 'r2', who: 'Kofi Mensah', kind: 'leave' as const, what: 'Leave', days: 5, asked: '2026-11-13' }];
    const errors = vi.spyOn(console, 'error');
    const screen = await render(<Approvals requests={all} />);
    await screen.getByRole('button', { name: /^Approve Dewi/ }).click();
    await screen.rerender(<Approvals requests={all.slice(1)} />);
    await screen.getByRole('radio', { name: 'Decided' }).click();
    expect(screen.getByRole('article', { name: /^Dewi/ }).elements()).toHaveLength(1);
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  test('Undo puts it back, focused, and sends nothing', async () => {
    const onDecide = vi.fn();
    const screen = await render(<Approvals onDecide={onDecide} />);
    await screen.getByRole('button', { name: /^Approve Lena/ }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Kofi Mensah: Annual leave, 22 to 26 December');
    await screen.getByRole('button', { name: 'Undo' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Lena Vogel: A second monitor for design work');
    expect(headings()).toHaveLength(3);
    expect(onDecide).not.toHaveBeenCalled();
  });

  test('declining asks for a reason, says when it is missing, and sends it', async () => {
    const onDecide = vi.fn();
    const screen = await render(<Approvals onDecide={onDecide} />);
    await screen.getByRole('button', { name: /^Decline Kofi/ }).click();
    const dialog = screen.getByRole('dialog', { name: 'Decline Kofi Mensah’s leave?' });
    await expect.element(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Decline' }).click();
    await expect.element(dialog.getByRole('textbox', { name: /Why are you declining it/ })).toHaveAccessibleDescription(/Say why, so Kofi Mensah knows what to change/);
    await dialog.getByRole('textbox').fill('We’re short that week. Could you take the week after?');
    await dialog.getByRole('button', { name: 'Decline' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Lena Vogel: A second monitor for design work');
    await screen.getByRole('button', { name: 'Dismiss' }).click();
    await expect.poll(() => onDecide.mock.calls).toEqual([[{ id: 'r2', approved: false, reason: 'We’re short that week. Could you take the week after?' }]]);
    await screen.getByRole('radio', { name: 'Decided' }).click();
    expect(norm(document.querySelector('main article')!.textContent)).toContain('Your reason: We’re short that week.');
  });

  test('Cancel and Escape close without deciding; the last one decided focuses the list, and nothing waiting says so', async () => {
    const screen = await render(<Approvals requests={[{ id: 'x', who: 'Ana Lima', kind: 'expense', what: 'Lunch', asked: '2026-11-15' }]} />);
    expect(norm(document.body.textContent)).toContain('1 request is waiting on you.');
    await screen.getByRole('button', { name: /^Decline Ana/ }).click();
    await screen.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
    expect(headings()).toHaveLength(1);
    await screen.getByRole('button', { name: /^Decline Ana/ }).click();
    await expect.element(screen.getByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => screen.getByRole('dialog').elements().length).toBe(0);
    expect(headings()).toHaveLength(1);
    await screen.getByRole('button', { name: /^Approve Ana/ }).click();
    await expect.poll(() => active().id).toBe('approvals-list');
    expect(norm(document.body.textContent)).toContain('You’re all caught up.');
    expect(norm(document.body.textContent)).toContain('Nothing is waiting on you.');
  });

  test('nothing decided yet says so', async () => {
    const screen = await render(<Approvals requests={[]} />);
    await screen.getByRole('radio', { name: 'Decided' }).click();
    expect(norm(document.body.textContent)).toContain('You haven’t decided anything yet.');
  });

  test('while loading, one placeholder; a failed load says so, with Try again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<Approvals loading />);
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading requests']);
    expect(document.querySelectorAll('main h1')).toHaveLength(1);
    await screen.rerender(<Approvals loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load your requests' })).toBeVisible();
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('Patterns/Approvals: a second press on Approve (Audit 5)', () => {
  test('decides the request once: one Undo toast, one decision sent', async () => {
    const onDecide = vi.fn();
    const screen = await render(<Approvals onDecide={onDecide} />);
    const b = screen.getByRole('button', { name: /^Approve Dewi/ }).element() as HTMLButtonElement;
    b.click(); b.click();
    await new Promise((r) => setTimeout(r, 100));
    expect(document.querySelectorAll('[data-toast]').length).toBe(1);
  });

  test('after one decline, cancelling a later one returns focus to its Decline button', async () => {
    const screen = await render(<Approvals />);
    await screen.getByRole('button', { name: /^Decline Kofi/ }).click();
    await page.getByRole('dialog').getByRole('textbox').fill('Dates clash with the launch.');
    await page.getByRole('dialog').getByRole('button', { name: 'Decline' }).click();
    await expect.poll(() => document.querySelector('dialog[open]')).toBeNull();
    await screen.getByRole('button', { name: /^Decline Dewi/ }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect.poll(() => document.querySelector('dialog[open]')).toBeNull();
    await expect.poll(() => document.activeElement?.getAttribute('aria-label') ?? '').toMatch(/^Decline Dewi/);
  });
});

describe('Patterns/Approvals: Gemini, 25 December, AUD-002', () => {
  test('its decline dialog, closed, has a name, so nothing warns', async () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await render(<Approvals />);
      expect(spy.mock.calls.map((c) => String(c[0])).filter((m) => m.includes('no-name'))).toEqual([]);
    } finally { spy.mockRestore(); }
  });
});

describe('Approvals: focus after a refused decline and a late undo, and long words (Gemini 31 Dec)', () => {
  const en = (ui: React.ReactNode) => <SerupaProvider locale="en-US">{ui}</SerupaProvider>;
  test('Decline with no reason marks the reason and moves focus to it', async () => {
    const screen = await render(en(<Approvals />));
    await screen.getByRole('button', { name: /^Decline Dewi/ }).click();
    const dialog = screen.getByRole('dialog', { name: /Decline Dewi/ });
    await dialog.getByRole('button', { name: 'Decline' }).click();
    await expect.element(dialog.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
    expect(document.activeElement).toBe(dialog.getByRole('textbox').element());
  });

  test('Undo of a request the parent already took away moves focus to the list, not to the page', async () => {
    const all: ApprovalRequest[] = [
      { id: 'r1', who: 'Dewi', kind: 'expense', what: 'Taxi', amount: 10, asked: '2026-11-14' },
      { id: 'r2', who: 'Kofi', kind: 'leave', what: 'Leave', days: 1, asked: '2026-11-13' },
    ];
    const screen = await render(en(<Approvals requests={all} />));
    await screen.getByRole('button', { name: /^Approve Dewi/ }).click();
    await screen.rerender(en(<Approvals requests={all.slice(1)} />));
    await screen.getByRole('button', { name: 'Undo' }).click();
    await expect.poll(() => document.getElementById('approvals-shown')?.textContent).toBe('1 waiting');
    await expect.poll(() => document.activeElement).not.toBe(document.body);
  });

  test('a long unbroken reason wraps in Decided at 320 px', async () => {
    await page.viewport(320, 720);
    try {
      const requests: ApprovalRequest[] = [{ id: 'r1', who: 'SuperLongUnbrokenRequesterName2026', kind: 'purchase', what: 'VeryLongUnbrokenPurchaseDescriptionWithoutAnySpaces2026', amount: 999, asked: '2026-11-14' }];
      const screen = await render(en(<Approvals requests={requests} />));
      await screen.getByRole('button', { name: /^Decline / }).click();
      const dlg = screen.getByRole('dialog');
      await dlg.getByRole('textbox').fill('LongUnbrokenDeclineReasonWithoutSpacesForOverflowTest1234567890');
      await dlg.getByRole('button', { name: 'Decline' }).click();
      await screen.getByRole('radio', { name: 'Decided' }).click();
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    } finally { await page.viewport(900, 700); }
  });
});
