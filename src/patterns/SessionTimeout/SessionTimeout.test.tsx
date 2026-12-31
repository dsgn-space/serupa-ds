import * as React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { Heading } from '../../components/Heading/Heading';
import { userEvent } from 'vitest/browser';
import { SessionTimeout, timeLeft } from './SessionTimeout';
const latin = (t: string | null | undefined) => (t ?? '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));

const active = () => document.activeElement as HTMLElement;
const said = () => latin([...document.querySelectorAll('[aria-live="polite"]')].map((e) => e.textContent || '').join(' '));
const KEY = 'serupa-test-session';
const WAIT = { timeout: 5000 };

afterEach(() => { window.sessionStorage.removeItem(KEY); });

// Session time-out (PT14): a warning well before the end, one action to stay, the time said at sensible steps, and
// nothing typed lost.
describe('Patterns/Session time-out', () => {
  test('each section heading is the size every pattern gives one (an h2 at lg), set by Heading, not a text class', async () => {
    await render(<SessionTimeout />);
    await render(<div id="probe-lg"><Heading level={2} size="lg">Probe</Heading></div>);
    const look = (h: Element) => { const c = getComputedStyle(h); return [c.fontSize, c.lineHeight, c.letterSpacing].join(' '); };
    const want = look(document.querySelector('#probe-lg h2')!);
    const h2s = [...document.querySelectorAll('h2')].filter((h) => !h.closest('#probe, #probe-lg, dialog'));
    expect(h2s.length).toBeGreaterThan(0);
    expect(h2s.map(look)).toEqual(h2s.map(() => want));
  });

  test('the title opens like every app page: the PageHeader h1, its size, and the line under it', async () => {
    await render(<SessionTimeout />);
    await render(<div id="probe"><Heading level={1}>Probe</Heading></div>);
    const h1 = document.querySelector('main h1')!;
    expect(h1.textContent).toBe('Contact support');
    expect(getComputedStyle(h1).fontSize).toBe(getComputedStyle(document.querySelector('#probe h1')!).fontSize);
    const ruled = (e: Element | null): boolean => !!e && e.tagName !== 'MAIN' && (getComputedStyle(e).borderBottomWidth !== '0px' || ruled(e.parentElement));
    expect(ruled(h1)).toBe(true);
  });

  test('the time left in words', () => {
    expect([timeLeft(120), timeLeft(90), timeLeft(61), timeLeft(45), timeLeft(1), timeLeft(0)])
      .toEqual(['2 minutes', '1 minute 30 seconds', '1 minute 1 second', '45 seconds', '1 second', '0 seconds']);
  });

  test('one main and one h1, the skip link first, and no warning while there is time', async () => {
    await render(<SessionTimeout />);
    expect([document.querySelectorAll('main').length, document.querySelectorAll('h1').length]).toEqual([1, 1]);
    expect(document.querySelector('dialog[open]')).toBeNull();
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('the warning opens before the end with "Stay signed in" focused, says the time once, and staying puts focus back', async () => {
    const onExtend = vi.fn();
    const screen = await render(<SessionTimeout duration={3} warnBefore={2} onExtend={onExtend} />);
    await screen.getByRole('textbox', { name: 'Message', exact: true }).click();
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('Stay signed in'), WAIT);
    await expect.element(screen.getByRole('alertdialog', { name: 'You’ll be signed out soon' })).toBeVisible();
    await vi.waitFor(() => expect(said()).toContain('You’ll be signed out in 2 seconds.'));
    await userEvent.keyboard('{Enter}');
    expect(onExtend).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(document.querySelector('dialog[open]')).toBeNull());
    await vi.waitFor(() => expect(said()).toContain('You’re still signed in.'));
    expect(active().tagName).toBe('TEXTAREA');
  });

  test('Escape keeps the session too', async () => {
    const onExtend = vi.fn();
    const screen = await render(<SessionTimeout duration={3} warnBefore={2} onExtend={onExtend} />);
    await expect.element(screen.getByRole('alertdialog'), WAIT).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(onExtend).toHaveBeenCalledTimes(1));
  });

  test('after the first warning, the time is said only at sensible steps (30 seconds), not every second', async () => {
    await render(<SessionTimeout duration={33} warnBefore={32} />);
    await vi.waitFor(() => expect(said()).toContain('30 seconds left.'), WAIT);
    expect(said()).not.toContain('31 seconds left.');
  });

  test('when it runs out, the signed-out page takes focus, and signing in again brings back what was typed', async () => {
    const onExpire = vi.fn();
    const screen = await render(<SessionTimeout duration={3} warnBefore={1} saveKey={KEY} onExpire={onExpire} />);
    await userEvent.fill(screen.getByRole('textbox', { name: 'Subject', exact: true }), 'Invoice is wrong');
    await userEvent.fill(screen.getByRole('textbox', { name: 'Message', exact: true }), 'Charged twice in May.');
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('You’ve been signed out'), WAIT);
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(JSON.parse(window.sessionStorage.getItem(KEY)!)).toEqual({ subject: 'Invoice is wrong', message: 'Charged twice in May.' });
    await screen.getByRole('button', { name: 'Sign in again' }).click();
    await expect.element(screen.getByRole('textbox', { name: 'Subject', exact: true })).toHaveValue('Invoice is wrong');
    await expect.element(screen.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue('Charged twice in May.');
  });

  test('typing keeps the session: no warning mid-sentence, and the server is told at most once per activityEvery', async () => {
    const onExtend = vi.fn();
    // The warning comes 3 seconds after each refresh: room for a slow runner between two keys, which come 0.7s apart and
    // refresh at most once a second (with 2 seconds, a Thai run on a busy runner saw the warning first).
    const screen = await render(<SessionTimeout duration={4} warnBefore={1} activityEvery={1} onExtend={onExtend} />);
    await screen.getByRole('textbox', { name: 'Message', exact: true }).click();
    for (let i = 0; i < 6; i++) {
      await userEvent.keyboard('a');
      await new Promise((r) => setTimeout(r, 700));
    }
    expect(document.querySelector('dialog[open]')).toBeNull();
    expect(active().tagName).toBe('TEXTAREA');
    expect(onExtend.mock.calls.length).toBeGreaterThanOrEqual(2);
    expect(onExtend.mock.calls.length).toBeLessThanOrEqual(5);
    await screen.unmount();
    // When the server refuses, typing doesn't hide the end: the warning still comes.
    const refused = vi.fn(() => Promise.reject(new Error('offline')));
    const again = await render(<SessionTimeout duration={4} warnBefore={1} activityEvery={1} onExtend={refused} />);
    await again.getByRole('textbox', { name: 'Message', exact: true }).click();
    await new Promise((r) => setTimeout(r, 1100));
    await userEvent.keyboard('a');
    await vi.waitFor(() => expect(refused).toHaveBeenCalled());
    await vi.waitFor(() => expect(document.querySelector('dialog[open]')).not.toBeNull(), WAIT);
  });

  test('a draft saved before a reload comes back', async () => {
    window.sessionStorage.setItem(KEY, JSON.stringify({ subject: 'Saved', message: 'Before the reload' }));
    const screen = await render(<SessionTimeout saveKey={KEY} />);
    await expect.element(screen.getByRole('textbox', { name: 'Subject', exact: true })).toHaveValue('Saved');
  });

  test('"Sign out" ends it at once and clears the draft from the computer; a refused extension lets it run out as warned', async () => {
    const onExpire = vi.fn();
    // The warning opens a second in and the session runs out well after it: on a busy runner a 4-second session ran
    // out before the fill, which then waited on a field that takes no typing.
    const first = await render(<SessionTimeout duration={30} warnBefore={29} saveKey={KEY} onExpire={onExpire} />);
    await userEvent.fill(first.getByRole('textbox', { name: 'Subject', exact: true }), 'Private');
    await first.getByRole('button', { name: 'Sign out' }).click(WAIT);
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('You’ve signed out'));
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(window.sessionStorage.getItem(KEY)).toBeNull();
    await first.getByRole('button', { name: 'Sign in again' }).click();
    await expect.element(first.getByRole('textbox', { name: 'Subject', exact: true })).toHaveValue('');
    await first.unmount();
    const onExtend = vi.fn(() => Promise.reject(new Error('offline')));
    const second = await render(<SessionTimeout duration={6} warnBefore={5} onExtend={onExtend} />);
    await second.getByRole('button', { name: 'Stay signed in' }).click(WAIT);
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('You’ve been signed out'), { timeout: 10000 });
  });

  test('"Stay signed in" answered only after the session ran out keeps it signed out: onExpire was already called', async () => {
    let settle = () => {};
    const onExpire = vi.fn();
    const onExtend = vi.fn(() => new Promise<void>((ok) => { settle = ok; }));
    const screen = await render(<SessionTimeout duration={3} warnBefore={2} onExtend={onExtend} onExpire={onExpire} />);
    await screen.getByRole('button', { name: 'Stay signed in' }).click(WAIT);
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('You’ve been signed out'), WAIT);
    settle();
    await new Promise((r) => setTimeout(r, 1500));
    expect([onExpire.mock.calls.length, !!screen.getByRole('heading', { name: 'You’ve been signed out' }).query()]).toEqual([1, true]);
  });

  test('"Stay signed in" is busy while the server answers; when it can\'t, the warning stays open and says so, and trying again works', async () => {
    let fail = true, settle = () => {};
    const onExtend = vi.fn(() => new Promise<void>((ok, no) => { settle = () => (fail ? no(new Error('offline')) : ok()); }));
    const screen = await render(<SessionTimeout duration={30} warnBefore={29} onExtend={onExtend} />);
    const stay = screen.getByRole('button', { name: 'Stay signed in' });
    await stay.click(WAIT);
    await expect.element(stay).toHaveAttribute('aria-busy', 'true');
    (stay.element() as HTMLButtonElement).click();
    expect(onExtend).toHaveBeenCalledTimes(1);
    settle();
    await expect.element(screen.getByRole('alertdialog').getByText('Couldn’t keep you signed in. Check your connection and try again.')).toBeVisible();
    await vi.waitFor(() => expect(said()).toContain('Couldn’t keep you signed in.'));
    expect(stay.element().hasAttribute('aria-busy')).toBe(false);
    fail = false;
    await stay.click();
    settle();
    await vi.waitFor(() => expect(document.querySelector('dialog[open]')).toBeNull());
  });

  test('drafts are kept for the tab only, never in localStorage, and only the subject and message', async () => {
    window.sessionStorage.setItem(KEY, JSON.stringify({ subject: 'Hi', message: 'There', password: 'hunter2' }));
    const screen = await render(<SessionTimeout saveKey={KEY} />);
    await userEvent.fill(screen.getByRole('textbox', { name: 'Message', exact: true }), 'There again');
    expect(JSON.parse(window.sessionStorage.getItem(KEY)!)).toEqual({ subject: 'Hi', message: 'There again' });
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  test('sending the message clears the draft once onSend resolves, and keeps it when onSend rejects; each outcome shows on screen', async () => {
    const refused = vi.fn(() => Promise.reject(new Error('offline')));
    const first = await render(<SessionTimeout saveKey={KEY} onSend={refused} />);
    await userEvent.fill(first.getByRole('textbox', { name: 'Subject', exact: true }), 'Refund');
    await userEvent.fill(first.getByRole('textbox', { name: 'Message', exact: true }), 'Charged twice');
    await first.getByRole('button', { name: 'Send message' }).click();
    await expect.element(first.getByRole('alert')).toHaveTextContent('The message wasn’t sent. What you typed is kept: try again.');
    expect(refused).toHaveBeenCalledWith({ subject: 'Refund', message: 'Charged twice' });
    expect((JSON.parse(window.sessionStorage.getItem(KEY)!) as { subject: string }).subject).toBe('Refund');
    await first.unmount();
    const onSend = vi.fn();
    const second = await render(<SessionTimeout saveKey={KEY} onSend={onSend} />);
    await expect.element(second.getByRole('textbox', { name: 'Subject', exact: true })).toHaveValue('Refund');
    await second.getByRole('button', { name: 'Send message' }).click();
    const sent = second.getByRole('status').filter({ hasText: 'Message sent' });
    await expect.element(sent).toBeVisible();
    expect(active()).toBe(sent.element());
    expect(onSend).toHaveBeenCalledWith({ subject: 'Refund', message: 'Charged twice' });
    expect(window.sessionStorage.getItem(KEY)).toBeNull();
    await expect.element(second.getByRole('textbox', { name: 'Subject', exact: true })).toHaveValue('');
  });

  test('an empty Subject or Message isn\'t sent: each says what\'s missing, and the first empty one takes focus', async () => {
    const onSend = vi.fn();
    const screen = await render(<SessionTimeout saveKey={KEY} onSend={onSend} />);
    await screen.getByRole('button', { name: 'Send message' }).click();
    expect(onSend).not.toHaveBeenCalled();
    await expect.element(screen.getByRole('textbox', { name: 'Subject', exact: true })).toHaveAccessibleDescription(/Enter a subject/);
    await expect.element(screen.getByRole('textbox', { name: 'Message', exact: true })).toHaveAccessibleDescription(/Enter your message/);
    expect(active()).toBe(screen.getByRole('textbox', { name: 'Subject', exact: true }).element());
    await userEvent.fill(screen.getByRole('textbox', { name: 'Subject', exact: true }), 'Refund');
    await expect.element(screen.getByRole('textbox', { name: 'Subject', exact: true })).not.toHaveAccessibleDescription(/Enter a subject/);
    await screen.getByRole('button', { name: 'Send message' }).click();
    expect(active()).toBe(screen.getByRole('textbox', { name: 'Message', exact: true }).element());
    expect(onSend).not.toHaveBeenCalled();
  });

  test('while the message is sending, a second press doesn\'t send it again', async () => {
    let done!: () => void;
    const onSend = vi.fn(() => new Promise<void>((r) => { done = r; }));
    const screen = await render(<SessionTimeout saveKey={KEY} onSend={onSend} />);
    await userEvent.fill(screen.getByRole('textbox', { name: 'Subject', exact: true }), 'Refund');
    await userEvent.fill(screen.getByRole('textbox', { name: 'Message', exact: true }), 'Charged twice');
    const button = screen.getByRole('button', { name: 'Send message' });
    await button.click();
    await expect.element(button).toHaveAttribute('aria-busy', 'true');
    // A second press while busy: a click (straight on the element, since the browser's own click waits for a busy
    // button to be ready) and Enter on the focused button.
    (button.element() as HTMLButtonElement).click();
    await userEvent.keyboard('{Enter}');
    expect(onSend).toHaveBeenCalledTimes(1);
    done();
    await expect.element(screen.getByText('Message sent. We’ll reply by email.')).toBeVisible();
    await expect.element(button).not.toHaveAttribute('aria-busy', 'true');
  });

  test('a storage that throws is ignored', async () => {
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    const screen = await render(<SessionTimeout saveKey={KEY} />);
    await userEvent.fill(screen.getByRole('textbox', { name: 'Subject', exact: true }), 'Kept in the page');
    await expect.element(screen.getByRole('textbox', { name: 'Subject', exact: true })).toHaveValue('Kept in the page');
    get.mockRestore();
    set.mockRestore();
  });

  test('counts follow the locale’s digits', async () => {
    expect(timeLeft(150, 'ar-EG')).toBe('٢ minutes ٣٠ seconds');
    expect(timeLeft(60)).toBe('1 minute');
  });
});

