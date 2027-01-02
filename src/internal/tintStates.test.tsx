import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { color, fillOf as readFill, placeholderColor, plain, press, settled, tinted as readTinted } from '../../tools/test/vitest/helpers';
import { BottomNav, BottomNavLink } from '../components/BottomNav/BottomNav';
import { Calendar } from '../components/Calendar/Calendar';
import { CascadeSelect } from '../components/CascadeSelect/CascadeSelect';
import { Checkbox, CheckboxGroup } from '../components/Checkbox/Checkbox';
import { Combobox } from '../components/Combobox/Combobox';
import { CommandPalette } from '../components/CommandPalette/CommandPalette';
import { DateField } from '../components/DateField/DateField';
import { InlineEdit } from '../components/InlineEdit/InlineEdit';
import { Input } from '../components/Input/Input';
import { List, ListItem } from '../components/List/List';
import { Menu, MenuCheckboxItem, MenuItem } from '../components/Menu/Menu';
import { PeriodPicker } from '../components/PeriodPicker/PeriodPicker';
import { Radio, RadioGroup } from '../components/Radio/Radio';
import { RangeCalendar } from '../components/RangeCalendar/RangeCalendar';
import { Select } from '../components/Select/Select';
import { Sidebar, SidebarItem } from '../components/Sidebar/Sidebar';
import { Table, TableBody, TableCell, TableRow } from '../components/Table/Table';
import { TagGroup } from '../components/TagGroup/TagGroup';
import { TimePicker } from '../components/TimePicker/TimePicker';
import { TimeZonePicker } from '../components/TimeZonePicker/TimeZonePicker';
import { ToggleButton } from '../components/ToggleButton/ToggleButton';
import { TreeView } from '../components/TreeView/TreeView';

// Rounded alike: a color the page mixes is computed in color(srgb …), to more digits.
const fillOf = (e: Element) => plain(readFill(e)), tinted = (times: 1 | 2 | 3) => plain(readTinted(times));

// A chosen item is tinted (accent-subtle). Under the pointer the tint is laid once more, and held twice more: it gets
// stronger in its own color and never turns gray (docs/foundations.md, the interaction states).
const q = (s: string) => document.querySelector<HTMLElement>(s)!;
const CHOSEN: Record<string, { ui: React.ReactElement; at: string; on?: string }> = {
  Sidebar: { ui: <Sidebar aria-label="Main"><SidebarItem href="#a" label="Home" current /></Sidebar>, at: '[aria-current="page"]' },
  BottomNav: { ui: <BottomNav aria-label="Main"><BottomNavLink href="#a" icon="home" current>Home</BottomNavLink><BottomNavLink href="#b" icon="inbox">Inbox</BottomNavLink></BottomNav>, at: '.srp-bottom-nav__link[data-current] .srp-bottom-nav__icon', on: '.srp-bottom-nav__link[data-current]' },
  ToggleButton: { ui: <ToggleButton defaultPressed>Bold</ToggleButton>, at: '[aria-pressed=true]' },
  Menu: { ui: <Menu open onOpenChange={() => {}} trigger={<button>View</button>}><MenuItem>Close</MenuItem><MenuCheckboxItem checked onCheckedChange={() => {}}>Ruler</MenuCheckboxItem></Menu>, at: '[role=menuitemcheckbox]' },
  TreeView: { ui: <TreeView aria-label="Files" items={[{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }]} defaultValue={['a']} />, at: '.srp-tree-view__item[data-selected] > .srp-tree-view__row' },
  List: { ui: <List aria-label="People"><ListItem href="#a" title="Ada" selected /></List>, at: '.srp-list__item' },
  Table: { ui: <Table aria-label="People"><TableBody><TableRow href="#a" selected><TableCell>Ada</TableCell></TableRow></TableBody></Table>, at: 'tbody tr' },
  TagGroup: { ui: <TagGroup aria-label="Topics" items={[{ id: 'a', label: 'Design' }]} selectionMode="multiple" defaultSelected={['a']} />, at: '.srp-tag-group__tag' },
  'Calendar preset': { ui: <Calendar aria-label="Day" presets defaultValue={new Date()} />, at: '.srp-calendar__preset[aria-pressed="true"]' },
  'Calendar range day': { ui: <RangeCalendar aria-label="Dates" defaultValue={{ start: new Date(2025, 2, 10), end: new Date(2025, 2, 14) }} />, at: '[data-date="2025-03-12"]' },
  'Checkbox card': { ui: <CheckboxGroup name="c" variant="card" aria-label="Extras" defaultValue={['a']}><Checkbox value="a">Wrap</Checkbox></CheckboxGroup>, at: '.srp-checkbox--card' },
  'Radio card': { ui: <RadioGroup name="r" variant="card" aria-label="Plan" defaultValue="a"><Radio value="a">Basic</Radio></RadioGroup>, at: '.srp-radio--card' },
};
const LISTS: Record<string, { ui: React.ReactElement; field: string }> = {
  Combobox: { ui: <Combobox aria-label="City" options={['Bandung', 'Bogor']} defaultValue="Bogor" />, field: '[role=combobox]' },
  TimePicker: { ui: <TimePicker aria-label="Start" defaultValue="09:00" />, field: '[role=combobox]' },
  TimeZonePicker: { ui: <TimeZonePicker aria-label="Time zone" defaultValue="Asia/Jakarta" />, field: '[role=combobox]' },
};

