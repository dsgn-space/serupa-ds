import * as React from 'react';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, disabledLook } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
import { SerupaProvider } from '../../internal/provider';
import { DateRangePicker, type DateRange } from './DateRangePicker';

// DateRangePicker's months are a chunk of their own (ADR-0027): the first open waits for them, so the popup opens a
// moment after the press. These tests check what it shows, so one open before them has them loaded, as on a page where it opened once.
beforeAll(async () => {
  const r = await render(<DateRangePicker aria-label="Warm up" />);
  await userEvent.click(page.getByRole('button', { name: 'Choose dates', exact: false }));
  await vi.waitFor(() => { if (!document.querySelector('[role=dialog] [role=grid]')) throw new Error('no calendar yet'); });
  await r.unmount();
});

const box = (tid: string) => document.querySelector(`[data-testid=${tid}]`) as HTMLElement;
const fields = (tid: string) => [...box(tid).querySelectorAll<HTMLInputElement>('input[type=text]')];
const vals = (tid: string) => fields(tid).map((x) => x.value).join(' – ');
const pop = (tid: string) => box(tid).querySelector('[role=dialog]') as HTMLElement;
const isOpen = (tid: string) => !pop(tid).hidden;
const day = (tid: string, d: string) => pop(tid).querySelector(`[data-date="${d}"]`) as HTMLElement;
const days = (tid: string) => [...pop(tid).querySelectorAll<HTMLElement>('button[data-date]')];
// A day in the range is filled with the range color (--calendar-range-bg, accent-subtle by default), read off a probe in the popup.
const rangeBg = (tid: string) => { const p = document.createElement('span'); p.style.background = 'var(--calendar-range-bg, var(--accent-subtle))'; pop(tid).appendChild(p); const c = getComputedStyle(p).backgroundColor; p.remove(); return c; };
const ranged = (tid: string) => { const c = rangeBg(tid); return days(tid).filter((b) => getComputedStyle(b).backgroundColor === c); };
const inRange = (tid: string) => ranged(tid).map((b) => b.dataset.date!.slice(5)).join();
// A day of another month than its grid's: each grid's month is the one its third week is in.
const outside = (tid: string) => [...pop(tid).querySelectorAll('[role=grid]')].flatMap((g) => { const m = g.querySelector<HTMLElement>('tbody tr:nth-child(3) button')!.dataset.date!.slice(0, 7); return [...g.querySelectorAll<HTMLElement>('button[data-date]')].filter((b) => b.dataset.date!.slice(0, 7) !== m); });
const focused = () => { const a = document.activeElement as HTMLElement; return a.dataset.date || a.getAttribute('aria-label') || a.tagName; };
const btn = (tid: string) => box(tid).querySelector('button') as HTMLButtonElement;
const fill = async (tid: string, i: number, text: string, key = '{Tab}') => { await userEvent.fill(fields(tid)[i]!, text); await userEvent.keyboard(key); };
const str = (r: DateRange) => (r.start ? r.start.toDateString() : '-') + '..' + (r.end ? r.end.toDateString() : '-');

function Trip(props: { value?: DateRange; tref?: React.Ref<HTMLSpanElement> }) {
  return <div style={{ width: '700px' }}><Field label="Trip" hint="mm/dd/yyyy">
    <DateRangePicker data-testid="trip" locale="en-US" weekStartsOn={0} className="extra" ref={props.tref} defaultValue={props.value || { start: new Date(2025, 2, 10), end: new Date(2025, 2, 14) }} />
  </Field></div>;
}
function Ctl(props: { changes: string[]; setRef: { set?: (r: DateRange) => void } }) {
  const [v, setV] = React.useState<DateRange>({ start: new Date(2025, 5, 2), end: new Date(2025, 5, 6) });
  props.setRef.set = setV;
  return <DateRangePicker data-testid="ctl" aria-label="Stay" value={v} onValueChange={(r) => { props.changes.push(str(r)); setV(r); }} startName="from" endName="to" locale="en-US" weekStartsOn={0} min={new Date(2025, 5, 1)} max={new Date(2025, 7, 31)} />;
}