describe('Patterns/Session time-out: onExtend that is slow, throws or fails (bug hunt C50)', () => {
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  // Said in the warning itself, not anywhere on the page: the page's announcer can still hold the last failure when the
  // next warning comes (seen in Firefox, Cross-browser, 5 Dec). The announcer moves into an open modal, this warning
  // too, and keeps that text there until its next message replaces it a moment later, so its regions are left out.
  const failed = () => {
    const d = document.querySelector('[role="alertdialog"]')?.cloneNode(true) as Element | undefined;
    d?.querySelectorAll('[data-srp-announcer], [data-srp-announcer-assertive]').forEach((n) => n.remove());
    return !!d?.textContent.includes('Couldn’t keep you signed in');
  };

  test('Sign out while "Stay signed in" is still waiting stays signed out when onExtend answers', async () => {
    let answer: () => void = () => {}, asked = 0;
    const screen = await render(<SessionTimeout duration={30} warnBefore={29} onExtend={() => new Promise<void>((r) => { asked++; answer = r; })} />);
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('Stay signed in'), WAIT);
    await userEvent.keyboard('{Enter}');
    expect(asked).toBe(1);
    await screen.getByRole('button', { name: 'Sign out' }).click();
    await expect.element(screen.getByRole('button', { name: 'Sign in again' })).toBeVisible();
    answer();
    await wait(200);
    expect(document.body.textContent).toContain('You’ve signed out');
  });

  test('an onExtend that throws at once is asked again on the next activity', async () => {
    let calls = 0;
    await render(<SessionTimeout duration={100} warnBefore={10} activityEvery={0} onExtend={() => { calls++; if (calls === 1) throw new Error('offline'); }} />);
    window.addEventListener('error', (e) => e.preventDefault(), { once: true });
    await userEvent.keyboard('a');
    await wait(50);
    await userEvent.keyboard('b');
    await vi.waitFor(() => expect(calls).toBe(2), WAIT);
  });

  test('a failing onExtend is asked at most once every activityEvery seconds, not on every key', async () => {
    let calls = 0;
    await render(<SessionTimeout duration={100} warnBefore={10} activityEvery={1} onExtend={() => { calls++; return Promise.reject(new Error('offline')); }} />);
    await wait(1100);
    for (const k of 'abc') { await userEvent.keyboard(k); await wait(50); }
    expect(calls).toBe(1);
  });

  test('after a failed "Stay signed in" and signing in again, the next warning doesn\'t say it failed', async () => {
    const screen = await render(<SessionTimeout duration={3} warnBefore={2} onExtend={() => Promise.reject(new Error('offline'))} />);
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('Stay signed in'), WAIT);
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(failed()).toBe(true), WAIT);
    await screen.getByRole('button', { name: 'Sign in again' }).click();
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('Stay signed in'), WAIT);
    expect(failed()).toBe(false);
  });

  test('a "Stay signed in" that fails only after the session ran out and the person signed in again doesn\'t say it failed in the new session', async () => {
    let fail: () => void = () => {};
    const screen = await render(<SessionTimeout duration={3} warnBefore={2} onExtend={() => new Promise<void>((_, no) => { fail = () => no(new Error('offline')); })} />);
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('Stay signed in'), WAIT);
    await userEvent.keyboard('{Enter}');
    await screen.getByRole('button', { name: 'Sign in again' }).click();
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('Stay signed in'), WAIT);
    fail();
    await wait(100);
    expect(failed()).toBe(false);
  });
});

