import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Button } from '../../components/Button/Button';
import { PageLayout } from './PageLayout';

// Page layout: a skip link, the product's bar, and the page's parts evenly apart in main.
describe('Blocks/Page layout', () => {
  test('the skip link leads to main, past a banner that names the product and holds the action', async () => {
    const screen = await render(<PageLayout product="Acme Docs" actions={<Button>Share</Button>}><h1>Plan</h1></PageLayout>);
    const skip = document.querySelector('a')!;
    expect(document.querySelector(skip.getAttribute('href')!)).toBe(screen.getByRole('main').element());
    expect(screen.getByRole('banner').element().textContent).toContain('Acme Docs');
    await expect.element(screen.getByRole('banner').getByRole('button', { name: 'Share' })).toBeVisible();
  });

  test('the same space above the first part as between the parts', async () => {
    await page.viewport(1280, 800);
    await render(<PageLayout><div id="a" style={{ height: 40 }} /><div id="b" style={{ height: 40 }} /></PageLayout>);
    const box = (q: string) => document.querySelector(q)!.getBoundingClientRect();
    expect(box('#a').top - box('header').bottom).toBe(32);
    expect(box('#b').top - box('#a').bottom).toBe(32);
  });

  test('busy is said on main, and a ref reaches it', async () => {
    const ref = React.createRef<HTMLElement>();
    const screen = await render(<PageLayout busy ref={ref}><h1>Plan</h1></PageLayout>);
    expect(ref.current).toBe(screen.getByRole('main').element());
    expect(ref.current!.getAttribute('aria-busy')).toBe('true');
    await screen.rerender(<PageLayout ref={ref}><h1>Plan</h1></PageLayout>);
    expect(ref.current!.hasAttribute('aria-busy')).toBe(false);
  });

  test('panes fill the space under the bar edge to edge', async () => {
    await page.viewport(1280, 800);
    await render(<PageLayout layout="panes"><div id="pane" style={{ flexGrow: 1 }} /></PageLayout>);
    const pane = document.querySelector('#pane')!.getBoundingClientRect(), bar = document.querySelector('header')!.getBoundingClientRect();
    expect([pane.left, pane.right, pane.top]).toEqual([bar.left, bar.right, bar.bottom]);
    expect(Math.round(pane.bottom - bar.top)).toBe(800);
  });
});
