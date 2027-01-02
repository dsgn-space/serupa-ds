import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { SerupaProvider } from '../../internal/provider';
import { Toaster, toast } from '../../components/Toast/Toast';
import { announcerIdle } from '../../internal/announce';
import { CommentThread, type ThreadComment } from './CommentThread';

// Text read out by the shared polite announcer, wherever it lives on the page.
const said = () => [...document.querySelectorAll('[aria-live="polite"]')].map((e) => e.textContent || '').join(' ');
const ago = (minutes: number) => Date.now() - minutes * 60_000;
const start: ThreadComment[] = [
  { id: 'a', author: { name: 'Ana Putri' }, body: 'Can we make the total bigger?', date: ago(30) },
  { id: 'b', author: { name: 'You' }, body: 'Yes, I will try 20px.', date: ago(20), mine: true },
  { id: 'c', author: { name: 'Budi Santoso' }, body: 'Looks good.', date: ago(10) },
];

function Harness({ onDelete = () => {} }: { onDelete?: (id: string) => void }) {
  const [comments, setComments] = React.useState(start);
  return <>
    <CommentThread comments={comments} maxLength={40} onDelete={onDelete}
      onReply={(body) => Promise.resolve().then(() => setComments((c) => [...c, { id: String(c.length + 1), author: { name: 'You' }, body, date: Date.now(), mine: true }]))}
      onEdit={(id, body) => setComments((c) => c.map((x) => (x.id === id ? { ...x, body, edited: true } : x)))} />
    <Toaster />
  </>;
}
const mine = () => page.getByRole('article', { name: /^You/ }).first();

