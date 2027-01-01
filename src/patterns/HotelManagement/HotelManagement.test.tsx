import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { HotelManagement, type HotelChange } from './HotelManagement';
import { addDays, canMoveIn, demoRooms, demoStays, dueOn, isFree, nightsBetween, otherRoom, type HotelRoom, type HotelStay } from './hotelData';

// Hotel management: one set of rooms and stays behind three screens, steps that happen at once and can be undone, and a
// way on when a room isn't ready.
const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const active = () => document.activeElement as HTMLElement;
const go = async (name: string) => { await page.getByRole('link', { name: new RegExp(`^${name}`) }).first().click(); await expect.element(page.getByRole('heading', { level: 1, name })).toHaveFocus(); };
const part = (fields: Partial<HotelStay>) => expect.objectContaining(fields) as unknown;
const list = (name: string) => page.getByRole('region', { name });
const room = (over: Partial<HotelRoom> = {}): HotelRoom => ({ number: '1', type: 'A', rate: 100, status: 'ready', ...over });
const stay = (over: Partial<HotelStay> = {}): HotelStay => ({ id: 's', guest: 'Ana', people: 1, room: '1', arrive: '2026-03-10', leave: '2026-03-12', rate: 100, extras: [], paid: 0, state: 'booked', ...over });

describe('Patterns/Hotel management: the sums', () => {
  test('a stay counts nights, and owes its nights and extras less what was paid', () => {
    expect([nightsBetween('2026-02-27', '2026-03-02'), addDays('2026-12-31', 1)]).toEqual([3, '2027-01-01']);
    expect(dueOn(stay({ extras: [{ label: 'x', amount: 30 }], paid: 50 }))).toBe(180);
  });
  test('a room is free from the day a guest leaves, not while it is closed, and a guest doesn’t block themselves', () => {
    expect(isFree(room(), [stay()], '2026-03-12', '2026-03-13')).toBe(true);
    expect(isFree(room(), [stay()], '2026-03-11', '2026-03-13')).toBe(false);
    expect(isFree(room(), [stay()], '2026-03-11', '2026-03-13', 's')).toBe(true);
    expect(isFree(room(), [stay({ state: 'out' })], '2026-03-11', '2026-03-13')).toBe(true);
    const shut = room({ closed: { reason: 'Paint', from: '2026-03-11', until: '2026-03-14' } });
    expect([isFree(shut, [], '2026-03-09', '2026-03-11'), isFree(shut, [], '2026-03-13', '2026-03-15')]).toEqual([true, false]);
  });
  test('the other room offered is the same type, ready, empty and free for the whole stay', () => {
    const rooms = [room(), room({ number: '2', type: 'B' }), room({ number: '3', status: 'dirty' }), room({ number: '4' }), room({ number: '5' })];
    const all = [stay(), stay({ id: 't', room: '4', arrive: '2026-03-11', leave: '2026-03-13' })];
    expect(otherRoom(stay(), rooms, all)?.number).toBe('5');
    expect(otherRoom(stay(), rooms.slice(0, 4), all)).toBeUndefined();
    expect(canMoveIn(room(), [stay({ state: 'in' })])).toBe(false);
  });
  test('no two demo stays share a room and a night', () => {
    for (const s of demoStays) { const r = demoRooms.find((x) => x.number === s.room)!; expect(isFree(r, demoStays, s.arrive, s.leave, s.id) || s.state === 'out', `${s.guest} in ${s.room}`).toBe(true); }
  });
});

