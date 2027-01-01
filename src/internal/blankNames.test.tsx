import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { SerupaProvider } from './provider';
import { Card, CardHeader } from '../components/Card/Card';
import { CommandPalette } from '../components/CommandPalette/CommandPalette';
import { DescriptionItem, DescriptionList } from '../components/DescriptionList/DescriptionList';
import { FilterBar } from '../components/FilterBar/FilterBar';
import { Meter } from '../components/Meter/Meter';
import { Field } from '../components/Field/Field';
import { Quote } from '../components/Quote/Quote';
import { SaveStatus } from '../components/SaveStatus/SaveStatus';
import { Sidebar, SidebarItem, SidebarSection } from '../components/Sidebar/Sidebar';
import { SignaturePad } from '../components/SignaturePad/SignaturePad';
import { Slider } from '../components/Slider/Slider';
import { SortableList } from '../components/SortableList/SortableList';
import { Splitter } from '../components/Splitter/Splitter';
import { Switch } from '../components/Switch/Switch';

// A name of only spaces names nothing: the component's own name, or the one it takes from a title, stands instead,
// as Skeleton, Progress and Loader do. And a name you point at with aria-labelledby is the only one (Gemini, 31 Dec).
const en = (ui: React.ReactNode) => <SerupaProvider locale="en-US">{ui}</SerupaProvider>;

describe('a name of only spaces, and aria-labelledby', () => {
  test('FilterBar: aria-label of spaces keeps "Filters"', async () => {
    await render(en(<FilterBar aria-label="   " fields={[]} />));
    expect(document.querySelector('[role="group"]')!.getAttribute('aria-label')).toBe('Filters');
  });

  test('Card: a linked card with aria-label of spaces, or a title of spaces, still has a named link', async () => {
    await render(<Card href="#a" aria-label="   "><CardHeader title="Quarterly report" /></Card>);
    const a = document.querySelector('a')!;
    expect(a.textContent?.trim() || document.getElementById(a.getAttribute('aria-labelledby') ?? '')?.textContent?.trim()).toBe('Quarterly report');
    await render(<Card href="#b"><CardHeader title="   " /><p>Body</p></Card>);
    expect([...document.querySelectorAll('a')].some((x) => x.textContent === '   ')).toBe(false);
  });

  test('Meter: a label of spaces draws no empty label to point at', async () => {
    await render(<Meter value={3} max={10} label="   " aria-label="Seats" />);
    expect(document.querySelector('[role="meter"]')!.getAttribute('aria-labelledby')).toBeNull();
  });

  test('CommandPalette: with aria-labelledby, no "Command palette" beside it', async () => {
    await render(en(<><h2 id="cp-h">Jump to</h2><CommandPalette defaultOpen aria-labelledby="cp-h" commands={[{ id: 'a', label: 'Open' }]} /></>));
    const dialog = document.querySelector('dialog')!;
    expect(dialog.getAttribute('aria-labelledby')).toBe('cp-h');
    expect(dialog.getAttribute('aria-label')).toBeNull();
  });

  test('DescriptionList: a layout it doesn’t have falls back to inline, as every other choice does', async () => {
    // @ts-expect-error a value from outside TypeScript
    await render(<DescriptionList layout="grid"><DescriptionItem term="Plan">Team</DescriptionItem></DescriptionList>);
    expect(document.querySelector('dl')!.className).toContain('--inline');
    expect(document.querySelector('dl')!.className).not.toContain('--grid');
  });
});

describe('a name or a slot of only spaces (Gemini 1 Jan)', () => {
  test('Sidebar: its own name stands; a section title or a rail item label of spaces names nothing', async () => {
    const screen = await render(en(<Sidebar collapsed aria-label="   "><SidebarSection title="   "><SidebarItem href="#1" label="   " /></SidebarSection></Sidebar>));
    expect(screen.container.querySelector('nav')!.getAttribute('aria-label')?.trim()).toBeTruthy();
    expect(screen.container.querySelector('ul')!.hasAttribute('aria-labelledby')).toBe(false);
    expect(screen.container.querySelector('a')!.hasAttribute('aria-labelledby')).toBe(false);
  });

  test('SignaturePad and Slider in a Field: an aria-label of spaces leaves the Field\'s label', async () => {
    const screen = await render(en(<><Field label="Signature"><SignaturePad aria-label="   " /></Field><Field label="Volume"><Slider aria-label="   " defaultValue={3} /></Field></>));
    const group = screen.container.querySelector('[role="group"]')!, slider = screen.container.querySelector('input[type="range"]')!;
    expect(document.getElementById(group.getAttribute('aria-labelledby') ?? '')?.textContent).toContain('Signature');
    expect(document.getElementById(slider.getAttribute('aria-labelledby') ?? '')?.textContent).toContain('Volume');
  });

  test('SortableList and Splitter: a label of spaces keeps their own', async () => {
    const screen = await render(en(<><SortableList aria-label="Missions" reorderLabel="   " items={[{ id: 'a', name: 'Alpha' }]} getKey={(i) => i.id} getLabel={(i) => i.name} renderItem={(i) => <span>{i.name}</span>} onReorder={() => {}} />
      <Splitter separatorLabel="   " style={{ width: '400px', height: '100px' }}><div>One</div><div>Two</div></Splitter></>));
    expect(screen.container.querySelector('[aria-label="Reorder Alpha"]')).not.toBeNull();
    expect(screen.container.querySelector('[role="separator"]')!.getAttribute('aria-label')).toBe('Resize panes');
  });

  test('Switch, Quote and SaveStatus: slots of spaces are empty', async () => {
    const screen = await render(en(<><Switch description="   ">{'   '}</Switch><Switch aria-label="   " description="Details">Alerts</Switch>
      <Quote author="   " source="   ">Quoted words.</Quote><SaveStatus status="error" errorText="   " /></>));
    const [a, b] = [...screen.container.querySelectorAll('input[role="switch"]')];
    expect([a!.getAttribute('aria-labelledby'), a!.getAttribute('aria-describedby')]).toEqual([null, null]);
    expect(document.getElementById(b!.getAttribute('aria-labelledby') ?? '')?.textContent).toBe('Alerts');
    expect(screen.container.querySelector('figcaption')).toBeNull();
    expect(screen.container.querySelector('[data-component="save-status"]')!.textContent?.trim()).toBeTruthy();
  });
});
