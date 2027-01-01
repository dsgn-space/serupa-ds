import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render as draw } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, css, color, linesDrawnTwice, press } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { EventCalendar, type CalendarEvent } from './EventCalendar';

// The tests read dates and times as English writes them; the second-language runs would write them otherwise.
const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;
const render = (ui: React.ReactNode) => draw(ui, { wrapper: EnUS });
// Whether the words read left to right on screen, as a reader sees them: the box of the first character of the text
// node that holds them sits left of the last one's.
const readsLeftToRight = (root: Element, text: string) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.textContent !== text) continue;
    const at = (i: number) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect().left; };
    return at(0) < at(text.length - 1);
  }
  throw new Error(`no text "${text}"`);
};
const el = (id: string) => document.getElementById(id) as HTMLElement;
const cell = (d: string) => document.querySelector<HTMLElement>(`td[data-date="${d}"]`)!;
const names = (d: string) => [...cell(d).querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.textContent);
const MARCH = new Date(2025, 2, 1);
const EVENTS: CalendarEvent[] = [
  { id: 'a', title: 'Team standup', start: '2025-03-04T09:30', end: '2025-03-04T09:45', repeating: true },
  { id: 'b', title: 'Design review', start: '2025-03-04T14:00', end: '2025-03-04T15:00', tone: 'info' },
  { id: 'c', title: 'Launch day', start: '2025-03-12', allDay: true, tone: 'success' },
  { id: 'd', title: 'Offsite', start: '2025-03-18', end: '2025-03-20', allDay: true },
];

