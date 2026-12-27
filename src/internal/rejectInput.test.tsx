import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { DateRangePicker } from '../components/DateRangePicker/DateRangePicker';
import { NumberInput } from '../components/NumberInput/NumberInput';
import { TimePicker } from '../components/TimePicker/TimePicker';
import { SerupaProvider } from './provider';

// Typed text a field can't use goes back to the last value: nothing shows under the field, and screen readers hear it.
const CASES: Array<[string, React.ReactElement, string]> = [
  ['DatePicker', <DatePicker key="d" aria-label="Date" defaultValue={new Date(2026, 4, 10)} />, '05/10/2026'],
  ['TimePicker', <TimePicker key="t" aria-label="Time" />, ''],
  ['DateRangePicker', <DateRangePicker key="r" aria-label="Dates" />, ''],
  ['NumberInput', <NumberInput key="n" aria-label="Count" defaultValue={5} />, '5'],
];

describe('typed text a field can\'t use goes back with no line under the field, and is said', () => {
  test.each(CASES)('%s', async (_name, ui, back) => {
    await render(<SerupaProvider locale="en-US"><button>Before</button><div id="box">{ui}</div><button>After</button></SerupaProvider>);
    const box = document.getElementById('box')!, field = box.querySelector<HTMLInputElement>('input:not([type=hidden])')!;
    const height = box.getBoundingClientRect().height;
    await userEvent.fill(field, 'soon');
    await userEvent.keyboard('{Tab}');
    const said = () => [...document.querySelectorAll('[aria-live]')].map((n) => n.textContent).join(' ');
    await expect.poll(said).toContain('“soon” wasn’t accepted, so the previous value was kept.');
    expect([field.value, box.textContent.includes('accepted'), box.getBoundingClientRect().height]).toEqual([back, false, height]);
  });
});
