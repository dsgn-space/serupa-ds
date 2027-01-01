import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { THEMES, contrast, css, pasteText, withMotion, disabledLook } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
import { PinInput } from './PinInput';
const modified = (t: Element, key = 'ArrowRight') => ['altKey', 'ctrlKey', 'metaKey'].map((m) => { const ev = new KeyboardEvent('keydown', { key, [m]: true, bubbles: true, cancelable: true }); t.dispatchEvent(ev); return ev.defaultPrevented; });

const el = (id: string) => document.getElementById(id) as HTMLInputElement;
const root = (id: string) => el(id).closest('[data-component="pin-input"]') as HTMLElement;
const boxes = (id: string) => [...root(id).querySelectorAll<HTMLElement>(':scope > span[aria-hidden] > span')];
// A shared color, as the browser computes it.
const resolve = (name: string) => { const s = document.createElement('span'); s.style.color = `var(${name})`; document.body.appendChild(s); const c = getComputedStyle(s).color; s.remove(); return c; };
const shown = (id: string) => boxes(id).map((b) => b.textContent || '_').join('');

describe('PinInput', () => {
  // EI1: forced colors repainted the hidden field's selected code ("381") in HighlightText over the first box.
  test('forced colors: the hidden field stays transparent with its code selected, so the boxes show only their own digits', async () => {
    if (server.browser !== 'chromium') return;
    const session = cdp() as unknown as { send: (m: string, p: object) => Promise<unknown> };
    await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });
    try {
      await render(<PinInput aria-label="Code" length={4} defaultValue="381" />);
      const f = document.querySelector<HTMLInputElement>('input[aria-label="Code"]')!;
      f.focus(); f.select();
      const sel = getComputedStyle(f, '::selection');
      expect([getComputedStyle(f).color, sel.color, sel.backgroundColor]).toEqual(['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)']);
    } finally { await session.send('Emulation.setEmulatedMedia', { features: [] }); }
  });

  test('one native text field over six aria-hidden boxes; ref and props go to the <input>, className and style to the wrapper', async () => {
    const ref = React.createRef<HTMLInputElement>();
    await render(<PinInput id="p" ref={ref} aria-label="Code" name="code" className="extra" style={{ margin: '3px' }} data-x="y" />);
    const i = el('p'), r = root('p');
    expect([page.getByRole('textbox', { name: 'Code' }).element() === i, ref.current === i, i.type, i.name, i.dataset.x, i.inputMode, i.getAttribute('autocomplete'), i.pattern, r.className, r.style.margin, r.dataset.component, boxes('p').length, boxes('p')[0]!.parentElement!.getAttribute('aria-hidden'), boxes('p')[0]!.parentElement!.parentElement === r])
      .toEqual([true, true, 'text', 'code', 'y', 'numeric', 'one-time-code', '[0-9]{6}', 'srp-pin-input srp-pin-input--size-md extra', '3px', 'pin-input', 6, 'true', true]);
  });

  test('typing fills the boxes one by one and drops what isn\'t a digit; Backspace empties the last; onValueChange, then onComplete when full', async () => {
    const changes: string[] = [], done = vi.fn();
    await render(<PinInput id="p" aria-label="Code" length={4} onValueChange={(v) => changes.push(v)} onComplete={done} />);
    await userEvent.click(el('p'));
    await userEvent.keyboard('1a2');
    expect([shown('p'), el('p').value]).toEqual(['12__', '12']);
    await userEvent.keyboard('{Backspace}');
    expect(shown('p')).toBe('1___');
    await userEvent.keyboard('987');
    expect([shown('p'), changes.join(), done.mock.calls]).toEqual(['1987', '1,12,1,19,198,1987', [['1987']]]);
    await userEvent.keyboard('5');
    expect(el('p').value).toBe('1987');
  });

  test('a paste or a phone\'s autofill (the whole text at once) fills every box, dropping spaces and dashes and what doesn\'t fit', async () => {
    const done = vi.fn();
    await render(<PinInput id="p" aria-label="Code" onComplete={done} />);
    await userEvent.fill(el('p'), '123-456 789');
    expect([shown('p'), done.mock.calls]).toEqual(['123456', [['123456']]]);
  });

  test('digits from an Arabic, Persian or Bengali keyboard or a Japanese IME (full width) are kept, as the code they are: ٤٥٦ is 456 (GR42)', async () => {
    const done = vi.fn();
    await render(<div><PinInput id="ar" aria-label="Code" length={4} onComplete={done} /><PinInput id="an" aria-label="Code" type="alphanumeric" length={4} /></div>);
    await userEvent.fill(el('ar'), '١٢۳٤');
    expect([shown('ar'), el('ar').value, done.mock.calls]).toEqual(['1234', '1234', [['1234']]]);
    await userEvent.fill(el('ar'), '５৬７8');
    expect(shown('ar')).toBe('5678');
    await userEvent.fill(el('an'), 'ＡＢ１২');
    expect(shown('an')).toBe('AB12');
  });

  test('select all and type, or paste, replaces the whole code', async () => {
    await render(<PinInput id="p" aria-label="Code" length={4} defaultValue="12" />);
    await userEvent.fill(el('p'), '9876');
    expect(shown('p')).toBe('9876');
    el('p').select();
    await userEvent.keyboard('5');
    expect(shown('p')).toBe('5___');
  });

  test('L8E105: a whole code pasted after a part typed replaces it, instead of being added after it and cut off', async () => {
    const done = vi.fn();
    await render(<div><PinInput id="p" aria-label="Code" onComplete={done} /></div>);
    await userEvent.click(el('p'));
    await userEvent.keyboard('12');
    pasteText(el('p'), '483 921');
    expect([shown('p'), done.mock.calls]).toEqual(['483921', [['483921']]]);
  });

  test('a part of a code pasted is added to what is typed', async () => {
    await render(<div><PinInput id="p" aria-label="Code" length={4} /></div>);
    await userEvent.click(el('p'));
    await userEvent.keyboard('12');
    pasteText(el('p'), '34');
    expect(shown('p')).toBe('1234');
  });

  test('the drawn caret blinks as the browser\'s does: fully on for half a second, then off, in the color of every field\'s caret', async () => { await withMotion(async () => {
    await render(<PinInput id="blink" aria-label="Code" />);
    el('blink').focus();
    await expect.poll(() => root('blink').querySelector('[data-active]')).toBeTruthy();
    const box = root('blink').querySelector('[data-active]')!;
    expect(getComputedStyle(box, '::after').backgroundColor).toBe(resolve('--fg-accent'));
    const blink = box.getAnimations({ subtree: true })[0]!;
    blink.pause();
    expect([0, 499, 500, 999, 1000].map((ms) => { blink.currentTime = ms; return getComputedStyle(box, '::after').opacity; })).toEqual(['1', '1', '0', '0', '1']);
  }); });

  test('focused from code (the caret at the start), typing still adds to the end', async () => {
    await render(<PinInput id="p" aria-label="Code" length={4} defaultValue="12" />);
    el('p').focus();
    el('p').setSelectionRange(0, 0);
    await userEvent.keyboard('3');
    expect(shown('p')).toBe('123_');
  });

  test('Tab back into a part-typed code: the next digit is added after it, in the box that shows the caret, not typed over it', async () => {
    await render(<div><button id="pin-before">Before</button><PinInput id="p" aria-label="Code" length={4} defaultValue="12" /></div>);
    document.getElementById('pin-before')!.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(el('p'));
    await userEvent.keyboard('3');
    expect(shown('p')).toBe('123_');
  });

  test('the caret stays at the end (Home, the arrows and End leave it there), and the box it\'s in gets the focus ring (the last one once full)', async () => {
    await render(<PinInput id="p" aria-label="Code" length={3} defaultValue="4" />);
    expect(boxes('p').some((b) => b.classList.contains('srp-pin-input__box--active'))).toBe(false);
    await userEvent.click(el('p'), { position: { x: 4, y: 4 } });
    expect([el('p').selectionStart, boxes('p').findIndex((b) => b.classList.contains('srp-pin-input__box--active'))]).toEqual([1, 1]);
    const b = css(boxes('p')[1]!);
    expect(b.boxShadow).not.toBe('none');
    await userEvent.keyboard('{Home}');
    await expect.poll(() => el('p').selectionStart).toBe(1);
    await userEvent.keyboard('{ArrowLeft}');
    await expect.poll(() => el('p').selectionStart).toBe(1);
    el('p').setSelectionRange(0, 0);
    await userEvent.keyboard('{End}');
    await expect.poll(() => el('p').selectionStart).toBe(1);
    await userEvent.keyboard('56');
    expect(boxes('p').findIndex((x) => x.classList.contains('srp-pin-input__box--active'))).toBe(2);
  });

  test('controlled: the value shows and the boxes follow it; alphanumeric keeps letters', async () => {
    function C() { const [v, setV] = React.useState('ab'); return <PinInput id="p" aria-label="Code" type="alphanumeric" length={4} value={v} onValueChange={setV} />; }
    await render(<C />);
    expect([shown('p'), el('p').inputMode, el('p').pattern]).toEqual(['ab__', 'text', '[0-9A-Za-z]{4}']);
    await userEvent.click(el('p'));
    await userEvent.keyboard('-Z9');
    expect(shown('p')).toBe('abZ9');
  });

  test('mask: a password field with a dot in each filled box', async () => {
    await render(<PinInput id="p" aria-label="PIN" length={4} mask defaultValue="27" />);
    expect([el('p').type, shown('p'), el('p').value]).toEqual(['password', '••__', '27']);
  });

  test('hover: every box\'s edge darkens from border to border-strong (pin-input-border-hover), with no fill laid over it; invalid keeps its danger edge', async () => {
    await render(<div><PinInput id="h" aria-label="Code" /><PinInput id="r" aria-label="Rest" /><PinInput id="v" aria-label="Bad" invalid /></div>);
    expect(css(boxes('r')[0]!).borderTopColor).toBe(resolve('--border'));
    await userEvent.hover(root('h'));
    await expect.poll(() => boxes('h').map((b) => css(b).borderTopColor)).toEqual(boxes('h').map(() => resolve('--border-strong')));
    expect(css(boxes('h')[0]!).backgroundColor).toBe(css(boxes('r')[0]!).backgroundColor);
    await userEvent.hover(root('v'));
    await expect.poll(() => css(boxes('v')[0]!).borderTopColor).toBe(resolve('--danger'));
  });

  test('in a Field: labelled and described by it; its error makes every box danger-bordered and sets aria-invalid', async () => {
    await render(<Field label="Verification code" hint="Sent to your phone." error="That code has expired."><PinInput defaultValue="1" /></Field>);
    const i = page.getByRole('textbox', { name: 'Verification code' }).element() as HTMLInputElement;
    expect([i.getAttribute('aria-invalid'), !!i.getAttribute('aria-describedby')]).toEqual(['true', true]);
    const box = i.closest('[data-component="pin-input"]')!.querySelector<HTMLElement>(':scope > span[aria-hidden] > span')!;
    expect(css(box).borderTopColor).toBe(resolve('--danger'));
  });

  test('a form submits the code by name, and a reset puts the default back', async () => {
    await render(<form id="f"><PinInput id="p" aria-label="Code" name="code" defaultValue="12" /></form>);
    await userEvent.click(el('p'));
    await userEvent.keyboard('34');
    expect(new FormData(document.getElementById('f') as HTMLFormElement).get('code')).toBe('1234');
    (document.getElementById('f') as HTMLFormElement).reset();
    await expect.poll(() => shown('p')).toBe('12____');
  });

  test('sizes: square boxes at 24, 32 and 44px, 8px apart; disabled is in the neutral disabled colors and can\'t be typed in', async () => {
    await render(<div>
      <PinInput id="s" aria-label="S" size="sm" length={2} /><PinInput id="m" aria-label="M" length={2} /><PinInput id="l" aria-label="L" size="lg" length={2} />
      <PinInput id="d" aria-label="D" disabled length={2} />
    </div>);
    const dim = (id: string) => { const r = boxes(id)[0]!.getBoundingClientRect(), r2 = boxes(id)[1]!.getBoundingClientRect(); return [r.width, r.height, r2.left - r.right]; };
    expect([dim('s'), dim('m'), dim('l')]).toEqual([[24, 24, 8], [32, 32, 8], [44, 44, 8]]);
    expect([el('d').disabled, disabledLook(boxes('d')[0]!)]).toEqual([true, 'neutral']);
  });

  test('in a narrow column the boxes shrink together and stay square, down to 24px, so six lg or eight md boxes fit 288px (a 320px screen with 16px gutters) (GJ3)', async () => {
    await render(<div style={{ width: '288px' }}><PinInput id="n6" aria-label="Code" size="lg" /><PinInput id="n8" aria-label="Code" length={8} /><PinInput id="w4" aria-label="Code" length={4} /><div style={{ width: '100px' }}><PinInput id="t8" aria-label="Code" length={8} /></div></div>);
    const sizes = (id: string) => boxes(id).map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
    const right = (id: string) => Math.round(Math.max(...boxes(id).map((b) => b.getBoundingClientRect().right)) - root(id).parentElement!.getBoundingClientRect().left);
    for (const id of ['n6', 'n8']) expect([right(id) <= 288, sizes(id).every(([w, h]) => w === h && w! >= 24 && w === sizes(id)[0]![0])]).toEqual([true, true]);
    // Room to spare: full size. Less room than 24px boxes need: they stay 24px or more and wrap inside the column (RF1).
    expect([sizes('w4')[0], sizes('t8').every(([w, h]) => w === h && w! >= 24), right('t8') <= 100]).toEqual([[32, 32], true, true]);
  });

  test('a code too long for one row even at 24px wraps onto a second row, so at 320px the page doesn\'t scroll sideways (RF1, WCAG 1.4.10)', async () => {
    await page.viewport(320, 640);
    await render(<div id="box" style={{ width: '200px' }}><PinInput id="w12" aria-label="Code" length={12} defaultValue="492817" /></div>);
    const b = boxes('w12'), r = b.map((x) => x.getBoundingClientRect()), box = el('box').getBoundingClientRect();
    expect([el('box').scrollWidth <= 201, r.every((x) => x.right <= box.right + 1 && Math.round(x.width) === Math.round(x.height) && x.width >= 24)]).toEqual([true, true]);
    expect(r[11]!.top).toBeGreaterThan(r[0]!.top);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  });

  test('right to left: the code still reads left to right', async () => {
    await render(<div dir="rtl"><PinInput id="p" aria-label="Code" length={3} defaultValue="12" /></div>);
    const b = boxes('p');
    expect(b[0]!.getBoundingClientRect().left).toBeLessThan(b[1]!.getBoundingClientRect().left);
  });

  test('contrast in every theme: characters 4.5:1 on the box; focus ring and danger border 3:1 on the surface, the soft border 1.3:1 (under 3:1 on purpose)', async () => {
    await render(<div style={{ background: 'var(--bg-raised)' }} id="bg"><PinInput id="p" aria-label="Code" defaultValue="1" /><PinInput id="v" aria-label="Bad" invalid /></div>);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const b = css(boxes('p')[0]!), surface = css(root('p').parentElement).backgroundColor;
      expect(contrast(b.color, b.backgroundColor), th + ' text').toBeGreaterThanOrEqual(4.5);
      expect(contrast(b.borderTopColor, surface), th + ' border').toBeGreaterThanOrEqual(1.3);
      expect(contrast(css(boxes('v')[0]!).borderTopColor, surface), th + ' invalid').toBeGreaterThanOrEqual(3);
      expect(contrast(resolve('--fg-accent'), surface), th + ' ring').toBeGreaterThanOrEqual(3);
    }
  });

  test('the focus ring moves to the next box at once as you type (no transition in); the box it leaves fades out', () => withMotion(async () => {
    await render(<PinInput id="pm" aria-label="Code" length={3} />);
    const shadows = (b: HTMLElement) => b.getAnimations().filter((a) => (a as CSSTransition).transitionProperty === 'box-shadow').length;
    el('pm').focus();
    await expect.poll(() => boxes('pm')[0]!.classList.contains('srp-pin-input__box--active')).toBe(true);
    expect([shadows(boxes('pm')[0]!), css(boxes('pm')[0]!).boxShadow]).toEqual([0, expect.stringMatching(/0px 0px 0px 1px/)]);
    // Counted as each transition starts, not after the key returns: a key is a round trip through the driver, and on a
    // busy runner the fade out can be over by then ([0, 0]).
    const started = [0, 0];
    const count = (i: number) => (e: TransitionEvent) => { if (e.target === boxes('pm')[i] && e.propertyName === 'box-shadow') started[i]!++; };
    const [c0, c1] = [count(0), count(1)];
    boxes('pm')[0]!.addEventListener('transitionrun', c0);
    boxes('pm')[1]!.addEventListener('transitionrun', c1);
    try {
      await userEvent.keyboard('7');
      await expect.poll(() => boxes('pm')[1]!.classList.contains('srp-pin-input__box--active')).toBe(true);
      await expect.poll(() => started[0]).toBe(1);
      expect([started[1], shadows(boxes('pm')[1]!)]).toEqual([0, 0]);
    } finally {
      boxes('pm')[0]!.removeEventListener('transitionrun', c0);
      boxes('pm')[1]!.removeEventListener('transitionrun', c1);
    }
  }));

  test('with Alt, Ctrl or ⌘ the arrows are left to the browser (Alt+← goes back a page) (L8E29)', async () => {
    await render(<PinInput id="mk" aria-label="Code" length={4} defaultValue="12" />);
    const t = document.querySelector('#mk input, input#mk') as HTMLElement;
    t.focus();
    expect([modified(t, 'ArrowLeft'), modified(t, 'Home')]).toEqual([[false, false, false], [false, false, false]]);
  });

  test('while an input method is composing (Safari sends the keydown), the arrows, Home and End are left to it', async () => {
    await render(<PinInput id="ck" aria-label="Code" length={4} type="alphanumeric" defaultValue="ab" />);
    const t = document.querySelector('#ck input, input#ck') as HTMLElement;
    t.focus();
    const composing = (key: string) => { const ev = new KeyboardEvent('keydown', { key, isComposing: true, bubbles: true, cancelable: true }); t.dispatchEvent(ev); return ev.defaultPrevented; };
    expect([composing('ArrowLeft'), composing('ArrowDown'), composing('Home')]).toEqual([false, false, false]);
  });
  test('length is at most 32: a length gone wrong (1000) takes a 32-character code in 32 boxes, not a thousand', async () => {
    await render(<PinInput aria-label="Code" length={1000} defaultValue={'1'.repeat(40)} />);
    const f = document.querySelector<HTMLInputElement>('input[aria-label="Code"]')!;
    expect([f.value.length, f.parentElement!.parentElement!.querySelectorAll('[aria-hidden] > *').length]).toEqual([32, 32]);
  });
});

