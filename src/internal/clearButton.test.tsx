import * as React from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { render as mount } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { css } from '../../tools/test/vitest/helpers';
import { SerupaProvider } from './provider';
import { Field } from '../components/Field/Field';
import { Input, InputAction } from '../components/Input/Input';
import { NumberInput } from '../components/NumberInput/NumberInput';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { DateRangePicker } from '../components/DateRangePicker/DateRangePicker';
import { TimePicker } from '../components/TimePicker/TimePicker';
import { TimeZonePicker } from '../components/TimeZonePicker/TimeZonePicker';
import { PeriodPicker } from '../components/PeriodPicker/PeriodPicker';
import { DateField } from '../components/DateField/DateField';
import { Select } from '../components/Select/Select';
import { CascadeSelect } from '../components/CascadeSelect/CascadeSelect';
import { PhoneInput } from '../components/PhoneInput/PhoneInput';

const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;
const render: typeof mount = (ui, options) => mount(ui, { wrapper: EnUS, ...options });
const clearer = (root: ParentNode = document) => root.querySelector<HTMLButtonElement>('button[aria-label^="Clear"]');
const sent = () => [...new FormData(document.querySelector('form')!).values()].map((v) => (typeof v === 'string' ? v : v.name)).join('|');
const told = vi.fn<(value: unknown) => void>();
beforeEach(() => { told.mockClear(); });

const day = new Date(2026, 9, 24);
const area = [{ value: 'a', label: 'Area A', children: [{ value: 'a1', label: 'Town' }] }];
type Extra = { disabled?: boolean; readOnly?: boolean; clearable?: boolean };
/* Every clearable field: the element, what its callback gets once cleared, and whether its × is a Tab stop. */
const FIELDS: [string, (p: Extra) => React.ReactElement, unknown, boolean][] = [
  ['Input', (p) => <Input name="f" defaultValue="Rani" onChange={(e) => told(e.target.value)} {...p} />, '', false],
  ['NumberInput', (p) => <NumberInput name="f" defaultValue={4} onValueChange={told} {...p} />, null, false],
  ['NumberInput without steppers', (p) => <NumberInput name="f" steppers={false} defaultValue={4} onValueChange={told} {...p} />, null, false],
  ['NumberInput, split', (p) => <NumberInput name="f" steppers="split" defaultValue={4} onValueChange={told} {...p} />, null, false],
  ['DatePicker', (p) => <DatePicker name="f" defaultValue={day} onValueChange={told} {...p} />, null, false],
  ['DateRangePicker', (p) => <DateRangePicker startName="f" endName="g" defaultValue={{ start: day, end: day }} onValueChange={told} {...p} />, { start: null, end: null }, false],
  ['TimePicker', (p) => <TimePicker name="f" defaultValue="10:00" onValueChange={told} {...p} />, null, false],
  ['TimeZonePicker', (p) => <TimeZonePicker name="f" defaultValue="Asia/Jakarta" onValueChange={told} {...p} />, null, false],
  ['DateField', (p) => <DateField name="f" defaultValue="2026-10-24" onValueChange={told} {...p} />, '', false],
  ['PhoneInput', (p) => <PhoneInput name="f" defaultValue="+6281234567890" onValueChange={told} {...p} />, '', false],
  ['Select', (p) => <Select name="f" options={['a', 'b']} defaultValue="b" onChange={(e) => told(e.target.value)} {...p} />, '', true],
  ['PeriodPicker', (p) => <PeriodPicker name="f" defaultValue="2026-11" onValueChange={told} {...p} />, '', true],
  ['CascadeSelect', (p) => <CascadeSelect name="f" options={area} defaultValue={['a', 'a1']} onValueChange={told} {...p} />, [], true],
];

