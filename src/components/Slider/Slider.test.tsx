import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css, drag, seen, planFill } from '../../../tools/test/vitest/helpers';
import { Field } from '../Field/Field';
import { Input } from '../Input/Input';
import { Slider } from './Slider';
import { idLabels } from '../../internal/labels';
import { SerupaProvider } from '../../internal/provider';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const thumb = (id: string, i = 0) => el(id).querySelectorAll<HTMLInputElement>('input[type=range]')[i]!;
const now = (id: string, i = 0) => Number(thumb(id, i).value);
const rect = (e: Element) => e.getBoundingClientRect();
// The root holds the track (a div), and the number fields with inputs. The track holds the rail (a div), and that the fill (a div), the
// marks (hidden spans, each an empty dot and an optional label) and the thumbs (spans), each with its native range input and value chip.
const MARK = ':scope > div > div > span[aria-hidden]', LABEL = `${MARK} > span:not(:empty)`;
// What the thumbs' centers run along (the rail): the track less half a thumb at each end.
const track = (id: string) => rect(el(id).querySelector(':scope > div > div')!);
const bar = (id: string) => rect(el(id).querySelector(':scope > div')!);
const center = (e: Element) => { const r = rect(e); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; };
// A point on the track at a share of its width, relative to the slider root (as Playwright's positions are).
const at = (id: string, share: number) => { const t = track(id), r = rect(el(id)); return { x: t.left - r.left + t.width * share, y: r.height / 2 }; };
// The pointer events a slider gets, with where they land, for the message when a drag test fails.
const traced = (id: string) => {
  const seen: string[] = [], t = track(id), log = (e: PointerEvent) => { seen.push(`${e.type.replace('pointer', '')}@${Math.round(e.clientX)}`); };
  for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'] as const) el(id).addEventListener(k, log);
  return () => `track ${Math.round(t.left)}..${Math.round(t.right)}: ${seen.join(' ')}`;
};
const press = (id: string, share: number) => userEvent.click(el(id), { position: at(id, share) });

