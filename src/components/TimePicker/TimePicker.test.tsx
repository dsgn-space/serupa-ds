import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent, page } from 'vitest/browser';
import { THEMES, contrast, css, withMotion, settled, color, press, disabledLook } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
const described = (e: Element) => (e.getAttribute('aria-describedby') || '').split(' ').filter(Boolean).map((i) => document.getElementById(i)!.textContent).join(' | ');
import { TimePicker } from './TimePicker';
import { Schedule as ScheduleOutlined } from '../../material/outlined';
const modded = (t: Element, key: string) => ['ctrlKey', 'metaKey'].map((m) => { const ev = new KeyboardEvent('keydown', { key, [m]: true, bubbles: true, cancelable: true }); t.dispatchEvent(ev); return ev.defaultPrevented; });

// Whether the words read left to right on screen, as a reader sees them: the box of the first character of the text
// node that holds them sits left of the last one's.
const readsLeftToRight = (root: Element, text: string) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.textContent !== text) continue;
    const at = (i: number) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect().left; };
    return at(0) < at(text.length - 1);
  }
  throw new Error(`no text "${text}"`);
};
const el = (id: string) => document.getElementById(id) as HTMLInputElement;
const announcerA = () => document.querySelector<HTMLElement>('[data-srp-announcer-assertive]');
const listOf = (id: string) => document.getElementById(el(id).getAttribute('aria-controls')!) as HTMLUListElement;
const button = (id: string) => document.querySelector(`#${id} ~ span button`) as HTMLButtonElement;
const time = (o: Element | undefined | null) => (o ? o.querySelector('span')!.textContent : undefined);
const st = (id: string) => {
  const i = el(id), l = listOf(id), act = i.getAttribute('aria-activedescendant');
  return { v: i.value, open: !l.hidden, exp: i.getAttribute('aria-expanded'), active: act ? time(document.getElementById(act)) : null, n: l.children.length, first: time(l.children[0]), last: time(l.children[l.children.length - 1]),
    hidden: [...l.querySelectorAll('[data-icon]')].every((x) => x.closest('[aria-hidden=true]')), sel: [...l.querySelectorAll<HTMLElement>('[aria-selected=true]')].map((o) => o.dataset.value).join() };
};
// Tab moves on to the "Next" button after each field: with nothing left to tab to, Firefox sends focus out of the
// test frame without a blur, and the typed text is read on blur.
const fill = async (id: string, text: string, key = '{Tab}') => { await userEvent.fill(el(id), text); await userEvent.keyboard(key); };

function Meeting(props: { tref?: React.Ref<HTMLInputElement> }) {
  return <div style={{ width: '240px' }}><Field label="Meeting"><TimePicker id="tp" locale="en-US" className="extra" ref={props.tref} /></Field><button id="next">Next</button></div>;
}
function Ctl(props: { changes: string[]; setRef?: { set?: (v: string | null) => void } }) {
  const [v, setV] = React.useState<string | null>('09:00');
  if (props.setRef) props.setRef.set = setV;
  return <><TimePicker id="ctl" aria-label="Start" value={v} onValueChange={(n) => { props.changes.push(String(n)); setV(n); }} min="08:00" max="18:00" step={15} name="start" locale="en-US" /><button id="next">Next</button></>;
}
const openTp = async () => { el('tp').focus(); await userEvent.keyboard('{ArrowDown}'); };

