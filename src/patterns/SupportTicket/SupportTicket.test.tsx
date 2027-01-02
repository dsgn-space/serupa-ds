import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { SupportTicket, replyProblem, type Ticket } from './SupportTicket';

const active = () => document.activeElement as HTMLElement;
const alertText = () => [...document.querySelectorAll('[role="alert"]')].map((e) => e.textContent).join(' ');
const described = (el: Element) => (el.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
const ticket: Ticket = {
  reference: 'SR-1', subject: 'Refund missing', state: 'waiting', opened: '2026-02-10T09:12:00Z', priority: 'Normal',
  messages: [
    { id: 'a', from: 'you', body: 'Where is my refund?', at: '2026-02-10T09:12:00Z' },
    { id: 'b', from: 'Rina Wijaya', body: 'Send a photo, please.', at: '2026-02-10T13:40:00Z' },
  ],
};

// Support ticket: where it's got to in words, the conversation as a list of articles named by who wrote them, a reply
// that's checked and sent, and Mark as solved and Reopen moving focus to what replaced them.
describe('Patterns/Support ticket', () => {
  test('what\'s wrong with a reply', () => {
    expect(replyProblem('Here it is', [])).toBeNull();
    expect(replyProblem('  ', [new File(['x'], 'a.png')])).toBeNull();
    expect(replyProblem(' ', [])).toBe('Write a reply, or add a file.');
    expect(replyProblem('x'.repeat(4001), [])).toBe('Shorten your reply to 4000 characters.');
  });

  test('one main and h1, the skip link first, where it\'s got to in words, and the conversation as named articles', async () => {
    const screen = await render(<SupportTicket ticket={ticket} />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
    expect([document.querySelectorAll('main').length, document.querySelector('h1')?.textContent]).toEqual([1, 'Refund missing']);
    expect(document.body.textContent).toContain('Waiting for you');
    expect(screen.getByRole('article').elements()).toHaveLength(2);
    expect(screen.getByRole('article').elements()[1]!.getAttribute('aria-labelledby')).toBe('msg-b');
    expect(document.getElementById('msg-b')?.textContent).toMatch(/^Rina WijayaSupport, /);
    // Yours says "You" once (the name), then the time in the locale's own form: not "You You, …" or "You Support, …".
    expect(document.getElementById('msg-a')?.textContent).toMatch(/^You(?!\s|,|You|Support)\S/);
  });

  test('an empty reply is named next to the box, which takes focus', async () => {
    const onReply = vi.fn();
    const screen = await render(<SupportTicket ticket={ticket} onReply={onReply} />);
    await screen.getByRole('button', { name: 'Send reply' }).click();
    await expect.poll(() => active().id).toBe('ticket-reply');
    expect(described(active())).toContain('Write a reply, or add a file.');
    expect(onReply).not.toHaveBeenCalled();
  });

  test('a reply that fails says so and keeps the words; sent, it joins the list and the state goes back to Open', async () => {
    const onReply = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined);
    const screen = await render(<SupportTicket ticket={ticket} onReply={onReply} />);
    await screen.getByRole('textbox', { name: /^Your reply/ }).fill(' Photo attached. ');
    await userEvent.upload(document.getElementById('ticket-files') as HTMLInputElement, [new File(['x'], 'statement.png', { type: 'image/png' })]);
    await screen.getByRole('button', { name: 'Send reply' }).click();
    await expect.poll(alertText).toContain('Couldn’t send your reply.');
    expect((document.getElementById('ticket-reply') as HTMLTextAreaElement).value).toBe(' Photo attached. ');
    await screen.getByRole('button', { name: 'Send reply' }).click();
    await expect.poll(() => screen.getByRole('article').elements()).toHaveLength(3);
    expect(onReply).toHaveBeenLastCalledWith({ body: 'Photo attached.', files: [expect.objectContaining({ name: 'statement.png' })] });
    expect(document.body.textContent).toContain('statement.png');
    expect(screen.getByText('Open', { exact: true }).elements()).toHaveLength(1);
    expect((document.getElementById('ticket-reply') as HTMLTextAreaElement).value).toBe('');
  });

  test('files attach as chips that come off again; a wrong kind, a big one or one too many is said by the box', async () => {
    const screen = await render(<SupportTicket ticket={ticket} />);
    const input = document.getElementById('ticket-files') as HTMLInputElement;
    const png = (n: string, bytes = 1) => new File([new Uint8Array(bytes)], n, { type: 'image/png' });
    await userEvent.upload(input, [png('a.png')]);
    await expect.poll(() => screen.getByRole('list', { name: 'Files to send' }).element().textContent).toContain('a.png');
    await userEvent.upload(input, [png('b.png'), png('c.png'), png('d.png')]);
    await expect.element(screen.getByText('Attach up to 3 files.').first()).toBeVisible();
    await userEvent.upload(input, [png('big.png', 11 * 1024 * 1024)]);
    await expect.element(screen.getByText('Attach files up to 10 MB each.').first()).toBeVisible();
    await userEvent.upload(input, [new File(['x'], 'notes.txt', { type: 'text/plain' })]);
    await expect.element(screen.getByText('Attach photos or PDFs only.').first()).toBeVisible();
    await screen.getByRole('button', { name: 'Remove a.png' }).click();
    expect(screen.getByRole('list', { name: 'Files to send' }).elements()).toHaveLength(0);
  });

  test('Mark as solved focuses the heading that says so; Reopen brings the reply box back and focuses it', async () => {
    const onSolve = vi.fn(), onReopen = vi.fn();
    const screen = await render(<SupportTicket ticket={ticket} onSolve={onSolve} onReopen={onReopen} />);
    await screen.getByRole('button', { name: 'Mark as solved' }).click();
    await expect.poll(() => active().textContent).toBe('This request is solved');
    expect(onSolve).toHaveBeenCalledOnce();
    await screen.getByRole('button', { name: 'Reopen' }).click();
    await expect.poll(() => active().id).toBe('ticket-reply');
    expect(onReopen).toHaveBeenCalledOnce();
  });
});

describe('SupportTicket (bug hunt, 23 December)', () => {
  describe('SupportTicket — Double-clicking Send reply calls onReply twice', () => {
    const ticket: Ticket = {
      reference: 'SR-1', subject: 'Refund missing', state: 'waiting', opened: '2026-02-10T09:12:00Z', priority: 'Normal',
      messages: [
        { id: 'a', from: 'you', body: 'Where is my refund?', at: '2026-02-10T09:12:00Z' },
        { id: 'b', from: 'Rina Wijaya', body: 'Send a photo, please.', at: '2026-02-10T13:40:00Z' },
      ],
    };

    test('double-clicking Send reply calls onReply only once', async () => {
      const onReply = vi.fn(() => new Promise<void>(() => {}));
      const screen = await render(<SupportTicket ticket={ticket} onReply={onReply} />);
      await screen.getByRole('textbox', { name: /^Your reply/ }).fill('Hello');
      const send = screen.getByRole('button', { name: 'Send reply' }).element() as HTMLButtonElement;
      send.click();
      send.click();
      await expect.poll(() => onReply.mock.calls.length).toBeGreaterThanOrEqual(1);
      expect(onReply).toHaveBeenCalledTimes(1);
    });
  });

  describe('SupportTicket — Typing while Send reply is in flight wipes the newly typed draft when the reply resolves', () => {
    const ticket: Ticket = {
      reference: 'SR-1', subject: 'Refund missing', state: 'waiting', opened: '2026-02-10T09:12:00Z', priority: 'Normal',
      messages: [
        { id: 'a', from: 'you', body: 'Where is my refund?', at: '2026-02-10T09:12:00Z' },
        { id: 'b', from: 'Rina Wijaya', body: 'Send a photo, please.', at: '2026-02-10T13:40:00Z' },
      ],
    };

    test('typing while Send reply is in flight does not wipe the newly typed draft when the reply resolves', async () => {
      let resolveReply!: () => void;
      const onReply = vi.fn(() => new Promise<void>((r) => { resolveReply = r; }));
      const screen = await render(<SupportTicket ticket={ticket} onReply={onReply} />);
      const box = screen.getByRole('textbox', { name: /^Your reply/ });
      await box.fill('First message');
      await screen.getByRole('button', { name: 'Send reply' }).click();
      await expect.poll(() => onReply.mock.calls.length).toBe(1);
      await box.fill('Second draft typed while sending');
      resolveReply();
      await expect.poll(() => screen.getByRole('article').elements()).toHaveLength(3);
      expect((box.element() as HTMLTextAreaElement).value).toBe('Second draft typed while sending');
    });
  });

  describe('SupportTicket — Clicking Send reply then Mark as solved before re-render lets the resolved reply reopen the ticket', () => {
    const ticket: Ticket = {
      reference: 'SR-1', subject: 'Refund missing', state: 'waiting', opened: '2026-02-10T09:12:00Z', priority: 'Normal',
      messages: [
        { id: 'a', from: 'you', body: 'Where is my refund?', at: '2026-02-10T09:12:00Z' },
        { id: 'b', from: 'Rina Wijaya', body: 'Send a photo, please.', at: '2026-02-10T13:40:00Z' },
      ],
    };

    test('clicking Send reply then Mark as solved before re-render keeps the ticket solved when the reply resolves', async () => {
      let resolveReply!: () => void;
      const onReply = vi.fn(() => new Promise<void>((r) => { resolveReply = r; }));
      const screen = await render(<SupportTicket ticket={ticket} onReply={onReply} />);
      await screen.getByRole('textbox', { name: /^Your reply/ }).fill('Got it, thanks');
      const send = screen.getByRole('button', { name: 'Send reply' }).element() as HTMLButtonElement;
      const solve = screen.getByRole('button', { name: 'Mark as solved' }).element() as HTMLButtonElement;
      send.click();
      solve.click();
      await expect.poll(() => onReply.mock.calls.length).toBe(1);
      expect(document.body.textContent).toContain('This request is solved');
      resolveReply();
      await expect.poll(() => screen.getByRole('article').elements()).toHaveLength(3);
      expect(document.body.textContent).toContain('This request is solved');
    });
  });

  describe('SupportTicket — Double-clicking Mark as solved calls onSolve twice', () => {
    const ticket: Ticket = {
      reference: 'SR-1', subject: 'Refund missing', state: 'waiting', opened: '2026-02-10T09:12:00Z', priority: 'Normal',
      messages: [
        { id: 'a', from: 'you', body: 'Where is my refund?', at: '2026-02-10T09:12:00Z' },
        { id: 'b', from: 'Rina Wijaya', body: 'Send a photo, please.', at: '2026-02-10T13:40:00Z' },
      ],
    };

    test('double-clicking Mark as solved calls onSolve only once', async () => {
      const onSolve = vi.fn();
      const screen = await render(<SupportTicket ticket={ticket} onSolve={onSolve} />);
      const solve = screen.getByRole('button', { name: 'Mark as solved' }).element() as HTMLButtonElement;
      solve.click();
      solve.click();
      await expect.poll(() => onSolve.mock.calls.length).toBeGreaterThanOrEqual(1);
      expect(onSolve).toHaveBeenCalledTimes(1);
    });
  });
});