let calls: number[] = [], commits: string[] = [];
function Range() {
  const [v, set] = React.useState<[number, number]>([20, 80]);
  return <Slider id="rng" aria-label="Price" value={v} onValueChange={set} onValueCommit={(n) => { commits.push(n.join('-')); }} formatValue={(n) => '$' + n} name="price" />;
}
function App(props: { sref?: React.Ref<HTMLDivElement> }) {
  return <div style={{ width: '420px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
    <span id="vlab">Volume</span>
    <Slider id="one" aria-labelledby="vlab" defaultValue={50} ref={props.sref} className="extra" onValueChange={(v) => { calls.push(v); }} onValueCommit={(v) => { commits.push(String(v)); }} />
    <Range />
    <Slider id="stp" aria-label="Step" defaultValue={0.5} min={0} max={1} step={0.1} />
    <Slider id="dis" aria-label="Dis" defaultValue={30} disabled />
    <Slider id="sm" aria-label="Small" size="sm" defaultValue={0} />
    <div dir="rtl"><Slider id="rtl" aria-label="RTL" defaultValue={25} /></div>
    <Slider id="tok" aria-label="Tok" defaultValue={40} style={{ '--slider-fill': 'rgb(1, 2, 3)' } as React.CSSProperties} />
  </div>;
}
const setup = async (sref?: React.Ref<HTMLDivElement>) => { calls = []; commits = []; await render(<App sref={sref} />); };

const modified = (t: Element, key = 'ArrowRight') => ['altKey', 'ctrlKey', 'metaKey'].map((m) => { const ev = new KeyboardEvent('keydown', { key, [m]: true, bubbles: true, cancelable: true }); t.dispatchEvent(ev); return ev.defaultPrevented; });

test('in a Field, the label, the track and the hint start on one line, in either direction, with every size', async () => {
  for (const dir of ['ltr', 'rtl'] as const) for (const size of ['sm', 'md', 'lg'] as const) {
    const r = await render(<div dir={dir} style={{ width: '420px' }}><Field id="al" label="Volume" hint="How loud it is"><Slider data-testid="als" size={size} defaultValue={0} /></Field></div>);
    const start = (e: Element) => Math.round(dir === 'ltr' ? rect(e).left : rect(e).right), root = page.getByTestId('als').element();
    const text = document.createRange(); text.selectNodeContents(page.getByText('How loud it is').element());
    const label = document.createRange(); label.selectNodeContents(page.getByText('Volume').element());
    const edge = (x: Range) => Math.round(dir === 'ltr' ? x.getBoundingClientRect().left : x.getBoundingClientRect().right);
    const at = start(root.querySelector(':scope > div')!);
    expect([edge(label), edge(text), start(root.querySelector('input[type=range]')!.parentElement!)], `${dir} ${size}`).toEqual([at, at, at]);
    await r.unmount();
  }
});

describe('Slider', () => {
  test('a step that is Infinity is none: it moves by 1, where the value read NaN', async () => {
    await render(<Slider aria-label="Volume" defaultValue={40} step={Infinity} />);
    expect((page.getByRole('slider', { name: 'Volume' }).element() as HTMLInputElement).value).toBe('40');
  });

  test('a swipe across the page that starts on it scrolls the page: the browser cancels the press, the thumb goes back and nothing commits', async () => {
    await setup();
    expect(getComputedStyle(el('one')).touchAction).toBe('pan-y');
    // The mouse's own pointer, as a made-up touch pointer can't be captured. Its id is the engine's (1 in Chromium, 0
    // in Firefox, which won't capture any other), so it's read from a real move first.
    let mouse = -1;
    el('one').addEventListener('pointermove', (e) => { mouse = e.pointerId; }, { once: true });
    await userEvent.hover(el('one'));
    await expect.poll(() => mouse).not.toBe(-1);
    const t = track('one'), y = t.top + t.height / 2, opts = { pointerId: mouse, pointerType: 'mouse', isPrimary: true, bubbles: true, cancelable: true, button: 0, clientY: y };
    el('one').dispatchEvent(new PointerEvent('pointerdown', { ...opts, clientX: t.left + t.width * 0.9 }));
    await expect.poll(() => el('one').querySelector<HTMLInputElement>('input[type=range]')!.value).toBe('90');
    el('one').dispatchEvent(new PointerEvent('pointercancel', { ...opts, clientX: t.left + t.width * 0.9 }));
    await expect.poll(() => el('one').querySelector<HTMLInputElement>('input[type=range]')!.value).toBe('50');
    expect(commits).toEqual([]);
  });
  test('vertical: a sideways swipe scrolls instead', async () => {
    await render(<Slider id="vert" aria-label="Level" orientation="vertical" defaultValue={10} />);
    expect(getComputedStyle(el('vert')).touchAction).toBe('pan-x');
  });
  test('origin: the fill runs from the origin to the thumb, either way; a range ignores it', async () => {
    await render(<div style={{ width: '420px' }}>
      <Slider id="org" aria-label="Balance" min={-10} max={10} origin={0} defaultValue={5} />
      <Slider id="orr" aria-label="Price" min={0} max={100} origin={50} defaultValue={[20, 80]} />
    </div>);
    const fill = (id: string) => { const t = track(id), f = rect(el(id).querySelector(':scope > div > div > div')!), rtl = getComputedStyle(el(id)).direction === 'rtl';
      const a = (rtl ? t.right - f.right : f.left - t.left) / t.width, b = (rtl ? t.right - f.left : f.right - t.left) / t.width; return [Math.round(a * 100), Math.round(b * 100)]; };
    expect(fill('org')).toEqual([49, 75]);   // its round end goes 3px past the origin, so a dot there sits in the fill
    thumb('org').focus();
    await userEvent.keyboard('{Home}');
    expect([now('org'), fill('org')[1]]).toEqual([-10, 51]);
    expect(Math.abs(center(thumb('org')).x - track('org').left)).toBeLessThan(1);
    expect(fill('orr')).toEqual([20, 80]);
  });

  test('orientation="vertical": an upright track with min at the bottom; a press near the top sets a high value, Up and Right raise it in either direction, and it says it is vertical', async () => {
    await render(<div style={{ display: 'flex', gap: '48px', padding: '24px' }}>
      <Slider id="ver" aria-label="Level" orientation="vertical" defaultValue={20} />
      <div dir="rtl"><Slider id="vrt" aria-label="Level, right to left" orientation="vertical" defaultValue={20} /></div>
    </div>);
    const t = track('ver');
    expect([Math.round(t.height), t.height > t.width * 10]).toEqual([192 - 20, true]);
    expect(thumb('ver').getAttribute('aria-orientation')).toBe('vertical');
    // The thumb sits a fifth of the way up, and the fill runs from the bottom up to it.
    const c = center(thumb('ver')), f = rect(el('ver').querySelector(':scope > div > div > div')!);
    expect(Math.round((t.bottom - c.y) / t.height * 100)).toBe(20);
    expect([Math.abs(Math.round(f.bottom - bar('ver').bottom)), Math.abs(Math.round(f.top - c.y))]).toEqual([0, 0]);
    // A press a quarter of the way down the track: 75.
    const r = rect(el('ver'));
    await userEvent.click(el('ver'), { position: { x: r.width / 2, y: t.top - r.top + t.height * 0.25 } });
    expect(now('ver')).toBe(75);
    for (const id of ['ver', 'vrt']) {
      thumb(id).focus();
      const before = now(id);
      await userEvent.keyboard('{ArrowUp}{ArrowRight}');
      expect(now(id)).toBe(before + 2);
      await userEvent.keyboard('{ArrowDown}{ArrowLeft}');
      expect(now(id)).toBe(before);
    }
  });

  test('size="lg" sits beside lg fields: a thick 24px track, a 28px thumb, and number fields as tall as an lg Input (GR393)', async () => {
    await render(<div style={{ width: '420px' }}>
      <Slider id="lg" aria-label="Large" size="lg" defaultValue={40} />
      <Slider id="lgi" aria-label="Large with fields" size="lg" defaultValue={40} inputs />
      <Input id="lgf" aria-label="Field" size="lg" />
    </div>);
    const lg = document.getElementById('lg')!;
    const h = (e: Element | null) => e!.getBoundingClientRect().height;
    // The thumb stands just proud of the track.
    const thumb = lg.querySelector('input[type=range]')!.parentElement!;
    expect([lg.dataset.size, h(thumb.parentElement), h(thumb)]).toEqual(['lg', 24, 28]);
    expect(h(document.querySelector('#lgi input:not([type=range])'))).toBe(h(document.querySelector('#lgf')));
  });

  test('with Alt, Ctrl or ⌘ the arrow keys are left to the browser (Alt+← goes back a page) (L8E28)', async () => {
    await render(<Slider id="mk" aria-label="Volume" defaultValue={50} />);
    const t = thumb('mk');
    t.focus();
    const before = t.value;
    expect([modified(t), modified(t, 'ArrowLeft'), document.activeElement === t, t.value === before]).toEqual([[false, false, false], [false, false, false], true, true]);
  });

  test('showValue without formatValue writes the number in the locale\'s digits and marks: "٤٠" in ar-EG, "1.500" in id-ID, "40" in en-US (GR24)', async () => {
    await render(<div style={{ width: '420px' }}>
      <SerupaProvider locale="ar-EG"><Slider id="v-ar" aria-label="Heat" showValue defaultValue={40} /></SerupaProvider>
      <SerupaProvider locale="id-ID"><Slider id="v-id" aria-label="Heat" showValue max={5000} defaultValue={1500} /></SerupaProvider>
      <SerupaProvider locale="en-US"><Slider id="v-en" aria-label="Heat" showValue defaultValue={40} /></SerupaProvider>
    </div>);
    const chip = (id: string) => el(id).querySelector('input[type=range] ~ [aria-hidden=true]')!.textContent;
    expect([chip('v-ar'), chip('v-id'), chip('v-en')]).toEqual(['٤٠', '1.500', '40']);
  });

  test('your onKeyDown runs first, with the root as currentTarget: preventDefault() on a key keeps the slider from changing; other keys still work', async () => {
    const changes: number[] = [], targets: (EventTarget | null)[] = [];
    await render(<Slider id="kd" aria-label="Volume" defaultValue={50} onValueChange={(v) => changes.push(v)}
      onKeyDown={(e) => { targets.push(e.currentTarget); if (e.key === 'ArrowRight') e.preventDefault(); }} />);
    thumb('kd').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect([now('kd'), changes]).toEqual([50, []]);
    await userEvent.keyboard('{ArrowLeft}');
    expect([now('kd'), changes.length > 0]).toEqual([49, true]);
    expect(targets.length === 2 && targets.every((t) => t === document.getElementById('kd'))).toBe(true);
  });

  test('a range: onFocus and onBlur fire once each, entering and leaving the slider, not when Tab moves between its thumbs', async () => {
    const seen: string[] = [];
    await render(<><button id="before">Before</button>
      <Slider id="fb" aria-label="Price" defaultValue={[20, 80]} onFocus={() => seen.push('focus')} onBlur={() => seen.push('blur')} />
      <button id="after">After</button></>);
    el('before').focus();
    await userEvent.tab(); await userEvent.tab(); await userEvent.tab();
    expect([document.activeElement!.id, seen]).toEqual(['after', ['focus', 'blur']]);
  });

  test('a range\'s thumb names come from the labels: Indonesian under an id-ID provider', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><Slider defaultValue={[20, 80]} /></SerupaProvider>);
    expect([...document.querySelectorAll('input[type=range]')].map((t) => t.getAttribute('aria-label'))).toEqual(['Minimum', 'Maksimum']);
  });

  test('one thumb: a native range input at 50 of 0..100, labelled by aria-labelledby, in the Tab order; ref and className reach the root; md is 20px tall', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await setup(ref);
    const root = el('one'), th = thumb('one');
    expect([root.querySelectorAll('input[type=range]').length, th.value, th.min, th.max]).toEqual([1, '50', '0', '100']);
    expect([th.getAttribute('aria-labelledby'), th.tabIndex, th.getAttribute('aria-orientation'), root.getAttribute('role')]).toEqual(['vlab', 0, 'horizontal', null]);
    expect([ref.current === root, root.dataset.component, rect(root).height]).toEqual([true, 'slider', 20]);
    expect(root.className).toMatch(/extra/);
  });

  test('the thumb is centered on 50% of the track, vertically on the track; the fill runs from the track\'s start to it', async () => {
    await setup();
    const t = track('one'), c = center(thumb('one')), f = rect(el('one').querySelector(':scope > div > div > div')!);
    expect(Math.abs(c.x - (t.left + t.width / 2))).toBeLessThanOrEqual(1);
    expect(Math.abs(c.y - (t.top + t.height / 2))).toBeLessThanOrEqual(1);
    expect([Math.round(f.left - bar('one').left), Math.round(Math.abs(f.right - c.x))]).toEqual([0, 0]);
  });

  test('controlled, a parent that clamps the value: the next key moves from the value it kept, not from the one it refused', async () => {
    function Capped() {
      const [v, setV] = React.useState(50);
      return <Slider id="cap" aria-label="Volume" value={v} onValueChange={(n) => setV(Math.min(50, n))} />;
    }
    await render(<Capped />);
    thumb('cap').focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(now('cap')).toBe(50);
    await userEvent.keyboard('{ArrowLeft}');
    expect(now('cap')).toBe(49);
  });

  test('keys: Right/Up +1, Left/Down −1, Shift+arrow ±10, PageDown −10, End/Home to the ends, clamped; onValueCommit once per press that changed the value (not at the ends)', async () => {
    await setup();
    thumb('one').focus();
    const seq: number[] = [];
    for (const k of ['{ArrowRight}', '{ArrowUp}', '{ArrowLeft}', '{ArrowDown}', '{ArrowDown}', '{Shift>}{ArrowUp}{/Shift}', '{PageDown}', '{PageDown}', '{End}', '{ArrowRight}', '{Home}', '{ArrowLeft}']) {
      await userEvent.keyboard(k); seq.push(now('one'));
    }
    expect(seq.join()).toBe('51,52,51,50,49,59,49,39,100,100,0,0');
    expect(commits.join()).toBe('51,52,51,50,49,59,49,39,100,0');
  });

  test('pointer: a press on the track jumps there (30) and dragging follows (60), with one commit at the end; the thumb takes focus', async () => {
    await setup();
    const trace = traced('one');
    await drag(el('one'), at('one', 0.3), at('one', 0.6));
    expect([calls[0], now('one'), commits.join(), document.activeElement === thumb('one')], trace()).toEqual([30, 60, '60', true]);
    expect(calls.length).toBeGreaterThanOrEqual(2);
  });

  test('L8E109: a press on the thumb let go where it was, or a drag back to the start, calls no onValueCommit', async () => {
    await setup();
    await press('one', 0.5);                                  // on the thumb at 50
    await drag(el('one'), at('one', 0.5), at('one', 0.5));    // a drag that ends where it began
    expect([now('one'), commits]).toEqual([50, []]);
    await press('one', 0.7);
    expect(commits).toEqual(['70']);
  });

  test('pointer: dragging past the end clamps (100), changing as it goes, with one commit at the end', async () => {
    await setup();
    const t = track('one'), r = rect(el('one'));
    // past the end, but inside the viewport: Firefox mangles mouse events outside it
    const beyond = { x: Math.min(t.right + 80, innerWidth - 10) - r.left, y: r.height / 2 };
    const trace = traced('one');
    await drag(el('one'), at('one', 0.3), beyond);
    expect([calls[0], now('one'), commits.join()], trace()).toEqual([30, 100, '100']);
    expect(calls.length).toBeGreaterThanOrEqual(3);
  });

  test('range: a group named "Price" with thumbs "Minimum" (20, 0..80) and "Maximum" (80, 20..100), valuetext "$20"/"$80", and two range inputs named for the form', async () => {
    await setup();
    const root = el('rng'), th = [...root.querySelectorAll<HTMLInputElement>('input[type=range]')];
    expect([root.getAttribute('role'), root.getAttribute('aria-label')]).toEqual(['group', 'Price']);
    expect(th.map((x) => x.getAttribute('aria-label'))).toEqual(['Minimum', 'Maximum']);
    expect(th.map((x) => x.value)).toEqual(['20', '80']);
    expect(th.map((x) => x.min + '..' + x.max)).toEqual(['0..80', '20..100']);
    expect(th.map((x) => x.getAttribute('aria-valuetext'))).toEqual(['$20', '$80']);
    expect([...root.querySelectorAll<HTMLInputElement>('input[type=range]')].map((i) => i.name + '=' + i.value)).toEqual(['price=20', 'price=80']);
  });

  test('range: a press moves the nearest thumb (90 → the high one, 10 → the low one); the low thumb\'s End goes up to the high thumb, and it can\'t pass it', async () => {
    await setup();
    await press('rng', 0.9);
    expect([now('rng', 0), now('rng', 1)]).toEqual([20, 90]);
    await press('rng', 0.1);
    expect([now('rng', 0), now('rng', 1)]).toEqual([10, 90]);
    thumb('rng', 0).focus();
    await userEvent.keyboard('{End}');
    expect([now('rng', 0), now('rng', 1)]).toEqual([90, 90]);
    await userEvent.keyboard('{ArrowRight}');
    expect([now('rng', 0), now('rng', 1)]).toEqual([90, 90]);
  });

  test('step 0.1: 0.5 → 0.8 with no floating-point noise; a press snaps to the nearest step (23.4% → 0.2)', async () => {
    await setup();
    thumb('stp').focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(now('stp')).toBe(0.8);
    await press('stp', 0.234);
    expect(now('stp')).toBe(0.2);
  });

  test('disabled: a disabled range input, out of the Tab order, the track, the selected part and the thumb in the same light gray, and presses do nothing', async () => {
    await setup();
    const th = thumb('dis');
    const off = color('var(--fill-secondary)'), look = css(th.parentElement);
    expect([th.disabled, css(el('dis')).opacity, css(el('dis').querySelector(':scope > div')).backgroundColor, css(el('dis').querySelector(':scope > div > div > div')).backgroundColor]).toEqual([true, '1', off, off]);
    // The thumb is those two layers over the surface behind, so it's solid; it has no edge or shadow.
    expect([look.backgroundImage, look.boxShadow, contrast(look.backgroundColor, css(document.body).backgroundColor)]).toEqual([`linear-gradient(${off}, ${off}), linear-gradient(${off}, ${off}), none`, 'none', 1]);
    await press('dis', 0.9);
    expect(now('dis')).toBe(30);
  });

  test('inside a disabled <fieldset>: disabled like a native input (Tab skips it, keys and presses do nothing, no form value); enabling the fieldset brings it back', async () => {
    const calls: unknown[] = [];
    function Form() {
      const [off, setOff] = React.useState(true);
      return <form id="fsf"><fieldset disabled={off}><legend>Volume</legend><Slider id="fs" aria-label="Volume" name="vol" defaultValue={30} onValueChange={(v) => calls.push(v)} /></fieldset>
        <button type="button" id="fs-toggle" onClick={() => setOff(!off)}>toggle</button></form>;
    }
    await render(<Form />);
    const th = thumb('fs');
    expect([th.disabled, el('fs').dataset.disabled, [...new FormData(el('fsf') as HTMLFormElement).keys()].join()]).toEqual([true, '', '']);
    th.focus();
    await userEvent.keyboard('{ArrowRight}');
    await press('fs', 0.9);
    expect([now('fs'), calls.length]).toEqual([30, 0]);
    await userEvent.click(el('fs-toggle'));
    await expect.poll(() => thumb('fs').disabled).toBe(false);
    thumb('fs').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect([now('fs'), calls, thumb('fs').disabled, new FormData(el('fsf') as HTMLFormElement).get('vol')]).toEqual([31, [31], false, '31']);
  });

  test('in a Field: the label names the thumb (or a range\'s group) and the hint describes it; its own aria-label still wins', async () => {
    await render(<>
      <Field label="Volume" hint="0 is muted"><Slider data-testid="sf1" /></Field>
      <Field label="Price" hint="In dollars"><Slider data-testid="sf2" defaultValue={[20, 80]} /></Field>
      <Field label="Volume"><Slider data-testid="sf3" aria-label="Music volume" /></Field>
    </>);
    const root = (t: string) => document.querySelector<HTMLElement>(`[data-testid=${t}]`)!;
    const text = (ids: string | null) => (ids || '').split(' ').map((i) => document.getElementById(i)?.textContent).join(' / ');
    const one = root('sf1').querySelector('input[type=range]')!, two = root('sf2');
    expect([text(one.getAttribute('aria-labelledby')), text(one.getAttribute('aria-describedby')), root('sf1').getAttribute('aria-describedby')])
      .toEqual(['Volume', '0 is muted', null]);
    expect([two.getAttribute('role'), text(two.getAttribute('aria-labelledby')), text(two.getAttribute('aria-describedby'))]).toEqual(['group', 'Price', 'In dollars']);
    const own = root('sf3').querySelector('input[type=range]')!;
    expect([own.getAttribute('aria-label'), own.getAttribute('aria-labelledby')]).toEqual(['Music volume', null]);
  });

  test('ref.current.focus() and autoFocus land on the first thumb, as a form library focusing the first invalid field expects; disabled, nothing is focused', async () => {
    const one = React.createRef<HTMLDivElement>(), two = React.createRef<HTMLDivElement>(), off = React.createRef<HTMLDivElement>();
    await render(<>
      <Slider id="sfa" aria-label="Volume" autoFocus />
      <Slider id="sfr" ref={one} aria-label="Volume" />
      <Slider id="sfg" ref={two} aria-label="Price" defaultValue={[20, 80]} />
      <Slider id="sfd" ref={off} aria-label="Volume" disabled />
    </>);
    await expect.poll(() => document.activeElement).toBe(thumb('sfa'));
    expect(el('sfa').hasAttribute('autofocus')).toBe(false);
    one.current!.focus();
    expect(document.activeElement).toBe(thumb('sfr'));
    two.current!.focus();
    expect(document.activeElement).toBe(thumb('sfg', 0));
    off.current!.focus();
    expect(document.activeElement).toBe(thumb('sfg', 0));
    expect(one.current).toBe(el('sfr'));
  });

  test('sm: 16px thumb on a 4px track; at 0 its edge is the track\'s start, and at 100 the track\'s end, in line with the slider\'s own edges', async () => {
    await setup();
    const t = track('sm'), c = center(thumb('sm'));
    expect([rect(el('sm')).height, t.height, c.w]).toEqual([16, 4, 16]);
    const box = rect(el('sm')), whole = bar('sm');
    expect([whole.left, whole.right, c.x - 8]).toEqual([box.left, box.right, box.left]);
    thumb('sm').focus();
    await userEvent.keyboard('{End}');
    expect(center(thumb('sm')).x + 8).toBe(box.right);
  });

  test('right-to-left: 25 sits a quarter in from the right, ArrowLeft raises it, and a press near the left edge is near max', async () => {
    await setup();
    const t = track('rtl'), c = center(thumb('rtl'));
    expect(Math.abs(c.x - (t.right - t.width * 0.25))).toBeLessThanOrEqual(1);
    thumb('rtl').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(now('rtl')).toBe(26);
    await press('rtl', 0.1);
    expect(now('rtl')).toBe(90);
  });

  test('the track is the fill layer, as Progress\'s and Meter\'s, with no edge', async () => {
    await setup();
    const t = css(el('one').querySelector(':scope > div'));
    expect([t.backgroundColor, t.boxShadow]).toEqual([color('var(--fill)'), 'none']);
  });

  test('marks on the light track: a white dot on the fill, a gray one past it, at each step and both ends, half the track high', async () => {
    await render(<Slider id="mk" aria-label="Marks" defaultValue={50} step={25} marks />);
    const dots = [...el('mk').querySelectorAll<HTMLElement>('[aria-hidden="true"][style] > span')], white = color('var(--white)'), gray = color('var(--border)');
    expect(dots.map((t) => css(t).backgroundColor)).toEqual([white, white, white, gray, gray]);
    expect(dots.map((t) => [rect(t).width, rect(t).height])).toEqual(dots.map(() => [3, 3]));
    // The first dot sits where the thumb's center does at min, not on the track's very end.
    expect(center(dots[0]!).x).toBeCloseTo(track('mk').left, 0);
  });

  test('contrast: the fill keeps 3:1 on the page in every theme', async () => {
    await setup();
    const low: string[] = []; let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const page = css(document.body).backgroundColor;
      const parts = { fill: seen(el('one').querySelector(':scope > div > div > div')!) };
      for (const [k, c] of Object.entries(parts)) { const r = contrast(c, page); n++; if (r < 3) low.push(`${th} ${k}: ${r.toFixed(2)}`); }
    }
    expect([planFill(low), n]).toEqual([[], 6]);
  });

  test('--slider-fill overrides one slider', async () => {
    await setup();
    expect(css(el('tok').querySelector(':scope > div > div > div')).backgroundColor).toBe('rgb(1, 2, 3)');
  });

  test('min with decimals the step doesn\'t have (min 0.5, max 5.5, step 1): the value stays on 0.5, 1.5, 2.5…', async () => {
    await render(<Slider id="half" aria-label="Half" min={0.5} max={5.5} step={1} defaultValue={2.5} />);
    const t = thumb('half'), now = () => t.value;
    expect(now()).toBe('2.5');
    t.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(now()).toBe('3.5');
    await userEvent.keyboard('{Home}');
    expect(now()).toBe('0.5');
    await userEvent.keyboard('{ArrowRight}');
    expect(now()).toBe('1.5');
    await userEvent.keyboard('{End}{ArrowLeft}');
    expect(now()).toBe('4.5');
  });

  test('a step in exponent form (1e-7) keeps its decimals', async () => {
    await render(<Slider id="tiny" aria-label="Tiny" min={0} max={1e-6} step={1e-7} defaultValue={3e-7} />);
    const t = thumb('tiny');
    t.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(Number(t.value)).toBe(4e-7);
  });

  test('each thumb is a native range input, so a screen reader\'s adjust gesture (VoiceOver\'s swipe, TalkBack\'s volume keys) moves it and commits; read-only, it stays', async () => {
    const changes: unknown[] = [], commits: unknown[] = [];
    await render(<div style={{ width: '420px' }}>
      <Slider id="at" aria-label="Volume" defaultValue={40} step={5} onValueChange={(v) => changes.push(v)} onValueCommit={(v) => commits.push(v)} />
      <Slider id="at-rng" aria-label="Price" defaultValue={[20, 60]} step={10} onValueChange={(v) => changes.push(v)} />
      <Slider id="at-ro" aria-label="Locked" readOnly defaultValue={30} onValueChange={(v) => changes.push(v)} />
    </div>);
    // What an assistive technology does: the browser steps the range's own value and fires input.
    const adjust = (t: HTMLInputElement, up = true) => { if (up) t.stepUp(); else t.stepDown(); t.dispatchEvent(new Event('input', { bubbles: true })); };
    expect([thumb('at').type, thumb('at').step, thumb('at-rng', 0).max, thumb('at-rng', 1).min]).toEqual(['range', '5', '60', '20']);
    adjust(thumb('at'));
    adjust(thumb('at-rng', 1), false);
    adjust(thumb('at-ro'));
    await expect.poll(() => [now('at'), now('at-rng', 1), now('at-ro')]).toEqual([45, 50, 30]);
    expect([changes, commits]).toEqual([[45, [20, 50]], [45]]);
  });

  test('readOnly: the thumb takes focus and says aria-readonly, but keys and presses leave the value, and a form still gets it', async () => {
    const changed: number[] = [];
    await render(<form id="ro-form" style={{ width: '420px' }}><Slider id="ro" aria-label="Locked" readOnly defaultValue={30} name="v" onValueChange={(v) => { changed.push(v); }} /></form>);
    const t = thumb('ro');
    expect([t.tabIndex, t.getAttribute('aria-readonly'), el('ro').hasAttribute('readonly')]).toEqual([0, 'true', false]);
    t.focus();
    await userEvent.keyboard('{ArrowRight}{End}{PageUp}');
    await press('ro', 0.9);
    expect([now('ro'), changed, document.activeElement === t]).toEqual([30, [], true]);
    expect(new FormData(el('ro-form') as HTMLFormElement).get('v')).toBe('30');
  });

  test('invalid: aria-invalid on each thumb, and a danger fill and thumb edge that keep 3:1 on the page in every theme', async () => {
    await render(<div style={{ width: '420px' }}><Slider id="bad" aria-label="Bad" invalid defaultValue={[20, 60]} /></div>);
    expect([...el('bad').querySelectorAll('input[type=range]')].map((t) => t.getAttribute('aria-invalid'))).toEqual(['true', 'true']);
    expect(el('bad').hasAttribute('aria-invalid')).toBe(false);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const page = css(document.body).backgroundColor, danger = css(el('bad').querySelector(':scope > div > div > div')).backgroundColor;
      expect(css(el('bad').querySelector('input[type=range]')!.parentElement).borderTopColor).toBe(danger);
      const r = contrast(danger, page); if (r < 3) low.push(`${th}: ${r.toFixed(2)}`);
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
  });

  test('in a Field with required and an error: the thumb is invalid, and neither invalid nor aria-required lands on the root <div>', async () => {
    const warned: unknown[] = [], warn = console.error;
    console.error = (...a: unknown[]) => { warned.push(a[0]); };
    try {
      await render(<div style={{ width: '420px' }}><Field label="Volume" required error="Too loud"><Slider id="fv" aria-label="Volume" defaultValue={90} /></Field></div>);
    } finally { console.error = warn; }
    expect([thumb('fv').getAttribute('aria-invalid'), el('fv').hasAttribute('invalid'), el('fv').hasAttribute('aria-required'), el('fv').hasAttribute('aria-invalid')]).toEqual(['true', false, false, false]);
    expect(warned.filter((w) => /invalid|required/i.test(String(w)))).toEqual([]);
  });
  test('marks: true draws a mark per step, a dot on each, both ends too, and over 100 steps one per largeStep', async () => {
    await render(<div style={{ width: '420px' }}>
      <Slider id="mk" aria-label="Rating" min={0} max={10} marks defaultValue={3} />
      <Slider id="mk2" aria-label="Fine" min={0} max={100} step={0.5} largeStep={10} marks />
    </div>);
    const count = (id: string, s: string) => el(id).querySelectorAll(s).length;
    expect([count('mk', MARK), count('mk', `${MARK} > span:empty`), count('mk', LABEL), count('mk2', MARK)]).toEqual([11, 11, 0, 21]);
    expect([...el('mk').querySelectorAll(MARK)].every((m) => m.getAttribute('aria-hidden') === 'true')).toBe(true);
    // No labels, so no room is added under the track.
    expect(rect(el('mk')).height).toBe(rect(thumb('mk')).height);
  });

  test('marks: true on a long range still spreads its ticks over the whole track, at most 1,001 of them', async () => {
    await render(<Slider id="mk" aria-label="Budget" min={0} max={100000} largeStep={10} marks />);
    const at = [...el('mk').querySelectorAll<HTMLElement>(MARK)].map((m) => parseFloat(m.style.insetInlineStart));
    expect([at.length <= 1001, Math.max(...at)]).toEqual([true, 100]);
  });

  test('marks with labels: the text sits under the track, centered on its value in either direction, and the slider makes room for it', async () => {
    const marks = [{ value: 0, label: '0°' }, { value: 50, label: 'Half' }, { value: 100, label: '100°' }, { value: 120, label: 'Off the track' }];
    await render(<div style={{ width: '420px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <Slider id="ml" aria-label="Heat" marks={marks} defaultValue={20} />
      <div dir="rtl"><Slider id="mlr" aria-label="Heat" marks={marks} defaultValue={20} /></div>
    </div>);
    for (const [id, dir] of [['ml', 1], ['mlr', -1]] as const) {
      const labels = [...el(id).querySelectorAll<HTMLElement>(LABEL)], t = track(id);
      expect(labels.map((l) => l.textContent)).toEqual(['0°', 'Half', '100°']);
      const mid = center(labels[1]!);
      const want = dir === 1 ? t.left + t.width / 2 : t.right - t.width / 2;
      const text = document.createRange(); text.selectNodeContents(labels[1]!);
      const tr = text.getBoundingClientRect();
      expect(Math.abs(tr.left + tr.width / 2 - want)).toBeLessThan(1.5);
      const start = document.createRange(); start.selectNodeContents(labels[0]!);
      const sr = start.getBoundingClientRect();
      expect(Math.abs(sr.left + sr.width / 2 - (dir === 1 ? t.left : t.right))).toBeLessThan(1.5);
      expect(tr.top).toBeGreaterThanOrEqual(rect(thumb(id)).bottom);
      expect(tr.bottom).toBeLessThanOrEqual(rect(el(id)).bottom + 0.5);
      expect(mid.y).toBeGreaterThan(t.bottom);
    }
    // The thumb still sits on the track's line, and a press on a label moves it there.
    expect(Math.abs(center(thumb('ml')).y - (track('ml').top + track('ml').height / 2))).toBeLessThan(1);
    const half = el('ml').querySelectorAll<HTMLElement>(LABEL)[1]!, hr = rect(half), r = rect(el('ml'));
    await userEvent.click(el('ml'), { position: { x: hr.left - r.left + hr.width / 2, y: hr.top - r.top + hr.height / 2 } });
    expect(now('ml')).toBe(50);
  });

  test('showValue: the formatted value shows over the thumb only while it is focused, and stays out of what is read out', async () => {
    await render(<div style={{ width: '420px', paddingTop: '40px' }}><Slider id="sv" aria-label="Price" showValue formatValue={(v) => '$' + v} defaultValue={40} /><button id="away">Away</button></div>);
    const chip = () => el('sv').querySelector<HTMLElement>('input[type=range] ~ [aria-hidden]')!;
    expect([chip().textContent, chip().getAttribute('aria-hidden'), thumb('sv').getAttribute('aria-valuetext'), css(chip()).opacity]).toEqual(['$40', 'true', '$40', '0']);
    thumb('sv').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(chip().textContent).toBe('$41');
    await expect.poll(() => css(chip()).opacity).toBe('1');
    expect(rect(chip().firstElementChild!).bottom).toBeLessThanOrEqual(rect(thumb('sv')).top);
    expect(Math.abs(center(chip().firstElementChild!).x - center(thumb('sv')).x)).toBeLessThan(1);
    el('away').focus();
    await expect.poll(() => css(chip()).opacity).toBe('0');
  });

  test('contrast: mark labels keep 4.5:1 on the page, and the value chip\'s text 4.5:1 on the chip, in every theme', async () => {
    await render(<div style={{ width: '420px' }}><Slider id="mc" aria-label="Heat" marks={[{ value: 50, label: 'Half' }]} showValue defaultValue={20} /></div>);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const page = css(document.body).backgroundColor, chip = css(el('mc').querySelector('input[type=range] ~ [aria-hidden] > span'));
      const a = contrast(css(el('mc').querySelector(LABEL)).color, page), b = contrast(chip.color, chip.backgroundColor);
      if (a < 4.5) low.push(`${th} label: ${a.toFixed(2)}`);
      if (b < 4.5) low.push(`${th} chip: ${b.toFixed(2)}`);
    }
    document.documentElement.removeAttribute('data-theme');
    expect(low).toEqual([]);
  });
});