describe('DateRangePicker', () => {
  test('its dates, written in a locale prop of their own, are read in that language, as DatePicker\'s are (F13); the page\'s own locale adds no lang', async () => {
    const r = await render(<SerupaProvider locale="en-US">
      <DateRangePicker locale="id-ID" defaultValue={{ start: new Date(2026, 0, 5), end: new Date(2026, 0, 9) }} />
      <DateRangePicker locale="en-US" defaultValue={{ start: new Date(2026, 0, 5), end: new Date(2026, 0, 9) }} />
    </SerupaProvider>);
    const fields = r.container.querySelectorAll('input[type="text"]');
    expect([...fields].map((f) => f.getAttribute('lang'))).toEqual(['id-ID', 'id-ID', null, null]);
  });
  test('the calendar doesn\'t float on once its field has scrolled out of view: it hides, and comes back joined to the field when it scrolls back', async () => {
    await page.viewport(800, 600);
    await render(<div><div style={{ height: '200px' }} /><DateRangePicker data-testid="sc" locale="en-US" defaultValue={{ start: new Date(2026, 10, 5), end: null }} /><div style={{ height: '3000px' }} /></div>);
    await userEvent.click(btn('sc'));
    const seen = () => getComputedStyle(pop('sc')).visibility;
    expect([isOpen('sc'), seen()]).toEqual([true, 'visible']);
    window.scrollTo(0, 800);
    await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
    // The field is 600px above the window: nothing of the popup shows, rather than a calendar pinned to the top.
    expect([box('sc').getBoundingClientRect().bottom < 0, seen()]).toEqual([true, 'hidden']);
    window.scrollTo(0, 0);
    await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
    const f = box('sc').getBoundingClientRect(), p = pop('sc').getBoundingClientRect();
    expect([seen(), Math.round(p.top - f.bottom) >= 0 && Math.round(p.top - f.bottom) <= 8]).toEqual(['visible', true]);
  });

  test('both dates are as wide as their text, so the gaps either side of the dash are the same, and spare width goes before the calendar button', async () => {
    await render(<div style={{ width: '400px' }}><DateRangePicker data-testid="w" locale="en-US" style={{ width: '100%' }} defaultValue={{ start: new Date(2026, 0, 1), end: new Date(2026, 11, 31) }} /></div>);
    const [a, b] = fields('w'), dash = box('w').querySelector('span[aria-hidden]')!.getBoundingClientRect();
    const ra = a!.getBoundingClientRect(), rb = b!.getBoundingClientRect();
    expect([Math.round(dash.left - ra.right), Math.round(rb.left - dash.right)]).toEqual([8, 8]);
    // Each field fits its own date: no room past the text.
    expect([a!.scrollWidth <= a!.clientWidth + 1, a!.clientWidth - a!.scrollWidth < 2, b!.clientWidth - b!.scrollWidth < 2]).toEqual([true, true, true]);
    const end = btn('w').getBoundingClientRect(), outer = box('w').getBoundingClientRect();
    expect(Math.round(outer.right - end.right)).toBeLessThan(8);
  });

  test('switching to another window or tab mid-typing keeps the typed text and says nothing (L8E27)', async () => {
    const calls: string[] = [];
    await render(<DateRangePicker data-testid="drpw" locale="en-US" onInvalidInput={(t, r) => calls.push(t + ':' + r)} />);
    const f = fields('drpw')[0]!;
    await userEvent.click(f);
    await userEvent.keyboard('5/1');
    // The window losing focus: the field gets blur (focusout) and stays document.activeElement.
    f.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); f.dispatchEvent(new FocusEvent('blur'));
    await new Promise((r) => setTimeout(r, 30));
    expect([f.value, calls]).toEqual(['5/1', []]);
  });

  test('in the popup the ends and the days between have names, as RangeCalendar\'s do, so the range isn\'t carried by color alone', async () => {
    await render(<Trip />);
    await userEvent.click(btn('trip'));
    await expect.poll(() => isOpen('trip')).toBe(true);
    expect(['2025-03-10', '2025-03-12', '2025-03-14', '2025-03-15'].map((d) => day('trip', d).getAttribute('aria-label'))).toEqual([
      'Monday, March 10, 2025, Start date', 'Wednesday, March 12, 2025, in the range', 'Friday, March 14, 2025, End date', 'Saturday, March 15, 2025']);
  });

  test('both fields are described by the Field hint and the format to type', async () => {
    await render(<Trip />);
    expect(fields('trip').map((f) => (f.getAttribute('aria-describedby') || '').split(' ').map((i) => document.getElementById(i)!.textContent).join(' | '))).toEqual(['mm/dd/yyyy | Format: mm/dd/yyyy', 'mm/dd/yyyy | Format: mm/dd/yyyy']);
  });

  test('text typed in either field and put back is reported through onInvalidInput', async () => {
    const calls: string[] = [];
    await render(<DateRangePicker data-testid="drpi" locale="en-US" min={new Date(2026, 0, 1)} onInvalidInput={(t, r) => calls.push(t + ':' + r)} />);
    await userEvent.fill(fields('drpi')[0]!, '12/31/2025');
    await userEvent.keyboard('{Tab}');
    await userEvent.fill(fields('drpi')[1]!, 'later');
    await userEvent.keyboard('{Enter}');
    expect([vals('drpi'), calls]).toEqual([' – ', ['12/31/2025:unavailable', 'later:unreadable']]);
  });

  test('an end typed before the start is put back and reported as unavailable, not dropped without a word', async () => {
    const calls: string[] = [];
    await render(<DateRangePicker data-testid="drpo" locale="en-US" onInvalidInput={(t, r) => calls.push(t + ':' + r)} />);
    await userEvent.fill(fields('drpo')[0]!, '10/20/2026');
    await userEvent.keyboard('{Tab}');
    await userEvent.fill(fields('drpo')[1]!, '10/10/2026');
    await userEvent.keyboard('{Enter}');
    expect(calls).toEqual(['10/10/2026:unavailable']);
  });

  test('plain "yyyy-mm-dd" strings: value and max take them as those local days, and onValueChange also gets the range as "yyyy-mm-dd"', async () => {
    const calls: string[] = [];
    function Plain() {
      const [v, setV] = React.useState<{ start: string | null; end: string | null }>({ start: '2026-10-05', end: '2026-10-09' });
      return <DateRangePicker data-testid="drps" locale="en-US" value={v} max="2026-10-31" onValueChange={(r, { iso }) => { calls.push(str(r) + ' ' + iso.start + '..' + iso.end); setV(iso); }} />;
    }
    await render(<Plain />);
    expect(vals('drps')).toBe('10/05/2026 – 10/09/2026');
    await fill('drps', 1, '11/02/2026');   // after max: put back
    await fill('drps', 1, '10/12/2026');
    expect([calls, vals('drps')]).toEqual([['Mon Oct 05 2026..Mon Oct 12 2026 2026-10-05..2026-10-12'], '10/05/2026 – 10/12/2026']);
  });

  test('a role="group" srp-input box with "Start date" and "End date" fields, a "Choose dates" button; Field labels the start field and describes both; ref and className; defaultValue fills both fields', async () => {
    const ref = React.createRef<HTMLSpanElement>();
    await render(<Trip tref={ref} />);
    const el = box('trip'), [s, e] = fields('trip');
    expect(ref.current).toBe(el);
    expect(el.className).toMatch(/srp-input.*extra/);
    expect([el.getAttribute('role'), s!.getAttribute('aria-label'), e!.getAttribute('aria-label'), s!.placeholder, btn('trip').getAttribute('aria-label')]).toEqual(['group', 'Start date', 'End date', 'mm/dd/yyyy', 'Choose dates']);
    expect(!!s!.id && document.querySelector('label')!.htmlFor === s!.id).toBe(true);
    expect(!!s!.getAttribute('aria-describedby') && s!.getAttribute('aria-describedby') === e!.getAttribute('aria-describedby')).toBe(true);
    expect(vals('trip')).toBe('03/10/2025 – 03/14/2025');
  });

  test('th and fa: both fields show Gregorian years in Latin digits and a blur keeps the range', async () => {
    const changes: string[] = [];
    await render(<>{['th', 'fa'].map((l) => <DateRangePicker key={l} data-testid={l} aria-label={l} locale={l} defaultValue={{ start: new Date(2025, 10, 22), end: new Date(2025, 11, 3) }} onValueChange={(r) => changes.push(str(r))} />)}</>);
    for (const l of ['th', 'fa']) {
      const before = vals(l);
      expect(before).toMatch(/2025.*2025/);
      for (const f of fields(l)) { await userEvent.click(f); await userEvent.keyboard('{Tab}'); }
      expect(vals(l)).toBe(before);
    }
    expect(changes).toEqual([]);
  });

  test('the button opens a dialog in the top layer with March and April 2025, other months\' days blank, only the outer month buttons, focus on the start; both ends are selected and the days between filled', async () => {
    await render(<Trip />);
    await userEvent.click(btn('trip'));
    const d = pop('trip'), vis = (sel: string) => [...d.querySelectorAll(sel)].map((x) => getComputedStyle(x).visibility).join();
    expect([d.getAttribute('role'), d.matches(':popover-open')]).toEqual(['dialog', true]);
    expect([...d.querySelectorAll('[role=grid]')].map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent).join()).toBe('March 2025,April 2025');
    expect([d.querySelectorAll('td[role=gridcell]:empty').length > 0, outside('trip').length]).toEqual([true, 0]);
    expect([vis('[data-component=calendar] > div:first-child > button:first-child'), vis('[data-component=calendar] > div:first-child > button:last-child')]).toEqual(['visible,hidden', 'hidden,visible']);
    // A full range says so, as RangeCalendar does, not "Choose the start date" as if none were picked.
    expect([focused(), d.querySelector(':scope p[aria-live]')!.textContent]).toEqual(['2025-03-10', 'Selected range: Mar 10 – 14, 2025']);
    expect([...d.querySelectorAll<HTMLElement>('[aria-selected=true] button')].map((x) => x.dataset.date).join()).toBe('2025-03-10,2025-03-14');
    expect(inRange('trip')).toBe('03-11,03-12,03-13');
  });

  test('picking: the first pick sets the start and clears the end, asking for the end; pointing previews the range across both months; a day before the start moves it; the second pick sets the end, closes and returns focus to the start field', async () => {
    await render(<Trip />);
    await userEvent.click(btn('trip'));
    await userEvent.click(day('trip', '2025-03-20'));
    expect([vals('trip'), pop('trip').querySelector('p[aria-live]')!.textContent, isOpen('trip')]).toEqual(['03/20/2025 – ', 'Choose the end date', true]);
    await userEvent.hover(day('trip', '2025-04-02'));
    expect(inRange('trip')).toBe('03-21,03-22,03-23,03-24,03-25,03-26,03-27,03-28,03-29,03-30,03-31,04-01');
    await userEvent.click(day('trip', '2025-03-18'));
    expect([vals('trip'), isOpen('trip')]).toEqual(['03/18/2025 – ', true]);
    await userEvent.click(day('trip', '2025-04-02'));
    expect([vals('trip'), isOpen('trip'), focused()]).toEqual(['03/18/2025 – 04/02/2025', false, 'Start date']);
  });

  test('two months: an arrow across the edge between them moves focus to the other grid, and the months stay put; past the last, they turn (GR398)', async () => {
    await render(<Trip value={{ start: new Date(2025, 2, 31), end: new Date(2025, 3, 2) }} />);
    await userEvent.click(btn('trip'));
    const shown = () => [...pop('trip').querySelectorAll('[role=grid]')].map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent).join();
    expect([shown(), focused()]).toEqual(['March 2025,April 2025', '2025-03-31']);
    await userEvent.keyboard('{ArrowRight}');
    expect([shown(), focused()]).toEqual(['March 2025,April 2025', '2025-04-01']);
    await userEvent.keyboard('{ArrowLeft}');
    expect([shown(), focused()]).toEqual(['March 2025,April 2025', '2025-03-31']);
    await userEvent.keyboard('{PageDown}');
    expect([shown(), focused()]).toEqual(['March 2025,April 2025', '2025-04-30']);
    await userEvent.keyboard('{ArrowRight}');
    expect([shown(), focused()]).toEqual(['April 2025,May 2025', '2025-05-01']);
  });

  test('two months side by side have one pair of arrows, at the outer edges, as RangeCalendar has', async () => {
    await render(<Trip value={{ start: new Date(2025, 2, 31), end: new Date(2025, 3, 2) }} />);
    await userEvent.click(btn('trip'));
    const seen = (name: string) => [...pop('trip').querySelectorAll<HTMLElement>(`button[aria-label="${name} month"]`)].map((b) => getComputedStyle(b).visibility);
    expect([seen('Previous'), seen('Next')]).toEqual([['visible', 'hidden'], ['hidden', 'visible']]);
  });

  test('keyboard table: Space on the calendar button opens the calendar, and Space in it picks the start, then the end (FH1)', async () => {
    await render(<Trip value={{ start: new Date(2025, 2, 18), end: new Date(2025, 3, 2) }} />);
    btn('trip').focus();
    await userEvent.keyboard(' ');
    await expect.poll(() => isOpen('trip')).toBe(true);
    expect(focused()).toBe('2025-03-18');
    await userEvent.keyboard('{ArrowRight}[Space]{ArrowDown}[Space]');
    expect([vals('trip'), isOpen('trip')]).toEqual(['03/19/2025 – 03/26/2025', false]);
  });

  test('Alt+ArrowDown opens it and the keyboard picks both ends; Escape closes it and returns focus; a click outside closes it', async () => {
    await render(<Trip value={{ start: new Date(2025, 2, 18), end: new Date(2025, 3, 2) }} />);
    fields('trip')[0]!.focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(focused()).toBe('2025-03-18');
    await userEvent.keyboard('{ArrowRight}{Enter}{ArrowDown}{Enter}');
    expect([vals('trip'), isOpen('trip')]).toEqual(['03/19/2025 – 03/26/2025', false]);
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}{Escape}');
    expect([isOpen('trip'), focused()]).toEqual([false, 'Start date']);
    await userEvent.click(btn('trip'));
    expect(isOpen('trip')).toBe(true);
    await userEvent.click(document.body, { position: { x: 880, y: 680 } });
    expect(isOpen('trip')).toBe(false);
  });

  test('Tab past the popup closes it, leaving focus on the next control', async () => {
    await render(<><DateRangePicker id="tab" aria-label="Stay" locale="en-US" /><button id="after">After</button></>);
    const btn = document.querySelector('button[aria-haspopup=dialog]') as HTMLButtonElement;
    await userEvent.click(btn);
    const pop = document.querySelector('[role=dialog]') as HTMLElement;
    expect(pop.hidden).toBe(false);
    for (let i = 0; i < 12 && document.activeElement !== document.getElementById('after'); i++) await userEvent.keyboard('{Tab}');
    expect([(document.activeElement as HTMLElement).id, pop.hidden]).toEqual(['after', true]);
  });

  test('typing the end (yyyy-mm-dd works anywhere) is read on blur; text that isn\'t a date puts back the last good one; a start after the end clears the end', async () => {
    await render(<Trip value={{ start: new Date(2025, 2, 19), end: new Date(2025, 2, 26) }} />);
    await fill('trip', 1, '2025-04-30');
    expect(vals('trip')).toBe('03/19/2025 – 04/30/2025');
    await fill('trip', 0, '99/99/2025');
    expect(vals('trip')).toBe('03/19/2025 – 04/30/2025');
    await fill('trip', 0, '5/15/2025', '{Enter}');
    expect(vals('trip')).toBe('05/15/2025 – ');
  });

  test('startName and endName send yyyy-mm-dd; max: a typed end after it puts back the value; min: the first month\'s previous button is disabled; controlled: onValueChange gets each step, hidden inputs follow, a new value from outside rewrites the fields', async () => {
    const changes: string[] = [], setRef: { set?: (r: DateRange) => void } = {};
    await render(<Ctl changes={changes} setRef={setRef} />);
    const hid = () => ['from', 'to'].map((n) => document.querySelector<HTMLInputElement>(`input[type=hidden][name=${n}]`)!.value).join(' ');
    expect(hid()).toBe('2025-06-02 2025-06-06');
    await fill('ctl', 1, '9/15/2025');
    expect([vals('ctl'), changes.length]).toEqual(['06/02/2025 – 06/06/2025', 0]);
    await userEvent.click(btn('ctl'));
    const d = pop('ctl');
    expect([d.querySelector<HTMLButtonElement>('button[aria-label="Previous month"]')!.disabled, d.querySelector('[data-date="2025-05-31"]'), d.querySelector('[data-date="2025-06-01"]')!.getAttribute('aria-disabled')]).toEqual([true, null, null]);
    await userEvent.click(day('ctl', '2025-06-10'));
    await userEvent.click(day('ctl', '2025-07-04'));
    expect([changes.join('|'), hid()]).toEqual(['Tue Jun 10 2025..-|Tue Jun 10 2025..Fri Jul 04 2025', '2025-06-10 2025-07-04']);
    React.act(() => setRef.set!({ start: new Date(2025, 7, 1), end: null }));
    await expect.poll(() => vals('ctl')).toBe('08/01/2025 – ');
  });

  test('months={1}: one month, with other months\' days shown', async () => {
    await render(<DateRangePicker data-testid="one" aria-label="One" months={1} locale="en-US" weekStartsOn={0} />);
    await userEvent.click(btn('one'));
    expect(pop('one').querySelectorAll('[role=grid]').length).toBe(1);
    expect(outside('one').length).toBeGreaterThan(0);
  });

  test('ref.current.focus() and autoFocus land on the start field, as a form library focusing the first invalid field expects; disabled, nothing is focused', async () => {
    const on = React.createRef<HTMLSpanElement>(), off = React.createRef<HTMLSpanElement>();
    await render(<>
      <DateRangePicker data-testid="dfa" aria-label="Stay" autoFocus />
      <DateRangePicker data-testid="dfr" ref={on} aria-label="Stay" />
      <DateRangePicker data-testid="dfd" ref={off} aria-label="Stay" disabled />
    </>);
    await expect.poll(() => document.activeElement).toBe(fields('dfa')[0]);
    expect(box('dfa').hasAttribute('autofocus')).toBe(false);
    on.current!.focus();
    expect(document.activeElement).toBe(fields('dfr')[0]);
    off.current!.focus();
    expect(document.activeElement).toBe(fields('dfr')[0]);
    expect(on.current).toBe(box('dfr'));
  });

  test('required: both fields are required, so a form won\'t submit until each end has a date; Field\'s required does the same; the root <span> gets neither', async () => {
    await render(<>
      <form id="rq-form"><DateRangePicker data-testid="rq" required defaultValue={{ start: new Date(2025, 2, 10), end: null }} /></form>
      <Field label="Stay" required><DateRangePicker data-testid="rqf" /></Field>
    </>);
    expect(fields('rq').map((x) => [x.required, x.getAttribute('aria-required')])).toEqual([[true, 'true'], [true, 'true']]);
    expect([box('rq').hasAttribute('required'), box('rq').hasAttribute('aria-required')]).toEqual([false, false]);
    expect([(document.getElementById('rq-form') as HTMLFormElement).checkValidity(), fields('rq')[0]!.validity.valid, fields('rq')[1]!.validity.valueMissing]).toEqual([false, true, true]);
    expect(fields('rqf').map((x) => x.getAttribute('aria-required'))).toEqual(['true', 'true']);
  });

  test('disabled: both fields and the button are disabled and in the neutral disabled colors', async () => {
    await render(<DateRangePicker data-testid="dis" aria-label="Off" disabled />);
    expect([...box('dis').querySelectorAll<HTMLInputElement | HTMLButtonElement>('input, button')].every((x) => x.disabled)).toBe(true);
    await expect.poll(() => disabledLook(box('dis'))).toBe('neutral');
  });

  test('opening with only a start asks for the end: one pick completes it; contrast: days in the range, the status line and the dash keep 4.5:1 in every theme; --calendar-range-bg overrides the fill', async () => {
    await render(<Trip value={{ start: new Date(2025, 4, 15), end: null }} />);
    await userEvent.click(btn('trip'));
    await userEvent.click(day('trip', '2025-05-20'));
    expect([vals('trip'), isOpen('trip')]).toEqual(['05/15/2025 – 05/20/2025', false]);
    await userEvent.click(btn('trip'));
    const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const d = pop('trip'), bg = getComputedStyle(d).backgroundColor;
      const r = getComputedStyle(ranged('trip')[0]!), st = getComputedStyle(d.querySelector(':scope p[aria-live]')!), dash = getComputedStyle(box('trip').querySelector('span[aria-hidden]')!);
      const field = getComputedStyle(box('trip')).backgroundColor;
      const pairs: Array<[string, string, string, number]> = [['day in range', r.color, r.backgroundColor, 4.5], ['status', st.color, bg, 4.5], ['dash', dash.color, field, 4.5]];
      for (const [k, fg, on, min] of pairs) { const x = contrast(fg, on); n++; if (x < min) low.push(`${th} ${k} ${x.toFixed(2)}`); }
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
    expect(low).toEqual([]);
    expect(n).toBe(18);
    box('trip').style.setProperty('--calendar-range-bg', 'rgb(1, 2, 3)');
    expect([rangeBg('trip'), ranged('trip').length > 0]).toEqual(['rgb(1, 2, 3)', true]);
    still.remove();
  });

  test('L8E79: with no value, a today outside min..max opens the popup on min\'s or max\'s month, not on one where nothing can be picked', async () => {
    const t = new Date(), at = (n: number) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + n);
    const name = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(d);
    const lo = at(400), hi = at(-400);
    await render(<><DateRangePicker data-testid="lo" aria-label="Lo" locale="en-US" months={1} min={lo} /><DateRangePicker data-testid="hi" aria-label="Hi" locale="en-US" months={1} max={hi} /></>);
    const title = async (tid: string) => { await userEvent.click(btn(tid)); const g = pop(tid).querySelector('[role=grid]')!, s = document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent; await userEvent.keyboard('{Escape}'); return s; };
    expect([await title('lo'), await title('hi')]).toEqual([name(lo), name(hi)]);
  });
});