describe('SessionTimeout: Gemini, 24 December', () => {
  const sendThenSignOutAndIn = async (onSend: () => Promise<void>) => {
    const screen = await render(<SessionTimeout duration={30} warnBefore={29} saveKey={KEY} onSend={onSend} />);
    await userEvent.fill(screen.getByRole('textbox', { name: 'Subject', exact: true }), 'First');
    await userEvent.fill(screen.getByRole('textbox', { name: 'Message', exact: true }), 'Body');
    await screen.getByRole('button', { name: 'Send message' }).click();
    await screen.getByRole('button', { name: 'Sign out' }).click();
    await screen.getByRole('button', { name: 'Sign in again' }).click();
    await expect.element(screen.getByRole('textbox', { name: 'Subject', exact: true })).toBeVisible();
    return screen;
  };
  const settle = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  test('BUG-004: a message still sending at sign-out says nothing in the new session when it is sent', async () => {
    let finish: () => void = () => {};
    const screen = await sendThenSignOutAndIn(() => new Promise<void>((r) => { finish = r; }));
    expect(screen.getByRole('button', { name: 'Send message' }).element().getAttribute('aria-busy')).not.toBe('true');
    await userEvent.fill(screen.getByRole('textbox', { name: 'Subject', exact: true }), 'Second');
    finish();
    await settle();
    expect(document.body.textContent).not.toContain('Message sent.');
    expect((screen.getByRole('textbox', { name: 'Subject', exact: true }).element() as HTMLInputElement).value).toBe('Second');
  });
  test('BUG-004: nor when it fails', async () => {
    let fail: () => void = () => {};
    await sendThenSignOutAndIn(() => new Promise<void>((_, no) => { fail = () => no(new Error('offline')); }));
    fail();
    await settle();
    expect(document.body.textContent).not.toContain('The message wasn’t sent.');
  });
  test('BUG-005: two quick presses of Sign out sign out once', async () => {
    const onExpire = vi.fn();
    const screen = await render(<SessionTimeout duration={30} warnBefore={29} onExpire={onExpire} />);
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('Stay signed in'), WAIT);
    const out = screen.getByRole('button', { name: 'Sign out' }).element() as HTMLButtonElement;
    out.click();
    out.click();
    expect(onExpire).toHaveBeenCalledTimes(1);
  });
  test('hunt r3: what is typed while the message sends is kept once it has sent (nothing typed lost)', async () => {
    let done!: () => void;
    const onSend = vi.fn(() => new Promise<void>((r) => { done = r; }));
    const screen = await render(<SessionTimeout saveKey={KEY} onSend={onSend} />);
    await userEvent.fill(screen.getByRole('textbox', { name: 'Subject', exact: true }), 'Refund');
    await userEvent.fill(screen.getByRole('textbox', { name: 'Message', exact: true }), 'Charged twice');
    const button = screen.getByRole('button', { name: 'Send message' });
    await button.click();
    await expect.element(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(screen.getByRole('textbox', { name: 'Message', exact: true }));
    await userEvent.keyboard(' on 3 May');
    done();
    await expect.element(screen.getByText('Message sent. We’ll reply by email.')).toBeVisible();
    expect((screen.getByRole('textbox', { name: 'Message', exact: true }).element() as HTMLTextAreaElement).value).not.toBe('');
  });
});
