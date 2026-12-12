import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { commands, server, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, withMotion, disabledLook, fillOf, layered } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { Textarea } from './Textarea';
import { Field } from '../Field/Field';

// The tests that read digits say they mean en-US: with no locale, a count is in the browser's digits ("٣" in ar-EG).
const EnUS = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;

const el = (id: string) => document.getElementById(id) as HTMLTextAreaElement;
const box = (id: string) => {
  const i = el(id), w = i.parentElement as HTMLElement, c = css(w), f = css(i);
  return { rows: i.rows, wrap: w.className, fh: Math.round(i.getBoundingClientRect().height), fs: f.fontSize, pl: f.paddingLeft, pt: f.paddingTop, bc: c.borderTopColor, bw: c.borderTopWidth, r: c.borderRadius, bs: c.boxShadow, bg: c.backgroundColor, op: c.opacity, size: w.dataset.size, comp: w.dataset.component, resize: f.resize, oy: f.overflowY };
};
const count = (id: string) => document.getElementById(el(id).getAttribute('aria-describedby')!.split(' ').pop()!) as HTMLElement;
const away = () => userEvent.hover(document.body, { position: { x: 800, y: 5 } });

function Ctrl(props: { onValue: (v: string) => void }) {
  const [v, set] = React.useState('xy');
  return <Textarea id="emoc" showCount maxLength={4} value={v} onChange={(e) => { props.onValue(e.target.value); set(e.target.value); }} aria-label="Emoji, controlled" />;
}

let changes: string[] = [], setCtrl: (v: string) => void = () => {};
function App(props: { tref?: React.Ref<HTMLTextAreaElement> }) {
  const [v, set] = React.useState(''), [cv, setC] = React.useState('abc'); setCtrl = setC;
  return <div style={{ display: 'grid', gap: '8px', width: '320px' }}>
    <label htmlFor="md">Notes</label>
    <Textarea id="md" ref={props.tref} placeholder="Dana" value={v} onChange={(e) => { changes.push(e.target.value); set(e.target.value); }} className="extra" data-x="y" />
    <Textarea id="sm" size="sm" rows={2} aria-label="Small" />
    <Textarea id="lg" size="lg" rows={1} aria-label="Large" />
    {/* @ts-expect-error: an unknown size, as plain JavaScript could pass */}
    <Textarea id="bad" size="xl" rows={-2} aria-label="Bad" />
    <Textarea id="fixed" resize="none" aria-label="Fixed" />
    <Textarea id="auto" autoResize rows={2} maxRows={4} aria-label="Auto" />
    <div id="narrow" style={{ width: '320px' }}><Textarea id="wrap" autoResize rows={1} defaultValue="one two three four five six seven eight nine ten eleven twelve" aria-label="Wrap" /></div>
    <Textarea id="cnt" showCount maxLength={5} defaultValue="ab" aria-describedby="hint" aria-label="Count" />
    <p id="hint">Hint</p>
    <Textarea id="cnt2" showCount value={cv} onChange={(e) => setC(e.target.value)} aria-label="Count, no max" />
    <Textarea id="inv" invalid aria-label="Invalid" />
    <Textarea id="ro" readOnly defaultValue="Signed" aria-label="Read-only" />
    <Textarea id="dis" disabled aria-label="Disabled" />
  </div>;
}
const setup = async (tref?: React.Ref<HTMLTextAreaElement>) => { changes = []; await render(<App tref={tref} />, { wrapper: EnUS }); await document.fonts.ready; };

