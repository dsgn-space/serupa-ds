import * as React from 'react';
import { beforeAll, afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { color, css, lowContrast, ringCut } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { FilterBar, type FilterField, type FilterValues } from './FilterBar';

// The component loads the date-range picker the first time its popup opens (ADR-0027). These tests check what it shows, so it is
// loaded once before them, as a page that has opened it once has it; the first open's short wait isn't what they test.
beforeAll(async () => { await import('../DateRangePicker/DateRangePicker'); await import('../Slider/Slider'); });

const fields: FilterField[] = [
  { id: 'status', label: 'Status', type: 'select', multiple: true, options: [{ value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed' }] },
  { id: 'owner', label: 'Owner', type: 'select', options: ['Ana', 'Budi'] },
  { id: 'due', label: 'Due', type: 'date-range' },
  { id: 'archived', label: 'Archived', type: 'boolean' },
  { id: 'q', label: 'Title', type: 'text' },
];
function Bar({ start = {}, log = [], count }: { start?: FilterValues; log?: FilterValues[]; count?: number }) {
  const [v, setV] = React.useState<FilterValues>(start);
  return <SerupaProvider locale="en-US"><FilterBar fields={fields} value={v} onValueChange={(x) => { log.push(x); setV(x); }} resultsCount={count} /></SerupaProvider>;
}
const chip = (name: string | RegExp) => page.getByRole('button', { name });
const focused = () => document.activeElement?.textContent;

let errors: MockInstance<typeof console.error>;
beforeEach(async () => { errors = vi.spyOn(console, 'error'); await page.viewport(900, 700); });
afterEach(() => { expect(errors).not.toHaveBeenCalled(); errors.mockRestore(); });

describe('FilterBar', () => {
  test('a date range\'s two dates and its calendar button share one line in the editor, empty and filled, in English and Indonesian', async () => {
    for (const locale of ['en-US', 'id']) for (const due of [{ start: null, end: null }, { start: '2026-11-22', end: '2026-12-28' }]) {
      const r = await render(<SerupaProvider locale={locale}><FilterBar fields={fields} defaultValue={{ due: due.start ? due : { start: '2026-11-02', end: null } }} /></SerupaProvider>);
      await userEvent.click(page.getByRole('button', { name: /^Due/ }).first());
      await expect.element(page.getByRole('dialog').getByRole('textbox').nth(1)).toBeVisible();   // its editor loads as it opens
      const [from, to] = [0, 1].map((i) => page.getByRole('dialog').getByRole('textbox').nth(i).element().getBoundingClientRect());
      const open = page.getByRole('dialog').getByRole('button').first().element().getBoundingClientRect();
      expect([from!.top === to!.top, open.left >= to!.right, open.top < to!.bottom && open.bottom > to!.top], locale).toEqual([true, true, true]);
      await r.unmount();
    }
  });

  test('a group named "Filters" holding a list of chips that say each filter in words, "Add filter" and "Clear all"; props reach the root', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<SerupaProvider locale="en-US"><FilterBar ref={ref} id="fb" className="extra" data-x="y" fields={fields} defaultValue={{ status: ['open', 'closed'], owner: 'Ana', due: { start: '2026-11-02', end: '2026-11-08' }, archived: true, q: 'login' }} /></SerupaProvider>);
    const e = document.getElementById('fb')!;
    expect([e.getAttribute('role'), e.getAttribute('aria-label'), e.dataset.component, e.dataset.x, e.className, ref.current === e]).toEqual(['group', 'Filters', 'filter-bar', 'y', 'srp-filter-bar extra', true]);
    const chips = [...e.querySelectorAll('li')].map((li) => li.querySelector('button')!.textContent);
    expect(chips).toEqual(['Status is Open or Closed', 'Owner is Ana', 'Due is Nov 2 – 8, 2026', 'Archived', 'Title contains “login”', 'Add filter']);
    await expect.element(page.getByRole('button', { name: 'Remove filter: Status' })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Clear all' })).toBeVisible();
  });

  test('a date range with one end says "from" or "until" in words, not a bare dash, in the chip and its name (GR295)', async () => {
    const { rerender } = await render(<Bar start={{ due: { start: '2026-11-02', end: null } }} />);
    await expect.element(chip('Due from Nov 2, 2026')).toBeVisible();
    await rerender(<Bar key="b" start={{ due: { start: null, end: '2026-11-08' } }} />);
    await expect.element(chip('Due until Nov 8, 2026')).toBeVisible();
    await rerender(<SerupaProvider locale="id-ID" labels={idLabels}><FilterBar fields={fields} defaultValue={{ due: { start: '2026-11-02', end: null } }} /></SerupaProvider>);
    await expect.element(chip(/^Due sejak 2 Nov 2026$/)).toBeVisible();
  });

  test('keyboard: Tab goes through each chip and its ×, then "Add filter" and "Clear all"; Space on a chip opens its editor; ArrowDown and ArrowUp move in the menu', async () => {
    await render(<Bar start={{ owner: 'Ana', archived: true }} />);
    const names = () => document.activeElement?.getAttribute('aria-label') || focused();
    (chip('Owner is Ana').element() as HTMLElement).focus();
    const order = [names()];
    for (let i = 0; i < 4; i++) { await userEvent.keyboard('{Tab}'); order.push(names()); }
    expect(order).toEqual(['Owner is Ana', 'Remove filter: Owner', 'Archived', 'Remove filter: Archived', 'Add filter']);
    await userEvent.keyboard('{Tab}');
    expect(names()).toBe('Clear all');
    (chip('Owner is Ana').element() as HTMLElement).focus();
    await userEvent.keyboard('{Space}');
    await expect.element(page.getByRole('dialog', { name: 'Owner' })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => chip('Owner is Ana').element().getAttribute('aria-expanded')).toBe('false');
    (page.getByRole('button', { name: 'Add filter' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => focused()).toBe('Status');
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('Due');
    await userEvent.keyboard('{ArrowUp}');
    expect(focused()).toBe('Status');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => page.getByRole('button', { name: 'Add filter' }).element().getAttribute('aria-expanded')).toBe('false');
  });

  test('"Add filter" lists the fields not in use; picking one adds its chip and opens its editor, named by the field', async () => {
    const log: FilterValues[] = [];
    await render(<Bar start={{ owner: 'Ana' }} log={log} />);
    await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
    expect([...document.querySelectorAll('[role=menuitem]')].map((m) => m.textContent)).toEqual(['Status', 'Due', 'Archived', 'Title']);
    await userEvent.click(page.getByRole('menuitem', { name: 'Status' }));
    await expect.element(page.getByRole('dialog', { name: 'Status' })).toBeVisible();
    await userEvent.click(page.getByRole('checkbox', { name: 'Closed' }));
    expect(log.at(-1)).toEqual({ owner: 'Ana', status: ['closed'] });
    await expect.element(chip('Status is Closed')).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Done' }));
    expect(focused()).toBe('Status is Closed');
  });

  test('on a phone the editor opens next to its chip, as on a wider screen, not as a sheet from the bottom; a chip with nothing chosen stays dashed with no fill while it is open', async () => {
    await page.viewport(375, 700);
    await render(<Bar />);
    await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Status' }));
    const dialog = page.getByRole('dialog', { name: 'Status' });
    await expect.element(dialog).toBeVisible();
    expect(dialog.element().closest('[data-component="popover"]')!.getBoundingClientRect().width).toBeLessThan(375 - 32);   // a sheet is the screen's width
    const empty = document.querySelector<HTMLElement>('li[data-empty]')!;
    expect([getComputedStyle(empty).borderTopStyle, getComputedStyle(empty).backgroundColor]).toEqual(['dashed', color('var(--bg-raised)')]);
  });

  test('an editor closed with nothing chosen takes its filter away, and focus goes to "Add filter"', async () => {
    const log: FilterValues[] = [];
    await render(<Bar log={log} />);
    await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Owner' }));
    await expect.element(chip('Owner: any')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    expect(log.at(-1)).toEqual({});
    await expect.poll(focused).toBe('Add filter');
  });

  test('a switch filter turned off in its editor stays open until the editor closes, then goes', async () => {
    const log: FilterValues[] = [];
    await render(<Bar start={{ archived: true }} log={log} />);
    await userEvent.click(chip(/Archived/).first());
    await userEvent.click(page.getByRole('switch', { name: 'Archived' }));
    expect([log.at(-1), !!document.querySelector('[role=switch]')]).toEqual([{ archived: false }, true]);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => log.at(-1)).toEqual({});
  });

  test('a single choice is a radio group; a switch filter is on as soon as it is added; a text filter closes on Enter', async () => {
    const log: FilterValues[] = [];
    await render(<Bar log={log} />);
    await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Archived' }));
    expect(log.at(-1)).toEqual({ archived: true });
    await expect.poll(focused).toBe('Archived');
    await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Owner' }));
    await userEvent.click(page.getByRole('radio', { name: 'Budi' }));
    await userEvent.click(page.getByRole('button', { name: 'Done' }));
    await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Title' }));
    await userEvent.keyboard('bug{Enter}');
    expect(log.at(-1)).toEqual({ archived: true, owner: 'Budi', q: 'bug' });
    await expect.poll(focused).toBe('Title contains “bug”');
  });

  test('a date-range filter takes the days typed in its picker, as "yyyy-mm-dd"', async () => {
    const log: FilterValues[] = [];
    await render(<Bar log={log} />);
    await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Due' }));
    const dialog = page.getByRole('dialog', { name: 'Due' });
    await userEvent.fill(dialog.getByRole('textbox', { name: 'Start date' }), '11/02/2026');
    await userEvent.keyboard('{Tab}');
    await userEvent.fill(dialog.getByRole('textbox', { name: 'End date' }), '11/08/2026');
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => log.at(-1)).toEqual({ due: { start: '2026-11-02', end: '2026-11-08' } });
    await expect.element(chip('Due is Nov 2 – 8, 2026')).toBeVisible();
  });

  test('the Enter that confirms an input method\'s composition doesn\'t close a text filter (GR299)', async () => {
    const log: FilterValues[] = [];
    await render(<Bar log={log} />);
    await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Title' }));
    await userEvent.keyboard('bu');
    const box = document.activeElement as HTMLElement;
    box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
    expect(box.isConnected && document.activeElement === box).toBe(true);
    await userEvent.keyboard('g{Enter}');
    expect(log.at(-1)).toEqual({ q: 'bug' });
  });

  test('the × removes one filter and focus moves to the next chip (or the one before, or "Add filter"); "Clear all" removes every one', async () => {
    const log: FilterValues[] = [];
    await render(<Bar start={{ owner: 'Ana', archived: true }} log={log} />);
    await userEvent.click(page.getByRole('button', { name: 'Remove filter: Owner' }));
    expect(log.at(-1)).toEqual({ archived: true });
    expect(focused()).toBe('Archived');
    await userEvent.click(page.getByRole('button', { name: 'Remove filter: Archived' }));
    expect(focused()).toBe('Add filter');
    expect(page.getByRole('button', { name: 'Clear all' }).query()).toBe(null);
  });

  test('"Clear all" empties the value and focuses "Add filter"; with every field in use, "Add filter" is disabled', async () => {
    const log: FilterValues[] = [];
    await render(<Bar start={{ status: ['open'], owner: 'Ana', due: { start: '2026-01-01', end: null }, archived: true, q: 'x' }} log={log} />);
    expect((page.getByRole('button', { name: 'Add filter' }).element() as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(page.getByRole('button', { name: 'Clear all' }));
    expect(log.at(-1)).toEqual({});
    expect(focused()).toBe('Add filter');
  });

  test('resultsCount is a status after the chips, so it is announced when it changes', async () => {
    const { rerender } = await render(<Bar count={24} />);
    const s = page.getByRole('status').filter({ hasText: /result/ });
    await expect.element(s).toHaveTextContent('24 results');
    await rerender(<Bar count={1} />);
    await expect.element(s).toHaveTextContent('1 result');
  });

  test('a resultsCount that is NaN shows no count, as none does', async () => {
    await render(<Bar count={NaN} />);
    await expect.element(page.getByRole('button', { name: /Add filter/ })).toBeVisible();
    expect(page.getByRole('status').filter({ hasText: /result/ }).elements()).toHaveLength(0);
  });

  test('its words come from the labels', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><FilterBar fields={fields} defaultValue={{ owner: 'Ana' }} resultsCount={3} /></SerupaProvider>);
    await expect.element(page.getByRole('button', { name: 'Owner: Ana' })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Tambah filter' })).toBeVisible();
    await expect.element(page.getByRole('status').filter({ hasText: /hasil/ })).toHaveTextContent('3 hasil');
  });

  test('a chip cut with an ellipsis shows what it says in full on keyboard focus too, not only as a hover title', async () => {
    const long = 'quarterly revenue by region and product line';
    const tip = () => document.querySelector<HTMLElement>('[data-component="tooltip"][data-state="open"]');
    await render(<div style={{ width: 240 }}><button id="before">Before</button><Bar start={{ q: long, owner: 'Ana' }} /></div>);
    const cut = chip(/^Title/).element() as HTMLElement, short = chip(/^Owner/).element() as HTMLElement;
    await expect.poll(() => !!cut.querySelector('[data-truncated]')).toBe(true);
    expect([short.querySelector('[data-truncated]'), cut.getAttribute('title'), cut.querySelector('[tabindex]')]).toEqual([null, null, null]);
    (document.getElementById('before') as HTMLElement).focus();
    // Owner's chip and its × come first, in the fields' order.
    await userEvent.keyboard('{Tab}{Tab}{Tab}');
    expect(document.activeElement).toBe(cut);
    await expect.poll(() => tip()?.textContent).toBe(cut.querySelector('[data-truncated]')!.textContent);
    expect(tip()!.textContent).toContain(long);
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    // The × before it has a tooltip of its own, naming it.
    await expect.poll(() => tip()?.textContent).toBe('Remove filter: Owner');
  });
  test('in an editor\'s list of choices, a focused checkbox or radio shows its whole focus ring: the scrolling list doesn\'t cut it', async () => {
    await render(<Bar start={{ status: ['open'], owner: 'Ana' }} />);
    for (const [name, role] of [['Status is Open', 'checkbox'], ['Owner is Ana', 'radio']] as const) {
      await userEvent.click(chip(name));
      await expect.element(page.getByRole(role).first()).toBeVisible();
      await expect.poll(() => document.activeElement?.getAttribute('type')).toBe(role);
      await userEvent.keyboard('{Tab}'); await userEvent.keyboard('{Shift>}{Tab}{/Shift}');   // reached by the keyboard, so it rings
      const first = document.activeElement as HTMLElement;
      const ringed = css(first).outlineStyle !== 'none' ? first : first.closest('label')!;
      expect([name, ringCut(ringed)]).toEqual([name, 0]);
      await userEvent.keyboard('{Escape}');
    }
  });

  test('a chip answers as a button does: border-strong as a tag; under the pointer a gray fill, not an underline; open, the same gray fill, with its text unchanged', async () => {
    await render(<Bar start={{ owner: 'Ana' }} />);
    const edit = chip('Owner is Ana').element() as HTMLElement, li = edit.closest('li')!;
    const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; }'; document.head.appendChild(still);
    expect(css(li).borderTopColor).toBe(color('var(--border)'));
    await userEvent.hover(edit);
    expect([css(edit).textDecorationLine, css(li).backgroundColor]).toEqual(['none', color('var(--fill-secondary)')]);
    await userEvent.click(edit);
    await expect.element(page.getByRole('dialog', { name: 'Owner' })).toBeVisible();
    await userEvent.unhover(edit);
    expect([css(edit).color, css(li).backgroundColor]).toEqual([color('var(--fg)'), color('var(--fill-secondary)')]);
    await userEvent.keyboard('{Escape}');
    still.remove();
  });

  test('chip text 4.5:1 on the chip, the count 4.5:1 on the page, in every theme', () => {
    expect(lowContrast([
      ['chip text', 'var(--fg)', 'var(--bg-raised)', 4.5],
      ['chip text, open', 'var(--fg)', 'var(--fill)', 4.5],
      ['count', 'var(--fg-secondary)', 'var(--bg-raised)', 4.5],
      ['focus', 'var(--srp-focus-ring, var(--fg-accent))', 'var(--bg-raised)', 3],
    ])).toEqual([]);
  });

  test('a malformed value, as from an edited URL, leaves those filters out and keeps the rest, with a warning naming each (GR283)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const bad = { status: 'open', owner: ['Ana', 3], due: { start: 'abc', end: null }, archived: 'yes', q: '   ', ghost: 'x' } as unknown as FilterValues;
    await render(<SerupaProvider locale="en-US"><FilterBar id="bad" fields={fields} defaultValue={bad} /></SerupaProvider>);
    const chips = [...document.getElementById('bad')!.querySelectorAll('li')].map((li) => li.querySelector('button')!.textContent);
    // A lone string for a multiple select is read as one choice; blank text counts as no filter yet.
    expect(chips).toEqual(['Status is Open', 'Title: any', 'Add filter']);
    const said = warn.mock.calls.map((c) => String(c[0]).match(/"(\w+)"/)![1]).sort();
    expect(said).toEqual(['archived', 'due', 'ghost', 'owner']);
    await render(<SerupaProvider locale="en-US"><FilterBar id="day" fields={fields} defaultValue={{ due: { start: '2026-02-30', end: '2026-03-01' } }} /></SerupaProvider>);
    expect(document.getElementById('day')!.querySelector('li button')!.textContent).toBe('Add filter');
    // A month that doesn't exist rolls over to another date in JavaScript; it is no day either.
    await render(<SerupaProvider locale="en-US"><FilterBar id="month" fields={fields} defaultValue={{ due: { start: '2026-13-01', end: '2026-00-15' } }} /></SerupaProvider>);
    expect(document.getElementById('month')!.querySelector('li button')!.textContent).toBe('Add filter');
    warn.mockRestore();
  });

  test('at 320px with text at 200%, an editor fits inside its popover', async () => {
    await page.viewport(320, 640);
    document.documentElement.style.fontSize = '200%';
    try {
      await render(<Bar start={{ status: ['open'] }} />);
      await userEvent.click(chip(/^Status/));
      const dialog = page.getByRole('dialog', { name: 'Status' });
      await expect.element(dialog).toBeVisible();
      const d = dialog.element() as HTMLElement, pop = d.closest<HTMLElement>('[data-component="popover"]')!;
      expect(pop.getBoundingClientRect().right).toBeLessThanOrEqual(320);
      expect(Math.max(...[...d.querySelectorAll('*')].map((x) => x.getBoundingClientRect().right))).toBeLessThanOrEqual(pop.getBoundingClientRect().right + 0.5);
      expect(pop.scrollWidth).toBeLessThanOrEqual(pop.clientWidth);
    } finally { document.documentElement.style.fontSize = ''; }
  });
});

describe('FilterBar: the 18 December bug hunt, run 2', () => {

  test('a field taken away while its editor is open doesn\'t open its editor again when it comes back', async () => {
    const f1: FilterField[] = [{ id: 'owner', label: 'Owner', type: 'select', options: ['Ana', 'Budi'] }, { id: 'q', label: 'Title', type: 'text' }];
    const { rerender } = await render(<SerupaProvider locale="en-US"><FilterBar fields={f1} defaultValue={{ owner: 'Ana', q: 'hi' }} /></SerupaProvider>);
    await userEvent.click(chip('Owner is Ana'));
    await expect.element(page.getByRole('dialog', { name: 'Owner' })).toBeVisible();
    await rerender(<SerupaProvider locale="en-US"><FilterBar fields={f1.slice(1)} defaultValue={{ owner: 'Ana', q: 'hi' }} /></SerupaProvider>);
    expect(page.getByRole('dialog', { name: 'Owner' }).query()).toBe(null);
    await rerender(<SerupaProvider locale="en-US"><FilterBar fields={f1} defaultValue={{ owner: 'Ana', q: 'hi' }} /></SerupaProvider>);
    await new Promise((r) => setTimeout(r, 100));
    expect(page.getByRole('dialog', { name: 'Owner' }).query()).toBe(null);
  });

  test('a filter the app takes away while its editor is open doesn\'t open its editor when it\'s back, from the app or from "Add filter"', async () => {
    function Harness() {
      const [v, setV] = React.useState<FilterValues>({ archived: true });
      return (
        <SerupaProvider locale="en-US">
          <button type="button" id="reset-ext" onClick={() => setV({})}>Reset external</button>
          <button type="button" id="back-ext" onClick={() => setV({ archived: true })}>Back</button>
          <FilterBar fields={fields} value={v} onValueChange={setV} />
        </SerupaProvider>
      );
    }
    await render(<Harness />);
    await userEvent.click(chip('Archived'));
    await expect.element(page.getByRole('dialog', { name: 'Archived' })).toBeVisible();
    (document.getElementById('reset-ext') as HTMLButtonElement).click();
    await expect.poll(() => chip('Archived').query()).toBe(null);
    (document.getElementById('back-ext') as HTMLButtonElement).click();
    await expect.poll(() => chip('Archived').query()).not.toBe(null);
    await new Promise((r) => setTimeout(r, 100));
    expect(page.getByRole('dialog', { name: 'Archived' }).query()).toBe(null);
    (document.getElementById('reset-ext') as HTMLButtonElement).click();
    await expect.poll(() => chip('Archived').query()).toBe(null);
    await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Archived' }));
    await new Promise((r) => setTimeout(r, 150));
    expect(page.getByRole('dialog', { name: 'Archived' }).query()).toBe(null);
  });

  test('a date before year 100 reads as itself, not 19xx', async () => {
    await render(<Bar start={{ due: { start: '0050-05-10', end: null } }} />);
    expect(chip(/^Due/).element().textContent ?? '').not.toContain('1950');
  });

  test('a date range written end first reads in order', async () => {
    await render(<Bar start={{ due: { start: '2026-11-10', end: '2026-11-02' } }} />);
    expect(chip(/^Due/).element().textContent).toBe('Due is Nov 2 – 10, 2026');
  });
});

test('Ctrl+Enter or a prevented Enter in a text filter leaves the editor open (Gemini 31 Dec)', async () => {
  await render(<SerupaProvider locale="en-US"><FilterBar fields={fields} /></SerupaProvider>);
  await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
  await userEvent.click(page.getByRole('menuitem', { name: 'Title' }));
  await userEvent.keyboard('bug{Control>}{Enter}{/Control}');
  const e = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  e.preventDefault();
  document.activeElement!.dispatchEvent(e);
  await new Promise((r) => setTimeout(r, 50));
  expect(document.activeElement?.tagName).toBe('INPUT');
  await expect.element(page.getByRole('dialog')).toBeVisible();
});

describe('FilterBar: counts and a range', () => {
  const usd = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const;
  const more: FilterField[] = [
    { id: 'brand', label: 'Brand', type: 'select', multiple: true, options: [{ value: 'a', label: 'Aldo', count: 1485 }, { value: 'b', label: 'Birkenstock', count: 9 }, 'Clarks'] },
    { id: 'size', label: 'Size', type: 'select', options: [{ value: 's', label: 'S', count: 0 }, 'M'] },
    { id: 'price', label: 'Price', type: 'range', min: 0, max: 400, step: 5, format: usd, histogram: [1, 3, 2] },
  ];
  const show = (start: FilterValues, log: FilterValues[] = []) => render(<SerupaProvider locale="en-US"><FilterBar fields={more} defaultValue={start} onValueChange={(v) => { log.push(v); }} /></SerupaProvider>);

  test('an option\'s count is in its name, in the locale\'s digits, and the counts end on one line', async () => {
    await show({ brand: ['a'], size: 's' });
    await userEvent.click(chip('Brand is Aldo'));   // the chip says the label without its count
    await expect.element(page.getByRole('checkbox', { name: 'Aldo 1,485' })).toBeChecked();
    await expect.element(page.getByRole('checkbox', { name: 'Clarks', exact: true })).toBeVisible();
    const ends = ['1,485', '9'].map((n) => Math.round(page.getByText(n, { exact: true }).element().getBoundingClientRect().right));
    expect(ends[0]).toBe(ends[1]);
    await userEvent.keyboard('{Escape}');
    await userEvent.click(chip('Size is S'));
    await expect.element(page.getByRole('radio', { name: 'S 0' })).toBeChecked();
  });

  test('a range opens a slider with a field for each end, says its ends in its format, and gives { min, max }', async () => {
    const log: FilterValues[] = [];
    await show({}, log);
    await userEvent.click(page.getByRole('button', { name: 'Add filter' }));
    await userEvent.click(page.getByRole('menuitem', { name: 'Price' }));
    const dialog = page.getByRole('dialog', { name: 'Price' });
    await expect.element(dialog.getByRole('slider', { name: 'Maximum' })).toHaveAttribute('aria-valuetext', '$400');
    expect(dialog.element().querySelectorAll('[data-component=slider] div[aria-hidden=true] > span').length).toBe(3);
    await expect.element(chip('Price: any')).toBeVisible();
    await userEvent.fill(dialog.getByRole('spinbutton', { name: 'Maximum' }), '180');
    expect(log.at(-1)).toEqual({ price: { min: 0, max: 180 } });
    await userEvent.click(dialog.getByRole('button', { name: 'Done' }));
    await expect.element(chip('Price is $0 – $180')).toBeVisible();
  });

  test('a range left from end to end is taken out when its editor closes', async () => {
    const log: FilterValues[] = [];
    await show({ price: { min: 0, max: 400 } }, log);
    await userEvent.click(chip('Price: any'));
    await userEvent.click(page.getByRole('button', { name: 'Done' }));
    expect(log.at(-1)).toEqual({});
  });

  test('a range from a URL is kept between its ends and in order; anything else is left out', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await show({ price: { min: 900, max: 20 } });
    await expect.element(chip('Price is $20 – $400')).toBeVisible();
    await show({ price: ['1', '2'] });
    expect(page.getByRole('button', { name: /^Price/ }).elements().length).toBe(1);   // the first bar's only
    warn.mockRestore();
  });
});