describe('EventCalendar', () => {
  test('a weekStartsOn or maxPerDay that is NaN is none: the locale\'s first day and as many a day as with none, where the grid broke with "Invalid time value"', async () => {
    const events: CalendarEvent[] = Array.from({ length: 5 }, (_, i) => ({ id: 'e' + i, title: 'Event ' + i, start: '2025-03-04T09:00', end: '2025-03-04T10:00' }));
    await render(<div><EventCalendar data-testid="nan" events={events} defaultMonth={MARCH} weekStartsOn={NaN} maxPerDay={NaN} /><EventCalendar data-testid="none" events={events} defaultMonth={MARCH} /></div>);
    const day = (id: string) => { const root = page.getByTestId(id).element(); return [root.querySelector('th[abbr]')?.getAttribute('abbr'), root.querySelector('td[data-date="2025-03-04"]')?.textContent]; };
    expect(day('nan')).toEqual(day('none'));
    expect(day('nan')[0]).toBe('Sunday');
  });

  test("in the week, an hour-long event's title in a narrow day ends on a whole line, never through the middle of one", async () => {
    await render(<div style={{ width: 700 }}><EventCalendar defaultMonth={new Date(2025, 2, 18)} defaultView="week" weekStartsOn={0} events={[{ id: 'demo', title: 'Customer demo with the regional partners', start: '2025-03-18T15:00', end: '2025-03-18T16:00' }]} /></div>);
    const t = document.querySelector<HTMLElement>('[data-event-id="demo"] [data-component="truncated-text"]')!;
    const line = parseFloat(getComputedStyle(t).lineHeight), h = t.getBoundingClientRect().height;
    expect([h > 0, Math.abs(h / line - Math.round(h / line)) < 0.05]).toEqual([true, true]);
  });

  test("a title cut short in the month shows whole on hover; the event's name holds it all the while", async () => {
    const title = 'Quarterly planning with the regional sales leads';
    await render(<div style={{ width: 760 }}><EventCalendar events={[{ id: 'q', title, start: '2025-03-04T09:30', end: '2025-03-04T10:30' }]} defaultMonth={MARCH} weekStartsOn={0} /></div>);
    const t = cell('2025-03-04').querySelector<HTMLElement>('[data-component="truncated-text"]')!;
    await expect.poll(() => t.hasAttribute('data-truncated')).toBe(true);
    await userEvent.hover(t);
    await expect.poll(() => document.querySelector<HTMLElement>('[data-component="tooltip"][data-state="open"]')?.textContent).toBe(title);
    expect(names('2025-03-04')[0]).toContain(title);
  });

  test('a parent that renders again with the same props doesn\'t draw the days and events again; new events draw them', async () => {
    // Each event's button reads its title: counting the reads counts the events drawn.
    let reads = 0;
    const events = EVENTS.map((e) => ({ ...e, get title() { reads++; return e.title; } }));
    const r = await render(<EventCalendar events={events} defaultMonth={MARCH} weekStartsOn={0} />);
    reads = 0;
    await r.rerender(<EventCalendar events={events} defaultMonth={MARCH} weekStartsOn={0} />);
    expect(reads).toBe(0);
    await r.rerender(<EventCalendar events={[...events]} defaultMonth={MARCH} weekStartsOn={0} />);
    expect(reads).toBeGreaterThan(0);
    expect(names('2025-03-04')).toEqual(['9:30 AM Team standup, Tuesday, March 4, 9:30 AM to 9:45 AM, Repeats', '2:00 PM Design review, Tuesday, March 4, 2:00 PM to 3:00 PM']);
  });

  test('a <div> with a toolbar and a grid named by its month; ref, className and other props reach the div', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<EventCalendar id="x" ref={ref} className="extra" data-x="y" events={EVENTS} defaultMonth={MARCH} weekStartsOn={0} />);
    const e = el('x');
    expect([e.tagName, ref.current === e, e.className, e.dataset.x, e.dataset.component]).toEqual(['DIV', true, 'srp-event-calendar extra', 'y', 'event-calendar']);
    await expect.element(page.getByRole('grid', { name: 'March 2025' })).toBeInTheDocument();
    await expect.element(page.getByRole('heading', { level: 2, name: 'March 2025' })).toBeInTheDocument();
    expect(document.querySelectorAll('tbody tr')).toHaveLength(6);   // Feb 23 to Apr 5: March 2025 reaches six weeks
  });

  test('a time is written with the hour unpadded in every engine, as the server writes it ("9.30", not Firefox\'s "09.30" for id-ID)', async () => {
    // As Firefox does for some 24-hour locales: the hour two digits wide though 'numeric' was asked for.
    const parts = Intl.DateTimeFormat.prototype.formatToParts;
    const padded = function (this: Intl.DateTimeFormat, d?: Date | number) {
      return parts.call(this, d).map((x) => (x.type === 'hour' && this.resolvedOptions().hour === 'numeric' ? { ...x, value: x.value.padStart(2, '0') } : x));
    };
    const toParts = vi.spyOn(Intl.DateTimeFormat.prototype, 'formatToParts').mockImplementation(padded);
    // format is a getter that hands back a bound function.
    const format = vi.spyOn(Intl.DateTimeFormat.prototype as unknown as { format: object }, 'format', 'get').mockImplementation(function (this: Intl.DateTimeFormat) { return (d?: Date | number) => padded.call(this, d).map((x) => x.value).join(''); });
    try {
      await draw(<EventCalendar events={EVENTS} defaultMonth={MARCH} locale="id-ID" />);
      expect(names('2025-03-04')[0]).toMatch(/^9\.30 Team standup, .*, 9\.30 to 9\.45, /);
    } finally { toParts.mockRestore(); format.mockRestore(); }
  });

  test('each day is named by its date and its events; events are buttons named by title, time and Repeats, in order', async () => {
    await render(<EventCalendar events={EVENTS} defaultMonth={MARCH} />);
    expect(cell('2025-03-04').textContent).toMatch(/^Tuesday, March 4, 2025, 2 events/);
    expect(cell('2025-03-05').textContent).toMatch(/^Wednesday, March 5, 2025, No events/);
    expect(names('2025-03-04')).toEqual(['9:30 AM Team standup, Tuesday, March 4, 9:30 AM to 9:45 AM, Repeats', '2:00 PM Design review, Tuesday, March 4, 2:00 PM to 3:00 PM']);
    expect(names('2025-03-12')).toEqual(['Launch day, Wednesday, March 12, All day']);
    // A three-day event shows on each of its days.
    expect(['2025-03-18', '2025-03-19', '2025-03-20', '2025-03-21'].map((d) => names(d).length)).toEqual([1, 1, 1, 0]);
  });

  test('keyboard: one Tab stop on the days, arrows and PageDown move it, Tab goes to the day\'s events, Escape back', async () => {
    const months: string[] = [];
    await render(<EventCalendar events={EVENTS} defaultMonth={MARCH} weekStartsOn={0} onMonthChange={(m) => months.push(m.toDateString())} />);
    const stops = () => [...document.querySelectorAll('td[tabindex="0"]')];
    expect(stops()).toHaveLength(1);
    cell('2025-03-01').focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowDown}');
    expect(document.activeElement).toBe(cell('2025-03-10'));
    await userEvent.keyboard('{ArrowUp}{ArrowRight}');
    expect(document.activeElement).toBe(cell('2025-03-04'));
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('9:30 AM Team standup, Tuesday, March 4, 9:30 AM to 9:45 AM, Repeats');
    // At this width the title is cut, so focus shows it whole: the first Escape hides that, as for any tooltip.
    await expect.poll(() => document.querySelector('[data-component="tooltip"][data-state="open"]')?.textContent).toBe('Team standup');
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('{Escape}');
    expect(document.activeElement).toBe(cell('2025-03-04'));
    await userEvent.keyboard('{PageDown}');
    expect(document.activeElement).toBe(cell('2025-04-04'));
    expect(months).toEqual([new Date(2025, 3, 1).toDateString()]);
    await expect.element(page.getByRole('grid', { name: 'April 2025' })).toBeInTheDocument();
    await userEvent.keyboard('{PageUp}');
    expect(document.activeElement).toBe(cell('2025-03-04'));
    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(cell('2025-03-02'));
    await userEvent.keyboard('{End}');
    expect(document.activeElement).toBe(cell('2025-03-08'));
  });

  test('keyboard: with a controlled month the app shows a moment later, focus waits for the new month\'s day (GR206)', async () => {
    function Late() {
      const [month, setMonth] = React.useState(MARCH);
      return <EventCalendar events={EVENTS} month={month} weekStartsOn={0} onMonthChange={(m) => { setTimeout(() => setMonth(m), 100); }} />;
    }
    await render(<Late />);
    cell('2025-03-12').focus();   // April 12 isn't in March's grid
    await userEvent.keyboard('{PageDown}');
    // Before April shows, the grid keeps one Tab stop.
    expect(document.querySelectorAll('td[tabindex="0"]')).toHaveLength(1);
    await vi.waitFor(() => expect(document.activeElement).toBe(cell('2025-04-12')));
    await expect.element(page.getByRole('grid', { name: 'April 2025' })).toBeInTheDocument();
  });

  test('the days of the months before and after show their dates but not their events, as the README says (GR207)', async () => {
    await render(<EventCalendar events={[...EVENTS, { id: 'e', title: 'Planning', start: '2025-04-02T10:00', end: '2025-04-02T11:00' }]} defaultMonth={MARCH} weekStartsOn={0} />);
    expect(cell('2025-04-02').querySelectorAll('button')).toHaveLength(0);
    expect(cell('2025-04-02').textContent).toMatch(/^Wednesday, April 2, 2025, No events/);
  });

  test('at 360px the agenda shows an event over midnight and a long title whole, without scrolling sideways (GR208)', async () => {
    const [w, h] = [window.innerWidth, window.innerHeight];
    await page.viewport(360, 700);
    try {
      await render(<EventCalendar id="cal" defaultMonth={MARCH} events={[
        { id: 'n', title: 'Release night', start: '2025-03-21T22:00', end: '2025-03-22T02:00' },
        { id: 'l', title: 'Design review with the whole platform group', start: '2025-03-24T14:00', end: '2025-03-24T15:00' },
      ]} />);
      await expect.element(page.getByText('Release night').first()).toBeInTheDocument();
      expect(document.querySelector('[role=grid]')).toBeNull();   // below 640px the month shows as the agenda
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
      const right = el('cal').getBoundingClientRect().right;
      // Each event's time and title (the button's spans).
      for (const t of [...el('cal').querySelectorAll<HTMLElement>('li button')].flatMap((b) => [...b.querySelectorAll<HTMLElement>('span')])) {
        expect(Math.floor(t.getBoundingClientRect().right)).toBeLessThanOrEqual(Math.ceil(right));
        expect(t.scrollWidth).toBeLessThanOrEqual(t.clientWidth + 1);   // nothing cut off
      }
    } finally {
      await page.viewport(w, h);
    }
  });

  test('the server\'s HTML marks no day as today and puts the Tab stop on the 1st: its today may not be the reader\'s (GR210)', () => {
    const html = renderToString(<EnUS><EventCalendar events={EVENTS} /></EnUS>);
    expect(html).not.toContain('aria-current');
    const now = new Date(), first = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-01';
    expect(html).toMatch(new RegExp('tabindex="0"[^>]*data-date="' + first + '"|data-date="' + first + '"[^>]*tabindex="0"'));
  });

  test('hydrated on the 1st from a server still on the 31st: no mismatch, then the visitor\'s month, said to onMonthChange (GR396)', async () => {
    const { hydrateRoot } = await import('react-dom/client');
    const { flushSync } = await import('react-dom');
    const months: string[] = [];
    const ui = <EnUS><EventCalendar events={[]} onMonthChange={(m) => months.push(m.toDateString())} /></EnUS>;
    vi.useFakeTimers({ toFake: ['Date'] });
    const host = document.createElement('div');
    const errors: string[] = [], logError = console.error;
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      vi.setSystemTime(new Date(2026, 9, 31, 22, 0));
      host.innerHTML = renderToString(ui);
      document.body.appendChild(host);
      expect(host.querySelector('h2')!.textContent).toBe('October 2026');
      vi.setSystemTime(new Date(2026, 10, 1, 5, 0));
      console.error = (...a: unknown[]) => { errors.push(a.map(String).join(' ')); };
      flushSync(() => { root = hydrateRoot(host, ui, { onRecoverableError: (e) => errors.push(String(e)) }); });
      await new Promise((r) => setTimeout(r, 30));
      expect(errors).toEqual([]);
      expect(host.querySelector('h2')!.textContent).toBe('November 2026');
      expect([...host.querySelectorAll('[aria-current="date"]')].map((e) => (e as HTMLElement).dataset.date)).toEqual(['2026-11-01']);
      expect(months).toEqual([new Date(2026, 10, 1).toDateString()]);
    } finally { console.error = logError; vi.useRealTimers(); root?.unmount(); host.remove(); }
  });

  test('a client render with no month opens on today\'s month and calls nothing', async () => {
    const months: Date[] = [];
    await render(<EventCalendar id="c" events={[]} onMonthChange={(m) => months.push(m)} />);
    const now = new Date();
    expect([el('c').querySelector('h2')!.dataset.month, months.length]).toEqual([now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-01', 0]);
  });

  test('keyboard: Enter and Space on an event open it', async () => {
    const opened: string[] = [];
    await render(<EventCalendar events={EVENTS} defaultMonth={MARCH} weekStartsOn={0} onEventClick={(e) => opened.push(e.id)} />);
    cell('2025-03-04').focus();
    await userEvent.keyboard('{Tab}{Enter}');
    await userEvent.keyboard('{Tab}');
    await userEvent.keyboard(' ');
    expect(opened).toEqual(['a', 'b']);
  });

  test('Previous, Next and Today change the month, said through the title (a polite live region)', async () => {
    await render(<EventCalendar events={[]} defaultMonth={MARCH} />);
    const title = document.querySelector('h2')!;
    expect(title.getAttribute('aria-live')).toBe('polite');
    await userEvent.click(page.getByRole('button', { name: 'Next month' }));
    expect(title.textContent).toBe('April 2025');
    await userEvent.click(page.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(page.getByRole('button', { name: 'Previous month' }));
    expect(title.textContent).toBe('February 2025');
    await userEvent.click(page.getByRole('button', { name: 'Today' }));
    expect(title.textContent).toBe(new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date()));
  });

  test('onEventClick gets the event; past maxPerDay, "+N more" opens a Popover with all of the day\'s events', async () => {
    const clicked = vi.fn();
    const busy: CalendarEvent[] = Array.from({ length: 5 }, (_, i) => ({ id: 'e' + i, title: 'Call ' + (i + 1), start: `2025-03-06T1${i}:00` }));
    await render(<EventCalendar events={busy} defaultMonth={MARCH} maxPerDay={3} onEventClick={clicked} />);
    expect(names('2025-03-06')).toEqual(['10:00 AM Call 1, Thursday, March 6', '11:00 AM Call 2, Thursday, March 6', '+3 more']);
    cell('2025-03-06').focus();
    await userEvent.click(page.getByRole('button', { name: '11:00 AM Call 2, Thursday, March 6' }));
    expect(clicked).toHaveBeenCalledWith(busy[1]);
    await userEvent.click(page.getByRole('button', { name: '+3 more' }));
    const dialog = page.getByRole('dialog', { name: 'Thursday, March 6, 2025' });
    await expect.element(dialog).toBeVisible();
    expect([...dialog.element().querySelectorAll('button[data-event-id]')].map((b) => b.getAttribute('data-event-id'))).toEqual(['e0', 'e1', 'e2', 'e3', 'e4']);
  });

  test('a press on the "+N more" list\'s heading or padding doesn\'t choose the day as a new slot', async () => {
    const slot = vi.fn();
    const busy: CalendarEvent[] = Array.from({ length: 5 }, (_, i) => ({ id: 'e' + i, title: 'Call ' + (i + 1), start: `2025-03-06T1${i}:00` }));
    await render(<EventCalendar events={busy} defaultMonth={MARCH} maxPerDay={3} onSlotSelect={slot} />);
    await userEvent.click(page.getByRole('button', { name: '+3 more' }));
    const dialog = page.getByRole('dialog', { name: 'Thursday, March 6, 2025' });
    await expect.element(dialog).toBeVisible();
    await userEvent.click(dialog.getByRole('heading'));
    expect(slot).not.toHaveBeenCalled();
  });

  test('agenda: the days with events in a list, each under a heading; the switch changes the view; an empty month says so', async () => {
    const views: string[] = [];
    const { rerender } = await render(<EventCalendar events={EVENTS} defaultMonth={MARCH} onViewChange={(v) => views.push(v)} />);
    await userEvent.click(page.getByRole('radio', { name: 'Agenda' }));
    expect(views).toEqual(['agenda']);
    const days = [...document.querySelectorAll('ol > li h3')].map((h) => h.textContent);
    expect(days).toEqual(['Tuesday, March 4, 2025', 'Wednesday, March 12, 2025', 'Tuesday, March 18, 2025', 'Wednesday, March 19, 2025', 'Thursday, March 20, 2025']);
    await expect.element(page.getByRole('button', { name: '2:00 PM to 3:00 PM Design review, Tuesday, March 4' })).toBeInTheDocument();
    await rerender(<EnUS><EventCalendar events={[]} defaultMonth={MARCH} view="agenda" /></EnUS>);
    await expect.element(page.getByText('No events this month')).toBeInTheDocument();
    await rerender(<EnUS><EventCalendar events={EVENTS} defaultMonth={MARCH} view="month" /></EnUS>);
    await expect.element(page.getByRole('grid', { name: 'March 2025' })).toBeInTheDocument();
  });

  test('month: today\'s number is in the weight of the other days, marked by an underline as well as its colour', async () => {
    await render(<EventCalendar events={[]} view="month" />);
    const today = document.querySelector<HTMLElement>('[aria-current="date"] > span[aria-hidden]')!;
    const other = [...document.querySelectorAll<HTMLElement>('[role="gridcell"] > span[aria-hidden]')].find((d) => d !== today && !d.closest('[class*="--outside"]'))!;
    expect([css(today).fontWeight, css(today).textDecorationLine]).toEqual([css(other).fontWeight, 'underline']);
    expect(css(other).textDecorationLine).toBe('none');
  });

  test('agenda: today is marked by more than colour, an underline, which forced colours keep (GR289)', async () => {
    const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() === 1 ? 2 : 1);
    const at = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    await render(<EventCalendar events={[{ id: 't', title: 'Now', start: at(now), allDay: true }, { id: 'o', title: 'Other', start: at(next), allDay: true }]} view="agenda" />);
    const today = document.querySelector<HTMLElement>('li[aria-current="date"] h3')!, other = [...document.querySelectorAll<HTMLElement>('ol > li:not([aria-current]) h3')];
    expect(other).toHaveLength(1);
    expect(css(today).textDecorationLine).toBe('underline');
    expect(css(other[0]!).textDecorationLine).toBe('none');
  });

  test('week: the week\'s days side by side, named by the week; Previous and Next move a week, and say it', async () => {
    const months: Date[] = [];
    await render(<EventCalendar id="wk" events={EVENTS} defaultMonth={new Date(2025, 2, 4)} defaultView="week" weekStartsOn={0} onMonthChange={(m) => months.push(m)} />);
    await expect.element(page.getByRole('grid', { name: 'March 2 – 8, 2025' })).toBeInTheDocument();
    expect([...document.querySelectorAll('[role=gridcell]')].map((c) => c.getAttribute('data-date'))).toEqual(['2025-03-02', '2025-03-03', '2025-03-04', '2025-03-05', '2025-03-06', '2025-03-07', '2025-03-08']);
    expect(cell('2025-03-04').textContent).toMatch(/^Tuesday, March 4, 2025, 2 events/);
    expect(names('2025-03-04')).toEqual(['9:30 AM Team standup, Tuesday, March 4, 9:30 AM to 9:45 AM, Repeats', '2:00 PM Design review, Tuesday, March 4, 2:00 PM to 3:00 PM']);
    // The day's Tab stop is the day it opened on.
    expect(cell('2025-03-04').tabIndex).toBe(0);
    await userEvent.click(page.getByRole('button', { name: 'Next week' }));
    await expect.element(page.getByRole('heading', { level: 2, name: 'March 9 – 15, 2025' })).toBeInTheDocument();
    expect(names('2025-03-12')).toEqual(['Launch day, Wednesday, March 12, All day']);
    for (let i = 0; i < 3; i++) await userEvent.click(page.getByRole('button', { name: 'Next week' }));
    // Into April: the week that holds both months, and the month is said once it changes.
    await expect.element(page.getByRole('heading', { level: 2, name: 'March 30 – April 5, 2025' })).toBeInTheDocument();
    expect(months.map((m) => m.getMonth())).toEqual([3]);
    await userEvent.click(page.getByRole('button', { name: 'Previous week' }));
    await expect.element(page.getByRole('heading', { level: 2, name: 'March 23 – 29, 2025' })).toBeInTheDocument();
    expect(months.map((m) => m.getMonth())).toEqual([3, 2]);
  });

  test('week: an event takes its time\'s place and length; events that overlap share the width side by side; all-day events sit on top', async () => {
    await render(<EventCalendar id="wk" defaultMonth={new Date(2025, 2, 18)} defaultView="week" weekStartsOn={0} events={[
      { id: 'o', title: 'Offsite', start: '2025-03-18', allDay: true },
      { id: 'l', title: 'Lunch', start: '2025-03-18T12:00', end: '2025-03-18T13:00' },
      { id: 'd', title: 'Demo', start: '2025-03-18T15:00', end: '2025-03-18T16:00' },
      { id: 'c', title: 'Call', start: '2025-03-18T15:30', end: '2025-03-18T16:30' },
      { id: 'q', title: 'Quick sync', start: '2025-03-18T17:00', end: '2025-03-18T17:05' },
    ]} />);
    const box = (t: string) => page.getByRole('button', { name: new RegExp('^\\S+ \\S+ ' + t + ',|^' + t + ',') }).element().getBoundingClientRect();
    const day = cell('2025-03-18').getBoundingClientRect(), lunch = box('Lunch'), demo = box('Demo'), call = box('Call'), quick = box('Quick sync'), all = box('Offsite');
    // An hour is 48px: lunch is an hour tall, three hours above the demo.
    expect([Math.round(lunch.height), Math.round(demo.top - lunch.top)]).toEqual([46, 144]);
    // The demo and the call overlap: half the day's width each, the call beside the demo, half an hour lower.
    expect([Math.round(demo.width) <= Math.round(day.width / 2), Math.round(call.left) >= Math.round(demo.right), Math.round(call.top - demo.top)]).toEqual([true, true, 24]);
    // Lunch overlaps nothing: the day's whole width. Five minutes still get half an hour, and a 24px target.
    expect([Math.round(lunch.width) > Math.round(day.width / 2), Math.round(quick.height)]).toEqual([true, 24]);
    expect(all.bottom).toBeLessThanOrEqual(lunch.top);
  });

  test('week: the hours scroll in their box, opened at 8 AM (or the first event), under the weekday names and the all-day row', async () => {
    const { rerender } = await render(<EventCalendar defaultMonth={new Date(2025, 2, 4)} defaultView="week" weekStartsOn={0} events={EVENTS} />);
    const grid = page.getByRole('grid').element(), box = grid.parentElement!;
    expect(box.scrollHeight).toBeGreaterThan(box.clientHeight);
    const head = grid.querySelector('th')!.getBoundingClientRect();
    const eight = page.getByRole('grid').element().querySelector('[data-hour="8"]')!.getBoundingClientRect();
    // The 8 AM line is just under what's pinned: the weekday names and the (empty) all-day row.
    expect(eight.top - head.bottom).toBeGreaterThan(0);
    expect(eight.top - head.bottom).toBeLessThan(16);
    box.scrollTop += 200;
    await new Promise((r) => requestAnimationFrame(r));
    expect(Math.round(grid.querySelector('th')!.getBoundingClientRect().top)).toBe(Math.round(box.getBoundingClientRect().top) + 1);
    // An event at 6 AM opens the hours there instead.
    await rerender(<EnUS><EventCalendar defaultMonth={new Date(2025, 2, 4)} defaultView="day" events={[{ id: 'e', title: 'Early flight', start: '2025-03-04T06:00', end: '2025-03-04T07:00' }]} /></EnUS>);
    await expect.element(page.getByRole('grid', { name: 'Tuesday, March 4, 2025' })).toBeInTheDocument();
    const g = page.getByRole('grid').element(), six = g.querySelector('[data-hour="6"]')!.getBoundingClientRect(), h2 = g.querySelector('th')!.getBoundingClientRect();
    expect(six.top - h2.bottom).toBeGreaterThan(0);
    expect(six.top - h2.bottom).toBeLessThan(16);
  });

  test('day: one day, named by its date; Previous and Next move a day; the keys move it a day, PageDown a day too', async () => {
    await render(<EventCalendar id="dy" events={EVENTS} defaultMonth={new Date(2025, 2, 4)} defaultView="day" />);
    await expect.element(page.getByRole('grid', { name: 'Tuesday, March 4, 2025' })).toBeInTheDocument();
    expect(document.querySelectorAll('[role=gridcell]')).toHaveLength(1);
    await userEvent.click(page.getByRole('button', { name: 'Next day' }));
    await expect.element(page.getByRole('heading', { level: 2, name: 'Wednesday, March 5, 2025' })).toBeInTheDocument();
    await userEvent.click(page.getByRole('button', { name: 'Previous day' }));
    cell('2025-03-04').focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(() => document.activeElement?.getAttribute('data-date')).toBe('2025-03-05');
    await userEvent.keyboard('{PageDown}');
    await expect.poll(() => document.activeElement?.getAttribute('data-date')).toBe('2025-03-06');
    await userEvent.keyboard('{PageUp}');
    await expect.poll(() => document.activeElement?.getAttribute('data-date')).toBe('2025-03-05');
  });

  test('week: the keys move a day, PageDown a week; the switch offers Month, Week, Day and Agenda', async () => {
    const views: string[] = [];
    await render(<EventCalendar events={EVENTS} defaultMonth={new Date(2025, 2, 4)} weekStartsOn={0} onViewChange={(v) => views.push(v)} />);
    expect([...document.querySelectorAll('[role=radio]')].map((r) => r.textContent)).toEqual(['Month', 'Week', 'Day', 'Agenda']);
    await userEvent.click(page.getByRole('radio', { name: 'Week' }));
    await userEvent.click(page.getByRole('radio', { name: 'Day' }));
    await userEvent.click(page.getByRole('radio', { name: 'Week' }));
    expect(views).toEqual(['week', 'day', 'week']);
    cell('2025-03-04').focus();
    await userEvent.keyboard('{PageDown}');
    await expect.poll(() => document.activeElement?.getAttribute('data-date')).toBe('2025-03-11');
    await expect.element(page.getByRole('heading', { level: 2, name: 'March 9 – 15, 2025' })).toBeInTheDocument();
    await userEvent.keyboard('{End}');
    await expect.poll(() => document.activeElement?.getAttribute('data-date')).toBe('2025-03-15');
  });

  test('week: today has a line at the time now that moves with the clock, and the time zone shows over the hours', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'], now: new Date(2025, 2, 4, 10, 0) });
    try {
      await render(<EventCalendar events={EVENTS} defaultView="week" weekStartsOn={0} />);
      const line = () => cell('2025-03-04').querySelector<HTMLElement>('[aria-hidden]:not(span)')!;
      const hours = () => line().parentElement!.getBoundingClientRect().top;
      await expect.poll(() => Math.round(line().getBoundingClientRect().top - hours())).toBe(480);
      vi.advanceTimersByTime(30 * 60000);
      await expect.poll(() => Math.round(line().getBoundingClientRect().top - hours())).toBe(504);
      expect(cell('2025-03-05').querySelector('[aria-hidden]:not(span)')).toBeNull();
      const zone = page.getByRole('grid').element().querySelector('thead td')!;
      expect([zone.getAttribute('aria-hidden'), zone.textContent.length > 0]).toEqual(['true', true]);
    } finally { vi.useRealTimers(); }
  });

  test('below 640px the week shows as the agenda, which fits a phone; the day stays a day', async () => {
    const [w, h] = [window.innerWidth, window.innerHeight];
    await page.viewport(360, 700);
    try {
      const { rerender } = await render(<EventCalendar events={EVENTS} defaultMonth={new Date(2025, 2, 4)} view="week" />);
      await expect.element(page.getByText('Design review').first()).toBeInTheDocument();
      expect(document.querySelector('[role=grid]')).toBeNull();
      await rerender(<EnUS><EventCalendar events={EVENTS} defaultMonth={new Date(2025, 2, 4)} view="day" /></EnUS>);
      await expect.element(page.getByRole('grid', { name: 'Tuesday, March 4, 2025' })).toBeInTheDocument();
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
    } finally {
      await page.viewport(w, h);
    }
  });

  test('its text reads 4.5:1 on its background, and an event\'s on each tone, in every theme', async () => {
    await render(<EventCalendar id="c" events={EVENTS} defaultMonth={MARCH} />);
    const day = () => css(document.querySelector('[role="gridcell"]')).backgroundColor;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      expect(contrast(css(el('c')).color, day()), th).toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(el('c')).color, color('var(--bg)')), th + ' toolbar').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(document.querySelector('th')).color, color('var(--bg)')), th + ' weekday').toBeGreaterThanOrEqual(4.5);
      for (const b of document.querySelectorAll<HTMLElement>('button[data-event-id]')) expect(contrast(css(b).color, css(b).backgroundColor), th + ' ' + b.className).toBeGreaterThanOrEqual(4.5);
    }
  });

  // The toolbar and the weekday names sit on the page, as a Table's caption does; the days and the hours box are
  // the raised surface. Filled whole, it was a slab a step above the page in dark with the toolbar flush to its edge.
  test('the days and the hours are raised, the toolbar sits on the page', async () => {
    const screen = await render(<EventCalendar id="c" events={EVENTS} defaultMonth={MARCH} />);
    for (const th of ['blue-light', 'blue-dark']) {
      document.documentElement.setAttribute('data-theme', th);
      expect([css(el('c')).backgroundColor, css(document.querySelector('[role="gridcell"]')).backgroundColor], th).toEqual(['rgba(0, 0, 0, 0)', color('var(--bg-raised)')]);
    }
    document.documentElement.removeAttribute('data-theme');
    await screen.rerender(<EventCalendar id="c" events={EVENTS} defaultMonth={MARCH} view="week" />);
    // the box the hours scroll in
    let box: Element | null = document.querySelector('[role="grid"]');
    while (box && css(box).overflowY !== 'auto') box = box.parentElement;
    expect(css(box).backgroundColor).toBe(color('var(--bg-raised)'));
  });
});