describe('Textarea', () => {
  test('rows or maxRows that is Infinity is none: 3 rows, and no limit to its growth', async () => {
    const s = await render(<div><Textarea aria-label="Notes" rows={Infinity} /><Textarea aria-label="Grows" autoResize maxRows={Infinity} /></div>);
    const [notes, grows] = [...s.container.querySelectorAll('textarea')];
    expect([notes!.getAttribute('rows'), grows!.getAttribute('style')?.includes('Infinity') ?? false]).toEqual(['3', false]);
  });

  test('a native <textarea> in a .srp-textarea box (data-component="textarea"); md text-sm, 12px side and 5px top padding (6px counting the border), 1px border, 6px corners, 3 rows by default', async () => {
    await setup();
    const md = box('md');
    expect([el('md').tagName, md.comp, md.rows, md.fs, md.pl, md.pt, md.bw, md.r, md.fh]).toEqual(['TEXTAREA', 'textarea', 3, '14px', '12px', '5px', '1px', '6px', 3 * 20 + 10]);
    expect(md.wrap).toMatch(/srp-textarea srp-textarea--size-md/);
  });

  test('one row is as tall as an Input and a Button of its size, border included: 24, 32 and 44px', async () => {
    await render(<div>{(['sm', 'md', 'lg'] as const).map((z) => <Textarea key={z} id={'one-' + z} aria-label={z} size={z} rows={1} />)}</div>);
    expect((['sm', 'md', 'lg'] as const).map((z) => el('one-' + z).parentElement!.getBoundingClientRect().height)).toEqual([24, 32, 44]);
  });

  test('sizes: sm text-xs 8px/3px padding, lg text-base 16px/9px padding (4 and 10 counting the border); rows sets the height; unknown size falls back to md and a bad rows to 3', async () => {
    await setup();
    const sm = box('sm'), lg = box('lg'), bad = box('bad');
    expect([sm.fs, sm.pl, sm.pt, sm.fh]).toEqual(['12px', '8px', '3px', 2 * 16 + 6]);
    expect([lg.fs, lg.pl, lg.pt, lg.fh]).toEqual(['16px', '16px', '9px', 24 + 18]);
    expect([bad.size, bad.rows]).toEqual(['md', 3]);
  });

  test('ref and attributes go to the <textarea>, className to the box; the <label htmlFor> names it', async () => {
    const ref = React.createRef<HTMLTextAreaElement>();
    await setup(ref);
    const i = el('md');
    expect([ref.current === i, i.parentElement!.classList.contains('extra'), i.dataset.x, i.labels[0]?.textContent, i.placeholder]).toEqual([true, true, 'y', 'Notes', 'Dana']);
  });

  test('keyboard table: Tab goes on out of the field without inserting a tab; Enter starts a new line (FH1)', async () => {
    await render(<div><Textarea id="kb-ta" aria-label="Notes" /><button id="kb-after">after</button></div>);
    el('kb-ta').focus();
    await userEvent.keyboard('a{Enter}b');
    await userEvent.tab();
    expect([el('kb-ta').value, document.activeElement?.id]).toEqual(['a\nb', 'kb-after']);
  });

  test('a press on the box outside the field (the actions row, its side) focuses the field with the caret at the end; a disabled one does nothing (GE1)', async () => {
    await render(<div style={{ width: '300px' }}>
      <Textarea id="tp" aria-label="Bio" showCount maxLength={50} defaultValue="hello" actions={<span>Tip</span>} />
      <Textarea id="tp-off" aria-label="Off" showCount disabled />
      <button id="tp-away">away</button>
    </div>, { wrapper: EnUS });
    const b = el('tp').parentElement!, f = el('tp').getBoundingClientRect(), r = b.getBoundingClientRect();
    const below = f.bottom - r.top + (r.bottom - f.bottom) / 2;
    for (const x of [8, r.width / 2, r.width - 8]) {
      el('tp-away').focus();
      await userEvent.click(b, { position: { x, y: below } });
      expect([x, document.activeElement === el('tp'), el('tp').selectionStart]).toEqual([x, true, 5]);
    }
    el('tp-away').focus();
    await userEvent.click(el('tp-off').parentElement!, { position: { x: 8, y: 4 }, force: true });
    expect(document.activeElement).not.toBe(el('tp-off'));
  });

  test('inside a focusable panel (a tab panel, a popover), a press on the box still focuses the field, not the panel', async () => {
    await render(<div tabIndex={0} id="tp-panel" style={{ width: '300px' }}>
      <Textarea id="tp-in" aria-label="Bio" showCount maxLength={50} defaultValue="hello" actions={<span>Tip</span>} />
    </div>, { wrapper: EnUS });
    const b = el('tp-in').parentElement!, f = el('tp-in').getBoundingClientRect(), r = b.getBoundingClientRect();
    await userEvent.click(b, { position: { x: 8, y: f.bottom - r.top + (r.bottom - f.bottom) / 2 } });
    expect(document.activeElement).toBe(el('tp-in'));
  });

  test('typing (with a new line) updates a controlled value through onChange', async () => {
    await setup();
    await userEvent.click(el('md'));
    await userEvent.keyboard('Ki{Enter}m');
    expect([el('md').value, changes.join('|')]).toEqual(['Ki\nm', 'K|Ki|Ki\n|Ki\nm']);
  });

  test('focus: the border and a 1px ring take the focus color; a transparent outline for forced-colors mode', async () => {
    await setup();
    await userEvent.click(el('md'));
    const ring = color('var(--srp-focus-ring, var(--fg-accent))');
    await expect.poll(() => box('md').bc).toBe(ring);
    await expect.poll(() => box('md').bs).toContain(ring);
    const c = css(el('md').parentElement);
    expect(box('md').bs).toMatch(/0px 0px 0px 1px/);
    expect([c.outlineWidth, c.outlineColor]).toEqual(['2px', 'rgba(0, 0, 0, 0)']);
  });

  test('hover: the hover fill is laid over the field (textarea-bg-hover), its edge unchanged', async () => {
    await setup();
    await userEvent.hover(el('sm'));
    await expect.poll(() => fillOf(el('sm').parentElement!)).toBe(layered(color('var(--fill-secondary)'), box('lg').bg));
    expect(box('sm').bc).toBe(box('lg').bc);
    await away();
  });

  test('resize: a vertical handle by default; resize="none" has none', async () => {
    await setup();
    expect([box('md').resize, box('fixed').resize]).toEqual(['vertical', 'none']);
    expect(box('fixed').wrap).toMatch(/resize-none/);
  });

  test('autoResize: starts at rows (2 lines), grows a line at a time, stops at maxRows (4) and scrolls, shrinks back when emptied; no resize handle', async () => {
    await setup();
    const a0 = box('auto');
    expect([a0.fh, a0.resize]).toEqual([2 * 20 + 10, 'none']);
    await userEvent.click(el('auto'));
    await userEvent.keyboard('1{Enter}2{Enter}3');
    await expect.poll(() => [box('auto').fh, el('auto').scrollHeight > el('auto').clientHeight]).toEqual([3 * 20 + 10, false]);
    await userEvent.keyboard('{Enter}4{Enter}5{Enter}6');
    await expect.poll(() => [box('auto').fh, box('auto').oy, el('auto').scrollHeight > el('auto').clientHeight]).toEqual([4 * 20 + 10, 'auto', true]);
    await userEvent.keyboard('{Control>}a{/Control}{Backspace}');
    await expect.poll(() => box('auto').fh).toBe(2 * 20 + 10);
  });

  test('autoResize: in CSS (field-sizing: content, no height set inline) where the browser has it, measured in script elsewhere; the page doesn\'t scroll as it grows', async () => {
    await setup();
    const f = el('auto'), css = CSS.supports('field-sizing', 'content');
    await userEvent.click(f);
    const y = scrollY;
    await userEvent.keyboard('1{Enter}2{Enter}3');
    await expect.poll(() => box('auto').fh).toBe(3 * 20 + 10);
    expect([getComputedStyle(f).getPropertyValue('field-sizing') === 'content', f.style.height !== '', scrollY]).toEqual([css, !css, y]);
  });

  test('autoResize: fits wrapped text, and refits when the width changes, raising no ResizeObserver loop error', async () => {
    const errors: string[] = [], onError = (e: ErrorEvent) => { errors.push(e.message); };
    addEventListener('error', onError);
    await setup();
    const w1 = box('wrap').fh;
    expect(w1).toBeGreaterThan(20 + 12);
    document.getElementById('narrow')!.style.width = '160px';
    await expect.poll(() => box('wrap').fh).toBeGreaterThan(w1);
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    removeEventListener('error', onError);
    expect(errors).toEqual([]);
  });

  test('showCount: written in the digits of the locale, as Calendar writes its days: ١٢ / ٢٠٠ in ar-EG, ۳ in fa', async () => {
    await render(<>
      <SerupaProvider locale="ar-EG"><Textarea id="car" showCount maxLength={200} defaultValue="Twelve chars" /></SerupaProvider>
      <SerupaProvider locale="fa"><Textarea id="cfa" showCount defaultValue="abc" /></SerupaProvider>
    </>);
    expect([count('car').textContent, count('cfa').textContent]).toEqual(['١٢ / ٢٠٠', '۳']);
  });

  test('showCount: the count sits under the box, at its end, in 12px text-muted like a hint; the resize handle is the browser\'s own', async () => {
    await render(<div style={{ width: '300px' }}><Textarea id="out" aria-label="Bio" showCount maxLength={280} defaultValue="Hello" /></div>, { wrapper: EnUS });
    const b = el('out').parentElement!.getBoundingClientRect(), c = count('out'), r = c.getBoundingClientRect();
    expect([r.top >= b.bottom, Math.round(r.right), css(c).fontSize, css(c).color]).toEqual([true, Math.round(b.right), '12px', color('var(--fg-secondary)')]);
    if (server.browser !== 'firefox') expect(getComputedStyle(el('out'), '::-webkit-resizer').backgroundImage).toBe('none');
  });

  test('showCount in a Field: the count shares the row of the hint (or of the error) at the end, the message at the start; mirrored right to left; the hint wraps beside it at 320px', async () => {
    await render(<div style={{ width: '320px' }}>
      <Field label="Bio" hint="Shown on your public profile, so keep it to a line or two that says who you are."><Textarea id="fh" showCount maxLength={280} defaultValue="Hi" /></Field>
      <Field label="Note" error="Say where to leave it."><Textarea id="fe" showCount maxLength={140} /></Field>
      <div dir="rtl"><Field label="Bio" hint="Hint"><Textarea id="fr" showCount maxLength={280} /></Field></div>
    </div>, { wrapper: EnUS });
    const at = (n: Element) => n.getBoundingClientRect();
    // The hint, or the error's line (its text's parent, with the icon): the first id the field is described by.
    const message = (id: string) => { const n = document.getElementById(el(id).getAttribute('aria-describedby')!.split(' ')[0]!)!; return n.tagName === 'SPAN' ? n.parentElement! : n; };
    for (const id of ['fh', 'fe']) {
      const b = at(el(id).parentElement!), c = at(count(id)), m = at(message(id));
      // The message and the count start on the same row, under the box; the message keeps to the start, the count to the end.
      expect([Math.round(c.top) === Math.round(m.top), c.top >= b.bottom, Math.round(m.left) === Math.round(b.left), Math.round(c.right) === Math.round(b.right), m.right <= c.left]).toEqual([true, true, true, true, true]);
    }
    expect(at(message('fh')).height).toBeGreaterThan(20);   // wrapped, beside the count
    const rb = at(el('fr').parentElement!), rc = at(count('fr')), rh = at(message('fr'));
    expect([Math.round(rc.left) === Math.round(rb.left), Math.round(rh.right) === Math.round(rb.right), Math.round(rc.top) === Math.round(rh.top)]).toEqual([true, true, true]);
    expect([el('fh').getAttribute('aria-describedby')!.split(' ').length, el('fe').getAttribute('aria-invalid')]).toEqual([2, 'true']);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(innerWidth);
  });

  test('showCount: "2 / 5" under the text, linked by aria-describedby after the field\'s own; counts typing, stops at maxLength and turns text-colored', async () => {
    await setup();
    const c0 = count('cnt'), col0 = css(c0).color;
    expect([c0.textContent, el('cnt').getAttribute('aria-describedby'), c0.classList.contains('srp-textarea__count--full')]).toEqual(['2 / 5', 'hint ' + c0.id, false]);
    await userEvent.click(el('cnt'));
    await userEvent.keyboard('{End}cdefg');
    expect([count('cnt').textContent, count('cnt').classList.contains('srp-textarea__count--full')]).toEqual(['5 / 5', true]);
    expect(css(count('cnt')).color).not.toBe(col0);
  });

  test('showCount and maxLength count the characters people see: an emoji family and a flag are one each (R32)', async () => {
    const seen: string[] = [];
    await render(<>
      <Textarea id="emo" showCount maxLength={4} defaultValue="👨‍👩‍👧🇮🇩" aria-label="Emoji" />
      <Ctrl onValue={(v) => seen.push(v)} />
    </>, { wrapper: EnUS });
    expect([count('emo').textContent, el('emo').hasAttribute('maxlength')]).toEqual(['2 / 4', false]);
    await userEvent.click(el('emo'));
    await userEvent.keyboard('{End}abc');
    // Typing stops at the limit the count shows (the browser's maxlength would have stopped at 12 code units).
    expect([el('emo').value, count('emo').textContent]).toEqual(['👨‍👩‍👧🇮🇩ab', '4 / 4']);
    // Controlled: a paste in the middle is cut to fit, the text after it stays, and onChange gets the cut value.
    const c = el('emoc');
    // What a paste of three flags between x and y does to the field: the new value, then an input event.
    React.act(() => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(c, 'x🇮🇩🇮🇩🇮🇩y');
      c.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect([c.value, seen.at(-1), count('emoc').textContent, c.selectionStart]).toEqual(['x🇮🇩🇮🇩y', 'x🇮🇩🇮🇩y', '4 / 4', 9]);
  });

  test('maxLength with an input method: the text is cut once the composition is confirmed, not while it\'s being typed', async () => {
    const seen: string[] = [];
    await render(<Textarea id="ime" showCount maxLength={3} defaultValue="あ" onChange={(e) => seen.push(e.target.value)} aria-label="IME" />, { wrapper: EnUS });
    const t = el('ime'), set = (v: string) => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(t, v); t.dispatchEvent(new Event('input', { bubbles: true })); };
    t.focus();
    React.act(() => {
      t.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      set('あかんじ');
      set('あ漢字です');
    });
    // Mid-composition the half-typed text is left alone.
    expect(t.value).toBe('あ漢字です');
    React.act(() => { t.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '漢字です' })); });
    expect([t.value, seen.at(-1), count('ime').textContent]).toEqual(['あ漢字', 'あ漢字', '3 / 3']);
  });

  test('showCount without maxLength: the plain count, following a controlled value', async () => {
    await setup();
    expect(count('cnt2').textContent).toBe('3');
    React.act(() => setCtrl('a longer value'));
    expect(count('cnt2').textContent).toBe('14');
  });

  test('invalid: aria-invalid, a danger border and a danger focus ring', async () => {
    await setup();
    const d = color('var(--danger)');
    expect(el('inv').getAttribute('aria-invalid')).toBe('true');
    await expect.poll(() => box('inv').bc).toBe(d);
    el('inv').focus();
    await expect.poll(() => box('inv').bs).toContain(d);
  });

  test('read-only: field-readonly background, no handle; disabled: native disabled, disabled-text, not-allowed, no handle', async () => {
    await setup();
    const ro = box('ro'), dis = box('dis');
    expect(ro.bg).not.toBe(box('md').bg);
    expect([ro.resize, el('ro').readOnly, el('dis').disabled, dis.op, disabledLook(el('dis')), dis.resize, css(el('dis')).cursor]).toEqual(['none', true, true, '1', 'neutral', 'none', 'not-allowed']);
    expect(ro.wrap).toMatch(/readonly/);
    expect(dis.wrap).toMatch(/disabled/);
  });

  test('contrast in every theme: text, placeholder and count 4.5:1 on the field; focus ring and invalid border 3:1; the soft border 1.3:1', () => {
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const pairs: Array<[string, string, string, number]> = [['text', 'var(--fg)', 'var(--fill-quaternary)', 4.5], ['placeholder', 'var(--fg-tertiary)', 'var(--fill-quaternary)', 3], ['count', 'var(--fg-secondary)', 'var(--fill-quaternary)', 4.5], ['border, soft by design: under 3:1 on purpose, held to 1.3:1 (README, Accessibility)', 'var(--separator-strong)', 'var(--fill-quaternary)', 1.3], ['border on page, soft by design: under 3:1 on purpose, held to 1.3:1', 'var(--separator-strong)', 'var(--bg-raised)', 1.3], ['focus', 'var(--srp-focus-ring, var(--fg-accent))', 'var(--bg-raised)', 3], ['invalid', 'var(--danger)', 'var(--fill-quaternary)', 3]];
      for (const [n, fg, bg, need] of pairs) { const r = contrast(fg, bg); if (r < need) low.push(`${th} ${n} ${r.toFixed(2)}`); }
    }
    expect(low).toEqual([]);
  });

  test('no console errors', async () => {
    const error = vi.spyOn(console, 'error');
    await setup();
    await userEvent.click(el('md'));
    await userEvent.keyboard('x');
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  test('a form reset puts the count back to the default (P2)', async () => {
    await render(<form id="tf"><Textarea id="trs" showCount maxLength={10} defaultValue="ab" aria-label="Reset" /></form>, { wrapper: EnUS });
    await userEvent.type(el('trs'), 'cdef');
    expect(count('trs').textContent).toBe('6 / 10');
    (document.getElementById('tf') as HTMLFormElement).reset();
    await expect.poll(() => [el('trs').value, count('trs').textContent]).toEqual(['ab', '2 / 10']);
  });

  test('the focus ring shows at once (no transition in), so a field focused as a popup opens doesn\'t animate on its first frame; it still fades out on blur', () => withMotion(async () => {
    await render(<><Textarea id="ring" aria-label="Notes" /><button id="away">Away</button></>);
    const f = el('ring'), b = el('ring').closest('[data-component=textarea]') as HTMLElement;
    const shadows = () => b.getAnimations().filter((a) => (a as CSSTransition).transitionProperty === 'box-shadow').length;
    f.focus();
    expect([shadows(), css(b).boxShadow]).toEqual([0, expect.stringMatching(/0px 0px 0px 1px/)]);
    (document.getElementById('away') as HTMLElement).focus();
    expect(shadows()).toBe(1);
  }));
});

