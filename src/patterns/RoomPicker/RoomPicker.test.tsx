import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { RoomPicker } from './RoomPicker';
import { fullNights, nearestFree, nightsOf, stayTotal, type RoomType } from './roomRates';

// Room picker: one price a room, a way on from a full one, and a choice that only holds while the room is free.
const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const dates = { start: '2026-03-13', end: '2026-03-16' };   // Friday to Monday: two weekend nights and a weeknight
const room: RoomType = { id: 'a', name: 'Room', description: '', facts: [], sleeps: 2, photos: [], price: 100, weekendPrice: 150, full: ['2026-03-20'] };
const Page = (props: React.ComponentProps<typeof RoomPicker>) => <SerupaProvider locale="en-US"><RoomPicker defaultDates={dates} {...props} /></SerupaProvider>;

describe('Patterns/Room picker', () => {
  test('a stay is priced by its nights, and the nearest free dates are as long and never past', () => {
    expect(nightsOf(dates)).toHaveLength(3);
    expect(stayTotal(room, dates)).toBe(400);
    const wanted = { start: '2026-03-19', end: '2026-03-21' };
    expect(fullNights(room, wanted)).toEqual(['2026-03-20']);
    expect(nearestFree(room, wanted, '2026-03-11')).toEqual({ start: '2026-03-18', end: '2026-03-20' });
    expect(nearestFree(room, wanted, '2026-03-19')).toEqual({ start: '2026-03-21', end: '2026-03-23' });
    expect(nearestFree({ ...room, full: nightsOf({ start: '2026-03-01', end: '2026-04-30' }) }, wanted, '2026-03-11')).toBeUndefined();
  });

  test('a chosen room is pressed, and Continue gets the room and its total', async () => {
    const onContinue = vi.fn();
    await render(<Page onContinue={onContinue} />);
    await expect.element(page.getByRole('status').filter({ hasText: '2 kinds of room free for 3 nights' })).toBeInTheDocument();
    await expect.element(button('Continue')).not.toBeInTheDocument();
    await button('Choose: garden room').click();
    await expect.element(button('Chosen: garden room')).toHaveAttribute('aria-pressed', 'true');
    await button('Continue').click();
    expect(onContinue).toHaveBeenCalledWith({ ...dates, room: 'garden', guests: 2, total: 2_250_000 });
  });

  test('a full room says which night, and its button changes the dates and chooses it', async () => {
    await render(<Page />);
    await expect.element(page.getByText('Full on Sat, Mar 14')).toBeInTheDocument();
    await button(/^Change to Mar 15 .* for the sea room$/).click();
    await expect.element(button('Chosen: sea room')).toBeInTheDocument();
  });

  test('a room too small for the group says so, and is no longer chosen', async () => {
    await render(<Page defaultRoom="garden" />);
    await expect.element(button('Continue')).toBeInTheDocument();
    await button('Increase').click();
    await expect.element(page.getByText('Too small for 3')).toBeInTheDocument();
    await expect.element(button('Continue')).not.toBeInTheDocument();
  });

  test('a room’s photos open full size', async () => {
    await render(<Page />);
    await button(/^A low bed/).click();
    await expect.element(page.getByRole('dialog').getByText('Photo: Brian Snelson')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Next image' }).click();
    await expect.element(page.getByRole('dialog').getByText('Photo: kristin klein')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  });

  test('other dates, typed in, change what every room costs', async () => {
    await render(<Page />);
    await page.getByRole('textbox', { name: 'Leave' }).fill('03/15/2026');
    await userEvent.keyboard('{Tab}');
    await expect.element(page.getByText(/free for 2 nights/)).toBeInTheDocument();
  });
});
