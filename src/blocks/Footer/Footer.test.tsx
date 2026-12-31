import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Footer, type FooterLinkGroup } from './Footer';
import { Heading } from '../../components/Heading/Heading';

const groups: FooterLinkGroup[] = [
  { title: 'Product', links: [{ label: 'Pricing', href: '/pricing' }, { label: 'Changelog', href: '/changelog' }] },
  { title: 'Company', links: [{ label: 'About', href: '/about' }, { label: 'Careers', href: '/careers' }] },
];
const languages = [{ value: 'en', label: 'English' }, { value: 'id', label: 'Bahasa Indonesia' }];

// Footer (BL10): the contentinfo landmark, each link group a navigation landmark named by its heading, a language
// picker that waits for Change, a theme picker that applies at once, and the legal line.
describe('Blocks/Footer', () => {
  test('the link lists underline on hover only, since a footer\'s place already says they\'re links', async () => {
    const screen = await render(<Footer groups={groups} legal="© 2026 Acme, Inc." />);
    const link = screen.getByRole('navigation').first().getByRole('link').first().element();
    expect(getComputedStyle(link).textDecorationLine).toBe('none');
  });

  test('a group heading is Heading at size sm, with its spacing, not a text class over an h2\'s', async () => {
    await render(<Footer groups={groups} legal="© 2026 Acme, Inc." />);
    await render(<div id="probe"><Heading level={2} size="sm">Probe</Heading></div>);
    const look = (h: Element) => { const c = getComputedStyle(h); return [c.fontSize, c.lineHeight, c.letterSpacing].join(' '); };
    const heads = [...document.querySelectorAll('footer h2')];
    expect(heads.length).toBeGreaterThan(0);
    expect(heads.map(look)).toEqual(heads.map(() => look(document.querySelector('#probe h2')!)));
  });

  test('a contentinfo landmark with each link group as navigation named by its heading', async () => {
    await render(<Footer groups={groups} legal="© 2026 Acme, Inc." />);
    await expect.element(page.getByRole('contentinfo')).toBeVisible();
    const product = page.getByRole('navigation', { name: 'Product' });
    await expect.element(product).toBeVisible();
    await expect.element(page.getByRole('navigation', { name: 'Company' })).toBeVisible();
    expect(product.getByRole('link').elements().map((a) => a.getAttribute('href'))).toEqual(['/pricing', '/changelog']);
    await expect.element(page.getByRole('heading', { level: 2, name: 'Product' })).toBeVisible();
    expect(document.querySelector('footer')!.textContent).toContain('© 2026 Acme, Inc.');
    expect(page.getByRole('combobox').elements()).toHaveLength(0);   // no pickers unless the app handles them
  });

  test('each language is written in itself, and picking one changes nothing until Change is pressed', async () => {
    const onLanguageChange = vi.fn();
    await render(<Footer groups={groups} legal="©" languages={languages} language="en" onLanguageChange={onLanguageChange} />);
    const select = page.getByRole('combobox', { name: 'Language' });
    expect(select.element().querySelector('option[value="id"]')!.getAttribute('lang')).toBe('id');
    await userEvent.selectOptions(select, 'id');
    expect(onLanguageChange).not.toHaveBeenCalled();
    await userEvent.click(page.getByRole('button', { name: 'Change' }));
    expect(onLanguageChange).toHaveBeenCalledWith('id');
  });

  test('a picked language taken out of languages is neither shown nor sent: Change sends nothing new', async () => {
    const onLanguageChange = vi.fn();
    const screen = await render(<Footer groups={groups} legal="©" languages={languages} language="en" onLanguageChange={onLanguageChange} />);
    await userEvent.selectOptions(page.getByRole('combobox', { name: 'Language' }), 'id');
    await screen.rerender(<Footer groups={groups} legal="©" languages={[languages[0]!]} language="en" onLanguageChange={onLanguageChange} />);
    await screen.rerender(<Footer groups={groups} legal="©" languages={[languages[0]!, { value: 'fr', label: 'Français' }]} language="en" onLanguageChange={onLanguageChange} />);
    await userEvent.click(page.getByRole('button', { name: 'Change' }));
    expect(onLanguageChange).not.toHaveBeenCalled();
    await expect.element(page.getByRole('combobox', { name: 'Language' })).toHaveValue('en');
  });

  test('the theme applies as soon as it is picked', async () => {
    const onThemeChange = vi.fn();
    await render(<Footer groups={groups} legal="©" theme="system" onThemeChange={onThemeChange} />);
    const select = page.getByRole('combobox', { name: 'Theme' });
    await expect.element(select).toHaveValue('system');
    await userEvent.selectOptions(select, 'dark');
    expect(onThemeChange).toHaveBeenCalledWith('dark');
  });

  test('every word can be given in the page language', async () => {
    await render(<Footer groups={[{ title: 'Produk', links: [{ label: 'Harga', href: '/harga' }] }]} legal="© 2026 Acme" headingLevel={3}
      languages={languages} language="id" onLanguageChange={() => {}} onThemeChange={() => {}}
      labels={{ language: 'Bahasa', changeLanguage: 'Ganti', theme: 'Tema', system: 'Ikuti perangkat', light: 'Terang', dark: 'Gelap' }} />);
    await expect.element(page.getByRole('navigation', { name: 'Produk' })).toBeVisible();
    await expect.element(page.getByRole('heading', { level: 3, name: 'Produk' })).toBeVisible();
    await expect.element(page.getByRole('combobox', { name: 'Bahasa' })).toHaveValue('id');
    await expect.element(page.getByRole('button', { name: 'Ganti' })).toBeVisible();
    expect(page.getByRole('combobox', { name: 'Tema' }).element().textContent).toBe('Ikuti perangkatTerangGelap');
  });
});

describe('Footer: Gemini, 25 December (the kind of Breadcrumb AUD-003)', () => {
  test('its list keeps role="list", as its markers are off (Safari drops a list\'s role then)', async () => {
    await render(<Footer groups={groups} legal="© 2026 Acme, Inc." />);
    const l = document.querySelector('footer ul')!;
    expect([getComputedStyle(l).listStyleType, l.getAttribute('role')]).toEqual(['none', 'list']);
  });
});
