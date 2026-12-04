// One form contract for every control that takes a name (F10): each one, as a native field does,
//  - submits its value under its name with the form around it,
//  - submits with a form elsewhere on the page through form="…",
//  - goes back to its default on form.reset() after a change,
//  - in a <fieldset disabled>, submits nothing and is skipped by Tab,
//  - takes focus inside it from autoFocus and from ref.current.focus() (a form library focusing the first invalid
//    field), as a native field does: a group's <div> took neither, and Rating, RadioGroup and CheckboxGroup dropped
//    them (L8E89-L8E93).
//  - inside a Field, is described by its hint, and once there is an error by the error in the hint's place, and marked
//    invalid (219).
// The single-feature tests (useFormReset, formAttribute) cover a few controls each; this runs the same four checks
// over the whole list, so a new control is added to CONTROLS and can't quietly skip one.
import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import type * as lib from '../index';
import { CascadeSelect } from '../components/CascadeSelect/CascadeSelect';
import { Checkbox, CheckboxGroup } from '../components/Checkbox/Checkbox';
import { ColorPicker } from '../components/ColorPicker/ColorPicker';
import { Combobox } from '../components/Combobox/Combobox';
import { Field } from '../components/Field/Field';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { PeriodPicker } from '../components/PeriodPicker/PeriodPicker';
import { DateRangePicker } from '../components/DateRangePicker/DateRangePicker';
import { FileUpload } from '../components/FileUpload/FileUpload';
import { Input } from '../components/Input/Input';
import { NumberInput } from '../components/NumberInput/NumberInput';
import { PasswordInput } from '../components/PasswordInput/PasswordInput';
import { PhoneInput } from '../components/PhoneInput/PhoneInput';
import { PinInput } from '../components/PinInput/PinInput';
import { Radio, RadioGroup } from '../components/Radio/Radio';
import { Rating } from '../components/Rating/Rating';
import { TransferList } from '../components/TransferList/TransferList';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { SegmentedControl } from '../components/SegmentedControl/SegmentedControl';
import { DateField } from '../components/DateField/DateField';
import { SignaturePad } from '../components/SignaturePad/SignaturePad';
import { Select } from '../components/Select/Select';
import { Slider } from '../components/Slider/Slider';
import { Switch } from '../components/Switch/Switch';
import { TableSelectCell } from '../components/Table/Table';
import { Textarea } from '../components/Textarea/Textarea';
import { MentionInput } from '../components/MentionInput/MentionInput';
import { TimePicker } from '../components/TimePicker/TimePicker';
import { TimeZonePicker } from '../components/TimeZonePicker/TimeZonePicker';

type Sent = Record<string, string>;
interface Control {
  /** The control with its name(s) and default; `form` is passed through when set. */
  el: (form?: string) => React.ReactElement;
  /** What it submits at first. */
  initial: Sent;
  /** Why it isn't checked inside a Field, when it isn't. */
  noField?: string;
  /** Changes it as people do, inside `root`; and what it submits then. Left out for a control that is only
   *  controlled (FileUpload), whose reset is the app's, as with a controlled native field. */
  change?: (root: HTMLElement) => Promise<void>;
  changed?: Sent;
}

const $ = (root: HTMLElement, sel: string) => root.querySelector(sel) as HTMLElement;
const fill = async (el: HTMLElement, text: string) => {
  await userEvent.clear(el);
  await userEvent.type(el, text);
  await userEvent.keyboard('{Enter}');
  el.blur();
};
const file = new File(['x'], 'notes.txt', { type: 'text/plain' });

// Every component that takes a name prop (or startName), from the package's own exports: a new one fails the typecheck here until
// it's in the table, either with its checks or with why its name isn't a form value.
type Named = { [K in keyof typeof lib]: (typeof lib)[K] extends React.JSXElementConstructor<infer P> ? ([Extract<keyof P, 'name' | 'startName'>] extends [never] ? never : K) : never }[keyof typeof lib];

