import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { ListSearch, readView, writeView } from './ListSearch';
const latin = (t: string | null | undefined) => (t ?? '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));
// A name with its digits in Latin or Arabic-Indic, for a role query that runs in every locale.
const digits = (s: string) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\d/g, (d) => `[${d}${String.fromCharCode(0x660 + Number(d))}]`)}$`);

const active = () => document.activeElement as HTMLElement;
const status = () => latin(document.querySelector('main [role="status"]')?.textContent);
// The name is the cell's first text; the owner line under it shows only on a phone.
const names = () => [...document.querySelectorAll('tbody tr')].map((r) => r.querySelectorAll('td')[1]?.firstChild?.textContent);
// The toast that says text, and its buttons: Undo is named by its words, the close button is "Dismiss".
const toastOf = (text: string) => [...document.querySelectorAll('li')].filter((e) => latin(e.textContent).includes(latin(text)) && e.querySelector('button[aria-label="Dismiss"]')).at(-1) as HTMLElement | undefined;
const undoIn = (text: string) => [...toastOf(text)!.querySelectorAll('button')].find((b) => b.textContent === 'Undo') as HTMLElement;

// List with search and filters (PT2): the count said as it changes, sort and selection that say what they are, a
// way out of no results, and the view kept in the address.
describe('Patterns/List with search and filters', () => {
  test('the view round-trips through the address, and anything odd falls back to the default', () => {
    const v = readView('?q=app&status=Active&owner=Ana&sort=updated&dir=descending&page=2');
    expect(v).toEqual({ q: 'app', status: 'Active', owner: 'Ana', sort: 'updated', dir: 'descending', page: 2 });
    expect(writeView(v)).toBe('?q=app&status=Active&owner=Ana&sort=updated&dir=descending&page=2');
    expect(readView('?sort=size&dir=up&page=-3')).toEqual({ q: '', status: '', owner: '', sort: 'name', dir: 'ascending', page: 1 });
    expect(writeView(readView(''))).toBe('');
  });

  test('one main and one h1, the skip link first, a search landmark, and ten rows of 24 with pages', async () => {
    const screen = await render(<ListSearch />);
    expect([document.querySelectorAll('main').length, document.querySelectorAll('h1').length]).toEqual([1, 1]);
    // The page's title is set off from what's under it by the page header's line, as on the other app pages.
    const ruled = (e: Element | null): boolean => !!e && e.tagName !== 'MAIN' && (getComputedStyle(e).borderBottomWidth !== '0px' || ruled(e.parentElement));
    expect(ruled(document.querySelector('h1'))).toBe(true);
    // A list of rows is read, not a layout of Cards, so the page is the plain surface and the header's line sets it off (Build a page).
    const bg = (e: Element | null) => getComputedStyle(e!).backgroundColor;
    expect(bg(document.querySelector('header'))).not.toBe('rgba(0, 0, 0, 0)');
    expect(bg(document.querySelector('header'))).toBe(bg(document.querySelector('header')!.parentElement));
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    await expect.element(screen.getByRole('search', { name: 'Search and filter projects' })).toBeVisible();
    expect(status()).toBe('24 projects');
    expect(names()).toHaveLength(10);
    await expect.element(screen.getByRole('navigation', { name: 'Projects pages' })).toBeVisible();
  });

  test('loading: the count says so, the table keeps its header and is busy, and there are no pages until the rows arrive', async () => {
    const screen = await render(<ListSearch loading />);
    expect(status()).toBe('Loading projects');
    const table = document.querySelector('table')!;
    expect([table.getAttribute('aria-busy'), table.querySelectorAll('thead th').length, table.querySelectorAll('tbody tr').length]).toEqual(['true', 5, 5]);
    expect(document.querySelectorAll('tbody input[type="checkbox"]')).toHaveLength(0);
    expect(document.querySelector('nav[aria-label="Projects pages"]')).toBeNull();
    await screen.rerender(<ListSearch />);
    await expect.poll(status).toBe('24 projects');
    expect([document.querySelector('table')!.hasAttribute('aria-busy'), names().length]).toEqual([false, 10]);
  });

  test('searching and filtering say the new count, go back to page 1 and write the address', async () => {
    const onSearchChange = vi.fn();
    const screen = await render(<ListSearch search="?page=2" onSearchChange={onSearchChange} />);
    await userEvent.fill(screen.getByRole('searchbox'), 'app');
    await vi.waitFor(() => expect(status()).toBe('1 of 24 projects'));
    expect(onSearchChange).toHaveBeenLastCalledWith('?q=app');
    await userEvent.fill(screen.getByRole('searchbox'), '');
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'Paused');
    await userEvent.selectOptions(screen.getByLabelText('Owner'), 'Ana');
    expect(onSearchChange).toHaveBeenLastCalledWith('?status=Paused&owner=Ana');
    expect(names().length).toBeGreaterThan(0);
  });

  test('sorting is on the headers: aria-sort says the order, a second press turns it round', async () => {
    const onSearchChange = vi.fn();
    const screen = await render(<ListSearch onSearchChange={onSearchChange} />);
    const updated = () => screen.getByRole('columnheader', { name: /Updated/ });
    await expect.element(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'ascending');
    await screen.getByRole('button', { name: /Updated/ }).click();
    await expect.element(updated()).toHaveAttribute('aria-sort', 'ascending');
    await screen.getByRole('button', { name: /Updated/ }).click();
    await expect.element(updated()).toHaveAttribute('aria-sort', 'descending');
    expect(onSearchChange).toHaveBeenLastCalledWith('?sort=updated&dir=descending');
    expect(names()[0]).toBe('Website redesign');
    await screen.getByRole('button', { name: /Name/ }).click();
    expect(onSearchChange).toHaveBeenLastCalledWith('');
  });

  test('a page is kept in the address, and selection works by row and by page', async () => {
    const onSearchChange = vi.fn();
    const screen = await render(<SerupaProvider locale="en"><ListSearch onSearchChange={onSearchChange} /></SerupaProvider>);
    await screen.getByRole('button', { name: /^Page (3|٣)$/ }).click();
    expect(onSearchChange).toHaveBeenLastCalledWith('?page=3');
    expect(names()).toHaveLength(4);
    await screen.getByRole('checkbox', { name: 'Select all projects on this page' }).click();
    await expect.element(screen.getByRole('group', { name: /^(4|٤) selected$/ })).toBeVisible();
    await screen.getByRole('checkbox', { name: `Select ${names()[0]}` }).click();
    await expect.element(screen.getByRole('group', { name: /^(3|٣) selected$/ })).toBeVisible();
    await screen.getByRole('checkbox', { name: 'Select all projects on this page' }).click();
    await expect.element(screen.getByRole('group', { name: /^(4|٤) selected$/ })).toBeVisible();
    await screen.getByRole('checkbox', { name: 'Select all projects on this page' }).click();
    expect(document.querySelectorAll('tbody input:checked')).toHaveLength(0);
    await screen.getByRole('checkbox', { name: `Select ${names()[1]}` }).click();
    await screen.getByRole('button', { name: 'Archive' }).click();
    expect(document.querySelectorAll('tbody input:checked')).toHaveLength(0);
    await screen.getByRole('checkbox', { name: `Select ${names()[1]}` }).click();
    await screen.getByRole('button', { name: 'Clear selection' }).click();
    expect(document.querySelectorAll('tbody input:checked')).toHaveLength(0);
  });

  test('a search or filter lets go of the selected rows it hides, so the count and the bulk actions only reach rows in view', async () => {
    const screen = await render(<SerupaProvider locale="en"><ListSearch /></SerupaProvider>);
    const [a, b] = names();
    await screen.getByRole('checkbox', { name: `Select ${a}` }).click();
    await screen.getByRole('checkbox', { name: `Select ${b}` }).click();
    await expect.element(screen.getByRole('group', { name: digits('2 selected') })).toBeVisible();
    await userEvent.fill(screen.getByRole('searchbox'), a!);
    await expect.element(screen.getByRole('group', { name: digits('1 selected') })).toBeVisible();
    await userEvent.fill(screen.getByRole('searchbox'), '');
    await vi.waitFor(() => expect(status()).toBe('24 projects'));
    await expect.element(screen.getByRole('group', { name: digits('1 selected') })).toBeVisible();
    expect(screen.getByRole('checkbox', { name: `Select ${b}` }).element()).not.toBeChecked();
  });

  test('"Select all 24" reaches every matching row on every page, and Export gets them all', async () => {
    const onExport = vi.fn();
    const screen = await render(<SerupaProvider locale="en"><ListSearch onExport={onExport} /></SerupaProvider>);
    await screen.getByRole('checkbox', { name: 'Select all projects on this page' }).click();
    await expect.element(screen.getByRole('group', { name: /^(10|١٠) selected$/ })).toBeVisible();
    await screen.getByRole('button', { name: /^Select all (24|٢٤)$/ }).click();
    await expect.element(screen.getByRole('group', { name: /^All (24|٢٤) selected$/ })).toBeVisible();
    expect(document.activeElement?.textContent).toBe('Export');
    await screen.getByRole('button', { name: /^Page (3|٣)$/ }).click();
    expect(document.querySelectorAll('tbody input:checked')).toHaveLength(4);
    await screen.getByRole('button', { name: 'Export' }).click();
    expect(onExport.mock.calls[0]![0]).toHaveLength(24);
  });

  test('Archive takes the rows away with Undo and archives them for good only once its toast closes; Export says what it did', async () => {
    const onArchive = vi.fn(), onExport = vi.fn();
    const screen = await render(<SerupaProvider locale="en"><ListSearch onArchive={onArchive} onExport={onExport} /></SerupaProvider>);
    const [a, b] = names();
    await screen.getByRole('checkbox', { name: `Select ${a}` }).click();
    await screen.getByRole('button', { name: 'Export' }).click();
    expect(onExport).toHaveBeenCalledWith([a]);
    await vi.waitFor(() => expect(toastOf('Exported 1 project')).toBeTruthy());
    await screen.getByRole('checkbox', { name: `Select ${b}` }).click();
    await screen.getByRole('button', { name: 'Archive' }).click();
    await vi.waitFor(() => expect(toastOf('Archived 2 projects')).toBeTruthy());
    expect([status(), names().includes(a), names().includes(b), document.querySelectorAll('tbody input:checked').length]).toEqual(['22 projects', false, false, 0]);
    undoIn('Archived 2 projects').click();
    await vi.waitFor(() => expect(status()).toBe('24 projects'));
    expect([names().includes(a), onArchive.mock.calls.length]).toEqual([true, 0]);
    await screen.getByRole('checkbox', { name: `Select ${a}` }).click();
    await screen.getByRole('button', { name: 'Archive' }).click();
    await vi.waitFor(() => expect(toastOf('Archived 1 project')).toBeTruthy());
    (toastOf('Archived 1 project')!.querySelector('button[aria-label="Dismiss"]') as HTMLElement).click();
    await vi.waitFor(() => expect(onArchive).toHaveBeenCalledWith([a]));
    expect(status()).toBe('23 projects');
  });

  test('the Updated column reads as a day in the reader\'s locale, and keeps the ISO day in dateTime', async () => {
    await render(<SerupaProvider locale="en-US"><ListSearch projects={[{ name: 'X', status: 'Active', owner: 'Ana', updated: '2026-11-06' }]} /></SerupaProvider>);
    const time = document.querySelector('tbody time') as HTMLTimeElement;
    expect([time.textContent, time.dateTime]).toEqual(['Nov 6, 2026', '2026-11-06']);
  });

  test('no results says so in words and "Clear filters" brings every row back with focus on the search', async () => {
    const screen = await render(<ListSearch search="?q=rocket" />);
    await expect.element(screen.getByRole('heading', { name: 'No projects match “rocket”', level: 2 })).toBeVisible();
    expect(document.querySelector('table')).toBeNull();
    const buttons = screen.getByRole('button', { name: 'Clear filters' });
    await buttons.last().click();
    expect(status()).toBe('24 projects');
    expect(active().getAttribute('type')).toBe('search');
  });

  test('two on one page: "Clear filters" focuses the search on its own page', async () => {
    const screen = await render(<><ListSearch search="" /><ListSearch search="?q=rocket" /></>);
    await expect.element(screen.getByRole('heading', { name: 'No projects match “rocket”', level: 2 })).toBeVisible();
    await screen.getByRole('button', { name: 'Clear filters' }).last().click();
    await expect.poll(() => active().getAttribute('type')).toBe('search');
    expect(document.querySelectorAll('main')[1]!.contains(active())).toBe(true);
  });

  test('filters that match nothing, with no search, say "these filters"', async () => {
    const screen = await render(<ListSearch search="?status=Done&owner=Ana" projects={[{ name: 'X', status: 'Active', owner: 'Ana', updated: '2026-01-01' }]} />);
    await expect.element(screen.getByRole('heading', { name: 'No projects match these filters' })).toBeVisible();
    expect(document.querySelector('nav[aria-label="Projects pages"]')).toBeNull();
  });

  test('with no projects at all, it says there are none yet and offers New project, not "Clear filters"', async () => {
    const screen = await render(<ListSearch projects={[]} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'No projects yet' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'New project' }).elements().map((a) => a.getAttribute('href'))).toEqual(['#new-project', '#new-project']);
    expect(document.querySelector('main')!.textContent).not.toMatch(/match|Clear filters/);
  });

  test('a failed load: "Couldn’t load projects" in its place, said once, and Try again calls onRetry', async () => {
    const onRetry = vi.fn();
    const screen = await render(<ListSearch loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { name: 'Couldn’t load projects' })).toBeVisible();
    expect(document.querySelector('table')).toBeNull();
    expect(document.querySelector('nav[aria-label="Projects pages"]')).toBeNull();
    expect(status()).toBe('');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('counts follow the locale’s digits', async () => {
    const bodyText = () => document.body.textContent ?? '';
    await render(<SerupaProvider locale="ar-EG"><ListSearch /></SerupaProvider>);
    expect(bodyText()).toContain('٢٤ projects');
  });
});

// How many lines an element's text takes on screen.
const linesOf = (el: Element) => { const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top))).size; };

describe('ListSearch on a phone', () => {
  test('on a phone, each project’s date stays on one line', async () => {
    await page.viewport(360, 720);
    try {
      await render(<ListSearch />);
      for (const t of document.querySelectorAll('td time')) expect(linesOf(t), t.textContent ?? '').toBe(1);
    } finally { await page.viewport(900, 700); }
  });
});

test('HUNT3: archiving every row a search found, from the keyboard, leaves focus on the page’s controls, not on <body>', async () => {
  const screen = await render(<SerupaProvider locale="en"><ListSearch /></SerupaProvider>);
  const first = names()[0]!;
  await screen.getByRole('searchbox', { name: 'Search' }).fill(first);
  await expect.poll(() => names()).toEqual([first]);
  await screen.getByRole('checkbox', { name: `Select ${first}` }).click();
  (screen.getByRole('button', { name: 'Archive' }).element() as HTMLElement).focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(screen.getByRole('heading', { level: 2, name: `No projects match “${first}”` })).toBeVisible();
  expect(active()).not.toBe(document.body);
});

test('on a page with its own digits, one project is counted in them too', async () => {
  await render(<SerupaProvider locale="ar-EG"><ListSearch projects={[{ name: 'X', status: 'Active', owner: 'Ana', updated: '2026-11-06' }]} /></SerupaProvider>);
  await expect.poll(() => document.querySelector('main [role="status"]')?.textContent).toBe('١ project');
});

test('checking a row doesn\'t sort the list again', async () => {
  const statuses = ['Active', 'Paused', 'Done'] as const;
  const projects = Array.from({ length: 200 }, (_, i) => ({ name: `Project ${String(i).padStart(5, '0')}`, status: statuses[i % 3]!, owner: 'Ana', updated: '2026-10-01' }));
  const { container } = await render(<SerupaProvider locale="en-US"><ListSearch projects={projects} pageSize={20} /></SerupaProvider>);
  const sorts = vi.spyOn(Array.prototype, 'sort');
  try {
    container.querySelector<HTMLInputElement>('tbody input[type="checkbox"]')!.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(sorts.mock.calls.filter((c) => c[0] && String(c[0]).includes('view.dir')).length).toBe(0);
  } finally { sorts.mockRestore(); }
});
