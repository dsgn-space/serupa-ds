import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { StayPage } from './StayPage';
import { cheaperDates, nearestFree, nightLines, nightsOf, noChangeover, stayTotal, takenNights } from './stayRates';

// Stay page: one price that follows the dates, a way on from nights someone has, and photos that open.
const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const dates = { start: '2026-03-13', end: '2026-03-16' };   // Friday to Monday: two weekend nights and a weeknight
const place = { price: 100, weekendPrice: 150, taken: ['2026-03-20'] };
const Page = (props: React.ComponentProps<typeof StayPage>) => <SerupaProvider locale="en-US"><StayPage {...props} /></SerupaProvider>;

describe('Patterns/Stay page: the sums', () => {
  test('a stay is priced by its nights, Friday and Saturday at the weekend price', () => {
    expect(nightsOf(dates)).toEqual(['2026-03-13', '2026-03-14', '2026-03-15']);
    expect(nightLines(place, dates)).toEqual([{ weekend: false, nights: 1, price: 100 }, { weekend: true, nights: 2, price: 150 }]);
    expect(stayTotal(place, dates)).toBe(400);
  });
  test('the nearest free dates are as long, never in the past, and none when nothing is near', () => {
    const wanted = { start: '2026-03-19', end: '2026-03-21' };
    expect(takenNights(place, wanted)).toEqual(['2026-03-20']);
    expect(nearestFree(place, wanted, '2026-03-11')).toEqual({ start: '2026-03-18', end: '2026-03-20' });
    expect(nearestFree(place, wanted, '2026-03-19')).toEqual({ start: '2026-03-21', end: '2026-03-23' });
    expect(nearestFree({ ...place, taken: nightsOf({ start: '2026-03-01', end: '2026-04-30' }) }, wanted, '2026-03-11')).toBeUndefined();
  });
  test('a day inside someone’s stay can’t be picked, but the day they arrive or leave can', () => {
    const theirs = { ...place, taken: ['2026-03-20', '2026-03-21'] };
    expect([20, 21, 22].map((d) => noChangeover(theirs, new Date(2026, 2, d)))).toEqual([false, true, false]);
  });
  test('cheaper dates are offered only when they are cheaper', () => {
    expect(cheaperDates(place, dates, '2026-03-11')).toEqual({ dates: { start: '2026-03-15', end: '2026-03-18' }, saves: 100 });
    expect(cheaperDates(place, { start: '2026-03-16', end: '2026-03-18' }, '2026-03-11')).toBeUndefined();
  });
});

describe('Patterns/Stay page', () => {
  test('the price is the whole stay, cheaper dates are one press away, and Reserve gets it all', async () => {
    const onReserve = vi.fn();
    await render(<Page defaultDates={dates} onReserve={onReserve} />);
    await expect.element(page.getByRole('status').filter({ hasText: /Rp.9,700,000 for 3 nights/ })).toBeInTheDocument();
    await button(/^Sun, Mar 15/).click();
    await expect.element(page.getByRole('status').filter({ hasText: /Rp.8,700,000 for 3 nights/ })).toBeInTheDocument();
    await button('Increase').first().click();
    await button('Reserve').first().click();
    expect(onReserve).toHaveBeenCalledWith({ start: '2026-03-15', end: '2026-03-18', guests: 3, total: 8_700_000 });
  });

  test('with no dates, the button leads to them', async () => {
    const onReserve = vi.fn();
    await render(<Page onReserve={onReserve} />);
    await expect.element(page.getByRole('status').filter({ hasText: 'a night and up' })).toBeInTheDocument();
    await button('Choose your dates').click();
    await expect.poll(() => document.activeElement?.closest('section')?.getAttribute('aria-label')).toBe('Your stay');
    expect(onReserve).not.toHaveBeenCalled();
  });

  test('nights someone has are said, and the button moves to free ones', async () => {
    await render(<Page defaultDates={{ start: '2026-03-27', end: '2026-03-29' }} />);
    await expect.element(page.getByText('Someone has Sat, Mar 28').first()).toBeInTheDocument();
    await button(/^Change to Mar/).click();
    await expect.element(button('Reserve').first()).toBeInTheDocument();
  });

  test('every photo opens full size, with who took it', async () => {
    await render(<Page />);
    await button('All 10 photos').click();
    const viewer = page.getByRole('dialog');
    await expect.element(viewer.getByText('Photo: w00kie')).toBeVisible();
    await viewer.getByRole('button', { name: 'Close' }).click();
    await button(/^A four-poster bed/).click();
    await expect.element(page.getByRole('dialog').getByText('Photo: Annie Mole')).toBeVisible();
  });

  test('once the card has scrolled away, a bar carries the price', async () => {
    await render(<Page defaultDates={dates} />);
    await expect.element(page.getByRole('region', { name: 'Price' })).not.toBeInTheDocument();
    page.getByRole('heading', { name: 'Things to know' }).element().scrollIntoView();
    await expect.element(page.getByRole('region', { name: 'Price' }).getByRole('button', { name: 'Reserve' })).toBeInTheDocument();
  });

  test('other dates, typed in, change the price', async () => {
    await render(<Page defaultDates={dates} />);
    await page.getByRole('textbox', { name: 'Leave' }).fill('03/15/2026');
    await userEvent.keyboard('{Tab}');
    await expect.element(page.getByRole('status').filter({ hasText: /for 2 nights/ })).toBeInTheDocument();
  });
});
