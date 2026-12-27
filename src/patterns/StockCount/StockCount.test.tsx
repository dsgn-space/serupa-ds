import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { StockCount, applyCounts, countProgress, parseCount, type StockItem } from './StockCount';
// The page's digits as Latin ones, so the words read the same in every language the tests run in.
const latin = (t: string | null | undefined) => (t ?? '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x966));

const active = () => document.activeElement as HTMLElement;
const norm = (t: string | null | undefined) => (t ?? '').replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[‎‏؜]/g, '');
const status = () => norm(document.getElementById('sc-progress')!.textContent);
const headers = () => page.getByRole('columnheader').elements().map((e) => e.textContent);
const item = (id: string, expected: number, counted: number | null): StockItem => ({ id, sku: id, name: id, location: '', expected, counted });

// Stock count: counts typed into a grid, how many are counted and differ said as they go in, the row size and the
// columns in one toolbar, and a save that fails keeping every count.
describe('Patterns/StockCount', () => {
  test('counts from text, from grid changes, and the progress', () => {
    expect([parseCount(' 12 '), parseCount(''), parseCount('-1'), parseCount('2.5'), parseCount('x')]).toEqual([12, null, null, null, null]);
    const items = [item('a', 5, null), item('b', 3, 3)];
    const next = applyCounts(items, [{ rowId: 'a', column: 'counted', value: '4' }, { rowId: 'b', column: 'counted', value: '' }, { rowId: 'b', column: 'name', value: 'x' }]);
    expect(next.map((i) => i.counted)).toEqual([4, null]);
    expect(countProgress(items)).toEqual({ counted: 1, differ: 0 });
    expect(countProgress(next)).toEqual({ counted: 1, differ: 1 });
  });

  test('one main and h1, the skip link first, a named grid, and the progress so far', async () => {
    const screen = await render(<StockCount />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Stock count: Main Street shop']);
    await expect.element(screen.getByRole('grid', { name: 'Stock at Main Street shop' })).toBeVisible();
    expect(headers()).toEqual(['Product', 'Location', 'On record', 'Counted', 'Difference']);
    expect(status()).toBe('Counted 3 of 6 products. 1 differs from the record.');
    expect(norm(screen.getByRole('row', { name: /Gayo coffee/ }).element().textContent)).toMatch(/−2$/);
  });

  test('typing a count updates the progress; a save that fails says so and keeps it; saving again works', async () => {
    const onSave = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined);
    const screen = await render(<StockCount onSave={onSave} />);
    await userEvent.click(screen.getByRole('gridcell', { name: 'Palm sugar, 500 g', exact: true }));
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}28{Enter}');
    await expect.poll(status).toBe('Counted 4 of 6 products. 2 differ from the record.');
    await screen.getByRole('button', { name: 'Save counts' }).click();
    await expect.element(screen.getByRole('alert')).toHaveTextContent('Couldn’t save the counts. Try again; every count is still here.');
    expect((onSave.mock.calls[0]![0] as StockItem[]).find((i) => i.id === 'd')?.counted).toBe(28);
    await screen.getByRole('button', { name: 'Save counts' }).click();
    await expect.element(screen.getByRole('status').filter({ hasText: 'Counts saved.' })).toBeVisible();
    expect(status()).toMatch(/^Counted 4 of 6/);
  });

  test('the toolbar sets the row size, and Columns moves columns between hidden and shown', async () => {
    const screen = await render(<StockCount />);
    const grid = () => document.querySelector('[data-component="data-grid"]')!;
    expect(grid().className).not.toMatch(/--lg/);
    await screen.getByRole('button', { name: 'Touch' }).click();
    expect(grid().className).toMatch(/srp-data-grid--lg/);
    await expect.element(screen.getByRole('button', { name: 'Touch' })).toHaveAttribute('aria-pressed', 'true');
    await screen.getByRole('button', { name: 'Columns' }).click();
    const dialog = screen.getByRole('dialog', { name: 'Columns' });
    await expect.element(dialog).toBeVisible();
    await dialog.getByRole('checkbox', { name: 'SKU' }).click();
    await dialog.getByRole('button', { name: 'Add' }).click();
    await dialog.getByRole('checkbox', { name: 'Location' }).click();
    await dialog.getByRole('button', { name: 'Remove' }).click();
    await dialog.getByRole('button', { name: 'Done' }).click();
    await expect.poll(headers).toEqual(['SKU', 'Product', 'On record', 'Counted', 'Difference']);
  });
  test('loading shows placeholder rows and says so; with no products it says there is nothing to count, and no Save', async () => {
    const { rerender } = await render(<StockCount items={[]} loading />);
    expect(status()).toBe('Loading the stock…');
    await expect.poll(() => document.querySelector('[role="grid"]')?.getAttribute('aria-busy')).toBe('true');
    await rerender(<StockCount items={[]} />);
    await expect.poll(status).toBe('No products to count yet.');
    expect(document.body.textContent).toContain('Nothing to count here');
    expect(page.getByRole('button', { name: 'Save counts' }).elements()).toHaveLength(0);
  });
  test('a load that fails says so, and Try again asks for the stock again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<StockCount loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { name: 'Couldn’t load the stock' })).toBeVisible();
    expect(screen.getByRole('grid').elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledOnce();
  });

  test('the Menubar: File, Download as CSV gives the counts; Edit, Clear all counts asks first, with Keep them focused', async () => {
    const onDownload = vi.fn();
    const screen = await render(<StockCount onDownload={onDownload} />);
    await expect.element(screen.getByRole('menubar', { name: 'Stock count' })).toBeVisible();
    await screen.getByRole('menuitem', { name: 'File' }).click();
    await screen.getByRole('menuitem', { name: 'Download as CSV' }).click();
    expect((onDownload.mock.calls[0]![0] as StockItem[]).filter((i) => i.counted != null)).toHaveLength(3);
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    await screen.getByRole('menuitem', { name: 'File' }).click();
    await screen.getByRole('menuitem', { name: 'Print' }).click();
    expect(print).toHaveBeenCalledOnce();
    print.mockRestore();
    await screen.getByRole('menuitem', { name: 'View' }).click();
    await screen.getByRole('menuitem', { name: 'Columns…' }).click();
    await expect.element(screen.getByRole('dialog', { name: 'Columns' })).toBeVisible();
    await screen.getByRole('button', { name: 'Done' }).click();
    await screen.getByRole('menuitem', { name: 'Edit' }).click();
    await screen.getByRole('menuitem', { name: 'Clear all counts…' }).click();
    await expect.poll(() => active().textContent).toBe('Keep them');
    await userEvent.keyboard('{Enter}');
    await expect.poll(status).toMatch(/^Counted 3 of 6/);
    await screen.getByRole('menuitem', { name: 'Edit' }).click();
    await screen.getByRole('menuitem', { name: 'Clear all counts…' }).click();
    await expect.poll(() => active().textContent).toBe('Keep them');
    await screen.getByRole('button', { name: 'Clear counts' }).click();
    await expect.poll(status).toBe('Counted 0 of 6 products. 0 differ from the record.');
  });

  test('the products the app passes once loading ends are the ones counted', async () => {
    const screen = await render(<StockCount loading items={[]} />);
    await screen.rerender(<StockCount items={[{ id: 'a', sku: 'KP-001', name: 'Toraja coffee, 250 g', location: 'Aisle 1', expected: 42, counted: null }]} />);
    await expect.poll(() => document.body.textContent).toContain('Toraja coffee, 250 g');
  });
});

describe('StockCount: a second press before the first send settles sends nothing', () => {
  const twice = (l: { element: () => Element }) => { const b = l.element() as HTMLElement; b.click(); b.click(); };
  test('pressing Save counts twice saves once', async () => {
    const onSave = vi.fn((..._a: unknown[]) => new Promise<never>(() => {}));
    const screen = await render(<StockCount onSave={onSave} />);
    twice(screen.getByRole('button', { name: 'Save counts' }));
    await expect.poll(() => onSave.mock.calls.length).toBe(1);
    await new Promise((r) => setTimeout(r, 50));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  test('clearing a single count asks about one count', async () => {
    const screen = await render(<StockCount items={[item('a', 3, 2), item('b', 1, null)]} />);
    await screen.getByRole('menuitem', { name: 'Edit' }).click();
    await screen.getByRole('menuitem', { name: 'Clear all counts…' }).click();
    await expect.poll(() => latin(screen.getByRole('alertdialog').element().textContent)).toContain('The 1 count typed so far goes, and every product');
    await screen.unmount();
  });
});
