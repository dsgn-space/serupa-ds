import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { HotelBooking } from './HotelBooking';
import { cheaperDates, fullNights, nearestFree, nightLines, nightsOf, stayTotal, type HotelRoomType } from './hotelRates';

// Hotel booking: one price that never goes up, a way on from a full room, and a form that keeps what was typed.
const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const dates = { start: '2026-03-13', end: '2026-03-16' };   // Friday to Monday: two weekend nights and a weeknight
const room: HotelRoomType = { id: 'a', name: 'Room', description: '', facts: [], sleeps: 2, picture: { src: '', alt: '' }, price: 100, weekendPrice: 150, full: ['2026-03-20'] };
const Site = (props: React.ComponentProps<typeof HotelBooking>) => <SerupaProvider locale="en-US"><HotelBooking defaultDates={dates} {...props} /></SerupaProvider>;

describe('Patterns/Hotel booking site: the sums', () => {
  test('a stay is priced by its nights, Friday and Saturday at the weekend price', () => {
    expect(nightsOf(dates)).toEqual(['2026-03-13', '2026-03-14', '2026-03-15']);
    expect(nightLines(room, dates)).toEqual([{ weekend: false, nights: 1, price: 100 }, { weekend: true, nights: 2, price: 150 }]);
    expect(stayTotal(room, dates)).toBe(400);
  });
  test('the nearest free dates are as long, never in the past, and none when nothing is near', () => {
    const wanted = { start: '2026-03-19', end: '2026-03-21' };
    expect(fullNights(room, wanted)).toEqual(['2026-03-20']);
    expect(nearestFree(room, wanted, '2026-03-11')).toEqual({ start: '2026-03-18', end: '2026-03-20' });
    expect(nearestFree(room, wanted, '2026-03-19')).toEqual({ start: '2026-03-21', end: '2026-03-23' });
    expect(nearestFree({ ...room, full: nightsOf({ start: '2026-03-01', end: '2026-04-30' }) }, wanted, '2026-03-11')).toBeUndefined();
  });
  test('cheaper dates are offered only when they are cheaper', () => {
    expect(cheaperDates(room, dates, '2026-03-11')).toEqual({ dates: { start: '2026-03-15', end: '2026-03-18' }, saves: 100 });
    expect(cheaperDates(room, { start: '2026-03-16', end: '2026-03-18' }, '2026-03-11')).toBeUndefined();
  });
});

describe('Patterns/Hotel booking site', () => {
  test('the price on the room is the price on the button, and both pay and cancel terms are said', async () => {
    const onBook = vi.fn(() => 'AB-12');
    await render(<Site onBook={onBook} />);
    await expect.element(page.getByText('Rp 2,250,000')).toBeInTheDocument();
    await button('Choose the garden room').click();
    await expect.element(page.getByRole('heading', { level: 1, name: 'Almost yours' })).toHaveFocus();
    await expect.element(button(/^Book for Rp.2,250,000$/)).toBeInTheDocument();
    await expect.element(page.getByRole('radio', { name: /Pay at the hotel/ })).toHaveAccessibleDescription('Cancel for free until Wed, Mar 11. No card needed now.');
    await page.getByRole('radio', { name: /Pay now/ }).click();
    await expect.element(button(/^Book and pay Rp.2,025,000$/)).toBeInTheDocument();
    await page.getByRole('textbox', { name: /Your name/ }).fill('Ana Putri');
    await page.getByRole('textbox', { name: /Email/ }).fill('ana@example.com');
    await page.getByRole('textbox', { name: /Anything we should know/ }).fill('Late');
    await button(/^Book and pay/).click();
    await expect.element(page.getByRole('heading', { level: 1, name: 'See you on Friday, March 13' })).toHaveFocus();
    await expect.element(page.getByText('AB-12')).toBeInTheDocument();
    expect(onBook).toHaveBeenCalledWith({ ...dates, room: 'garden', guests: 2, rate: 'prepaid', total: 2_025_000, name: 'Ana Putri', email: 'ana@example.com', request: 'Late' });
    await button('Back to the hotel').click();
    await expect.element(page.getByRole('status').filter({ hasText: 'Choose your dates' })).toBeInTheDocument();
  });

  test('a full room says which night, and its button moves the dates to where it is free', async () => {
    await render(<Site />);
    await expect.element(page.getByText('Full on Sat, Mar 14')).toBeInTheDocument();
    await button(/change to these dates for the sea room$/).click();
    await expect.element(button('Choose the sea room')).toBeInTheDocument();
    await expect.element(page.getByRole('status').filter({ hasText: '3 kinds of room free for 3 nights' })).toBeInTheDocument();
  });

  test('the cheaper dates are taken with one press', async () => {
    await render(<Site />);
    await button(/^Change to Sun, Mar 15/).click();
    await expect.element(page.getByRole('heading', { level: 2, name: /^Rooms, Sun, Mar 15/ })).toBeInTheDocument();
    await expect.element(page.getByText('Rp 1,950,000')).toBeInTheDocument();
  });

  test('more guests than a room sleeps puts it last and says so', async () => {
    await render(<Site />);
    await button('Increase').click();
    await expect.element(page.getByText('Too small for 3')).toBeInTheDocument();
    expect(document.querySelector('#rooms li:last-child h3')?.textContent).toBe('Garden room');
  });

  test('before any dates, a room leads to them', async () => {
    await render(<Site defaultDates={undefined} />);
    await button('Choose dates for the garden room').click();
    await expect.poll(() => document.activeElement?.closest('[data-component="date-range-picker"]')).toBeTruthy();
  });

  test('what’s missing is said in a summary, and a booking that fails keeps the form', async () => {
    await render(<Site onBook={() => Promise.reject(new Error('full'))} />);
    await button('Choose the garden room').click();
    await button(/^Book for/).click();
    await expect.element(page.getByRole('link', { name: 'Enter your name.' })).toBeInTheDocument();
    const email = page.getByRole('textbox', { name: /Email/ });
    await page.getByRole('textbox', { name: /Your name/ }).fill('Ana');
    await email.fill('ana@');
    await button(/^Book for/).click();
    await expect.element(email).toHaveAccessibleDescription(/Enter a whole email address/);
    await email.fill('ana@example.com');
    await button(/^Book for/).click();
    await expect.element(page.getByText('Your room isn’t booked yet')).toBeInTheDocument();
    await expect.element(email).toHaveValue('ana@example.com');
    await button('All rooms').click();
    await button('Choose the garden room').click();
    await expect.element(email).toHaveValue('ana@example.com');
  });
});