describe('Slider at 320px (GM2)', () => {
  // The labels are measured once the page's fonts have loaded and the slider has refitted to them (a frame later, from
  // its ResizeObserver). Under some locales (ja) a font is still arriving just after render, and the swap moves a label
  // by a fraction of a pixel; the slider refits on its own, which the second test checks, but a measure taken before
  // that frame saw the old nudge.
  // A frame first, so the new text has asked for its web font (fonts.ready resolves at once while none is loading yet,
  // and the labels then widen after the measure); then until the sliders and their labels stop moving. Two frames weren't
  // always enough: the ResizeObserver's wrapping refit is a frame after the resize it sees, and a test's own frame()
  // queued first resolves before it, so the long labels were measured still overlapping about one run in three (25 Nov).
  const frame = () => new Promise((ok) => requestAnimationFrame(ok));
  const where = () => [...document.querySelectorAll<HTMLElement>('[data-component="slider"], [data-component="slider"] [aria-hidden] span')]
    .map((p) => { const r = p.getBoundingClientRect(); return `${r.left},${r.top},${r.width},${r.height}`; }).join(' ');
  const fontsIn = async () => {
    await frame(); await document.fonts.ready;
    for (let was = '', i = 0; i < 30; i++) { await frame(); await frame(); const now = where(); if (now === was) break; was = now; }
  };
  test('the value chip and the end labels stay inside the slider: nothing widens the page, in either direction, shown or hidden', async () => {
    const money = (v: number) => 'IDR ' + (v * 10000).toLocaleString('en-US') + ' per month';
    const marks = [{ value: 0, label: 'Nothing at all' }, { value: 50, label: 'Half' }, { value: 100, label: 'Everything there is' }];
    await render(<div id="gm2" style={{ width: '288px' }}>
      <Slider id="gm2-l" aria-label="Budget" defaultValue={100} showValue formatValue={money} marks={marks} />
      <div dir="rtl"><Slider id="gm2-r" aria-label="Budget" defaultValue={0} showValue formatValue={money} marks={marks} /></div>
    </div>);
    await fontsIn();
    for (const id of ['gm2-l', 'gm2-r']) {
      const box = el(id).getBoundingClientRect();
      const parts = [...el(id).querySelectorAll<HTMLElement>('input[type=range] ~ [aria-hidden] > span, [aria-hidden] > span > span')].map((p) => p.getBoundingClientRect());
      expect([parts.length, parts.every((r) => r.left >= box.left - 0.5 && r.right <= box.right + 0.5)]).toEqual([4, true]);
    }
    expect(el('gm2').scrollWidth).toBe(288);
    // The middle label stays centered on its point.
    const half = [...el('gm2-l').querySelectorAll<HTMLElement>('[aria-hidden] > span > span')][1]!.getBoundingClientRect(), t = el('gm2-l').querySelector(':scope > div')!.getBoundingClientRect();
    expect(Math.round(half.left + half.width / 2)).toBe(Math.round(t.left + t.width / 2));
  });
  test('a label that changes width after the first fit (a web font arriving) is fitted again, with the slider the same size', async () => {
    const marks = [{ value: 0, label: 'Nothing at all' }, { value: 100, label: 'Everything there is' }];
    await render(<div style={{ width: '200px' }}><Slider id="gm2-f" aria-label="Volume" defaultValue={50} marks={marks} /></div>);
    await fontsIn();
    const inside = () => {
      const box = el('gm2-f').getBoundingClientRect();
      return [...el('gm2-f').querySelectorAll<HTMLElement>('[aria-hidden] > span > span')].every((p) => { const r = p.getBoundingClientRect(); return r.left >= box.left - 0.5 && r.right <= box.right + 0.5; });
    };
    expect(inside()).toBe(true);
    const size = el('gm2-f').getBoundingClientRect().width;
    for (const p of el('gm2-f').querySelectorAll<HTMLElement>('[aria-hidden] > span > span')) p.style.letterSpacing = '2px';
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    expect([el('gm2-f').getBoundingClientRect().width, inside()]).toEqual([size, true]);
  });
  test('long mark labels that would run into each other wrap within their share of the track, and the slider grows to hold their lines', async () => {
    const marks = [{ value: 0, label: 'Completely silent' }, { value: 50, label: 'Halfway there' }, { value: 100, label: 'As loud as it goes' }];
    await render(<div style={{ width: '200px' }}>
      <Slider id="lm-l" aria-label="Volume" defaultValue={50} marks={marks} />
      <div dir="rtl"><Slider id="lm-r" aria-label="Volume" defaultValue={50} marks={marks} /></div>
      <p id="lm-after">After</p>
    </div>);
    await fontsIn();
    for (const id of ['lm-l', 'lm-r']) {
      const box = rect(el(id));
      const r = [...el(id).querySelectorAll<HTMLElement>('[aria-hidden] > span > span')].map(rect).sort((a, b) => a.left - b.left);
      const clear = r.slice(1).every((x, i) => x.left >= r[i]!.right + 4);
      expect([r.length, clear, r.every((x) => x.left >= box.left - 0.5 && x.right <= box.right + 0.5), r.every((x) => x.bottom <= box.bottom + 0.5)]).toEqual([3, true, true, true]);
    }
    // Lines break between words, never inside one: "Completely" stays whole, and "Halfway there" gives up room for it.
    for (const p of el('lm-l').querySelectorAll<HTMLElement>('[aria-hidden] > span > span')) {
      const t = p.firstChild!, text = t.textContent!, r = document.createRange();
      for (const m of text.matchAll(/\S+/g)) { r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); expect(r.getClientRects().length, m[0]).toBe(1); }
    }
    // The text after it starts below the wrapped labels, not over them.
    const low = Math.max(...[...el('lm-r').querySelectorAll<HTMLElement>('[aria-hidden] > span > span')].map((p) => rect(p).bottom));
    expect(rect(el('lm-after')).top).toBeGreaterThanOrEqual(low);
    // Labels with room stay on one line, as before.
    await render(<div style={{ width: '600px' }}><Slider id="lm-w" aria-label="Volume" defaultValue={50} marks={marks} /></div>);
    await fontsIn();
    const one = rect(el('lm-w').querySelector('[aria-hidden] > span > span')!).height;
    expect([...el('lm-w').querySelectorAll<HTMLElement>('[aria-hidden] > span > span')].every((p) => rect(p).height === one)).toBe(true);
    expect(rect(el('lm-w')).height).toBeLessThan(rect(el('lm-l')).height);
  });
  test('L8E84 in a Field, a level down (a row with a unit after it): the label, the hint or the error in its place, and disabled still reach it', async () => {
    await render(<>
      <Field label="Volume" hint="0 is muted" error="Too loud" disabled><div><Slider data-testid="sd1" defaultValue={90} /><span>dB</span></div></Field>
      <Field label="Price" hint="In dollars"><div><Slider data-testid="sd2" defaultValue={[20, 80]} /></div></Field>
    </>);
    const root = (t: string) => document.querySelector<HTMLElement>(`[data-testid=${t}]`)!;
    const text = (ids: string | null) => (ids || '').split(' ').map((i) => document.getElementById(i)?.textContent).join(' / ');
    const one = root('sd1').querySelector<HTMLInputElement>('input[type=range]')!, two = root('sd2');
    expect([text(one.getAttribute('aria-labelledby')), text(one.getAttribute('aria-describedby')), one.getAttribute('aria-invalid'), String(one.disabled)])
      .toEqual(['Volume', 'Too loud', 'true', 'true']);
    expect([two.getAttribute('role'), text(two.getAttribute('aria-labelledby')), text(two.getAttribute('aria-describedby'))]).toEqual(['group', 'Price', 'In dollars']);
  });
  test('L8E87 in a Field with an error: aria-errormessage is on each thumb (where aria-invalid is), not on the root <div>', async () => {
    await render(<>
      <Field label="Volume" error="Too loud"><Slider data-testid="se1" defaultValue={90} /></Field>
      <Field label="Price" error="Too wide"><Slider data-testid="se2" defaultValue={[10, 90]} /></Field>
    </>);
    const root = (t: string) => document.querySelector<HTMLElement>(`[data-testid=${t}]`)!;
    const said = (t: string) => [...root(t).querySelectorAll('input[type=range]')].map((th) => document.getElementById(th.getAttribute('aria-errormessage') || '')?.textContent ?? null);
    expect([said('se1'), said('se2'), root('se1').getAttribute('aria-errormessage'), root('se2').getAttribute('aria-errormessage')]).toEqual([['Too loud'], ['Too wide', 'Too wide'], null, null]);
  });
});

