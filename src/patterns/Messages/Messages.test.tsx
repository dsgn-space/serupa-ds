import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Messages, lastLine, unreadWords, type Conversation } from './Messages';
import { announcerIdle } from '../../internal/announce';

const active = () => document.activeElement as HTMLElement;
const said = () => [...document.querySelectorAll('[data-srp-announcer], [data-srp-announcer-assertive]')].map((e) => e.textContent).join(' ');
const talks = (): Conversation[] => [
  { id: 'ana', name: 'Ana Lima', unread: 2, messages: [
    { id: 'a1', own: true, text: 'Ready?', at: '2025-03-04T09:12:00' },
    { id: 'a2', text: 'Nearly.', at: '2025-03-04T09:20:00' },
  ] },
  { id: 'budi', name: 'Budi Santoso', messages: [{ id: 'b1', text: 'Invoice sent.', at: '2025-03-03T16:02:00' }] },
];

// Messages: conversations named with who and how many unread, opening one reads it and moves focus to it, and a
// message that can't be sent says so and can be sent again.
describe('Patterns/Messages', () => {
  test('the unread count and the last line in words', () => {
    expect([unreadWords(0), unreadWords(undefined), unreadWords(3, 'en-US')]).toEqual(['', '', '3 unread']);
    expect(lastLine(talks()[0]!)).toBe('Nearly.');
    expect(lastLine({ id: 'x', name: 'X', messages: [{ id: 'm', own: true, text: 'Hi', at: '' }] })).toBe('You: Hi');
    expect(lastLine({ id: 'x', name: 'X', messages: [] })).toBe('No messages yet');
  });

  test('one main and h1, the skip link first, the conversations as a list under an h2 with unread in words', async () => {
    await page.viewport(1000, 800);
    const screen = await render(<Messages conversations={talks()} />);
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Messages']);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Conversations' })).toBeVisible();
    expect(screen.getByRole('link', { name: /Ana Lima/ }).element().textContent).toMatch(/unread/);
    expect(screen.getByRole('link', { name: /Budi Santoso/ }).element().textContent).not.toMatch(/unread/);
    // Nothing is open, so nothing is read before it's seen.
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Choose a conversation' })).toBeVisible();
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('opening a conversation reads it, says so to onOpen, shows it under an h2 named by the person, and moves focus there', async () => {
    await page.viewport(1000, 800);
    const onOpen = vi.fn();
    const screen = await render(<Messages conversations={talks()} onOpen={onOpen} />);
    await screen.getByRole('link', { name: /Ana Lima/ }).click();
    const heading = screen.getByRole('heading', { level: 2, name: 'Ana Lima' });
    await expect.poll(() => active()).toBe(heading.element());
    expect(onOpen).toHaveBeenCalledWith('ana');
    expect(screen.getByRole('link', { name: /Ana Lima/ }).element().textContent).not.toMatch(/unread/);
    expect(document.body.textContent).toContain('Nearly.');
    await expect.element(screen.getByRole('textbox', { name: 'Message to Ana Lima' })).toBeVisible();
  });

  test('sending shows the message at once and sends it to onSend', async () => {
    await page.viewport(1000, 800);
    const onSend = vi.fn(() => Promise.resolve());
    const screen = await render(<Messages conversations={talks()} defaultOpen="budi" onSend={onSend} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Message to Budi Santoso' }), 'Thanks!{Enter}');
    await expect.poll(() => onSend.mock.calls.length).toBe(1);
    expect(onSend).toHaveBeenCalledWith('budi', 'Thanks!');
    await expect.poll(() => screen.getByRole('link', { name: /Budi Santoso/ }).element().textContent).toContain('You: Thanks!');
    expect(document.body.textContent).not.toContain('Not sent');
  });

  test('a message that can\'t be sent says "Not sent" and is said once; Try again sends it again', async () => {
    await page.viewport(1000, 800);
    let ok = false;
    const onSend = vi.fn(() => (ok ? Promise.resolve() : Promise.reject(new Error('offline'))));
    const screen = await render(<Messages conversations={talks()} defaultOpen="budi" onSend={onSend} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Message to Budi Santoso' }), 'Hello{Enter}');
    await expect.poll(() => document.body.textContent).toContain('Not sent');
    await expect.poll(said).toContain('Your message wasn’t sent. Try again.');
    ok = true;
    await screen.getByRole('button', { name: /Try again/ }).click();
    await expect.poll(() => onSend.mock.calls.length).toBe(2);
    await expect.poll(() => document.body.textContent).not.toContain('Not sent');
  });

  test('searching narrows the list by name or last message, and no match says so', async () => {
    await page.viewport(1000, 800);
    const screen = await render(<Messages conversations={talks()} />);
    const search = screen.getByRole('searchbox', { name: 'Search conversations' });
    await search.fill('invoice');
    await expect.poll(() => screen.getByRole('link', { name: /Ana Lima/ }).elements().length).toBe(0);
    expect(screen.getByRole('link', { name: /Budi Santoso/ }).elements()).toHaveLength(1);
    await search.fill('zebra');
    await expect.element(screen.getByText('No results for “zebra”')).toBeVisible();
    await screen.getByRole('button', { name: /^Clear/ }).click();
    await expect.poll(() => screen.getByRole('link', { name: /Ana Lima/ }).elements().length).toBe(1);
  });

  test('a blank message isn\'t sent', async () => {
    await page.viewport(1000, 800);
    const onSend = vi.fn();
    const screen = await render(<Messages conversations={talks()} defaultOpen="budi" onSend={onSend} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Message to Budi Santoso' }), '   {Enter}');
    expect(onSend).not.toHaveBeenCalled();
  });

  test('on a phone one pane shows at a time; Back to conversations returns focus to the row it came from', async () => {
    await page.viewport(380, 800);
    const screen = await render(<Messages conversations={talks()} />);
    await screen.getByRole('link', { name: /Budi Santoso/ }).click();
    await expect.poll(() => active().textContent).toBe('Budi Santoso');
    expect(screen.getByRole('heading', { level: 2, name: 'Conversations' }).elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'Back to conversations' }).click();
    await expect.poll(() => active().id).toBe('conversation-budi');
    await page.viewport(1000, 800);
  });

  test('no conversations says so; loading names one placeholder; a failed load says so and Try again calls onRetry', async () => {
    const onRetry = vi.fn();
    const screen = await render(<Messages conversations={[]} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'No messages yet' })).toBeVisible();
    await screen.rerender(<Messages loading />);
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading conversations']);
    await screen.rerender(<Messages loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load your messages' })).toBeVisible();
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('on a phone the Back button\'s arrow lines up with the person under it', async () => {
    await page.viewport(380, 800);
    const screen = await render(<Messages conversations={talks()} />);
    await screen.getByRole('link', { name: /Budi Santoso/ }).click();
    // The conversation pane draws after the click: wait for it before measuring.
    await expect.element(screen.getByRole('button', { name: 'Back to conversations' })).toBeVisible();
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Budi Santoso' })).toBeVisible();
    const back = screen.getByRole('button', { name: 'Back to conversations' }).element() as HTMLElement;
    const icon = back.querySelector('svg, [aria-hidden="true"]')!;
    const name = screen.getByRole('heading', { level: 2, name: 'Budi Santoso' }).element().parentElement!.previousElementSibling!;   // their photo
    const rtl = getComputedStyle(back).direction === 'rtl';
    const a = icon.getBoundingClientRect(), b = name.getBoundingClientRect();
    expect(Math.abs(rtl ? a.right - b.right : a.left - b.left)).toBeLessThan(3);
  });

  test('messages are grouped by day, a run from one person names them once, and whether they are there is in words', async () => {
    const at = (d: string, h: string) => `2025-03-0${d}T${h}:00`;
    const screen = await render(<Messages defaultOpen="ana" conversations={[{ id: 'ana', name: 'Ana Lima', status: 'online', messages: [
      { id: '1', text: 'One', at: at('3', '09:00') }, { id: '2', text: 'Two', at: at('4', '09:00') }, { id: '3', text: 'Three', at: at('4', '09:01') }, { id: '4', own: true, text: 'Four', at: at('4', '09:02') },
    ] }]} />);
    const thread = screen.getByRole('region', { name: 'Ana Lima' });
    await expect.element(thread).toBeVisible();
    expect(thread.element().textContent).toContain('Active now');
    // A day above each group, in the reader's language (the locale runs have the browser in ar-EG and ja).
    const dayName = (d: number) => new Intl.DateTimeFormat(navigator.language, { dateStyle: 'medium' }).format(new Date(2025, 2, d));
    expect([dayName(3), dayName(4)].map((day) => thread.getByText(day, { exact: true }).elements().length)).toEqual([1, 1]);
    expect(thread.getByText('AL', { exact: true }).elements()).toHaveLength(3);   // the header's, and one for each run
  });

  test('the conversations the app passes once loading ends are shown', async () => {
    const chat = { id: 'zed', name: 'Zed Quinn', messages: [{ id: 'z1', text: 'Hello there', at: '2025-03-04T09:00:00' }] };
    const screen = await render(<Messages loading conversations={[]} />);
    await screen.rerender(<Messages conversations={[chat]} />);
    await expect.element(screen.getByRole('link', { name: /Zed Quinn/ })).toBeVisible();
  });
});

describe('Messages (bug hunt, 19 December)', () => {
  test('switching conversations clears the previous conversation draft in ChatComposer', async () => {
    await page.viewport(1000, 800);
    const screen = await render(<Messages conversations={talks()} defaultOpen="ana" />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Message to Ana Lima' }), 'Secret for Ana only');
    await screen.getByRole('link', { name: /Budi Santoso/ }).click();
    await expect.element(screen.getByRole('textbox', { name: 'Message to Budi Santoso' })).toHaveValue('');
  });

  test('double-clicking Try again on a failed message sends only once', async () => {
    await page.viewport(1000, 800);
    const onSend = vi.fn(() => Promise.reject(new Error('offline')));
    const screen = await render(<Messages conversations={talks()} defaultOpen="budi" onSend={onSend} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Message to Budi Santoso' }), 'Hello{Enter}');
    await expect.poll(() => document.body.textContent).toContain('Not sent');
    const retry = screen.getByRole('button', { name: /Try again/ }).element() as HTMLButtonElement;
    retry.click();
    retry.click();
    await expect.poll(() => onSend.mock.calls.length).toBeGreaterThanOrEqual(2);
    expect(onSend).toHaveBeenCalledTimes(2);
  });

  test('a send that fails after the person has left the screen says nothing', async () => {
    await page.viewport(1000, 800);
    let fail = (): void => {};
    const onSend = vi.fn(() => new Promise<void>((_, no) => { fail = () => no(new Error('offline')); }));
    const screen = await render(<Messages conversations={talks()} defaultOpen="budi" onSend={onSend} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Message to Budi Santoso' }), 'Hello{Enter}');
    await expect.poll(() => onSend.mock.calls.length).toBe(1);
    await screen.unmount();
    fail();
    await new Promise((next) => setTimeout(next, 0));   // the failed send's answer runs to its end
    await expect.poll(announcerIdle).toBe(true);
    expect(said()).not.toContain('wasn’t sent');
  });
});

describe('hunt r4', () => {
  test('hunt r4: a new message passed in conversations while the conversation is open shows in it (the guide: pass new conversations as they arrive)', async () => {
    await page.viewport(1000, 800);
    const first = talks();
    const screen = await render(<Messages conversations={first} defaultOpen="ana" />);
    await expect.element(screen.getByRole('log').getByText('Nearly.')).toBeVisible();
    const next = first.map((c) => (c.id === 'ana' ? { ...c, messages: [...c.messages, { id: 'a3', text: 'Could you look at the forms?', at: '2025-03-04T09:21:00' }] } : c));
    await screen.rerender(<Messages conversations={next} defaultOpen="ana" />);
    await expect.element(screen.getByRole('log').getByText('Could you look at the forms?')).toBeVisible();
  });

  test('a message sent here shows once when the app passes its own copy of it, and a read conversation stays read', async () => {
    await page.viewport(1000, 800);
    const first = talks();
    const screen = await render(<Messages conversations={first} onSend={() => Promise.resolve()} />);
    await screen.getByRole('link', { name: /Ana Lima/ }).click();
    await screen.getByRole('link', { name: /Budi Santoso/ }).click();
    await userEvent.type(screen.getByRole('textbox', { name: 'Message to Budi Santoso' }), 'Thanks!{Enter}');
    await expect.poll(() => screen.getByRole('log').getByText('Thanks!').elements().length).toBe(1);
    const next = first.map((c) => (c.id === 'budi' ? { ...c, messages: [...c.messages, { id: 'b2', own: true, text: 'Thanks!', at: new Date().toISOString() }] } : c));
    await screen.rerender(<Messages conversations={next} onSend={() => Promise.resolve()} />);
    await expect.poll(() => screen.getByRole('log').getByText('Thanks!').elements().length).toBe(1);
    expect(screen.getByRole('link', { name: /Ana Lima/ }).element().textContent).not.toContain('unread');
  });
});