describe('TimePicker', () => {
  test('an option held down fills one step past the highlight (pressed), as a Combobox option does', async () => {
    await render(<Meeting />);
    await userEvent.click(button('tp'));
    const o = listOf('tp').querySelector<HTMLElement>('[role=option]:not([aria-disabled="true"])')!;
    expect(await press(o, () => css(o).backgroundColor)).toBe(color('var(--fill)'));
  });
  test('the button draws the clock outlined, an open face like DatePicker\'s calendar beside it, not the filled solid disc', async () => {
    const screen = await render(<TimePicker aria-label="Start" />);
    const d = screen.getByRole('button').element().querySelector('svg path')!.getAttribute('d');
    expect(d).toBe(ScheduleOutlined.d);
  });

  test('with Ctrl or ⌘ the arrows and Page keys are left to the system and the browser: closed, nothing opens; open, nothing moves (L8E35)', async () => {
    await render(<TimePicker id="tmk" aria-label="Time" />);
    const t = document.getElementById('tmk') as HTMLInputElement;
    t.focus();
    const closed = [modded(t, 'ArrowDown'), modded(t, 'ArrowUp'), t.getAttribute('aria-expanded')];
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => t.getAttribute('aria-expanded')).toBe('true');
    const at = t.getAttribute('aria-activedescendant');
    expect([closed, modded(t, 'PageDown'), modded(t, 'ArrowDown'), t.getAttribute('aria-activedescendant') === at]).toEqual([[[false, false], [false, false], 'false'], [false, false], [false, false], true]);
  });

  test('a max brought in while the list is open, past the highlighted time: the highlight moves to the last time left, and Enter picks it', async () => {
    const { rerender } = await render(<TimePicker id="shrink" aria-label="Time" min="09:00" max="12:00" step={60} />);
    el('shrink').focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
    const options = () => [...listOf('shrink').querySelectorAll('[role="option"]')];
    expect(el('shrink').getAttribute('aria-activedescendant')).toBe(options()[3]!.id);   // 12:00, the last of four
    await rerender(<TimePicker id="shrink" aria-label="Time" min="09:00" max="10:00" step={60} />);
    const last = options()[1]!;   // 10:00
    expect([options().length, el('shrink').getAttribute('aria-activedescendant')]).toEqual([2, last.id]);
    const ten = time(last);
    await userEvent.keyboard('{Enter}');
    expect(el('shrink').value).toBe(ten);
  });
  test('switching to another window or tab mid-typing keeps the typed text and says nothing (L8E26)', async () => {
    const calls: string[] = [];
    await render(<TimePicker id="twb" aria-label="Start" locale="de-DE" onInvalidInput={(t, r) => calls.push(t + ':' + r)} />);
    await userEvent.click(el('twb'));
    await userEvent.keyboard('14:');
    // The window losing focus: the field gets blur (focusout) and stays document.activeElement.
    el('twb').dispatchEvent(new FocusEvent('focusout', { bubbles: true })); el('twb').dispatchEvent(new FocusEvent('blur'));
    await new Promise((r) => setTimeout(r, 30));
    expect([el('twb').value, calls]).toEqual(['14:', []]);
  });

  test('a press on the box (start padding, past the clock button) focuses the field with the caret at the end; a disabled box stays put (GG2)', async () => {
    await render(<div style={{ width: '320px' }}>
      <TimePicker id="bx" size="lg" locale="en-GB" defaultValue="09:30" aria-label="Start" />
      <TimePicker id="bx-off" size="lg" disabled aria-label="Off" />
      <button id="bx-away">away</button>
    </div>);
    const box = (id: string) => el(id).closest('[data-component=time-picker]') as HTMLElement;
    const b = box('bx').getBoundingClientRect(), y = b.height / 2;
    for (const x of [2, b.width - 2]) {
      el('bx-away').focus();
      await userEvent.click(box('bx'), { position: { x, y } });
      expect([x, document.activeElement === el('bx'), el('bx').selectionStart]).toEqual([x, true, 5]);
    }
    el('bx-away').focus();
    await userEvent.click(box('bx-off'), { position: { x: 4, y }, force: true });
    expect(document.activeElement).not.toBe(el('bx-off'));
  });

  test('the placeholder and the format in the description come from the locale: hh:mm AM/PM (en-US), hh.mm (id-ID), 오전/오후 hh:mm (ko), after a Field hint', async () => {
    await render(<><Field label="Start" hint="Office hours"><TimePicker id="tus" locale="en-US" /></Field><TimePicker id="tid" aria-label="Mulai" locale="id-ID" /><TimePicker id="tko" aria-label="시작" locale="ko" /></>);
    const f = (id: string) => document.getElementById(id) as HTMLInputElement;
    expect(['tus', 'tid', 'tko'].map((id) => f(id).placeholder)).toEqual(['hh:mm AM/PM', 'hh.mm', '오전/오후 hh:mm']);
    expect([described(f('tus')), described(f('tid'))]).toEqual(['Office hours | Format: hh:mm AM/PM', 'Format: hh.mm']);
  });

  test('QA1: a phone keyboard doesn\'t autocorrect or capitalise a typed time, and spellcheck doesn\'t underline "9:30pm"; a prop of your own still wins', async () => {
    await render(<><TimePicker id="kb" aria-label="Start" /><TimePicker id="kb2" aria-label="End" autoCapitalize="characters" /></>);
    const a = (id: string) => ['spellcheck', 'autocorrect', 'autocapitalize'].map((n) => el(id).getAttribute(n));
    expect([a('kb'), a('kb2')[2]]).toEqual([['false', 'off', 'off'], 'characters']);
  });

  test('L8E9: a value with seconds, as a database\'s time column gives it ("09:30:00"), shows and sends "09:30"', async () => {
    await render(<form><TimePicker id="tsec" aria-label="Start" locale="en-US" name="start" defaultValue="09:30:00" min="08:00:00" /></form>);
    expect([el('tsec').value, (document.querySelector('input[name=start]') as HTMLInputElement).value]).toEqual(['9:30 AM', '09:30']);
  });

  test('typed text it puts back is reported: onInvalidInput with "unreadable" or "unavailable", and screen readers hear it wasn\'t accepted', async () => {
    const calls: string[] = [];
    await render(<><TimePicker id="tpi" locale="en-GB" defaultValue="09:00" min="08:00" max="18:00" onInvalidInput={(t, r) => calls.push(t + ':' + r)} /><button>After</button></>);   // Tab stays on the page: Firefox fires no blur when it leaves
    await fill('tpi', 'lunch');
    await fill('tpi', '22:00');
    expect([el('tpi').value, calls]).toEqual(['09:00', ['lunch:unreadable', '22:00:unavailable']]);
    await expect.poll(() => announcerA()?.textContent).toContain('“22:00” wasn’t accepted');
  });

  test('a role="combobox" field (aria-haspopup="listbox", collapsed) in a srp-input box, labelled by Field; a "Choose a time" clock button out of the tab order; ref and className', async () => {
    const ref = React.createRef<HTMLInputElement>();
    await render(<Meeting tref={ref} />);
    const i = el('tp'), l = listOf('tp'), b = button('tp');
    expect(ref.current).toBe(i);
    expect(i.parentElement!.className).toMatch(/srp-input.*extra/);
    expect([i.getAttribute('role'), i.getAttribute('aria-haspopup'), i.getAttribute('aria-expanded'), i.placeholder]).toEqual(['combobox', 'listbox', 'false', 'hh:mm AM/PM']);
    expect([l.getAttribute('role'), l.getAttribute('aria-label'), b.getAttribute('aria-label'), b.tabIndex]).toEqual(['listbox', 'Choose a time', 'Choose a time', -1]);
    expect(document.querySelector('label')!.htmlFor).toBe('tp');
  });

  test('ArrowDown opens a list of every 30 minutes in the locale\'s format (12:00 AM … 11:30 PM); arrows move one time, PageDown four; Ctrl+End and Ctrl+Home go to the last and first times', async () => {
    await render(<Meeting />);
    await openTp();
    const o = st('tp');
    expect([o.open, o.exp, o.n, o.first, o.last, o.active]).toEqual([true, 'true', 48, '12:00 AM', '11:30 PM', '12:00 AM']);
    await userEvent.keyboard('{ArrowDown}{PageDown}{ArrowUp}');
    expect(st('tp').active).toBe('2:00 AM');
    await userEvent.keyboard('{Control>}{End}{/Control}');
    expect(st('tp').active).toBe('11:30 PM');
    await userEvent.keyboard('{Control>}{Home}{/Control}');
    expect(st('tp').active).toBe('12:00 AM');
  });

  test('keyboard table: PageUp goes four times up the list, as PageDown goes down (FH1)', async () => {
    await render(<Meeting />);
    await openTp();
    await userEvent.keyboard('{PageDown}{PageDown}{PageUp}');
    expect(st('tp').active).toBe('2:00 AM');
  });

  test('Enter picks the highlighted time, closes the list and keeps focus in the field; reopening highlights and checks it (the check hidden from screen readers); Escape closes the list', async () => {
    await render(<Meeting />);
    await openTp();
    await userEvent.keyboard('{PageDown}{PageDown}{Enter}');
    const p = st('tp');
    expect([p.v, p.open, document.activeElement!.id]).toEqual(['4:00 AM', false, 'tp']);
    await userEvent.keyboard('{ArrowDown}');
    const r = st('tp');
    expect([r.active, r.sel, r.hidden, document.querySelectorAll('#tp ~ ul [role=option] > [data-icon="check"]').length]).toEqual(['4:00 AM', '04:00', true, 1]);
    await userEvent.keyboard('{Escape}');
    expect(st('tp').open).toBe(false);
  });

  test('the clock button opens it; a click picks a time', async () => {
    await render(<Meeting />);
    await userEvent.click(button('tp'));
    await userEvent.click(document.querySelector('#tp ~ ul [data-value="13:30"]')!);
    expect([st('tp').v, st('tp').open]).toEqual(['1:30 PM', false]);
  });

  test('typing is read on blur: "2:45 pm", "1430", "9p", "07:05", "18:20", "12am"; "25:00" and "nonsense" put back the last good time; opening after typing highlights the nearest time; Tab closes the list and reads the text; clearing clears the value', async () => {
    await render(<Meeting />);
    const seen: string[] = [];
    for (const s of ['2:45 pm', '1430', '9p', '07:05', '18:20', '12am', '25:00', 'nonsense']) { await fill('tp', s); seen.push(el('tp').value); }
    expect(seen).toEqual(['2:45 PM', '2:30 PM', '9:00 PM', '7:05 AM', '6:20 PM', '12:00 AM', '12:00 AM', '12:00 AM']);
    await fill('tp', '8:10', '{ArrowDown}');
    expect(st('tp').active).toBe('8:00 AM');
    await userEvent.keyboard('{Tab}');
    expect([st('tp').open, el('tp').value]).toEqual([false, '8:10 AM']);
    await fill('tp', '');
    expect(el('tp').value).toBe('');
  });

  test('min, max and step: 8:00 AM to 6:00 PM every 15 minutes, opening at the value; controlled: onValueChange gets "HH:mm" and the hidden input follows; a time after max puts back the value; one off the step is kept; a new value from outside rewrites the field', async () => {
    const changes: string[] = [], setRef: { set?: (v: string | null) => void } = {};
    await render(<Ctl changes={changes} setRef={setRef} />);
    expect(el('ctl').value).toBe('9:00 AM');
    el('ctl').focus();
    await userEvent.keyboard('{ArrowDown}');
    const c = st('ctl');
    expect([c.n, c.first, c.last, c.active]).toEqual([41, '8:00 AM', '6:00 PM', '9:00 AM']);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    const hid = () => document.querySelector<HTMLInputElement>('input[type=hidden][name=start]')!.value;
    expect([changes.join(), hid()]).toEqual(['09:15', '09:15']);
    await fill('ctl', '7:30 pm');
    expect([el('ctl').value, changes.length]).toEqual(['9:15 AM', 1]);
    await fill('ctl', '10:07');
    expect(hid()).toBe('10:07');
    React.act(() => setRef.set!('17:45'));
    await expect.poll(() => el('ctl').value).toBe('5:45 PM');
  });

  test('de-DE: 24-hour times (00:00 … 23:30) and placeholder "hh:mm"', async () => {
    await render(<TimePicker id="de" aria-label="Beginn" locale="de-DE" defaultValue="14:30" />);
    el('de').focus();
    await userEvent.keyboard('{ArrowDown}');
    const d = st('de');
    expect([d.v, d.first, d.last, el('de').placeholder]).toEqual(['14:30', '00:00', '23:30', 'hh:mm']);
  });

  test('ko, ar-EG, fa: a time in the locale\'s own form is read on blur (오후 2:05, ٢:٠٥ م, ۱۴:۰۵), and a blur on the written time keeps it', async () => {
    const changes: string[] = [];
    await render(<div style={{ width: '240px' }}>{['ko', 'ar-EG', 'fa'].map((l, i) => <TimePicker key={l} id={`t${i}`} aria-label={l} locale={l} onValueChange={(v) => changes.push(l + ' ' + v)} />)}<button id="next">Next</button></div>);
    await fill('t0', '오후 2:05');
    await fill('t1', '٢:٠٥ م');
    await fill('t2', '۱۴:۰۵');
    expect(changes).toEqual(['ko 14:05', 'ar-EG 14:05', 'fa 14:05']);
    const written = [0, 1, 2].map((i) => el(`t${i}`).value);
    for (const i of [0, 1, 2]) { await userEvent.click(el(`t${i}`)); await userEvent.keyboard('{Escape}{Tab}'); }
    expect([0, 1, 2].map((i) => el(`t${i}`).value)).toEqual(written);
    expect(changes.length).toBe(3);
  });

  test('disabled: the field and button are disabled and in the neutral disabled colors', async () => {
    await render(<TimePicker id="dis" aria-label="Off" disabled defaultValue="10:00" />);
    expect([el('dis').disabled, el('dis').parentElement!.querySelector('button')!.disabled]).toEqual([true, true]);
    await expect.poll(() => disabledLook(el('dis').parentElement)).toBe('neutral');
  });

  test('contrast: times 4.5:1 (also highlighted), the check and clock icon 3:1, in every theme', async () => {
    await render(<Ctl changes={[]} />);
    el('ctl').focus();
    await userEvent.keyboard('{ArrowDown}');
    const still = document.createElement('style'); still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.appendChild(still);
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const l = listOf('ctl'), bg = getComputedStyle(l).backgroundColor, act = document.getElementById(el('ctl').getAttribute('aria-activedescendant')!)!, opt = [...l.querySelectorAll('[role=option]')].find((o) => o !== act)!, chk = l.querySelector('[aria-selected=true] [data-icon]')!, btn = button('ctl');
      const chkBg = getComputedStyle(chk.parentElement!).backgroundColor;
      const pairs: Array<[string, string, string, number]> = [['time', getComputedStyle(opt).color, bg, 4.5], ['highlighted time', getComputedStyle(act).color, getComputedStyle(act).backgroundColor, 4.5], ['check', getComputedStyle(chk).color, chkBg === 'rgba(0, 0, 0, 0)' ? bg : chkBg, 3], ['clock icon', getComputedStyle(btn).color, getComputedStyle(btn.closest('[data-component=time-picker]')!).backgroundColor, 3]];
      for (const [k, fg, on, min] of pairs) { const r = contrast(fg, on); n++; if (r < min) low.push(`${th} ${k} ${r.toFixed(2)}`); }
    }
    still.remove();
    expect(low).toEqual([]);
    expect(n).toBe(24);
  });

  test('--time-picker-option-bg-active overrides one picker', async () => {
    await render(<TimePicker id="tok" aria-label="Tok" style={{ '--time-picker-option-bg-active': 'rgb(1, 2, 3)' } as React.CSSProperties} />);
    el('tok').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.poll(() => getComputedStyle(document.getElementById(el('tok').getAttribute('aria-activedescendant')!)!).backgroundColor).toBe('rgb(1, 2, 3)');
  });

  test('typing with the list open moves the highlight to the nearest time, and Enter keeps what was typed; after typing, moving with the arrows makes Enter pick the highlighted time again', async () => {
    await render(<Meeting />);
    await userEvent.click(el('tp'));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await userEvent.keyboard('3:15 pm');
    const ty = st('tp');
    expect([ty.open, ty.active]).toEqual([true, '3:00 PM']);
    await userEvent.keyboard('{Enter}');
    expect([st('tp').v, st('tp').open]).toEqual(['3:15 PM', false]);
    await userEvent.fill(el('tp'), '');
    await userEvent.keyboard('9a{ArrowDown}{ArrowDown}{Enter}');
    expect(el('tp').value).toBe('9:30 AM');
  });

  test('the clock button keeps focus in the field (no blur, half-typed text left alone); the list counts steps from min, like <input type="time">: 8:10, 8:40 … 9:40 AM; it is at least as wide as the field', async () => {
    let blurs = 0;
    await render(<div style={{ width: '240px' }}><TimePicker id="mn" aria-label="From min" locale="en-US" min="08:10" max="10:00" onBlur={() => { blurs++; }} /></div>);
    await userEvent.click(el('mn'));
    await userEvent.keyboard('8:4');
    await userEvent.click(button('mn'));
    expect([blurs, document.activeElement!.id, el('mn').value]).toEqual([0, 'mn', '8:4']);
    const m = st('mn');
    expect([m.first, m.last, m.n]).toEqual(['8:10 AM', '9:40 AM', 4]);
    expect(Math.round(listOf('mn').getBoundingClientRect().width)).toBeGreaterThanOrEqual(Math.round(el('mn').parentElement!.getBoundingClientRect().width));
  });

  test('a step under one minute falls back to 30', async () => {
    await render(<TimePicker id="tiny" aria-label="Tiny step" locale="en-US" step={0.25} />);
    await userEvent.click(el('tiny'));
    await userEvent.keyboard('{ArrowDown}');
    expect([st('tiny').open, st('tiny').n]).toEqual([true, 48]);
  });

  test('a new locale rewrites the field in its format', async () => {
    let setLoc: (l: string) => void = () => {};
    function Loc() { const [l, set] = React.useState('en-US'); setLoc = set; return <TimePicker id="loc" aria-label="Locale" locale={l} defaultValue="14:30" />; }
    await render(<Loc />);
    expect(el('loc').value).toBe('2:30 PM');
    React.act(() => setLoc('de-DE'));
    await expect.poll(() => el('loc').value).toBe('14:30');
  });
});

