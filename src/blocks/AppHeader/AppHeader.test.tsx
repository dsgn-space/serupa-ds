import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Link } from '../../components/Link/Link';
import { AppHeader } from './AppHeader';

// App header: a banner that says the product's name once, its mark a picture, and what's beside it in reach.
describe('Blocks/App header', () => {
  test('a banner with the name; the mark is hidden from screen readers, since the name is beside it', async () => {
    const screen = await render(<AppHeader product="Acme People"><Link href="#team">Your team</Link></AppHeader>);
    const banner = screen.getByRole('banner');
    expect(banner.element().querySelector('p')!.textContent).toBe('Acme People');
    expect(banner.element().querySelector('svg')!.closest('[aria-hidden="true"]')).not.toBeNull();
    await expect.element(banner.getByRole('link', { name: 'Your team' })).toHaveAttribute('href', '#team');
  });

  test('your own mark takes its place, and null leaves the name alone', async () => {
    const screen = await render(<AppHeader mark={<svg data-own viewBox="0 0 1 1" />} />);
    expect(document.querySelectorAll('header svg')).toHaveLength(1);
    expect(document.querySelector('header svg[data-own]')).not.toBeNull();
    await screen.rerender(<AppHeader mark={null} />);
    expect(document.querySelector('header svg')).toBeNull();
    expect(document.querySelector('header')!.textContent).toBe('Acme');
  });

  test('a long name wraps at 320px, and nothing scrolls sideways', async () => {
    await page.viewport(320, 640);
    await render(<AppHeader product="InternationalCooperativeWorkspaceForEveryone"><Link href="#team">Your team</Link></AppHeader>);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  });
});
