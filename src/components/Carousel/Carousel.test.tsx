import * as React from 'react';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { renderToString } from 'react-dom/server';
import { page, userEvent } from 'vitest/browser';
import { color, contrast, keepMotion, press, THEMES, seen, planFill, fillOf } from '../../../tools/test/vitest/helpers';
import { idLabels } from '../../internal/labels';
import { resetWarnings } from '../../internal/warn';
import { SerupaProvider } from '../../internal/provider';
import { Carousel } from './Carousel';
import { ContextualHelp } from '../ContextualHelp/ContextualHelp';

// About motion: transitions and animations stay on for this file (setup.ts turns them off elsewhere).
keepMotion();

const el = (id: string) => document.getElementById(id) as HTMLElement;
const q = (sel: string) => document.querySelector(sel) as HTMLElement;
// The section holds a frame (its first div: the scrolling viewport, which holds the track, marked aria-live, then
// the two arrows) and, when there are dots, a second div of dot buttons.
const VIEW = ':scope > div:first-child', SCROLLER = `${VIEW} > div`, TRACK = `${SCROLLER} > [aria-live]`, ARROWS = `${VIEW} > button`, DOTS = ':scope > div + div > button';
const part = (id: string, sel: string) => el(id).querySelector(sel) as HTMLElement;
const focused = () => document.activeElement!.getAttribute('aria-label');

/** Flips the page's @media rules that match `feature` on (and its opposite off) until the returned function is called. */
function emulate(on: RegExp, off: RegExp | null): () => void {
  const flipped: Array<[MediaList, string]> = [];
  const walk = (rules: CSSRuleList) => {
    for (const r of rules) {
      if (r instanceof CSSMediaRule && (on.test(r.media.mediaText) || (off && off.test(r.media.mediaText)))) {
        flipped.push([r.media, r.media.mediaText]);
        let t = r.media.mediaText.replace(new RegExp(`\\(\\s*${on.source}\\s*\\)`, 'g'), '(min-width: 0px)');
        if (off) t = t.replace(new RegExp(`\\(\\s*${off.source}\\s*\\)`, 'g'), '(max-width: -1px)');
        r.media.mediaText = t;
      }
      if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules);
    }
  };
  for (const s of document.styleSheets) { try { walk(s.cssRules); } catch { /* another origin */ } }
  return () => { for (const [m, t] of flipped) m.mediaText = t; };
}
const REDUCE = /prefers-reduced-motion\s*:\s*reduce/, NO_PREF = /prefers-reduced-motion\s*:\s*no-preference/;

// The script ran the page with reduced motion (slides change at once), so the slide positions can be read
// straight after a change; one test below turns it off. Errors logged by React count as failures.
let motion = () => {};
const errors: string[] = [];
beforeAll(() => {
  motion = emulate(REDUCE, NO_PREF);
  vi.spyOn(console, 'error').mockImplementation((...a) => { errors.push(a.map(String).join(' ')); });
});
afterAll(() => { motion(); vi.restoreAllMocks(); });

