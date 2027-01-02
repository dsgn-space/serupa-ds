import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { announcerIdle } from '../../internal/announce';
import { AuthCard } from './AuthCard';

const active = () => document.activeElement as HTMLElement;
const said = () => [...document.querySelectorAll('[aria-live="polite"]')].map((e) => e.textContent || '').join(' ');
const later = <T,>(value: T) => new Promise<T>((resolve) => { window.setTimeout(() => resolve(value), 50); });

// Auth card (BL9): the sign-in card as a block, for an app's own page. The Sign-in pattern's tests cover the steps in
// detail (src/patterns/SignIn); these cover what a page placing the card sets: async checks, no code step, its heading
// level and its words.
describe('Blocks/Auth card', () => {
  test('Back while a code is being checked: the old check\'s answer doesn\'t sign in from the first step (hunt 4)', async () => {
    let pass = () => {};
    const signedIn = vi.fn();
    await render(<AuthCard start="code" check={() => true} verify={() => new Promise<boolean>((ok) => { pass = () => ok(true); })} onSignedIn={signedIn} forgotHref="#" />);
    await userEvent.fill(page.getByRole('textbox', { name: 'Code' }), '123456');
    await userEvent.click(page.getByRole('button', { name: 'Verify' }));
    await userEvent.click(page.getByRole('button', { name: 'Back to email and password' }));
    await expect.element(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    pass();
    await new Promise((r) => setTimeout(r, 50));
    expect(signedIn).not.toHaveBeenCalled();
    await expect.element(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  });

  test('under a page’s h1: the card is a region named by its h2, and the error summary heading is an h3', async () => {
    await render(<><h1>Acme</h1><AuthCard headingLevel={2} check={() => true} forgotHref="/forgot" /></>);
    await expect.element(page.getByRole('region', { name: 'Sign in' })).toBeVisible();
    await expect.element(page.getByRole('heading', { level: 2, name: 'Sign in' })).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Sign in' }));
    expect(active().getAttribute('data-component')).toBe('error-summary');
    expect(active().querySelector('h3')).not.toBe(null);
    await expect.element(page.getByRole('link', { name: 'Forgot your password?' })).toHaveAttribute('href', '/forgot');
  });

  test('an async check: the button shows it’s working, a wrong answer says so on the password, and a right one moves on', async () => {
    const check = vi.fn((_: string, password: string) => later(password === 'right'));
    await render(<AuthCard check={check} verify={() => true} forgotHref="#" />);
    await userEvent.fill(page.getByRole('textbox', { name: 'Email' }), 'ada@example.com');
    await userEvent.fill(page.getByLabelText('Password', { exact: true }), 'nope');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => active().textContent).toContain('The email or password is not right');
    await userEvent.fill(page.getByLabelText('Password', { exact: true }), 'right');
    await userEvent.click(page.getByRole('button', { name: 'Sign in' }));
    await expect.poll(() => [active().tagName, active().textContent]).toEqual(['H1', 'Enter your sign-in code']);
    expect(check).toHaveBeenLastCalledWith('ada@example.com', 'right');
  });

  test('a check that fails (the network, not the password) ends the working state and stays on the step', async () => {
    let fail = () => {};
    const check = vi.fn(() => new Promise<boolean>((_, no) => { fail = () => no(new Error('offline')); }));
    const view = await render(<AuthCard check={check} verify={() => true} forgotHref="#" />);
    await userEvent.fill(page.getByRole('textbox', { name: 'Email' }), 'ada@example.com');
    await userEvent.fill(page.getByLabelText('Password', { exact: true }), 'right');
    await userEvent.click(page.getByRole('button', { name: 'Sign in' }));
    await expect.element(page.getByRole('button', { name: 'Sign in' })).toHaveAttribute('aria-busy', 'true');
    fail();
    await expect.poll(() => page.getByRole('button', { name: 'Sign in' }).element().getAttribute('aria-busy')).not.toBe('true');
    await expect.element(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await expect.element(view.locator.getByText('Couldn’t check that. Check your connection and try again.')).toBeVisible();
    await expect.poll(said).toContain('Couldn’t check that');
    expect(check).toHaveBeenCalledTimes(1);
  });

  test('a second wrong password takes focus to the summary again, so it is said again (GR148)', async () => {
    await render(<AuthCard check={() => false} verify={() => true} forgotHref="#" />);
    await userEvent.fill(page.getByRole('textbox', { name: 'Email' }), 'ada@example.com');
    await userEvent.fill(page.getByLabelText('Password', { exact: true }), 'nope');
    await userEvent.click(page.getByRole('button', { name: 'Sign in' }));
    await expect.poll(() => active().getAttribute('data-component')).toBe('error-summary');
    await userEvent.fill(page.getByLabelText('Password', { exact: true }), 'still nope');
    await userEvent.click(page.getByRole('button', { name: 'Sign in' }));
    await expect.poll(() => active().getAttribute('data-component')).toBe('error-summary');
    expect(active().textContent).toContain('The email or password is not right');
  });

  test('a code check that fails says so under Verify, and the next try clears it (GR149)', async () => {
    const verify = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(true);
    const view = await render(<AuthCard check={() => true} verify={verify} forgotHref="#" start="code" />);
    await userEvent.click(page.getByRole('textbox').first());
    await userEvent.keyboard('123456');
    await userEvent.click(page.getByRole('button', { name: 'Verify' }));
    await expect.element(view.locator.getByText('Couldn’t check that. Check your connection and try again.')).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Verify' }));
    await expect.poll(() => [active().tagName, active().textContent]).toEqual(['H1', 'You’re signed in']);
    expect(verify).toHaveBeenCalledTimes(2);
  });

  test('without verify there is no code step: a right password ends on done, and onSignedIn runs once', async () => {
    const onSignedIn = vi.fn();
    await render(<AuthCard check={() => true} onSignedIn={onSignedIn} forgotHref="#" doneHref="/home" />);
    await userEvent.fill(page.getByRole('textbox', { name: 'Email' }), 'ada@example.com');
    await userEvent.fill(page.getByLabelText('Password', { exact: true }), 'x');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => [active().tagName, active().textContent]).toEqual(['H1', 'You’re signed in']);
    expect(onSignedIn).toHaveBeenCalledTimes(1);
    await expect.element(page.getByRole('link', { name: 'Go to your dashboard' })).toHaveAttribute('href', '/home');
  });

  test('Send a new code asks the app each time', async () => {
    const onResend = vi.fn();
    await render(<AuthCard start="code" check={() => true} verify={() => true} onResend={onResend} forgotHref="#" />);
    await userEvent.click(page.getByRole('button', { name: 'Send a new code' }));
    await userEvent.click(page.getByRole('button', { name: 'Send a new code' }));
    expect(onResend).toHaveBeenCalledTimes(2);
    await expect.element(page.getByText('We sent a new code to your phone. It works for 10 minutes.')).toBeVisible();
  });

  test('a new code that takes a while: the button is busy until it settles, and a failure says the code didn’t go', async () => {
    let fail = true, settle = () => {};
    // The card's own status region, under the button (the page's shared announcer is one too).
    const status = () => document.querySelector('section [role="status"]') as HTMLElement;
    const onResend = vi.fn(() => new Promise<void>((ok, no) => { settle = () => (fail ? no(new Error('offline')) : ok()); }));
    await render(<AuthCard start="code" check={() => true} verify={() => true} onResend={onResend} forgotHref="#" />);
    const button = page.getByRole('button', { name: 'Send a new code' });
    await userEvent.click(button);
    await expect.element(button).toHaveAttribute('aria-busy', 'true');
    (button.element() as HTMLButtonElement).click();
    expect(onResend).toHaveBeenCalledTimes(1);
    settle();
    await expect.poll(() => status().textContent).toBe('Couldn’t send a new code. Check your connection and try again.');
    fail = false;
    await userEvent.click(button);
    settle();
    await expect.poll(() => status().textContent).toBe('We sent a new code to your phone. It works for 10 minutes.');
    expect(onResend).toHaveBeenCalledTimes(2);
  });

  test('the code step has a way back to the email and password, which keeps the email and puts focus on the heading', async () => {
    await render(<AuthCard check={() => true} verify={() => true} forgotHref="#" />);
    await userEvent.fill(page.getByRole('textbox', { name: 'Email' }), 'ada@example.com');
    await userEvent.fill(page.getByLabelText('Password', { exact: true }), 'right');
    await userEvent.keyboard('{Enter}');
    await expect.element(page.getByRole('heading', { name: 'Enter your sign-in code' })).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Back to email and password' }));
    await expect.poll(() => active().textContent).toBe('Sign in');
    expect([active().tagName, (page.getByRole('textbox', { name: 'Email' }).element() as HTMLInputElement).value, (page.getByLabelText('Password', { exact: true }).element() as HTMLInputElement).value]).toEqual(['H1', 'ada@example.com', '']);
  });

  test('a second wrong code is said again, though the words under the field are the same', async () => {
    await render(<AuthCard start="code" idPrefix="again" check={() => true} verify={() => false} forgotHref="#" />);
    const region = document.querySelector('[data-srp-announcer]') as HTMLElement;
    await userEvent.click(document.getElementById('again-code') as HTMLElement);
    await userEvent.keyboard('111111');
    await userEvent.click(page.getByRole('button', { name: 'Verify' }));
    await expect.poll(() => region.textContent).toContain('That code is not right');
    await expect.poll(announcerIdle).toBe(true);
    const heard: string[] = [];
    const watch = new MutationObserver(() => heard.push(region.textContent || ''));
    watch.observe(region, { childList: true, characterData: true, subtree: true });
    await userEvent.click(page.getByRole('button', { name: 'Verify' }));
    await expect.poll(() => heard.at(-1)).toContain('That code is not right');
    watch.disconnect();
  });

  test('every word can be given in the page language, the errors too', async () => {
    await render(<AuthCard check={() => true} forgotHref="#" labels={{ title: 'Masuk', email: 'Email', password: 'Kata sandi', signIn: 'Masuk', forgot: 'Lupa kata sandi?', emailMissing: 'Isi alamat email Anda', passwordMissing: 'Isi kata sandi Anda' }} />);
    await expect.element(page.getByRole('heading', { name: 'Masuk' })).toBeVisible();
    await expect.element(page.getByRole('link', { name: 'Lupa kata sandi?' })).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'Masuk' }));
    expect([...active().querySelectorAll('a')].map((a) => a.textContent)).toEqual(['Isi alamat email Anda', 'Isi kata sandi Anda']);
  });
});

