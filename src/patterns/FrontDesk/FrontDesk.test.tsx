import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { FrontDesk, type FrontDeskChange } from './FrontDesk';
import { demoArrivals } from './frontDeskDemo';

// Front desk: a step happens at once and can be undone, focus stays in the list, and a room that isn't ready has a way on.
const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const list = (name: string) => page.getByRole('region', { name });
const part = (fields: object) => expect.objectContaining(fields) as unknown;
// In English whatever the browser's language, so a date or an amount is written one way.
const show = (ui: React.ReactElement) => render(ui, { wrapper: ({ children }) => <SerupaProvider locale="en-US">{children}</SerupaProvider> });

describe('Patterns/Front desk', () => {
  test('checking in takes the guest off the list, passes focus on, and is sent', async () => {
    const onChange = vi.fn<(change: FrontDeskChange) => unknown>();
    await show(<FrontDesk onChange={onChange} />);
    await button('Check in Chen Wei').click();
    await expect.element(button('Check in Chen Wei')).not.toBeInTheDocument();
    await expect.element(list('Arriving').getByText('2 of 6 checked in')).toBeInTheDocument();
    await expect.poll(() => document.activeElement?.textContent).toBe('Move to 104');
    expect(onChange).toHaveBeenCalledWith({ kind: 'check-in', undo: false, arrival: part({ guest: 'Chen Wei', done: true }) });
  });

  test('Undo puts a step back and is sent as one', async () => {
    const onChange = vi.fn<(change: FrontDeskChange) => unknown>();
    await show(<FrontDesk onChange={onChange} />);
    await button('Check out Sari Dewi').click();
    await expect.element(button('Check out Sari Dewi')).not.toBeInTheDocument();
    await button('Undo').click();
    await expect.element(button('Check out Sari Dewi')).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith({ kind: 'check-out', undo: true, departure: part({ guest: 'Sari Dewi' }) });
  });

  test('a step that can’t be saved goes back and says so', async () => {
    await show(<FrontDesk onChange={() => Promise.reject(new Error('offline'))} />);
    await button('Check in Chen Wei').click();
    await expect.element(page.getByText('That wasn’t saved').first()).toBeInTheDocument();
    await expect.element(button('Check in Chen Wei')).toBeInTheDocument();
  });

  test('a guest whose room isn’t ready moves to one that is, and can then be checked in', async () => {
    await show(<FrontDesk />);
    await expect.element(page.getByText('2 guests can’t have their rooms yet.')).toBeInTheDocument();
    await button(/^Move to 104/).click();
    await expect.element(button('Check in Tom Becker')).toBeInTheDocument();
    await expect.element(page.getByText('1 guest can’t have their room yet.')).toBeInTheDocument();
  });

  test('the bill says what’s left to pay, and taking it checks the guest out', async () => {
    const onChange = vi.fn<(change: FrontDeskChange) => unknown>();
    await show(<FrontDesk onChange={onChange} />);
    await button('Open bill for Ana Putri').click();
    const bill = page.getByRole('dialog', { name: 'Ana Putri’s bill' });
    await expect.element(bill).toBeVisible();
    await bill.getByRole('button', { name: 'Not now' }).click();
    await expect.element(bill).not.toBeInTheDocument();
    await button('Open bill for Ana Putri').click();
    await expect.element(bill).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(bill).not.toBeInTheDocument();
    await button('Open bill for Ana Putri').click();
    await button(/^Take .*460,000 and check out$/).click();
    await expect.element(button('Open bill for Ana Putri')).not.toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith({ kind: 'check-out', undo: false, departure: part({ paid: 1_760_000, done: true }) });
    await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Check out Sari Dewi');
  });

  test('the last guest leaves focus on the list’s heading, and a day that loads later is shown', async () => {
    const screen = await show(<FrontDesk loading arrivals={[]} departures={[]} />);
    await screen.rerender(<FrontDesk arrivals={demoArrivals.slice(0, 1)} departures={[]} />);
    await button('Check in Chen Wei').click();
    await expect.element(page.getByText('Everyone is checked in.')).toBeInTheDocument();
    await expect.element(page.getByRole('heading', { name: 'Arriving' })).toHaveFocus();
    await expect.element(page.getByText('Nobody leaves today.')).toBeInTheDocument();
  });
});
