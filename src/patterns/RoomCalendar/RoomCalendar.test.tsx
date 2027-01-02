import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { addDays, demoRooms, demoStays, isFree, nightsBetween, type CalendarRoom, type CalendarStay } from './calendarStays';
import { RoomCalendar, type RoomCalendarChange } from './RoomCalendar';

// Room calendar: a table of stays and free nights, a move from a list, a booking from a night, and Undo.
const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const active = () => document.activeElement as HTMLElement;
const part = (fields: object) => expect.objectContaining(fields) as unknown;
const room = (over: Partial<CalendarRoom> = {}): CalendarRoom => ({ number: '1', type: 'A', rate: 100, ...over });
const stay = (over: Partial<CalendarStay> = {}): CalendarStay => ({ id: 's', guest: 'Ana', people: 1, room: '1', arrive: '2026-03-10', leave: '2026-03-12', rate: 100, state: 'booked', ...over });

describe('Patterns/Room calendar: which nights are free', () => {
  test('a room is free from the day a guest leaves, not while it is closed, and a guest doesn’t block themselves', () => {
    expect([nightsBetween('2026-02-27', '2026-03-02'), addDays('2026-12-31', 1)]).toEqual([3, '2027-01-01']);
    expect(isFree(room(), [stay()], '2026-03-12', '2026-03-13')).toBe(true);
    expect(isFree(room(), [stay()], '2026-03-11', '2026-03-13')).toBe(false);
    expect(isFree(room(), [stay()], '2026-03-11', '2026-03-13', 's')).toBe(true);
    expect(isFree(room(), [stay({ state: 'out' })], '2026-03-11', '2026-03-13')).toBe(true);
    const shut = room({ closed: { reason: 'Paint', from: '2026-03-11', until: '2026-03-14' } });
    expect([isFree(shut, [], '2026-03-09', '2026-03-11'), isFree(shut, [], '2026-03-13', '2026-03-15')]).toEqual([true, false]);
  });
  test('no two demo stays share a room and a night', () => {
    for (const s of demoStays) { const r = demoRooms.find((x) => x.number === s.room)!; expect(isFree(r, demoStays, s.arrive, s.leave, s.id) || s.state === 'out', `${s.guest} in ${s.room}`).toBe(true); }
  });
});

describe('Patterns/Room calendar', () => {
  test('it’s a table of stays named by what they need, and a stay opens from it', async () => {
    await render(<RoomCalendar />);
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

  test('a guest changes room from a list of the free ones, and Undo moves them back', async () => {
    const onChange = vi.fn<(change: RoomCalendarChange) => unknown>();
    await render(<RoomCalendar onChange={onChange} />);
    await button(/^Liam Jones, booked, room 105/).click();
    const pick = page.getByRole('combobox', { name: 'Room' });
    await expect.element(pick).toBeVisible();
    expect(pick.element().textContent).not.toContain('206');
    await pick.selectOptions('302, Sunrise suite');
    await userEvent.keyboard('{Escape}');
    await expect.element(button(/^Liam Jones, booked, room 302/)).toBeInTheDocument();
    await button('Undo').click();
    await expect.element(button(/^Liam Jones, booked, room 105/)).toBeInTheDocument();
    expect(onChange.mock.calls.map(([c]) => [c.kind, c.undo, c.stay.room])).toEqual([['move', false, '302'], ['move', true, '105']]);
  });

  test('free nights book that room from that night, and the week can be turned', async () => {
    const onChange = vi.fn<(change: RoomCalendarChange) => unknown>();
    await render(<RoomCalendar onChange={onChange} />);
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
    expect(onChange).toHaveBeenCalledWith({ kind: 'book', undo: false, stay: part({ room: '104', arrive: '2026-03-13', leave: '2026-03-14', rate: 650_000 }) });
    await button('Next week').click();
    await expect.element(button(/^Dian Pratama/)).not.toBeInTheDocument();
    await button('Previous week').click();
    await expect.element(button(/^Dian Pratama/)).toBeInTheDocument();
    await button('Next week').click();
    await button('Today').click();
    await expect.element(button(/^Dian Pratama/)).toBeInTheDocument();
  });

  test('a booking with no room can’t be made, and one that can’t be saved goes again', async () => {
    await render(<RoomCalendar onChange={() => Promise.reject(new Error('offline'))} />);
    await button('New booking').click();
    const dialog = page.getByRole('dialog', { name: 'New booking' });
    await dialog.getByRole('button', { name: 'Book', exact: true }).click();
    await expect.element(dialog.getByRole('combobox', { name: /Room/ })).toHaveFocus();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect.element(dialog).not.toBeInTheDocument();
    await button(/^Book room 104, free/).first().click();
    await page.getByRole('dialog').getByRole('textbox', { name: /Guest’s name/ }).fill('Dian Pratama');
    await page.getByRole('dialog').getByRole('button', { name: 'Book', exact: true }).click();
    await expect.element(page.getByText('That wasn’t saved').first()).toBeInTheDocument();
    await expect.element(button(/^Dian Pratama/)).not.toBeInTheDocument();
  });

  test('what comes once loading ends replaces the demo', async () => {
    const screen = await render(<RoomCalendar loading rooms={[]} stays={[]} />);
    await expect.element(button('New booking')).toBeDisabled();
    await screen.rerender(<RoomCalendar rooms={[room()]} stays={[stay({ arrive: '2026-03-13', leave: '2026-03-14' })]} />);
    await expect.element(button(/^Ana, arriving today, room 1/)).toBeInTheDocument();
  });

  test('a booking takes its dates and its room from the form, and Escape gives it up', async () => {
    const onChange = vi.fn<(change: RoomCalendarChange) => unknown>();
    await render(<SerupaProvider locale="en-US"><RoomCalendar onChange={onChange} /></SerupaProvider>);
    const dialog = page.getByRole('dialog', { name: 'New booking' });
    await button('New booking').click();
    await expect.element(dialog).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await button('New booking').click();
    await dialog.getByRole('textbox', { name: 'Leave' }).fill('03/15/2026');
    await userEvent.keyboard('{Tab}');
    await dialog.getByRole('combobox', { name: /Room/ }).selectOptions('104');
    await dialog.getByRole('textbox', { name: /Guest’s name/ }).fill('Dian Pratama');
    await expect.element(dialog.getByText(/^2 nights, /)).toBeInTheDocument();
    await dialog.getByRole('button', { name: 'Book', exact: true }).click();
    await expect.element(button(/^Dian Pratama, arriving today, room 104/)).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith({ kind: 'book', undo: false, stay: part({ room: '104', leave: '2026-03-15' }) });
  });

  test('a move that can’t be saved puts the guest back', async () => {
    await render(<RoomCalendar onChange={() => Promise.reject(new Error('offline'))} />);
    await button(/^Liam Jones, booked, room 105/).click();
    await page.getByRole('combobox', { name: 'Room' }).selectOptions('302, Sunrise suite');
    await expect.element(page.getByText('That wasn’t saved').first()).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await expect.element(button(/^Liam Jones, booked, room 105/)).toBeInTheDocument();
  });
});
