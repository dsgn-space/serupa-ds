import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { renderToString } from 'react-dom/server';
import { cdp, commands, page, server, userEvent } from 'vitest/browser';
import { THEMES, contrast, css, withMotion } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { Chat, ChatApproval, ChatCitation, ChatComposer, ChatDivider, ChatMessage, ChatReplyActions, ChatSteps } from './Chat';
import type { ChatFeedback } from './Chat';
import type { ChatApprovalStatus } from './Chat';
import { announcerIdle } from '../../internal/announce';
// The tests that read digits say they mean en-US: with no locale, a number is in the browser's digits ("٣" in ar-EG).
const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;

const log = () => document.querySelector('[role=log]') as HTMLElement;
const atBottom = (el: HTMLElement) => el.scrollHeight - el.scrollTop - el.clientHeight <= 4;
const msgs = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => <ChatMessage key={'m' + (from + i)} author="Rina">Message {from + i}</ChatMessage>);

function Live({ api }: { api: { add?: (n: number) => void; older?: (n: number) => void } }) {
  const [range, setRange] = React.useState([10, 30]);
  api.add = (n) => setRange(([a = 0, b = 0]) => [a, b + n]);
  api.older = (n) => setRange(([a = 0, b = 0]) => [a - n, b]);
  return <div style={{ height: '300px', display: 'flex', flexDirection: 'column' }}><Chat aria-label="Support" style={{ flex: 'auto' }}>{msgs(range[0]!, range[1]!)}</Chat></div>;
}

// The innermost element whose text is (or matches) this: parts found by what they say, not by class.
function find(root: Element, text: string | RegExp): HTMLElement | null {
  const ok = (e: Element) => (typeof text === 'string' ? e.textContent === text : text.test(e.textContent));
  const all = [...root.querySelectorAll<HTMLElement>('*')].filter(ok);
  return all.find((e) => !all.some((x) => x !== e && e.contains(x))) || null;
}
const said = () => document.querySelector('[data-srp-announcer]')?.textContent;
const jumpButton = () => page.getByRole('button', { name: /new message/ }).query();

describe('Chat', () => {
  test('a named log that Tab reaches; ref, className and other props reach the outer <div>', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<><button>before</button><Chat ref={ref} id="c" className="extra" data-x="y" aria-label="Support"><ChatMessage author="Rina">Hi</ChatMessage></Chat></>);
    const e = document.getElementById('c')!;
    expect([ref.current === e, e.className, e.dataset.x, e.dataset.component]).toEqual([true, 'srp-chat extra', 'y', 'chat']);
    await expect.element(page.getByRole('log', { name: 'Support' })).toBeVisible();
    await userEvent.click(page.getByRole('button', { name: 'before' }));
    await userEvent.tab();
    expect(document.activeElement).toBe(log());
    expect(css(log()).outlineStyle).toBe('solid');
  });

  test('opens at the newest message', async () => {
    await render(<Live api={{}} />);
    await expect.poll(() => atBottom(log())).toBe(true);
  });

  test('with focus on the log, the arrow keys, PageUp, PageDown, Home and End scroll it', async () => {
    await render(<Live api={{}} />);
    await expect.poll(() => atBottom(log())).toBe(true);
    log().focus();
    const top = () => log().scrollTop;
    // A key scrolls smoothly: wait until it stops before reading where it stopped.
    const settled = async () => { let last = -1; await expect.poll(async () => { const now = top(); const same = now === last; last = now; await new Promise((r) => setTimeout(r, 60)); return same; }).toBe(true); return top(); };
    let at = await settled();
    await userEvent.keyboard('{ArrowUp}');
    await expect.poll(top).toBeLessThan(at);
    at = await settled();
    await userEvent.keyboard('{PageUp}');
    await expect.poll(top).toBeLessThan(at);
    at = await settled();
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(top).toBeGreaterThan(at);
    // As below: WebKit stops Home 9px short when it lands while ArrowDown's smooth scroll is still running.
    await settled();
    await userEvent.keyboard('{Home}');
    await expect.poll(top).toBe(0);
    // Let Home's smooth scroll finish: a PageDown that arrives while it's still running can be dropped (GR202).
    await settled();
    await userEvent.keyboard('{PageDown}');
    await expect.poll(top).toBeGreaterThan(0);
    await userEvent.keyboard('{End}');
    await expect.poll(() => atBottom(log())).toBe(true);
  });

  test('at the bottom, a new message keeps it at the bottom, with no jump button', async () => {
    const api: { add?: (n: number) => void } = {};
    await render(<Live api={api} />);
    React.act(() => api.add!(2));
    await expect.poll(() => atBottom(log())).toBe(true);
    expect(jumpButton()).toBe(null);
  });

  test('at the bottom, a message above that grows and moves the scroll down (the browser keeping its place) keeps the reader at the bottom', async () => {
    await render(<div style={{ height: '300px', display: 'flex' }}><Chat aria-label="Support" style={{ flex: 'auto' }}>{msgs(0, 20)}</Chat></div>);
    await expect.poll(() => atBottom(log())).toBe(true);
    // Scroll anchoring: a message above the view grows, and the browser moves the scroll down to keep the view still,
    // with the scroll event before the ResizeObserver's report (as when a message out of view is first drawn).
    const l = log(), top = l.scrollTop;
    (l.children[2] as HTMLElement).style.paddingBlockEnd = '200px';
    l.scrollTop = top + 20;
    l.dispatchEvent(new Event('scroll'));
    await expect.poll(() => atBottom(l)).toBe(true);
    expect(jumpButton()).toBe(null);
  });

  test('scrolled up, new messages leave the reader where they are and show "2 new messages", which jumps down and focuses the log', async () => {
    const api: { add?: (n: number) => void } = {};
    await render(<SerupaProvider locale="en-US"><Live api={api} /></SerupaProvider>);
    log().scrollTop = 0;
    log().dispatchEvent(new Event('scroll'));
    React.act(() => api.add!(2));
    const jump = page.getByRole('button', { name: '2 new messages' });
    await expect.element(jump).toBeVisible();
    expect(log().scrollTop).toBe(0);
    await userEvent.click(jump);
    await expect.poll(() => atBottom(log())).toBe(true);
    expect([document.activeElement === log(), jumpButton()]).toEqual([true, null]);
  });

  test('earlier messages loaded at the top keep the message the reader was on in place', async () => {
    const api: { older?: (n: number) => void } = {};
    await render(<Live api={api} />);
    log().scrollTop = 100;
    log().dispatchEvent(new Event('scroll'));
    const on = [...log().children].find((c) => c.getBoundingClientRect().top >= log().getBoundingClientRect().top)!;
    const before = on.getBoundingClientRect().top;
    React.act(() => api.older!(5));
    await expect.poll(() => Math.abs(on.getBoundingClientRect().top - before)).toBeLessThanOrEqual(1);
    expect(jumpButton()).toBe(null);
  });

  test('hasOlder adds "Load earlier messages", which calls onLoadOlder; loadingOlder says it is loading and doesn\'t call again', async () => {
    let calls = 0;
    const { rerender } = await render(<Chat aria-label="S" hasOlder onLoadOlder={() => calls++}><ChatMessage>Hi</ChatMessage></Chat>);
    await userEvent.click(page.getByRole('button', { name: 'Load earlier messages' }));
    await rerender(<Chat aria-label="S" hasOlder loadingOlder onLoadOlder={() => calls++}><ChatMessage>Hi</ChatMessage></Chat>);
    await expect.element(page.getByRole('button', { name: /Loading earlier messages/ })).toBeVisible();
    expect(calls).toBe(1);
  });
  test('keyboard: when "Load earlier messages" brings the last of them, focus moves to the log, not the page; the outer <div> takes no name', async () => {
    function Older() {
      const [from, setFrom] = React.useState(20);
      return <div style={{ height: '300px', display: 'flex', flexDirection: 'column' }}><Chat id="c" aria-label="Support" style={{ flex: 'auto' }} hasOlder={from > 0} onLoadOlder={() => setFrom((f) => f - 10)}>{msgs(from, 30)}</Chat></div>;
    }
    await render(<Older />);
    expect(document.getElementById('c')!.hasAttribute('aria-label')).toBe(false);
    const button = page.getByRole('button', { name: 'Load earlier messages' });
    // An earlier batch with more behind it: focus goes to the log, which is in view (the button is now above it).
    (button.element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement).toBe(log());
    expect(find(log(), 'Message 10')).not.toBe(null);
    // The last batch: the button goes away, and focus stays on the log.
    (button.element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => button.query()).toBe(null);
    expect(document.activeElement).toBe(log());
    expect(find(log(), 'Message 0')).not.toBe(null);
  });
});

