import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { Dashboard, type DashboardData } from './Dashboard';

const active = () => document.activeElement as HTMLElement;
const regions = () => [...document.querySelectorAll('main section[aria-labelledby]')]
  .map((s) => document.getElementById(s.getAttribute('aria-labelledby') || '')?.textContent);
const empty: DashboardData = { weeks: [], metrics: [], projects: [], activity: [] };

// Dashboard: each part a named region, the numbers as tabs over a chart with their change in words, one skeleton name
// per part while loading, and a first run that offers the first step.

describe('Patterns/Dashboard', () => {
  test('one main and one h1, the skip link first, and each part a region named by its h2', async () => {
    await render(<Dashboard />);
    expect([document.querySelectorAll('main').length, document.querySelectorAll('h1').length]).toEqual([1, 1]);
    expect(regions()).toEqual(['Overview', 'Recent projects', 'Activity']);
    const levels = [...document.querySelectorAll('main h1, main h2, main h3')].map((h) => Number(h.tagName[1]));
    levels.forEach((l, i) => { if (i > 0) expect(l - (levels[i - 1] ?? 1)).toBeLessThanOrEqual(1); });
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('the numbers are tabs, each said with its change in words, and the arrow keys change the chart', async () => {
    const screen = await render(<SerupaProvider locale="en-US"><Dashboard /></SerupaProvider>);
    const tabs = screen.getByRole('tablist', { name: 'Key numbers' }).getByRole('tab');
    expect(tabs.elements().map((t) => t.textContent)).toEqual(['Tasks done 189 Up 12%', 'Active projects 12 Up 20%', 'Open issues 23 Down 3%', 'Spend $3,240 Up 8%']);
    await expect.element(screen.getByRole('figure', { name: 'Tasks done' })).toBeVisible();
    await tabs.first().click();
    await userEvent.keyboard('{End}');
    const spend = screen.getByRole('figure', { name: 'Spend' });
    await expect.element(spend).toBeVisible();
    await spend.getByRole('button', { name: /table/i }).click();
    const rows = [...spend.element().querySelectorAll('tbody tr')].map((r) => [...r.children].map((c) => c.textContent));
    expect([rows.length, rows[5]]).toEqual([6, ['Nov 9', '$3,240']]);
  });

  test('a change says whether it is good by its color, which the app can turn around', async () => {
    await render(<Dashboard />);
    const color = (i: number) => getComputedStyle(document.querySelectorAll('[role="tab"] .text-xs')[i]!).color;
    expect([color(0) === color(2), color(0) === color(3)]).toEqual([true, false]);
  });

  test('a project\'s Updated day reads in the reader\'s locale, and keeps the ISO day in dateTime', async () => {
    await render(<SerupaProvider locale="en-US"><Dashboard data={{ ...empty, projects: [{ name: 'A', href: '#a', status: 'Active', updated: '2026-11-06' }] }} /></SerupaProvider>);
    const time = document.querySelector('tbody time') as HTMLTimeElement;
    expect([time.textContent, time.dateTime]).toEqual(['Nov 6, 2026', '2026-11-06']);
  });

  test('the recent projects are a table of links, and "All projects" sits by its heading', async () => {
    const screen = await render(<Dashboard />);
    const table = screen.getByRole('table', { name: 'Recent projects' });
    await expect.element(table).toBeInTheDocument();
    expect(table.element().querySelectorAll('tbody tr')).toHaveLength(5);
    await expect.element(screen.getByRole('link', { name: 'Website redesign' }).first()).toHaveAttribute('href', '#website-redesign');
    await expect.element(screen.getByRole('link', { name: 'All projects' })).toBeInTheDocument();
  });

  test('Recent projects shows each status as a badge with a dot, the words still there', async () => {
    const screen = await render(<Dashboard />);
    const cell = screen.getByRole('table', { name: 'Recent projects' }).getByRole('cell', { name: 'Paused' }).element();
    expect([cell.textContent, cell.querySelector('[data-component="badge"]')?.getAttribute('data-tone')]).toEqual(['Paused', 'warning']);
  });

  test('loading: main is busy, and each part has one named skeleton', async () => {
    const screen = await render(<Dashboard loading />);
    expect(document.querySelector('main > div')?.getAttribute('aria-busy')).toBe('true');
    // A skeleton waits a moment before it shows (Loader's delay), so a fast load never flashes.
    const names = () => [...document.querySelectorAll('main [aria-label^="Loading"]')].map((e) => e.getAttribute('aria-label'));
    await expect.poll(names).toEqual(['Loading: Overview', 'Loading: Recent projects', 'Loading: Activity']);
    expect(screen.getByRole('table').elements()).toHaveLength(0);
    expect(regions()).toEqual(['Overview', 'Recent projects', 'Activity']);
  });

  test('each recent project shows who works on it, named; with no people given there is no People column', async () => {
    const screen = await render(<Dashboard />);
    const table = screen.getByRole('table', { name: 'Recent projects' });
    expect(table.getByRole('columnheader').elements().map((e) => e.textContent)).toEqual(['Name', 'Status', 'People', 'Updated']);
    await expect.element(table.getByLabelText('People on Help center')).toBeInTheDocument();
    await screen.rerender(<Dashboard data={{ ...empty, projects: [{ name: 'Solo', href: '#solo', status: 'Active', updated: '2026-11-06' }] }} />);
    expect(table.getByRole('columnheader').elements().map((e) => e.textContent)).toEqual(['Name', 'Status', 'Updated']);
  });

  test('no key numbers: no chart, and the other parts as they were', async () => {
    const data: DashboardData = { ...empty, projects: [{ name: 'Website redesign', href: '#w', status: 'Active', updated: '2026-11-06' }] };
    const screen = await render(<Dashboard data={data} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Recent projects' })).toBeVisible();
    expect([screen.getByRole('figure').elements().length, regions()]).toEqual([0, ['Recent projects', 'Activity']]);
  });

  test('first run: says what a project is and offers the one button that starts one', async () => {
    const onCreateProject = vi.fn();
    const screen = await render(<Dashboard data={empty} onCreateProject={onCreateProject} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'No projects yet' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'New project' }).elements()).toHaveLength(1);
    expect(screen.getByRole('tab').elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'New project' }).click();
    expect(onCreateProject).toHaveBeenCalledTimes(1);
  });

  test('the header\'s New project starts one', async () => {
    const onCreateProject = vi.fn();
    const screen = await render(<Dashboard onCreateProject={onCreateProject} />);
    await screen.getByRole('button', { name: 'New project' }).click();
    expect(onCreateProject).toHaveBeenCalledTimes(1);
  });

  test('activity shows the latest five, with nothing to load', async () => {
    const screen = await render(<Dashboard />);
    expect(document.querySelectorAll('main ol li')).toHaveLength(5);
    expect(screen.getByRole('button', { name: 'Load more' }).elements()).toHaveLength(0);
  });

  test('at 320 px nothing scrolls the page sideways', async () => {
    await render(<div style={{ width: 320 }}><Dashboard /></div>);
    const main = document.querySelector('main') as HTMLElement;
    expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth);
  });

  test('a failed load: "Couldn’t load your dashboard" in its place, said once, and Try again calls onRetry', async () => {
    const onRetry = vi.fn();
    const screen = await render(<Dashboard loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { name: 'Couldn’t load your dashboard' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Overview' }).elements()).toHaveLength(0);
    expect(screen.getByRole('heading', { name: 'No projects yet' }).elements()).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('partly loaded: the rest shows, and the activity alone says it failed, with Try again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<Dashboard activityFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Activity' })).toBeVisible();
    await expect.element(screen.getByRole('heading', { level: 3, name: 'Couldn’t load the activity' })).toBeVisible();
    await expect.element(screen.getByRole('heading', { name: 'Recent projects' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Website redesign' }).elements().length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

// How many lines an element's text takes on screen.
const linesOf = (el: Element) => { const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top))).size; };

describe('Dashboard on a phone', () => {
  test('on a phone, each recent project’s date stays on one line', async () => {
    await page.viewport(360, 720);
    try {
      await render(<Dashboard />);
      for (const t of document.querySelectorAll('td time')) expect(linesOf(t), t.textContent ?? '').toBe(1);
    } finally { await page.viewport(900, 700); }
  });
});

describe('Dashboard: Gemini, 26 December', () => {
  test('AUD-004: the default dashboard fits 320px at 200% zoom, and the activity\'s words go under the avatar rather than into a sliver beside it', async () => {
    await page.viewport(320, 700);
    const root = document.documentElement, was = [document.body.style.margin, root.style.fontSize] as const;
    document.body.style.margin = '0';
    root.style.fontSize = '200%';
    try {
      await render(<SerupaProvider locale="en-US"><Dashboard /></SerupaProvider>);
      await new Promise((r) => requestAnimationFrame(r));
      const feed = page.getByRole('region', { name: 'Activity' }).element();
      // Each event's words take the whole width under the avatar rather than a sliver beside it.
      const texts = [...feed.querySelectorAll<HTMLElement>('li span.flex.min-w-0.flex-col')].map((s) => s.getBoundingClientRect().width >= s.parentElement!.getBoundingClientRect().width - 1);
      expect([root.scrollWidth, texts.length > 0 && texts.every(Boolean)]).toEqual([320, true]);
    } finally { document.body.style.margin = was[0]; root.style.fontSize = was[1]; await page.viewport(900, 700); }
  });
});

describe('Dashboard: a failed load', () => {
  test('a load that failed while loading is still set is not busy', async () => {
    await render(<SerupaProvider locale="en-US"><Dashboard loading loadFailed /></SerupaProvider>);
    expect(document.querySelector('main > div')!.hasAttribute('aria-busy')).toBe(false);
  });
});