describe('EventCalendar and the screen width', () => {
  test('a re-render reads the width without making a new media query each time (one shared list per query)', async () => {
    const screen = await render(<EventCalendar events={EVENTS} defaultMonth={MARCH} />);
    const spy = vi.spyOn(window, 'matchMedia');
    try {
      for (let k = 0; k < 3; k++) await screen.rerender(<EventCalendar events={EVENTS} defaultMonth={MARCH} maxPerDay={k + 2} />);
      expect(spy).not.toHaveBeenCalled();
    } finally { spy.mockRestore(); }
  });
});

describe('EventCalendar labels', () => {
  test('eventCount and moreEvents say the count as given, in the locale\'s digits ("٢ acara", "+٣ lagi")', () => {
    expect([idLabels.eventCount(2, '٢'), idLabels.moreEvents(3, '٣'), idLabels.eventCount(0, '٠')]).toEqual(['٢ acara', '+٣ lagi', 'Tidak ada acara']);
  });

  test('eventChanged says the moved event\'s title, then its new day and time ("Rapat desain, sekarang …")', () => {
    expect(idLabels.eventChanged('Rapat desain', 'Kamis, 6 Maret, 14.00 sampai 15.00')).toBe('Rapat desain, sekarang Kamis, 6 Maret, 14.00 sampai 15.00');
  });
});