const CONTROLS: { [K in Named]: Control | string } = {
  Input: { el: (form) => <Input aria-label="Title" name="title" form={form} defaultValue="Apollo" />, initial: { title: 'Apollo' },
    change: (r) => fill($(r, 'input'), 'Gemini'), changed: { title: 'Gemini' } },
  Textarea: { el: (form) => <Textarea aria-label="Notes" name="notes" form={form} defaultValue="One" />, initial: { notes: 'One' },
    change: async (r) => { await userEvent.clear($(r, 'textarea')); await userEvent.type($(r, 'textarea'), 'Two'); }, changed: { notes: 'Two' } },
  MentionInput: { el: (form) => <MentionInput aria-label="Comment" name="comment" form={form} options={[{ id: 'ayu', label: 'Ayu Lestari' }]} defaultValue="Hi" />, initial: { comment: 'Hi' },
    change: async (r) => { await userEvent.clear($(r, 'textarea')); await userEvent.type($(r, 'textarea'), 'Bye @ay{Enter}'); }, changed: { comment: 'Bye @Ayu Lestari ' } },
  PasswordInput: { el: (form) => <PasswordInput aria-label="Password" name="pw" form={form} defaultValue="secret" />, initial: { pw: 'secret' },
    change: (r) => fill($(r, 'input'), 'hunter2'), changed: { pw: 'hunter2' } },
  SearchInput: { el: (form) => <SearchInput aria-label="Search" name="q" form={form} defaultValue="cats" />, initial: { q: 'cats' },
    change: (r) => fill($(r, 'input'), 'dogs'), changed: { q: 'dogs' } },
  NumberInput: { el: (form) => <NumberInput aria-label="Seats" name="seats" form={form} defaultValue={3} />, initial: { seats: '3' },
    change: async (r) => { $(r, 'input').focus(); await userEvent.keyboard('{ArrowUp}'); $(r, 'input').blur(); }, changed: { seats: '4' } },
  PinInput: { el: (form) => <PinInput aria-label="Code" name="code" form={form} length={4} defaultValue="12" />, initial: { code: '12' },
    change: (r) => userEvent.fill($(r, 'input'), '9876'), changed: { code: '9876' } },
  PhoneInput: { el: (form) => <PhoneInput aria-label="Phone" name="phone" form={form} defaultCountry="US" defaultValue="+12015550123" />, initial: { phone: '+12015550123' },
    change: (r) => fill($(r, 'input[type="tel"]'), '2015550199'), changed: { phone: '+12015550199' } },
  Select: { el: (form) => <Select aria-label="Size" name="size" form={form} options={['S', 'M', 'L']} defaultValue="M" />, initial: { size: 'M' },
    change: async (r) => { await userEvent.selectOptions($(r, 'select'), 'L'); }, changed: { size: 'L' } },
  Checkbox: { el: (form) => <Checkbox name="terms" value="yes" form={form} defaultChecked>Agree</Checkbox>, initial: { terms: 'yes' },
    change: async (r) => { await userEvent.click($(r, 'input')); }, changed: {} },
  Switch: { el: (form) => <Switch name="alerts" value="on" form={form} defaultChecked>Alerts</Switch>, initial: { alerts: 'on' },
    change: async (r) => { await userEvent.click($(r, 'input')); }, changed: {} },
  // One value per box under one name; this table keeps the last of a name, so one box is checked at a time here.
  CheckboxGroup: { el: (form) => <CheckboxGroup aria-label="Tags" name="tags" defaultValue={['news']}><Checkbox value="news" form={form}>News</Checkbox><Checkbox value="tips" form={form}>Tips</Checkbox></CheckboxGroup>, initial: { tags: 'news' },
    change: async (r) => { await userEvent.click($(r, 'input[value="news"]')); await userEvent.click($(r, 'input[value="tips"]')); }, changed: { tags: 'tips' } },
  RadioGroup: { el: (form) => <RadioGroup aria-label="Plan" name="plan" defaultValue="free"><Radio value="free" form={form}>Free</Radio><Radio value="pro" form={form}>Pro</Radio></RadioGroup>, initial: { plan: 'free' },
    change: async (r) => { await userEvent.click($(r, 'input[value="pro"]')); }, changed: { plan: 'pro' } },
  Radio: { el: (form) => <><Radio name="size" value="s" form={form} defaultChecked>S</Radio><Radio name="size" value="m" form={form}>M</Radio></>, initial: { size: 's' },
    noField: 'radios in a Field go in a RadioGroup, which takes the hint and the error (RadioGroup is checked)',
    change: async (r) => { await userEvent.click($(r, 'input[value="m"]')); }, changed: { size: 'm' } },
  TableSelectCell: { el: (form) => <table><tbody><tr><TableSelectCell label="Select Alpha" name="rows" value="alpha" form={form} defaultChecked /><td>Alpha</td></tr></tbody></table>, initial: { rows: 'alpha' },
    change: async (r) => { await userEvent.click($(r, 'input')); }, changed: {} },
  Rating: { el: (form) => <Rating aria-label="Stars" name="stars" form={form} defaultValue={2} />, initial: { stars: '2' },
    change: async (r) => { await userEvent.click($(r, 'input[value="4"]')); }, changed: { stars: '4' } },
  // One hidden input per chosen value under one name; this table keeps the last, the one added last.
  TransferList: { el: (form) => <TransferList aria-label="Columns" name="cols" form={form} options={[{ value: 'name', label: 'Name' }, { value: 'email', label: 'Email' }]} defaultValue={['email']} />, initial: { cols: 'email' },
    change: async (r) => { await userEvent.click($(r, 'input[value="name"]')); await userEvent.click($(r, 'button')); }, changed: { cols: 'name' } },
  Slider: { el: (form) => <Slider aria-label="Volume" name="volume" form={form} defaultValue={30} />, initial: { volume: '30' },
    change: async (r) => { $(r, 'input[type=range]').focus(); await userEvent.keyboard('{End}'); }, changed: { volume: '100' } },
  SegmentedControl: { el: (form) => <SegmentedControl aria-label="View" name="view" form={form} options={[{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }]} defaultValue="list" />, initial: { view: 'list' },
    change: async (r) => { await userEvent.click($(r, '[role="radio"][aria-checked="false"]')); }, changed: { view: 'grid' } },
  Combobox: { el: (form) => <Combobox aria-label="Fruit" name="fruit" form={form} options={['Apple', 'Banana', 'Cherry']} defaultValue="Apple" />, initial: { fruit: 'Apple' },
    change: async (r) => { await userEvent.click($(r, 'input')); await userEvent.click($(document.body, '[role="option"]:last-child')); }, changed: { fruit: 'Cherry' } },
  // Submits the last value of the chosen path.
  CascadeSelect: { el: (form) => <CascadeSelect aria-label="Area" name="area" form={form} options={[{ value: 'a', label: 'A', children: [{ value: 'a1', label: 'A1' }, { value: 'a2', label: 'A2' }] }]} defaultValue={['a', 'a1']} />, initial: { area: 'a1' },
    change: async (r) => { await userEvent.click($(r, 'button')); await userEvent.click($(document.body, '[role="option"][id$="-1-a2"]')); }, changed: { area: 'a2' } },
  DatePicker: { el: (form) => <DatePicker aria-label="Day" name="day" form={form} locale="en-US" defaultValue={new Date(2026, 0, 5)} />, initial: { day: '2026-01-05' },
    change: (r) => fill($(r, 'input:not([type="hidden"])'), '02/10/2026'), changed: { day: '2026-02-10' } },
  DateRangePicker: { el: (form) => <DateRangePicker startName="from" endName="to" form={form} locale="en-US" defaultValue={{ start: new Date(2026, 0, 5), end: new Date(2026, 0, 9) }} />, initial: { from: '2026-01-05', to: '2026-01-09' },
    change: (r) => fill($(r, 'input:not([type="hidden"])'), '01/07/2026'), changed: { from: '2026-01-07', to: '2026-01-09' } },
  PeriodPicker: { el: (form) => <PeriodPicker aria-label="Month" name="month" form={form} locale="en-US" defaultValue="2026-01" />, initial: { month: '2026-01' },
    change: async (r) => { await userEvent.click($(r, 'button')); await userEvent.click($(document.body, '[data-value="2026-03"]')); }, changed: { month: '2026-03' } },
  TimeZonePicker: { el: (form) => <TimeZonePicker aria-label="Zone" name="zone" form={form} zones={['Asia/Jakarta', 'Asia/Tokyo', 'Europe/Paris']} defaultValue="Asia/Jakarta" />, initial: { zone: 'Asia/Jakarta' },
    change: async (r) => { await userEvent.click($(r, 'input')); await userEvent.click($(document.body, '[role="option"]:last-child')); }, changed: { zone: 'Asia/Tokyo' } },
  TimePicker: { el: (form) => <TimePicker aria-label="At" name="at" form={form} locale="en-US" hour12={false} defaultValue="09:00" />, initial: { at: '09:00' },
    change: (r) => fill($(r, 'input:not([type="hidden"])'), '14:30'), changed: { at: '14:30' } },
  ColorPicker: { el: (form) => <ColorPicker aria-label="Color" name="color" form={form} custom={false} swatches={['#1d4ed8', '#b91c1c']} defaultValue="#1d4ed8" />, initial: { color: '#1d4ed8' },
    change: async (r) => { await userEvent.click($(r, '[role="radio"][aria-checked="false"]')); }, changed: { color: '#b91c1c' } },
  DateField: { el: (form) => <DateField aria-label="Date of birth" name="dob" form={form} defaultValue="1990-05-01" order="dmy" />, initial: { dob: '1990-05-01' },
    change: async (r) => { const year = [...r.querySelectorAll('input[inputmode]')].at(-1)!; await userEvent.clear(year); await userEvent.type(year, '1991'); },
    changed: { dob: '1991-05-01' } },
  // The signature's SVG: typed here, as a drag can't be told apart point by point; the typed name ends it as text.
  SignaturePad: { el: (form) => <SignaturePad aria-label="Signature" name="signature" form={form} />, initial: { signature: '' },
    change: async (r) => { await userEvent.click($(r, '[role="radio"][aria-checked="false"]')); await userEvent.type($(r, 'input[type=text], input:not([type])'), 'Dewi'); },
    changed: { signature: expect.stringMatching(/>Dewi<\/text><\/svg>$/) as unknown as string } },
  FileUpload: { el: (form) => <FileUpload name="attachment" form={form} files={[file]} onFilesChange={() => {}} />, initial: { attachment: 'notes.txt' } },
  // A button's name and value go only with the button that submits the form, as with <button name>.
  Field: 'a label around a control: its name only picks the control\'s message from FormErrors',
  FieldList: 'the start of its rows\' field names (phones[0].number): the fields inside submit their own values',
  CopyButton: 'a button', InputAction: 'a button', Fab: 'a button', FabMenu: 'a button that opens a menu', Tab: 'a button', ToggleButton: 'a button',
  Attachment: "the file's name, shown and read", ChatComposer: "the <form> element's own name attribute, not a value", Form: "the <form> element's own name attribute, not a value", Avatar: "the person's name, shown as initials", Icon: "the icon's name", Illustration: "the picture's name",
};
const TABLE = Object.entries(CONTROLS).filter((e): e is [string, Control] => typeof e[1] !== 'string').map(([name, c]) => ({ name, ...c }));

