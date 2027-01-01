import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { SerupaProvider } from './provider';
import { Card, CardHeader } from '../components/Card/Card';
import { CommandPalette } from '../components/CommandPalette/CommandPalette';
import { DescriptionItem, DescriptionList } from '../components/DescriptionList/DescriptionList';
import { FilterBar } from '../components/FilterBar/FilterBar';
import { Meter } from '../components/Meter/Meter';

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