describe('ChatMessage', () => {
  test('author, time and text; text keeps its line breaks and wraps a long word', async () => {
    await render(<div style={{ width: '240px' }}><ChatMessage id="m" author="Rina" time={new Date()}>{'Line one\nDonaudampfschifffahrtsgesellschaftskapitän'}</ChatMessage></div>);
    const m = document.getElementById('m')!;
    expect([m.dataset.component, !!find(m, 'Rina'), m.querySelector('time') != null, css(find(m, /^Line one/)).whiteSpace]).toEqual(['chat-message', true, true, 'pre-wrap']);
    expect(m.getBoundingClientRect().width).toBeLessThanOrEqual(240);
  });

  test('own: at the end, in the primary tint, and authored "You" unless named', async () => {
    await render(<div style={{ display: 'flex', flexDirection: 'column', width: '400px' }}><ChatMessage id="o" own>Hi</ChatMessage><ChatMessage id="t">Hi</ChatMessage></div>);
    const o = document.getElementById('o')!, t = document.getElementById('t')!;
    expect(find(o, 'You')).not.toBe(null);
    expect(o.getBoundingClientRect().right).toBeGreaterThan(t.getBoundingClientRect().right);
    expect(css(find(o, 'Hi')).backgroundColor).not.toBe(css(find(t, 'Hi')).backgroundColor);
  });

  test('hideAuthor leaves out the author and avatar on screen but still says who wrote it', async () => {
    await render(<ChatMessage id="h" author="Rina" avatar={<span>R</span>} hideAuthor>Second</ChatMessage>);
    const h = document.getElementById('h')!;
    // The name is there for screen readers only: clipped to nothing on screen; the avatar's place is empty.
    const name = find(h, 'Rina')!;
    expect([name.getBoundingClientRect().width <= 1, h.querySelector('[aria-hidden]')!.textContent]).toEqual([true, '']);
  });

  test('the avatar is hidden from screen readers', async () => {
    await render(<ChatMessage id="a" author="Rina" avatar={<span>R</span>}>Hi</ChatMessage>);
    expect(find(document.getElementById('a')!, 'R')!.closest('[aria-hidden]')!.getAttribute('aria-hidden')).toBe('true');
  });

  test('status: "Sending…", and "Not sent" with a "Try again" button that calls onRetry', async () => {
    let tries = 0;
    await render(<><ChatMessage id="s" own status="sending">A</ChatMessage><ChatMessage id="f" own status="failed" onRetry={() => tries++}>B</ChatMessage></>);
    expect(find(document.getElementById('s')!, 'Sending…')).not.toBe(null);
    expect(document.getElementById('f')!.classList.contains('srp-chat-message--failed')).toBe(true);
    await userEvent.click(page.getByRole('button', { name: 'Try again' }));
    expect(tries).toBe(1);
  });

  test('streaming marks it aria-busy; attachments sit under the text', async () => {
    await render(<ChatMessage id="st" streaming attachments={<span id="file">a.pdf</span>}>Partial</ChatMessage>);
    const st = document.getElementById('st')!;
    expect([st.getAttribute('aria-busy'), !!(find(st, 'Partial')!.compareDocumentPosition(document.getElementById('file')!) & Node.DOCUMENT_POSITION_FOLLOWING)]).toEqual(['true', true]);
  });

  test('its words come from the labels', async () => {
    await render(<SerupaProvider labels={idLabels}><ChatMessage id="i" own status="failed" onRetry={() => {}}>A</ChatMessage></SerupaProvider>);
    expect(find(document.getElementById('i')!, 'Anda')).not.toBe(null);
    await expect.element(page.getByRole('button', { name: 'Coba lagi' })).toBeVisible();
  });

  test('text, authors, times and "Not sent" read 4.5:1 in every theme, on both bubbles and the page', async () => {
    await render(<><ChatMessage id="x" author="Rina" time={new Date()}>Hi</ChatMessage><ChatMessage id="y" own status="failed">Me</ChatMessage><ChatDivider id="d">Today</ChatDivider></>);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const pg = css(document.body).backgroundColor, x = document.getElementById('x')!, y = document.getElementById('y')!;
      for (const [name, el] of [['others', x], ['own', y]] as const) {
        const b = find(el, name === 'own' ? 'Me' : 'Hi')!;
        expect(contrast(css(b).color, css(b).backgroundColor), th + ' ' + name).toBeGreaterThanOrEqual(4.5);
      }
      expect(contrast(css(x.querySelector('time')).color, pg), th + ' time').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(find(y, /Not sent/)).color, pg), th + ' not sent').toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(find(y, 'Me')).borderTopColor, pg), th + ' failed outline').toBeGreaterThanOrEqual(3);
      expect(contrast(css(document.getElementById('d')).color, pg), th + ' divider').toBeGreaterThanOrEqual(4.5);
    }
    document.documentElement.removeAttribute('data-theme');
  });
});