describe('Textarea actions', () => {
  function Comment(p: { disabled?: boolean; showCount?: boolean }) {
    return <EnUS><div style={{ width: '360px' }}>
      <Textarea id="ac" aria-label="Comment" disabled={p.disabled} showCount={p.showCount} maxLength={p.showCount ? 200 : undefined} defaultValue="Looks good"
        actions={<><button type="button" id="attach">Attach</button><button type="submit" id="send">Send</button></>} />
      <button id="next">Next</button>
    </div></EnUS>;
  }
  const row = () => el('ac').parentElement!.querySelector<HTMLElement>('fieldset')!;
  test('a row under the text, inside the box, its buttons at the end and after the field in the Tab order; it groups nothing for a screen reader', async () => {
    await render(<Comment />);
    const b = el('ac').parentElement!.getBoundingClientRect(), t = el('ac').getBoundingClientRect(), r = row().getBoundingClientRect(), send = el('send').getBoundingClientRect();
    expect([r.top >= t.bottom - 0.5, r.bottom <= b.bottom, Math.round(b.right - send.right), row().getAttribute('role'), el('ac').parentElement!.className.includes('srp-textarea--actions')]).toEqual([true, true, 7, 'none', true]);
    el('ac').focus();
    await userEvent.tab();
    expect(document.activeElement!.id).toBe('attach');
    await userEvent.tab(); await userEvent.tab();
    expect(document.activeElement!.id).toBe('next');
  });

  test('disabled with the field; a press on the row\'s empty space focuses the field, a press on a button doesn\'t', async () => {
    const { rerender } = await render(<Comment disabled />);
    expect([(el('attach') as unknown as HTMLButtonElement).matches(':disabled'), (el('send') as unknown as HTMLButtonElement).matches(':disabled')]).toEqual([true, true]);
    await rerender(<Comment />);
    const r = row().getBoundingClientRect();
    await userEvent.click(row(), { position: { x: 10, y: r.height / 2 } });
    expect(document.activeElement).toBe(el('ac'));
    await userEvent.click(el('attach'));
    expect(document.activeElement!.id).toBe('attach');
  });

  test('with showCount the count starts the row, still describing the field', async () => {
    await render(<Comment showCount />);
    const c = document.getElementById(el('ac').getAttribute('aria-describedby')!.split(' ').pop()!)!;   // the count, found as what describes the field
    expect([row().firstElementChild === c, c.textContent, el('ac').getAttribute('aria-describedby') === c.id, Math.round(c.getBoundingClientRect().left + parseFloat(css(c).paddingLeft) - el('ac').getBoundingClientRect().left)]).toEqual([true, '10 / 200', true, 12]);   // its text lines up with the field's text
  });
});