describe('EventCalendar held state', () => {
  test('held down: "+N more" fills one step past its hover (--event-calendar-more-bg-pressed), and its text or icon keeps 4.5:1 on it in every theme', async () => {
    await render(<EventCalendar events={Array.from({ length: 5 }, (_, i) => ({ id: 'e' + i, title: 'Call ' + (i + 1), start: `2025-03-06T1${i}:00` }))} defaultMonth={MARCH} maxPerDay={3} />);
    const b = page.getByRole('button', { name: '+3 more' }).element() as HTMLElement;
    const f = () => b;
    const low = await press(b, async () => {
      await expect.poll(() => css(f()).backgroundColor).toBe(color('var(--fill)'));
      const out: string[] = [];
      for (const th of THEMES) {
        document.documentElement.setAttribute('data-theme', th);
        const r = contrast(css(f()).color, css(f()).backgroundColor);
        if (r < 4.5) out.push(`${th}: ${r.toFixed(2)}`);
      }
      document.documentElement.removeAttribute('data-theme');
      return out;
    });
    expect(low).toEqual([]);
  });
  test('times read the same in every engine: a narrow space before AM (older Chrome and Safari) is written as the plain one Node writes, so server text hydrates', async () => {
    const parts = Intl.DateTimeFormat.prototype.formatToParts;
    const spy = vi.spyOn(Intl.DateTimeFormat.prototype, 'formatToParts').mockImplementation(function (this: Intl.DateTimeFormat, d?: Date | number) {
      return parts.call(this, d).map((x) => (x.type === 'literal' ? { ...x, value: x.value.replace(/ /g, '\u202f') } : x));
    });
    try {
      const html = renderToString(<EnUS><EventCalendar events={EVENTS} defaultMonth={MARCH} /></EnUS>);
      expect(html).not.toMatch(/[\u2009\u202f]/);
      expect(html).toContain('9:30 AM');
    } finally { spy.mockRestore(); }
  });
});

