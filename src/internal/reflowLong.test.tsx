import * as React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { SerupaProvider } from './provider';
import { Button } from '../components/Button/Button';
import { CommandPalette } from '../components/CommandPalette/CommandPalette';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { FilterBar } from '../components/FilterBar/FilterBar';
import { Menubar, MenubarMenu } from '../components/Menubar/Menubar';
import { MenuItem } from '../components/Menu/Menu';
import { Meter } from '../components/Meter/Meter';
import { AcceptInvite } from '../patterns/AcceptInvite/AcceptInvite';
import { Kbd } from '../components/Kbd/Kbd';
import { AccountSecurity } from '../patterns/AccountSecurity/AccountSecurity';
import { Agenda } from '../patterns/Agenda/Agenda';
import { Article } from '../patterns/Article/Article';
import { CourseOverview } from '../patterns/CourseOverview/CourseOverview';

// WCAG 1.4.10 at 320 px: a long unbroken word (a URL, a SKU, a file's name) in each part that shows text the app
// gives, and the page zoomed to 200%, wrap inside the screen rather than make it scroll sideways (Gemini, 31 Dec).
const longWord = 'SuperLongUnbrokenIdentifierWithoutAnySpacesOrBreaks2026';
const wide = () => document.documentElement.scrollWidth;
const at320 = async (zoom = false) => {
  await page.viewport(320, 700);
  document.body.style.margin = '0';
  if (zoom) document.documentElement.style.fontSize = '200%';
};
afterEach(async () => {
  document.documentElement.style.fontSize = '';
  document.body.style.margin = '';
  await page.viewport(900, 700);
});

describe('a long unbroken word, or 200% zoom, at 320 px', () => {
  test('Meter: a value with no spaces wraps', async () => {
    await at320();
    await render(<Meter value={92} showValue label="Storage" formatValue={() => longWord} />);
    expect(wide()).toBeLessThanOrEqual(320);
  });

  test('MenubarMenu: a name with no spaces wraps', async () => {
    await at320();
    await render(<Menubar aria-label="App"><MenubarMenu label={longWord}><MenuItem>Open</MenuItem></MenubarMenu></Menubar>);
    expect(wide()).toBeLessThanOrEqual(320);
  });

  test('FilterBar: a long action stays in the bar', async () => {
    await at320();
    await render(<SerupaProvider locale="en-US"><FilterBar fields={[]} actions={<Button size="sm">{longWord}</Button>} /></SerupaProvider>);
    expect(wide()).toBeLessThanOrEqual(320);
  });

  test('EmptyState: a suggestion you can press, with no spaces, wraps', async () => {
    await at320();
    await render(<EmptyState title="No results" suggestions={[longWord]} onSuggestion={() => {}} />);
    expect(wide()).toBeLessThanOrEqual(320);
  });

  test('EmptyState at 200% zoom keeps room for its words: its side padding stops growing', async () => {
    await at320(true);
    const screen = await render(<EmptyState title="Nothing here yet" description="Add the first one and it shows here." />);
    expect(screen.getByRole('heading').element().getBoundingClientRect().width).toBeGreaterThan(160);
  });

  test('CommandPalette at 200% zoom: a three-key shortcut goes under the name rather than out of the list', async () => {
    await at320(true);
    await render(<SerupaProvider locale="en-US"><CommandPalette defaultOpen commands={[{ id: 'a', label: 'Open settings', shortcut: ['mod', 'shift', 'S'] }]} /></SerupaProvider>);
    const list = document.querySelector<HTMLElement>('[role="listbox"]')!;
    await expect.poll(() => list.isConnected && list.scrollWidth).toBeLessThanOrEqual(list.clientWidth + 1);
    expect(wide()).toBeLessThanOrEqual(320);
  });

  test('AcceptInvite at 200% zoom: the heading goes under the avatar and wraps', async () => {
    await at320(true);
    await render(<SerupaProvider locale="en-US"><AcceptInvite now={new Date('2026-01-01T00:00:00Z')} /></SerupaProvider>);
    expect(wide()).toBeLessThanOrEqual(320);
  });
});

describe('a long unbroken word, or 200% zoom, at 320 px (Gemini 1 Jan)', () => {
  test('Kbd: a key with a long name wraps', async () => {
    await at320();
    await render(<Kbd keys={[longWord]} />);
    expect(wide()).toBeLessThanOrEqual(320);
  });

  test('AccountSecurity: the delete row at 200% zoom', async () => {
    await at320(true);
    await render(<SerupaProvider locale="en-US"><AccountSecurity /></SerupaProvider>);
    expect(wide()).toBeLessThanOrEqual(320);
  });

  test('Agenda: a session title with no spaces wraps', async () => {
    await at320();
    await render(<SerupaProvider locale="en-US"><Agenda sessions={[{ id: 's1', day: '2026-11-12', start: '09:00', end: '10:00', title: longWord, speakers: longWord, room: longWord, track: 'Design' }]} /></SerupaProvider>);
    expect(wide()).toBeLessThanOrEqual(320);
  });

  test('Article: an author name with no spaces wraps', async () => {
    await at320();
    await render(<SerupaProvider locale="en-US"><Article author={{ name: longWord, role: longWord }} /></SerupaProvider>);
    expect(wide()).toBeLessThanOrEqual(320);
  });

  test('CourseOverview: a teacher name with no spaces wraps', async () => {
    await at320();
    await render(<SerupaProvider locale="en-US"><CourseOverview teacher={longWord} /></SerupaProvider>);
    expect(wide()).toBeLessThanOrEqual(320);
  });
});
