import * as React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, contrast, css, forcedColors, ringCut, seen } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { DEFAULT_LABELS, idLabels } from '../../internal/labels';
import { toast } from '../Toast/Toast';
import { NotificationCenter, useToastHistory, type NotificationItem, type ToastHistory } from './NotificationCenter';

const drawer = () => document.querySelector<HTMLDialogElement>('dialog[open]');
const rows = () => [...drawer()!.querySelectorAll('li')];
// Each row as read aloud: its title (with "Unread: " when unread) and description, and its buttons' names.
const read = () => rows().map((li) => [[...li.querySelectorAll('p')].map((p) => p.textContent).join(' / '), [...li.querySelectorAll('button')].map((b) => b.getAttribute('aria-label'))]);
const button = (name: string) => [...drawer()!.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent) === name) as HTMLButtonElement;
// The first ancestor with a background of its own.
const backdropOf = (e: HTMLElement): string => { for (let x: HTMLElement | null = e; x; x = x.parentElement) { const bg = css(x).backgroundColor; if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg; } return 'rgb(255, 255, 255)'; };

const list: NotificationItem[] = [
  { id: 'a', title: 'Payment failed', description: 'Card declined.', tone: 'danger', time: Date.now() - 120000 },
  { id: 'b', title: 'Invoice sent', tone: 'success', read: true },
];

function Controlled(props: { log: string[] }) {
  const [items, setItems] = React.useState(list);
  return <NotificationCenter defaultOpen items={items}
    onMarkRead={(id) => { props.log.push('read ' + id); setItems((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n))); }}
    onMarkAllRead={() => props.log.push('all')} onClear={() => props.log.push('clear')} />;
}