// Gemini's bug hunt of 24 December: each test failed on main before its fix.
describe('PinInput: Gemini, 24 December (1)', () => {
  const el = (id: string) => document.getElementById(id) as HTMLInputElement;
  const root = (id: string) => el(id).closest('[data-component="pin-input"]') as HTMLElement;
  const boxes = (id: string) => [...root(id).querySelectorAll<HTMLElement>(':scope > span[aria-hidden] > span')];
  const shown = (id: string) => boxes(id).map((b) => b.textContent || '_').join('');

  describe('PinInput', () => {
    test('shrinking length in uncontrolled mode cleans value and submitted FormData', async () => {
      const { rerender } = await render(
        <form id="pin-shrink"><PinInput id="ps" aria-label="Code" name="code" length={6} defaultValue="123456" /></form>,
      );
      await rerender(
        <form id="pin-shrink"><PinInput id="ps" aria-label="Code" name="code" length={4} defaultValue="123456" /></form>,
      );
      expect(el('ps').value).toBe('1234');
      expect(new FormData(document.getElementById('pin-shrink') as HTMLFormElement).get('code')).toBe('1234');
    });

    test('switching type from alphanumeric to numeric in uncontrolled mode drops letters', async () => {
      const { rerender } = await render(<PinInput id="pt" aria-label="Code" type="alphanumeric" length={4} defaultValue="AB12" />);
      await rerender(<PinInput id="pt" aria-label="Code" type="numeric" length={4} defaultValue="AB12" />);
      expect(el('pt').value).toBe('12');
      expect(shown('pt')).toBe('12__');
    });
  });
});

// Gemini's bug hunt of 24 December: each test failed on main before its fix.
describe('PinInput: Gemini, 24 December (2)', () => {
  const el = (id: string) => document.getElementById(id) as HTMLInputElement;
  const root = (id: string) => el(id).closest('[data-component="pin-input"]') as HTMLElement;

  describe('PinInput', () => {
    test('disabled and readOnly together does not set data-readonly', async () => {
      await render(<PinInput id="pdr" aria-label="Code" disabled readOnly length={4} />);
      expect(root('pdr').hasAttribute('data-readonly')).toBe(false);
    });
  });
});
