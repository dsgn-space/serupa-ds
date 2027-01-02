import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { TeamMembers, emailsIn, inviteProblem } from './TeamMembers';
import { SerupaProvider } from '../../internal/provider';
const latin = (t: string | null | undefined) => (t ?? '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));
// A name with its digits in Latin or Arabic-Indic, for a role query that runs in every locale.
const digits = (s: string) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\d/g, (d) => `[${d}${String.fromCharCode(0x660 + Number(d))}]`)}$`);

// A field's own error text, not the copy the polite live region may be saying at the same moment (announce.ts): both
// match getByText, and a locator that finds two fails.
const own = (text: string) => page.getByText(text).elements().filter((e) => !e.closest('[data-srp-announcer], [data-srp-announcer-assertive]'));
const shown = (text: string) => own(text).filter((e) => e.checkVisibility()).length;
const active = () => document.activeElement as HTMLElement;
const said = () => latin([...document.querySelectorAll('[aria-live]')].map((e) => e.textContent || '').join(' '));
// The toast that says text: its Undo has no aria-label (its words name it), its close button is "Dismiss".
const toastOf = (text: string) => [...document.querySelectorAll('li')].filter((e) => latin(e.textContent).includes(latin(text)) && e.querySelector('button[aria-label="Dismiss"]')).at(-1) as HTMLElement;

// Team members: role pickers named per member, removals and revokes with Undo that keep focus in the list, and an
// invite dialog that names each bad address and survives a failed send.
describe('Patterns/Team members', () => {
  test('addresses are split at commas, semicolons and new lines, once each; problems are named', () => {
    expect(emailsIn(' A@x.com, b@y.org;\nb@y.org  c@z.io ')).toEqual(['a@x.com', 'b@y.org', 'c@z.io']);
    expect(inviteProblem([], [])).toBe('Enter at least one email address.');
    expect(inviteProblem(['a@x.com', 'nope'], [])).toBe('This isn’t an email address: nope.');
    expect(inviteProblem(['no', 'pe@'], [])).toBe('These aren’t email addresses: no, pe@.');
    expect(inviteProblem(['a@x.com'], ['a@x.com'])).toBe('Already on the team or invited: a@x.com.');
    expect(inviteProblem(['a@x.com'], [])).toBeNull();
  });

  test('one main and h1, each role picker named with its member, the owner\'s row saying why it has none', async () => {
    const screen = await render(<TeamMembers />);
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Team']);
    expect(screen.getByRole('combobox').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Role for Budi Santoso', 'Role for Chen Wei', 'Role for Dewi Lestari']);
    await expect.element(screen.getByText('Owner', { exact: true })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Remove Ana Lima' }).elements()).toHaveLength(0);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('a changed role is stored and said', async () => {
    const onRoleChange = vi.fn();
    const screen = await render(<TeamMembers onRoleChange={onRoleChange} />);
    await screen.getByRole('combobox', { name: 'Role for Chen Wei' }).selectOptions('admin');
    expect(onRoleChange).toHaveBeenCalledWith('u3', 'admin');
    await expect.poll(said).toContain('Chen Wei is now an Admin');
    await screen.getByRole('combobox', { name: 'Role for Chen Wei' }).selectOptions('viewer');
    await expect.poll(said).toContain('Chen Wei is now a Viewer');
  });

  test('Remove takes the member out at once, focus goes to the next Remove, Undo brings them back; onRemove waits for the toast', async () => {
    const onRemove = vi.fn();
    const screen = await render(<TeamMembers onRemove={onRemove} />);
    await screen.getByRole('button', { name: 'Remove Chen Wei' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Remove Dewi Lestari');
    expect(screen.getByRole('heading', { level: 2, name: digits('Members (3)') }).elements()).toHaveLength(1);
    await page.elementLocator(toastOf('Removed Chen Wei')).getByRole('button', { name: 'Undo' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Remove Chen Wei');
    expect(onRemove).not.toHaveBeenCalled();
    await screen.getByRole('button', { name: 'Remove Dewi Lestari' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Remove Chen Wei');
    await page.elementLocator(toastOf('Removed Dewi Lestari')).getByRole('button', { name: 'Dismiss' }).click();
    await expect.poll(() => onRemove.mock.calls).toEqual([['u4']]);
  });

  test('removing the last member that can be removed moves focus to the heading, past the owner\'s row', async () => {
    const screen = await render(<TeamMembers />);
    for (const name of ['Dewi Lestari', 'Chen Wei', 'Budi Santoso']) await screen.getByRole('button', { name: `Remove ${name}` }).click();
    await expect.poll(() => active().tagName).toBe('H2');
  });

  test('an invite that answers after its dialog was closed leaves the next one open, with what is typed there', async () => {
    let done: () => void = () => {};
    const screen = await render(<TeamMembers onInvite={() => new Promise<void>((resolve) => { done = resolve; })} />);
    await screen.getByRole('button', { name: 'Invite members' }).click();
    await userEvent.type(screen.getByRole('dialog', { name: 'Invite members' }).getByRole('textbox', { name: /Email addresses/ }), 'rina@example.com');
    await screen.getByRole('dialog', { name: 'Invite members' }).getByRole('button', { name: 'Send invites' }).click();
    await userEvent.keyboard('{Escape}');
    await screen.getByRole('button', { name: 'Invite members' }).click();
    const box = screen.getByRole('dialog', { name: 'Invite members' }).getByRole('textbox', { name: /Email addresses/ });
    await userEvent.fill(box, 'joko@example.com');
    done();
    await new Promise((r) => setTimeout(r, 50));
    expect([screen.getByRole('dialog', { name: 'Invite members' }).elements().length, box.elements().map((e) => (e as HTMLTextAreaElement).value)]).toEqual([1, ['joko@example.com']]);
  });

  test('an invite revoked and then sent again is listed once, with the new role, and isn\'t revoked when the toast closes', async () => {
    const onRevoke = vi.fn(), onInvite = vi.fn();
    const screen = await render(<TeamMembers onRevoke={onRevoke} onInvite={onInvite} />);
    await screen.getByRole('button', { name: 'Revoke the invite to eko@example.com' }).click();
    await screen.getByRole('button', { name: 'Invite members' }).click();
    await screen.getByRole('textbox', { name: /^Email addresses/ }).fill('eko@example.com');
    await screen.getByRole('dialog').getByRole('combobox', { name: /^Role/ }).selectOptions('viewer');
    await screen.getByRole('button', { name: 'Send invites' }).click();
    await expect.poll(() => onInvite.mock.calls.length).toBe(1);
    await expect.element(screen.getByRole('heading', { level: 2, name: digits('Invites (1)') })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Revoke the invite to eko@example.com' }).elements()).toHaveLength(1);
    await page.elementLocator(toastOf('Revoked the invite to eko@example.com')).getByRole('button', { name: 'Dismiss' }).click();
    await expect.poll(() => toastOf('Revoked the invite to eko@example.com')).toBeUndefined();
    expect(onRevoke).not.toHaveBeenCalled();
  });

  test('revoking the last invite moves focus to the heading and says none are waiting; Resend is said in a toast', async () => {
    const onRevoke = vi.fn(), onResend = vi.fn();
    const screen = await render(<TeamMembers onRevoke={onRevoke} onResend={onResend} />);
    await screen.getByRole('button', { name: 'Resend the invite to eko@example.com' }).click();
    expect(onResend).toHaveBeenCalledWith('eko@example.com');
    await expect.poll(() => !!toastOf('Sent the invite to eko@example.com again')).toBe(true);
    await page.elementLocator(toastOf('Sent the invite to eko@example.com again')).getByRole('button', { name: 'Dismiss' }).click();
    await screen.getByRole('button', { name: 'Revoke the invite to eko@example.com' }).click();
    await expect.poll(() => latin(active().textContent)).toBe('Invites (0)');
    await expect.element(screen.getByText('No pending invites.')).toBeVisible();
    await page.elementLocator(toastOf('Revoked the invite to eko@example.com')).getByRole('button', { name: 'Dismiss' }).click();
    await expect.poll(() => onRevoke.mock.calls).toEqual([['eko@example.com']]);
  });

  test('revoking an invite moves focus to the next one\'s Revoke, and Undo brings it back', async () => {
    const screen = await render(<TeamMembers invites={[{ email: 'eko@example.com', role: 'member' }, { email: 'fay@example.com', role: 'viewer' }]} />);
    await screen.getByRole('button', { name: 'Revoke the invite to eko@example.com' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Revoke the invite to fay@example.com');
    await page.elementLocator(toastOf('Revoked the invite to eko@example.com')).getByRole('button', { name: 'Undo' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Revoke the invite to eko@example.com');
  });

  test('the invite form names bad and taken addresses and keeps them typed; good ones are invited with the role and listed', async () => {
    const onInvite = vi.fn();
    const screen = await render(<TeamMembers onInvite={onInvite} />);
    await screen.getByRole('button', { name: 'Invite members' }).click();
    const box = screen.getByRole('textbox', { name: /^Email addresses/ });
    await screen.getByRole('button', { name: 'Send invites' }).click();
    await expect.poll(() => shown('Enter at least one email address.')).toBe(1);
    await box.fill('fay@example.com, chen@example.com');
    await screen.getByRole('button', { name: 'Send invites' }).click();
    await expect.element(screen.getByText('Already on the team or invited: chen@example.com.')).toBeVisible();
    await expect.poll(() => active().tagName).toBe('TEXTAREA');
    await expect.element(box).toHaveValue('fay@example.com, chen@example.com');
    await box.fill('fay@example.com\ngus@example.com');
    await screen.getByRole('dialog').getByRole('combobox', { name: /^Role/ }).selectOptions('viewer');
    await expect.element(screen.getByText('Can only look.')).toBeVisible();
    await screen.getByRole('button', { name: 'Send invites' }).click();
    await expect.poll(() => onInvite.mock.calls).toEqual([[['fay@example.com', 'gus@example.com'], 'viewer']]);
    await expect.element(screen.getByRole('heading', { level: 2, name: digits('Invites (3)') })).toBeVisible();
    await expect.poll(() => !!toastOf('Invited 2 people')).toBe(true);
    expect(screen.getByRole('dialog').elements()).toHaveLength(0);
  });

  test('an invite that fails keeps the dialog open, says so and keeps the addresses; trying again sends it', async () => {
    let fail = true;
    const onInvite = vi.fn(() => (fail ? Promise.reject(new Error('offline')) : Promise.resolve()));
    const screen = await render(<TeamMembers onInvite={onInvite} />);
    await screen.getByRole('button', { name: 'Invite members' }).click();
    await screen.getByRole('textbox', { name: /^Email addresses/ }).fill('fay@example.com');
    await screen.getByRole('button', { name: 'Send invites' }).click();
    await expect.element(screen.getByRole('alert')).toHaveTextContent('Couldn’t send the invites. Try again.');
    await expect.element(screen.getByRole('textbox', { name: /^Email addresses/ })).toHaveValue('fay@example.com');
    fail = false;
    await screen.getByRole('button', { name: 'Send invites' }).click();
    await expect.poll(() => !!toastOf('Invited fay@example.com')).toBe(true);
    expect(onInvite).toHaveBeenCalledTimes(2);
  });

  test('closing the dialog forgets its problem', async () => {
    const screen = await render(<TeamMembers />);
    await screen.getByRole('button', { name: 'Invite members' }).click();
    await screen.getByRole('button', { name: 'Send invites' }).click();
    await expect.poll(() => shown('Enter at least one email address.')).toBe(1);
    await userEvent.keyboard('{Escape}');
    await screen.getByRole('button', { name: 'Invite members' }).click();
    // In the dialog: the page's polite live region moves into it and may still be saying the old problem for its
    // hold (announce.ts), so only the form's own text counts.
    await expect.element(screen.getByRole('dialog')).toBeVisible();
    expect(screen.getByRole('dialog').getByText('Enter at least one email address.').elements().filter((e) => !e.closest('[data-srp-announcer]'))).toHaveLength(0);
  });

  test('loading: one busy list named "Loading members", no rows yet; a failed load says so with Try again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<TeamMembers loading />);
    expect(document.querySelector('ul[aria-busy="true"]')).not.toBeNull();
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading members']);
    expect(screen.getByRole('combobox').elements()).toHaveLength(0);
    await screen.rerender(<TeamMembers loading loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load your team' })).toBeVisible();
    expect(screen.getByRole('progressbar').elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledOnce();
    await screen.rerender(<TeamMembers />);
    await expect.element(screen.getByRole('heading', { level: 2, name: digits('Members (4)') })).toBeVisible();
  });

  test('partly loaded: the members show, and the Invites card alone says it failed, with Try again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<TeamMembers invitesFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: digits('Members (4)') })).toBeVisible();
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Invites' })).toBeVisible();
    await expect.element(screen.getByRole('heading', { level: 3, name: 'Couldn’t load the invites' })).toBeVisible();
    expect(screen.getByText('No pending invites.').elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledOnce();
  });

  test('counts follow the locale’s digits', async () => {
    const bodyText = () => document.body.textContent ?? '';
    const screen = await render(<SerupaProvider locale="ar-EG"><TeamMembers /></SerupaProvider>);
    expect(bodyText()).toMatch(/Members \([٠-٩]+\)/);
    expect(bodyText()).toMatch(/Invites \([٠-٩]+\)/);
    await screen.getByRole('button', { name: 'Invite members' }).click();
    await screen.getByRole('textbox', { name: /^Email addresses/ }).fill('fay@example.com, gus@example.com');
    await screen.getByRole('button', { name: 'Send invites' }).click();
    await expect.poll(() => [...document.querySelectorAll('li')].some((e) => e.textContent?.includes('Invited ٢ people'))).toBe(true);
  });
});

// How many lines an element's text takes on screen.
const linesOf = (el: Element) => { const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top))).size; };

describe('TeamMembers on a phone', () => {
  test('on a phone, each member’s email stays on one line: the role and Remove go under it', async () => {
    await page.viewport(360, 720);
    try {
      await render(<TeamMembers />);
      for (const email of ['budi@example.com', 'chen@example.com', 'dewi@example.com']) { const e = [...document.querySelectorAll('li span')].find((s) => s.textContent === email)!; expect(linesOf(e), email).toBe(1); }
    } finally { await page.viewport(900, 700); }
  });
});

describe('TeamMembers (bug hunt, 24 December)', () => {
  describe('TeamMembers — send() lacks an in-flight guard, so double-clicking or resubmitting Send invites calls onInvite twice', () => {
    const latin = (t: string | null | undefined) => (t ?? '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));
    const toastOf = (text: string) => [...document.querySelectorAll('li')].filter((e) => latin(e.textContent).includes(latin(text)) && e.querySelector('button[aria-label="Dismiss"]')).at(-1) as HTMLElement;

    test('double-clicking Send invites or submitting while in flight calls onInvite only once', async () => {
      let finish!: () => void;
      const onInvite = vi.fn(() => new Promise<void>((r) => { finish = r; }));
      const screen = await render(<TeamMembers onInvite={onInvite} />);
      await screen.getByRole('button', { name: 'Invite members' }).click();
      await screen.getByRole('textbox', { name: /^Email addresses/ }).fill('fay@example.com');
      const sendBtn = screen.getByRole('button', { name: 'Send invites' }).element() as HTMLButtonElement;
      sendBtn.click();
      sendBtn.click();
      await expect.poll(() => !!finish).toBe(true);
      finish();
      await expect.poll(() => !!toastOf('Invited fay@example.com')).toBe(true);
      expect(onInvite).toHaveBeenCalledTimes(1);
    });

    test('submitting invite form again while send is in flight calls onInvite only once', async () => {
      let finish!: () => void;
      const onInvite = vi.fn(() => new Promise<void>((r) => { finish = r; }));
      const screen = await render(<TeamMembers onInvite={onInvite} />);
      await screen.getByRole('button', { name: 'Invite members' }).click();
      await screen.getByRole('textbox', { name: /^Email addresses/ }).fill('fay@example.com');
      await screen.getByRole('button', { name: 'Send invites' }).click();
      await expect.poll(() => !!finish).toBe(true);
      screen.getByRole('dialog').element().querySelector('form')!.requestSubmit();
      finish();
      await expect.poll(() => !!toastOf('Invited fay@example.com')).toBe(true);
      expect(onInvite).toHaveBeenCalledTimes(1);
    });
  });

  describe('TeamMembers — takeOut() does not guard against an already-removed key, so double-clicking Remove or Revoke fires callbacks twice', () => {
    test('double-clicking Remove calls onRemove only once when toasts close', async () => {
      const onRemove = vi.fn();
      const screen = await render(<TeamMembers onRemove={onRemove} />);
      const rem = screen.getByRole('button', { name: 'Remove Chen Wei' }).element() as HTMLButtonElement;
      rem.click();
      rem.click();
      await expect.poll(() => [...document.querySelectorAll('li')].filter((e) => e.textContent?.includes('Removed Chen Wei') && e.querySelector('button[aria-label="Dismiss"]')).length).toBeGreaterThanOrEqual(1);
      const remToasts = [...document.querySelectorAll('li')].filter((e) => e.textContent?.includes('Removed Chen Wei') && e.querySelector('button[aria-label="Dismiss"]'));
      for (const t of remToasts) await page.elementLocator(t).getByRole('button', { name: 'Dismiss' }).click();
      await expect.poll(() => onRemove.mock.calls.length).toBeGreaterThanOrEqual(1);
      expect(onRemove).toHaveBeenCalledTimes(1);
    });

    test('double-clicking Revoke calls onRevoke only once when toasts close', async () => {
      const onRevoke = vi.fn();
      const screen = await render(<TeamMembers onRevoke={onRevoke} />);
      const rev = screen.getByRole('button', { name: 'Revoke the invite to eko@example.com' }).element() as HTMLButtonElement;
      rev.click();
      rev.click();
      await expect.poll(() => [...document.querySelectorAll('li')].filter((e) => e.textContent?.includes('Revoked the invite to eko@example.com') && e.querySelector('button[aria-label="Dismiss"]')).length).toBeGreaterThanOrEqual(1);
      const revToasts = [...document.querySelectorAll('li')].filter((e) => e.textContent?.includes('Revoked the invite to eko@example.com') && e.querySelector('button[aria-label="Dismiss"]'));
      for (const t of revToasts) await page.elementLocator(t).getByRole('button', { name: 'Dismiss' }).click();
      await expect.poll(() => onRevoke.mock.calls.length).toBeGreaterThanOrEqual(1);
      expect(onRevoke).toHaveBeenCalledTimes(1);
    });
  });
});

describe('hunt r4 s5', () => {
  test('HUNT a role changed elsewhere after one changed here shows the new role from members', async () => {
    const base = [
      { id: 'u1', name: 'Ana Lima', email: 'ana@example.com', role: 'owner' as const, you: true },
      { id: 'u3', name: 'Chen Wei', email: 'chen@example.com', role: 'member' as const },
    ];
    const screen = await render(<TeamMembers members={base} />);
    await screen.getByRole('combobox', { name: 'Role for Chen Wei' }).selectOptions('admin');
    // The app stores it, then another admin makes Chen a viewer, and the list loads again.
    await screen.rerender(<TeamMembers members={[base[0]!, { ...base[1]!, role: 'admin' }]} />);
    await screen.rerender(<TeamMembers members={[base[0]!, { ...base[1]!, role: 'viewer' }]} />);
    await expect.element(screen.getByRole('combobox', { name: 'Role for Chen Wei' })).toHaveValue('viewer');
  });

  test('HUNT a member removed for good and added back later shows in the list again', async () => {
    const onRemove = vi.fn();
    const base = [
      { id: 'u1', name: 'Ana Lima', email: 'ana@example.com', role: 'owner' as const, you: true },
      { id: 'u3', name: 'Chen Wei', email: 'chen@example.com', role: 'member' as const },
    ];
    const screen = await render(<TeamMembers members={base} onRemove={onRemove} />);
    await screen.getByRole('button', { name: 'Remove Chen Wei' }).click();
    await page.elementLocator(toastOf('Removed Chen Wei')).getByRole('button', { name: 'Dismiss' }).click();
    await expect.poll(() => onRemove.mock.calls).toEqual([['u3']]);
    await screen.rerender(<TeamMembers members={[base[0]!]} onRemove={onRemove} />);
    // Chen joins again (the same account, so the same id).
    await screen.rerender(<TeamMembers members={base} onRemove={onRemove} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: digits('Members (2)') })).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Remove Chen Wei' })).toBeInTheDocument();
  });
});

test('a role changed here, stored, then changed back elsewhere shows the role members has now', async () => {
  const base = [
    { id: 'u1', name: 'Ana Lima', email: 'ana@example.com', role: 'owner' as const, you: true },
    { id: 'u3', name: 'Chen Wei', email: 'chen@example.com', role: 'member' as const },
  ];
  const screen = await render(<TeamMembers members={base} />);
  await screen.getByRole('combobox', { name: 'Role for Chen Wei' }).selectOptions('admin');
  await screen.rerender(<TeamMembers members={[base[0]!, { ...base[1]!, role: 'admin' }]} />);
  await screen.rerender(<TeamMembers members={[base[0]!, { ...base[1]!, role: 'member' }]} />);
  await expect.element(screen.getByRole('combobox', { name: 'Role for Chen Wei' })).toHaveValue('member');
});
