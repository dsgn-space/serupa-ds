import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Switch } from '../components/Switch/Switch';
import { PeriodPicker } from '../components/PeriodPicker/PeriodPicker';
import { Textarea } from '../components/Textarea/Textarea';
import { SignaturePad } from '../components/SignaturePad/SignaturePad';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FileUpload } from '../components/FileUpload/FileUpload';
import { Radio, RadioGroup } from '../components/Radio/Radio';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { Input } from '../components/Input/Input';
import { ColorPicker } from '../components/ColorPicker/ColorPicker';
import { DateRangePicker } from '../components/DateRangePicker/DateRangePicker';
import { Checkbox, CheckboxGroup } from '../components/Checkbox/Checkbox';
import { Select } from '../components/Select/Select';
import { NumberInput } from '../components/NumberInput/NumberInput';
import { PasswordInput } from '../components/PasswordInput/PasswordInput';
import { PhoneInput } from '../components/PhoneInput/PhoneInput';
import { PinInput } from '../components/PinInput/PinInput';
import { SegmentedControl } from '../components/SegmentedControl/SegmentedControl';
import { Slider } from '../components/Slider/Slider';
import { Rating } from '../components/Rating/Rating';
import { DateField } from '../components/DateField/DateField';
import { TransferList } from '../components/TransferList/TransferList';
import { CascadeSelect } from '../components/CascadeSelect/CascadeSelect';
import { Combobox } from '../components/Combobox/Combobox';
import { TimePicker } from '../components/TimePicker/TimePicker';

/* Rules every form control keeps, checked across them at once: Gemini found each broken in one control after
   another (24 December), so the rule is tested everywhere it applies rather than once per report. */
const opts = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }];
const cases: [string, React.ReactElement][] = [
  ['Switch', <Switch disabled readOnly>Wifi</Switch>],
  ['PeriodPicker', <PeriodPicker aria-label="P" disabled readOnly />],
  ['Textarea', <Textarea aria-label="T" disabled readOnly />],
  ['SignaturePad', <SignaturePad aria-label="S" disabled readOnly />],
  ['SearchInput', <SearchInput aria-label="S" disabled readOnly />],
  ['FileUpload', <FileUpload disabled readOnly />],
  ['RadioGroup', <RadioGroup aria-label="R" name="r" disabled readOnly><Radio value="a">A</Radio></RadioGroup>],
  ['Radio', <Radio value="a" name="r2" disabled readOnly>A</Radio>],
  ['DatePicker', <DatePicker aria-label="D" disabled readOnly />],
  ['Input', <Input aria-label="I" disabled readOnly />],
  ['ColorPicker', <ColorPicker aria-label="C" swatches={['#ff0000']} disabled readOnly />],
  ['DateRangePicker', <DateRangePicker aria-label="D" disabled readOnly />],
  ['Checkbox', <Checkbox disabled readOnly>A</Checkbox>],
  ['CheckboxGroup', <CheckboxGroup aria-label="C" disabled readOnly><Checkbox value="a">A</Checkbox></CheckboxGroup>],
  ['Select', <Select aria-label="S" options={opts} disabled readOnly />],
  ['CascadeSelect', <CascadeSelect aria-label="C" options={opts} disabled readOnly />],
  ['Combobox', <Combobox aria-label="C" options={opts} disabled readOnly />],
  ['TimePicker', <TimePicker aria-label="T" disabled readOnly />],
  ['NumberInput', <NumberInput aria-label="N" disabled readOnly />],
  ['PasswordInput', <PasswordInput aria-label="P" disabled readOnly />],
  ['PhoneInput', <PhoneInput aria-label="P" disabled readOnly />],
  ['PinInput', <PinInput aria-label="P" disabled readOnly />],
  ['SegmentedControl', <SegmentedControl aria-label="S" options={opts} disabled readOnly />],
  ['Slider', <Slider aria-label="S" disabled readOnly />],
  ['Rating', <Rating aria-label="R" defaultValue={3} disabled readOnly />],
  ['DateField', <DateField aria-label="D" disabled readOnly />],
  ['TransferList', <TransferList aria-label="T" options={opts} disabled readOnly />],
];

describe('a control both disabled and readOnly shows only as disabled', () => {
  test.each(cases)('%s', async (_name, ui) => {
    const { container } = await render(<div>{ui}</div>);
    const bad = [...container.querySelectorAll('[data-readonly], [aria-readonly="true"], [class*="--readonly"]')].map((e) => e.outerHTML.slice(0, 120));
    expect(bad).toEqual([]);
  });
});

const typed: [string, React.ReactElement, string][] = [
  ['DatePicker', <DatePicker aria-label="D" name="v" required />, 'input:not([type=hidden])'],
  ['DateRangePicker', <DateRangePicker aria-label="D" startName="v" required />, 'input:not([type=hidden])'],
  ['ColorPicker', <ColorPicker aria-label="C" swatches={['#ff0000']} name="v" required />, 'input[type=text], input:not([type])'],
  ['NumberInput', <NumberInput aria-label="N" name="v" required />, 'input:not([type=hidden])'],
];
describe('a required field holding text that is no value stops the form, rather than sending it empty', () => {
  test.each(typed)('%s', async (_name, ui, sel) => {
    const { container } = await render(<form>{ui}</form>);
    const form = container.querySelector('form')!;
    const f = container.querySelector<HTMLInputElement>(sel)!;
    await userEvent.fill(f, 'abc');
    const sent = [...new FormData(form).entries()].map(([k, v]) => k + '=' + (typeof v === 'string' ? v : v.name));
    // Either the form stops, or what it sends isn't empty.
    if (form.checkValidity()) expect(sent).not.toContain('v=');
  });
});
