import * as React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { Heading } from '../../components/Heading/Heading';
import { userEvent } from 'vitest/browser';
import { Onboarding, type SetupStep } from './Onboarding';
import { hydrateAfterServer } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
const latin = (t: string | null | undefined) => (t ?? '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));
// A name with its digits in Latin or Arabic-Indic, for a role query that runs in every locale.
const digits = (s: string) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\d/g, (d) => `[${d}${String.fromCharCode(0x660 + Number(d))}]`)}$`);

const active = () => document.activeElement as HTMLElement;
const said = () => latin([...document.querySelectorAll('[aria-live="polite"]')].map((e) => e.textContent || '').join(' '));
const KEY = 'serupa-test-onboarding';
const steps: SetupStep[] = [
  { id: 'a', title: 'Add your photo', description: 'So your team knows you.', action: { label: 'Edit your profile', href: '/profile' } },
  { id: 'b', title: 'Invite your team', description: 'Work with people.', action: { label: 'Invite people', href: '/invite' } },
];

afterEach(() => { window.localStorage.removeItem(KEY); });

// Onboarding (PT11): the steps are a list of headings, each tick is said in words, and progress survives a reload.
describe('Patterns/Onboarding', () => {
  test('each section heading is the size every pattern gives one (an h2 at lg), set by Heading, not a text class', async () => {
    await render(<Onboarding />);
    await render(<div id="probe-lg"><Heading level={2} size="lg">Probe</Heading></div>);
    const look = (h: Element) => { const c = getComputedStyle(h); return [c.fontSize, c.lineHeight, c.letterSpacing].join(' '); };
    const want = look(document.querySelector('#probe-lg h2')!);
    const h2s = [...document.querySelectorAll('h2')].filter((h) => !h.closest('#probe, #probe-lg, dialog'));
    expect(h2s.length).toBeGreaterThan(0);
    expect(h2s.map(look)).toEqual(h2s.map(() => want));
  });

  test('one main and one h1, headings without a skipped level, and the steps an ordered list', async () => {
    await render(<Onboarding />);
    expect([document.querySelectorAll('main').length, document.querySelectorAll('h1').length]).toEqual([1, 1]);
    // The page's title is set off from what's under it by the page header's line, as on the other app pages.
    const ruled = (e: Element | null): boolean => !!e && e.tagName !== 'MAIN' && (getComputedStyle(e).borderBottomWidth !== '0px' || ruled(e.parentElement));
    expect(ruled(document.querySelector('h1'))).toBe(true);
    const levels = [...document.querySelectorAll('main h1, main h2, main h3')].map((h) => Number(h.tagName[1]));
    levels.forEach((l, i) => { if (i > 0) expect(l - levels[i - 1]!).toBeLessThanOrEqual(1); });
    expect(document.querySelectorAll('main ol > li').length).toBe(4);
    expect(document.querySelectorAll('main ol > li h3').length).toBe(4);
    expect(latin(document.querySelector('[role="progressbar"]')?.getAttribute('aria-valuetext'))).toBe('0 of 4 steps done');
  });

  test('Take a quick tour walks the page: the checklist, the projects, then an end; Done puts focus back on the button', async () => {
    const screen = await render(<Onboarding />);
    const start = screen.getByRole('button', { name: 'Take a quick tour' });
    await start.click();
    await expect.element(screen.getByRole('dialog', { name: 'Your setup checklist' })).toBeVisible();
    await screen.getByRole('button', { name: 'Next' }).click();
    await expect.element(screen.getByRole('dialog', { name: 'Your projects' })).toBeVisible();
    await screen.getByRole('button', { name: 'Next' }).click();
    await screen.getByRole('button', { name: 'Done' }).click();
    await expect.poll(() => document.activeElement).toBe(start.element());
    expect(screen.getByRole('dialog').elements()).toHaveLength(0);
  });

  test('every step links to where it is done', async () => {
    const screen = await render(<Onboarding steps={steps} />);
    await expect.element(screen.getByRole('link', { name: 'Edit your profile' })).toHaveAttribute('href', '/profile');
    await expect.element(screen.getByRole('link', { name: 'Invite people' })).toHaveAttribute('href', '/invite');
  });

  test('ticking a step by keyboard says the new count, marks it "Done" in words, and reports the state', async () => {
    const onChange = vi.fn();
    const screen = await render(<Onboarding steps={steps} onChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'Mark “Add your photo” as done' });
    (box.element() as HTMLElement).focus();
    await userEvent.keyboard(' ');
    await expect.element(box).toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith({ done: ['a'], hidden: false });
    await vi.waitFor(() => expect(said()).toContain('1 of 2 steps done'));
    expect(latin(document.querySelector('[role="progressbar"]')?.getAttribute('aria-valuetext'))).toBe('1 of 2 steps done');
    expect(document.querySelector('main ol > li')!.textContent).toContain('Done');
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith({ done: [], hidden: false });
  });

  test('the last tick says "You\'re all set" and shows the way on', async () => {
    const screen = await render(<Onboarding steps={steps} initial={{ done: ['a'] }} dashboardHref="/home" />);
    await screen.getByRole('checkbox', { name: 'Mark “Invite your team” as done' }).click();
    await vi.waitFor(() => expect(said()).toContain('2 of 2 steps done. You’re all set.'));
    await expect.element(screen.getByRole('heading', { name: 'You’re all set', level: 3 })).toBeVisible();
    await expect.element(screen.getByRole('link', { name: 'Go to your dashboard' })).toHaveAttribute('href', '/home');
  });

  test('progress is kept under saveKey: a remount picks up where it was, and unknown ids are dropped', async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ done: ['b', 'gone'] }));
    const first = await render(<Onboarding steps={steps} saveKey={KEY} />);
    await expect.element(first.getByRole('checkbox', { name: 'Mark “Invite your team” as done' })).toBeChecked();
    await first.getByRole('checkbox', { name: 'Mark “Add your photo” as done' }).click();
    expect(JSON.parse(window.localStorage.getItem(KEY)!)).toEqual({ done: ['a', 'b'], hidden: false });
    await first.unmount();
    window.localStorage.setItem(KEY, 'not json');
    const second = await render(<Onboarding steps={steps} saveKey={KEY} initial={{ done: ['a'] }} />);
    await expect.element(second.getByRole('checkbox', { name: 'Mark “Add your photo” as done' })).toBeChecked();
  });

  test('something else kept under saveKey (not this page\'s shape) is left out, and the page still shows', async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ done: 'b', hidden: 'yes' }));
    const first = await render(<Onboarding steps={steps} saveKey={KEY} />);
    await expect.element(first.getByRole('checkbox', { name: 'Mark “Invite your team” as done' })).not.toBeChecked();
    await first.unmount();
    window.localStorage.setItem(KEY, JSON.stringify({ done: ['b', 7, null] }));
    const second = await render(<Onboarding steps={steps} saveKey={KEY} />);
    await expect.element(second.getByRole('checkbox', { name: 'Mark “Invite your team” as done' })).toBeChecked();
  });

  test('a storage that throws is ignored', async () => {
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    const screen = await render(<Onboarding steps={steps} saveKey={KEY} />);
    await screen.getByRole('checkbox', { name: 'Mark “Add your photo” as done' }).click();
    await expect.element(screen.getByRole('checkbox', { name: 'Mark “Add your photo” as done' })).toBeChecked();
    set.mockRestore();
  });

  test('hiding the checklist moves focus to "Show the checklist", and showing it moves focus to its heading', async () => {
    const screen = await render(<Onboarding steps={steps} initial={{ done: ['a'] }} />);
    await screen.getByRole('button', { name: 'Hide the checklist' }).click();
    await vi.waitFor(() => expect(latin(active().textContent)).toBe('Show the checklist'));
    await expect.element(screen.getByRole('heading', { name: digits('Set up your workspace: 1 of 2 steps done'), level: 2 })).toBeVisible();
    expect(document.querySelector('main ol')).toBeNull();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(active().tagName).toBe('H2'));
    expect(latin(active().textContent)).toBe('Set up your workspace');
  });

  test('the skip link is first and leads into main', async () => {
    await render(<Onboarding steps={steps} />);
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('the steps keep role="list", since Safari stops calling a list without bullets a list (GR151)', async () => {
    await render(<Onboarding steps={steps} />);
    const bare = [...document.querySelectorAll('ul, ol')].filter((l) => getComputedStyle(l).listStyleType === 'none' && !l.closest('nav'));
    expect(bare.map((l) => l.getAttribute('role'))).toEqual(['list']);
  });

  test('a long title or a URL in a description wraps inside its card at 320 px (GR150)', async () => {
    const long: SetupStep[] = [{ id: 'kb', title: 'Kundendienstwissensdatenbank verbinden',
      description: 'https://beispiel.de/einstellungen/integrationen/kundendienstwissensdatenbank', action: { label: 'Verbinden', href: '/kb' } }];
    await render(<div style={{ width: 320 }}><Onboarding steps={long} /></div>);
    const card = document.querySelector('main ol > li') as HTMLElement;
    const main = document.querySelector('main') as HTMLElement;
    expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
    expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth);
  });

  test('hidden, the checklist is one row: its heading at the start, Show the checklist beside it', async () => {
    const sideBySide = (a: Element, b: Element) => { const r = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return r.top < q.bottom && q.top < r.bottom && (r.right <= q.left || q.right <= r.left); };
    const screen = await render(<Onboarding steps={steps} initial={{ done: [], hidden: true }} />);
    const h = screen.getByRole('heading', { name: /^Set up your workspace/ }).element();
    const card = h.parentElement!   // the card the heading sits in;
    expect(sideBySide(h, screen.getByRole('button', { name: 'Show the checklist' }).element())).toBe(true);
    expect(Math.abs(h.getBoundingClientRect().left - card.getBoundingClientRect().left)).toBeLessThan(24);
  });

  test('counts follow the locale’s digits', async () => {
    const bodyText = () => document.body.textContent ?? '';
    await render(<SerupaProvider locale="ar-EG"><Onboarding /></SerupaProvider>);
    expect(bodyText()).toContain('٠ of ٤ steps done');
    expect(bodyText()).toContain('١. ');
  });

  test('while loading, one placeholder; a failed load says so, with Try again', async () => {
    const onRetry = vi.fn();
    const screen = await render(<Onboarding loading />);
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading your setup checklist']);
    expect(document.querySelectorAll('main h1')).toHaveLength(1);
    await screen.rerender(<Onboarding loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load your setup checklist' })).toBeVisible();
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('the progress that arrives once loading ends is where it starts', async () => {
    const screen = await render(<Onboarding loading />);
    await screen.rerender(<Onboarding initial={{ done: ['profile'] }} />);
    await expect.poll(() => document.querySelectorAll('main input[type="checkbox"]:checked').length).toBe(1);
  });

  test('server-rendered with saved progress: it hydrates with no mismatch, then shows the saved progress', async () => {
    localStorage.removeItem('onboarding-ssr');
    const r = await hydrateAfterServer(<Onboarding saveKey="onboarding-ssr" />, () => localStorage.setItem('onboarding-ssr', JSON.stringify({ done: ['profile', 'team'], hidden: false })));
    try {
      expect(r.errors).toEqual([]);
      expect(r.host.querySelectorAll('input[type="checkbox"]:checked')).toHaveLength(2);
    } finally { r.done(); localStorage.removeItem('onboarding-ssr'); }
  });
});

describe('Onboarding: Gemini, 25 December', () => {
  const progress = () => latin(document.querySelector('[role="progressbar"]')?.getAttribute('aria-valuetext'));
  const allSet = () => [...document.querySelectorAll('h3')].some((h) => h.textContent === 'You’re all set');
  test('BUG-003: a step done twice in what it starts with counts once', async () => {
    await render(<Onboarding steps={steps} initial={{ done: ['a', 'a'] }} />);
    expect([progress(), allSet()]).toEqual(['1 of 2 steps done', false]);
  });
  test('BUG-004: a done step taken away no longer counts', async () => {
    const three: SetupStep[] = [...steps, { id: 'c', title: 'Connect domain', description: 'Use your own URL.', action: { label: 'Connect', href: '/domain' } }];
    const screen = await render(<Onboarding steps={three} />);
    await screen.getByRole('checkbox', { name: 'Mark “Connect domain” as done' }).click();
    await screen.getByRole('checkbox', { name: 'Mark “Add your photo” as done' }).click();
    await screen.rerender(<Onboarding steps={steps} />);
    expect([progress(), allSet()]).toEqual(['1 of 2 steps done', false]);
  });
  test('BUG-005: another saveKey shows that workspace\'s progress, and leaves it as it was', async () => {
    window.localStorage.setItem('ob-ws-1', JSON.stringify({ done: ['a'], hidden: false }));
    window.localStorage.setItem('ob-ws-2', JSON.stringify({ done: ['b'], hidden: false }));
    try {
      const screen = await render(<Onboarding steps={steps} saveKey="ob-ws-1" />);
      await screen.getByRole('checkbox', { name: 'Mark “Add your photo” as done' }).click();
      await screen.rerender(<Onboarding steps={steps} saveKey="ob-ws-2" />);
      const ticked = (name: string) => (screen.getByRole('checkbox', { name }).element() as HTMLInputElement).checked;
      expect([ticked('Mark “Add your photo” as done'), ticked('Mark “Invite your team” as done')]).toEqual([false, true]);
      expect(JSON.parse(window.localStorage.getItem('ob-ws-2')!)).toEqual({ done: ['b'], hidden: false });
    } finally {
      window.localStorage.removeItem('ob-ws-1');
      window.localStorage.removeItem('ob-ws-2');
    }
  });
  test('BUG-015: no steps says nothing is done and shows no progress', async () => {
    await render(<Onboarding steps={[]} />);
    expect([allSet(), document.querySelector('[role="progressbar"]')]).toEqual([false, null]);
  });
});