describe('AuthCard: bare', () => {
  test('bare has no edge and no padding of its own, and a larger title; the section keeps its name', async () => {
    const look = () => {
      const c = getComputedStyle(page.getByRole('region', { name: 'Sign in' }).element());
      return [c.borderTopWidth, c.paddingLeft].map(parseFloat).every((n) => n === 0);
    };
    const size = () => parseFloat(getComputedStyle(page.getByRole('heading', { name: 'Sign in' }).element()).fontSize);
    const screen = await render(<AuthCard check={() => true} forgotHref="#" />);
    expect(look()).toBe(false);
    const inCard = size();
    await screen.rerender(<AuthCard bare check={() => true} forgotHref="#" />);
    expect(look()).toBe(true);
    expect(size()).toBeGreaterThan(inCard);
  });
});

describe('AuthCard: Gemini, 24 December, AUD-002', () => {
  test('a new code still on its way at Back leaves the next round idle and says nothing when it comes', async () => {
    let finishResend!: () => void;
    const onResend = vi.fn(() => new Promise<void>((ok) => { finishResend = ok; }));
    await render(<AuthCard start="code" defaultEmail="ada@example.com" check={() => true} verify={() => true} onResend={onResend} forgotHref="#" />);
    await userEvent.click(page.getByRole('button', { name: 'Send a new code' }));
    await expect.element(page.getByRole('button', { name: 'Send a new code' })).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(page.getByRole('button', { name: 'Back to email and password' }));
    await userEvent.fill(page.getByLabelText('Password', { exact: true }), 'right');
    await userEvent.click(page.getByRole('button', { name: 'Sign in' }));
    await expect.element(page.getByRole('heading', { name: 'Enter your sign-in code' })).toBeVisible();
    expect(page.getByRole('button', { name: 'Send a new code' }).element().getAttribute('aria-busy')).toBeNull();
    finishResend();
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    expect(document.querySelector('section [role="status"]')?.textContent || '').toBe('');
  });
});