test('the value bubble writes its digits at one width, so it keeps its width as the number changes (GR162)', async () => {
  const widths: number[] = [];
  const screen = await render(<Slider aria-label="Volume" showValue value={11} />);
  // The first bubble starts the text font loading: measure once it has, or the first width is the fallback font's.
  await document.fonts.ready;
  for (const v of [11, 18, 41, 88]) {
    await screen.rerender(<Slider aria-label="Volume" showValue value={v} />);
    const bubble = document.querySelector('input[type=range] ~ [aria-hidden] > span') as HTMLElement;
    widths.push(Math.round(bubble.getBoundingClientRect().width * 10) / 10);
  }
  expect(new Set(widths).size).toBe(1);
});

test('a max off the step grid is never reached, as with a native range input: min 0, max 10, step 3 stops at 9 for a value of 10, End and a step up (GR271)', async () => {
  await render(<Slider id="og" aria-label="Off grid" min={0} max={10} step={3} defaultValue={10} />);
  expect(now('og')).toBe(9);
  thumb('og').focus();
  await userEvent.keyboard('{Home}{End}');
  expect(now('og')).toBe(9);
  await userEvent.keyboard('{ArrowRight}');
  expect(now('og')).toBe(9);
});

describe('Slider inputs', () => {
  // The number fields: the slider's inputs other than the thumbs' range inputs.
  const fields = () => [...document.querySelectorAll<HTMLInputElement>('[data-component="slider"] input:not([type="range"])')] as [HTMLInputElement, HTMLInputElement];
  // The fields write numbers in the locale's digits and the thumb names in its words: these read English ones.
  const En = ({ children }: { children: React.ReactNode }) => <SerupaProvider locale="en-US">{children}</SerupaProvider>;
  const thumbs = () => [...document.querySelectorAll<HTMLInputElement>('input[type=range]')] as [HTMLInputElement, HTMLInputElement];

  test('a range gets a field at each end, named as its thumb, in step with it both ways', async () => {
    const commit = vi.fn();
    function Price() {
      const [v, setV] = React.useState<[number, number]>([40, 120]);
      return <Slider aria-label="Price" value={v} onValueChange={setV} onValueCommit={commit} max={200} step={5} inputs />;
    }
    await render(<En><Price /></En>);
    const [lo, hi] = fields();
    expect([fields().map((f) => f.value), fields().map((f) => f.getAttribute('aria-label'))]).toEqual([['40', '120'], ['Minimum', 'Maximum']]);
    // The low field comes first in the box, before the thumbs, and the high one after them.
    const box = document.querySelector('[data-component="slider"]')!, [t0, t1] = thumbs();
    expect([box.firstElementChild!.contains(lo), !!(lo.compareDocumentPosition(t0) & Node.DOCUMENT_POSITION_FOLLOWING), !!(hi.compareDocumentPosition(t1) & Node.DOCUMENT_POSITION_PRECEDING)]).toEqual([true, true, true]);
    await userEvent.tripleClick(lo);
    await userEvent.keyboard('60');
    expect(thumbs()[0].value).toBe('60');
    expect(commit).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(commit).toHaveBeenLastCalledWith([60, 120]);
    thumbs()[1].focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(hi.value).toBe('125');
  });

  test('a number past the other thumb waits for leaving the field, then comes back inside', async () => {
    await render(<En><Slider aria-label="Price" defaultValue={[40, 120]} max={200} inputs /></En>);
    const [lo] = fields();
    await userEvent.tripleClick(lo);
    await userEvent.keyboard('150');
    expect(thumbs()[0].value).toBe('15');   // 1 and 15 are under 120 and taken; 150 waits
    await userEvent.tab();
    expect([lo.value, thumbs()[0].value]).toEqual(['120', '120']);
  });

  test('one thumb gets one field after the track, named by the slider; a press in it moves no thumb', async () => {
    await render(<En><Slider aria-label="Volume" defaultValue={35} inputs /></En>);
    const [f] = fields();
    expect([fields().length, f.getAttribute('aria-label'), f.value]).toEqual([1, 'Volume', '35']);
    await userEvent.click(f);
    expect([document.activeElement, thumbs()[0].value]).toEqual([f, '35']);
  });

  test('in a Field, the fields don\'t take the Field\'s id: no id twice, and a range\'s two fields aren\'t one; the label still names one thumb\'s field', async () => {
    await render(<En>
      <Field label="Volume" hint="0 is muted"><Slider defaultValue={35} inputs /></Field>
      <Field label="Price" hint="In dollars"><Slider defaultValue={[20, 80]} inputs /></Field>
    </En>);
    const ids = [...document.querySelectorAll('[id]')].map((n) => n.id);
    expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
    await expect.element(page.getByRole('spinbutton', { name: 'Volume' })).toHaveAccessibleDescription('0 is muted');
    expect(page.getByRole('spinbutton').elements().map((f) => f.getAttribute('aria-label'))).toEqual([null, 'Minimum', 'Maximum']);
  });

  test('disabled and read-only reach the fields', async () => {
    await render(<><Slider aria-label="A" disabled inputs /><Slider aria-label="B" readOnly inputs /></>);
    expect([fields()[0].disabled, fields()[1].readOnly]).toEqual([true, true]);
  });

  test('Enter while composing in the field does not commit the slider', async () => {
    const onCommit = vi.fn();
    await render(<En><Slider aria-label="Volume" defaultValue={35} inputs onValueCommit={onCommit} /></En>);
    const [f] = fields();
    await userEvent.tripleClick(f);
    await userEvent.keyboard('50');
    f.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', isComposing: true, bubbles: true }));
    expect(onCommit).not.toHaveBeenCalled();
    f.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
    expect(onCommit).toHaveBeenCalledTimes(1);
  });
});

