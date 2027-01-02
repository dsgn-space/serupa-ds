import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { AuthLayout } from './AuthLayout';

// Sign-in page: the form in main before the picture, which goes on a phone.
describe('Blocks/Sign-in page', () => {
  test('the logo is the banner and the form is main, before the picture and what a customer says', async () => {
    await page.viewport(1280, 800);
    const screen = await render(<AuthLayout product="Acme"><h1>Sign in</h1></AuthLayout>);
    const main = screen.getByRole('main'), aside = screen.getByRole('complementary', { name: 'What customers say' });
    await expect.element(screen.getByRole('banner').getByText('Acme')).toBeVisible();
    await expect.element(aside.getByText('Dewi Lestari')).toBeVisible();
    expect(main.element().compareDocumentPosition(aside.element()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(aside.element().querySelector('img')!.getAttribute('alt')).toBe('');
  });

  test("your own logo takes the name's place, and without a quote or links they are gone", async () => {
    await page.viewport(1280, 800);
    const screen = await render(<AuthLayout product="Acme Bank" logo={{ src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' }} quote={null} links={[]}><h1>Sign in</h1></AuthLayout>);
    await expect.element(screen.getByRole('img', { name: 'Acme Bank' })).toBeInTheDocument();
    expect(document.querySelectorAll('figure, footer')).toHaveLength(0);
  });

  test('on a 320px phone only the form is left, and nothing scrolls sideways', async () => {
    await page.viewport(320, 640);
    const screen = await render(<AuthLayout><h1>Sign in</h1></AuthLayout>);
    expect(screen.getByRole('complementary').elements()).toHaveLength(0);
    await expect.element(screen.getByRole('link', { name: 'Privacy' })).toBeVisible();
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  });
});