describe('AuthCard: a double press checks once, and an answer after it has gone does nothing', () => {
  test('two quick presses of Sign in call check once, and two of Verify call verify once', async () => {
    let answerCheck!: (ok: boolean) => void;
    const check = vi.fn(() => new Promise<boolean>((done) => { answerCheck = done; }));
    const verify = vi.fn(() => new Promise<boolean>(() => {}));
    await render(<AuthCard defaultEmail="ada@example.com" defaultPassword="secret" check={check} verify={verify} forgotHref="#" />);
    const twice = (name: string) => { const b = page.getByRole('button', { name }).element() as HTMLButtonElement; b.click(); b.click(); };
    twice('Sign in');
    expect(check).toHaveBeenCalledTimes(1);
    answerCheck(true);
    await userEvent.fill(page.getByRole('textbox', { name: 'Code' }), '123456');
    twice('Verify');
    expect(verify).toHaveBeenCalledTimes(1);
  });

  test('a card gone before check answers neither signs in nor says anything', async () => {
    let answerCheck!: (ok: boolean) => void;
    const onSignedIn = vi.fn();
    const screen = await render(<AuthCard defaultEmail="ada@example.com" defaultPassword="secret" check={() => new Promise<boolean>((done) => { answerCheck = done; })} onSignedIn={onSignedIn} forgotHref="#" />);
    await userEvent.click(page.getByRole('button', { name: 'Sign in' }));
    await screen.unmount();
    answerCheck(true);
    await new Promise((done) => setTimeout(done, 50));
    expect(onSignedIn).not.toHaveBeenCalled();
  });
});