describe('TimePicker: the list reads as Combobox\'s', () => {
  test('a wide field: the list is as wide as the field, and its rows have Combobox\'s padding and corners nested in the list\'s', async () => {
    const r = await render(<div style={{ width: '320px' }}><TimePicker id="tpw" aria-label="Start" defaultValue="09:00" /></div>);
    await userEvent.click(button('tpw'));
    await expect.poll(() => listOf('tpw').hidden).toBe(false);
    const box = el('tpw').closest('[data-component="time-picker"]') as HTMLElement, l = listOf('tpw'), o = l.querySelector('[role="option"]')!;
    await expect.poll(() => Math.round(l.getBoundingClientRect().width)).toBe(Math.round(box.getBoundingClientRect().width));
    expect([css(o).paddingTop, css(o).paddingBottom, css(o).paddingInlineStart, css(o).borderTopLeftRadius]).toEqual(['6px', '6px', '8px', '3px']);
    await r.unmount();
  });
});

describe('TimePicker: autocomplete', () => {
  test('off by default; a passed autoComplete reaches the field', async () => {
    await render(<><TimePicker id="tpac" aria-label="Start" /><TimePicker id="tpon" aria-label="Arrival" autoComplete="on" /></>);
    expect([document.getElementById('tpac')!.getAttribute('autocomplete'), document.getElementById('tpon')!.getAttribute('autocomplete')]).toEqual(['off', 'on']);
  });

  test('entry: the list fades in and grows from its top edge with a transition, not keyframes (EF1)', async () => {
    await withMotion(async () => {
      await render(<Meeting />);
      await userEvent.click(button('tp'));   // a key opens it at once (KW1)
      const list = document.getElementById(el('tp').getAttribute('aria-controls')!) as HTMLElement;
      const moves = list.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.transitionProperty).sort();
      expect([moves, list.getAnimations().some((a) => a instanceof CSSAnimation), list.dataset.side, css(list).transformOrigin.split(' ')[1]]).toEqual([['opacity', 'scale'], false, 'bottom', '0px']);
      await settled(list);
      expect([css(list).opacity, css(list).scale]).toEqual(['1', 'none']);
    });
  });
  test('exit: a press fades and shrinks the list out over 100ms, kept (inert, times in place) until the fade ends, as DatePicker\'s does (GK1); Escape takes it away at once (KW1)', async () => {
    await withMotion(async () => {
      const ms = (x: Animation) => Number(x.effect!.getComputedTiming().duration);
      const runs = (e: Element) => e.getAnimations().filter((x) => x instanceof CSSTransition && /^(opacity|scale)$/.test(x.transitionProperty)).map((x) => [(x as CSSTransition).transitionProperty, ms(x)]).sort();
      await render(<Meeting />);
      await userEvent.click(button('tp'));
      const list = listOf('tp'), n = list.querySelectorAll('[role=option]').length;
      await settled(list);
      // What the list is like as its fade starts, taken then: on a busy runner the 100ms fade can end before the
      // click returns, and the list is already gone (as Combobox's test does).
      let fading: unknown[] | undefined;
      const look = (e: TransitionEvent) => { if (e.target === list && !fading) fading = [css(list).display, list.inert, list.querySelectorAll('[role=option]').length, runs(list)]; };
      list.addEventListener('transitionrun', look);
      await userEvent.click(button('tp'));
      expect([list.hidden, el('tp').getAttribute('aria-expanded'), n > 0]).toEqual([true, 'false', true]);
      // Kept in the top layer while it fades only where overlay can be held (Chromium); elsewhere it closes at once.
      if (CSS.supports('overlay', 'auto')) {
        await expect.poll(() => fading).toBeDefined();
        expect(fading).toEqual(['block', true, n, [['opacity', 100], ['scale', 100]]]);
        await settled(list);
      }
      list.removeEventListener('transitionrun', look);
      await expect.poll(() => list.querySelectorAll('[role=option]').length).toBe(0);
      expect(css(list).display).toBe('none');
      await openTp();
      expect([list.hidden, list.getAnimations().length, 'instant' in list.dataset]).toEqual([false, 0, true]);
      await userEvent.keyboard('{Escape}');
      expect([list.hidden, css(list).display, list.getAnimations().length, list.querySelectorAll('[role=option]').length]).toEqual([true, 'none', 0, 0]);
    });
  });

  test('the chosen time is at the weight of the others, marked by its check, so the list never shifts when it changes (GR269)', async () => {
    await render(<Ctl changes={[]} />);
    el('ctl').focus();
    await userEvent.keyboard('{ArrowDown}');
    const l = listOf('ctl'), chosen = l.querySelector<HTMLElement>('[aria-selected=true]')!, other = l.querySelector<HTMLElement>('[role=option]:not([aria-selected=true])')!;
    expect([time(chosen), !!chosen.querySelector('[data-icon]')]).toEqual(['9:00 AM', true]);
    expect(getComputedStyle(chosen).fontWeight).toBe(getComputedStyle(other).fontWeight);
  });
});