// Creating and moving: a calendar that moves its events as onEventMove says, as an app does.
const stamp = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
function Planner({ log = [] as string[], events = EVENTS, ...rest }: { log?: string[]; events?: CalendarEvent[] } & Partial<React.ComponentProps<typeof EventCalendar>>) {
  const [list, setList] = React.useState(events);
  return (
    <EventCalendar events={list} defaultMonth={MARCH} weekStartsOn={0} {...rest}
      onEventMove={(e, c) => { log.push(`${e.id} ${stamp(c.start)} ${stamp(c.end)}${c.allDay ? ' all day' : ''}`); setList((l) => l.map((x) => (x.id === e.id ? { ...x, start: c.start, end: c.end } : x))); }} />
  );
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const fire = (type: string, target: EventTarget, x: number, y: number, pointerType = 'mouse') =>
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType, isPrimary: true }));
const middle = (n: Element) => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] as const; };
// A day's all-day row and its hours, in the week and day views: after its hidden name, in that order.
const pinned = (d: string) => cell(d).children[1]!, hoursOf = (d: string) => cell(d).lastElementChild!;
// The slot being dragged out: the one place in the hours with a length but no event.
const ghostIn = (d: string) => hoursOf(d).querySelector<HTMLElement>(':scope > [aria-hidden][style*="--srp-evc-for"]');
// A point in a day's hours (week and day views), at an hour of the day.
const at = (d: string, hour: number) => { const r = hoursOf(d).getBoundingClientRect(); return [r.left + r.width / 2, r.top + (r.height * hour) / 24] as const; };
// A drag with a mouse (or another pointer) from a point, through the next ones, letting React draw after each step.
async function drag(from: Element, points: (readonly [number, number])[], start = middle(from), pointerType = 'mouse', release = true) {
  fire('pointerdown', from, start[0], start[1], pointerType);
  for (const [x, y] of points) { fire('pointermove', document, x, y, pointerType); await tick(); }
  if (release) { const [x, y] = points.at(-1) ?? start; fire('pointerup', document, x, y, pointerType); await tick(); }
}
const eventIn = (d: string, id: string) => cell(d).querySelector<HTMLElement>(`[data-event-id="${id}"]`);
const said = () => document.querySelector('[data-srp-announcer]')?.textContent;