describe('clearable', () => {
  test.each(FIELDS)('%s: the × empties it, tells the app, puts focus in the field and goes', async (_, make, empty, stop) => {
    await render(<form><Field label="Thing">{make({ clearable: true })}</Field></form>);
    const b = clearer()!;
    expect(b.getAttribute('aria-label')).toBe('Clear Thing');
    expect(b.tabIndex).toBe(stop ? 0 : -1);
    expect(sent()).not.toMatch(/^\|?$/);
    await userEvent.click(b);
    expect(told).toHaveBeenCalledTimes(1);
    expect(told.mock.calls[0]![0]).toEqual(empty);
    await expect.poll(() => clearer()).toBeNull();
    expect(sent()).toMatch(/^\|?$/);
    expect(document.activeElement!.matches('input, select, [role=combobox]')).toBe(true);
  });

  test.each(FIELDS)('%s: no × by default, disabled or read-only', async (_, make) => {
    await render(<div>{[{}, { clearable: true, disabled: true }, { clearable: true, readOnly: true }].map((p, i) => <Field key={i} label="Thing">{make(p)}</Field>)}</div>);
    expect(clearer()).toBeNull();
  });

  test('a controlled field shows what the app keeps, and the × with it', async () => {
    await render(<><Input aria-label="A" id="a" clearable value="kept" onChange={(e) => told(e.target.value)} /><Select aria-label="B" id="b" clearable value="x" options={['x', 'y']} onChange={(e) => told(e.target.value)} /></>);
    for (const b of document.querySelectorAll<HTMLButtonElement>('button[aria-label^="Clear"]')) await userEvent.click(b);
    expect(told.mock.calls).toEqual([[''], ['']]);
    expect(document.querySelector<HTMLInputElement>('#a')!.value).toBe('kept');
    expect(document.querySelector<HTMLSelectElement>('#b')!.value).toBe('x');
    expect(document.querySelectorAll('button[aria-label^="Clear"]')).toHaveLength(2);
  });

  test('controlled pickers go back to their placeholder when the app takes the empty value', async () => {
    function App() {
      const [month, setMonth] = React.useState('2026-11'), [path, setPath] = React.useState(['a', 'a1']);
      return <><PeriodPicker aria-label="Month" clearable value={month} onValueChange={setMonth} /><CascadeSelect aria-label="Area" clearable options={area} value={path} onValueChange={setPath} /></>;
    }
    await render(<App />);
    await userEvent.click(clearer()!);
    await userEvent.click(clearer()!);
    expect(clearer()).toBeNull();
    expect(document.querySelectorAll('[class$="__value--empty"], [data-empty]')).toHaveLength(2);
  });

  test('text that is not a date yet is cleared too, and nothing is said about it', async () => {
    const bad = vi.fn();
    await render(<DatePicker aria-label="Due" clearable onInvalidInput={bad} onValueChange={told} />);
    await userEvent.fill(document.querySelector('input')!, 'soon');
    await userEvent.click(clearer()!);
    expect(document.querySelector('input')!.value).toBe('');
    expect(bad).not.toHaveBeenCalled();
    expect(told).not.toHaveBeenCalled();
  });

  test('DateField says it was cleared, and starts again in the first box', async () => {
    const reasons: string[] = [];
    await render(<DateField aria-label="Expiry" clearable defaultValue="2026-10-24" onValueChange={(_, d) => reasons.push(d.reason)} />);
    await userEvent.click(clearer()!);
    expect(reasons).toEqual(['clear']);
    expect(document.activeElement).toBe(document.querySelector('[role=group] input'));
  });

  test('PhoneInput keeps its country, and a clearable Select with no placeholder starts empty', async () => {
    await render(<><PhoneInput aria-label="Phone" clearable defaultValue="+6281234567890" /><Select aria-label="Pick" clearable options={['a', 'b']} /></>);
    await userEvent.click(clearer()!);
    expect(document.querySelector('[data-component=phone-input] button')!.textContent).toContain('+62');
    expect(document.querySelector('select')!.value).toBe('');
  });

  test('it comes before an Input’s own actions, and works from the keyboard where it has a Tab stop', async () => {
    await render(<><Input aria-label="Code" clearable defaultValue="X" actions={<InputAction label="Apply" />} /><PeriodPicker aria-label="Month" clearable defaultValue="2026-11" /></>);
    expect([...document.querySelectorAll('[data-component=input] button')].map((b) => b.getAttribute('aria-label') || b.textContent)).toEqual(['Clear Code', 'Apply']);
    const month = document.querySelector<HTMLElement>('[role=combobox]')!;
    month.focus();
    await userEvent.keyboard('{Tab}{Enter}');
    expect(document.activeElement).toBe(month);
    expect(month.getAttribute('aria-expanded')).toBe('false');
    expect(clearer(document.querySelector('[data-component=period-picker]')!)).toBeNull();
  });

  test.each(['sm', 'md', 'lg'] as const)('at %s it sits in one column with Combobox’s across the fields with an icon at the end, off the text', async (size) => {
    await render(<SerupaProvider size={size}><div style={{ width: '200px' }}>
      <TimeZonePicker aria-label="A" clearable defaultValue="Asia/Jakarta" />
      <DatePicker aria-label="B" clearable defaultValue={day} />
      <Select aria-label="C" clearable options={['A long option that runs past the box']} defaultValue="A long option that runs past the box" />
      <PeriodPicker aria-label="D" clearable defaultValue="2026-11" />
      <CascadeSelect aria-label="E" clearable options={area} defaultValue={['a', 'a1']} />
    </div></SerupaProvider>);
    const boxes = [...document.querySelectorAll('button[aria-label^="Clear"]')].map((b) => b.getBoundingClientRect());
    expect(boxes).toHaveLength(5);
    for (const b of boxes) { expect(Math.abs(b.right - boxes[0]!.right)).toBeLessThanOrEqual(1.5); expect(b.width).toBeCloseTo(boxes[0]!.width, 0); }
    for (const v of document.querySelectorAll('[data-component=period-picker], [data-component=cascade-select]')) expect(v.querySelector('[role=combobox]')!.firstElementChild!.getBoundingClientRect().right).toBeLessThanOrEqual(clearer(v)!.getBoundingClientRect().left);
    const s = document.querySelector('select')!;
    expect(s.getBoundingClientRect().right - parseFloat(css(s).paddingRight)).toBeLessThanOrEqual(clearer(s.parentElement!)!.getBoundingClientRect().left);
  });

  test('right to left, the × stays clear of a path in Latin letters', async () => {
    const screen = await render(<div dir="rtl" style={{ width: 200 }}><CascadeSelect aria-label="Area" clearable options={[{ value: 'a', label: 'A long area name', children: [{ value: 'a1', label: 'A long town name' }] }]} defaultValue={['a', 'a1']} /></div>);
    const text = screen.getByText(/A long area name/).first().element().getBoundingClientRect();
    expect(text.left).toBeGreaterThanOrEqual(clearer()!.getBoundingClientRect().right - 4);
  });

  test('the × is the same quiet gray in every field', async () => {
    await render(<>{FIELDS.map(([name, make]) => <Field key={name} label={name}>{make({ clearable: true })}</Field>)}</>);
    const all = [...document.querySelectorAll('button[aria-label^="Clear"]')];
    expect(all).toHaveLength(FIELDS.length);
    expect(new Set(all.map((b) => getComputedStyle(b).color)).size).toBe(1);
  });
});