describe('DateRangePicker popup on a phone (GR9)', () => {
  test('one month shows, the start\'s, with both arrows, and the popup is as wide as it and keeps 8px from both sides of the screen, in LTR and RTL', async () => {
    try {
      for (const w of [320, 390]) {
        await page.viewport(w, 900);
        for (const dir of ['ltr', 'rtl'] as const) {
          const r = await render(<div dir={dir}><DateRangePicker data-testid="gr9" locale="en-US" defaultValue={{ start: new Date(2025, 2, 10), end: new Date(2025, 3, 2) }} /></div>);
          await userEvent.click(btn('gr9'));
          await expect.poll(() => isOpen('gr9')).toBe(true);
          const p = pop('gr9').getBoundingClientRect(), cals = [...pop('gr9').querySelectorAll('[role=grid]')].map((g) => g.getBoundingClientRect());
          expect(cals.length).toBe(1);
          expect(day('gr9', '2025-03-10')?.closest('td')?.getAttribute('aria-selected')).toBe('true');
          expect(['Previous month', 'Next month'].map((n) => getComputedStyle(pop('gr9').querySelector(`button[aria-label="${n}"]`)!).visibility)).toEqual(['visible', 'visible']);
          expect(p.left).toBeGreaterThanOrEqual(7.5);
          expect(w - p.right).toBeGreaterThanOrEqual(7.5);
          expect(p.width).toBeLessThan(cals[0]!.width + 48);   // one month plus its padding, not two across
          await r.unmount();
        }
      }
    } finally { await page.viewport(900, 700); }
  });
  test('a narrow box (200px): the end date wraps onto a second line and the calendar button stays beside the dates, never on a line of its own; each date shown in full, and the fields and the calendar button stay inside it, nothing scrolls sideways (GR70, GR73)', async () => {
    await render(<div style={{ width: '200px' }}><DateRangePicker data-testid="narrow" aria-label="Stay" locale="en-US" defaultValue={{ start: new Date(2025, 11, 28), end: new Date(2026, 0, 6) }} /></div>);
    const b = box('narrow').getBoundingClientRect();
    for (const e of [...fields('narrow'), btn('narrow')]) {
      const r = e.getBoundingClientRect();
      expect([r.left >= b.left - 1, r.right <= b.right + 1], e.tagName).toEqual([true, true]);
    }
    const [s, e] = fields('narrow');
    // The year isn't cut off: each field's text fits it.
    expect([s!.value, s!.scrollWidth <= s!.clientWidth + 1, e!.value, e!.scrollWidth <= e!.clientWidth + 1]).toEqual(['12/28/2025', true, '01/06/2026', true]);
    // The button is at the end, in the middle of both lines.
    const at = btn('narrow').getBoundingClientRect();
    expect([at.left >= Math.max(s!.getBoundingClientRect().right, e!.getBoundingClientRect().right) - 1, Math.abs((at.top + at.bottom) / 2 - (b.top + b.bottom) / 2) <= 1]).toEqual([true, true]);
    // Each line is a full control height, so both fields stay 24px targets (WCAG 2.5.8).
    expect([s, e].map((f) => f!.getBoundingClientRect().height >= 24)).toEqual([true, true]);
    expect(box('narrow').scrollWidth).toBeLessThanOrEqual(box('narrow').clientWidth + 1);
  });
});

