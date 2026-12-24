import * as React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent, page } from 'vitest/browser';
import { THEMES, contrast, css, tabTo, color, press } from '../../../tools/test/vitest/helpers';
import { PasswordInput } from './PasswordInput';

// The button at a point just outside each edge of b (hit testing rounds to whole pixels, so 0.75px before the start
// and 0.25px after the end both land 1px out): the 24px box behind it (WCAG 2.5.8) takes presses there.
const reach = (b: HTMLElement) => {
  const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  return [[r.left - 0.75, cy], [r.right + 0.25, cy], [cx, r.top - 0.75], [cx, r.bottom + 0.25]].map(([x, y]) => document.elementFromPoint(x!, y!)?.closest('button') === b);
};

const field = (id: string) => document.getElementById(id) as HTMLInputElement;
const box = (id: string) => field(id).parentElement as HTMLElement;
const toggle = (id: string) => box(id).querySelector('button') as HTMLButtonElement;
const eye = (id: string) => (toggle(id).querySelector<HTMLElement>('[data-icon]'))?.dataset.icon;
// Transitions still running (a theme change can cancel one and start another, so poll rather than await .finished).
const settled = () => expect.poll(() => document.getAnimations().length).toBe(0);

let errors: MockInstance<typeof console.error>;
beforeEach(() => { errors = vi.spyOn(console, 'error'); });
afterEach(() => { expect(errors).not.toHaveBeenCalled(); errors.mockRestore(); });

const Wrap = ({ children }: { children: React.ReactNode }) => <div style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '12px' }}>{children}</div>;
const Main = ({ pref }: { pref?: React.Ref<HTMLInputElement> }) => <>
  <label htmlFor="pw">Password</label>
  <PasswordInput id="pw" ref={pref} className="extra" style={{ marginTop: '2px' }} placeholder="Your password" startIcon="lock" />
</>;