describe('ChatMessage: an agent at work', () => {
  test('thinking says "Thinking…" until its words arrive, which take its place', async () => {
    const r = await render(<ChatMessage id="t" author="Assistant" thinking />);
    await expect.element(page.getByRole('progressbar', { name: 'Thinking…' })).toBeInTheDocument();
    await r.rerender(<ChatMessage id="t" author="Assistant" thinking>Here it is</ChatMessage>);
    expect([page.getByRole('progressbar', { name: 'Thinking…' }).query(), find(document.getElementById('t')!, 'Here it is') != null]).toEqual([null, true]);
  });

  test('"Thought for …" fades to its hover color over motion-hover, as a Link does', async () => {
    await render(<ChatMessage id="rf" author="Assistant" reasoning="First I checked the order." reasoningTime={12}>Done</ChatMessage>);
    const t = document.querySelector('#rf summary')!;
    const s = withMotion(() => [css(t).transitionProperty, css(t).transitionDuration]);
    expect(s).toEqual(['color', '0.15s']);
  });

  test('reasoning sits closed under "Thought for 12 seconds", and opens from the keyboard', async () => {
    await render(<ChatMessage id="r" author="Assistant" reasoning="First I checked the order." reasoningTime={12.2}>Done</ChatMessage>);
    const d = document.querySelector<HTMLDetailsElement>('#r details')!;
    const sum = d.querySelector('summary')!;
    expect([d.open, sum.textContent]).toEqual([false, 'Thought for 12 seconds']);
    sum.focus();
    await userEvent.keyboard('{Enter}');
    expect(d.open).toBe(true);
    await expect.element(page.getByText('First I checked the order.')).toBeVisible();
  });

  test('without a time, or with a time that is not a number, it says "Reasoning"; one second is singular', async () => {
    await render(<><ChatMessage id="a" reasoning="x">A</ChatMessage><ChatMessage id="b" reasoning="x" reasoningTime={NaN}>B</ChatMessage><ChatMessage id="c" reasoning="x" reasoningTime={1}>C</ChatMessage></>);
    expect(['a', 'b', 'c'].map((id) => document.querySelector('#' + id + ' summary')!.textContent)).toEqual(['Reasoning', 'Reasoning', 'Thought for 1 second']);
  });

  test('steps sit above its words, in order', async () => {
    await render(<ChatMessage id="s" steps={[{ id: '1', label: 'Read the order', status: 'done' }]}>Answer</ChatMessage>);
    const m = document.getElementById('s')!;
    expect(!!(find(m, /^Read the order/)!.compareDocumentPosition(find(m, 'Answer')!) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  test('its new words come from the labels', async () => {
    await render(<SerupaProvider labels={idLabels}><ChatMessage id="i" thinking reasoning="x" reasoningTime={3} steps={[{ id: '1', label: 'Cari', status: 'running' }]} /></SerupaProvider>);
    await expect.element(page.getByRole('progressbar', { name: 'Berpikir…' })).toBeInTheDocument();
    const m = document.getElementById('i')!;
    expect([m.querySelector('summary')!.textContent, m.querySelector('li')!.textContent]).toEqual(['Berpikir selama 3 detik', 'Cari, Berjalan']);
  });

  test('reasoning and a done step read 4.5:1 in every theme', async () => {
    await render(<ChatMessage id="c" reasoning="Why" reasoningTime={2} steps={[{ id: '1', label: 'Step', status: 'done' }]}>A</ChatMessage>);
    const m = document.getElementById('c')!;
    m.querySelector('details')!.open = true;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const pg = css(document.body).backgroundColor;
      for (const el of [m.querySelector('summary')!, find(m, 'Why')!, find(m, /^Step/)!]) expect(contrast(css(el).color, pg), th + ' ' + el.textContent).toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(m.querySelector('li svg')).color, pg), th + ' done icon').toBeGreaterThanOrEqual(3);
    }
    document.documentElement.removeAttribute('data-theme');
  });
});

describe('ChatMessage: versions of a regenerated reply', () => {
  function Versions({ start = 2 }: { start?: number }) {
    const [b, setB] = React.useState(start);
    return <ChatMessage id="v" author="Assistant" branch={b} branches={3} onBranchChange={setB}>{'Version ' + b}</ChatMessage>;
  }

  test('"2 / 3" between previous and next, named "Response 2 of 3", and each button moves and says where it is', async () => {
    await render(<EnUS><Versions /></EnUS>);
    await expect.element(page.getByRole('group', { name: 'Response 2 of 3' })).toBeVisible();
    expect(find(document.getElementById('v')!, '2 / 3')).not.toBe(null);
    await page.getByRole('button', { name: 'Next response' }).click();
    await expect.element(page.getByText('Version 3')).toBeVisible();
    await expect.poll(() => announcerIdle() && said()).toBe('Response 3 of 3');
    await expect.element(page.getByRole('group', { name: 'Response 3 of 3' })).toBeVisible();
  });

  test('at either end its button stays focusable but does nothing', async () => {
    await render(<Versions start={1} />);
    const prev = page.getByRole('button', { name: 'Previous response' });
    await expect.element(prev).toHaveAttribute('aria-disabled', 'true');
    (prev.element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    expect([document.activeElement, find(document.getElementById('v')!, 'Version 1') != null]).toEqual([prev.element(), true]);
  });

  test('one version, or none, draws no switcher; a number past the end shows the last', async () => {
    await render(<><ChatMessage id="a" branch={1} branches={1}>A</ChatMessage><ChatMessage id="b" branch={9} branches={3}>B</ChatMessage></>);
    expect([document.querySelector('#a [role=group]'), document.querySelector('#b [role=group]')!.getAttribute('aria-label')]).toEqual([null, 'Response 3 of 3']);
  });
});

describe('ChatApproval', () => {
  function Ask() {
    const [status, setStatus] = React.useState<ChatApprovalStatus>('pending');
    return <ChatApproval id="ap" status={status} detail="Charges the card again" onApprove={() => setStatus('approved')} onDeny={() => setStatus('denied')}>Reverse refund 2</ChatApproval>;
  }

  test('a group named by what it will do, with Approve and Deny', async () => {
    await render(<Ask />);
    await expect.element(page.getByRole('group', { name: 'Reverse refund 2' })).toBeVisible();
    await expect.element(page.getByText('Charges the card again')).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Approve' })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Deny' })).toBeVisible();
  });

  test('Approve leaves "Approved: …", said once, with focus on it', async () => {
    await render(<Ask />);
    await page.getByRole('button', { name: 'Approve' }).click();
    const el = document.getElementById('ap')!;
    await expect.poll(() => el.textContent).toBe('Approved: Reverse refund 2');
    expect([document.activeElement, page.getByRole('button').query()]).toEqual([el, null]);
    await expect.poll(() => announcerIdle() && said()).toBe('Approved: Reverse refund 2');
  });

  test('Deny from the keyboard leaves "Denied: …"', async () => {
    await render(<Ask />);
    (page.getByRole('button', { name: 'Deny' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.getElementById('ap')!.textContent).toBe('Denied: Reverse refund 2');
    expect(document.activeElement).toBe(document.getElementById('ap'));
  });

  test('answered elsewhere, it says so but leaves focus where it is', async () => {
    const r = await render(<><button>Elsewhere</button><ChatApproval id="ap">Do it</ChatApproval></>);
    (page.getByRole('button', { name: 'Elsewhere' }).element() as HTMLElement).focus();
    await r.rerender(<><button>Elsewhere</button><ChatApproval id="ap" status="approved">Do it</ChatApproval></>);
    await expect.poll(() => announcerIdle() && said()).toBe('Approved: Do it');
    expect(document.activeElement!.textContent).toBe('Elsewhere');
  });

  test('its words come from the labels', async () => {
    await render(<SerupaProvider labels={idLabels}><ChatApproval id="ap" status="denied">X</ChatApproval><ChatApproval>Y</ChatApproval></SerupaProvider>);
    expect(document.getElementById('ap')!.textContent).toBe('Ditolak: X');
    await expect.element(page.getByRole('button', { name: 'Setujui' })).toBeVisible();
  });

  test('text and the record read 4.5:1 in every theme', async () => {
    await render(<><ChatApproval id="p" detail="Why">Do it</ChatApproval><ChatApproval id="d" status="approved">Done it</ChatApproval></>);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const pg = css(document.body).backgroundColor;
      for (const el of [find(document.getElementById('p')!, 'Do it')!, find(document.getElementById('p')!, 'Why')!, document.getElementById('d')!]) expect(contrast(css(el).color, pg), th + ' ' + el.textContent).toBeGreaterThanOrEqual(4.5);
    }
    document.documentElement.removeAttribute('data-theme');
  });
});