describe('DateRangePicker presets (RU11)', () => {
  const iso = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const presetBtns = (tid: string) => [...pop(tid).querySelectorAll<HTMLButtonElement>('[role=group][aria-label=Shortcuts] button')];
  test('presets: a named group at the start of the months; one sets both ends and closes the popup, with focus back on the field, and is pressed when it opens again; one outside min and max is disabled', async () => {
    const got: string[] = [];
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const min = new Date(t.getFullYear(), t.getMonth(), t.getDate() - 10);
    await render(<DateRangePicker data-testid="pre" aria-label="Report" locale="en-US" min={min} presets onValueChange={(_r, { iso: s }) => got.push(s.start + '..' + s.end)} />);
    await userEvent.click(btn('pre'));
    const group = pop('pre').querySelector('[role=group][aria-label=Shortcuts]')!;
    expect(group.getAttribute('aria-label')).toBe('Shortcuts');
    expect(presetBtns('pre').map((b) => b.textContent)).toEqual(['Today', 'Yesterday', 'Last 7 days', 'Last 30 days', 'This month', 'Last month']);
    // On the left of the days, and before them in reading order.
    expect(days('pre')[0]!.compareDocumentPosition(group) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
    expect(group.getBoundingClientRect().right).toBeLessThanOrEqual(days('pre')[0]!.getBoundingClientRect().left);
    // The line that says the range is a short footer: 8px over and under its words.
    const popup = pop('pre').getBoundingClientRect(), status = pop('pre').querySelector('p[aria-live]')!.getBoundingClientRect();
    expect(Math.round(popup.bottom - status.top)).toBeLessThanOrEqual(34);
    expect(presetBtns('pre').map((b) => b.getAttribute('aria-disabled'))).toEqual([null, null, null, 'true', min.getDate() === 1 ? null : 'true', 'true']);
    const week = presetBtns('pre')[2]!;
    await userEvent.click(week);
    const from = new Date(t.getFullYear(), t.getMonth(), t.getDate() - 6);
    expect(got).toEqual([iso(from) + '..' + iso(t)]);
    await expect.poll(() => [isOpen('pre'), document.activeElement === fields('pre')[0]]).toEqual([false, true]);
    await userEvent.click(btn('pre'));
    expect(presetBtns('pre')[2]!.getAttribute('aria-pressed')).toBe('true');
    expect(day('pre', iso(from))?.closest('td')?.getAttribute('aria-selected')).toBe('true');
    presetBtns('pre')[3]!.click();   // disabled: nothing happens
    expect(got).toHaveLength(1);
  });

  test('with max today, "This month" is the month so far and can be picked (GR287)', async () => {
    const got: string[] = [];
    const t = new Date(); t.setHours(0, 0, 0, 0);
    await render(<DateRangePicker data-testid="mx" aria-label="Report" locale="en-US" max={t} presets onValueChange={(_r, { iso: s }) => got.push(s.start + '..' + s.end)} />);
    await userEvent.click(btn('mx'));
    const month = presetBtns('mx')[4]!;
    expect([month.textContent, month.getAttribute('aria-disabled')]).toEqual(['This month', null]);
    await userEvent.click(month);
    expect(got).toEqual([iso(new Date(t.getFullYear(), t.getMonth(), 1)) + '..' + iso(t)]);
    await userEvent.click(btn('mx'));
    expect(presetBtns('mx')[4]!.getAttribute('aria-pressed')).toBe('true');
  });

  test('your own presets, as values or functions; without presets there is no list', async () => {
    await render(<>
      <DateRangePicker data-testid="own" aria-label="Stay" locale="en-US" presets={[{ label: 'Spring break', value: { start: '2025-03-10', end: '2025-03-14' } }, { label: 'Late March', value: () => ({ start: '2025-03-24', end: '2025-03-28' }) }]} />
      <DateRangePicker data-testid="none" aria-label="Plain" locale="en-US" />
    </>);
    await userEvent.click(btn('own'));
    await userEvent.click(presetBtns('own')[1]!);
    expect(vals('own')).toBe('03/24/2025 – 03/28/2025');
    await userEvent.click(btn('own'));
    expect(inRange('own')).toBe('03-25,03-26,03-27');
    await userEvent.click(btn('none'));
    expect(pop('none').querySelector('[role=group][aria-label=Shortcuts]')).toBe(null);
  });
});

describe('DateRangePicker: another calendar system (RX9)', () => {
  test('calendar="islamic-umalqura": the popup\'s two months are Hijri months, and the typed dates stay Gregorian', async () => {
    await render(<DateRangePicker data-testid="hj" aria-label="Stay" calendar="islamic-umalqura" locale="en-US" defaultValue={{ start: new Date(2026, 10, 15), end: null }} />);
    await userEvent.click(btn('hj'));
    const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { calendar: 'islamic-umalqura', numberingSystem: 'latn', month: 'long', year: 'numeric' }).format(d);
    const titles = [...pop('hj').querySelectorAll('[role=grid]')].map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent);
    // Jumada II 1448 starts on 11 Nov 2026, so the second month starts 29 or 30 days on.
    expect(titles[0]).toBe(fmt(new Date(2026, 10, 15)));
    if (titles.length > 1) expect(titles[1]).toBe(fmt(new Date(2026, 11, 15)));
    await userEvent.click(day('hj', '2026-11-20'));
    expect(vals('hj')).toBe('11/15/2026 – 11/20/2026');
  });

  test('every calendar system: the popup\'s first month is named as Intl names it', async () => {
    for (const calendar of ['gregory', 'buddhist', 'japanese', 'roc', 'persian', 'islamic-umalqura', 'islamic-civil', 'islamic-tbla', 'indian'] as const) {
      const r = await render(<DateRangePicker data-testid="all" aria-label="Stay" calendar={calendar} locale="en-US" defaultValue={{ start: new Date(2026, 10, 15), end: null }} />);
      await userEvent.click(btn('all'));
      // The popup opens once its months are loaded (ADR-0027).
      await expect.poll(() => pop('all').querySelector('[role=grid]')).toBeTruthy();
      const g = pop('all').querySelector('[role=grid]')!;
      expect([calendar, document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent]).toEqual([calendar, new Intl.DateTimeFormat('en-US', { calendar, numberingSystem: 'latn', month: 'long', year: 'numeric' }).format(new Date(2026, 10, 15))]);
      await r.unmount();
    }
  });

  test('two months: Next month reaching max hands focus to the Previous month button the first month shows, not to the page', async () => {
    await render(<DateRangePicker data-testid="nav" aria-label="Stay" locale="en-US" min="2025-03-01" max="2025-05-31" defaultValue={{ start: '2025-03-10', end: '2025-03-15' }} />);
    await userEvent.click(btn('nav'));
    await expect.poll(() => isOpen('nav')).toBe(true);
    const shown = (label: string) => [...pop('nav').querySelectorAll<HTMLButtonElement>(`button[aria-label="${label}"]`)].find((b) => getComputedStyle(b).visibility === 'visible')!;
    shown('Next month').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement).toBe(shown('Previous month'));
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement).toBe(shown('Next month'));
  });

  test('opened again with Alt+ArrowDown while it is still fading out, focus goes into the calendar', async () => {
    const { withMotion } = await import('../../../tools/test/vitest/helpers');
    await withMotion(async () => {
      await render(<><button id="reopen-out">Out</button><DateRangePicker data-testid="reopen" aria-label="Stay" locale="en-US" defaultValue={{ start: '2025-03-10', end: '2025-03-15' }} /></>);
      await userEvent.click(btn('reopen'));
      await expect.poll(() => isOpen('reopen')).toBe(true);
      await userEvent.click(document.getElementById('reopen-out')!);
      fields('reopen')[0]!.focus();
      await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
      await expect.poll(() => pop('reopen').contains(document.activeElement)).toBe(true);
    });
  });

  test('a year before 1000 shows with four digits and reads back as that year: the arrows move from it', async () => {
    await render(<DateRangePicker data-testid="y50" aria-label="Stay" locale="en-US" defaultValue={{ start: '0050-03-31', end: '0050-04-02' }} />);
    expect(fields('y50').map((f) => f.value)).toEqual(['03/31/0050', '04/02/0050']);
    await userEvent.click(btn('y50'));
    await expect.poll(() => isOpen('y50')).toBe(true);
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(focused).toBe('0050-04-01');
  });
});