describe('NotificationCenter', () => {
  test('a row\'s focus ring and its Mark as read button\'s show whole: the drawer\'s body scrolls, so it clips', async () => {
    await render(<NotificationCenter defaultOpen items={list} onMarkRead={() => {}} />);
    await expect.poll(() => drawer() !== null).toBe(true);
    for (const el of [button('Mark as read'), rows()[0]!, rows()[1]!]) {
      el.focus({ focusVisible: true });
      expect(document.activeElement).toBe(el);
      expect(ringCut(el)).toBe(0);
    }
  });

  test('"Mark as read" shows its name in a tooltip on keyboard focus, not only as a hover title, and is still described by its row', async () => {
    await render(<SerupaProvider locale="en-US"><NotificationCenter defaultOpen items={list} onMarkRead={() => {}} /></SerupaProvider>);
    await expect.poll(() => drawer() !== null).toBe(true);
    const b = button('Mark as read');
    const tip = () => { const t = document.getElementById((b.getAttribute('aria-labelledby') || '').split(' ').pop()!); return t && !t.hidden ? t.textContent : null; };
    expect([b.hasAttribute('title'), document.getElementById(b.getAttribute('aria-describedby')!)?.textContent]).toEqual([false, 'Payment failed']);
    b.focus({ focusVisible: true });
    await expect.poll(tip).toBe('Mark as read');
  });

  test('a drawer titled "Notifications" listing each one: unread ones say so and have "Mark as read", read ones neither; the time is relative', async () => {
    // en-US: the relative time below is in the provider's language, not the browser's (which CI also runs in ar, id, th, ja).
    await render(<SerupaProvider locale="en-US"><NotificationCenter defaultOpen items={list} onMarkRead={() => {}} /></SerupaProvider>);
    await expect.poll(() => drawer()?.querySelector('h2')?.textContent).toBe('Notifications');
    expect(read()).toEqual([['Unread: Payment failed / Card declined.', ['Mark as read']], ['Invoice sent', []]]);
    expect(rows()[0]!.querySelector('time')?.textContent).toMatch(/2 min/);
    expect(rows()[0]!.dataset.tone).toBe('danger');
    expect(rows()[1]!.hasAttribute('data-read')).toBe(true);
  });

  test('"Mark as read" calls onMarkRead with the id and focus stays on its row; the footer buttons call theirs', async () => {
    const log: string[] = [];
    await render(<Controlled log={log} />);
    await expect.poll(() => drawer() !== null).toBe(true);
    button('Mark as read').focus();
    await userEvent.keyboard('{Enter}');
    expect(log).toEqual(['read a']);
    await expect.poll(() => read()[0]).toEqual(['Payment failed / Card declined.', []]);
    expect(document.activeElement).toBe(rows()[0]);
    // Nothing unread is left, so "Mark all as read" has nothing to do and is gone (GR176).
    expect(button('Mark all as read')).toBeUndefined();
    await userEvent.click(button('Clear all'));
    // It asks first, with focus on "Keep them"; the "Clear all" in the question does it.
    expect(log).toEqual(['read a']);
    await expect.poll(() => document.activeElement).toBe(button('Keep them'));
    await userEvent.click(button('Clear all'));
    expect(log).toEqual(['read a', 'clear']);
  });

  test('keyboard table: Tab moves through the drawer\'s buttons, Space chooses one, Escape closes it and focus goes back to the button that opened it', async () => {
    const log: string[] = [];
    function Opener() {
      const [open, setOpen] = React.useState(false);
      return <><button id="nc-open" onClick={() => setOpen(true)}>Inbox</button>
        <NotificationCenter open={open} onOpenChange={setOpen} items={list} onMarkRead={(id) => log.push('read ' + id)} onMarkAllRead={() => log.push('all')} onClear={() => log.push('clear')} /></>;
    }
    await render(<SerupaProvider locale="en-US"><Opener /></SerupaProvider>);
    document.getElementById('nc-open')!.focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => drawer() !== null).toBe(true);
    // The drawer opens with focus on its first stop, the ×; Tab goes on through the rest.
    const names = [document.activeElement!.getAttribute('aria-label')];
    for (let i = 0; i < 3; i++) { await userEvent.tab(); expect(drawer()!.contains(document.activeElement)).toBe(true); names.push(document.activeElement!.getAttribute('aria-label') || document.activeElement!.textContent); }
    expect(names).toEqual(['Close', 'Mark as read', 'Mark all as read', 'Clear all']);
    button('Mark all as read').focus();
    await userEvent.keyboard(' ');
    expect(log).toEqual(['all']);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => drawer()).toBe(null);
    expect(document.activeElement?.id).toBe('nc-open');
  });

  test('"Clear all" asks first, since it can\'t be undone: "Keep them" has focus and goes back to "Clear all" with nothing cleared', async () => {
    const log: string[] = [];
    await render(<Controlled log={log} />);
    await expect.poll(() => drawer() !== null).toBe(true);
    button('Clear all').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement).toBe(button('Keep them'));
    const ask = document.getElementById(button('Keep them').getAttribute('aria-describedby')!)!;
    expect([ask.textContent, button('Clear all').className.includes('destructive'), button('Mark all as read')]).toEqual(['Clear every notification? This can’t be undone.', true, undefined]);
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement).toBe(button('Clear all'));
    expect([log, button('Keep them'), rows().length]).toEqual([[], undefined, 2]);
  });

  test('GR176: each footer button shows only while it has something to do, and focus moves on when the chosen one goes: "Mark all as read" to "Clear all", "Clear all" to the empty line', async () => {
    function Inbox() {
      const [items, setItems] = React.useState(list);
      return <NotificationCenter defaultOpen items={items} onMarkAllRead={() => setItems((l) => l.map((n) => ({ ...n, read: true })))} onClear={() => setItems([])} />;
    }
    await render(<Inbox />);
    await expect.poll(() => drawer() !== null).toBe(true);
    button('Mark all as read').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => button('Mark all as read')).toBeUndefined();
    expect(document.activeElement).toBe(button('Clear all'));
    await userEvent.keyboard('{Enter}');
    await userEvent.click(button('Clear all'));
    await expect.poll(() => rows().length).toBe(0);
    expect(button('Clear all')).toBeUndefined();
    expect(drawer()!.contains(document.activeElement)).toBe(true);
    expect(document.activeElement!.textContent).toBe(DEFAULT_LABELS.noNotifications);
  });

  test('an inbox that hides read ones: "Mark as read" takes its row away, and focus goes to the row in its place, then the last, then the empty line, not to the page', async () => {
    const three: NotificationItem[] = [{ id: 'a', title: 'One' }, { id: 'b', title: 'Two' }, { id: 'c', title: 'Three' }];
    function Unread() {
      const [items, setItems] = React.useState(three);
      return <NotificationCenter defaultOpen items={items} onMarkRead={(id) => setItems((l) => l.filter((n) => n.id !== id))} />;
    }
    await render(<Unread />);
    await expect.poll(() => drawer() !== null).toBe(true);
    const mark = async (row: Element) => { row.querySelector('button')!.focus(); await userEvent.keyboard('{Enter}'); };
    const focusIs = () => [rows().map((li) => li.querySelector('p span[id]')!.textContent), document.activeElement!.tagName, (document.activeElement!.querySelector('p span[id]') || document.activeElement!).textContent];
    await mark(rows()[0]!);
    await expect.poll(focusIs).toEqual([['Two', 'Three'], 'LI', 'Two']);
    await mark(rows()[1]!);   // the last: the one before
    await expect.poll(focusIs).toEqual([['Two'], 'LI', 'Two']);
    await mark(rows()[0]!);   // none left: the empty line
    await expect.poll(focusIs).toEqual([[], 'P', 'No notifications yet']);
  });

  test('each "Mark as read" is described by its own row\'s title, so two read differently, and keeps its tooltip (TF4)', async () => {
    const two: NotificationItem[] = [{ id: 'p', title: 'Payment failed' }, { id: 'q', title: 'Invoice paid', description: 'INV-204' }];
    await render(<NotificationCenter defaultOpen items={two} onMarkRead={() => {}} />);
    await expect.poll(() => drawer() !== null).toBe(true);
    const marks = [...drawer()!.querySelectorAll('button')].filter((b) => b.getAttribute('aria-label') === 'Mark as read');
    expect(marks.map((b) => [(b.getAttribute('aria-describedby') || '').split(' ').map((id) => document.getElementById(id)?.textContent).join(' '), document.getElementById(b.getAttribute('aria-labelledby')!)?.textContent]))
      .toEqual([['Payment failed', 'Mark as read'], ['Invoice paid', 'Mark as read']]);
  });

  test('no footer buttons or "Mark as read" without their handlers; the empty line with none', async () => {
    await render(<NotificationCenter defaultOpen items={[]} />);
    await expect.poll(() => drawer() !== null).toBe(true);
    expect(drawer()!.querySelectorAll('button').length).toBe(1);   // the ×
    expect(drawer()!.textContent).toContain('No notifications yet');
  });

  test('settingsHref: the footer starts with a "Notification settings" link to it, the buttons stay at the end; with nothing else, the link alone', async () => {
    const screen = await render(<NotificationCenter defaultOpen items={list} onMarkAllRead={() => {}} settingsHref="/settings/notifications" />);
    await expect.poll(() => drawer() !== null).toBe(true);
    const link = () => [...drawer()!.querySelectorAll('a')].find((a) => a.textContent === 'Notification settings')!;
    expect(link().getAttribute('href')).toBe('/settings/notifications');
    const all = button('Mark all as read');
    expect([link().compareDocumentPosition(all) & Node.DOCUMENT_POSITION_FOLLOWING, link().getBoundingClientRect().left < all.getBoundingClientRect().left]).toEqual([Node.DOCUMENT_POSITION_FOLLOWING, true]);
    await screen.rerender(<NotificationCenter defaultOpen items={[]} settingsHref="/settings/notifications" />);
    expect([!!link(), drawer()!.querySelectorAll('button').length]).toEqual([true, 1]);   // the link, and only the ×
    await screen.rerender(<SerupaProvider labels={idLabels}><NotificationCenter defaultOpen items={[]} settingsHref="/s" /></SerupaProvider>);
    await expect.poll(() => [...drawer()!.querySelectorAll('a')].map((a) => a.textContent)).toEqual(['Pengaturan notifikasi']);
  });

  test('placement, size and the other Drawer props go to the Drawer', async () => {
    const screen = await render(<NotificationCenter defaultOpen items={list} placement="start" size="sm" />);
    await expect.poll(() => drawer()?.dataset.side).toBe('start');
    expect(drawer()!.dataset.size).toBe('sm');
    for (const [side, size] of [['top', 'md'], ['bottom', 'lg'], ['start', 'sm'], ['end', 'md']] as const) {
      await screen.rerender(<NotificationCenter defaultOpen items={list} placement={side} size={size} closeButton={false} />);
      expect([drawer()!.dataset.side, drawer()!.dataset.size]).toEqual([side, size]);
    }
    expect(drawer()!.querySelectorAll('button').length).toBe(0);   // closeButton={false}: no ×
  });


  test('Indonesian labels from the provider', async () => {
    await render(<SerupaProvider labels={idLabels}><NotificationCenter defaultOpen items={list} onMarkRead={() => {}} onMarkAllRead={() => {}} onClear={() => {}} /></SerupaProvider>);
    await expect.poll(() => drawer()?.querySelector('h2')?.textContent).toBe('Notifikasi');
    expect(read()[0]).toEqual(['Belum dibaca: Payment failed / Card declined.', ['Tandai sudah dibaca']]);
    expect(button('Tandai semua sudah dibaca')).toBeTruthy();
    expect(button('Hapus semua')).toBeTruthy();
  });

  test('descriptions read 4.5:1 and the unread dot 3:1 on the drawer in every theme', async () => {
    await render(<NotificationCenter defaultOpen items={list} />);
    await expect.poll(() => drawer() !== null).toBe(true);
    const description = rows()[0]!.querySelectorAll('p')[1] as HTMLElement;
    const dot = [...rows()[0]!.querySelectorAll<HTMLElement>('span[aria-hidden="true"]')].find((s) => !s.childElementCount)!;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      expect(contrast(css(description).color, backdropOf(description)), th).toBeGreaterThanOrEqual(4.5);
      if (th !== 'yellow-light') expect(contrast(seen(dot), backdropOf(dot.parentElement!)), th).toBeGreaterThanOrEqual(3);   // the token plan keeps Yellow Light's 1.9:1 fill
    }
  });

  test('forced colors: the unread dot stays drawn, in CanvasText on the Canvas drawer (GR27)', async () => {
    await render(<NotificationCenter defaultOpen items={list} />);
    await expect.poll(() => drawer() !== null).toBe(true);
    const dot = [...rows()[0]!.querySelectorAll<HTMLElement>('span[aria-hidden="true"]')].find((s) => !s.childElementCount)!;
    await forcedColors(async (active) => {
      if (!active) return;
      // Compared as computed values: contrast() resolves colors through `color`, which forced colors also override.
      const probe = (bg: string) => { const p = document.createElement('span'); p.style.cssText = 'forced-color-adjust:none;background:' + bg; document.body.append(p); const c = css(p).backgroundColor; p.remove(); return c; };
      expect([css(dot).backgroundColor === probe('CanvasText'), css(dot).backgroundColor === probe('Canvas')]).toEqual([true, false]);
    });
  });
});