describe('ChatCitation', () => {
  test('a link that says its number and the host, without "www."; or your own words', async () => {
    await render(<EnUS><ChatCitation href="https://www.example.com/a" index={1} /><ChatCitation href="https://docs.example.com/b" index={2}>Refund policy</ChatCitation></EnUS>);
    await expect.element(page.getByRole('link', { name: '1 example.com' })).toHaveAttribute('href', 'https://www.example.com/a');
    await expect.element(page.getByRole('link', { name: '2 Refund policy' })).toBeVisible();
  });

  test('a relative link names this site; the number is in the locale\'s digits', async () => {
    await render(<SerupaProvider locale="ar-EG"><ChatCitation href="/help" index={3} /></SerupaProvider>);
    expect(page.getByRole('link').element().textContent).toBe('٣localhost');
  });

  test('its text reads 4.5:1 on a bubble in every theme', async () => {
    await render(<ChatMessage id="m">See <ChatCitation href="https://example.com" index={1} /></ChatMessage>);
    const a = document.querySelector('#m a')!;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      expect(contrast(css(a).color, css(a).backgroundColor), th).toBeGreaterThanOrEqual(4.5);
    }
    document.documentElement.removeAttribute('data-theme');
  });
});

describe('ChatSteps', () => {
  test('a list of steps, each saying its state in words, with its detail', async () => {
    await render(<ChatSteps steps={[{ id: 'a', label: 'Search', status: 'done', detail: '3 results' }, { id: 'b', label: 'Read', status: 'running' }, { id: 'c', label: 'Write', status: 'failed' }]} />);
    const items = [...document.querySelectorAll('ol li')];
    expect(items.map((li) => li.textContent)).toEqual(['Search, Done3 results', 'Read, In progress', 'Write, Failed']);
    expect(items.map((li) => li.firstElementChild!.getAttribute('aria-hidden'))).toEqual(['true', 'true', 'true']);   // each icon is decoration: the words say it
  });

  test('no steps draws nothing', async () => {
    const { container } = await render(<ChatSteps steps={[]} />);
    expect(container.querySelector('ol')?.children.length ?? 0).toBe(0);
  });
});