describe('a chosen item: its tint gets stronger on hover and again when held', () => {
  // BottomNav shows on a narrow screen only.
  beforeEach(async () => { await page.viewport(414, 800); });
  afterEach(async () => { await userEvent.unhover(document.body); });

  for (const [name, { ui, at, on }] of Object.entries(CHOSEN)) {
    test(`${name}: once more under the pointer, twice more held`, async () => {
      await render(<div style={{ padding: 40, maxWidth: 700 }}>{ui}</div>);
      const n = q(at), target = q(on ?? at);   // the icon carries BottomNav's tint, and its link takes the pointer
      await userEvent.unhover(document.body);
      await settled();
      expect(fillOf(n), 'at rest').toBe(tinted(1));
      await userEvent.hover(target);
      await expect.poll(() => fillOf(n), { message: 'hovered' }).toBe(tinted(2));
      await press(target, () => expect.poll(() => fillOf(n), { message: 'held' }).toBe(tinted(3)));
    });
  }
  for (const [name, { ui, field }] of Object.entries(LISTS)) {
    test(`${name}: the chosen option is tinted and ticked in the open list`, async () => {
      await render(<div style={{ padding: 40, maxWidth: 400 }}>{ui}</div>);
      q(field).focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect.poll(() => document.querySelectorAll('[role=option][aria-selected=true]').length).toBe(1);
      const o = q('[role=option][aria-selected=true]');
      await expect.poll(() => getComputedStyle(o).backgroundColor).toBe(color('var(--accent-subtle)'));
      expect(o.querySelector('svg')).not.toBe(null);
      await userEvent.hover(o);
      await expect.poll(() => fillOf(o)).toBe(tinted(2));
    });
  }
});

test('every placeholder is fg-tertiary, in an input or a button that opens a list', async () => {
  await render(<>
    <Input aria-label="Name" placeholder="Name" />
    <DateField aria-label="Born" />
    <Select aria-label="Size" placeholder="Choose a size" options={['S', 'M']} />
    <CascadeSelect aria-label="Region" placeholder="Choose a region" options={[{ value: 'a', label: 'A' }]} />
    <PeriodPicker aria-label="Month" />
    <InlineEdit label="Title" placeholder="Add a title" />
    <CommandPalette defaultOpen commands={[{ id: 'a', label: 'Open' }]} />
  </>);
  const text = (s: string) => getComputedStyle(q(s)).color;
  const seen = {
    Input: placeholderColor(q('.srp-input input, input.srp-input__field')),
    DateField: placeholderColor(q('.srp-date-field input')),
    Select: text('.srp-select__field'),
    CascadeSelect: text('.srp-cascade-select__value'),
    PeriodPicker: text('.srp-period-picker__value'),
    InlineEdit: text('.srp-inline-edit__text--placeholder'),
    CommandPalette: placeholderColor(q('.srp-command-palette__field')),
  };
  const tertiary = color('var(--fg-tertiary)');
  expect(seen).toEqual(Object.fromEntries(Object.keys(seen).map((k) => [k, tertiary])));
});
