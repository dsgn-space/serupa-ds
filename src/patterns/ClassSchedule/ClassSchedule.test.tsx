import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { ClassSchedule } from './ClassSchedule';
import { before, clashOf, demoWeek } from './gymWeek';

// Class schedule: a day's classes, a place in one, a line for a full one, and what a late cancel costs.
const button = (name: string | RegExp) => page.getByRole('button', { name, exact: false });
const part = (fields: object) => expect.objectContaining(fields) as unknown;
// In English whatever the browser's language, so a date or an amount is written one way.
const show = (ui: React.ReactElement) => render(ui, { wrapper: ({ children }) => <SerupaProvider locale="en-US">{children}</SerupaProvider> });

describe('Patterns/Class schedule', () => {
  test('the questions: when a cancel stops being free, and which class is in the way', () => {
    const week = demoWeek('2026-03-25'), spin = week.find((c) => c.id === '0-4')!;
    expect(before('2026-03-25T02:00', 4)).toBe('2026-03-24T22:00');
    expect(clashOf(spin, week, { '0-3': 'in' })?.name).toBe('Barbell basics');
    expect(clashOf(spin, week, { '0-3': 'line' })).toBeUndefined();
    expect(clashOf(spin, week, { '0-5': 'in' })).toBeUndefined();
  });

  test('a place is taken, sent, and can be undone', async () => {
    const onChange = vi.fn<(change: unknown) => unknown>();
    await show(<ClassSchedule onChange={onChange} />);
    await expect.element(page.getByText('Sunrise spin')).not.toBeInTheDocument();
    await button('Reserve: Lunch lift, 12:15').click();
    const own = page.getByRole('region', { name: 'Your reservations' });
    await expect.element(own.getByText('Lunch lift')).toBeInTheDocument();
    await button('Undo').click();
    await expect.element(own.getByText('Lunch lift')).not.toBeInTheDocument();
    expect(onChange.mock.calls).toEqual([[part({ place: 'in', fee: 0 })], [part({ place: null })]]);
  });

  test('a full class has a line, and one at the same time as yours can’t be taken', async () => {
    await show(<ClassSchedule />);
    await expect.element(button('Join waitlist: Spin intervals')).toHaveAttribute('aria-disabled', 'true');
    await expect.element(page.getByText('Conflicts with Barbell basics')).toBeInTheDocument();
    await button('Join waitlist: Slow yoga').click();
    await expect.element(page.getByText(/ahead of you/)).toBeInTheDocument();
    await button('Leave the line: Slow yoga').click();
    await expect.element(button('Join waitlist: Slow yoga')).toBeInTheDocument();
  });

  test('another day and a kind show their own classes, and say when there are none', async () => {
    const week = demoWeek('2026-03-25').filter((c) => !(c.start.startsWith('2026-03-26') && c.kind === 'cardio'));
    await show(<ClassSchedule classes={week} />);
    await button(/26.*you have a class/).click();
    await expect.element(page.getByRole('heading', { name: 'Tomorrow' })).toBeInTheDocument();
    await expect.element(page.getByText('Kettlebells')).toBeInTheDocument();
    await page.getByRole('radio', { name: 'Cardio' }).click();
    await expect.element(page.getByText('No classes available')).toBeInTheDocument();
  });

  test('a late cancel says what it costs first, and can be kept', async () => {
    const onChange = vi.fn<(change: unknown) => unknown>();
    await show(<ClassSchedule now="2026-03-25T15:00" onChange={onChange} />);
    await button('Cancel: Barbell basics').click();
    const dialog = page.getByRole('dialog', { name: 'Give up Barbell basics?' });
    await dialog.getByRole('button', { name: 'Keep my place' }).click();
    await expect.element(dialog).not.toBeInTheDocument();
    await button('Cancel: Barbell basics').click();
    await expect.element(dialog).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await button('Cancel: Barbell basics').click();
    await dialog.getByRole('button', { name: /^Give it up for Rp\s50,000/ }).click();
    await expect.element(button('Reserve: Barbell basics')).toBeInTheDocument();
    expect(onChange.mock.calls).toEqual([[part({ place: null, fee: 50_000 })]]);
  });

  test('a place that can’t be saved is put back and says so', async () => {
    await show(<ClassSchedule defaultMine={{}} onChange={() => Promise.reject(new Error('offline'))} />);
    await expect.element(page.getByText(/^Nothing yet/)).toBeInTheDocument();
    await button('Reserve: Lunch lift').click();
    await expect.element(page.getByText('That wasn’t saved').first()).toBeInTheDocument();
    await expect.element(button('Reserve: Lunch lift')).toBeInTheDocument();
  });
});
