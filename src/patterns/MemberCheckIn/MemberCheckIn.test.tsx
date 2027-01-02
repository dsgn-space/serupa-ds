import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { MemberCheckIn } from './MemberCheckIn';
import { demoMembers, findMembers } from './gymMembers';

// Member check-in: one field, Enter to let someone in, and a stop that Enter can't pass.
const button = (name: string | RegExp) => page.getByRole('button', { name });
const field = () => page.getByRole('searchbox');
const heading = (name: string) => page.getByRole('heading', { level: 2, name });
const part = (fields: object) => expect.objectContaining(fields) as unknown;
// In English whatever the browser's language, so a date or an amount is written one way.
const show = (ui: React.ReactElement) => render(ui, { wrapper: ({ children }) => <SerupaProvider locale="en-US">{children}</SerupaProvider> });

describe('Patterns/Member check-in', () => {
  test('people are found by name, card or phone, first names first', () => {
    const names = (text: string) => findMembers(demoMembers, text).map((m) => m.name);
    expect(names('an')).toEqual(['Ana Putri', 'Andi Wijaya', 'Anisa Rahman', 'Kenji Tanaka']);
    expect(names('40021')).toEqual(['Ana Putri']);
    expect(names('0811 555')).toEqual(['Kenji Tanaka']);
    expect(names(' ')).toEqual([]);
  });

  test('Enter lets in the one that shows, the field is ready again, and it can be undone', async () => {
    const onChange = vi.fn<(change: unknown) => unknown>();
    await show(<MemberCheckIn focusOnLoad onChange={onChange} />);
    await expect.element(field()).toHaveFocus();
    await userEvent.keyboard('kenj{Enter}');
    await expect.element(heading('Kenji Tanaka is in')).toBeInTheDocument();
    await expect.element(field()).toHaveValue('');
    await expect.element(field()).toHaveFocus();
    await expect.element(page.getByText('65 of 120')).toBeInTheDocument();
    await button('Undo').click();
    await expect.element(page.getByText('64 of 120')).toBeInTheDocument();
    expect(onChange.mock.calls).toEqual([[part({ kind: 'in' })], [part({ kind: 'undo' })]]);
  });

  test('another match is one press away', async () => {
    await show(<MemberCheckIn defaultSearch="an" />);
    await button('Kenji Tanaka').click();
    await expect.element(heading('Kenji Tanaka')).toBeInTheDocument();
    await expect.element(field()).toHaveFocus();
    await button('Let them in').click();
    await expect.element(page.getByText('First visit. Show them round.')).toBeInTheDocument();
  });

  test('Enter never passes a stop, and paying puts it right', async () => {
    const onChange = vi.fn<(change: unknown) => unknown>();
    await show(<MemberCheckIn onChange={onChange} />);
    await field().fill('andi');
    await userEvent.keyboard('{Enter}');
    await expect.element(page.getByText('The card ran out on March 20.')).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    await button(/^They paid Rp\s450,000/).click();
    await expect.element(heading('Andi Wijaya is in')).toBeInTheDocument();
    await field().fill('anisa');
    await button('Let them in this once').click();
    await expect.element(heading('Anisa Rahman is in')).toBeInTheDocument();
    expect(onChange.mock.calls).toEqual([[{ kind: 'paid', member: part({ name: 'Andi Wijaya', stop: undefined }) }], [part({ kind: 'once' })]]);
  });

  test('someone already in says when, and nobody found says what to try', async () => {
    await show(<MemberCheckIn />);
    await field().fill('maya');
    await expect.element(page.getByText('Came in at 5:41 PM')).toBeInTheDocument();
    await button('Undo the check-in').click();
    await field().fill('zed');
    await expect.element(page.getByText('Nobody called “zed”')).toBeInTheDocument();
  });

  test('a check-in that can’t be saved is put back, and members that load later show up', async () => {
    const screen = await show(<MemberCheckIn loading members={[]} onChange={() => Promise.reject(new Error('offline'))} />);
    await screen.rerender(<MemberCheckIn onChange={() => Promise.reject(new Error('offline'))} />);
    await field().fill('ana');
    await userEvent.keyboard('{Enter}');
    await expect.element(page.getByText('That wasn’t saved').first()).toBeInTheDocument();
    await expect.element(page.getByText('64 of 120')).toBeInTheDocument();
  });
});