describe('PasswordInput', () => {
  test('a press on the box (the side padding, the icon) focuses the field with the caret at the end; the reveal button still toggles (GE1)', async () => {
    await render(<div style={{ width: '300px' }}><PasswordInput id="pp" size="lg" startIcon="lock" aria-label="Password" defaultValue="secret" /><button id="pp-away">away</button></div>);
    const y = box('pp').getBoundingClientRect().height / 2;
    for (const x of [2, 20]) {
      (document.getElementById('pp-away') as HTMLElement).focus();
      await userEvent.click(box('pp'), { position: { x, y } });
      expect([x, document.activeElement === field('pp'), field('pp').selectionStart]).toEqual([x, true, 6]);
    }
    await userEvent.click(toggle('pp'));
    expect(field('pp').type).toBe('text');
  });

  test('Input\'s box (32px, md) around a type="password" field, autocomplete current-password, no spellcheck; ref to the input, className and style to the box', async () => {
    const ref = React.createRef<HTMLInputElement>();
    await render(<Wrap><Main pref={ref} /></Wrap>);
    const i = field('pw'), b = box('pw');
    expect([i.type, i.getAttribute('autocomplete'), ref.current === i, i.spellcheck, i.placeholder, i.labels![0]!.textContent]).toEqual(['password', 'current-password', true, false, 'Your password', 'Password']);
    expect([b.className, b.dataset.component, b.style.marginTop, b.getBoundingClientRect().height]).toEqual(['srp-input srp-password-input srp-input--size-md extra', 'password-input', '2px', 32]);
    expect((b.querySelector(':scope > span[aria-hidden]:first-child [data-icon]') as HTMLElement).dataset.icon).toBe('lock');
  });

  test('the show/hide button: type button, "Show password", aria-pressed="false", controls the field, an eye icon', async () => {
    await render(<Wrap><Main /></Wrap>);
    const t = toggle('pw');
    expect([t.type, t.getAttribute('aria-label'), t.getAttribute('aria-pressed'), t.getAttribute('aria-controls'), eye('pw')]).toEqual(['button', 'Show password', 'false', 'pw', 'visibility']);
  });

  test('keyboard table: Tab goes to the field, then the show button; pressing Caps Lock in the field shows "Caps Lock is on" (FH1)', async () => {
    await render(<Wrap><button id="kb-before">before</button><PasswordInput id="kc" aria-label="Password" /></Wrap>);
    document.getElementById('kb-before')!.focus();
    await userEvent.tab();
    const order = [document.activeElement === field('kc')];
    // The key itself, as a browser reports it: the keydown that turns Caps Lock on already has it on, the one that turns it off has it off.
    const caps = (on: boolean) => field('kc').dispatchEvent(new KeyboardEvent('keydown', { key: 'CapsLock', bubbles: true, modifierCapsLock: on }));
    const hint = () => { const d = field('kc').getAttribute('aria-describedby'); return d ? document.getElementById(d)!.textContent : null; };
    caps(true);
    await expect.poll(hint).toBe('Caps Lock is on');
    caps(false);
    await expect.poll(hint).toBe(null);
    await userEvent.tab();
    order.push(document.activeElement === toggle('kc'));
    expect(order).toEqual([true, true]);
  });

  test('pressing it shows the text (type text, aria-pressed true, eye crossed out) and the field keeps focus; Enter and Space on the button toggle it; it shows a 2px focus ring', async () => {
    await render(<Wrap><Main /></Wrap>);
    await userEvent.fill(field('pw'), 'hunter2');
    field('pw').focus();
    await userEvent.click(toggle('pw'));
    expect([field('pw').type, field('pw').value, toggle('pw').getAttribute('aria-pressed'), eye('pw'), document.activeElement === field('pw')]).toEqual(['text', 'hunter2', 'true', 'visibility_off', true]);
    await tabTo(toggle('pw'));
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => field('pw').type).toBe('password');
    await userEvent.keyboard('[Space]');
    await expect.poll(() => field('pw').type).toBe('text');
    expect([css(toggle('pw')).outlineStyle, css(toggle('pw')).outlineWidth]).toEqual(['solid', '2px']);
  });

  test('defaultRevealed starts shown; autoComplete and toggleLabel are yours; size lg is 44px', async () => {
    await render(<Wrap><PasswordInput id="pnew" aria-label="New" autoComplete="new-password" defaultRevealed size="lg" toggleLabel="Show the new password" /></Wrap>);
    expect([field('pnew').type, field('pnew').getAttribute('autocomplete'), toggle('pnew').getAttribute('aria-label'), Math.round(box('pnew').getBoundingClientRect().height)])
      .toEqual(['text', 'new-password', 'Show the new password', 44]);
  });

  // QA3: shown, the field is type="text", so iOS would autocorrect a typed password word by word and offer it as a
  // QuickType suggestion. Spellcheck, capitalising and autocorrect stay off, shown or hidden.
  test('shown or hidden, the field has autocorrect, autocapitalize and spellcheck off (QA3)', async () => {
    await render(<Wrap><PasswordInput id="pac" aria-label="Password" /></Wrap>);
    const attrs = () => [field('pac').type, field('pac').getAttribute('autocorrect'), field('pac').getAttribute('autocapitalize'), field('pac').spellcheck];
    expect(attrs()).toEqual(['password', 'off', 'off', false]);
    await userEvent.click(toggle('pac'));
    expect(attrs()).toEqual(['text', 'off', 'off', false]);
  });

  test('controlled: onRevealedChange gets the new state, the parent sets it', async () => {
    const calls: boolean[] = [];
    function Controlled() {
      const [v, setV] = React.useState(true);
      return <PasswordInput id="pctl" aria-label="Ctl" revealed={v} onRevealedChange={(x) => { calls.push(x); setV(x); }} />;
    }
    await render(<Wrap><Controlled /></Wrap>);
    await userEvent.click(toggle('pctl'));
    expect([field('pctl').type, calls.join()]).toEqual(['password', 'false']);
  });

  test('invalid: aria-invalid and the danger border; size sm is 24px; disabled: the field and the button; an unknown size falls back to md', async () => {
    await render(<Wrap>
      <PasswordInput id="pinv" aria-label="Inv" invalid size="sm" />
      {/* @ts-expect-error: an unknown size, as plain JavaScript could pass */}
      <PasswordInput id="pdis" aria-label="Dis" disabled size="huge" />
    </Wrap>);
    expect([field('pinv').getAttribute('aria-invalid'), box('pinv').className.includes('srp-input--invalid'), Math.round(box('pinv').getBoundingClientRect().height)]).toEqual(['true', true, 24]);
    expect([field('pdis').disabled, toggle('pdis').disabled, box('pdis').className.includes('srp-input--disabled'), box('pdis').dataset.size]).toEqual([true, true, true, 'md']);
  });

  test('the token --password-input-toggle overrides one field; the eye icon follows the field\'s icon size: 14, 16, 20px', async () => {
    await render(<Wrap>
      <PasswordInput id="ptok" aria-label="Tok" style={{ '--password-input-toggle': 'rgb(1, 2, 3)' } as React.CSSProperties} />
      <PasswordInput id="pinv" aria-label="Inv" invalid size="sm" />
      <PasswordInput id="pw" aria-label="Md" />
      <PasswordInput id="pnew" aria-label="New" size="lg" />
    </Wrap>);
    await expect.poll(() => css(toggle('ptok')).color).toBe('rgb(1, 2, 3)');
    expect(['pinv', 'pw', 'pnew'].map((id) => css(toggle(id).querySelector('[data-icon]')).fontSize)).toEqual(['14px', '16px', '20px']);
  });

  test('contrast: the text 4.5:1 and the eye icon 3:1 on the field in every theme', async () => {
    await render(<Wrap><PasswordInput id="pnew" aria-label="New" defaultRevealed size="lg" /></Wrap>);
    const low: string[] = [];
    let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      // Colors ease after a theme change; read the end state.
      void css(box('pnew')).backgroundColor; void css(toggle('pnew')).color;
      await settled();
      const bg = css(box('pnew')).backgroundColor;
      for (const [name, fg, min] of [['text', css(field('pnew')).color, 4.5], ['eye icon', css(toggle('pnew')).color, 3]] as const) {
        const r = contrast(fg, bg); n++;
        if (r < min) low.push(`${th} ${name} ${r.toFixed(2)}`);
      }
    }
    expect(low).toEqual([]);
    expect(n).toBe(12);
  });

  test('Caps Lock on while typing: "Caps Lock is on" shows before the eye, describes the field and is read out once; off again, or leaving the field, hides it (Q3)', async () => {
    await render(<><PasswordInput id="cl" aria-label="Password" /><PasswordInput id="nocl" capsLockHint={false} aria-label="Other" /></>);
    const key = (id: string, type: string, caps: boolean) => field(id).dispatchEvent(new KeyboardEvent(type, { key: 'a', bubbles: true, modifierCapsLock: caps }));
    // The hint is what describes the field while it shows.
    const hint = (id: string) => { const d = field(id).getAttribute('aria-describedby'); return d ? box(id).querySelector<HTMLElement>(`[id="${d}"]`) : null; };
    field('cl').focus();
    key('cl', 'keydown', true);
    await expect.poll(() => hint('cl')?.textContent).toBe('Caps Lock is on');
    expect([field('cl').getAttribute('aria-describedby'), hint('cl')!.nextElementSibling!.contains(toggle('cl'))]).toEqual([hint('cl')!.id, true]);
    await expect.poll(() => document.querySelector('[data-srp-announcer]')?.textContent).toMatch(/Caps Lock is on\.?$/);
    key('cl', 'keyup', true);
    key('cl', 'keydown', false);
    await expect.poll(() => hint('cl')).toBe(null);
    expect(field('cl').hasAttribute('aria-describedby')).toBe(false);
    key('cl', 'keydown', true);
    await expect.poll(() => !!hint('cl')).toBe(true);
    field('cl').blur();
    await expect.poll(() => hint('cl')).toBe(null);
    field('nocl').focus();
    key('nocl', 'keydown', true);
    expect(hint('nocl')).toBe(null);
  });

  test('Caps Lock on shows a caps-lock icon, not words: the words stay for screen readers (describing the field) and as a tooltip', async () => {
    await render(<PasswordInput id="cli" aria-label="Password" />);
    field('cli').focus();
    field('cli').dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true, modifierCapsLock: true }));
    await expect.poll(() => box('cli').querySelector('[title="Caps Lock is on"]')).not.toBeNull();
    const hint = box('cli').querySelector<HTMLElement>('[title="Caps Lock is on"]')!;
    expect(hint.querySelector('svg')).not.toBeNull();
    expect(hint.getAttribute('title')).toBe('Caps Lock is on');
    expect(hint.textContent).toBe('Caps Lock is on');
    // The words take no room: only the icon shows.
    const words = [...hint.querySelectorAll('span')].find((n) => n.textContent === 'Caps Lock is on')!;
    expect(words.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(hint.getBoundingClientRect().width).toBeLessThan(24);
    // The icon reads 3:1 on the field in every theme.
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      expect(contrast(css(hint).color, css(box('cli')).backgroundColor), th).toBeGreaterThanOrEqual(3);
    }
    document.documentElement.removeAttribute('data-theme');
  });

  test('showing and hiding keeps the caret and the selection where they were, so typing goes on there (BW1)', async () => {
    await render(<PasswordInput id="pcar" aria-label="Password" />);
    await userEvent.click(field('pcar'));
    await userEvent.keyboard('secret{ArrowLeft}{ArrowLeft}');
    await userEvent.click(toggle('pcar'));
    await userEvent.keyboard('X');
    expect([field('pcar').type, field('pcar').value]).toEqual(['text', 'secrXet']);
    field('pcar').setSelectionRange(1, 4, 'backward');
    await userEvent.click(toggle('pcar'));
    const f = field('pcar');
    // WebKit can move the selection after the new type is applied; the component puts it back on the next frame
    await expect.poll(() => [f.type, f.selectionStart, f.selectionEnd, f.selectionDirection, document.activeElement === f]).toEqual(['password', 1, 4, 'backward', true]);
  });

  test('inside a shadow root, showing and hiding keeps a selection the browser collapsed on the way to the click too (GR95, BW1)', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<PasswordInput id="psd" aria-label="Password" defaultValue="secret" />, { container: inner });
      const f = host.shadowRoot!.getElementById('psd') as HTMLInputElement, b = f.parentElement!.querySelector('button')!;
      f.focus();
      f.setSelectionRange(1, 4, 'backward');
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      // As WebKit does: the selection collapses to the end between the person's selecting and the button's mousedown
      f.setSelectionRange(f.value.length, f.value.length);
      b.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, composed: true }));
      b.click();
      await expect.poll(() => [f.type, f.selectionStart, f.selectionEnd, f.selectionDirection, host.shadowRoot!.activeElement === f]).toEqual(['text', 1, 4, 'backward', true]);
    } finally { host.remove(); }
  });

  test('showing and hiding a long password keeps the caret in view: at the end it stays scrolled to the end, at the start to the start (GI4)', async () => {
    await render(<div style={{ width: '220px' }}><PasswordInput id="plong" aria-label="Password" defaultValue={'correct-horse-battery-staple-'.repeat(4)} /></div>);
    const f = field('plong'), end = () => f.scrollWidth - f.clientWidth;
    await userEvent.click(f);
    f.setSelectionRange(f.value.length, f.value.length);
    f.scrollLeft = end();
    for (const type of ['text', 'password']) {
      await userEvent.click(toggle('plong'));
      await expect.poll(() => [f.type, f.selectionStart, end() > 0 && Math.abs(f.scrollLeft - end()) <= 1]).toEqual([type, f.value.length, true]);
    }
    // The component puts the caret back again on the next frame; in WebKit the poll can pass before that frame, which
    // would then move the caret set below back to the end. A person can't press within a frame, so wait one out.
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    f.setSelectionRange(0, 0);
    f.scrollLeft = 0;
    await userEvent.click(toggle('plong'));
    await expect.poll(() => [f.type, f.selectionStart, f.scrollLeft]).toEqual(['text', 0, 0]);
  });

  test('pasting works: nothing blocks it, so a password manager or a pasted password fills the field (WCAG 3.3.8)', async () => {
    await render(<PasswordInput id="pp" aria-label="Password" />);
    field('pp').focus();
    const data = new DataTransfer();
    data.setData('text/plain', 'correct horse');
    const ev = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true });
    field('pp').dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
  });
  test('size sm: show/hide is 22px but takes presses over 24px (WCAG 2.5.8), past each edge, without moving anything', async () => {
    await render(<div style={{ width: '320px', padding: '8px' }}><PasswordInput id="hb" aria-label="Password" size="sm" /></div>);
    const buttons = [document.querySelector<HTMLElement>('#hb')!.closest('[data-component="password-input"]')!.querySelector<HTMLElement>('button[aria-pressed]')!];
    expect(buttons.length).toBeGreaterThan(0);
    for (const b of buttons) {
      expect(Math.round(b.getBoundingClientRect().height)).toBeLessThan(24);
      expect(reach(b)).toEqual([true, true, true, true]);
    }
  });
});