describe('Slider: pointer handlers it is given (C29)', () => {
  test('onPointerUp runs, as onPointerDown and onPointerCancel do', async () => {
    const ups: number[] = [];
    await render(<Slider id="pu" aria-label="Volume" defaultValue={50} onPointerUp={() => ups.push(1)} />);
    await drag(el('pu'), at('pu', 0.3), at('pu', 0.6));
    expect(ups.length).toBe(1);
  });
});

// Gemini's bug hunt of 24 December: each test failed on main before its fix.
describe('Slider: Gemini, 24 December', () => {
  const el = (id: string) => document.getElementById(id) as HTMLElement;
  const thumb = (id: string, i = 0) => el(id).querySelectorAll<HTMLInputElement>('input[type=range]')[i]!;

  describe('Slider', () => {
    test('disabled and readOnly together does not set data-readonly or aria-readonly', async () => {
      await render(<Slider id="sl-dr" aria-label="Volume" disabled readOnly defaultValue={40} />);
      expect(el('sl-dr').hasAttribute('data-readonly') || thumb('sl-dr').hasAttribute('aria-readonly')).toBe(false);
    });
  });
});

describe('Slider: a mark label with one word wider than the slider (Gemini 1 Jan)', () => {
  const LONG = 'Donaudampfschifffahrtsgesellschaftskapitaensmuetzenfabrikationsabteilung';
  const frames = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  test.each([
    ['two marks', [{ value: 0, label: '0' }, { value: 100, label: LONG }]],
    ['one mark', [{ value: 50, label: LONG }]],
  ] as const)('%s: stays inside a 320px box', async (_, marks) => {
    const screen = await render(<SerupaProvider locale="en-US"><div data-box style={{ inlineSize: 320, position: 'relative', overflow: 'auto' }}><Field label="Scale"><Slider defaultValue={50} marks={[...marks]} /></Field></div></SerupaProvider>);
    await frames();
    const box = screen.container.querySelector<HTMLElement>('[data-box]')!;
    expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    expect(screen.container.querySelector('[data-wrap]')).not.toBeNull();
  });
});