describe('EventCalendar creating and moving', () => {
  test('onSlotSelect: a press on a day\'s empty space, or Enter or Space on a day, chooses the whole day; a press on an event doesn\'t', async () => {
    const slots: string[] = [], clicked: string[] = [];
    await render(<EventCalendar events={EVENTS} defaultMonth={MARCH} weekStartsOn={0} onSlotSelect={(s) => slots.push(`${stamp(s.start)} ${stamp(s.end)} ${s.allDay}`)} onEventClick={(e) => clicked.push(e.id)} />);
    await userEvent.click(cell('2025-03-05'));
    expect(slots).toEqual(['2025-03-05T00:00 2025-03-05T00:00 true']);
    await userEvent.click(eventIn('2025-03-04', 'b')!);
    expect([slots.length, clicked]).toEqual([1, ['b']]);
    cell('2025-03-05').focus();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await userEvent.keyboard(' ');
    expect(slots.slice(1)).toEqual(['2025-03-06T00:00 2025-03-06T00:00 true', '2025-03-06T00:00 2025-03-06T00:00 true']);
  });

  test('in the hours, a press chooses the hour from the half hour pressed, and a drag down chooses its span by quarter hours, outlined as it goes', async () => {
    const slots: string[] = [];
    await render(<EventCalendar events={EVENTS} defaultMonth={new Date(2025, 2, 4)} defaultView="week" weekStartsOn={0} onSlotSelect={(s) => slots.push(`${stamp(s.start)} ${stamp(s.end)} ${s.allDay}`)} />);
    const hours = hoursOf('2025-03-05');
    await drag(hours, [], at('2025-03-05', 10.2));
    await drag(hours, [at('2025-03-05', 10.6), at('2025-03-05', 11.4)], at('2025-03-05', 10.2), 'mouse', false);
    // A drag's outline is drawn when React gets to it, a task of its own that WebKit can run after the test's next
    // timer, so it's waited for rather than read at once.
    await expect.poll(() => ['--srp-evc-at', '--srp-evc-for'].map((v) => ghostIn('2025-03-05')?.style.getPropertyValue(v))).toEqual(['10', '1.5']);
    const ghost = ghostIn('2025-03-05')!;
    // Its outline is a color of its own: a page that recolors the calendar's focus ring leaves it alone.
    ghost.parentElement!.style.setProperty('--event-calendar-focus-ring', 'rgb(1, 2, 3)');
    expect(css(ghost).borderTopColor).toBe(color('var(--fg-accent)'));
    fire('pointerup', document, ...at('2025-03-05', 11.4)); await tick();
    // The all-day row is the whole day, as the month's days are.
    await drag(pinned('2025-03-05'), []);
    expect(slots).toEqual(['2025-03-05T10:00 2025-03-05T11:00 false', '2025-03-05T10:00 2025-03-05T11:30 false', '2025-03-05T00:00 2025-03-05T00:00 true']);
    expect(ghostIn('2025-03-05')).toBeNull();
  });

  test('onEventMove: an event dragged to another day keeps its time, is drawn there as it goes, is said in words, and the press isn\'t a click', async () => {
    const log: string[] = [], clicked: string[] = [];
    await render(<Planner log={log} onEventClick={(e) => clicked.push(e.id)} />);
    const b = eventIn('2025-03-04', 'b')!;
    expect([b.classList.contains('srp-event-calendar__event--movable'), b.getAttribute('aria-keyshortcuts')]).toEqual([true, 'Shift+ArrowLeft Shift+ArrowRight Shift+ArrowUp Shift+ArrowDown']);
    await drag(b, [middle(cell('2025-03-05')), middle(cell('2025-03-06'))], middle(b), 'mouse', false);
    expect([eventIn('2025-03-04', 'b'), eventIn('2025-03-06', 'b')?.classList.contains('srp-event-calendar__event--dragging'), document.querySelector('[data-component=event-calendar]')!.hasAttribute('data-dragging')]).toEqual([null, true, true]);
    fire('pointerup', document, ...middle(cell('2025-03-06'))); await tick();
    expect(log).toEqual(['b 2025-03-06T14:00 2025-03-06T15:00']);
    await expect.poll(said).toBe('Design review, now Thursday, March 6, 2:00 PM to 3:00 PM');
    eventIn('2025-03-06', 'b')!.click();
    expect(clicked).toEqual([]);
    await userEvent.click(eventIn('2025-03-06', 'b')!);
    expect(clicked).toEqual(['b']);
  });

  test('in the hours, an event drags by quarter hours and to another day, and its end drags its length (a quarter hour at least)', async () => {
    const log: string[] = [];
    await render(<Planner log={log} defaultMonth={new Date(2025, 2, 4)} defaultView="week" />);
    await drag(eventIn('2025-03-04', 'b')!, [at('2025-03-04', 14.6), at('2025-03-05', 15.5)], at('2025-03-04', 14.5));
    expect(log).toEqual(['b 2025-03-05T15:00 2025-03-05T16:00']);
    const end = cell('2025-03-05').querySelector('[data-resize="b"]')!;
    await drag(end, [at('2025-03-05', 16.2), at('2025-03-05', 16.6)], at('2025-03-05', 16));
    await drag(cell('2025-03-05').querySelector('[data-resize="b"]')!, [at('2025-03-05', 15.5), at('2025-03-05', 14)], at('2025-03-05', 16.5));
    expect(log.slice(1)).toEqual(['b 2025-03-05T15:00 2025-03-05T16:30', 'b 2025-03-05T15:00 2025-03-05T15:15']);
  });

  test('Shift and the arrow keys move the focused event, and focus follows it to its new day; Escape during a drag puts it back; a touch drag doesn\'t move it', async () => {
    const log: string[] = [];
    const r = await render(<Planner log={log} />);
    eventIn('2025-03-04', 'b')!.focus();
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    await expect.poll(() => document.activeElement === eventIn('2025-03-05', 'b')).toBe(true);
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
    await expect.poll(() => document.activeElement === eventIn('2025-03-12', 'b')).toBe(true);
    expect(log).toEqual(['b 2025-03-05T14:00 2025-03-05T15:00', 'b 2025-03-12T14:00 2025-03-12T15:00']);
    await drag(eventIn('2025-03-12', 'b')!, [middle(cell('2025-03-13')), middle(cell('2025-03-14'))], undefined, 'mouse', false);
    await expect.poll(() => eventIn('2025-03-14', 'b')).not.toBeNull();   // React may draw the last move after the drag's own wait
    await userEvent.keyboard('{Escape}');
    fire('pointerup', document, ...middle(cell('2025-03-14'))); await tick();
    expect([eventIn('2025-03-12', 'b') !== null, log.length]).toEqual([true, 2]);
    await drag(eventIn('2025-03-12', 'b')!, [middle(cell('2025-03-13')), middle(cell('2025-03-14'))], undefined, 'touch');
    expect([eventIn('2025-03-12', 'b') !== null, log.length]).toEqual([true, 2]);
    // In the hours, up and down are a quarter hour; an all-day event there stays on its day.
    await r.rerender(<Planner log={log} events={[...EVENTS, { id: 'e', title: 'Retro', start: '2025-03-13T16:00', end: '2025-03-13T16:30' }]} defaultMonth={new Date(2025, 2, 12)} defaultView="week" key="week" />);
    eventIn('2025-03-12', 'c')!.focus();
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
    expect(log.length).toBe(2);
    await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    expect(log.at(-1)).toBe('c 2025-03-11T00:00 2025-03-11T00:00 all day');
    await expect.poll(() => document.activeElement === eventIn('2025-03-11', 'c')).toBe(true);
    eventIn('2025-03-13', 'e')!.focus();
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
    expect(log.at(-1)).toBe('e 2025-03-13T16:15 2025-03-13T16:45');
  });

  test('moved onto a day with no room left, it goes under "+N more" and the day takes focus; without onEventMove nothing moves', async () => {
    const full: CalendarEvent[] = [
      { id: 'x', title: 'Breakfast', start: '2025-03-06T08:00' }, { id: 'y', title: 'Lunch', start: '2025-03-06T12:00' },
      { id: 'z', title: 'Late call', start: '2025-03-05T20:00' },
    ];
    await render(<Planner events={full} maxPerDay={2} />);
    eventIn('2025-03-05', 'z')!.focus();
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    await expect.poll(() => document.activeElement === cell('2025-03-06')).toBe(true);
    expect(eventIn('2025-03-06', 'z')).toBeNull();
  });

  test('without onEventMove an event neither drags nor moves with the keys, and isn\'t marked as movable', async () => {
    const clicked: string[] = [];
    await render(<EventCalendar events={EVENTS} defaultMonth={MARCH} weekStartsOn={0} onEventClick={(e) => clicked.push(e.id)} />);
    const b = eventIn('2025-03-04', 'b')!;
    expect([b.classList.contains('srp-event-calendar__event--movable'), b.hasAttribute('aria-keyshortcuts')]).toEqual([false, false]);
    await drag(b, [middle(cell('2025-03-05')), middle(cell('2025-03-06'))]);
    b.focus();
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect([eventIn('2025-03-04', 'b') === b, document.activeElement === b]).toEqual([true, true]);
  });

  test('with a locale of its own its times and heading keep that locale\'s order in a page of the other direction, while the grid stays the page\'s', async () => {
    const week = [{ id: 'a', title: 'Standup', start: '2026-11-17T09:00', end: '2026-11-17T09:30' }, { id: 'b', title: 'Review', start: '2026-11-18T10:00', end: '2026-11-18T11:00' }];
    const { unmount } = await render(<div dir="rtl"><EventCalendar id="en" events={week} locale="en" defaultView="week" defaultMonth={new Date(2026, 10, 16)} /></div>);
    const grid = el('en').querySelector('[role="grid"]')!;
    expect([readsLeftToRight(el('en'), '9:00 AM'), readsLeftToRight(el('en'), '9 AM'), readsLeftToRight(el('en'), 'November 15 – 21, 2026'), getComputedStyle(grid).direction]).toEqual([true, true, true, 'rtl']);
    // An hour-long event puts its time over its title: both start on the page's side, the right.
    const right = (text: string) => { const w = document.createTreeWalker(el('en'), NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent === text) { const r = document.createRange(); r.selectNodeContents(n); return Math.round(r.getBoundingClientRect().right); } return NaN; };
    expect(right('10:00 AM')).toBe(right('Review'));
    await unmount();
    await render(<EventCalendar id="ar" events={week} locale="ar-EG" defaultView="week" defaultMonth={new Date(2026, 10, 16)} />);
    const heading = el('ar').querySelector('[role="heading"], h2, h3')!.textContent;
    expect([readsLeftToRight(el('ar'), heading), getComputedStyle(el('ar').querySelector('[role="grid"]')!).direction]).toEqual([false, 'ltr']);
  });

  test('right to left: Previous and Next point the way the month goes, each flipped once (Previous points right)', async () => {
    await render(<div dir="rtl"><EventCalendar id="rt" events={[]} locale="en" defaultMonth={new Date(2026, 10, 1)} /></div>);
    // The x scale an arrow is drawn at: its box's times its svg's.
    const across = (name: string) => {
      const svg = page.getByRole('button', { name }).element().querySelector('svg')!, box = svg.parentElement!;
      const x = (e: Element) => { const v = getComputedStyle(e).scale; return v === 'none' ? 1 : Number(v.split(' ')[0]); };
      return x(box) * x(svg);
    };
    expect([across('Previous month'), across('Next month')]).toEqual([-1, -1]);
  });
});