describe('useToastHistory', () => {
  afterEach(() => toast.dismiss());
  let history: ToastHistory;
  function Recorder(props: { limit?: number }) { history = useToastHistory(props); return null; }

  test('keeps each toast shown while mounted, newest first and unread; a replaced one stays one entry, a repeat goes back to the top', async () => {
    toast('Before it mounted');
    await render(<Recorder />);
    await expect.poll(() => history.items.length).toBe(0);
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const saving = toast('Saving…');
    toast({ title: 'Network error', tone: 'danger' });
    toast({ title: 'Saved', tone: 'success', id: saving });
    vi.mocked(Date.now).mockRestore();
    await expect.poll(() => history.items.map((n) => [n.title, n.tone, n.read])).toEqual([['Saved', 'success', false], ['Network error', 'danger', false]]);
    expect(history.items[0]!.time).toBe(1000);
    expect(history.unread).toBe(2);
    toast({ title: 'Network error', tone: 'danger' });   // a repeat: "×2" in the Toaster
    await expect.poll(() => history.items.map((n) => n.title)).toEqual(['Network error', 'Saved']);
  });

  test('markRead(id) marks one, markRead() every one, clear() empties it; limit keeps the newest', async () => {
    await render(<Recorder limit={2} />);
    toast('One'); toast('Two'); toast('Three');
    await expect.poll(() => history.items.map((n) => n.title)).toEqual(['Three', 'Two']);
    history.markRead(history.items[1]!.id);
    await expect.poll(() => history.items.map((n) => !!n.read)).toEqual([false, true]);
    expect(history.unread).toBe(1);
    history.markRead();
    await expect.poll(() => history.unread).toBe(0);
    history.clear();
    await expect.poll(() => history.items).toEqual([]);
  });

  test('GR176: the opening button\'s name has the count in words, in English, Indonesian and every pack', async () => {
    expect([0, 1, 1200].map((c) => DEFAULT_LABELS.notificationsUnread(c))).toEqual(['Notifications', 'Notifications, 1 unread', 'Notifications, 1,200 unread']);
    expect([0, 3].map((c) => idLabels.notificationsUnread(c))).toEqual(['Notifikasi', 'Notifikasi, 3 belum dibaca']);
    const packs = import.meta.glob<{ labels: typeof DEFAULT_LABELS }>('../../labels/*.ts', { eager: true });
    for (const [f, m] of Object.entries(packs)) {
      expect(m.labels.notificationsUnread(0), f).toBe(m.labels.notificationCenter);
      // 7 in the digits the pack's locale writes: WebKit writes Arabic in its own digits (٧), Chromium in 0–9.
      expect(m.labels.notificationsUnread(7), f).toMatch(/[7٧۷৭๗]/);
    }
  });
});

