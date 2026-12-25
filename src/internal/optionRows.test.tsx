import * as React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { settled } from '../../tools/test/vitest/helpers';
import { CascadeSelect } from '../components/CascadeSelect/CascadeSelect';
import { Combobox } from '../components/Combobox/Combobox';
import { MentionInput } from '../components/MentionInput/MentionInput';
import { PhoneInput } from '../components/PhoneInput/PhoneInput';
import { Select } from '../components/Select/Select';
import { TimePicker } from '../components/TimePicker/TimePicker';
import { TimeZonePicker } from '../components/TimeZonePicker/TimeZonePicker';

// Every list of options has 4px between its rows, so two tinted rows (a chosen one and the one under the pointer) don't
// run together. The space belongs to a row: the pointer is never between two.
const cities = ['Bandung', 'Bogor', 'Jakarta', 'Solo'];
const click = (sel: string) => async () => { await userEvent.click(document.querySelector<HTMLElement>(sel)!); };
const LISTS: Record<string, { ui: React.ReactElement; open: () => Promise<void>; fits?: boolean }> = {
  CascadeSelect: { ui: <CascadeSelect aria-label="City" options={cities.map((c) => ({ value: c, label: c }))} />, open: click('[role=combobox]'), fits: true },
  Combobox: { ui: <Combobox aria-label="City" options={cities} />, open: click('[role=combobox]'), fits: true },
  'Combobox, in groups': { ui: <Combobox aria-label="City" options={[{ label: 'West', options: ['Bandung', 'Bogor'] }, { label: 'Central', options: ['Solo', 'Kudus'] }]} />, open: click('[role=combobox]'), fits: true },
  MentionInput: { ui: <MentionInput aria-label="Comment" options={cities.map((c) => ({ id: c, label: c }))} />, open: async () => { await userEvent.click(document.querySelector('textarea')!); await userEvent.keyboard('@'); }, fits: true },
  PhoneInput: { ui: <PhoneInput aria-label="Phone" defaultCountry="ID" />, open: click('button[aria-haspopup=listbox], button[role=combobox]') },
  Select: { ui: <Select aria-label="City" options={cities} />, open: click('select'), fits: true },
  TimePicker: { ui: <TimePicker aria-label="Start" />, open: async () => { document.querySelector<HTMLElement>('[role=combobox]')!.focus(); await userEvent.keyboard('{ArrowDown}'); } },
  TimeZonePicker: { ui: <TimeZonePicker aria-label="Zone" />, open: click('[role=combobox]') },
};

describe('option rows sit 4px apart, and the space between them is part of a row', () => {
  afterEach(async () => { await userEvent.keyboard('{Escape}'); });
  for (const [name, { ui, open, fits }] of Object.entries(LISTS)) {
    test(`${name}`, async () => {
      if (name === 'Select' && !CSS.supports('appearance', 'base-select')) return;   // the browser draws its own list there
      await render(<div style={{ width: 320, height: 420 }}>{ui}</div>);
      await open();
      const rows = () => [...document.querySelectorAll<HTMLElement>('[role=option], option')].filter((o) => o.getBoundingClientRect().height > 0);
      await expect.poll(() => rows().length).toBeGreaterThan(3);
      await settled();
      // Two in view: a list opens scrolled to the chosen one.
      const list = rows()[0]!.closest<HTMLElement>('[role=listbox]'), top = list ? list.getBoundingClientRect().top : 0;
      const [a, b] = rows().map((r) => r.getBoundingClientRect()).filter((r) => r.top >= top) as [DOMRect, DOMRect];
      expect(Math.round((b.top - a.bottom) * 10) / 10).toBe(4);
      const hit = document.elementFromPoint(a.left + 30, a.bottom + 2);
      expect(rows().some((r) => r === hit || r.contains(hit))).toBe(true);
      // The rows leave no space of their own under the last one, and a list they fit in doesn't scroll.
      if (fits && list) expect(list.scrollHeight).toBeLessThanOrEqual(list.clientHeight);
      if (fits && list) expect(Math.round(list.getBoundingClientRect().bottom - rows().at(-1)!.getBoundingClientRect().bottom)).toBeLessThanOrEqual(5);
    });
  }
});