describe('EventCalendar: the 18 December bug hunt, run 2', () => {

  test('unmounted in the middle of a drag, releasing the pointer moves nothing, and Escape is left alone', async () => {
    const moved = vi.fn();
    const r = await render(<EventCalendar events={EVENTS} defaultMonth={MARCH} weekStartsOn={0} onEventMove={moved} />);
    const b = eventIn('2025-03-04', 'b')!;
    await drag(b, [middle(cell('2025-03-05')), middle(cell('2025-03-06'))], middle(b), 'mouse', false);
    expect(document.querySelector('[data-dragging]')).not.toBeNull();
    await r.unmount();
    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.body.dispatchEvent(esc);
    fire('pointerup', document, 100, 100);
    await tick();
    expect([moved.mock.calls.length, esc.defaultPrevented]).toEqual([0, false]);
  });

  test('a day that doesn\'t exist (2025-02-30) shows nowhere, and year 50 isn\'t 1950', async () => {
    const r = await render(<EventCalendar events={[
      { id: 'bad', title: 'Ghost day', start: '2025-02-30', allDay: true },
      { id: 'old', title: 'Ancient event', start: '0050-03-10', allDay: true },
    ]} defaultMonth={MARCH} weekStartsOn={0} />);
    expect(names('2025-03-02')).toEqual([]);
    await r.unmount();
    await render(<EventCalendar events={[{ id: 'old', title: 'Ancient event', start: '0050-03-10', allDay: true }]} defaultMonth={new Date(1950, 2, 1)} weekStartsOn={0} />);
    expect(names('1950-03-10')).toEqual([]);
  });

  test('maxPerDay Infinity shows every event of a day, with no "+N more"', async () => {
    const busy: CalendarEvent[] = Array.from({ length: 5 }, (_, i) => ({ id: 'e' + i, title: 'Call ' + (i + 1), start: `2025-03-06T1${i}:00` }));
    await render(<EventCalendar events={busy} defaultMonth={MARCH} maxPerDay={Infinity} />);
    expect(cell('2025-03-06').querySelectorAll('button[data-event-id]')).toHaveLength(5);
    expect(page.getByRole('button', { name: /more/ }).query()).toBeNull();
  });
});

