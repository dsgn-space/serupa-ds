import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, css, color } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { Field } from '../Field/Field';
import { RangeCalendar } from './RangeCalendar';

const nov = new Date(2026, 10, 1);
const day = (iso: string) => document.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)!;
const status = () => document.querySelector('[data-component="range-calendar"] > p[aria-live]')!.textContent;
type Got = { start: Date; end: Date };
function Stay({ log = [] as [Got, { start: string; end: string }][], ...rest }: { log?: [Got, { start: string; end: string }][] } & Partial<React.ComponentProps<typeof RangeCalendar>>) {
  return <SerupaProvider locale="en-US"><RangeCalendar defaultMonth={nov} onValueChange={(r, { iso }) => log.push([r, iso])} {...rest} /></SerupaProvider>;
}

let errors: MockInstance<typeof console.error>;
beforeEach(() => { errors = vi.spyOn(console, 'error'); });
afterEach(() => { expect(errors).not.toHaveBeenCalled(); errors.mockRestore(); document.documentElement.removeAttribute('data-theme'); });

describe('RangeCalendar', () => {
  test('a parent that renders again with the same props doesn\'t draw the days again; the preview still follows the pointer', async () => {
    // isDateDisabled is asked once a day drawn: counting the calls counts the days drawn.
    const isDateDisabled = vi.fn(() => false);
    const r = await render(<RangeCalendar defaultMonth={nov} months={2} isDateDisabled={isDateDisabled} locale="en-US" />);
    isDateDisabled.mockClear();
    await r.rerender(<RangeCalendar defaultMonth={nov} months={2} isDateDisabled={isDateDisabled} locale="en-US" />);
    expect(isDateDisabled).not.toHaveBeenCalled();
    await userEvent.click(day('2026-11-03'));
    await userEvent.hover(day('2026-12-02'));
    await expect.poll(() => day('2026-11-30').getAttribute('aria-label')).toBe('Monday, November 30, 2026, in the range');
    expect(day('2026-12-02').getAttribute('aria-label')).toBe('Wednesday, December 2, 2026, End date');
  });

  test('a group named "Choose dates" with a month grid; the ends are selected days named "start date" and "end date", the days between "in the range"; props reach the root', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<Stay ref={ref} id="rc" className="extra" data-x="y" defaultValue={{ start: '2026-11-03', end: '2026-11-05' }} />);
    const e = document.getElementById('rc')!;
    expect([ref.current === e, e.className, e.dataset.x, e.dataset.component]).toEqual([true, 'srp-range-calendar extra', 'y', 'range-calendar']);
    await expect.element(page.getByRole('group', { name: 'Choose dates' })).toBeVisible();
    await expect.element(page.getByRole('grid', { name: 'November 2026' })).toBeVisible();
    expect([day('2026-11-03'), day('2026-11-04'), day('2026-11-05'), day('2026-11-06')].map((b) => b.getAttribute('aria-label'))).toEqual([
      'Tuesday, November 3, 2026, Start date', 'Wednesday, November 4, 2026, in the range', 'Thursday, November 5, 2026, End date', 'Friday, November 6, 2026']);
    expect([day('2026-11-03').parentElement!.getAttribute('aria-selected'), day('2026-11-04').classList.contains('srp-calendar__day--in-range')]).toEqual(['true', true]);
    expect(status()).toBe('Selected range: Nov 3 – 5, 2026');
  });

  test('in a Field, the Field\'s label names the group, as it names a RadioGroup, and its hint describes it; its own aria-label still wins', async () => {
    await render(<SerupaProvider locale="en-US">
      <Field label="Stay" hint="Up to 14 nights"><RangeCalendar defaultMonth={nov} /></Field>
      <Field label="Leave"><RangeCalendar defaultMonth={nov} aria-label="Annual leave" /></Field>
    </SerupaProvider>);
    await expect.element(page.getByRole('group', { name: 'Stay' })).toHaveAccessibleDescription('Up to 14 nights');
    await expect.element(page.getByRole('group', { name: 'Annual leave' })).toBeVisible();
  });

  test('the first press is the start, a day before it moves it, the next on or after it is the end; the days between preview under the pointer; the value changes only when both are picked', async () => {
    const log: [Got, { start: string; end: string }][] = [];
    await render(<Stay log={log} />);
    expect(status()).toBe('Choose the start date');
    await userEvent.click(day('2026-11-10'));
    expect(status()).toBe('Choose the end date');
    await userEvent.hover(day('2026-11-13'));
    expect(day('2026-11-12').classList.contains('srp-calendar__day--in-range')).toBe(true);
    await userEvent.hover(day('2026-11-07'));
    expect(day('2026-11-08').classList.contains('srp-calendar__day--in-range')).toBe(false);
    await userEvent.click(day('2026-11-07'));
    expect([log, status()]).toEqual([[], 'Choose the end date']);
    await userEvent.click(day('2026-11-10'));
    expect(log.map(([, iso]) => iso)).toEqual([{ start: '2026-11-07', end: '2026-11-10' }]);
    expect(log[0]![0].start).toEqual(new Date(2026, 10, 7));
    expect(status()).toBe('Selected range: Nov 7 – 10, 2026');
    await userEvent.click(day('2026-11-20'));
    await userEvent.click(day('2026-11-20'));
    expect(log.at(-1)![1]).toEqual({ start: '2026-11-20', end: '2026-11-20' });
    expect(day('2026-11-20').getAttribute('aria-label')).toBe('Friday, November 20, 2026, Start date, End date');
  });

  test('with keys: Enter picks, the arrows preview the range, Escape drops a half-picked range and goes no further', async () => {
    const log: [Got, { start: string; end: string }][] = [], outer = vi.fn();
    await render(<div onKeyDown={(e) => { if (e.key === 'Escape') outer(); }}><Stay log={log} defaultValue={{ start: '2026-11-03', end: '2026-11-05' }} /></div>);
    day('2026-11-03').focus();
    await userEvent.keyboard('{ArrowRight}{Enter}{ArrowRight}{ArrowRight}');
    expect(day('2026-11-05').getAttribute('aria-label')).toBe('Thursday, November 5, 2026, in the range');
    await userEvent.keyboard('{Escape}');
    expect(outer).not.toHaveBeenCalled();
    expect(status()).toBe('Selected range: Nov 3 – 5, 2026');
    expect(day('2026-11-06').getAttribute('aria-label')).toBe('Friday, November 6, 2026');
    await userEvent.keyboard('{Escape}');
    expect(outer).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(log.map(([, iso]) => iso)).toEqual([{ start: '2026-11-06', end: '2026-11-13' }]);
  });

  test('the rest of the keys: Tab reaches the start day, Up a week back, Home and End the week’s ends, Page Down and Page Up a month on and back, Space picks', async () => {
    const log: [Got, { start: string; end: string }][] = [];
    await render(<SerupaProvider locale="en-US"><button type="button">Before</button><RangeCalendar defaultMonth={nov} weekStartsOn={0} defaultValue={{ start: '2026-11-11', end: '2026-11-12' }} onValueChange={(r, { iso }) => log.push([r, iso])} /></SerupaProvider>);
    page.getByRole('button', { name: 'Before' }).element().focus();
    // Previous month, the heading (it opens the months), Next month, then the days.
    await userEvent.keyboard('{Tab}{Tab}{Tab}{Tab}');
    expect(document.activeElement).toBe(day('2026-11-11'));
    await userEvent.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(day('2026-11-04'));
    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(day('2026-11-01'));
    await userEvent.keyboard('{End} ');
    expect(document.activeElement).toBe(day('2026-11-07'));
    await userEvent.keyboard('{PageDown}{PageDown}{PageUp}');
    expect(document.activeElement).toBe(day('2026-12-07'));
    await userEvent.keyboard(' ');
    expect(log.map(([, iso]) => iso)).toEqual([{ start: '2026-11-07', end: '2026-12-07' }]);
  });

  test('controlled: shows what it is given; leaving the days puts the preview back on the one end picked', async () => {
    const log: [Got, { start: string; end: string }][] = [];
    await render(<Stay log={log} value={{ start: '2026-11-03', end: '2026-11-05' }} />);
    await userEvent.click(day('2026-11-16'));
    await userEvent.hover(day('2026-11-19'));
    expect(day('2026-11-18').classList.contains('srp-calendar__day--in-range')).toBe(true);
    await userEvent.hover(page.getByText('Choose the end date'));
    await userEvent.unhover(day('2026-11-19'));
    expect(day('2026-11-18').classList.contains('srp-calendar__day--in-range')).toBe(false);
    await userEvent.click(day('2026-11-17'));
    expect(log.length).toBe(1);
    expect(day('2026-11-04').classList.contains('srp-calendar__day--in-range')).toBe(true);
  });

  test('two months: the range runs across both, the first turns back and the second forward, and one pair moves both', async () => {
    const months: Date[] = [];
    await render(<Stay months={2} defaultValue={{ start: '2026-11-28', end: '2026-12-02' }} onMonthChange={(m) => months.push(m)} />);
    expect(page.getByRole('grid').elements().map((g) => g.getAttribute('aria-labelledby') && document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent)).toEqual(['November 2026', 'December 2026']);
    expect(day('2026-12-01').classList.contains('srp-calendar__day--in-range')).toBe(true);
    await userEvent.click(page.getByRole('button', { name: 'Next month' }).last());
    expect(months).toEqual([new Date(2026, 11, 1)]);
    await expect.element(page.getByRole('grid', { name: 'January 2027' })).toBeVisible();
  });

  test('two months on a screen under 640px: one shows, its arrows turn it, a range can run into the next month, and wider brings the second back', async () => {
    const log: [Got, { start: string; end: string }][] = [];
    const shown = () => page.getByRole('grid').elements().map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent);
    try {
      await page.viewport(390, 800);
      await render(<Stay months={2} defaultValue={{ start: '2026-11-28', end: '2026-12-02' }} log={log} />);
      expect(shown()).toEqual(['November 2026']);
      await userEvent.click(day('2026-11-20'));
      await userEvent.click(page.getByRole('button', { name: 'Next month' }));
      expect(shown()).toEqual(['December 2026']);
      await userEvent.click(day('2026-12-03'));
      expect(log.map((l) => l[1])).toEqual([{ start: '2026-11-20', end: '2026-12-03' }]);
      await page.viewport(900, 700);
      await expect.poll(shown).toEqual(['December 2026', 'January 2027']);
    } finally { await page.viewport(900, 700); }
  });

  test('two months: an arrow across the edge between them moves focus to the other grid, and the months stay put; past the last, they turn', async () => {
    const months: Date[] = [];
    await render(<Stay months={2} onMonthChange={(m) => months.push(m)} />);
    const shown = () => page.getByRole('grid').elements().map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent);
    const at = () => (document.activeElement as HTMLElement).dataset.date;
    day('2026-11-30').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect([shown(), at()]).toEqual([['November 2026', 'December 2026'], '2026-12-01']);
    await userEvent.keyboard('{ArrowLeft}');
    expect([shown(), at()]).toEqual([['November 2026', 'December 2026'], '2026-11-30']);
    await userEvent.keyboard('{PageDown}');
    expect([shown(), at(), months]).toEqual([['November 2026', 'December 2026'], '2026-12-30', []]);
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect([shown(), at(), months]).toEqual([['December 2026', 'January 2027'], '2027-01-01', [new Date(2026, 11, 1)]]);
  });

  test('a disabled day can’t be an end but can sit inside; min and max hold too', async () => {
    const log: [Got, { start: string; end: string }][] = [];
    await render(<Stay log={log} min="2026-11-02" isDateDisabled={(d) => d.getDate() === 12} />);
    day('2026-11-12').click();   // a disabled day (aria-disabled) takes the press but picks nothing
    day('2026-11-01').click();
    expect(status()).toBe('Choose the start date');
    await userEvent.click(day('2026-11-10'));
    await userEvent.click(day('2026-11-14'));
    expect(log.map(([, iso]) => iso)).toEqual([{ start: '2026-11-10', end: '2026-11-14' }]);
    expect(day('2026-11-12').getAttribute('aria-label')).toBe('Thursday, November 12, 2026, in the range');
  });

  test('with no value or month it opens on today’s month, or on min’s or max’s when today is outside them', async () => {
    const today = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date());
    const { unmount } = await render(<Stay defaultMonth={undefined} />);
    await expect.element(page.getByRole('grid', { name: today })).toBeVisible();
    await unmount();
    const before = await render(<Stay defaultMonth={undefined} max="2020-03-10" />);
    await expect.element(page.getByRole('grid', { name: 'March 2020' })).toBeVisible();
    await before.unmount();
    await render(<Stay defaultMonth={undefined} min="2099-05-02" />);
    await expect.element(page.getByRole('grid', { name: 'May 2099' })).toBeVisible();
  });

  test('hydrated on the 1st from a server still on the 31st: no mismatch, then the visitor\'s month, said to onMonthChange (GR396)', async () => {
    const { hydrateRoot } = await import('react-dom/client');
    const { flushSync } = await import('react-dom');
    const { renderToString } = await import('react-dom/server');
    const months: string[] = [];
    const ui = <SerupaProvider locale="en-US"><RangeCalendar onMonthChange={(m) => months.push(m.toDateString())} /></SerupaProvider>;
    vi.useFakeTimers({ toFake: ['Date'] });
    const host = document.createElement('div');
    const errors: string[] = [], logError = console.error;
    let root: ReturnType<typeof hydrateRoot> | undefined;
    const grid = () => { const g = host.querySelector('[role="grid"]')!; return g.getAttribute('aria-label') ?? document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent; };
    try {
      vi.setSystemTime(new Date(2026, 9, 31, 22, 0));
      host.innerHTML = renderToString(ui);
      document.body.appendChild(host);
      expect(grid()).toBe('October 2026');
      vi.setSystemTime(new Date(2026, 10, 1, 5, 0));
      console.error = (...a: unknown[]) => { errors.push(a.map(String).join(' ')); };
      flushSync(() => { root = hydrateRoot(host, ui, { onRecoverableError: (e) => errors.push(String(e)) }); });
      await new Promise((r) => setTimeout(r, 30));
      expect(errors).toEqual([]);
      expect(grid()).toBe('November 2026');
      expect(months).toEqual([new Date(2026, 10, 1).toDateString()]);
    } finally { console.error = logError; vi.useRealTimers(); root?.unmount(); host.remove(); }
  });

  test('autoFocus focuses the start day', async () => {
    await render(<Stay autoFocus defaultValue={{ start: '2026-11-09', end: '2026-11-11' }} />);
    await expect.poll(() => document.activeElement).toBe(day('2026-11-09'));
  });

  test('Indonesian: the words and the range as Indonesian writes it', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><RangeCalendar defaultMonth={nov} defaultValue={{ start: '2026-11-03', end: '2026-11-05' }} /></SerupaProvider>);
    await expect.element(page.getByRole('group', { name: 'Pilih rentang tanggal' })).toBeVisible();
    expect(status()).toBe('Rentang terpilih: ' + new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).formatRange(new Date(2026, 10, 3), new Date(2026, 10, 5)).replace(/[\u2009\u202f]/g, ' '));
    expect(day('2026-11-04').getAttribute('aria-label')).toMatch(/, dalam rentang$/);
  });

  test('the ends, the days between and the status line read 4.5:1 in every theme', async () => {
    await render(<Stay defaultValue={{ start: '2026-11-03', end: '2026-11-05' }} />);
    const line = document.querySelector<HTMLElement>('[data-component="range-calendar"] > p[aria-live]')!;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const iso of ['2026-11-03', '2026-11-04']) expect(contrast(css(day(iso)).color, css(day(iso)).backgroundColor), `${th} ${iso}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(line).color, css(document.body).backgroundColor), th + ' status').toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('RangeCalendar: another calendar system (RX9)', () => {
  test('calendar="persian" with two months: Aban and Azar side by side, and the range said in the Persian calendar', async () => {
    const got: string[] = [];
    await render(<RangeCalendar calendar="persian" months={2} locale="en-US" defaultMonth={new Date(2026, 10, 15)} onValueChange={(_, { iso }) => got.push(iso.start + '/' + iso.end)} />);
    const titles = [...document.querySelectorAll('[role=grid]')].map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent);
    const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { calendar: 'persian', numberingSystem: 'latn', month: 'long', year: 'numeric' }).format(d);
    expect(titles).toEqual([fmt(new Date(2026, 10, 1)), fmt(new Date(2026, 11, 1))]);
    // Crossing from Aban's last day into Azar moves focus to the second grid, as in Gregorian.
    day('2026-11-21').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect((document.activeElement as HTMLElement).dataset.date).toBe('2026-11-22');
    await userEvent.click(day('2026-11-20'));
    await userEvent.click(day('2026-11-25'));
    expect(got).toEqual(['2026-11-20/2026-11-25']);
    expect(document.querySelector('p[aria-live]')!.textContent).toContain(new Intl.DateTimeFormat('en-US', { calendar: 'persian', numberingSystem: 'latn', dateStyle: 'medium' }).formatRange(new Date(2026, 10, 20), new Date(2026, 10, 25)).replace(/[\u2009\u202f]/g, ' '));
  });
});

test('RangeCalendar: every calendar system names its month as Intl does, and its first day is the 1st', async () => {
  for (const calendar of ['gregory', 'buddhist', 'japanese', 'roc', 'persian', 'islamic-umalqura', 'islamic-civil', 'islamic-tbla', 'indian'] as const) {
    const r = await render(<RangeCalendar calendar={calendar} locale="en-US" defaultMonth={new Date(2026, 10, 15)} />);
    const grid = document.querySelector('[role=grid]')!;
    expect([calendar, document.getElementById(grid.getAttribute('aria-labelledby')!)!.textContent]).toEqual([calendar, new Intl.DateTimeFormat('en-US', { calendar, numberingSystem: 'latn', month: 'long', year: 'numeric' }).format(new Date(2026, 10, 15))]);
    await r.unmount();
  }
});

test('RangeCalendar: headingLevel reaches each month\'s title', async () => {
  await render(<RangeCalendar months={2} locale="en-US" defaultMonth={new Date(2026, 10, 1)} headingLevel={3} />);
  expect(page.getByRole('heading').elements().map((h) => h.tagName + ' ' + h.textContent)).toEqual(['H3 November 2026', 'H3 December 2026']);
});

test('a new value from outside, such as a preset, ends a half-picked range and shows (hunt 4)', async () => {
  function Wrap() {
    const [v, set] = React.useState<{ start: string | Date | null; end: string | Date | null }>({ start: '2026-11-02', end: '2026-11-05' });
    return <><button type="button" id="preset" onClick={() => set({ start: '2026-11-10', end: '2026-11-12' })}>This week</button>
      <RangeCalendar aria-label="Stay" value={v} onValueChange={set} defaultMonth={nov} /></>;
  }
  await render(<Wrap />);
  await userEvent.click(day('2026-11-20'));
  await userEvent.click(document.getElementById('preset')!);
  expect([day('2026-11-10').className.includes('range-start'), day('2026-11-12').className.includes('range-end'), day('2026-11-20').className.includes('range')]).toEqual([true, true, false]);
});

describe('RangeCalendar: the 19 December bug hunt', () => {
  test('a start that min, then isDateDisabled, rules out after it was picked is dropped: the next day picked is a new start', async () => {
    const log: [Got, { start: string; end: string }][] = [];
    const r = await render(<Stay log={log} min="2026-11-01" />);
    await userEvent.click(day('2026-11-10'));
    await r.rerender(<Stay log={log} min="2026-11-15" />);
    await userEvent.click(day('2026-11-16'));
    expect(log).toEqual([]);
    expect(status()).toBe('Choose the end date');
    await userEvent.click(day('2026-11-18'));
    expect(log.map(([, iso]) => iso)).toEqual([{ start: '2026-11-16', end: '2026-11-18' }]);
    await userEvent.click(day('2026-11-19'));
    await r.rerender(<Stay log={log} min="2026-11-15" isDateDisabled={(d) => d.getDate() === 19} />);
    await userEvent.click(day('2026-11-22'));
    expect(log).toHaveLength(1);
  });

  test('Tabbing out of the calendar mid-pick takes the keyboard preview away, and keeps the start', async () => {
    await render(<div><Stay /><button type="button">After</button></div>);
    day('2026-11-10').focus();
    await userEvent.keyboard('{Enter}{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(day('2026-11-12').classList.contains('srp-calendar__day--in-range')).toBe(true);
    await userEvent.tab();
    expect(day('2026-11-12').classList.contains('srp-calendar__day--in-range')).toBe(false);
    expect(status()).toBe('Choose the end date');
  });
});

test('in a box narrower than a full week, such as a card on a phone, the months shrink to it rather than running past its edge', async () => {
  await render(<div id="narrow" style={{ width: 200 }}><RangeCalendar aria-label="Stay" /></div>);
  const box = document.getElementById('narrow')!;
  expect([box.scrollWidth, ...[...box.querySelectorAll('[role=grid]')].map((g) => g.getBoundingClientRect().width)].filter((w) => w > 200)).toEqual([]);
});

test('a thin line stands between the days and what is selected, with the same space on both sides', async () => {
  await render(<RangeCalendar aria-label="Dates" locale="en-US" defaultValue={{ start: new Date(2025, 2, 10), end: new Date(2025, 2, 14) }} />);
  const s = css(document.querySelector('[data-component="range-calendar"] > p[aria-live]'));
  expect([s.borderTopWidth, s.borderTopStyle, s.borderTopColor, s.marginTop === s.paddingTop]).toEqual(['1px', 'solid', color('var(--border-subtle)'), true]);
});

test('turning a tablet upright with focus on a day of the second month keeps focus on that day, in its month', async () => {
  try {
    await page.viewport(900, 700);
    await render(<Stay months={2} />);
    const second = page.getByRole('grid', { name: 'December 2026' }).element().querySelector<HTMLElement>('[data-date="2026-12-10"]')!;
    second.focus();
    expect(document.activeElement).toBe(second);
    await page.viewport(600, 800);
    await expect.poll(() => page.getByRole('grid').elements().length).toBe(1);
    await expect.poll(() => (document.activeElement as HTMLElement).dataset.date).toBe('2026-12-10');
    await expect.element(page.getByRole('grid', { name: 'December 2026' })).toBeVisible();
  } finally { await page.viewport(900, 700); }
});
