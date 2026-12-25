import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, contrast, css, keepMotion } from '../../../tools/test/vitest/helpers';
import { announcerIdle } from '../../internal/announce';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { Loader } from '../Loader/Loader';
import { SaveStatus } from './SaveStatus';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const said = () => document.querySelector('[data-srp-announcer]')?.textContent;
const saidAtOnce = () => document.querySelector('[data-srp-announcer-assertive]')?.textContent;

describe('SaveStatus', () => {
  test('each status: its words, an icon hidden from screen readers, and Try again only after an error; props reach the <div>', async () => {
    const ref = React.createRef<HTMLDivElement>();
    const retry = vi.fn();
    const screen = await render(<SaveStatus id="s" ref={ref} className="extra" data-x="y" status="idle" onRetry={retry} />);
    const e = el('s');
    expect([e.tagName, ref.current === e, e.className, e.dataset.x, e.dataset.component, e.dataset.state, e.textContent]).toEqual(['DIV', true, 'srp-save-status srp-save-status--idle extra', 'y', 'save-status', 'idle', '']);
    const idle = e.getBoundingClientRect().height;
    await screen.rerender(<SaveStatus id="s" status="saving" onRetry={retry} />);
    expect([e.textContent, e.querySelectorAll('button').length]).toEqual(['Saving…', 0]);
    expect(Math.round(e.getBoundingClientRect().height)).toBe(Math.round(idle));   // no jump from idle
    await screen.rerender(<SaveStatus id="s" status="saved" onRetry={retry} />);
    expect([e.textContent, e.querySelectorAll('button').length]).toEqual(['Saved', 0]);
    await screen.rerender(<SaveStatus id="s" status="error" onRetry={retry} />);
    expect(e.textContent).toBe('Couldn’t save' + 'Try again');
    await userEvent.click(e.querySelector('button')!);
    expect(retry).toHaveBeenCalledTimes(1);
    for (const icon of e.querySelectorAll('svg')) expect(icon.closest('[aria-hidden="true"]') || icon.getAttribute('aria-hidden')).toBeTruthy();
  });

  test('Try again pressed from the keyboard: focus stays in the status as the error goes, not on the page (L8E55)', async () => {
    // The save ends when the test says, so a busy runner can't skip past "saving" before it's checked.
    let finish = () => {};
    function Own() {
      const [st, setSt] = React.useState<'error' | 'saving' | 'saved'>('error');
      return <><button id="before">Before</button><SaveStatus id="sr" status={st} onRetry={() => { setSt('saving'); finish = () => { React.act(() => setSt('saved')); }; }} /></>;
    }
    await render(<Own />);
    el('before').focus();
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('Try again');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => el('sr').dataset.state).toBe('saving');
    await expect.poll(() => document.activeElement).toBe(el('sr'));
    finish();
    await expect.poll(() => el('sr').dataset.state).toBe('saved');
    expect(document.activeElement).toBe(el('sr'));
    // Tab goes on from where it was, and the status isn't a tab stop.
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(el('before'));
    expect(el('sr').hasAttribute('tabindex')).toBe(false);
  });

  test('inside a shadow root, Try again from the keyboard keeps focus in the status too', async () => {
    let finish = () => {};
    function Own() {
      const [st, setSt] = React.useState<'error' | 'saving' | 'saved'>('error');
      return <><button id="sbefore">Before</button><SaveStatus id="ssr" status={st} onRetry={() => { setSt('saving'); finish = () => { React.act(() => setSt('saved')); }; }} /></>;
    }
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Own />, { container: inner });
      const root = host.shadowRoot!, sr = root.getElementById('ssr')!;
      (root.getElementById('sbefore') as HTMLElement).focus();
      await userEvent.tab();
      expect(root.activeElement?.textContent).toBe('Try again');
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => sr.dataset.state).toBe('saving');
      await expect.poll(() => root.activeElement).toBe(sr);
      finish();
      await expect.poll(() => sr.dataset.state).toBe('saved');
      expect(root.activeElement).toBe(sr);
    } finally { host.remove(); }
  });

  test('saved with savedAt says how long ago, in a <time>', async () => {
    await render(<SerupaProvider locale="en-US"><SaveStatus id="s" status="saved" savedAt={Date.now() - 2 * 60 * 1000} /></SerupaProvider>);   // pinned: the time follows the browser's language
    expect(el('s').textContent).toBe('Saved 2 minutes ago');
    expect(el('s').querySelector('time')).not.toBeNull();
  });

  test('announces "Saved" politely and the error at once, each once, when the status changes to them; not "Saving…", not the first render', async () => {
    const screen = await render(<SaveStatus id="s" status="saved" />);
    await expect.poll(announcerIdle).toBe(true);
    expect(said() || '').not.toContain('Saved');
    await screen.rerender(<SaveStatus id="s" status="saving" />);
    await expect.poll(announcerIdle).toBe(true);
    expect(said() || '').not.toContain('Saving');
    await screen.rerender(<SaveStatus id="s" status="saved" savedAt={Date.now()} />);
    await expect.poll(() => announcerIdle() && said()).toBe('Saved');
    expect(document.querySelector('[data-srp-announcer]')!.getAttribute('aria-live')).toBe('polite');
    // A failed save interrupts, as a danger toast about the same failure does: danger interrupts, the rest wait.
    await screen.rerender(<SaveStatus id="s" status="error" errorText="Couldn’t save: you’re offline" />);
    await expect.poll(() => announcerIdle() && saidAtOnce()).toBe('Couldn’t save: you’re offline');
  });

  test('L8E39: a SaveStatus rendered only once a save fails says the error', async () => {
    const screen = await render(<div />);
    await expect.poll(announcerIdle).toBe(true);
    await screen.rerender(<SaveStatus id="s" status="error" errorText="Couldn’t save: the server is down" />);
    await expect.poll(() => announcerIdle() && saidAtOnce()).toBe('Couldn’t save: the server is down');
  });

  test('Indonesian labels from the provider', async () => {
    await render(<SerupaProvider labels={idLabels}><SaveStatus id="s" status="error" onRetry={() => {}} /></SerupaProvider>);
    expect(el('s').textContent).toBe('Gagal menyimpan' + 'Coba lagi');
  });

  test('its text, and the error, read 4.5:1 on the page in every theme', async () => {
    await render(<div style={{ background: 'var(--bg-raised)' }} id="page"><SaveStatus id="ok" status="saved" /><SaveStatus id="bad" status="error" /></div>);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = css(el('page')).backgroundColor;
      expect(contrast(css(el('ok')).color, bg), th).toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(el('bad').firstElementChild).color, bg), th + ' error').toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('SaveStatus motion (KW19)', () => {
  keepMotion();
  test('the old status fades out, inert and hidden from screen readers, in the same place as the new one fading in; then it goes', async () => {
    const screen = await render(<SaveStatus id="m" status="saving" />);
    const e = el('m');
    void getComputedStyle(e.firstElementChild!).opacity;   // styled, as a page that has painted it is: the fade starts from there
    // Which transitions start, by the face's text: the 100ms fade out can be over before a slow run looks.
    const ran: string[] = [];
    e.addEventListener('transitionrun', (ev) => { if (ev.target instanceof HTMLElement && ev.target.parentElement === e) ran.push(ev.target.textContent + ' ' + ev.propertyName); });
    await screen.rerender(<SaveStatus id="m" status="saved" />);
    const [out, inn] = [...e.children] as HTMLElement[];
    expect([e.children.length, out!.textContent, out!.inert, out!.getAttribute('aria-hidden'), inn!.textContent, inn!.inert]).toEqual([2, 'Saving…', true, 'true', 'Saved', false]);
    expect([out!.offsetTop, out!.offsetLeft]).toEqual([inn!.offsetTop, inn!.offsetLeft]);   // one cell (the layout box: both are mid-scale)
    await expect.poll(() => e.children.length, { timeout: 2000 }).toBe(1);
    expect([...new Set(ran)].sort()).toEqual(['Saved filter', 'Saved opacity', 'Saved scale', 'Saving… filter', 'Saving… opacity', 'Saving… scale']);
    expect(e.textContent).toBe('Saved');
  });
  test('GR127: a status that comes back while it fades out (saving, saved, saving) turns back where it is, not from nothing', async () => {
    const screen = await render(<SaveStatus id="b" status="saving" />);
    const e = el('b'), saving = e.firstElementChild as HTMLElement;
    void getComputedStyle(saving).opacity;
    await screen.rerender(<SaveStatus id="b" status="saved" />);
    // Moving the face in the page (out and back in) restarts its fade from 0: the label blinked out.
    const moved: Node[] = [];
    const mo = new MutationObserver((list) => { for (const m of list) moved.push(...m.removedNodes); });
    mo.observe(e, { childList: true });
    await screen.rerender(<SaveStatus id="b" status="saving" />);
    mo.disconnect();
    const now = [...e.children].find((c) => !(c as HTMLElement).inert) as HTMLElement;
    expect([now === saving, moved.includes(saving), now.textContent]).toEqual([true, false, 'Saving…']);
  });
});