describe('EventCalendar: the 19 December audit', () => {
  test('Shift+ArrowDown into next month turns the page only once the app moves the event there', async () => {
    const ev: CalendarEvent[] = [{ id: 'end', title: 'Month end', start: '2025-03-28T10:00', end: '2025-03-28T11:00' }];
    const heading = () => page.getByRole('heading', { level: 2 }).element().textContent;
    const button = () => document.querySelector<HTMLButtonElement>('button[data-event-id="end"]')!;
    // The app turns the move down: the reader stays in March, on the event.
    const no = vi.fn();
    const s = await render(<SerupaProvider locale="en-US"><EventCalendar events={ev} defaultMonth={MARCH} onEventMove={no} /></SerupaProvider>);
    button().focus();
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
    expect(no).toHaveBeenCalledTimes(1);
    expect(heading()).toBe('March 2025');
    await s.unmount();
    // The app takes it: April, with focus on the moved event.
    function Moves() {
      const [list, setList] = React.useState(ev);
      return <SerupaProvider locale="en-US"><EventCalendar events={list} defaultMonth={MARCH} onEventMove={(e, { start, end }) => setList([{ ...e, start, end }])} /></SerupaProvider>;
    }
    await render(<Moves />);
    button().focus();
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
    await expect.poll(heading).toBe('April 2025');
    await expect.poll(() => document.activeElement === button() && button().closest('td')?.dataset.date).toBe('2025-04-04');
  });
});

test('the lines between days are border-subtle, each drawn once, in the month and in the hours', async () => {
  for (const view of ['month', 'week'] as const) {
    const r = await render(<EventCalendar events={[]} defaultMonth={MARCH} defaultView={view} />);
    const grid = page.getByRole('grid').element(), days = [...grid.querySelectorAll('[role="gridcell"]')];
    expect(linesDrawnTwice(grid), view).toEqual([]);
    expect([css(days[1]!).borderInlineEndWidth, css(days[1]!).borderInlineEndColor], view).toEqual(['1px', color('var(--border-subtle)')]);
    // The month closes its own frame; in the hours the box round them does, so the last day adds none beside it.
    expect(css(days[6]!).borderInlineEndWidth, view).toBe(view === 'month' ? '1px' : '0px');
    await r.unmount();
  }
});

test('day names are 12px in the month and the week, and days of other months step back to fg-tertiary', async () => {
  const { rerender } = await render(<EventCalendar data-testid="small" events={[]} defaultMonth={MARCH} weekStartsOn={0} />);
  const root = () => document.querySelector('[data-testid=small]')!;
  expect(css(root().querySelector('[role=grid] th')).fontSize).toBe('12px');
  expect(css(root().querySelector('td[data-date^="2025-04"] > span[aria-hidden]')).color).toBe(color('var(--fg-tertiary)'));
  await rerender(<EventCalendar key="w" data-testid="small" events={[]} defaultMonth={MARCH} weekStartsOn={0} defaultView="week" />);
  await expect.poll(() => css(root().querySelector('[role=grid] th')).fontSize).toBe('12px');
});