describe('NotificationCenter snap points (bug hunt C27)', () => {
  test('a bottom sheet takes snapPoints and defaultSnap, as a Drawer does', async () => {
    await render(<NotificationCenter open items={list} placement="bottom" snapPoints={[0.5, 1]} defaultSnap={0} />);
    await expect.poll(() => !!drawer()).toBe(true);
    expect(drawer()!.classList.contains('srp-drawer--snaps')).toBe(true);
  });
});


describe('an empty title', () => {
  test("'' or false is no title: the drawer keeps its own name, Notifications, rather than having none", async () => {
    const r = await render(<NotificationCenter title={false} defaultOpen items={[]} />);
    await expect.element(r.getByRole('dialog', { name: 'Notifications' })).toBeVisible();
  });
});

describe('Gemini, 24 December, BUG-002', () => {
test('closing and reopening resets the Clear all confirmation prompt', async () => {
  const view = await render(<NotificationCenter open items={list} onClear={() => {}} />);
  await expect.poll(() => !!drawer()).toBe(true);
  await userEvent.click(button('Clear all'));
  await expect.poll(() => !!button('Keep them')).toBe(true);
  await view.rerender(<NotificationCenter open={false} items={list} onClear={() => {}} />);
  await expect.poll(() => !drawer()).toBe(true);
  await view.rerender(<NotificationCenter open items={list} onClear={() => {}} />);
  await expect.poll(() => !!drawer()).toBe(true);
  expect(button('Keep them')).toBeUndefined();
});

});