const slides = (n: number, p: string) => Array.from({ length: n }, (_, i) => <div key={i} style={{ height: 120, background: '#ddd' }}><a href={'#' + p + i}>Link {i + 1}</a></div>);
const svg = (c: string) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="${c}"/></svg>`);
const changes: number[] = [];
let setCtl: (i: number) => void = () => {};
function Ctl() {
  const [i, set] = React.useState(1);
  setCtl = set;
  return <Carousel id="ctl" aria-label="Controlled" index={i} onIndexChange={(n) => { changes.push(n); }}>{slides(3, 'c')}</Carousel>;
}
function App({ carRef }: { carRef?: React.Ref<HTMLElement> }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '400px' }}>
    <Carousel id="car" aria-label="Photos" ref={carRef} className="extra" data-x="y">{slides(4, 'a')}</Carousel>
    <Carousel id="loop" aria-label="Loop" loop defaultIndex={0} slideLabel={(i, n) => `Photo ${i + 1} / ${n}`} previousLabel="Back" nextLabel="Forward">{slides(3, 'l')}</Carousel>
    <Ctl />
    <Carousel id="one" aria-label="One">{slides(1, 'o')}</Carousel>
    <Carousel id="bare" aria-label="Bare" arrows={false} dots={false} defaultIndex={9}>{slides(3, 'b')}</Carousel>
    <div dir="rtl"><Carousel id="rtl" aria-label="RTL">{slides(3, 'r')}</Carousel></div>
    <Carousel id="pics" aria-label="Pictures">{['#c00', '#0c0', '#00c'].map((c) => <img key={c} alt={c} style={{ display: 'block', width: '100%', height: 120 }} src={svg(c)} />)}</Carousel>
    <div style={{ direction: 'rtl' }}><Carousel id="cssrtl" aria-label="CSS RTL" defaultIndex={1}>{slides(3, 'x')}</Carousel></div>
    <Carousel id="fixed" aria-label="Fixed" index={0} onIndexChange={() => {}}>{slides(3, 'f')}</Carousel>
    <Carousel id="tok" aria-label="Tokens" style={{ '--carousel-dot-active': 'rgb(1, 2, 3)', '--carousel-radius': '3px' } as React.CSSProperties}>{slides(2, 't')}</Carousel>
  </div>;
}

function state(id: string) {
  const c = el(id), v = c.querySelector(VIEW)!.getBoundingClientRect(), sl = slidesOf(c);
  return {
    index: +c.dataset.index!,
    shown: sl.findIndex((s) => Math.abs(s.getBoundingClientRect().left - v.left) < 1),
    active: sl.findIndex((s) => s.hasAttribute('data-active')),
    inert: sl.map((s) => (s.inert ? 1 : 0)).join(''),
    hidden: sl.map((s) => (s.getAttribute('aria-hidden') === 'true' ? 1 : 0)).join(''),
    dots: [...c.querySelectorAll<HTMLElement>(DOTS)].map((d) => (d.getAttribute('aria-current') === 'true' ? 'C' : '-') + d.tabIndex).join(' '),
    prev: c.querySelectorAll<HTMLButtonElement>(ARROWS)[0]?.disabled,
    next: c.querySelectorAll<HTMLButtonElement>(ARROWS)[1]?.disabled,
  };
}
const arrow = (id: string, which: 'prev' | 'next') => el(id).querySelectorAll<HTMLElement>(ARROWS)[which === 'prev' ? 0 : 1]!;
// The slides, found as people find them: the groups described as slides.
const slidesOf = (c: Element) => [...c.querySelectorAll<HTMLElement>('[role=group][aria-roledescription]')];
const dot = (id: string, n: number) => el(id).querySelectorAll<HTMLElement>(DOTS)[n]!;
/** A mouse swipe across the viewport, from its middle (40px down) by dx, or from the middle of `from`. */
async function swipe(id: string, dx: number, from?: HTMLElement) {
  const v = part(id, VIEW);
  v.scrollIntoView({ block: 'center' });
  const r = v.getBoundingClientRect(), s = from ? from.getBoundingClientRect() : null;
  const x = s ? s.left + s.width / 2 - r.left : r.width / 2, y = s ? s.top + s.height / 2 - r.top : 40;
  await userEvent.dragAndDrop(from || v, v, { sourcePosition: s ? { x: s.width / 2, y: s.height / 2 } : { x, y }, targetPosition: { x: x + dx, y }, force: true });
}

const modified = (t: Element, key = 'ArrowRight') => ['altKey', 'ctrlKey', 'metaKey'].map((m) => { const ev = new KeyboardEvent('keydown', { key, [m]: true, bubbles: true, cancelable: true }); t.dispatchEvent(ev); return ev.defaultPrevented; });

describe('Carousel', () => {
  test('the slides scroll natively and snap, one per gesture: where a scroll settles (a touch swipe, a trackpad, Shift and the wheel, find-in-page) becomes the index, and the dots follow', async () => {
    await render(<div style={{ width: '400px' }}><Carousel id="wh" aria-label="Wheel" onIndexChange={(n) => { changes.push(n); }}>{slides(4, 'w')}</Carousel></div>);
    const v = part('wh', SCROLLER), sl = slidesOf(el('wh')), at = () => el('wh').dataset.index;
    expect([getComputedStyle(v).overflowX, getComputedStyle(v).scrollSnapType, getComputedStyle(v).overscrollBehaviorX, getComputedStyle(sl[1]!).scrollSnapAlign, getComputedStyle(sl[1]!).scrollSnapStop])
      .toEqual(['auto', 'x mandatory', 'contain', 'start', 'always']);
    changes.length = 0;
    v.scrollTo({ left: sl[2]!.offsetLeft - sl[0]!.offsetLeft, behavior: 'instant' });
    await expect.poll(at).toBe('2');
    expect([changes, state('wh').dots, state('wh').inert]).toEqual([[2], '--1 --1 C0 --1', '1101']);
    v.scrollTo({ left: 0, behavior: 'instant' });
    await expect.poll(at).toBe('0');
    // A keyboard stop of its own, named by the slide in view: the arrow keys scroll it a slide at a time.
    expect([v.tabIndex, v.getAttribute('role'), v.getAttribute('aria-label')]).toEqual([0, 'group', '1 of 4']);
    v.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(at).toBe('1');
    expect(v.getAttribute('aria-label')).toBe('2 of 4');
    // A controlled parent that keeps its index: the scroll goes back to that slide.
    await render(<div style={{ width: '400px' }}><Carousel id="kept" aria-label="Kept" index={0} onIndexChange={() => {}}>{slides(3, 'k')}</Carousel></div>);
    const k = part('kept', SCROLLER);
    k.scrollTo({ left: slidesOf(el('kept'))[1]!.offsetLeft - slidesOf(el('kept'))[0]!.offsetLeft, behavior: 'instant' });
    await expect.poll(() => k.scrollLeft).toBeGreaterThan(100);
    await expect.poll(() => k.scrollLeft).toBe(0);
    expect(el('kept').dataset.index).toBe('0');
  });

  test('with Alt, Ctrl or ⌘ the arrow keys are left to the browser (Alt+← goes back a page) (L8E28)', async () => {
    await render(<Carousel id="mk" aria-label="Photos"><div>A</div><div>B</div><div>C</div></Carousel>);
    const t = document.querySelector('#mk button[aria-current="true"]') as HTMLElement;
    t.focus();
    const before = t.getAttribute('aria-current');
    expect([modified(t), modified(t, 'ArrowLeft'), document.activeElement === t, t.getAttribute('aria-current') === before]).toEqual([[false, false, false], [false, false, false], true, true]);
  });

  test('the slide and dot names and the role descriptions come from labels, so SerupaProvider translates them: "korsel", "2 dari 3" in Indonesian', async () => {
    await render(<SerupaProvider locale="id-ID" labels={idLabels}><Carousel id="cid" aria-label="Foto">{slides(3, 'i')}</Carousel></SerupaProvider>);
    const c = el('cid');
    expect([...c.querySelectorAll(DOTS)].map((x) => x.getAttribute('aria-label'))).toEqual(['1 dari 3', '2 dari 3', '3 dari 3']);
    const s = slidesOf(c)[0]!;
    expect([c.getAttribute('aria-roledescription'), s.getAttribute('aria-roledescription'), s.getAttribute('aria-label')]).toEqual(['korsel', 'slide', '1 dari 3']);
  });

  test('a <section> region (roledescription carousel, named by label); slides are groups named "1 of 4" in a polite live region, as wide as it; buttons and dots are named; ref, className and props reach it', async () => {
    const ref = React.createRef<HTMLElement>();
    await render(<App carRef={ref} />);
    const c = el('car'), s = slidesOf(c)[0]!;
    expect([c.tagName, c.getAttribute('aria-roledescription'), c.getAttribute('aria-label'), c.dataset.component, c.dataset.x]).toEqual(['SECTION', 'carousel', 'Photos', 'carousel', 'y']);
    expect([s.getAttribute('role'), s.getAttribute('aria-roledescription'), s.getAttribute('aria-label'), c.querySelector(TRACK)!.getAttribute('aria-live')]).toEqual(['group', 'slide', '1 of 4', 'polite']);
    expect([...c.querySelectorAll(ARROWS)].map((x) => x.getAttribute('aria-label'))).toEqual(['Previous slide', 'Next slide']);
    expect([...c.querySelectorAll(DOTS)].map((x) => x.getAttribute('aria-label'))).toEqual(['1 of 4', '2 of 4', '3 of 4', '4 of 4']);
    expect(ref.current).toBe(c);
    expect(c.className).toMatch(/extra/);
    expect(Math.round(s.getBoundingClientRect().width)).toBe(Math.round(c.getBoundingClientRect().width));
  });

  test('named by aria-label or aria-labelledby instead of label (FP1): the region keeps that name, with no missing-name warning', async () => {
    resetWarnings();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await render(<>
        <Carousel id="al" aria-label="Featured"><div>A</div><div>B</div></Carousel>
        <h2 id="hd">New arrivals</h2>
        <Carousel id="lb" aria-labelledby="hd"><div>A</div><div>B</div></Carousel>
      </>);
      await expect.element(page.getByRole('region', { name: 'Featured' })).toBeInTheDocument();
      await expect.element(page.getByRole('region', { name: 'New arrivals' })).toBeInTheDocument();
      expect([el('al').getAttribute('aria-label'), el('lb').hasAttribute('aria-label')]).toEqual(['Featured', false]);
      expect(warn.mock.calls.filter((c) => String(c[0]).includes('Carousel has no accessible name'))).toEqual([]);
    } finally { warn.mockRestore(); }
  });

  test('starts on the first slide: only it is shown and reachable (the rest inert and hidden), its dot is current and the only one in the Tab order; previous is hidden, not just greyed', async () => {
    await render(<App />);
    expect(state('car')).toEqual({ index: 0, shown: 0, active: 0, inert: '0111', hidden: '0111', dots: 'C0 --1 --1 --1', prev: true, next: false });
    expect(getComputedStyle(arrow('car', 'prev')).visibility).toBe('hidden');
    expect(arrow('car', 'next').className).toContain('srp-btn--outline');
  });

  test('next moves one slide at a time and hides at the last slide (no loop); previous goes back, and a dot goes to its slide', async () => {
    await render(<App />);
    await userEvent.click(arrow('car', 'next'));
    await userEvent.click(arrow('car', 'next'));
    expect(state('car')).toMatchObject({ index: 2, shown: 2, inert: '1101', dots: '--1 --1 C0 --1' });
    await userEvent.click(arrow('car', 'next'));
    expect(state('car')).toMatchObject({ index: 3, next: true, prev: false });
    await userEvent.click(arrow('car', 'prev'));
    await userEvent.click(dot('car', 0));
    expect(state('car')).toMatchObject({ index: 0, shown: 0 });
  });

  test('on the dots, ArrowRight moves to the next slide and its dot takes focus; End and Home go to the last and first; the arrows stop at the ends without loop; Tab leaves the dots in one step', async () => {
    await render(<App />);
    dot('car', 0).focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect([state('car').index, focused()]).toEqual([2, '3 of 4']);
    const seen: number[] = [];
    for (const k of ['{End}', '{ArrowRight}', '{Home}', '{ArrowLeft}']) { await userEvent.keyboard(k); seen.push(state('car').index); }
    expect(seen).toEqual([3, 3, 0, 0]);
    await userEvent.tab();
    expect(document.activeElement!.className).not.toMatch(/srp-carousel__dot/);
  });

  test('keyboard table: Space presses the next button and a dot, as Enter does', async () => {
    await render(<App />);
    arrow('car', 'next').focus();
    await userEvent.keyboard(' ');
    expect(state('car').index).toBe(1);
    dot('car', 3).focus();
    await userEvent.keyboard(' ');
    expect(state('car').index).toBe(3);
    dot('car', 0).focus();
    await userEvent.keyboard('{Enter}');
    expect(state('car').index).toBe(0);
  });

  test('loop: previous from the first goes to the last and next from the last to the first (buttons and keys); labels can be changed', async () => {
    await render(<App />);
    const c = el('loop');
    expect([arrow('loop', 'prev').getAttribute('aria-label'), arrow('loop', 'next').getAttribute('aria-label'), slidesOf(c)[0]!.getAttribute('aria-label')]).toEqual(['Back', 'Forward', 'Photo 1 / 3']);
    const seen: number[] = [];
    await userEvent.click(arrow('loop', 'prev')); seen.push(state('loop').index);
    await userEvent.click(arrow('loop', 'next')); seen.push(state('loop').index);
    dot('loop', 0).focus();
    await userEvent.keyboard('{ArrowLeft}'); seen.push(state('loop').index);
    expect(seen).toEqual([2, 0, 2]);
    expect(state('loop').prev).toBe(false);
  });

  test('controlled: index decides, a press only calls onIndexChange, and a new index moves it', async () => {
    await render(<App />);
    changes.length = 0;
    await userEvent.click(arrow('ctl', 'next'));
    expect([state('ctl').index, changes]).toEqual([1, [2]]);
    setCtl(0);
    await expect.poll(() => state('ctl').index).toBe(0);
    expect(state('ctl').shown).toBe(0);
  });

  test('one slide: no buttons and no dots; arrows={false} and dots={false} leave them out; an index past the end shows the last slide', async () => {
    await render(<App />);
    expect([el('one').querySelectorAll('button').length, slidesOf(el('one'))[0]!.inert]).toEqual([0, false]);
    expect([el('bare').querySelectorAll('button').length, el('bare').dataset.index]).toEqual([0, '2']);
  });

  test('a swipe of 40px or more moves one slide (left = next, right = previous)', async () => {
    await render(<App />);
    const seen: number[] = [];
    for (const dx of [-120, 120]) { await swipe('car', dx); seen.push(state('car').index); }
    expect(seen).toEqual([1, 0]);
  });

  test('RTL: slides run right to left, next sits on the left with a flipped chevron, and a swipe to the right goes forward; CSS direction alone (no dir attribute) shows the right slide', async () => {
    await render(<App />);
    await userEvent.click(arrow('rtl', 'next'));
    const c = el('rtl'), v = c.querySelector(VIEW)!.getBoundingClientRect(), sl = slidesOf(c).map((s) => s.getBoundingClientRect());
    expect(sl.findIndex((r) => Math.abs(r.left - v.left) < 1)).toBe(1);
    expect(sl[0]!.left).toBeGreaterThan(sl[1]!.left);
    expect(arrow('rtl', 'prev').getBoundingClientRect().left).toBeGreaterThan(arrow('rtl', 'next').getBoundingClientRect().left);
    expect(getComputedStyle(c.querySelector(`${ARROWS} [data-icon]`)!).display).toBe('none');
    await swipe('rtl', 120);
    expect(state('rtl').index).toBe(2);
    expect(state('cssrtl').shown).toBe(1);
  });

  /** A mouse drag across the viewport through `path`: [dx from the start, ms after the move before]. Each event carries
   *  the path's time as its timeStamp, which the drag speed is read from, so a busy runner's late timer can't slow it. */
  const trace = async (id: string, path: [number, number][], up = true) => {
    const v = part(id, SCROLLER);
    v.scrollIntoView({ block: 'center' });
    const r = v.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + 40;
    let t = performance.now();
    const ev = (name: string, cx: number) => {
      const e = new PointerEvent(name, { bubbles: true, cancelable: true, pointerId: 9, isPrimary: true, pointerType: 'mouse', button: 0, buttons: 1, clientX: cx, clientY: y });
      Object.defineProperty(e, 'timeStamp', { value: t });
      v.dispatchEvent(e);
    };
    ev('pointerdown', x);
    let at = 0;
    for (const [dx, ms] of path) { await new Promise((f) => setTimeout(f, ms)); t += ms; ev('pointermove', x + dx); at = dx; }
    if (up) ev('pointerup', x + at);
  };

  test('the dots follow a drag while it moves, as they follow the buttons, rather than waiting for it to come to rest; the index changes once it settles', async () => {
    const changes: number[] = [];
    await render(<div style={{ width: '400px' }}><Carousel id="live" aria-label="Live" onIndexChange={(n) => { changes.push(n); }}>{slides(3, 'l')}</Carousel></div>);
    await trace('live', [[-80, 30], [-160, 30], [-260, 30]], false);   // past halfway to the next slide, still held
    await expect.poll(() => dot('live', 1).getAttribute('aria-current')).toBe('true');
    expect([dot('live', 0).getAttribute('aria-current'), changes]).toEqual([null, []]);
    part('live', SCROLLER).dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 9, isPrimary: true, pointerType: 'mouse', button: 0 }));
    await expect.poll(() => changes).toEqual([1]);
    expect(dot('live', 1).getAttribute('aria-current')).toBe('true');
  });

  test('a flick changes the slide though it is shorter than 40px; the same distance slowly springs back (EN1)', async () => {
    await render(<App />);
    await trace('car', [[-9, 100], [-10, 100], [-24, 10], [-38, 10]]);
    await expect.poll(() => state('car').index).toBe(1);
    await trace('car', [[-10, 100], [-20, 100], [-30, 100]]);
    expect(state('car').index).toBe(1);
  });

  test('momentum (KW11): a mouse drag let go of while pulling back springs back; with perView a hard flick moves one slide, as a touch swipe does (one per gesture)', async () => {
    await render(<App />);
    await trace('car', [[-30, 50], [-60, 50], [-70, 100], [-50, 30]]);
    await new Promise((f) => setTimeout(f, 100));
    expect(state('car').index).toBe(0);
    await expect.poll(() => part('car', SCROLLER).scrollLeft).toBe(0);
    await render(<div style={{ width: '432px' }}><Carousel id="mv" aria-label="Products" perView={3}>{slides(9, 'm')}</Carousel></div>);
    await trace('mv', [[-10, 100], [-20, 100], [-160, 10]]);
    await expect.poll(() => state('mv').index).toBe(1);
  });

  test('past the first slide without loop a drag goes nowhere: the scroll stops at its start, and the index stays', async () => {
    await render(<App />);
    await trace('car', [[40, 50], [120, 50], [200, 50]]);
    await new Promise((f) => setTimeout(f, 100));
    expect([part('car', SCROLLER).scrollLeft, state('car').index]).toEqual([0, 0]);
  });


  test('reduced motion: slides change at once; without it they scroll smoothly', async () => {
    await render(<App />);
    expect(getComputedStyle(part('car', SCROLLER)).scrollBehavior).toBe('auto');
    motion();
    try { expect(getComputedStyle(part('car', SCROLLER)).scrollBehavior).toBe('smooth'); } finally { motion = emulate(REDUCE, NO_PREF); }
  });

  test('component tokens (--carousel-dot-active, --carousel-radius) override one carousel; dots are 8px, the current one 24px wide, each in a 24px target', async () => {
    await render(<App />);
    expect([getComputedStyle(part('tok', `${DOTS}[aria-current="true"]`), '::before').backgroundColor, getComputedStyle(part('tok', SCROLLER)).borderTopLeftRadius]).toEqual(['rgb(1, 2, 3)', '3px']);
    const d = part('car', `${DOTS}:not([aria-current])`), r = d.getBoundingClientRect(), a = getComputedStyle(d, '::before'), cur = getComputedStyle(part('car', `${DOTS}[aria-current="true"]`), '::before');
    // Each dot is drawn 24px wide and clipped 8px in from both sides to an 8px circle; the current one isn't clipped.
    const cr = q('#car button[aria-current="true"]').getBoundingClientRect();
    expect([Math.round(r.width), Math.round(r.height), Math.round(cr.width), a.width, a.height, a.clipPath, cur.width, cur.clipPath]).toEqual([24, 24, 24, '24px', '8px', 'inset(0px 8px round 9999px)', '24px', 'inset(0px round 9999px)']);
  });

  test('a dot under the pointer turns a step darker (fg-tertiary over a border dot) in every theme: text-muted was the dot\'s own gray', async () => {
    await render(<App />);
    const d = dot('car', 2);
    const rest = getComputedStyle(d, '::before').backgroundColor;
    await userEvent.hover(d);
    await expect.poll(() => getComputedStyle(d, '::before').backgroundColor).toBe(color('var(--fg-tertiary)'));
    const same: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      if (color('var(--fg-tertiary)') === color('var(--border)')) same.push(th);
    }
    document.documentElement.removeAttribute('data-theme');
    expect([rest === getComputedStyle(d, '::before').backgroundColor, same]).toEqual([false, []]);
  });

  test('a dot held down fills a step past hover (text), on touch too, so a press shows where hover can\'t', async () => {
    await render(<App />);
    const d = dot('car', 2);
    const held = await press(d, () => getComputedStyle(d, '::before').backgroundColor);
    expect(held).toBe(color('var(--fg)'));
  });

  test('the dot that becomes current widens by letting its clip go, on the compositor, and its neighbours stay where they are (FB1)', async () => {
    await render(<App />);
    const left = () => [...el('car').querySelectorAll<HTMLElement>('button[aria-label$=" of 4"]')].map((d) => Math.round(d.getBoundingClientRect().left));
    const before = left();
    motion();
    try {
      await userEvent.click(dot('car', 2));
      const moves = dot('car', 2).getAnimations({ subtree: true }).filter((x): x is CSSTransition => x instanceof CSSTransition && (x.effect as KeyframeEffect).pseudoElement === '::before');
      expect(moves.map((x) => x.transitionProperty)).toEqual(['clip-path']);
      await Promise.all(moves.map((x) => x.finished));
    } finally { motion = emulate(REDUCE, NO_PREF); }
    expect(left()).toEqual(before);
  });

  test('contrast: the current dot and the button icons keep 3:1, the other dots 1.3:1 (border, soft by design), in every theme', async () => {
    await render(<App />);
    const low: string[] = [];
    let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bc = getComputedStyle(arrow('car', 'next'));
      for (const [k, r] of [
        ['dot', contrast(getComputedStyle(part('car', `${DOTS}:not([aria-current])`), '::before').backgroundColor, 'var(--bg-raised)')],
        ['current dot', contrast(seen(part('car', `${DOTS}[aria-current="true"]`), '::before'), 'var(--bg-raised)')],
        ['button icon', contrast(bc.color, bc.backgroundColor)],
      ] as const) { n++; if (r < (k === 'dot' ? 1.3 : 3)) low.push(`${th} ${k}: ${r.toFixed(2)}`); }
    }
    expect([planFill(low), n]).toEqual([[], 18]);
  });

  test('a mouse swipe over a picture works (the picture\'s own drag is stopped); a swipe that starts on a link doesn\'t follow it', async () => {
    await render(<App />);
    await swipe('pics', -120);
    expect(state('pics').index).toBe(1);
    const h0 = location.hash;
    await swipe('car', -120, part('car', '[role=group][data-active] a'));
    expect(location.hash).toBe(h0);
  });

  test('a cancelled mouse drag goes back to its slide and doesn\'t change it; a touch is left to the browser\'s own scroll', async () => {
    await render(<App />);
    const i0 = state('car').index, v = part('car', SCROLLER);
    await trace('car', [[-20, 30], [-90, 30]], false);
    expect(v.scrollLeft).toBeGreaterThan(50);
    v.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 9 }));
    await expect.poll(() => v.scrollLeft).toBe(0);
    const o = { bubbles: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientY: v.getBoundingClientRect().top + 40 };
    v.dispatchEvent(new PointerEvent('pointerdown', { ...o, clientX: 300 }));
    v.dispatchEvent(new PointerEvent('pointermove', { ...o, clientX: 180 }));
    v.dispatchEvent(new PointerEvent('pointerup', { ...o, clientX: 180 }));
    expect([v.scrollLeft, state('car').index]).toEqual([0, i0]);
  });

  test('without loop, reaching the last slide moves focus to Previous (and the first, to Next), so focus isn\'t lost; when a controlled parent keeps the index, focus stays on the current dot', async () => {
    await render(<App />);
    arrow('car', 'next').focus();
    await userEvent.keyboard('{Enter}{Enter}{Enter}');
    expect([el('car').dataset.index, focused()]).toEqual(['3', 'Previous slide']);
    await userEvent.keyboard('{Enter}{Enter}{Enter}');
    expect([el('car').dataset.index, focused()]).toEqual(['0', 'Next slide']);
    dot('fixed', 0).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect([el('fixed').dataset.index, focused()]).toEqual(['0', '1 of 3']);
  });

  test('inside a shadow root, reaching the last slide moves focus to Previous too, not to the body (GR90)', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const inner = document.createElement('div');
    host.attachShadow({ mode: 'open' }).append(inner);
    try {
      await render(<Carousel aria-label="Shadow"><div>One</div><div>Two</div></Carousel>, { container: inner });
      const root = host.shadowRoot!;
      root.querySelector<HTMLElement>('[aria-label="Next slide"]')!.focus();
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => root.activeElement?.getAttribute('aria-label')).toBe('Previous slide');
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => root.activeElement?.getAttribute('aria-label')).toBe('Next slide');
    } finally { host.remove(); }
  });

  test('forced colors: dots in CanvasText, the current one in Highlight', async () => {
    await render(<App />);
    const restore = emulate(/forced-colors\s*:\s*active/, null);
    try {
      const fc = [getComputedStyle(part('car', `${DOTS}:not([aria-current])`), '::before').backgroundColor, getComputedStyle(part('car', `${DOTS}[aria-current="true"]`), '::before').backgroundColor];
      expect(fc[0]).not.toBe(fc[1]);
      expect(fc).not.toContain('rgba(0, 0, 0, 0)');
      expect(fc).toEqual([color('CanvasText'), color('Highlight')]);
    } finally { restore(); }
  });

  test('perView={3}: three slides share the width, 16px apart, all three reachable; next moves one slide and stops when the last is in view; the dots count pages, named "1–3 of 7"', async () => {
    await render(<div style={{ width: '432px' }}><Carousel id="pv" aria-label="Products" perView={3}>{slides(7, 'p')}</Carousel></div>);
    const sl = [...el('pv').querySelectorAll('[aria-roledescription="slide"]')].map((s) => s.getBoundingClientRect());
    expect([Math.round(sl[0]!.width), Math.round(sl[1]!.left - sl[0]!.right)]).toEqual([133, 16]);
    expect(state('pv')).toMatchObject({ index: 0, inert: '0001111', hidden: '0001111', dots: 'C0 --1 --1', prev: true, next: false });
    expect([0, 1, 2].map((n) => dot('pv', n).getAttribute('aria-label'))).toEqual(['1–3 of 7', '4–6 of 7', '5–7 of 7']);
    await userEvent.click(arrow('pv', 'next'));
    expect(state('pv')).toMatchObject({ index: 1, shown: 1, inert: '1000111', dots: 'C0 --1 --1' });
    await userEvent.click(dot('pv', 2));
    expect(state('pv')).toMatchObject({ index: 4, shown: 4, inert: '1111000', dots: '--1 --1 C0', next: true });
    dot('pv', 2).focus();
    await userEvent.keyboard('{Home}');
    expect(state('pv')).toMatchObject({ index: 0, dots: 'C0 --1 --1' });
    await userEvent.keyboard('{ArrowRight}');
    expect([state('pv').index, document.activeElement === dot('pv', 1)]).toEqual([3, true]);
  });

  test('peek: the next slide shows 32px past a 16px gap, out of the tab order; on the last slide the previous one shows at the start instead', async () => {
    await render(<div style={{ width: '400px' }}><Carousel id="pk" aria-label="Products" peek>{slides(3, 'k')}</Carousel></div>);
    const view = () => part('pk', VIEW).getBoundingClientRect(), sl = () => [...el('pk').querySelectorAll('[aria-roledescription="slide"]')].map((s) => s.getBoundingClientRect());
    const rtl = getComputedStyle(el('pk')).direction === 'rtl', near = (r: DOMRect) => Math.round(rtl ? view().right - r.right : r.left - view().left), far = (r: DOMRect) => Math.round(rtl ? view().right - r.left : r.right - view().left);
    expect([Math.round(sl()[0]!.width), near(sl()[0]!), near(sl()[1]!), Math.round(view().width) - near(sl()[1]!)]).toEqual([336, 0, 352, 48]);
    expect(state('pk')).toMatchObject({ index: 0, inert: '011' });
    await userEvent.click(arrow('pk', 'next'));
    await userEvent.click(arrow('pk', 'next'));
    await new Promise((r) => setTimeout(r, 400));
    expect(state('pk')).toMatchObject({ index: 2, inert: '110' });
    expect([far(sl()[2]!), far(sl()[1]!)]).toEqual([400, 48]);
  });

  test('perView as { base, md }: one slide on a phone, two from 768px up, following the width as it changes; as many slides as fit or fewer: no buttons, no dots', async () => {
    const w = window.innerWidth, h = window.innerHeight;
    try {
      await page.viewport(500, 700);
      await render(<><Carousel id="rv" aria-label="Reviews" perView={{ base: 1, md: 2 }}>{slides(4, 'v')}</Carousel><Carousel id="few" aria-label="Few" perView={3}>{slides(2, 'w')}</Carousel></>);
      expect(state('rv').dots.split(' ').length).toBe(4);
      await page.viewport(900, 700);
      await expect.poll(() => state('rv').dots.split(' ').length).toBe(2);
      expect(state('rv').inert).toBe('0011');
      expect([el('few').querySelectorAll('button').length, state('few').inert]).toEqual([0, '00']);
    } finally { await page.viewport(w, h); }
  });

  test('perView as { base, md }, before JavaScript: the server HTML already shows two slides from 768px up, and only the dots of its pages (PF4b)', async () => {
    const w = window.innerWidth, h = window.innerHeight;
    const host = document.createElement('div');
    const width = (e: Element) => e.getBoundingClientRect().width;
    const slide = () => host.querySelector('[role=group][aria-roledescription]')!, region = () => host.querySelector('section')!;
    const dots = () => [...host.querySelectorAll('button')].filter((b) => /of 5$/.test(b.getAttribute('aria-label') || '') && getComputedStyle(b).display !== 'none');
    try {
      await page.viewport(900, 700);
      host.innerHTML = renderToString(<Carousel id="ssr" aria-label="Reviews" perView={{ base: 1, md: 2 }}>{slides(5, 's')}</Carousel>);
      document.body.appendChild(host);
      expect(width(slide())).toBeCloseTo((width(region()) - 16) / 2, 0);
      expect(dots().length).toBe(3);
      await page.viewport(500, 700);
      expect(width(slide())).toBeCloseTo(width(region()), 0);
      expect(dots().length).toBe(5);
    } finally { host.remove(); await page.viewport(w, h); }
  });

  test('no errors on the page', () => {
    expect(errors).toEqual([]);
  });

  test('slides inside a Fragment are slides of their own', async () => {
    await render(<Carousel id="cfrag" aria-label="Photos"><div>A</div><><div>B</div><div>C</div></></Carousel>);
    expect(el('cfrag').querySelectorAll(DOTS).length).toBe(3);
  });
});

describe('Carousel token names', () => {
  test('the current dot is --carousel-dot-width-active wide (the state last); the old --carousel-dot-active-width is gone since 15.0.0', async () => {
    await render(<>
      <Carousel id="tk-new" aria-label="New" style={{ '--carousel-dot-width-active': '40px' } as React.CSSProperties}>{slides(2, 'n')}</Carousel>
      <Carousel id="tk-old" aria-label="Old" style={{ '--carousel-dot-active-width': '32px' } as React.CSSProperties}>{slides(2, 'o')}</Carousel>
    </>);
    const w = (id: string) => getComputedStyle(dot(id, 0), '::before').getPropertyValue('--srp-dot-w').trim();
    expect(w('tk-new')).toBe('40px');
    expect(w('tk-old')).not.toBe('32px');
  });
});

test('an arrow stays solid under the pointer and when held, so the slide never shows through it', async () => {
  await render(<div style={{ width: 400 }}><Carousel id="solid" aria-label="Photos">{slides(3, 'solid')}</Carousel></div>);
  const next = arrow('solid', 'next'), alpha = () => /^rgba?\([^,]+,[^,]+,[^,)]+(?:, ?([\d.]+))?\)$/.exec(fillOf(next))?.[1] ?? '1';
  await userEvent.hover(next);
  await expect.poll(() => getComputedStyle(next).backgroundImage).toContain('linear-gradient');
  expect(alpha()).toBe('1');
  expect(await press(next, alpha)).toBe('1');
});

describe('Carousel: slides that go and come back, and a help popover on a slide that moves on', () => {
  test('on the last slide, the last slide taken away and put back: it stays on the slide it moved back to', async () => {
    function Harness() {
      const [count, setCount] = React.useState(3);
      return (
        <SerupaProvider locale="en-US">
          <button type="button" onClick={() => setCount(2)}>Remove last</button>
          <button type="button" onClick={() => setCount(3)}>Add back</button>
          <Carousel aria-label="Gallery" defaultIndex={2}>
            {Array.from({ length: count }, (_, i) => <div key={i}>Slide {i + 1}</div>)}
          </Carousel>
        </SerupaProvider>
      );
    }
    await render(<Harness />);
    const at = () => document.querySelector('[data-component="carousel"]')?.getAttribute('data-index');
    expect(at()).toBe('2');
    await userEvent.click(page.getByRole('button', { name: 'Remove last' }));
    await expect.poll(at).toBe('1');
    await userEvent.click(page.getByRole('button', { name: 'Add back' }));
    await expect.element(page.getByText('Slide 3')).toBeInTheDocument();
    expect(at()).toBe('1');
  });

  test('a ContextualHelp open on a slide closes when the app moves the carousel on', async () => {
    let go!: (n: number) => void;
    function Harness() {
      const [index, setIndex] = React.useState(0);
      go = setIndex;
      return (
        <SerupaProvider locale="en-US">
          <Carousel aria-label="Examples" index={index} onIndexChange={setIndex}>
            <div><ContextualHelp title="API key" label="Help: API key">Keep this key secret on your server.</ContextualHelp></div>
            <div>Second slide</div>
          </Carousel>
        </SerupaProvider>
      );
    }
    await render(<Harness />);
    await userEvent.click(page.getByRole('button', { name: 'Help: API key' }));
    await expect.element(page.getByText('Keep this key secret on your server.')).toBeVisible();
    go(1);   // the app moves it on: no press outside the popover
    await expect.poll(() => document.querySelector('[data-component="carousel"]')?.getAttribute('data-index')).toBe('1');
    await expect.poll(() => page.getByText('Keep this key secret on your server.').query()).toBeNull();
  });
});