describe('Patterns/Hotel management', () => {
  test('checking in takes the guest off the list, passes focus on, and is sent', async () => {
    const onChange = vi.fn<(change: HotelChange) => unknown>();
    await render(<HotelManagement onChange={onChange} />);
    await button('Check in Chen Wei').click();
    await expect.element(button('Check in Chen Wei')).not.toBeInTheDocument();
    await expect.element(list('Arriving').getByText('1 of 5 checked in')).toBeInTheDocument();
    await expect.poll(() => active().textContent).toBe('Tom Becker');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ kind: 'check-in', undo: false, stay: part({ guest: 'Chen Wei', state: 'in' }) }));
  });

  test('Undo puts a step back and is sent as one', async () => {
    const onChange = vi.fn<(change: HotelChange) => unknown>();
    await render(<HotelManagement onChange={onChange} />);
    await button('Check out Sari Dewi').click();
    await expect.element(button('Check out Sari Dewi')).not.toBeInTheDocument();
    await button('Undo').click();
    await expect.element(button('Check out Sari Dewi')).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ kind: 'check-out', undo: true, stay: part({ state: 'in' }) }));
  });

  test('a step that can’t be saved goes back and says so', async () => {
    await render(<HotelManagement onChange={() => Promise.reject(new Error('offline'))} />);
    await button('Check in Chen Wei').click();
    await expect.element(page.getByText('That wasn’t saved').first()).toBeInTheDocument();
    await expect.element(button('Check in Chen Wei')).toBeInTheDocument();
  });

  test('a guest whose room isn’t ready moves to one that is, and can then be checked in', async () => {
    await render(<HotelManagement />);
    await expect.element(list('Arriving').getByText('Ana Putri hasn’t left yet')).toBeInTheDocument();
    await button('Move to 104, which is ready: Tom Becker').click();
    await expect.element(button('Check in Tom Becker')).toBeInTheDocument();
    await expect.element(list('Arriving').getByText(/Room 104 · 3 nights/)).toBeInTheDocument();
  });

  test('the bill says what’s left to pay, and checking out gives housekeeping the room', async () => {
    const onChange = vi.fn<(change: HotelChange) => unknown>();
    await render(<HotelManagement onChange={onChange} />);
    await button('Open the bill for Ana Putri').click();
    await expect.element(page.getByRole('dialog', { name: 'Ana Putri' })).toBeVisible();
    await button(/^Take .* and check out$/).click();
    await expect.element(button('Open the bill for Ana Putri')).not.toBeInTheDocument();
    const sent = onChange.mock.calls[0]![0];
    expect([dueOn(sent.stay!), sent.room]).toEqual([0, expect.objectContaining({ number: '101', status: 'dirty' })]);
    await go('Housekeeping');
    const needed = list('Needed today');
    await expect.element(needed.getByRole('button', { name: 'Start cleaning, room 101' })).toBeInTheDocument();
    // Tom Becker, due at two, is the first to need one.
    expect(needed.element().querySelector('li')?.getAttribute('data-room')).toBe('101');
  });

  test('a room cleaned in housekeeping can be given out at the desk', async () => {
    await render(<HotelManagement defaultScreen="housekeeping" />);
    await button('Start cleaning, room 201').click();
    await expect.element(button('Mark ready, room 201')).toHaveFocus();
    await button('Mark ready, room 201').click();
    await expect.element(list('Ready').getByRole('heading', { name: /201/ })).toBeInTheDocument();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Mark ready, room 205');
    await go('Today');
    await expect.element(button('Check in Priya Nair')).toBeInTheDocument();
  });

  test('the calendar is a table of stays named by what they need, and a stay opens from it', async () => {
    await render(<HotelManagement defaultScreen="calendar" />);
    const table = page.getByRole('table', { name: 'Rooms by night' });
    await expect.element(table.getByRole('rowheader', { name: /^101/ })).toBeInTheDocument();
    expect(table.element().querySelectorAll('thead th')).toHaveLength(15);
    for (const tr of table.element().querySelectorAll('tbody tr')) expect([...tr.querySelectorAll('td')].reduce((n, td) => n + td.colSpan, 0)).toBe(14);
    await button(/^Tom Becker, arriving today, room 101/).click();
    await expect.element(page.getByRole('dialog', { name: 'Tom Becker' })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => active().getAttribute('aria-label')).toMatch(/^Tom Becker/);
    await expect.element(button(/^Budi Santoso, staying, room 102/)).toBeInTheDocument();
  });

  test('a guest changes room from a list of the free ones', async () => {
    await render(<HotelManagement defaultScreen="calendar" />);
    await button(/^Liam Jones, booked, room 105/).click();
    const pick = page.getByRole('combobox', { name: 'Room' });
    await expect.element(pick).toBeVisible();
    expect(pick.element().textContent).not.toContain('206');
    await pick.selectOptions('302, Suite');
    await expect.element(button(/^Liam Jones, booked, room 302/)).toBeInTheDocument();
  });

  test('free nights book that room from that night, and the week can be turned', async () => {
    const onChange = vi.fn<(change: HotelChange) => unknown>();
    await render(<HotelManagement defaultScreen="calendar" onChange={onChange} />);
    (button(/^Book room 104, free/).first().element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    const dialog = page.getByRole('dialog', { name: 'New booking' });
    await expect.element(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Book', exact: true }).click();
    const name = dialog.getByRole('textbox', { name: /Guest’s name/ });
    await expect.element(name).toHaveFocus();
    await expect.element(name).toHaveAccessibleDescription(/Enter the guest’s name/);
    await name.fill('Dian Pratama');
    await dialog.getByRole('button', { name: 'Book', exact: true }).click();
    await expect.element(button(/^Dian Pratama, arriving today, room 104/)).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ kind: 'book', stay: part({ room: '104', arrive: '2026-03-13', leave: '2026-03-14', rate: 650_000 }) }));
    await button('Next week').click();
    await expect.element(button(/^Dian Pratama/)).not.toBeInTheDocument();
    await button('Previous week').click();
    await expect.element(button(/^Dian Pratama/)).toBeInTheDocument();
    await button('Next week').click();
    await button('Today').click();
    await expect.element(button(/^Dian Pratama/)).toBeInTheDocument();
  });

  test('a booking with no room, or a room taken on those nights, can’t be made', async () => {
    await render(<HotelManagement />);
    await button('New booking').click();
    const dialog = page.getByRole('dialog', { name: 'New booking' });
    await dialog.getByRole('button', { name: 'Book', exact: true }).click();
    await expect.element(dialog.getByRole('combobox', { name: /Room/ })).toHaveFocus();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect.element(dialog).not.toBeInTheDocument();
  });

  test('Find a guest opens their stay from any screen', async () => {
    await render(<HotelManagement defaultScreen="housekeeping" />);
    await button('Find a guest').click();
    await userEvent.keyboard('hana');
    await userEvent.keyboard('{Enter}');
    await expect.element(page.getByRole('dialog', { name: 'Hana Suzuki' })).toBeVisible();
    await expect.element(page.getByText('Needs a cot for a baby.')).toBeVisible();
  });

  test('what comes once loading ends replaces the demo, and without room states a guest can still check in', async () => {
    const mine = { rooms: [room({ status: 'dirty' as const })], stays: [stay({ arrive: '2026-03-13', leave: '2026-03-14' })] };
    const screen = await render(<HotelManagement loading rooms={[]} stays={[]} />);
    await expect.element(button('Find a guest')).toBeDisabled();
    await screen.rerender(<HotelManagement {...mine} roomsFailed onRetry={() => {}} />);
    await button('Check in Ana').click();
    await expect.element(page.getByText('Everyone is checked in.')).toBeInTheDocument();
    await go('Housekeeping');
    await expect.element(button('Try again')).toBeInTheDocument();
  });
});