// GR311: SaveStatus drew its saving ring with the whole Loader; it now draws Loader's ring itself, the same markup.
describe('saving ring', () => {
  const SOURCE = import.meta.glob<string>('./SaveStatus.tsx', { query: '?raw', import: 'default', eager: true })['./SaveStatus.tsx'];
  test('SaveStatus does not load Loader, and its ring is the markup Loader draws', async () => {
    expect(SOURCE).not.toMatch(/from '\.\.\/Loader\//);
    await render(<>
      <SaveStatus id="ring-save" status="saving" />
      <div id="ring-loader"><Loader className="srp-save-status__icon" size="sm" label="" delay={0} /></div>
    </>);
    const ring = () => document.querySelector('#ring-save [data-component="loader"]');
    await expect.poll(ring).toBeTruthy();
    expect(ring()!.outerHTML).toBe(document.querySelector('#ring-loader > [data-component="loader"]')!.outerHTML);
  });
});

describe('SaveStatus: Gemini, 25 December', () => {
  const En = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;
  test('BUG-006: Try again taken away while it has focus leaves focus in the status', async () => {
    const screen = await render(<En><SaveStatus id="g2" status="error" onRetry={() => {}} /></En>);
    el('g2').querySelector('button')!.focus();
    await screen.rerender(<En><SaveStatus id="g2" status="error" /></En>);
    expect(el('g2').contains(document.activeElement)).toBe(true);
  });
  test('BUG-007: a new reason while it is still failing is said, and the same one only once', async () => {
    const screen = await render(<En><SaveStatus id="g3" status="error" errorText="Offline" /></En>);
    await expect.poll(() => announcerIdle() && saidAtOnce()).toBe('Offline');
    await screen.rerender(<En><SaveStatus id="g3" status="error" errorText="Disk full" /></En>);
    await expect.poll(() => announcerIdle() && saidAtOnce()).toBe('Disk full');
  });
  test('BUG-017: an empty errorText shows "Couldn’t save", as it is said', async () => {
    await render(<En><SaveStatus id="g4" status="error" errorText="" /></En>);
    await expect.poll(() => announcerIdle() && saidAtOnce()).toBe('Couldn’t save');
    expect(el('g4').textContent).toBe('Couldn’t save');
  });
  function Retrying({ id, tabIndex }: { id: string; tabIndex?: number }) {
    const [status, setStatus] = React.useState<'error' | 'saving'>('error');
    return <En>
      <SaveStatus id={id} tabIndex={tabIndex} status={status} onRetry={() => setStatus('saving')} />
      <button type="button" id={id + '-fail'} onClick={() => setStatus('error')}>Fail</button>
      <button type="button" id={id + '-after'}>After</button>
    </En>;
  }
  test('BUG-016: the tabindex it adds goes once focus leaves, through Try again too', async () => {
    await render(<Retrying id="g1" />);
    el('g1').querySelector('button')!.focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement).toBe(el('g1'));
    el('g1-fail').click();
    await expect.poll(() => el('g1').dataset.state).toBe('error');
    el('g1').querySelector('button')!.focus();
    el('g1-after').focus();
    expect(el('g1').hasAttribute('tabindex')).toBe(false);
  });
  test('BUG-018: a tabIndex you give stays', async () => {
    await render(<Retrying id="g5" tabIndex={0} />);
    el('g5').querySelector('button')!.focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.activeElement).toBe(el('g5'));
    el('g5-after').focus();
    expect(el('g5').getAttribute('tabindex')).toBe('0');
  });
});