describe('ChatDivider', () => {
  test('a date reads "Today", "Yesterday" or the date in the locale\'s words; children replace it', async () => {
    const day = 86_400_000;
    await render(<SerupaProvider locale="en-US"><ChatDivider id="a" date={new Date()} /><ChatDivider id="b" date={Date.now() - day} /><ChatDivider id="c" date={new Date(2026, 0, 5)} /><ChatDivider id="d">New messages</ChatDivider></SerupaProvider>);
    expect(['a', 'b', 'c', 'd'].map((i) => document.getElementById(i)!.textContent)).toEqual(['Today', 'Yesterday', 'Jan 5, 2026', 'New messages']);
  });

  test('server-rendered on another day than the visitor\'s: no mismatch, and "Today" is the visitor\'s today', async () => {
    const { renderToString } = await import('react-dom/server');
    const { hydrateRoot } = await import('react-dom/client');
    const { flushSync } = await import('react-dom');
    const sent = new Date(2026, 10, 8, 4, 30);   // this morning, for the visitor
    const ui = <SerupaProvider locale="en-US"><ChatDivider id="srv" date={sent} /></SerupaProvider>;
    vi.useFakeTimers({ toFake: ['Date'] });
    const host = document.createElement('div');
    const errors: string[] = [], logError = console.error;
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      vi.setSystemTime(new Date(2026, 10, 9, 1, 0));   // the server is a day on: it would have said "Yesterday"
      host.innerHTML = renderToString(ui);
      document.body.appendChild(host);
      vi.setSystemTime(new Date(2026, 10, 8, 5, 0));
      console.error = (...a: unknown[]) => { errors.push(a.map(String).join(' ')); };
      flushSync(() => { root = hydrateRoot(host, ui, { onRecoverableError: (e) => errors.push(String(e)) }); });
      await new Promise((r) => setTimeout(r, 30));
    } finally { console.error = logError; vi.useRealTimers(); }
    try {
      expect([errors, document.getElementById('srv')!.textContent]).toEqual([[], 'Today']);
    } finally { root?.unmount(); host.remove(); }
  });

  // The clock runs on from a second before midnight (only Date is faked, so the component's own timer is real).
  async function atMidnight(day: Date, id: string) {
    vi.useFakeTimers({ toFake: ['Date'], shouldAdvanceTime: true });
    vi.setSystemTime(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59));
    const r = await render(<SerupaProvider locale="en-US"><ChatDivider id={id} date={new Date(day.getFullYear(), day.getMonth(), day.getDate(), 9, 0)} /></SerupaProvider>);
    return r;
  }
  test('"Today" becomes "Yesterday" at midnight, with no other render', async () => {
    try {
      await atMidnight(new Date(2026, 10, 8), 'mid');
      expect(document.getElementById('mid')!.textContent).toBe('Today');
      await expect.poll(() => document.getElementById('mid')!.textContent, { timeout: 4000 }).toBe('Yesterday');
    } finally { vi.useRealTimers(); }
  });

  test('across a clock change (Europe/London), "Today" turns at midnight, not an hour late', async () => {
    const session = server.browser === 'chromium' ? (cdp() as unknown as { send: (m: string, p?: object) => Promise<unknown> }) : null;
    if (!session) return;
    await session.send('Emulation.setTimezoneOverride', { timezoneId: 'Europe/London' });
    try {
      // 29 March 2026 has 23 hours (clocks forward at 1am): today's start plus 24 hours is 1am on the 30th.
      const { unmount } = await atMidnight(new Date(2026, 2, 29), 'dst');
      expect(document.getElementById('dst')!.textContent).toBe('Today');
      await expect.poll(() => document.getElementById('dst')!.textContent, { timeout: 4000 }).toBe('Yesterday');
      await unmount();
    } finally {
      vi.useRealTimers();
      await session.send('Emulation.setTimezoneOverride', { timezoneId: '' });
    }
  });
});

