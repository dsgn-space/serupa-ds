import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { ApiKeys, keyNameProblem, type ApiKey } from './ApiKeys';
import { SerupaProvider } from '../../internal/provider';
const latin = (t: string | null | undefined) => (t ?? '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));

const active = () => document.activeElement as HTMLElement;
const toasted = (text: string) => [...document.querySelectorAll('li')].some((e) => latin(e.textContent).includes(latin(text)) && e.querySelector('button[aria-label="Dismiss"]'));
// Text shown in the open dialog itself, not in the page's live region, which can sit inside the dialog and still hold
// what it last said.
const inDialog = (text: string | RegExp) => [...document.querySelectorAll('dialog[open] *')]
  .some((e) => !e.closest('[data-srp-announcer]') && (typeof text === 'string' ? e.textContent?.trim() === text : text.test(e.textContent?.trim() || '')));
const nameField = () => page.getByLabelText(/^Name/);

// API keys: a captioned table with each Revoke named by its key, a create form that names a missing or taken name and
// shows the new key once with Copy focused, and a revoke that asks first, survives a failure and keeps focus in the list.
describe('Patterns/API keys', () => {
  test('a name is required and unique, compared without case', () => {
    expect(keyNameProblem('  ', [])).toBe('Name the key, so you know what uses it.');
    expect(keyNameProblem('deploy BOT ', ['Deploy bot'])).toBe('A key is already called “deploy BOT”. Choose another name.');
    expect(keyNameProblem('CI', ['Deploy bot'])).toBeNull();
  });

  test('the Access column says what each kind allows, from a help button beside its heading', async () => {
    const screen = await render(<ApiKeys />);
    const help = screen.getByRole('button', { name: 'About access' });
    await help.click();
    const panel = screen.getByRole('dialog', { name: 'Access' });
    await expect.element(panel).toBeVisible();
    expect(panel.element().textContent?.replace(/\s+/g, ' ')).toContain('Read and write: Can also change and delete projects and data.');
    await userEvent.keyboard('{Escape}');
    await expect.element(panel).not.toBeInTheDocument();
    expect(active()).toBe(help.element());
  });

  test('one main and h1, a table, each Revoke named with its key, and only the last four characters shown', async () => {
    const screen = await render(<ApiKeys />);
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'API keys']);
    await expect.element(screen.getByRole('table', { name: 'API keys' })).toBeVisible();
    expect(screen.getByRole('button', { name: /^Revoke / }).elements().map((e) => e.getAttribute('aria-label')))
      .toEqual(['Revoke Deploy bot', 'Revoke Analytics export', 'Revoke Old staging test']);
    await expect.element(screen.getByText('Deploy bot key ending in 7Qx2')).toBeInTheDocument();
    expect(document.querySelector('[data-component="masked-value"]')?.textContent).toMatch(/7Qx2/);
    await expect.element(screen.getByText('Never').first()).toBeVisible();
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('creating: a missing or taken name is said and focused; the new key is shown once with Copy focused, then listed by its end', async () => {
    const onCreate = vi.fn(() => Promise.resolve('acme_test_abcdefghWXYZ'));
    const screen = await render(<ApiKeys onCreate={onCreate} />);
    await screen.getByRole('button', { name: 'Create key' }).click();
    await screen.getByRole('button', { name: 'Create key' }).last().click();
    await expect.poll(() => inDialog('Name the key, so you know what uses it.')).toBe(true);
    expect(active()).toBe(nameField().element());
    await nameField().fill('deploy bot');
    await screen.getByRole('button', { name: 'Create key' }).last().click();
    await expect.poll(() => inDialog('A key is already called “deploy bot”. Choose another name.')).toBe(true);
    await nameField().fill('CI runner');
    await screen.getByRole('radio', { name: /^Read and write/ }).click();
    await screen.getByRole('combobox', { name: /^Stops working/ }).selectOptions('never');
    await screen.getByRole('button', { name: 'Create key' }).last().click();
    expect(onCreate).toHaveBeenCalledWith({ name: 'CI runner', access: 'write', expiresInDays: null });
    await expect.poll(() => inDialog('acme_test_abcdefghWXYZ')).toBe(true);
    await expect.poll(() => active().id).toBe('key-copy');
    // A request to try it with, the key already in it.
    const tryIt = document.querySelector('[data-component="code-block"]');
    expect(tryIt?.textContent).toContain('Authorization: Bearer acme_test_abcdefghWXYZ');
    // Copy and Done sit in one row at one height.
    const h = (el: Element) => Math.round(el.getBoundingClientRect().height);
    expect(h(active())).toBe(h(screen.getByRole('button', { name: 'Done' }).element()));
    await screen.getByRole('button', { name: 'Done' }).click();
    await expect.element(screen.getByText(/key ending in WXYZ$/)).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Revoke CI runner' })).toBeVisible();
    expect(latin(active().textContent)).toBe('Create key');
  });

  test('a create that fails says so and keeps the name', async () => {
    const screen = await render(<ApiKeys onCreate={() => Promise.reject(new Error('down'))} />);
    await screen.getByRole('button', { name: 'Create key' }).click();
    await nameField().fill('Backup job');
    await screen.getByRole('button', { name: 'Create key' }).last().click();
    await expect.element(screen.getByText('Couldn’t create the key. Try again.')).toBeVisible();
    await expect.element(nameField()).toHaveValue('Backup job');
    await userEvent.keyboard('{Escape}');
  });

  test('revoking asks first; Keep it or Escape keeps the key; a failure says it still works; a revoke moves focus to the next key\'s Revoke', async () => {
    let fail = true;
    const onRevoke = vi.fn(() => (fail ? Promise.reject(new Error('down')) : Promise.resolve()));
    const screen = await render(<ApiKeys onRevoke={onRevoke} />);
    await screen.getByRole('button', { name: 'Revoke Deploy bot' }).click();
    await expect.element(screen.getByRole('alertdialog', { name: 'Revoke Deploy bot?' })).toBeVisible();
    await screen.getByRole('button', { name: 'Keep it' }).click();
    await screen.getByRole('button', { name: 'Revoke Deploy bot' }).click();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelector('dialog[open]')).toBeNull();
    expect(onRevoke).not.toHaveBeenCalled();
    await screen.getByRole('button', { name: 'Revoke Deploy bot' }).click();
    await screen.getByRole('button', { name: 'Revoke key' }).click();
    await expect.element(screen.getByText('Couldn’t revoke the key. It still works. Try again.')).toBeVisible();
    fail = false;
    await screen.getByRole('button', { name: 'Revoke key' }).click();
    expect(onRevoke).toHaveBeenLastCalledWith('k1');
    await expect.poll(() => screen.getByRole('button', { name: 'Revoke Deploy bot' }).elements().length).toBe(0);
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Revoke Analytics export');
    await expect.poll(() => toasted('Revoked Deploy bot')).toBe(true);
  });

  test('revoking the last key moves focus to the heading; no keys says what one is for', async () => {
    const screen = await render(<ApiKeys keys={[{ id: 'a', name: 'Only', ends: 'abcd', access: 'read', created: 0 }]} />);
    await screen.getByRole('button', { name: 'Revoke Only' }).click();
    await screen.getByRole('button', { name: 'Revoke key' }).click();
    await expect.element(screen.getByText('No API keys yet')).toBeVisible();
    await expect.poll(() => latin(active().textContent)).toBe('Keys (0)');
  });

  test('while the keys load, the table is busy', async () => {
    await render(<ApiKeys loading />);
    expect(document.querySelector('table')?.getAttribute('aria-busy')).toBe('true');
  });

  test('a failed load says so, without Create key, and Try again calls onRetry', async () => {
    const onRetry = vi.fn();
    const screen = await render(<ApiKeys loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByText('Couldn’t load your API keys')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Create key' }).elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalled();
  });

  test('counts follow the locale’s digits', async () => {
    const bodyText = () => document.body.textContent ?? '';
    await render(<SerupaProvider locale="ar-EG"><ApiKeys /></SerupaProvider>);
    expect(bodyText()).toContain('Keys (٣)');
  });
});

describe('ApiKeys on a phone', () => {
  test('on a phone, each Revoke stays in view while the table scrolls', async () => {
    await page.viewport(360, 720);
    try {
      await render(<ApiKeys />);
      const frame = document.querySelector('table')!.parentElement!.getBoundingClientRect();
      const buttons = [...document.querySelectorAll('td button')].filter((b) => /^Revoke/.test(b.getAttribute('aria-label') ?? ''));
      expect(buttons.length).toBeGreaterThan(0);
      for (const b of buttons) { const r = b.getBoundingClientRect(); expect(r.right, b.getAttribute('aria-label') ?? '').toBeLessThanOrEqual(frame.right + 1); expect(r.left).toBeGreaterThanOrEqual(frame.left - 1); }
    } finally { await page.viewport(900, 700); }
  });

  test('after one revoke, keeping a later key returns focus to that key’s Revoke, not the one the revoke chose', async () => {
    const screen = await render(<ApiKeys onRevoke={() => Promise.resolve()} />);
    await screen.getByRole('button', { name: 'Revoke Deploy bot' }).click();
    await screen.getByRole('button', { name: 'Revoke key' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Revoke Analytics export');
    await screen.getByRole('button', { name: 'Revoke Old staging test' }).click();
    await screen.getByRole('button', { name: 'Keep it' }).click();
    await expect.poll(() => document.querySelector('dialog[open]')).toBeNull();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Revoke Old staging test');
  });
});

describe('ApiKeys (audit, 19 December)', () => {
  test('closing the Create dialog while onCreate is pending does not show a stale secret on the next Create key open', async () => {
    let resolveCreate!: (s: string) => void;
    const onCreate = vi.fn(() => new Promise<string>((r) => { resolveCreate = r; }));
    const screen = await render(<ApiKeys onCreate={onCreate} />);
    await screen.getByRole('button', { name: 'Create key' }).click();
    await nameField().fill('Async key');
    await screen.getByRole('button', { name: 'Create key' }).last().click();
    await expect.poll(() => onCreate.mock.calls.length).toBe(1);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelector('dialog[open]')).toBeNull();
    resolveCreate('acme_async_secret_1234');
    await new Promise((r) => setTimeout(r, 50));
    await screen.getByRole('button', { name: 'Create key' }).click();
    await expect.element(screen.getByRole('dialog', { name: 'Create an API key' })).toBeVisible();
  });
});

describe('ApiKeys: a second press before the first send settles sends nothing', () => {
  const twice = (l: { element: () => Element }) => { const b = l.element() as HTMLElement; b.click(); b.click(); };
  test('pressing Create key twice in the dialog creates once', async () => {
    const onCreate = vi.fn((..._a: unknown[]) => new Promise<never>(() => {}));
    const screen = await render(<ApiKeys onCreate={onCreate} />);
    await screen.getByRole('button', { name: 'Create key' }).click();
    await screen.getByRole('textbox', { name: /^Name/ }).fill('CI runner');
    twice(screen.getByRole('button', { name: 'Create key' }).last());
    await expect.poll(() => onCreate.mock.calls.length).toBe(1);
    await new Promise((r) => setTimeout(r, 50));
    expect(onCreate).toHaveBeenCalledTimes(1);
  });
  test('pressing Revoke twice in the dialog revokes once', async () => {
    const onRevoke = vi.fn((..._a: unknown[]) => new Promise<never>(() => {}));
    const screen = await render(<ApiKeys onRevoke={onRevoke} />);
    await screen.getByRole('button', { name: 'Revoke Deploy bot' }).click();
    twice(screen.getByRole('alertdialog').getByRole('button', { name: /^Revoke/ }));
    await expect.poll(() => onRevoke.mock.calls.length).toBe(1);
    await new Promise((r) => setTimeout(r, 50));
    expect(onRevoke).toHaveBeenCalledTimes(1);
  });
});

describe('ApiKeys: Gemini, 25 December, AUD-003', () => {
  const pending = <T,>() => { const p: { done: (v: T) => void; fail: () => void } = { done: () => {}, fail: () => {} }; const fn = vi.fn(() => new Promise<T>((res, rej) => { p.done = res; p.fail = () => rej(new Error('down')); })); return { p, fn }; };
  const revokeThenSwitch = async (screen: Awaited<ReturnType<typeof render>>, calls: () => number) => {
    await screen.getByRole('button', { name: 'Revoke Deploy bot' }).click();
    await screen.getByRole('alertdialog').getByRole('button', { name: 'Revoke key' }).click();
    await expect.poll(calls).toBe(1);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelector('dialog[open]')).toBeNull();
    await screen.getByRole('button', { name: 'Revoke Analytics export' }).click();
    await expect.element(screen.getByRole('alertdialog', { name: 'Revoke Analytics export?' })).toBeVisible();
  };

  test('a revoke that answers after its dialog closed leaves the next key\'s dialog open, and still takes its key away', async () => {
    const { p, fn } = pending<void>();
    const screen = await render(<ApiKeys onRevoke={fn} />);
    await revokeThenSwitch(screen, () => fn.mock.calls.length);
    React.act(() => { p.done(); });
    await expect.poll(() => screen.getByRole('button', { name: 'Revoke Deploy bot' }).elements().length).toBe(0);
    expect(screen.getByRole('alertdialog', { name: 'Revoke Analytics export?' }).elements()).toHaveLength(1);
  });

  test('nor does one that fails show its error there', async () => {
    const { p, fn } = pending<void>();
    const screen = await render(<ApiKeys onRevoke={fn} />);
    await revokeThenSwitch(screen, () => fn.mock.calls.length);
    React.act(() => { p.fail(); });
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.getByText('Couldn’t revoke the key. It still works. Try again.').elements()).toHaveLength(0);
  });

  test('a create that fails after its dialog closed shows no error when Create key opens again', async () => {
    const { p, fn } = pending<string>();
    const screen = await render(<ApiKeys onCreate={fn} />);
    await screen.getByRole('button', { name: 'Create key' }).click();
    await nameField().fill('Async key');
    await screen.getByRole('button', { name: 'Create key' }).last().click();
    await expect.poll(() => fn.mock.calls.length).toBe(1);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelector('dialog[open]')).toBeNull();
    React.act(() => { p.fail(); });
    await new Promise((r) => setTimeout(r, 50));
    await screen.getByRole('button', { name: 'Create key' }).click();
    await expect.element(screen.getByRole('dialog', { name: 'Create an API key' })).toBeVisible();
    expect(screen.getByText('Couldn’t create the key. Try again.').elements()).toHaveLength(0);
  });
});

