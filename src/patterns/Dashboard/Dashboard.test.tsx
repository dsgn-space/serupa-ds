import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { Dashboard, type DashboardData } from './Dashboard';

const active = () => document.activeElement as HTMLElement;
const regions = () => [...document.querySelectorAll('main section[aria-labelledby]')]
  .map((s) => document.getElementById(s.getAttribute('aria-labelledby') || '')?.textContent);
const empty: DashboardData = { stats: [], storage: { used: 0, limit: 10 }, goal: { label: 'Launch checklist', done: 0, total: 5 }, projects: [], activity: [] };

// Dashboard: each part a named region, numbers and levels said in words, one skeleton name per part while loading,
// a first run that offers the first step, and activity that loads more without losing focus.
const latin = (s: string) => s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));

describe('Patterns/Dashboard', () => {
  test('one main and one h1, the skip link first, and each part a region named by its h2', async () => {
    await render(<Dashboard />);
    expect([document.querySelectorAll('main').length, document.querySelectorAll('h1').length]).toEqual([1, 1]);
    // The page's title is set off from what's under it by the page header's line, as on the other app pages.
    const ruled = (e: Element | null): boolean => !!e && e.tagName !== 'MAIN' && (getComputedStyle(e).borderBottomWidth !== '0px' || ruled(e.parentElement));
    expect(ruled(document.querySelector('h1'))).toBe(true);
    expect(regions()).toEqual(['This month', 'Tasks each week', 'Recent projects', 'Usage', 'Activity']);
    const levels = [...document.querySelectorAll('main h1, main h2, main h3')].map((h) => Number(h.tagName[1]));
    levels.forEach((l, i) => { if (i > 0) expect(l - (levels[i - 1] ?? 1)).toBeLessThanOrEqual(1); });
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('the changes, the storage level and the goal are said in words', async () => {
    const screen = await render(<Dashboard />);
    const stats = document.querySelector('main section ul') as HTMLElement;
    expect(stats.textContent).toMatch(/Up 12%/);
    expect(stats.textContent).toMatch(/Down 3%/);
    await expect.element(screen.getByRole('meter', { name: 'Storage' })).toHaveAttribute('aria-valuetext', expect.stringMatching(/of .*GB, almost full$/));
    await expect.poll(() => latin(screen.getByRole('progressbar', { name: 'Launch checklist' }).element().getAttribute('aria-valuetext') ?? '')).toBe('3 of 5 done');
    // Under the amber zone, the meter says only the amounts.
    await render(<Dashboard data={{ ...empty, projects: [{ name: 'A', href: '#a', status: 'Active', updated: '2026-11-06' }], storage: { used: 2, limit: 10 } }} />);
    const meters = screen.getByRole('meter', { name: 'Storage' }).elements();
    expect(meters.at(-1)?.getAttribute('aria-valuetext')).toMatch(/GB$/);
  });

  test('the storage amounts read in the provider\'s locale, not the browser\'s', async () => {
    const screen = await render(<SerupaProvider locale="de-DE"><Dashboard /></SerupaProvider>);
    await expect.element(screen.getByRole('meter', { name: 'Storage' })).toHaveAttribute('aria-valuetext', '8,6 GB of 10 GB, almost full');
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

  test('Activity\'s heading looks like the other parts\' and stays where it is when the events arrive', async () => {
    const screen = await render(<Dashboard loading />);
    const at = () => { const h = screen.getByRole('heading', { name: 'Activity' }).element(); return [getComputedStyle(h).fontSize, Math.round(h.getBoundingClientRect().left)]; };
    const usage = getComputedStyle(screen.getByRole('heading', { name: 'Usage' }).element()).fontSize;
    const before = at();
    await screen.rerender(<Dashboard />);
    expect([before, at()]).toEqual([[usage, before[1]], [usage, before[1]]]);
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
    await expect.poll(names).toEqual(['Loading: This month', 'Loading: Recent projects', 'Loading: Usage', 'Loading: Activity']);
    expect(screen.getByRole('table').elements()).toHaveLength(0);
    expect(regions()).toEqual(['This month', 'Tasks each week', 'Recent projects', 'Usage', 'Activity']);
  });

  test('the week chart: bars of tasks done and opened, named, with the numbers as a table one press away', async () => {
    const screen = await render(<Dashboard />);
    const chart = screen.getByRole('figure', { name: 'Tasks each week' });
    await expect.element(chart).toBeVisible();
    await chart.getByRole('button', { name: /table/i }).click();
    const rows = [...chart.element().querySelectorAll('tbody tr')].map((r) => [...r.children].map((c) => latin(c.textContent ?? '')));
    // The counts follow the locale's digits; read them back as Latin to compare.
    expect([rows.length, rows[5]]).toEqual([6, ['Nov 9', '40', '38']]);
  });

  test('each recent project shows who works on it, named; with no people given there is no People column', async () => {
    const screen = await render(<Dashboard />);
    const table = screen.getByRole('table', { name: 'Recent projects' });
    expect(table.getByRole('columnheader').elements().map((e) => e.textContent)).toEqual(['Name', 'Status', 'People', 'Updated']);
    await expect.element(table.getByLabelText('People on Help center')).toBeInTheDocument();
    await screen.rerender(<Dashboard data={{ stats: [], storage: { used: 1, limit: 10 }, goal: { label: 'Goal', done: 1, total: 2 }, activity: [], projects: [{ name: 'Solo', href: '#solo', status: 'Active', updated: '2026-11-06' }] }} />);
    expect(table.getByRole('columnheader').elements().map((e) => e.textContent)).toEqual(['Name', 'Status', 'Updated']);
  });

  test('no weekly numbers: no chart, and the other parts as they were', async () => {
    const data: DashboardData = { ...empty, projects: [{ name: 'Website redesign', href: '#w', status: 'Active', updated: '2026-11-06' }] };
    const screen = await render(<Dashboard data={data} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Recent projects' })).toBeVisible();
    expect([screen.getByRole('figure').elements().length, regions()]).toEqual([0, ['This month', 'Recent projects', 'Usage', 'Activity']]);
  });

  test('first run: says what a project is and offers the one button that starts one', async () => {
    const onCreateProject = vi.fn();
    const screen = await render(<Dashboard data={empty} onCreateProject={onCreateProject} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'No projects yet' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'New project' }).elements()).toHaveLength(1);
    expect(screen.getByRole('meter').elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'New project' }).click();
    expect(onCreateProject).toHaveBeenCalledTimes(1);
  });

  test('the header\'s New project starts one', async () => {
    const onCreateProject = vi.fn();
    const screen = await render(<Dashboard onCreateProject={onCreateProject} />);
    await screen.getByRole('button', { name: 'New project' }).click();
    expect(onCreateProject).toHaveBeenCalledTimes(1);
  });

  test('activity: Load more adds the next events and keeps focus, then ends; an app can load its own', async () => {
    const screen = await render(<Dashboard />);
    const items = () => document.querySelectorAll('main ol li').length;
    expect(items()).toBe(4);
    await screen.getByRole('button', { name: 'Load more' }).click();
    await expect.poll(items).toBe(8);
    await screen.getByRole('button', { name: 'Load more' }).click();
    await expect.poll(items).toBe(10);
    await expect.poll(() => active().textContent || '').toContain('reached the end');

    const onLoadMoreActivity = vi.fn(() => Promise.resolve());
    const own = await render(<Dashboard onLoadMoreActivity={onLoadMoreActivity} hasMoreActivity />);
    await own.getByRole('button', { name: 'Load more' }).last().click();
    expect(onLoadMoreActivity).toHaveBeenCalledTimes(1);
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
    expect(screen.getByRole('heading', { name: 'This month' }).elements()).toHaveLength(0);
    expect(screen.getByRole('heading', { name: 'No projects yet' }).elements()).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('partly loaded: the rest shows, and the activity card alone says it failed, with Try again', async () => {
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

  test('on a phone, Create opens what to start, each in words, and a pick runs it; from md up it hides', async () => {
    const onInvite = vi.fn(), onCreateProject = vi.fn(), onUpload = vi.fn();
    await page.viewport(360, 720);
    try {
      await render(<Dashboard onInvite={onInvite} onCreateProject={onCreateProject} onUpload={onUpload} />);
      const create = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Create')!;
      expect(create.checkVisibility()).toBe(true);
      await userEvent.click(create);
      await expect.poll(() => [...document.querySelectorAll('[role="menuitem"]')].map((i) => i.textContent)).toEqual(['New project', 'Invite someone', 'Upload a file']);
      await page.getByRole('menuitem', { name: 'Invite someone' }).click();
      expect(onInvite).toHaveBeenCalledOnce();
      for (const [name, fn] of [['New project', onCreateProject], ['Upload a file', onUpload]] as const) {
        await userEvent.click(create);
        await page.getByRole('menuitem', { name }).click();
        expect(fn).toHaveBeenCalledOnce();
      }
      await page.viewport(900, 700);
      await expect.poll(() => create.checkVisibility()).toBe(false);
    } finally { await page.viewport(900, 700); }
  });
  test('the goal counts in the page\'s digits', async () => {
    const screen = await render(<SerupaProvider locale="ar-EG"><Dashboard /></SerupaProvider>);
    await expect.poll(() => document.querySelector('main')!.textContent).toContain('٣ of ٥ done');
    await screen.unmount();
  });
});

describe('Dashboard: Gemini, 26 December', () => {
  test('AUD-004: the default dashboard fits 320px at 200% zoom, and the activity\'s words go under the avatar rather than into a sliver beside it', async () => {
    await page.viewport(320, 700);
    const root = document.documentElement, was = [document.body.style.margin, root.style.fontSize] as const;
    document.body.style.margin = '0';
    root.style.fontSize = '200%';
    try {
      await render(<SerupaProvider locale="en-US"><Dashboard name="Ana" /></SerupaProvider>);
      await new Promise((r) => requestAnimationFrame(r));
      const feed = page.getByRole('region', { name: 'Activity' }).element();
      // Each event's words take the whole width under the avatar rather than a sliver beside it.
      const texts = [...feed.querySelectorAll<HTMLElement>('li span.flex.min-w-0.flex-col')].map((s) => s.getBoundingClientRect().width >= s.parentElement!.getBoundingClientRect().width - 1);
      expect([root.scrollWidth, texts.length > 0 && texts.every(Boolean)]).toEqual([320, true]);
    } finally { document.body.style.margin = was[0]; root.style.fontSize = was[1]; await page.viewport(900, 700); }
  });
});

describe('Dashboard: a goal or a plan of 0 (Gemini 1 Jan)', () => {
  const some: DashboardData = { ...empty, stats: [{ label: 'Active', value: '1' }], projects: [{ name: 'Alpha', href: '#alpha', status: 'Active', updated: '2026-11-06' }] };
  test('a goal of 0 says 0 of 0, not of 100; storage of 0 of 0 is not almost full', async () => {
    const screen = await render(<SerupaProvider locale="en-US"><Dashboard data={{ ...some, storage: { used: 0, limit: 0 }, goal: { label: 'Launch checklist', done: 0, total: 0 } }} /></SerupaProvider>);
    await expect.element(screen.getByRole('progressbar', { name: 'Launch checklist' })).toHaveAttribute('aria-valuetext', '0 of 0 done');
    await expect.element(screen.getByRole('meter', { name: 'Storage' })).toHaveAttribute('aria-valuetext', '0 GB of 0 GB');
  });

  test('a real goal and a nearly full plan still say so', async () => {
    const screen = await render(<SerupaProvider locale="en-US"><Dashboard data={{ ...some, storage: { used: 9, limit: 10 }, goal: { label: 'Launch checklist', done: 2, total: 5 } }} /></SerupaProvider>);
    await expect.element(screen.getByRole('progressbar', { name: 'Launch checklist' })).toHaveAttribute('aria-valuetext', '2 of 5 done');
    await expect.element(screen.getByRole('meter', { name: 'Storage' })).toHaveAttribute('aria-valuetext', expect.stringMatching(/almost full$/));
  });
  test('a load that failed while loading is still set is not busy', async () => {
    await render(<SerupaProvider locale="en-US"><Dashboard loading loadFailed /></SerupaProvider>);
    expect(document.querySelector('main > div')!.hasAttribute('aria-busy')).toBe(false);
  });
});
