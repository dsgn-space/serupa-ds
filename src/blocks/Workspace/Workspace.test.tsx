import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Workspace, type WorkspaceGroup } from './Workspace';

const nav: WorkspaceGroup[] = [{ links: [{ label: 'Home', href: '#home', icon: 'home' }, { label: 'Cards', href: '#cards', icon: 'credit_card' }] }, { title: 'Money', links: [{ label: 'Savings', href: '#savings', icon: 'savings' }] }];

// Workspace: one navigation with the page people are on marked, at the side or in a phone's menu, and main beside it.
describe('Blocks/Workspace', () => {
  test('wide: a skip link into main, and the places down the side with the current one marked', async () => {
    await page.viewport(1280, 800);
    const screen = await render(<Workspace product="Acme Bank" nav={nav} current="Cards"><h1>Cards</h1></Workspace>);
    await userEvent.tab();
    expect(document.activeElement!.textContent).toMatch(/skip/i);
    const side = screen.getByRole('navigation', { name: 'Acme Bank' });
    expect(side.getByRole('link').elements().map((a) => [a.textContent, a.getAttribute('aria-current')])).toEqual([['Home', null], ['Cards', 'page'], ['Savings', null], ['Ana LimaAcme Design', null]]);
    await expect.element(screen.getByRole('link', { name: /Ana Lima/ })).toHaveAttribute('href', '#account');
    expect(document.querySelector('main')!.textContent).toBe('Cards');
  });

  test('panes fill the space beside the sidebar, edge to edge and as tall as the screen', async () => {
    await page.viewport(1280, 800);
    await render(<Workspace nav={nav} layout="panes"><div id="pane" className="min-h-0 flex-1"><h1>Inbox</h1></div></Workspace>);
    const pane = document.getElementById('pane')!.getBoundingClientRect(), main = document.querySelector('main')!.getBoundingClientRect();
    expect([Math.round(pane.height), Math.round(pane.width)]).toEqual([800, Math.round(main.width)]);
  });

  test('on a phone the places are in a menu: focus goes in, a place closes it, Escape gives focus back, and nothing scrolls sideways', async () => {
    await page.viewport(320, 640);
    const screen = await render(<Workspace nav={nav} current="Cards"><h1>Cards</h1></Workspace>);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    const menu = screen.getByRole('button', { name: 'Menu' });
    await menu.click();
    const dialog = screen.getByRole('dialog', { name: 'Acme' });
    await expect.element(dialog.getByRole('link', { name: 'Cards' })).toHaveAttribute('aria-current', 'page');
    expect(dialog.element().contains(document.activeElement)).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.element(menu).toHaveFocus();
    await menu.click();
    await screen.getByRole('dialog').getByRole('link', { name: 'Home' }).click();
    await expect.element(menu).toHaveAttribute('aria-expanded', 'false');
    history.replaceState(null, '', location.pathname + location.search);
  });

  test('nobody at the bottom with person null, and busy says the page is on its way', async () => {
    await page.viewport(1280, 800);
    const screen = await render(<Workspace nav={nav} person={null} busy><h1>Cards</h1></Workspace>);
    expect(screen.getByRole('link', { name: /Ana Lima/ }).elements()).toHaveLength(0);
    expect(document.querySelector('main [aria-busy="true"]')).not.toBeNull();
  });
});