describe('hunt r4 s5', () => {
  test('HUNT a key the app lists after creating it is listed once, and revoking it sends the app\'s id', async () => {
    const onRevoke = vi.fn(() => Promise.resolve());
    function App() {
      const [keys, setKeys] = React.useState<ApiKey[]>([{ id: 'k1', name: 'Deploy bot', ends: '7Qx2', access: 'write', created: Date.UTC(2026, 9, 1) }]);
      return <ApiKeys keys={keys} onRevoke={onRevoke} onCreate={(d) => {
        // The server makes the key and the app shows its list again, as it does after any change.
        setKeys((k) => [{ id: 'k9', name: d.name, ends: 'WXYZ', access: d.access, created: Date.UTC(2026, 10, 1) }, ...k]);
        return Promise.resolve('acme_test_abcdefghWXYZ');
      }} />;
    }
    const screen = await render(<App />);
    await screen.getByRole('button', { name: 'Create key' }).click();
    await nameField().fill('CI runner');
    await screen.getByRole('button', { name: 'Create key' }).last().click();
    await expect.poll(() => active().id).toBe('key-copy');
    await screen.getByRole('button', { name: 'Done' }).click();
    await expect.element(screen.getByRole('button', { name: 'Revoke Deploy bot' })).toBeVisible();
    const rows = screen.getByRole('button', { name: 'Revoke CI runner' }).elements().length;
    await screen.getByRole('button', { name: 'Revoke CI runner' }).first().click();
    await screen.getByRole('button', { name: 'Revoke key' }).click();
    await expect.poll(() => onRevoke.mock.calls.length).toBe(1);
    expect([rows, onRevoke.mock.calls[0]]).toEqual([1, ['k9']]);
  });

  test('a key whose id onCreate returns is revoked by that id before the app lists it', async () => {
    const onRevoke = vi.fn(() => Promise.resolve());
    const screen = await render(<ApiKeys keys={[]} onRevoke={onRevoke} onCreate={() => Promise.resolve({ secret: 'acme_test_abcdefghWXYZ', id: 'k9' })} />);
    await screen.getByRole('button', { name: 'Create key' }).click();
    await nameField().fill('CI runner');
    await screen.getByRole('button', { name: 'Create key' }).last().click();
    await expect.poll(() => active().id).toBe('key-copy');
    expect(document.body.textContent).toContain('acme_test_abcdefghWXYZ');
    await screen.getByRole('button', { name: 'Done' }).click();
    await screen.getByRole('button', { name: 'Revoke CI runner' }).click();
    await screen.getByRole('button', { name: 'Revoke key' }).click();
    await expect.poll(() => onRevoke.mock.calls).toEqual([['k9']]);
  });
});

test('Create key is hidden while the keys load, so a new name can’t skip the duplicate check (Gemini 31 Dec)', async () => {
  const screen = await render(<SerupaProvider locale="en-US"><ApiKeys loading keys={[]} onCreate={() => 'acme_1234'} /></SerupaProvider>);
  expect(screen.getByRole('button', { name: 'Create key' }).elements()).toHaveLength(0);
  await screen.rerender(<SerupaProvider locale="en-US"><ApiKeys keys={[]} onCreate={() => 'acme_1234'} /></SerupaProvider>);
  await expect.element(screen.getByRole('button', { name: 'Create key' })).toBeVisible();
});