describe('TimePicker held state', () => {
  test('held down: the clock button fills one step past its hover (--time-picker-button-bg-pressed), with or without a pointer that hovers', async () => {
    await render(<TimePicker aria-label="Start time" listLabel="Start times" />);
    const b = page.getByRole('button', { name: 'Start times' }).element() as HTMLElement;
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

  test('with a locale of its own the time keeps that locale\'s order in a page of the other direction: "3:30 PM" in a right-to-left page, "٣:٣٠ م" in a left-to-right one', async () => {
    const page2 = async (dir: 'rtl' | 'ltr', locale: string, text: string) => {
      const { unmount } = await render(<div dir={dir}><TimePicker id="d" aria-label="Start" defaultValue="15:45" locale={locale} /></div>);
      button('d').click();
      await expect.poll(() => listOf('d').hidden).toBe(false);
      // The time starts on the page's side of its option, by the check mark's side: right in a right-to-left page.
      const option = [...listOf('d').children].find((o) => o.textContent === text)!, words = document.createRange();
      words.selectNodeContents(option);
      const box = option.getBoundingClientRect(), at = words.getBoundingClientRect();
      const out = [getComputedStyle(el('d')).direction, readsLeftToRight(listOf('d'), text), at.left - box.left > box.right - at.right ? 'right' : 'left'];
      await unmount();
      return out;
    };
    expect(await page2('rtl', 'en', '3:30 PM')).toEqual(['ltr', true, 'right']);
    expect(await page2('ltr', 'ar-EG', '٣:٣٠ م')).toEqual(['rtl', false, 'left']);
  });
});

describe('TimePicker (bug hunt, 24 December)', () => {
  describe('TimePicker — Required TimePicker with unreadable text passes native validation and submits empty', () => {
    test('required TimePicker with unreadable text does not pass native validation and submit empty', async () => {
      let sent: string | null | undefined;
      const screen = await render(
        <form onSubmit={(e) => { e.preventDefault(); sent = new FormData(e.currentTarget).get('time') as string | null; }}>
          <TimePicker aria-label="Start time" name="time" required />
          <button type="submit">Submit</button>
        </form>,
      );
      const input = screen.getByRole('combobox', { name: 'Start time' }).element() as HTMLInputElement;
      await screen.getByRole('combobox', { name: 'Start time' }).fill('abc');
      expect(input.value).toBe('abc');
      const form = input.form!;
      form.requestSubmit();
      expect(sent).not.toBe('');
    });
  });

  describe('TimePicker — Rejected-input error message is not cleared on form.reset() or external controlled value change', () => {
    test('rejected error message clears on form reset', async () => {
      const screen = await render(
        <form id="tp-reset-form">
          <TimePicker aria-label="Uncontrolled time" defaultValue="09:00" />
        </form>,
      );
      const input = screen.getByRole('combobox', { name: 'Uncontrolled time' });
      await input.fill('nonsense');
      await userEvent.keyboard('{Tab}');
      await expect.poll(() => input.element().getAttribute('aria-describedby') || '').toMatch(/-rejected/);
      (document.getElementById('tp-reset-form') as HTMLFormElement).reset();
      await expect.poll(() => input.element().getAttribute('aria-describedby') || '').not.toMatch(/-rejected/);
    });

    test('rejected error message clears on external controlled value change', async () => {
      const controlled = await render(<TimePicker aria-label="Controlled time" value="09:00" onValueChange={() => {}} />);
      const cInput = controlled.getByRole('combobox', { name: 'Controlled time' });
      await cInput.fill('25:00');
      await userEvent.keyboard('{Tab}');
      await expect.poll(() => cInput.element().getAttribute('aria-describedby') || '').toMatch(/-rejected/);
      await controlled.rerender(<TimePicker aria-label="Controlled time" value="10:30" onValueChange={() => {}} />);
      expect(cInput.element().getAttribute('aria-describedby') || '').not.toMatch(/-rejected/);
    });
  });

  describe('TimePicker — Pressing Enter on invalid typed text with list open reports reason: ’select’', () => {
    test('pressing Enter on unreadable typed text with the list open keeps the list open, so nothing reports "select"', async () => {
      const reasons: string[] = [];
      const screen = await render(<TimePicker aria-label="Alarm" onOpenChange={(o, d) => { if (!o) reasons.push(d.reason); }} />);
      const input = screen.getByRole('combobox', { name: 'Alarm' });
      await input.click();
      await userEvent.keyboard('{ArrowDown}');
      await input.fill('99:99');
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => input.element().getAttribute('aria-describedby') || '').toMatch(/-rejected/);
      expect(reasons).not.toContain('select');
      expect(input.element().getAttribute('aria-expanded')).toBe('true');
    });
  });
});