describe('Gemini, 24 December, BUG-003', () => {
test('removing an item after focus blurred to document.body does not steal focus', async () => {
  const view = await render(<NotificationCenter open items={list} onMarkRead={() => {}} />);
  await expect.poll(() => rows().length).toBe(2);
  rows()[0]!.focus();
  expect(document.activeElement).toBe(rows()[0]);
  rows()[0]!.blur();
  expect(document.activeElement).toBe(document.body);
  await view.rerender(<NotificationCenter open items={[list[1]!]} onMarkRead={() => {}} />);
  await expect.poll(() => rows().length).toBe(1);
  expect(document.activeElement).toBe(document.body);
});

});

describe('Gemini, 24 December, BUG-004', () => {
test('double-clicking the confirm Clear all button before re-render calls onClear once', async () => {
  const onClear = vi.fn();
  await render(<NotificationCenter open items={list} onClear={onClear} />);
  await expect.poll(() => !!drawer()).toBe(true);
  await userEvent.click(button('Clear all'));
  await expect.poll(() => !!button('Keep them')).toBe(true);
  const confirmBtn = button('Clear all');
  confirmBtn.click();
  confirmBtn.click();
  expect(onClear).toHaveBeenCalledTimes(1);
});

});

describe('NotificationCenter: Gemini, 25 December (the kind of SaveStatus BUG-017)', () => {
  test('an empty description draws no empty line', async () => {
    await render(<NotificationCenter defaultOpen items={[{ id: 'g', title: 'Invoice sent', description: '' }, { id: 'h', title: 'Invoice paid' }]} />);
    await expect.poll(() => drawer() !== null).toBe(true);
    const rows = [...drawer()!.querySelectorAll('li')].map((li) => li.querySelectorAll('p').length);
    expect(rows[0]).toBe(rows[1]);
  });
});

describe('NotificationCenter: Gemini, 25 December, evening', () => {
  test('AUD-001: confirming Clear all keeps focus in the drawer when the app empties the list later', async () => {
    const onClear = vi.fn();
    await render(<SerupaProvider locale="en-US"><NotificationCenter defaultOpen items={list} onClear={onClear} /></SerupaProvider>);
    await expect.poll(() => drawer() !== null).toBe(true);
    await userEvent.click(button('Clear all'));
    await expect.poll(() => !!button('Keep them')).toBe(true);
    button('Clear all').focus();
    await userEvent.keyboard('{Enter}');
    expect(onClear).toHaveBeenCalledOnce();
    await expect.poll(() => !button('Keep them')).toBe(true);
    expect(document.activeElement).toBe(button('Clear all'));
  });
});