// Comment thread (BL8): a named region with the comments as named articles, a labelled reply box with a count,
// and edit and delete for your own that keep focus in place, with Undo.
describe('Blocks/Comment thread', () => {
  test('the comments are a list of articles named by who and when; only your own have Edit and Delete', async () => {
    await render(<Harness />);
    const thread = page.getByRole('region', { name: 'Comments' });
    await expect.element(thread).toBeVisible();
    expect(thread.getByRole('article').elements()).toHaveLength(3);
    expect(page.getByRole('article', { name: /^Ana Putri/ }).getByRole('button').elements()).toHaveLength(0);
    await expect.element(mine().getByRole('button', { name: 'Edit' })).toBeVisible();
    await expect.element(mine().getByRole('button', { name: 'Delete' })).toBeVisible();
  });

  test('an empty reply says what to do next to the box; a reply posts, clears the box and is said', async () => {
    await render(<Harness />);
    const box = page.getByRole('textbox', { name: 'Reply' });
    await userEvent.click(page.getByRole('button', { name: 'Post reply' }));
    await expect.element(box).toHaveAccessibleDescription(/Write a reply first/);
    await expect.element(box).toHaveFocus();
    await userEvent.fill(box, 'Shipped it.');
    await userEvent.click(page.getByRole('button', { name: 'Post reply' }));
    await expect.poll(() => page.getByRole('article').elements().length).toBe(4);
    await expect.element(box).toHaveValue('');
    await expect.poll(said).toContain('Reply posted');
  });

  test('the reply box shows the limit and a count, and stops at the limit', async () => {
    await render(<Harness />);
    const box = page.getByRole('textbox', { name: 'Reply' });
    await expect.element(box).toHaveAccessibleDescription(/Up to (40|٤٠|४०) characters/)   // in the locale's digits;
    await userEvent.fill(box, 'x'.repeat(60));
    await expect.poll(() => (box.element() as HTMLTextAreaElement).value.length).toBe(40);
  });

  test('Edit puts focus in the comment’s box; Save brings it back to Edit and says it was saved', async () => {
    await render(<Harness />);
    await userEvent.click(mine().getByRole('button', { name: 'Edit' }));
    const box = page.getByRole('textbox', { name: 'Edit comment' });
    await expect.element(box).toHaveFocus();
    await userEvent.fill(box, 'Yes, 24px.');
    await userEvent.click(page.getByRole('button', { name: 'Save' }));
    await expect.poll(() => mine().element().textContent).toContain('Yes, 24px.');
    expect(mine().element().textContent).toContain('edited');
    await expect.element(mine().getByRole('button', { name: 'Edit' })).toHaveFocus();
    await expect.poll(said).toContain('Comment saved');
  });

  test('Escape cancels an edit and brings focus back to Edit', async () => {
    await render(<Harness />);
    await userEvent.click(mine().getByRole('button', { name: 'Edit' }));
    // The box takes focus a frame after the click; Escape goes to it once it has, as it does for a person (Firefox
    // took the key before that frame, on the page, so nothing cancelled).
    await expect.poll(() => document.activeElement?.tagName).toBe('TEXTAREA');
    await userEvent.keyboard('{Escape}');
    await expect.element(mine().getByRole('button', { name: 'Edit' })).toHaveFocus();
    expect(mine().element().textContent).toContain('Yes, I will try 20px.');
  });

  test('the Escape that cancels an input method\'s composition keeps the edit open (GR299)', async () => {
    await render(<Harness />);
    await userEvent.click(mine().getByRole('button', { name: 'Edit' }));
    // The edit box takes focus once it has drawn, which in WebKit can be after the click returns.
    await expect.poll(() => document.activeElement?.getAttribute('role') === 'textbox' || document.activeElement instanceof HTMLTextAreaElement).toBe(true);
    const box = document.activeElement as HTMLElement;
    box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 100));
    expect([box.isConnected, document.activeElement === box]).toEqual([true, true]);
  });

  test('Delete moves focus to the next comment, and Undo brings it back focused without deleting', async () => {
    const onDelete = vi.fn();
    await render(<Harness onDelete={onDelete} />);
    await userEvent.click(mine().getByRole('button', { name: 'Delete' }));
    await expect.poll(() => page.getByRole('article').elements().length).toBe(2);
    await expect.element(page.getByRole('article', { name: /^Budi Santoso/ })).toHaveFocus();
    await userEvent.click(page.getByRole('button', { name: 'Undo' }));
    await expect.poll(() => page.getByRole('article').elements().length).toBe(3);
    await expect.element(mine()).toHaveFocus();
    expect(onDelete).not.toHaveBeenCalled();
  });

  test('Cancel ends an edit without saving and brings focus back to Edit', async () => {
    await render(<Harness />);
    await userEvent.click(mine().getByRole('button', { name: 'Edit' }));
    await userEvent.fill(page.getByRole('textbox', { name: 'Edit comment' }), 'Changed my mind');
    await userEvent.click(page.getByRole('button', { name: 'Cancel' }));
    await expect.element(mine().getByRole('button', { name: 'Edit' })).toHaveFocus();
    expect(mine().element().textContent).toContain('Yes, I will try 20px.');
  });

  test('deleting the last comment moves focus to the heading, and the delete is done once the toast goes without Undo', async () => {
    const onDelete = vi.fn();
    await render(<>
      <CommentThread comments={[start[1]!]} onReply={() => {}} onDelete={onDelete} />
      <Toaster duration={300} />
    </>);
    await userEvent.click(page.getByRole('button', { name: 'Delete' }));
    await expect.element(page.getByRole('heading', { name: 'Comments' })).toHaveFocus();
    await expect.element(page.getByText('No comments yet. Start the conversation.')).toBeVisible();
    await expect.poll(() => onDelete.mock.calls).toEqual([['b']]);
  });

  test('a comment the app keeps after onDelete (its delete failed) shows again: it stayed hidden for good (hunt 4)', async () => {
    await render(<>
      <CommentThread comments={[start[1]!]} onReply={() => {}} onDelete={() => {}} />
      <Toaster duration={300} />
    </>);
    await userEvent.click(page.getByRole('button', { name: 'Delete' }));
    await expect.element(page.getByText('No comments yet. Start the conversation.')).toBeVisible();
    await expect.poll(() => document.querySelectorAll('article').length, { timeout: 3000 }).toBe(1);
  });

  test('a save still running for one comment leaves another comment\'s Save free (hunt 4)', async () => {
    const two: ThreadComment[] = [start[1]!, { id: 'd', author: { name: 'You' }, body: 'Second note.', date: ago(5), mine: true }];
    const onEdit = vi.fn((id: string) => (id === 'b' ? new Promise<void>(() => {}) : undefined));
    await render(<CommentThread comments={two} onReply={() => {}} onEdit={onEdit} />);
    const first = page.getByRole('article', { name: /^You/ }).first(), second = page.getByRole('article', { name: /^You/ }).nth(1);
    await userEvent.click(first.getByRole('button', { name: 'Edit' }));
    await userEvent.click(first.getByRole('button', { name: 'Save' }));
    await userEvent.click(second.getByRole('button', { name: 'Edit' }));
    await expect.element(second.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-busy', 'true');
    await userEvent.click(second.getByRole('button', { name: 'Save' }));
    expect(onEdit.mock.calls.map((c) => c[0])).toEqual(['b', 'd']);
  });

  test('a reply that fails keeps its words in the box and ends the loading state', async () => {
    let fail = () => {};
    const onReply = vi.fn(() => new Promise<void>((_, no) => { fail = () => no(new Error('offline')); }));
    const view = await render(<CommentThread comments={start} onReply={onReply} />);
    await userEvent.fill(page.getByRole('textbox', { name: 'Reply' }), 'Still here');
    await userEvent.click(page.getByRole('button', { name: 'Post reply' }));
    await expect.element(page.getByRole('button', { name: 'Post reply' })).toHaveAttribute('aria-busy', 'true');
    fail();
    await expect.poll(() => (page.getByRole('button', { name: 'Post reply' }).element() as HTMLButtonElement).getAttribute('aria-busy')).not.toBe('true');
    await expect.element(page.getByRole('textbox', { name: 'Reply' })).toHaveValue('Still here');
    await expect.element(view.locator.getByText('Couldn’t post the reply. Try again.')).toBeVisible();
    await expect.poll(said).toContain('Couldn’t post the reply');
    expect(said()).not.toContain('Reply posted');
  });

  test('saving an emptied comment says what to do on the box and keeps focus there (GR143)', async () => {
    const onEdit = vi.fn();
    await render(<CommentThread comments={start} onReply={() => {}} onEdit={onEdit} />);
    await userEvent.click(mine().getByRole('button', { name: 'Edit' }));
    const box = page.getByRole('textbox', { name: 'Edit comment' });
    await userEvent.fill(box, '   ');
    await userEvent.click(page.getByRole('button', { name: 'Save' }));
    await expect.element(box).toHaveAttribute('aria-invalid', 'true');
    await expect.element(box).toHaveAccessibleDescription(/Write something, or delete the comment\./);
    await expect.element(box).toHaveFocus();
    expect(onEdit).not.toHaveBeenCalled();
    await userEvent.fill(box, 'Back again');
    await expect.element(box).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('a save that fails keeps the box open with its words, and says so once (GR144)', async () => {
    const view = await render(<CommentThread comments={start} onReply={() => {}} onEdit={() => Promise.reject(new Error('offline'))} />);
    await userEvent.click(mine().getByRole('button', { name: 'Edit' }));
    await userEvent.fill(page.getByRole('textbox', { name: 'Edit comment' }), 'Yes, 24px.');
    await userEvent.click(page.getByRole('button', { name: 'Save' }));
    await expect.element(view.locator.getByText('Couldn’t save the comment. Try again.')).toBeVisible();
    await expect.poll(said).toContain('Couldn’t save the comment');
    await expect.element(page.getByRole('textbox', { name: 'Edit comment' })).toHaveValue('Yes, 24px.');
    expect(said()).not.toContain('Comment saved');
  });

  test('Save is busy until the save settles, so a double click sends the edit once', async () => {
    let done = () => {};
    const onEdit = vi.fn(() => new Promise<void>((ok) => { done = ok; }));
    await render(<CommentThread comments={start} onReply={() => {}} onEdit={onEdit} />);
    await userEvent.click(mine().getByRole('button', { name: 'Edit' }));
    await userEvent.fill(page.getByRole('textbox', { name: 'Edit comment' }), 'Yes, 24px.');
    const form = (page.getByRole('textbox', { name: 'Edit comment' }).element() as HTMLTextAreaElement).form!;
    const save = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    save.click();
    await expect.poll(() => save.getAttribute('aria-busy')).toBe('true');
    save.click();
    form.requestSubmit();
    expect(onEdit).toHaveBeenCalledTimes(1);
    done();
    await expect.poll(said).toContain('Comment saved');
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  test('a save that settles after another comment\'s edit has opened leaves that edit box open, with its draft', async () => {
    let done = () => {};
    const two: ThreadComment[] = [...start, { id: 'd', author: { name: 'You' }, body: 'Second note.', date: ago(5), mine: true }];
    const onEdit = vi.fn((id: string) => (id === 'b' ? new Promise<void>((ok) => { done = ok; }) : undefined));
    await render(<CommentThread comments={two} onReply={() => {}} onEdit={onEdit} />);
    const [first, second] = page.getByRole('article', { name: /^You/ }).all();
    await userEvent.click(first!.getByRole('button', { name: 'Edit' }));
    await userEvent.fill(page.getByRole('textbox', { name: 'Edit comment' }), 'Yes, 24px.');
    (page.getByRole('textbox', { name: 'Edit comment' }).element() as HTMLTextAreaElement).form!.requestSubmit();
    await userEvent.click(second!.getByRole('button', { name: 'Edit' }));
    await userEvent.fill(page.getByRole('textbox', { name: 'Edit comment' }), 'Second note, longer.');
    done();
    await expect.poll(said).toContain('Comment saved');
    expect((page.getByRole('textbox', { name: 'Edit comment' }).element() as HTMLTextAreaElement).value).toBe('Second note, longer.');
  });

  test('loading: the list is busy, only the first skeleton is named, the reply box is there, and no empty text', async () => {
    const screen = await render(<CommentThread comments={[]} onReply={() => {}} loading loadingCount={3} />);
    const thread = page.getByRole('region', { name: 'Comments' });
    expect(thread.getByRole('list').element().getAttribute('aria-busy')).toBe('true');
    expect(thread.getByRole('listitem').elements()).toHaveLength(3);
    await expect.poll(() => thread.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading comments']);
    expect(page.getByText('No comments yet').elements()).toHaveLength(0);
    await expect.element(page.getByRole('textbox')).toBeVisible();
    await screen.rerender(<CommentThread comments={start} onReply={() => {}} labels={{ loading: 'Memuat komentar' }} loading />);
    await expect.poll(() => page.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Memuat komentar']);
    await screen.rerender(<CommentThread comments={start} onReply={() => {}} />);
    expect(thread.getByRole('list').element().hasAttribute('aria-busy')).toBe(false);
    expect(thread.getByRole('article').elements()).toHaveLength(start.length);
  });

  test('a failed load says so in place of the list and the reply box, in the thread\'s words, and Try again calls onRetry', async () => {
    const onRetry = vi.fn();
    const screen = await render(<CommentThread comments={[]} onReply={() => {}} loading loadFailed onRetry={onRetry} />);
    const thread = page.getByRole('region', { name: 'Comments' });
    await expect.element(thread.getByRole('heading', { level: 3, name: 'Couldn’t load the comments' })).toBeVisible();
    expect(page.getByRole('textbox').elements()).toHaveLength(0);
    expect(page.getByRole('progressbar').elements()).toHaveLength(0);
    await thread.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledOnce();
    await screen.rerender(<CommentThread comments={[]} onReply={() => {}} headingLevel={4} loadFailed labels={{ loadFailed: 'Komentar gagal dimuat' }} />);
    await expect.element(page.getByRole('heading', { level: 5, name: 'Komentar gagal dimuat' })).toBeVisible();
    await screen.rerender(<CommentThread comments={start} onReply={() => {}} />);
    expect(thread.getByRole('article').elements()).toHaveLength(start.length);
    await expect.element(page.getByRole('textbox')).toBeVisible();
  });

  test('with people, "@" in the reply lists them, the hint says so, mentions are bold, and onReply gets who to notify', async () => {
    const people = [{ id: 'ana', label: 'Ana Putri' }, { id: 'budi', label: 'Budi Santoso' }];
    const onReply = vi.fn<(body: string, d: { mentions: { id: string }[] }) => void>();
    await render(<CommentThread people={people} onReply={onReply} comments={[{ id: 'x', author: { name: 'Budi Santoso' }, body: 'Ask @Ana Putri first.', date: ago(5) }]} />);
    const box = page.getByRole('textbox', { name: 'Reply' });
    await expect.element(box).toHaveAccessibleDescription(/Type @ to mention someone/);
    expect(page.getByText('@Ana Putri').element().tagName).toBe('STRONG');
    await userEvent.click(box);
    await userEvent.keyboard('Thanks @bu');
    await expect.element(page.getByRole('option', { name: /Budi Santoso/ })).toBeVisible();
    await userEvent.keyboard('{Enter}');
    await expect.element(box).toHaveValue('Thanks @Budi Santoso ');
    await userEvent.click(page.getByRole('button', { name: 'Post reply' }));
    expect(onReply.mock.calls[0]![0]).toBe('Thanks @Budi Santoso');
    expect(onReply.mock.calls[0]![1].mentions.map((m) => m.id)).toEqual(['budi']);
  });

  test('every mention is bold, each at its own place: "@Ayub" isn\'t Ayu, and Ayu named twice is bold twice', async () => {
    const people = [{ id: 'ayu', label: 'Ayu' }];
    await render(<CommentThread people={people} onReply={() => {}} comments={[{ id: 'x', author: { name: 'Budi' }, body: '@Ayub and @Ayu, then @Ayu.', date: ago(5) }]} />);
    const strong = [...document.querySelectorAll('strong')].filter((e) => e.textContent?.startsWith('@'));
    expect(strong.map((e) => [e.textContent, e.previousSibling?.textContent ?? ''])).toEqual([['@Ayu', '@Ayub and '], ['@Ayu', ', then ']]);
  });

  test('editing with people: Escape closes the mention list first, and only the next Escape cancels the edit', async () => {
    const people = [{ id: 'ana', label: 'Ana Putri' }];
    const onEdit = vi.fn<(id: string, body: string, d: { mentions: { id: string }[] }) => void>();
    await render(<CommentThread people={people} onReply={() => {}} onEdit={onEdit} comments={[{ id: 'm', author: { name: 'You' }, body: 'Hi', date: ago(5), mine: true }]} />);
    await userEvent.click(page.getByRole('button', { name: 'Edit' }));
    const box = page.getByRole('textbox', { name: 'Edit comment' });
    await expect.element(box).toHaveFocus();
    await userEvent.keyboard('{End} @an');
    await expect.element(page.getByRole('listbox')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(box).toBeInTheDocument();   // still editing
    await userEvent.keyboard('{Backspace}{Backspace}{Backspace}@Ana{Enter}');
    await userEvent.click(page.getByRole('button', { name: 'Save' }));
    expect([onEdit.mock.calls[0]![1], onEdit.mock.calls[0]![2].mentions.map((m) => m.id)]).toEqual(['Hi @Ana Putri', ['ana']]);
  });

  test('Ctrl+Enter or ⌘+Enter posts the reply and saves an edit; Enter alone is a new line', async () => {
    await render(<Harness />);
    const box = page.getByRole('textbox', { name: 'Reply' });
    await userEvent.click(box);
    await userEvent.keyboard('One{Enter}two');
    expect(page.getByRole('article').elements().length).toBe(3);
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    await expect.poll(() => page.getByRole('article').elements().length).toBe(4);
    await userEvent.click(mine().getByRole('button', { name: 'Edit' }));
    // The edit box takes focus on the next frame, as a person would find it; typing before then goes nowhere.
    await expect.element(page.getByRole('textbox', { name: 'Edit comment' })).toHaveFocus();
    await userEvent.keyboard('{End}!{Meta>}{Enter}{/Meta}');
    await expect.poll(said).toContain('Comment saved');
  });

  test('every word can be given in the page language', async () => {
    await render(<CommentThread comments={[]} onReply={() => {}} labels={{ title: 'Komentar', noComments: 'Belum ada komentar.', reply: 'Balas', replyHint: (n) => `Paling banyak ${n} karakter.`, post: 'Kirim balasan' }} />);
    await expect.element(page.getByRole('region', { name: 'Komentar' })).toBeVisible();
    await expect.element(page.getByText('Belum ada komentar.')).toBeVisible();
    await expect.element(page.getByRole('textbox', { name: 'Balas' })).toHaveAccessibleDescription(/Paling banyak 1000 karakter/);
    await expect.element(page.getByRole('button', { name: 'Kirim balasan' })).toBeVisible();
  });

  test('the comments keep role="list", since Safari stops calling a list without bullets a list (GR151)', async () => {
    await render(<CommentThread comments={start} onReply={() => {}} />);
    const bare = [...document.querySelectorAll('ul, ol')].filter((l) => getComputedStyle(l).listStyleType === 'none' && !l.closest('nav'));
    expect(bare.length).toBeGreaterThan(0);
    expect(bare.map((l) => l.getAttribute('role'))).toEqual(bare.map(() => 'list'));
  });

  test('Edit and Delete line up with the comment\'s text: the words, not the ghost buttons\' edges', async () => {
    await render(<Harness />);
    const edit = mine().getByRole('button', { name: 'Edit' }).element() as HTMLElement;
    const body = [...mine().element().querySelectorAll('p')].find((p) => p.textContent === 'Yes, I will try 20px.')!;
    const rtl = getComputedStyle(body).direction === 'rtl';
    const e = edit.getBoundingClientRect(), b = body.getBoundingClientRect(), pad = parseFloat(getComputedStyle(edit).paddingInlineStart);
    expect(Math.abs(rtl ? (e.right - pad) - b.right : (e.left + pad) - b.left)).toBeLessThan(1);
  });
  test('hunt r3: a slow reply keeps what is typed in the box while it posts; only the words it sent are cleared', async () => {
    let done = () => {};
    const onReply = vi.fn(() => new Promise<void>((ok) => { done = ok; }));
    await render(<CommentThread comments={start} onReply={onReply} />);
    const box = page.getByRole('textbox', { name: 'Reply' });
    await userEvent.fill(box, 'First thought.');
    await userEvent.click(page.getByRole('button', { name: 'Post reply' }));
    await expect.element(page.getByRole('button', { name: 'Post reply' })).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(box);
    await userEvent.keyboard(' And another.');
    done();
    await expect.poll(said).toContain('Reply posted');
    expect((box.element() as HTMLTextAreaElement).value).not.toBe('');
  });

  test('hunt r3: a save that fails after another comment\'s edit has opened still says it failed, so the lost edit is known', async () => {
    let fail = () => {};
    const two: ThreadComment[] = [...start, { id: 'd', author: { name: 'You' }, body: 'Second note.', date: ago(5), mine: true }];
    const onEdit = vi.fn((id: string) => (id === 'b' ? new Promise<void>((_, no) => { fail = () => no(new Error('offline')); }) : undefined));
    await render(<CommentThread comments={two} onReply={() => {}} onEdit={onEdit} />);
    const [first, second] = page.getByRole('article', { name: /^You/ }).all();
    await userEvent.click(first!.getByRole('button', { name: 'Edit' }));
    await userEvent.fill(page.getByRole('textbox', { name: 'Edit comment' }), 'Yes, 24px.');
    await userEvent.click(page.getByRole('button', { name: 'Save' }));
    await userEvent.click(second!.getByRole('button', { name: 'Edit' }));
    fail();
    // An error toast says it, assertively.
    await expect.poll(() => [...document.querySelectorAll('[aria-live]')].map((e) => e.textContent).join(' ')).toContain('Couldn’t save the comment');
  });
});

describe('CommentThread: a double press sends once, and an answer after it has gone says nothing', () => {
  const one: ThreadComment[] = [{ id: 'b', author: { name: 'You' }, body: 'Initial note.', date: ago(10), mine: true }];
  const never = () => new Promise<void>(() => {});

  test('Post reply and Save each send once for two quick submits', async () => {
    const onReply = vi.fn(never), onEdit = vi.fn(never);
    await render(<><CommentThread comments={one} onReply={onReply} onEdit={onEdit} /><Toaster /></>);
    const twice = (form: HTMLFormElement) => { form.requestSubmit(); form.requestSubmit(); };
    await userEvent.fill(page.getByRole('textbox', { name: 'Reply' }), 'Hello world');
    twice((page.getByRole('textbox', { name: 'Reply' }).element() as HTMLTextAreaElement).form!);
    expect(onReply).toHaveBeenCalledTimes(1);
    await userEvent.click(page.getByRole('button', { name: 'Edit' }));
    await userEvent.fill(page.getByRole('textbox', { name: 'Edit comment' }), 'Updated note.');
    twice((page.getByRole('textbox', { name: 'Edit comment' }).element() as HTMLTextAreaElement).form!);
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  test('Delete pressed twice opens one Undo and deletes once', async () => {
    const onDelete = vi.fn();
    function App() {
      const [list, setList] = React.useState(one);
      return <><CommentThread comments={list} onReply={() => {}} onDelete={(cid) => { onDelete(cid); setList((a) => a.filter((c) => c.id !== cid)); }} /><Toaster /></>;
    }
    await render(<App />);
    const del = page.getByRole('button', { name: 'Delete' }).element() as HTMLButtonElement;
    del.click();
    del.click();
    await expect.poll(() => page.getByRole('button', { name: 'Undo' }).elements().length).toBe(1);
    toast.dismiss();
    await expect.poll(() => onDelete.mock.calls.length).toBe(1);
    await new Promise((done) => setTimeout(done, 50));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  test('a thread gone before its reply posts says nothing', async () => {
    let posted!: () => void;
    const screen = await render(<><CommentThread comments={one} onReply={() => new Promise<void>((done) => { posted = done; })} /><Toaster /></>);
    await userEvent.fill(page.getByRole('textbox', { name: 'Reply' }), 'Late reply');
    await userEvent.click(page.getByRole('button', { name: 'Post reply' }));
    await screen.unmount();
    posted();
    await new Promise((done) => setTimeout(done, 50));
    await expect.poll(announcerIdle).toBe(true);
    expect(said()).not.toContain('Reply posted');
  });
  test('the reply box\'s limit is written in the locale\'s digits', async () => {
    const screen = await render(<SerupaProvider locale="ar-EG"><CommentThread comments={[]} onReply={() => {}} maxLength={500} /></SerupaProvider>);
    await expect.element(screen.getByText('Up to ٥٠٠ characters.')).toBeInTheDocument();
  });
});
