import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { SiteHeader } from './SiteHeader';

// Site header: a banner with the site's pages, and icons that say in words what they open.
describe('Blocks/Site header', () => {
  test('the pages are navigation with the current one marked; the cart and the account say what they are', async () => {
    await page.viewport(1280, 800);
    const screen = await render(<SiteHeader current="Clothes" cart={2} />);
    const nav = screen.getByRole('navigation');
    expect(nav.getByRole('link').elements().filter((a) => a.getAttribute('aria-current') === 'page').map((a) => a.textContent)).toEqual(['Clothes']);
    await expect.element(screen.getByRole('searchbox', { name: 'Search' })).toBeVisible();
    await expect.element(screen.getByRole('link', { name: 'Cart, 2 items' })).toHaveAttribute('href', '#cart');
    await expect.element(screen.getByRole('link', { name: 'Your account, Ana Lima' })).toBeVisible();
    await screen.rerender(<SiteHeader cart={1} person={null} search={false} />);
    await expect.element(screen.getByRole('link', { name: 'Cart, 1 item', exact: true })).toBeVisible();
    await expect.element(screen.getByRole('link', { name: 'Account', exact: true })).toBeVisible();
    expect(screen.getByRole('searchbox', { name: 'Search' }).elements()).toHaveLength(0);
    await screen.rerender(<SiteHeader cart={0} />);
    await expect.element(screen.getByRole('link', { name: 'Cart, empty' })).toBeVisible();
    await screen.rerender(<SiteHeader person={false} />);
    expect(screen.getByRole('link', { name: /account/i }).elements()).toHaveLength(0);
    await screen.rerender(<SiteHeader />);
    expect(screen.getByRole('link', { name: /^Cart/ }).elements()).toHaveLength(0);
  });

  test('on a 320px phone search, account and cart stay in the bar, and nothing scrolls sideways', async () => {
    await page.viewport(320, 640);
    const screen = await render(<SiteHeader cart={2} />);
    for (const el of [screen.getByRole('button', { name: 'Search' }), screen.getByRole('link', { name: /^Cart/ }), screen.getByRole('link', { name: /^Your account/ })]) await expect.element(el).toBeVisible();
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  });
});