describe('Slider: histogram and fields below', () => {
  const bars = () => [...el('h').querySelectorAll<HTMLElement>(':scope > div > div > div[aria-hidden=true] > span')];
  // In the chosen part, a bar has the color of the fill, which comes right after the bars.
  const fillColor = () => css(el('h').querySelector('div[aria-hidden=true] + div')).backgroundColor;
  const on = () => bars().map((b) => css(b).backgroundColor === fillColor());
  const box = (props: object) => <div style={{ inlineSize: 300 }}><Slider id="h" aria-label="Price" defaultValue={[25, 50]} histogram={[1, 4, 2, 0]} {...props} /></div>;

  test('one bar per count, as tall as its share of the tallest, standing on the track; those in the range take the fill\'s color as it moves', async () => {
    await render(box({}));
    const hs = bars().map((b) => rect(b).height);
    expect([hs[1], hs[0]! / hs[1]!, hs[2]! / hs[1]!, hs[3]]).toEqual([48, 0.25, 0.5, 0]);
    expect(rect(bars()[1]!).bottom).toBeCloseTo(bar('h').top, 0);
    expect(rect(bars()[1]!).top).toBeGreaterThanOrEqual(rect(el('h')).top - 0.5);   // inside the slider's own box
    expect(on()).toEqual([false, true, false, false]);
    thumb('h', 1).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(on).toEqual([false, true, true, false]);
  });

  test('a press on a bar moves the nearest thumb there', async () => {
    await render(box({}));
    await userEvent.click(el('h'), { position: { x: rect(el('h')).width * 0.8, y: 10 } });
    await expect.poll(() => now('h', 1)).toBeGreaterThan(75);
  });

  test.each([['no counts', { histogram: [] }], ['only zeros', { histogram: [0, 0] }], ['not numbers', { histogram: [NaN, -2, Infinity] }], ['vertical', { orientation: 'vertical' }]])('no bars, and no room for them: %s', async (_, props) => {
    await render(box(props));
    expect([bars().length, el('h').classList.contains('srp-slider--histogram')]).toEqual([0, false]);
  });

  test('inputs="below": the track has the whole width, the fields share the line under it after the thumbs, and a press between them moves nothing', async () => {
    const screen = await render(box({ inputs: 'below', marks: [{ value: 0, label: 'Low' }, { value: 100, label: 'High' }] }));
    const [a, b] = [...el('h').querySelectorAll('[data-component=number-input]')].map(rect);
    expect(bar('h').width).toBe(300);
    expect([a!.top === b!.top, a!.left - rect(el('h')).left, rect(el('h')).right - b!.right, a!.width]).toEqual([true, 0, 0, b!.width]);
    await expect.element(screen.getByText('Minimum', { exact: true })).toBeVisible();
    expect(a!.top).toBeGreaterThanOrEqual(Math.max(...['Low', 'High'].map((l) => rect(screen.getByText(l).element()).bottom)));
    expect([...el('h').querySelectorAll('input')].map((i) => i.type)).toEqual(['range', 'range', 'text', 'text']);
    await userEvent.click(el('h'), { position: { x: a!.right - rect(el('h')).left + 5, y: a!.top - rect(el('h')).top + 5 } });
    expect([now('h'), now('h', 1)]).toEqual([25, 50]);
  });

  test('formatOptions: the fields and the thumbs say money, and a press on a field\'s name focuses it', async () => {
    const screen = await render(box({ inputs: 'below', formatOptions: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } }));
    const fields = [...el('h').querySelectorAll<HTMLInputElement>('[data-component=number-input] input')];
    expect(fields.map((f) => f.value)).toEqual(['$25', '$50']);
    expect(thumb('h').getAttribute('aria-valuetext')).toBe('$25');
    await userEvent.click(screen.getByText('Maximum', { exact: true }));
    expect(document.activeElement).toBe(fields[1]);
    expect([now('h'), now('h', 1)]).toEqual([25, 50]);
  });

  test('inputs="below" with one thumb: its field fills the line', async () => {
    await render(box({ inputs: 'below', defaultValue: 30 }));
    expect([...el('h').querySelectorAll('[data-component=number-input]')].map((i) => rect(i).width)).toEqual([300]);
  });
});