describe('Textarea in print', () => {
  test('printed, a field with more text than fits shows all of it, and a blank one keeps its rows; on screen it still scrolls (GR395)', async () => {
    const long = Array.from({ length: 30 }, (_, i) => 'Line ' + (i + 1)).join('\n');
    await render(<div style={{ width: '320px' }}>
      <Textarea aria-label="Notes" defaultValue={long} />
      <Textarea aria-label="Sized" defaultValue={long} autoResize maxRows={4} />
      <Textarea aria-label="Blank" rows={4} />
    </div>);
    const field = (n: string) => document.querySelector<HTMLTextAreaElement>(`textarea[aria-label="${n}"]`)!;
    const notes = field('Notes'), sized = field('Sized'), blank = field('Blank');
    const clipped = (t: HTMLTextAreaElement) => t.scrollHeight > t.clientHeight + 1;
    const blankHeight = blank.getBoundingClientRect().height;
    expect([clipped(notes), clipped(sized)]).toEqual([true, true]);
    await commands.printMedia(true);
    try {
      expect([clipped(notes), clipped(sized), Math.round(blank.getBoundingClientRect().height)]).toEqual([false, false, Math.round(blankHeight)]);
    } finally { await commands.printMedia(false); }
    expect([clipped(notes), clipped(sized)]).toEqual([true, true]);
  });
});