// Enter in a text field submits; the page must stay.
const Form = (p: React.FormHTMLAttributes<HTMLFormElement>) => <form {...p} onSubmit={(e) => e.preventDefault()} />;
const sent = (form: HTMLFormElement): Sent => Object.fromEntries([...new FormData(form).entries()].map(([k, v]) => [k, typeof v === 'string' ? v : v.name]));

describe.each(TABLE)('$name keeps the form contract', (c) => {
  test('submits its value under its name', async () => {
    await render(<Form id="in">{c.el()}</Form>);
    expect(sent(document.getElementById('in') as HTMLFormElement)).toEqual(c.initial);
  });

  test('submits with a form elsewhere through form="…"', async () => {
    await render(<><Form id="away" /><div>{c.el('away')}</div></>);
    expect(sent(document.getElementById('away') as HTMLFormElement)).toEqual(c.initial);
  });

  if (c.change) test('goes back to its default on form.reset()', async () => {
    await render(<Form id="r">{c.el()}</Form>);
    const f = document.getElementById('r') as HTMLFormElement;
    await c.change!(f);
    await expect.poll(() => sent(f)).toEqual(c.changed);
    React.act(() => f.reset());
    await expect.poll(() => sent(f)).toEqual(c.initial);
  });

  if (!c.noField) test('inside a Field, is described by its hint, then by the error that takes its place, and marked invalid', async () => {
    const r = await render(<Field label="Thing" hint="Some hint">{c.el()}</Field>);
    const described = (e: Element) => (e.getAttribute('aria-describedby') || '').split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '');
    const parts = () => [...document.querySelectorAll('[aria-describedby]')].map(described);
    expect(parts().some((d) => d.includes('Some hint')), 'the hint in its aria-describedby').toBe(true);
    await r.rerender(<Field label="Thing" hint="Some hint" error="Wrong">{c.el()}</Field>);
    expect(parts().some((d) => d.includes('Wrong') && !d.includes('Some hint')), 'the error in the hint\'s place').toBe(true);
    expect(document.body.textContent, 'the hint is no longer shown').not.toContain('Some hint');
    expect(document.querySelector('[aria-invalid="true"]'), 'aria-invalid="true"').not.toBeNull();
  });

  test('in a disabled fieldset, submits nothing and is skipped by Tab', async () => {
    await render(<Form id="d"><button type="button" id="before">Before</button><fieldset disabled>{c.el()}</fieldset><button type="button" id="after">After</button></Form>);
    expect(sent(document.getElementById('d') as HTMLFormElement)).toEqual({});
    document.getElementById('before')!.focus();
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('after');
  });
});

// The element itself, when it is one component (not a fragment or a <table> around it), to give it a ref or autoFocus.
const own = (c: Control) => { const el = c.el(); return el.type === React.Fragment || el.type === 'table' ? null : el; };
describe.each(TABLE.filter((c) => own(c)))('$name takes focus as a field does (L8E95)', (c) => {
  test('autoFocus focuses it', async () => {
    await render(<><button type="button">Before</button><div id="af">{React.cloneElement(own(c)!, { autoFocus: true } as object)}</div></>);
    await expect.poll(() => document.getElementById('af')!.contains(document.activeElement)).toBe(true);
  });

  test('ref.current.focus() focuses it', async () => {
    const ref = React.createRef<HTMLElement>();
    await render(<div id="rf">{React.cloneElement(own(c)!, { ref } as object)}</div>);
    React.act(() => ref.current!.focus());
    expect(document.getElementById('rf')!.contains(document.activeElement)).toBe(true);
  });
});