describe('ChatComposer', () => {
  test('beside wide actions on a phone the field keeps room to type, and the actions go under it', async () => {
    await render(<div style={{ width: 290 }}><ChatComposer onSend={() => {}} actions={<div id="tools" style={{ width: 168, height: 24 }} />} /></div>);
    const field = page.getByRole('textbox').element().getBoundingClientRect();
    expect(field.width).toBeGreaterThanOrEqual(160);
    expect(document.getElementById('tools')!.getBoundingClientRect().top).toBeGreaterThanOrEqual(field.bottom);
  });
  test('a field named "Message"; Enter sends the text and empties it, keeping focus there', async () => {
    const sent: string[] = [];
    await render(<ChatComposer onSend={(t) => sent.push(t)} />);
    const field = page.getByRole('textbox', { name: 'Message' });
    await userEvent.click(field);
    await userEvent.keyboard('Hello{Enter}');
    expect(sent).toEqual(['Hello']);
    await expect.element(field).toHaveValue('');
    expect(document.activeElement).toBe(field.element());
  });

  test('one line of the field is exactly as tall as Send, and they share top and bottom edges', async () => {
    await render(<div style={{ width: 480 }}><ChatComposer id="cc" onSend={() => {}} /></div>);
    const cc = document.getElementById('cc')!, box = cc.querySelector('textarea')!.parentElement!.getBoundingClientRect(), send = cc.querySelector('button[type="submit"]')!.getBoundingClientRect();
    expect([box.height, box.top, box.bottom]).toEqual([send.height, send.top, send.bottom]);
  });

  test('Shift+Enter starts a new line; the send button sends it all', async () => {
    const sent: string[] = [];
    await render(<ChatComposer onSend={(t) => sent.push(t)} />);
    await userEvent.click(page.getByRole('textbox', { name: 'Message' }));
    await userEvent.keyboard('One{Shift>}{Enter}{/Shift}Two');
    await userEvent.click(page.getByRole('button', { name: 'Send' }));
    expect(sent).toEqual(['One\nTwo']);
  });

  test('an empty or blank field sends nothing, and the send button says it is unavailable', async () => {
    const sent: string[] = [];
    await render(<ChatComposer onSend={(t) => sent.push(t)} />);
    await expect.element(page.getByRole('button', { name: 'Send' })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(page.getByRole('textbox', { name: 'Message' }));
    await userEvent.keyboard('   {Enter}');
    expect(sent).toEqual([]);
  });

  test('Enter while an input method composes doesn\'t send', async () => {
    const sent: string[] = [];
    await render(<ChatComposer defaultValue="にほん" onSend={(t) => sent.push(t)} />);
    const field = page.getByRole('textbox', { name: 'Message' }).element();
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
    expect(sent).toEqual([]);
  });

  test('controlled: value and onValueChange; the app empties it', async () => {
    const changes: string[] = [];
    function C() { const [v, setV] = React.useState('Hi'); return <ChatComposer value={v} onValueChange={(x) => { changes.push(x); setV(x); }} onSend={() => setV('')} />; }
    await render(<C />);
    await userEvent.click(page.getByRole('textbox', { name: 'Message' }));
    await userEvent.keyboard('!');
    expect(changes).toEqual(['Hi!']);
    await userEvent.keyboard('{Enter}');
    await expect.element(page.getByRole('textbox', { name: 'Message' })).toHaveValue('');
  });

  test('streaming: a Stop button in place of Send calls onStop, and Enter doesn\'t send', async () => {
    let stops = 0; const sent: string[] = [];
    await render(<ChatComposer streaming defaultValue="Next" onStop={() => stops++} onSend={(t) => sent.push(t)} />);
    expect(document.querySelector('button[type=submit]')).toBe(null);
    await userEvent.click(page.getByRole('button', { name: 'Stop' }));
    await userEvent.click(page.getByRole('textbox', { name: 'Message' }));
    await userEvent.keyboard('{Enter}');
    expect([stops, sent]).toEqual([1, []]);
  });

  test('streaming without onStop: no Stop that does nothing; Send stays, off until the reply is done', async () => {
    const sent: string[] = [];
    const screen = await render(<ChatComposer streaming defaultValue="Next" onSend={(t) => sent.push(t)} />);
    expect(page.getByRole('button', { name: 'Stop' }).elements()).toHaveLength(0);
    await expect.element(page.getByRole('button', { name: 'Send' })).toHaveAttribute('aria-disabled', 'true');
    (page.getByRole('button', { name: 'Send' }).element() as HTMLButtonElement).click();
    expect(sent).toEqual([]);
    await screen.rerender(<ChatComposer defaultValue="Next" onSend={(t) => sent.push(t)} />);
    await userEvent.click(page.getByRole('button', { name: 'Send' }));
    expect(sent).toEqual(['Next']);
  });

  test('disabled turns the field and button off; aria-label renames the field', async () => {
    await render(<ChatComposer disabled aria-label="Reply to Rina" />);
    await expect.element(page.getByRole('textbox', { name: 'Reply to Rina' })).toBeDisabled();
    await expect.element(page.getByRole('button', { name: 'Send' })).toBeDisabled();
  });

  test('attachments sit above the field, actions before the send button', async () => {
    await render(<ChatComposer attachments={<span id="att">a.pdf</span>} actions={<button id="act">Attach</button>} />);
    const att = document.getElementById('att')!, act = document.getElementById('act')!, send = page.getByRole('button', { name: 'Send' }).element();
    expect(att.getBoundingClientRect().bottom).toBeLessThanOrEqual(page.getByRole('textbox').element().getBoundingClientRect().top);
    expect(act.compareDocumentPosition(send) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('Chat: watching messages grow (GR240)', () => {
  function Stream({ api }: { api: { set?: (n: number, last: string) => void } }) {
    const [state, setState] = React.useState({ n: 30, last: 'Thinking' });
    api.set = (n, last) => setState({ n, last });
    return <div style={{ height: '300px', display: 'flex', flexDirection: 'column' }}><Chat aria-label="Support" style={{ flex: 'auto' }}>
      {msgs(0, state.n)}<ChatMessage key={'reply' + state.n} author="Assistant" streaming>{state.last}</ChatMessage>
    </Chat></div>;
  }

  test('one ResizeObserver for the log: a streamed token observes nothing again, and a message added later is watched', async () => {
    const proto = ResizeObserver.prototype, realObserve = proto.observe;
    let observed = 0;
    proto.observe = function (this: ResizeObserver, ...a: Parameters<ResizeObserver['observe']>) { observed++; return realObserve.apply(this, a); };
    try {
      const api: { set?: (n: number, last: string) => void } = {};
      await render(<Stream api={api} />);
      await expect.poll(() => atBottom(log())).toBe(true);
      const atMount = observed;
      for (let i = 1; i <= 20; i++) { api.set!(30, 'Token '.repeat(i)); await new Promise((r) => requestAnimationFrame(r)); }
      expect(observed - atMount).toBe(0);
      // A message that arrives later is watched too: when it grows, the reader stays at the bottom.
      api.set!(31, 'Thinking');
      await expect.poll(() => observed - atMount).toBeGreaterThan(0);
      await expect.poll(() => atBottom(log())).toBe(true);
      api.set!(31, 'A long answer that wraps over several lines in this narrow log. '.repeat(8));
      await expect.poll(() => atBottom(log())).toBe(true);
    } finally { proto.observe = realObserve; }
  });
});

describe('Chat in print', () => {
  test('printed, the log shows every message, not only the ones scrolled into view; on screen it still scrolls', async () => {
    await render(<div style={{ height: 160, display: 'flex' }}><Chat aria-label="Support" style={{ flex: 'auto' }}>{msgs(0, 30)}</Chat></div>);
    const l = log();
    expect(l.scrollHeight).toBeGreaterThan(l.clientHeight + 100);
    await commands.printMedia(true);
    try {
      expect(l.scrollHeight - l.clientHeight).toBeLessThanOrEqual(1);
      expect(l.getBoundingClientRect().height).toBeGreaterThan(600);
    } finally { await commands.printMedia(false); }
    expect(l.scrollHeight).toBeGreaterThan(l.clientHeight + 100);
  });
});

describe('ChatReplyActions', () => {
  function Rated({ onFeedback }: { onFeedback: (f: ChatFeedback | null) => void }) {
    const [f, setF] = React.useState<ChatFeedback | null>(null);
    return <ChatReplyActions copyText="The answer" onRegenerate={() => {}} feedback={f} onFeedback={(n) => { setF(n); onFeedback(n); }} />;
  }

  test('a named group with only the buttons it is given', async () => {
    const screen = await render(<ChatReplyActions copyText="Hi" />);
    const group = screen.getByRole('group', { name: 'Response actions' }).element();
    expect([...group.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.textContent)).toEqual(['Copy']);
    await render(<ChatReplyActions onRegenerate={() => {}} aria-label="Reply 2 actions" />);
    expect(screen.getByRole('group', { name: 'Reply 2 actions' }).element().querySelectorAll('button').length).toBe(1);
  });

  test('Helpful and Not helpful are toggles: a rating is said, the other one comes off, and pressing it again takes it back', async () => {
    const onFeedback = vi.fn();
    const screen = await render(<Rated onFeedback={onFeedback} />);
    const good = screen.getByRole('button', { name: 'Helpful' }), bad = screen.getByRole('button', { name: 'Not helpful' });
    await good.click();
    await expect.element(good).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => announcerIdle() && said()).toBe('Thanks, noted');
    await bad.click();
    await expect.element(bad).toHaveAttribute('aria-pressed', 'true');
    await expect.element(good).toHaveAttribute('aria-pressed', 'false');
    await bad.click();
    await expect.element(bad).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(() => announcerIdle() && said()).toMatch(/Rating removed$/);
    expect(onFeedback.mock.calls).toEqual([['good'], ['bad'], [null]]);
  });

  test('Helpful and Not helpful show their names in a tooltip on keyboard focus, not only as a hover title', async () => {
    const screen = await render(<Rated onFeedback={() => {}} />);
    for (const name of ['Helpful', 'Not helpful']) {
      const b = screen.getByRole('button', { name }).element() as HTMLElement;
      const tip = () => { const t = document.getElementById((b.getAttribute('aria-labelledby') || '').split(' ').pop()!); return t && !t.hidden ? t.textContent : null; };
      expect(b.hasAttribute('title')).toBe(false);
      b.focus({ focusVisible: true });
      await expect.poll(tip).toBe(name);
    }
  });

  test('Regenerate calls onRegenerate, from the keyboard too', async () => {
    const onRegenerate = vi.fn();
    const screen = await render(<ChatReplyActions onRegenerate={onRegenerate} />);
    (screen.getByRole('button', { name: 'Regenerate' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    expect(onRegenerate).toHaveBeenCalledTimes(1);
  });

  test('its words come from the labels (Indonesian)', async () => {
    const screen = await render(<SerupaProvider labels={idLabels}><ChatReplyActions onRegenerate={() => {}} onFeedback={() => {}} /></SerupaProvider>);
    expect(screen.getByRole('group', { name: 'Tindakan jawaban' }).element()).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tidak membantu' }).element()).toBeTruthy();
  });
});

describe('Chat labels', () => {
  test('chatNewMessages says the count as given, in the locale\'s digits ("٣ pesan baru")', () => {
    expect([idLabels.chatNewMessages(3, '٣')]).toEqual(['٣ pesan baru']);
  });
});

describe('Chat: the 18 December audit, run 3', () => {

  test('scrolled up, a log that drops its oldest message as it adds one still shows "1 new message"', async () => {
    const ui = (start: number, count: number) => (
      <SerupaProvider locale="en-US"><div style={{ height: 160, display: 'flex', flexDirection: 'column' }}>
        <Chat aria-label="Support" style={{ flex: 'auto' }}>{msgs(start, start + count)}</Chat>
      </div></SerupaProvider>
    );
    const { rerender } = await render(ui(0, 20));
    const l = log();
    l.scrollTop = 0;
    l.dispatchEvent(new Event('scroll'));
    await new Promise((r) => requestAnimationFrame(r));
    await rerender(ui(1, 20));
    await expect.element(page.getByRole('button', { name: /1 new message/i })).toBeVisible();
  });

  test('ChatApproval answered after the reader moved on leaves focus where they put it', async () => {
    const ui = (status: ChatApprovalStatus) => <><ChatApproval status={status} onApprove={() => {}}>Refund order 1042</ChatApproval><button type="button" id="other">Other</button></>;
    const { rerender } = await render(ui('pending'));
    await userEvent.click(page.getByRole('button', { name: 'Approve' }));
    (document.getElementById('other') as HTMLElement).focus();
    await rerender(ui('approved'));
    await new Promise((r) => requestAnimationFrame(r));
    expect(document.activeElement?.id).toBe('other');
  });

  test('ChatComposer puts its draft back on form.reset()', async () => {
    const screen = await render(<ChatComposer id="cc" defaultValue="Draft" />);
    const input = screen.getByRole('textbox').element() as HTMLTextAreaElement;
    await userEvent.fill(input, 'Edited');
    (document.getElementById('cc') as HTMLFormElement).reset();
    await expect.poll(() => input.value).toBe('Draft');
  });

  test('ChatCitation with a relative href names the site it is on, read from the page; a full one names its own', async () => {
    const real = location.hostname;
    await render(<SerupaProvider locale="en-US"><ChatCitation href="/docs/guide" index={1} /><ChatCitation href="https://www.example.com/a" index={2} /></SerupaProvider>);
    const [a, b] = page.getByRole('link').elements();
    expect([a!.textContent, b!.textContent]).toEqual(['1' + real, '2example.com']);
    // On the server the site isn't known: the address, never a made-up "localhost".
    expect(renderToString(<ChatCitation href="/docs/guide" index={1} />)).not.toContain('localhost');
  });
});

// AUD-004: every new message restyled the whole log, 7,000 elements at 1,000 messages (an append took 150 ms in a
// production build). A message out of view is now skipped until it scrolls near (content-visibility), so an append
// restyles about one element per message and lays out only what is in view. Counted from Chrome's own trace, not
// timed, so a slow runner can't fail it.
describe('Chat with a long history', () => {
  type Trace = { name: string; args?: { elementCount?: number; beginData?: { totalObjects?: number } } };
  type Session = { send: (m: string, p?: object) => Promise<unknown>; on: (e: string, f: (d: { value: Trace[] }) => void) => void; off: (e: string, f: (d: { value: Trace[] }) => void) => void };

  test.runIf(server.browser === 'chromium')('adding a message to 1,000 restyles about one element per message and lays out what is in view, not the whole log', async () => {
    const api: { add?: () => void } = {};
    function Long() {
      const [n, setN] = React.useState(1000);
      api.add = () => setN((x) => x + 1);
      return <div style={{ height: '300px', display: 'flex' }}><Chat aria-label="Support" style={{ flex: 'auto' }}>{msgs(0, n)}</Chat></div>;
    }
    await render(<Long />);
    await expect.poll(() => atBottom(log())).toBe(true);
    // A web font that finishes loading while the trace runs restyles the whole log, which is the page's work, not the
    // new message's (3,631 elements in the Thai nightly on 30 Dec 2026): measure once the fonts are in.
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const session = cdp() as unknown as Session, events: Trace[] = [];
    const collect = (d: { value: Trace[] }) => { events.push(...d.value); };
    session.on('Tracing.dataCollected', collect);
    try {
      await session.send('Tracing.start', { traceConfig: { includedCategories: ['devtools.timeline'] }, transferMode: 'ReportEvents' });
      React.act(() => api.add!());
      await expect.poll(() => atBottom(log()) && log().children.length).toBe(1001);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await session.send('Tracing.end');
      await expect.poll(() => events.some((e) => e.name === 'UpdateLayoutTree')).toBe(true);
    } finally { session.off('Tracing.dataCollected', collect); }
    const restyled = Math.max(...events.filter((e) => e.name === 'UpdateLayoutTree').map((e) => e.args?.elementCount ?? 0));
    const laidOut = Math.max(...events.filter((e) => e.name === 'Layout').map((e) => e.args?.beginData?.totalObjects ?? 0));
    // Before: 7,013 elements restyled and 8,015 boxes laid out. Now about 1,100 of each.
    expect(restyled).toBeLessThan(2000);
    expect(laidOut).toBeLessThan(2000);
    // Out of view, the first message is skipped, and its text is still in the page for find in page and screen readers.
    const first = log().firstElementChild!, text = find(first, 'Message 0')!;
    await expect.poll(() => text.checkVisibility({ contentVisibilityAuto: true })).toBe(false);
    expect(first.textContent).toBe('RinaMessage 0');
  });
});

describe('Chat (bug hunt, 19 December)', () => {
  test('ChatMessage own with custom author and hideAuthor keeps custom author for screen readers', async () => {
    await render(<ChatMessage id="fv-p1" own author="Admin Rina" hideAuthor>Second</ChatMessage>);
    expect(document.getElementById('fv-p1')?.textContent).toContain('Admin Rina');
    expect(document.getElementById('fv-p1')?.textContent).not.toContain('You');
  });

  test('ChatMessage thinking with false or empty array children still shows Thinking and no empty bubble', async () => {
    await render(
      <>
        <ChatMessage author="Assistant" thinking>{false}</ChatMessage>
        <ChatMessage author="Assistant" thinking>{[]}</ChatMessage>
      </>
    );
    await expect.element(page.getByRole('progressbar', { name: 'Thinking…' }).first()).toBeInTheDocument();
    expect(page.getByRole('progressbar', { name: 'Thinking…' }).elements()).toHaveLength(2);
    // No empty bubble: the bubble is the only part with dir="auto" here.
    expect(document.querySelectorAll('[data-component="chat-message"] [dir="auto"]')).toHaveLength(0);
  });

  test('Chat clears unread jump button when unread messages are removed while scrolled up', async () => {
    const api: { set?: (from: number, to: number) => void } = {};
    function Dyn() {
      const [r, setR] = React.useState([10, 30]);
      api.set = (a, b) => setR([a, b]);
      return <div style={{ height: '300px', display: 'flex', flexDirection: 'column' }}><Chat aria-label="Support" style={{ flex: 'auto' }}>{msgs(r[0]!, r[1]!)}</Chat></div>;
    }
    await render(<EnUS><Dyn /></EnUS>);
    await expect.poll(() => atBottom(log())).toBe(true);
    log().scrollTop = 0;
    log().dispatchEvent(new Event('scroll'));
    React.act(() => api.set!(10, 32));
    await expect.element(page.getByRole('button', { name: '2 new messages' })).toBeVisible();
    React.act(() => api.set!(10, 30));
    await expect.poll(() => jumpButton()).toBe(null);
  });

  test('ChatComposer uncontrolled mode calls onSend only once on rapid double-click or double-Enter', async () => {
    const onSendClick = vi.fn();
    await render(<ChatComposer defaultValue="Hello" onSend={onSendClick} />);
    const btn = page.getByRole('button', { name: 'Send' }).element() as HTMLButtonElement;
    btn.click();
    btn.click();
    expect(onSendClick).toHaveBeenCalledTimes(1);

    const onSendKey = vi.fn();
    await render(<ChatComposer aria-label="Reply" defaultValue="World" onSend={onSendKey} />);
    const field = page.getByRole('textbox', { name: 'Reply' }).element() as HTMLTextAreaElement;
    field.focus();
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(onSendKey).toHaveBeenCalledTimes(1);
  });

  test('Chat clears asked state after a failed Load earlier messages attempt', async () => {
    const ui = (loadingOlder: boolean, from: number) => (
      <div style={{ height: '300px', display: 'flex', flexDirection: 'column' }}>
        <Chat aria-label="Support" style={{ flex: 'auto' }} hasOlder loadingOlder={loadingOlder} onLoadOlder={() => {}}>{msgs(from, 30)}</Chat>
      </div>
    );
    const { rerender } = await render(ui(false, 20));
    (page.getByRole('button', { name: 'Load earlier messages' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    await rerender(ui(true, 20));
    await rerender(ui(false, 20));
    (document.activeElement as HTMLElement | null)?.blur?.();
    await rerender(ui(false, 10));
    await expect.poll(() => document.activeElement).toBe(document.body);
  });

  test('ChatMessage does not announce a new branch when parent keeps branch unchanged', async () => {
    const onBranch = vi.fn();
    await render(<EnUS><ChatMessage author="Assistant" branch={1} branches={3} onBranchChange={onBranch}>Version 1</ChatMessage></EnUS>);
    await userEvent.click(page.getByRole('button', { name: 'Next response' }));
    expect(onBranch).toHaveBeenCalledWith(2);
    await expect.poll(() => announcerIdle()).toBe(true);
    expect(said()).not.toBe('Response 2 of 3');
  });

  test('ChatApproval clears pressed state when status stays pending', async () => {
    const ui = (status: ChatApprovalStatus) => <ChatApproval status={status} onApprove={() => {}}>Refund order 1042</ChatApproval>;
    const { rerender } = await render(ui('pending'));
    await userEvent.click(page.getByRole('button', { name: 'Approve' }));
    (document.activeElement as HTMLElement | null)?.blur?.();
    await rerender(ui('approved'));
    await expect.poll(() => document.activeElement).toBe(document.body);
  });
});

describe('hunt s2', () => {
  test('hunt: a divider given a date-only string ("2026-01-05") names that day, as a local date does', async () => {
    // The reader's own day, never UTC midnight (the day before west of UTC). No time-zone override here: it reaches every test file running in the tab.
    await render(<SerupaProvider locale="en-US"><ChatDivider id="iso" date="2026-01-05" /><ChatDivider id="local" date={new Date(2026, 0, 5)} /></SerupaProvider>);
    expect(document.getElementById('iso')!.textContent).toBe(document.getElementById('local')!.textContent);
    expect(document.getElementById('iso')!.textContent).toBe('Jan 5, 2026');
  });
});

describe('Chat: Load earlier messages, pressed twice', () => {
  test('two quick presses before the app shows it is loading ask once; once the load ends, a press asks again', async () => {
    const onLoadOlder = vi.fn();
    const view = (loading: boolean) => (
      <SerupaProvider locale="en-US">
        <Chat aria-label="Messages" hasOlder loadingOlder={loading} onLoadOlder={onLoadOlder}>
          <ChatMessage key="1" author="Ana">Hello</ChatMessage>
        </Chat>
      </SerupaProvider>
    );
    const screen = await render(view(false));
    const twice = () => { const b = page.getByRole('button', { name: 'Load earlier messages' }).element() as HTMLButtonElement; b.click(); b.click(); };
    twice();
    expect(onLoadOlder).toHaveBeenCalledTimes(1);
    // The load ran and failed: nothing new came, and the button is free again.
    await screen.rerender(view(true));
    await screen.rerender(view(false));
    twice();
    expect(onLoadOlder).toHaveBeenCalledTimes(2);
  });

  test('without loadingOlder, a load that brought nothing can be asked for again', async () => {
    const onLoadOlder = vi.fn();   // offline: nothing comes, and the app shows no loading
    await render(
      <SerupaProvider locale="en-US">
        <Chat aria-label="Messages" hasOlder onLoadOlder={onLoadOlder}>
          <ChatMessage key="1" author="Ana">Hello</ChatMessage>
        </Chat>
      </SerupaProvider>,
    );
    await userEvent.click(page.getByRole('button', { name: 'Load earlier messages' }));
    expect(onLoadOlder).toHaveBeenCalledTimes(1);
    await userEvent.click(page.getByRole('button', { name: 'Load earlier messages' }));
    expect(onLoadOlder).toHaveBeenCalledTimes(2);
  });
});
