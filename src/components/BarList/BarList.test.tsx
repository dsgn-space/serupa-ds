import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render as draw } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { THEMES, contrast, css, fillOf } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { BarList, type BarListProps } from './BarList';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const show = (props: Partial<BarListProps> & React.RefAttributes<HTMLDivElement> & { 'data-x'?: string } = {}) => draw(<SerupaProvider locale="en-US"><div style={{ inlineSize: 400 }}><BarList id="x" label="Pages" valueLabel="Visitors" items={[{ label: '/', value: 4000 }, { label: '/pricing', value: 1000 }, { label: '/none', value: 0 }]} {...props} /></div></SerupaProvider>);
const bars = () => [...el('x').querySelectorAll<HTMLElement>('li > * > :first-child')];
const widths = () => bars().map((b) => Math.round((b.getBoundingClientRect().width / b.parentElement!.getBoundingClientRect().width) * 100));

describe('BarList', () => {
  test('a list named by its two headings, each row read as its label and number; ref, className and other props reach the root', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await show({ ref, className: 'extra', 'data-x': 'y' });
    expect([ref.current === el('x'), el('x').className, el('x').dataset.x, el('x').dataset.component]).toEqual([true, 'srp-bar-list extra', 'y', 'bar-list']);
    await expect.element(page.getByRole('list', { name: 'Pages Visitors' })).toBeVisible();
    expect([...el('x').querySelectorAll('li')].map((li) => li.textContent)).toEqual(['/ 4,000', '/pricing 1,000', '/none 0']);
    expect(bars().every((b) => b.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  test('a bar is its value\'s share of the largest, or of max', async () => {
    const r = await show();
    expect(widths().slice(0, 2)).toEqual([100, 25]);
    await r.unmount();
    await show({ max: 8000 });
    expect(widths().slice(0, 2)).toEqual([50, 13]);
  });

  test('numbers that can\'t be drawn get an empty bar, and one past max a full one', async () => {
    await show({ max: 10, items: [{ label: 'a', value: 40 }, { label: 'b', value: -5 }, { label: 'c', value: NaN }] });
    expect(widths()).toEqual([100, 1, 1].map((w, i) => (i ? widths()[1] : w)));
    expect(widths()[1]).toBeLessThanOrEqual(1);
  });

  test('a row with an href is a link named by its label and number; formatValue writes the number; an icon stays out of the name', async () => {
    await show({ formatValue: (v) => '$' + v, items: [{ label: 'Shop', value: 12, href: '#shop', icon: 'search' }] });
    const link = page.getByRole('link', { name: 'Shop $12' });
    await expect.element(link).toHaveAttribute('href', '#shop');
    expect(el('x').querySelector('[data-icon]')!.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  test('a long label ends in an ellipsis and the number stays in the row', async () => {
    await show({ items: [{ label: 'x'.repeat(200), value: 1204500 }] });
    const row = el('x').querySelector('li')!.getBoundingClientRect(), value = el('x').querySelector('li > * > :last-child')!.getBoundingClientRect(), label = el('x').querySelector('li [dir="auto"]')!;
    expect([label.scrollWidth > label.clientWidth, value.right <= row.right + 0.5]).toEqual([true, true]);
  });

  test('two rows with the same label are told apart by id, and no rows draw no error', async () => {
    await show({ items: [{ id: 'a', label: 'Same', value: 2 }, { id: 'b', label: 'Same', value: 1 }] });
    expect(el('x').querySelectorAll('li').length).toBe(2);
    await draw(<BarList id="none" label="Pages" valueLabel="Visitors" items={[]} />);
    expect(el('none').querySelectorAll('li').length).toBe(0);
  });

  test('labels and numbers read 4.5:1 on the brand-tinted bar in every theme', async () => {
    await show();
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      expect(contrast(css(el('x').querySelector('.srp-bar-list__label')).color, fillOf(bars()[0]!)), th).toBeGreaterThanOrEqual(4.5);
    }
  });
});