describe('in a Field', () => {
  test('the Field\'s label names the range: the group is "Stay", its fields "Start date" and "End date" (the start field\'s own name hid the label)', async () => {
    await render(<Field label="Stay"><DateRangePicker /></Field>);
    await expect.element(page.getByRole('group', { name: 'Stay' })).toBeInTheDocument();
    await expect.element(page.getByRole('group', { name: 'Stay' }).getByRole('textbox', { name: 'Start date' })).toBeInTheDocument();
  });
  test('its own aria-label or aria-labelledby still wins over the Field\'s', async () => {
    await render(<Field label="Stay"><DateRangePicker aria-label="Dates away" /></Field>);
    await expect.element(page.getByRole('group', { name: 'Dates away' })).toBeInTheDocument();
  });
});

describe('read-only', () => {
  test('Enter or leaving a field keeps a range whose start is past its end as it is, as nothing was typed', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<DateRangePicker aria-label="Stay" readOnly defaultValue={{ start: new Date(2025, 2, 14), end: new Date(2025, 2, 10) }} onValueChange={onValueChange} />);
    const start = screen.getByRole('textbox', { name: 'Start date' }).element();
    const end = () => (screen.getByRole('textbox', { name: 'End date' }).element() as HTMLInputElement).value;
    const shown = end();
    start.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    expect([onValueChange.mock.calls.length, shown !== '', end()]).toEqual([0, true, shown]);
  });
});

