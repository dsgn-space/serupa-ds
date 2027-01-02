import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Housekeeping } from './Housekeeping';
import { demoRooms, type CleanRoom } from './housekeepingDemo';

// Housekeeping: rooms in the order guests need them, one button that moves each on, and a broken thing reported.
const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const list = (name: string) => page.getByRole('region', { name });
const part = (fields: object) => expect.objectContaining(fields) as unknown;

describe('Patterns/Housekeeping', () => {
  test('rooms come in the order guests arrive, and one with someone in it has no button', async () => {
    await render(<Housekeeping />);
    const first = list('Guests are coming');
    await expect.element(first.getByText('Ana Putri hasn’t left yet')).toBeInTheDocument();
    expect([...first.element().querySelectorAll('li')].map((li) => li.dataset.room)).toEqual(['101', '201', '206', '205']);
    await expect.element(button('Start cleaning 101')).not.toBeInTheDocument();
  });

  test('a room is cleaned, then ready, with focus passed on and each step sent', async () => {
    const onChange = vi.fn<(room: CleanRoom) => unknown>();
    await render(<Housekeeping onChange={onChange} />);
    await button('Start cleaning 206').click();
    await expect.element(button('Mark ready: 206')).toHaveFocus();
    await button('Mark ready: 206').click();
    await expect.element(list('Ready').getByText('206')).toBeInTheDocument();
    await expect.element(page.getByText('5 of 12 ready')).toBeInTheDocument();
    await expect.element(button('Start cleaning 205')).toHaveFocus();
    expect(onChange.mock.calls.map(([r]) => r.state)).toEqual(['cleaning', 'ready']);
    await button('Undo').click();
    await expect.element(button('Mark ready: 206')).toBeInTheDocument();
  });

  test('something broken is reported, takes the room out of the list, and can be fixed', async () => {
    const onChange = vi.fn<(room: CleanRoom) => unknown>();
    await render(<Housekeeping onChange={onChange} />);
    await button('Report a problem in 205').click();
    const dialog = page.getByRole('dialog', { name: 'What’s wrong in 205?' });
    await dialog.getByRole('button', { name: 'Report it' }).click();
    await expect.element(dialog.getByRole('textbox')).toHaveAccessibleDescription(/Say what’s wrong/);
    await dialog.getByRole('textbox').fill('The lamp is out');
    await dialog.getByRole('button', { name: 'Report it' }).click();
    await expect.element(list('Waiting for a repair').getByText('The lamp is out')).toBeInTheDocument();
    await expect.element(button('Start cleaning 206')).toHaveFocus();
    expect(onChange).toHaveBeenCalledWith(part({ number: '205', problem: 'The lamp is out' }));
    await button('Fixed: 205').click();
    await expect.element(button('Start cleaning 205')).toBeInTheDocument();
  });

  test('a report can be given up, and a step that can’t be saved goes back', async () => {
    await render(<Housekeeping onChange={() => Promise.reject(new Error('offline'))} />);
    await button('Report a problem in 205').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await button('Report a problem in 205').click();
    await expect.element(page.getByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await button('Start cleaning 205').click();
    await expect.element(page.getByText('That wasn’t saved').first()).toBeInTheDocument();
    await expect.element(button('Start cleaning 205')).toBeInTheDocument();
  });

  test('rooms that load later replace what was there, and the last one leaves focus on the heading', async () => {
    const screen = await render(<Housekeeping loading rooms={[]} />);
    await screen.rerender(<Housekeeping rooms={demoRooms.filter((r) => r.number === '201')} />);
    await button('Mark ready: 201').click();
    await expect.element(page.getByText('No guest is waiting for a room.')).toBeInTheDocument();
    await expect.element(page.getByRole('heading', { name: 'Guests are coming' })).toHaveFocus();
  });
});
