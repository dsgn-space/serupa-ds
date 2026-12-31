import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { AccountSecurity, passwordProblems } from './AccountSecurity';
import { SerupaProvider } from '../../internal/provider';
const latin = (t: string | null | undefined) => (t ?? '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));
// A name with its digits in Latin or Arabic-Indic, for a role query that runs in every locale.
const digits = (s: string) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\d/g, (d) => `[${d}${String.fromCharCode(0x660 + Number(d))}]`)}$`);

const active = () => document.activeElement as HTMLElement;
const toasted = (text: string) => [...document.querySelectorAll('li')].some((e) => latin(e.textContent).includes(latin(text)) && e.querySelector('button[aria-label="Dismiss"]'));
// Text shown in the open dialog itself, not in the page's live region, which can sit inside the dialog and still hold
// what it last said.
const inDialog = (text: string | RegExp) => [...document.querySelectorAll('dialog[open] *')]
  .some((e) => !e.closest('[data-srp-announcer]') && (typeof text === 'string' ? e.textContent?.trim() === text : text.test(e.textContent?.trim() || '')));
const current = () => page.getByLabelText(/^Current password/);
const next = () => page.getByLabelText(/^New password/);

// Account security: password fields a manager can fill with the rules first, two-step setup without a camera and with
// recovery codes, a confirm before turning it off, and named Sign out buttons that keep focus in the list.
/** The dialog's own alerts: the shared assertive announcer is an alert region too. */
const failure = () => page.getByRole('alertdialog').getByRole('alert').elements().filter((e) => !e.closest('[data-srp-announcer-assertive]'));

describe('Patterns/Account security', () => {
  test('the password rules, in the order of the fields', () => {
    expect(passwordProblems('', 'short').map((e) => e.message)).toEqual(['Enter your current password', 'Make the new password at least 12 characters']);
    expect(passwordProblems('the same long one', 'the same long one').map((e) => e.field)).toEqual(['password-new']);
    expect(passwordProblems('old', 'a long new phrase')).toEqual([]);
  });

  test('one main and h1, the skip link first, and the password fields marked for password managers', async () => {
    await render(<AccountSecurity />);
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Security']);
    // The page's title is set off from what's under it by the page header's line, as on the other app pages.
    const ruled = (e: Element | null): boolean => !!e && e.tagName !== 'MAIN' && (getComputedStyle(e).borderBottomWidth !== '0px' || ruled(e.parentElement));
    expect(ruled(document.querySelector('h1'))).toBe(true);
    await expect.element(current()).toHaveAttribute('autocomplete', 'current-password');
    await expect.element(next()).toHaveAttribute('autocomplete', 'new-password');
    expect(latin(document.body.textContent)).toContain('At least 12 characters.');
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('problems are listed and focused; a good change is sent, clears the fields and says Saved; a failed one keeps them', async () => {
    let fail = false;
    const onChangePassword = vi.fn(() => (fail ? Promise.reject(new Error('wrong')) : Promise.resolve()));
    const screen = await render(<AccountSecurity onChangePassword={onChangePassword} />);
    await screen.getByRole('button', { name: 'Change password' }).click();
    await expect.poll(() => active().textContent).toMatch(/^There are \S+ problems/);
    expect(screen.getByRole('link', { name: digits('Make the new password at least 12 characters') }).elements()).toHaveLength(1);
    expect(onChangePassword).not.toHaveBeenCalled();
    await current().fill('old password');
    await next().fill('a much longer phrase');
    await screen.getByRole('button', { name: 'Change password' }).click();
    await expect.poll(() => onChangePassword.mock.calls).toEqual([['old password', 'a much longer phrase']]);
    await expect.element(screen.getByText(/^Saved/)).toBeVisible();
    await expect.element(current()).toHaveValue('');
    fail = true;
    await current().fill('old password');
    await next().fill('another long phrase');
    await screen.getByRole('button', { name: 'Change password' }).click();
    await expect.element(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect.element(next()).toHaveValue('another long phrase');
  });

  test('two-step setup: a QR code of the key to scan, the key as text beside it', async () => {
    const screen = await render(<AccountSecurity setupKey="ABCD EFGH" />);
    await screen.getByRole('button', { name: 'Turn on' }).click();
    const dialog = screen.getByRole('dialog', { name: 'Turn on two-step verification' });
    await expect.element(dialog.getByRole('img', { name: 'Code to scan with your authenticator app' })).toBeVisible();
    await expect.element(dialog.getByText('ABCD EFGH')).toBeVisible();
  });
  test('two-step setup: the key as text with Copy, a wrong code says what to check, a right one shows the recovery codes once', async () => {
    const onEnableTwoStep = vi.fn((code: string) => (code === '123456' ? Promise.resolve() : Promise.reject(new Error('no'))));
    const screen = await render(<AccountSecurity onEnableTwoStep={onEnableTwoStep} setupKey="ABCD EFGH" recoveryCodes={['aaaa-1111', 'bbbb-2222']} />);
    await screen.getByRole('button', { name: 'Turn on' }).click();
    const dialog = screen.getByRole('dialog', { name: 'Turn on two-step verification' });
    await expect.element(dialog.getByText('ABCD EFGH')).toBeVisible();
    await expect.element(dialog.getByRole('button', { name: /^Copy the key/ })).toBeVisible();
    await dialog.getByRole('button', { name: 'Turn on' }).click();
    await expect.poll(() => inDialog('Enter the 6-digit code from your authenticator app.')).toBe(true);
    await dialog.getByRole('textbox').first().click();
    await userEvent.keyboard('654321');
    await dialog.getByRole('button', { name: 'Turn on' }).click();
    await expect.poll(() => inDialog(/^That code didn’t work/)).toBe(true);
    await expect.poll(() => active().id).toBe('two-step-code');
    await userEvent.keyboard('123456');
    await dialog.getByRole('button', { name: 'Turn on' }).click();
    await expect.poll(() => onEnableTwoStep.mock.calls.map((c) => c[0])).toEqual(['654321', '123456']);
    const codes = screen.getByRole('dialog', { name: 'Save your recovery codes' });
    await expect.element(codes.getByRole('list', { name: 'Recovery codes' })).toHaveTextContent('aaaa-1111bbbb-2222');
    expect(onEnableTwoStep.mock.calls.map((c) => c[0])).toEqual(['654321', '123456']);
    // Copy and "I’ve saved them" sit in one row at one height.
    const h = (el: Element) => Math.round(el.getBoundingClientRect().height);
    expect(h(codes.getByRole('button', { name: /^Copy the codes/ }).element())).toBe(h(codes.getByRole('button', { name: 'I’ve saved them' }).element()));
    await codes.getByRole('button', { name: 'I’ve saved them' }).click();
    await expect.poll(() => toasted('Two-step verification is on')).toBe(true);
    await expect.element(screen.getByRole('button', { name: 'Turn off' })).toBeVisible();
  });

  test('closing setup before the code works leaves two-step off', async () => {
    const screen = await render(<AccountSecurity />);
    await screen.getByRole('button', { name: 'Turn on' }).click();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog').elements()).toHaveLength(0);
    await expect.element(screen.getByRole('button', { name: 'Turn on' })).toBeVisible();
  });

  test('turning two-step off asks first; Keep it on changes nothing, Turn off does and says so', async () => {
    const onDisableTwoStep = vi.fn();
    const screen = await render(<AccountSecurity twoStep onDisableTwoStep={onDisableTwoStep} />);
    await screen.getByRole('button', { name: 'Turn off' }).click();
    const dialog = screen.getByRole('alertdialog', { name: 'Turn off two-step verification?' });
    await dialog.getByRole('button', { name: 'Keep it on' }).click();
    expect(onDisableTwoStep).not.toHaveBeenCalled();
    await screen.getByRole('button', { name: 'Turn off' }).click();
    await screen.getByRole('alertdialog').getByRole('button', { name: 'Turn off' }).click();
    expect(onDisableTwoStep).toHaveBeenCalledOnce();
    await expect.poll(() => toasted('Two-step verification is off')).toBe(true);
    await expect.element(screen.getByRole('button', { name: 'Turn on' })).toBeVisible();
  });

  test('each Sign out is named with its device, this device has none, and focus moves on to the next one, then the heading', async () => {
    const onSignOut = vi.fn();
    const screen = await render(<AccountSecurity onSignOut={onSignOut} />);
    expect(screen.getByRole('button', { name: /^Sign out of/ }).elements().map((e) => e.getAttribute('aria-label')))
      .toEqual(['Sign out of Safari on an iPhone', 'Sign out of Firefox on a Windows PC']);
    await expect.element(screen.getByText('This device')).toBeVisible();
    await screen.getByRole('button', { name: 'Sign out of Safari on an iPhone' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Sign out of Firefox on a Windows PC');
    await expect.poll(() => toasted('Signed out of Safari on an iPhone')).toBe(true);
    expect(screen.getByRole('button', { name: 'Sign out everywhere else' }).elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'Sign out of Firefox on a Windows PC' }).click();
    await expect.poll(() => latin(active().textContent)).toBe('Where you’re signed in');
    expect(onSignOut.mock.calls).toEqual([['d2'], ['d3']]);
  });

  test('a device signed out on its own stays signed out after Sign out everywhere else', async () => {
    const t = Date.now();
    const devices = ['d1', 'd2', 'd3', 'd4'].map((id, i) => ({ id, name: 'Device ' + id, place: 'Jakarta, Indonesia', lastActive: t - i * 3600_000, current: i === 0 }));
    const screen = await render(<AccountSecurity devices={devices} />);
    const others = () => screen.getByRole('button', { name: /^Sign out of/ }).elements().length;
    const before = others();
    await screen.getByRole('button', { name: /^Sign out of/ }).first().click();
    await expect.poll(others).toBe(before - 1);
    await screen.getByRole('button', { name: 'Sign out everywhere else' }).click();
    await expect.poll(others).toBe(0);
    await new Promise((r) => setTimeout(r, 50));
    expect(others()).toBe(0);
  });

  test('Sign out everywhere else ends every other session at once', async () => {
    const onSignOutOthers = vi.fn();
    const screen = await render(<AccountSecurity onSignOutOthers={onSignOutOthers} />);
    await screen.getByRole('button', { name: 'Sign out everywhere else' }).click();
    expect(onSignOutOthers).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: /^Sign out of/ }).elements()).toHaveLength(0);
    await expect.poll(() => toasted('Signed out of 2 other devices')).toBe(true);
    await expect.poll(() => latin(active().textContent)).toBe('Where you’re signed in');
  });

  test('deleting the account offers the data first, asks for the email, and a failure keeps the dialog open and says so', async () => {
    let fail = true;
    const onDeleteAccount = vi.fn(() => (fail ? Promise.reject(new Error('offline')) : Promise.resolve()));
    const screen = await render(<AccountSecurity email="ana@example.com" dataHref="#data" onDeleteAccount={onDeleteAccount} />);
    await expect.element(screen.getByRole('link', { name: 'Download your data' })).toHaveAttribute('href', '#data');
    await screen.getByRole('button', { name: 'Delete account' }).click();
    const dialog = screen.getByRole('alertdialog', { name: 'Delete your account?' });
    await dialog.getByRole('textbox').fill('ana@example.co');
    await expect.element(dialog.getByRole('button', { name: 'Delete my account' })).toHaveAttribute('aria-disabled', 'true');
    await dialog.getByRole('textbox').fill('ana@example.com');
    await dialog.getByRole('button', { name: 'Delete my account' }).click();
    await expect.poll(() => failure().map((e) => e.textContent)).toEqual(['Couldn’t delete your account. Try again.']);
    fail = false;
    await dialog.getByRole('button', { name: 'Delete my account' }).click();
    await expect.poll(() => latin(active().textContent)).toBe('Your account is deleted');
    expect([document.querySelectorAll('h1').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Your account is deleted']);
    expect(onDeleteAccount).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: 'Change password' }).elements()).toHaveLength(0);
  });

  test('while the devices load, their list is busy and named once, with no Sign out yet, and the rest of the page works', async () => {
    const screen = await render(<AccountSecurity loading />);
    const busy = document.querySelector('section[aria-labelledby="devices"] ul[aria-busy="true"]');
    expect(busy).not.toBeNull();
    await expect.element(screen.getByText('Loading where you’re signed in')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Sign out/ }).elements()).toHaveLength(0);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Two-step verification' })).toBeVisible();
  });

  test('a failed load of the devices says so in their place, and Try again calls onRetry', async () => {
    const onRetry = vi.fn();
    const screen = await render(<AccountSecurity loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 3, name: 'Couldn’t load where you’re signed in' })).toBeVisible();
    expect(screen.getByRole('button', { name: /^Sign out/ }).elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalled();
  });

  test('with deleteAfter the delete is scheduled: the dialog says the day, a banner says it with Keep my account, which takes focus and keeps it', async () => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const long = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' }).format(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
    let fail = true;
    const onDeleteAccount = vi.fn((_on?: string) => Promise.resolve());
    const onKeepAccount = vi.fn(() => (fail ? Promise.reject(new Error('offline')) : Promise.resolve()));
    const screen = await render(<SerupaProvider locale="en-GB"><AccountSecurity deleteAfter={14} plan="Pro" onDeleteAccount={onDeleteAccount} onKeepAccount={onKeepAccount} /></SerupaProvider>);
    expect(latin(document.body.textContent)).toContain('You have 14 days to change your mind.');
    expect(latin(document.body.textContent)).toContain('Your Pro plan stops renewing, so you won’t be charged again.');
    await screen.getByRole('button', { name: 'Delete account' }).click();
    expect(inDialog(new RegExp(`will be deleted for good on ${long}\\. Until then you can sign in and keep your account\\. Your Pro plan stops renewing`))).toBe(true);
    await screen.getByRole('alertdialog').getByRole('textbox').fill('ana@example.com');
    await screen.getByRole('alertdialog').getByRole('button', { name: 'Delete my account' }).click();
    await expect.poll(() => latin(active().textContent)).toBe('Keep my account');
    expect(onDeleteAccount.mock.calls).toEqual([[iso]]);
    await expect.element(screen.getByRole('button', { name: 'Keep my account' })).toHaveAccessibleDescription(`Your account will be deleted on ${long}`);
    expect(document.querySelector(`time[datetime="${iso}"]`)).not.toBeNull();
    // The page stays, and Delete account is gone until the account is kept.
    expect(document.querySelector('h1')?.textContent).toBe('Security');
    expect(screen.getByRole('button', { name: 'Delete account' }).elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'Keep my account' }).click();
    // A failure says so in the banner, where the button is, and the banner stays.
    await expect.element(screen.getByRole('status').filter({ hasText: 'Couldn’t keep your account. Try again.' })).toBeVisible();
    fail = false;
    await screen.getByRole('button', { name: 'Keep my account' }).click();
    await expect.poll(() => latin(active().textContent)).toBe('Security');
    await expect.poll(() => toasted('Your account won’t be deleted')).toBe(true);
    expect(screen.getByRole('button', { name: 'Keep my account' }).elements()).toHaveLength(0);
    await expect.element(screen.getByRole('button', { name: 'Delete account' })).toBeVisible();
    expect(onKeepAccount).toHaveBeenCalledTimes(2);
  });

  test('a delete already asked for opens with its banner, and the delete without deleteAfter still happens at once', async () => {
    const screen = await render(<SerupaProvider locale="en-GB"><AccountSecurity deletionDate="2026-11-28" /></SerupaProvider>);
    await expect.element(screen.getByRole('status').filter({ hasText: 'Your account will be deleted on 28 November 2026' })).toBeVisible();
    expect(latin(document.body.textContent)).toContain('You can still keep it.');
    expect(screen.getByRole('button', { name: 'Delete account' }).elements()).toHaveLength(0);
  });

  test('Escape closes the delete dialog and forgets a failure', async () => {
    const screen = await render(<AccountSecurity onDeleteAccount={() => Promise.reject(new Error('no'))} />);
    await screen.getByRole('button', { name: 'Delete account' }).click();
    await screen.getByRole('alertdialog').getByRole('textbox').fill('ana@example.com');
    await screen.getByRole('alertdialog').getByRole('button', { name: 'Delete my account' }).click();
    await expect.poll(() => failure().length).toBe(1);
    await userEvent.keyboard('{Escape}');
    await screen.getByRole('button', { name: 'Delete account' }).click();
    expect(failure()).toHaveLength(0);
  });

  test('counts follow the locale’s digits', async () => {
    const screen = await render(<SerupaProvider locale="ar-EG"><AccountSecurity /></SerupaProvider>);
    await screen.getByRole('button', { name: 'Sign out everywhere else' }).click();
    await expect.poll(() => [...document.querySelectorAll('li')].some((e) => e.textContent?.includes('Signed out of ٢ other devices'))).toBe(true);
  });
});

describe('Patterns/Account security: a second press while a request runs (Audit 5)', () => {
  test('Change password and Keep my account each send once', async () => {
    const onChangePassword = vi.fn(() => new Promise<void>(() => {}));
    const onKeepAccount = vi.fn(() => new Promise<void>(() => {}));
    const screen = await render(<AccountSecurity deletionDate="2030-01-01" onChangePassword={onChangePassword} onKeepAccount={onKeepAccount} />);
    await current().fill('old password');
    await next().fill('a much longer phrase');
    const press = (name: string) => { const b = screen.getByRole('button', { name }).element() as HTMLButtonElement; b.click(); b.click(); };
    press('Change password');
    press('Keep my account');
    await new Promise((r) => setTimeout(r, 50));
    expect([onChangePassword.mock.calls.length, onKeepAccount.mock.calls.length]).toEqual([1, 1]);
  });
});

describe('AccountSecurity: Gemini, 25 December, AUD-001', () => {
  const start = async (onEnableTwoStep: ReturnType<typeof vi.fn<() => Promise<void>>>) => {
    const screen = await render(<SerupaProvider locale="en-US"><AccountSecurity onEnableTwoStep={onEnableTwoStep} /></SerupaProvider>);
    await screen.getByRole('button', { name: 'Turn on' }).click();
    const dialog = screen.getByRole('dialog', { name: 'Turn on two-step verification' });
    await dialog.getByRole('textbox').first().click();
    await userEvent.keyboard('123456');
    await dialog.getByRole('button', { name: 'Turn on' }).click();
    await expect.poll(() => onEnableTwoStep.mock.calls.length).toBe(1);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelectorAll('dialog[open]').length).toBe(0);
    return screen;
  };
  test('setup closed while its code is checked stays closed when the check passes, and two-step is on', async () => {
    let pass!: () => void;
    const onEnableTwoStep = vi.fn(() => new Promise<void>((r) => { pass = r; }));
    const screen = await start(onEnableTwoStep);
    pass();
    await expect.poll(() => screen.getByRole('button', { name: 'Turn off' }).elements().length).toBe(1);
    expect(document.querySelectorAll('dialog[open]').length).toBe(0);
  });
  test('nor does a check that fails afterwards say anything', async () => {
    let fail!: () => void;
    const onEnableTwoStep = vi.fn(() => new Promise<void>((_, no) => { fail = () => no(new Error('wrong')); }));
    const screen = await start(onEnableTwoStep);
    fail();
    await new Promise((r) => setTimeout(r, 100));
    expect(document.querySelectorAll('dialog[open]').length).toBe(0);
    await screen.getByRole('button', { name: 'Turn on' }).click();
    await expect.poll(() => document.body.textContent).toContain('Turn on two-step verification');
    expect(document.body.textContent).not.toContain('That code didn’t work');
  });

  test('setup opened again while a closed round\'s code is still checked starts ready, not busy', async () => {
    let first!: () => void;
    const onEnableTwoStep = vi.fn(() => new Promise<void>((r) => { first = r; }));
    const screen = await render(<SerupaProvider locale="en-US"><AccountSecurity onEnableTwoStep={onEnableTwoStep} /></SerupaProvider>);
    await screen.getByRole('button', { name: 'Turn on' }).click();
    const dialog = screen.getByRole('dialog', { name: 'Turn on two-step verification' });
    await dialog.getByRole('textbox').first().click();
    await userEvent.keyboard('123456');
    await dialog.getByRole('button', { name: 'Turn on' }).click();
    await expect.poll(() => onEnableTwoStep.mock.calls.length).toBe(1);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelectorAll('dialog[open]').length).toBe(0);
    await screen.getByRole('button', { name: 'Turn on' }).click();
    const again = screen.getByRole('dialog', { name: 'Turn on two-step verification' });
    await expect.element(again.getByRole('button', { name: 'Turn on' })).not.toHaveAttribute('aria-busy', 'true');
    first();
  });

  test('a delete that fails after its dialog was closed says nothing when it opens again', async () => {
    let fail!: (e: Error) => void;
    const onDeleteAccount = vi.fn(() => new Promise<void>((_, r) => { fail = r; }));
    const screen = await render(<SerupaProvider locale="en-US"><AccountSecurity email="ana@example.com" onDeleteAccount={onDeleteAccount} /></SerupaProvider>);
    await screen.getByRole('button', { name: 'Delete account' }).click();
    const dialog = screen.getByRole('alertdialog', { name: 'Delete your account?' });
    await dialog.getByRole('textbox').fill('ana@example.com');
    await dialog.getByRole('button', { name: 'Delete my account' }).click();
    await expect.poll(() => onDeleteAccount.mock.calls.length).toBe(1);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelectorAll('dialog[open]').length).toBe(0);
    fail(new Error('offline'));
    await new Promise((r) => setTimeout(r, 40));
    await screen.getByRole('button', { name: 'Delete account' }).click();
    expect(screen.getByRole('alertdialog', { name: 'Delete your account?' }).element().textContent).not.toContain('Couldn’t delete your account');
  });

  test('a second press of Turn off, Sign out or Sign out everywhere else before the page changes sends once', async () => {
    const onDisableTwoStep = vi.fn(), onSignOut = vi.fn(), onSignOutOthers = vi.fn();
    const screen = await render(<SerupaProvider locale="en-US"><AccountSecurity twoStep onDisableTwoStep={onDisableTwoStep} onSignOut={onSignOut} onSignOutOthers={onSignOutOthers} /></SerupaProvider>);
    await screen.getByRole('button', { name: 'Turn off' }).click();
    const off = screen.getByRole('alertdialog').getByRole('button', { name: 'Turn off' }).element() as HTMLElement;
    off.click(); off.click();
    await expect.poll(() => screen.getByRole('button', { name: 'Turn on' }).elements().length).toBe(1);
    expect(onDisableTwoStep).toHaveBeenCalledTimes(1);
    const all = screen.getByRole('button', { name: 'Sign out everywhere else' }).element() as HTMLElement;
    all.click(); all.click();
    await expect.poll(() => onSignOutOthers.mock.calls.length).toBe(1);
    const again = await render(<SerupaProvider locale="en-US"><AccountSecurity onSignOut={onSignOut} /></SerupaProvider>);
    const one = again.getByRole('button', { name: 'Sign out of Safari on an iPhone' }).element() as HTMLElement;
    one.click(); one.click();
    await expect.poll(() => onSignOut.mock.calls.length).toBe(1);
    await new Promise((r) => setTimeout(r, 40));
    expect([onSignOut.mock.calls.length, onSignOutOthers.mock.calls.length]).toEqual([1, 1]);
  });
});