test('in the popup, the line above what is selected runs edge to edge', async () => {
  await render(<div style={{ width: 300 }}><DateRangePicker aria-label="Trip" locale="en-US" defaultValue={{ start: new Date(2025, 2, 10), end: new Date(2025, 2, 14) }} defaultOpen /></div>);
  await expect.poll(() => document.querySelector('[role=dialog] p[aria-live]')).not.toBe(null);
  const line = document.querySelector('[role=dialog] p[aria-live]')!, popup = line.closest<HTMLElement>('[popover]')!;
  await expect.poll(() => { const a = line.getBoundingClientRect(), b = popup.getBoundingClientRect(); return Math.max(Math.abs(a.left - b.left), Math.abs(a.right - b.right)); }).toBeLessThanOrEqual(1);   // the popup's own border
});

describe('DateRangePicker: shortcuts on a phone', () => {
  test('the shortcuts show above the month, so Shift+Tab from a day goes up the popup to them, past the month arrows', async () => {
    try {
      await page.viewport(390, 800);
      await render(<><DateRangePicker data-testid="hp" aria-label="Report" locale="en-US" presets /><input aria-label="Next field" /></>);
      await userEvent.click(btn('hp'));
      await expect.poll(() => document.activeElement?.hasAttribute('data-date')).toBe(true);
      const group = page.getByRole('group', { name: 'Shortcuts' }).element();
      expect(group.getBoundingClientRect().bottom).toBeLessThanOrEqual(page.getByRole('grid').element().getBoundingClientRect().top);
      // Each Shift+Tab goes to something at the same height or higher up, until a shortcut has focus.
      let top = (document.activeElement as HTMLElement).getBoundingClientRect().top;
      for (let i = 0; i < 4 && !group.contains(document.activeElement); i++) {
        await userEvent.tab({ shift: true });
        const now = (document.activeElement as HTMLElement).getBoundingClientRect().top;
        expect(now).toBeLessThanOrEqual(top);
        top = now;
      }
      expect(group.contains(document.activeElement)).toBe(true);
      expect(isOpen('hp')).toBe(true);
    } finally { await page.viewport(900, 700); }
  });
});

test('in the popup, turning a tablet upright with focus in the second month keeps focus in the popup', async () => {
  try {
    await page.viewport(900, 700);
    await render(<DateRangePicker data-testid="hr" aria-label="Report" locale="en-US" defaultValue={{ start: '2026-11-03', end: null }} />);
    await userEvent.click(btn('hr'));
    pop('hr').querySelectorAll('[role=grid]')[1]!.querySelector<HTMLElement>('[data-date="2026-12-10"]')!.focus();
    await page.viewport(600, 800);
    await expect.poll(() => pop('hr').querySelectorAll('[role=grid]').length).toBe(1);
    await expect.poll(focused).toBe('2026-12-10');
    expect(isOpen('hr')).toBe(true);
  } finally { await page.viewport(900, 700); }
});