describe('PasswordInput held state', () => {
  test('held down: the show/hide button fills one step past its hover (--password-input-toggle-bg-pressed), with or without a pointer that hovers', async () => {
    await render(<PasswordInput aria-label="Password" toggleLabel="Reveal" />);
    const b = page.getByRole('button', { name: 'Reveal' }).element() as HTMLElement;
    // Its icon or text keeps 3:1 (4.5:1 for an option's text) on the held fill in every theme.
    const low = await press(b, async () => {
      await expect.poll(() => css(b).backgroundColor).toBe(color('var(--fill)'));
      const out: string[] = [];
      for (const th of THEMES) {
        document.documentElement.setAttribute('data-theme', th);
        const r = contrast(css(b).color, css(b).backgroundColor);
        if (r < 3) out.push(`${th}: ${r.toFixed(2)}`);
      }
      document.documentElement.removeAttribute('data-theme');
      return out;
    });
    expect(low).toEqual([]);
  });
});

describe('Gemini, 24 December, BUG-005', () => {
test('double-clicking Show password before re-render emits [true, false]', async () => {
  const calls: boolean[] = [];
  await render(<PasswordInput id="fv-pw1" aria-label="Password" onRevealedChange={(v) => calls.push(v)} />);
  const btn = toggle('fv-pw1');
  btn.click();
  btn.click();
  expect(calls).toEqual([true, false]);
});

});

describe('Gemini, 24 December, BUG-020', () => {
test('disabling capsLockHint hides an already-shown Caps Lock indicator', async () => {
  const view = await render(<PasswordInput id="fv-pw2" aria-label="Password" capsLockHint />);
  const input = field('fv-pw2');
  input.focus();
  const ev = new KeyboardEvent('keydown', { key: 'A', modifierCapsLock: true, bubbles: true });
  input.dispatchEvent(ev);
  await expect.poll(() => !!box('fv-pw2').querySelector('[title="Caps Lock is on"]')).toBe(true);
  await view.rerender(<PasswordInput id="fv-pw2" aria-label="Password" capsLockHint={false} />);
  expect(box('fv-pw2').querySelector('[title="Caps Lock is on"]')).toBeNull();
});

});

describe('Gemini, 24 December, BUG-021', () => {
test('disabled and readOnly together should not expose data-readonly', async () => {
  await render(<PasswordInput id="fv-pw3" aria-label="Password" disabled readOnly />);
  expect(box('fv-pw3').hasAttribute('data-readonly')).toBe(false);
});

});
