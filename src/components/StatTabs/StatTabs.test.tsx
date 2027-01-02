import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render as draw } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, contrast, css } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { StatTabs, type StatTabsItem, type StatTabsProps } from './StatTabs';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const items: StatTabsItem[] = [
  { value: 'visitors', label: 'Visitors', stat: '1,204', change: { amount: '12%', direction: 'up' } },
  { value: 'views', label: 'Page views', stat: '3,960', change: { amount: '3%', direction: 'down' } },
  { value: 'signups', label: 'Sign-ups', stat: '41', change: { amount: '0', direction: 'flat' } },
];
const show = (props: Partial<StatTabsProps> & React.RefAttributes<HTMLDivElement> & { 'data-x'?: string }) => draw(<SerupaProvider locale="en-US"><StatTabs id="x" aria-label="Traffic" items={items} {...props}>{props.children ?? ((v: string) => 'Chart of ' + v)}</StatTabs></SerupaProvider>);
const tab = (name: string) => page.getByRole('tab', { name, exact: true });

describe('StatTabs', () => {
  test('a named row of tabs, each read as its label, number and change in words; ref, className and other props reach the root', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await show({ ref, className: 'extra', 'data-x': 'y' });
    expect([ref.current === el('x'), el('x').classList.contains('extra'), el('x').dataset.x, el('x').dataset.component]).toEqual([true, true, 'y', 'stat-tabs']);
    await expect.element(page.getByRole('tablist', { name: 'Traffic' })).toBeVisible();
    await expect.element(tab('Visitors 1,204 Up 12%')).toHaveAttribute('aria-selected', 'true');
    await expect.element(tab('Page views 3,960 Down 3%')).toBeVisible();
    await expect.element(tab('Sign-ups 41 No change')).toBeVisible();
  });

  test('a press or an arrow key shows that number\'s panel, named by its tab, and calls onValueChange', async () => {
    const changed = vi.fn();
    await show({ onValueChange: changed });
    await expect.element(page.getByRole('tabpanel', { name: 'Visitors 1,204 Up 12%' })).toHaveTextContent('Chart of visitors');
    await userEvent.click(tab('Page views 3,960 Down 3%'));
    await expect.element(page.getByRole('tabpanel', { name: 'Page views 3,960 Down 3%' })).toHaveTextContent('Chart of views');
    await userEvent.keyboard('{ArrowRight}');
    await expect.element(page.getByRole('tabpanel')).toHaveTextContent('Chart of signups');
    expect(changed.mock.calls).toEqual([['views'], ['signups']]);
  });

  test('Tab goes to the chosen number, then on; the arrows, Home and End choose, and ArrowLeft goes back', async () => {
    await show({ defaultValue: 'views', children: (v) => <button type="button">Open {v}</button> });
    await userEvent.keyboard('{Tab}');
    await expect.element(tab('Page views 3,960 Down 3%')).toHaveFocus();
    for (const [key, shown] of [['{ArrowLeft}', 'visitors'], ['{End}', 'signups'], ['{Home}', 'visitors']] as const) {
      await userEvent.keyboard(key);
      await expect.element(page.getByRole('tabpanel')).toHaveTextContent('Open ' + shown);
    }
    await userEvent.keyboard('{Tab}');
    await expect.element(page.getByRole('button', { name: 'Open visitors' })).toHaveFocus();
  });

  test('controlled, it shows what value says', async () => {
    const changed = vi.fn();
    await show({ value: 'views', onValueChange: changed });
    await userEvent.click(tab('Visitors 1,204 Up 12%'));
    expect(changed).toHaveBeenCalledWith('visitors');
    await expect.element(page.getByRole('tabpanel')).toHaveTextContent('Chart of views');
  });

  test('starts on the first number that can be chosen, and goes back to it when the chosen one is taken away', async () => {
    const some = [{ ...items[0]!, disabled: true }, items[1]!, items[2]!];
    const r = await show({ items: some });
    await expect.element(page.getByRole('tabpanel')).toHaveTextContent('Chart of views');
    await userEvent.click(tab('Sign-ups 41 No change'));
    await r.rerender(<SerupaProvider locale="en-US"><StatTabs id="x" aria-label="Traffic" items={some.slice(0, 2)}>{(v) => 'Chart of ' + v}</StatTabs></SerupaProvider>);
    await expect.element(page.getByRole('tabpanel')).toHaveTextContent('Chart of views');
  });

  test('the same content can serve every number', async () => {
    await show({ children: 'One panel' });
    await expect.element(page.getByRole('tabpanel')).toHaveTextContent('One panel');
  });

  test('the cells share the row; where they don\'t fit, the row scrolls and the page doesn\'t', async () => {
    await draw(<div style={{ inlineSize: 600 }}><StatTabs id="wide" aria-label="Traffic" items={items.map(({ change: _, ...x }) => x)}>x</StatTabs></div>);
    const row = el('wide').querySelector('[role=tablist]')!.getBoundingClientRect(), cells = [...el('wide').querySelectorAll('[role=tab]')].map((t) => t.getBoundingClientRect());
    expect(Math.round(cells[2]!.right - cells[0]!.left)).toBe(Math.round(row.width));
    await draw(<div data-box style={{ inlineSize: 240, overflow: 'auto' }}><StatTabs id="thin" aria-label="Traffic" items={items}>x</StatTabs></div>);
    const box = document.querySelector('[data-box]')!, list = el('thin').querySelector('[role=tablist]')!;
    expect([box.scrollWidth <= box.clientWidth, list.scrollWidth > list.clientWidth]).toEqual([true, true]);
  });

  test('labels and numbers read 4.5:1 on the chosen cell in every theme', async () => {
    await show({});
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      for (const part of ['.srp-stat-tabs__label', '.srp-stat-tabs__stat']) expect(contrast(css(el('x').querySelector(part)).color, css(el('x')).backgroundColor), th + part).toBeGreaterThanOrEqual(4.5);
    }
  });
});
