import * as React from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, contrast, css, settle, settled, withMotion } from '../../../tools/test/vitest/helpers';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { Icon } from '../Icon/Icon';
import { IconButton } from '../IconButton/IconButton';
import { Kbd } from '../Kbd/Kbd';
import { hoverLeave } from '../../internal/timing';
import { Tooltip, coolTooltips } from './Tooltip';

// Every test starts cold: the warm-up (EC1) would otherwise carry over from the test before.
beforeEach(() => coolTooltips());

const el = (id: string) => document.getElementById(id) as HTMLElement;
// The tooltip an element points at, through aria-describedby or aria-labelledby.
const tipOf = (id: string) => {
  const a = el(id), ids = (a.getAttribute('aria-describedby') || a.getAttribute('aria-labelledby') || '').split(' ');
  return ids.map((i) => document.getElementById(i)).find((x) => x && x.getAttribute('role') === 'tooltip') as HTMLElement;
};
const isOpen = (id: string) => { const t = tipOf(id); return !t.hidden && getComputedStyle(t).display !== 'none'; };
const rect = (e: Element) => e.getBoundingClientRect();
// Distances in CSS px: the test page may be drawn scaled, which leaves layout px a fraction off.
const near = (a: number, b: number) => Math.abs(a - b) <= 1;
const away = () => userEvent.hover(document.body, { position: { x: 500, y: 20 } });

describe('Tooltip', () => {
  test('shown on a Button that is pressed and let go, it holds still: it rode the press\'s scale (one that opts in to a shrink), shrinking with the Button and growing back', async () => {
    await withMotion(async () => {
    // Where the layer sits, each frame for a while, while it shows.
    const spots = async (layer: () => HTMLElement | null, ms: number) => {
      const seen: [number, number][] = [];
      for (let t = performance.now(); performance.now() - t < ms;) { const l = layer(); if (l?.matches(':popover-open')) { const cs = getComputedStyle(l); seen.push([parseFloat(cs.left), parseFloat(cs.top)]); } await new Promise(requestAnimationFrame); }
      return seen;
    };
    // How far it strayed, in px, across and down. Under a quarter px is holding still: WebKit lays out in 64ths of a
    // px, and a layer that holds still reads 95.95px one frame and 95.97px the next, which rounding to a tenth split in
    // two (Cross-browser, 5 Dec). Riding the press's 0.97 moved it half a px or more.
    const strayed = (all: [number, number][]) => [0, 1].map((k) => Math.max(...all.map((p) => p[k]!)) - Math.min(...all.map((p) => p[k]!)) < 0.25);
      await render(<div style={{ padding: '80px' }}><Tooltip content="Save the draft" defaultOpen><Button id="tpress" style={{ '--button-press-scale': 'var(--scale-97)' } as React.CSSProperties}>Save</Button></Tooltip></div>);
      const b = document.getElementById('tpress')!, tip = () => document.querySelector<HTMLElement>('[role="tooltip"]');
      // The web font swapping in narrows the Button's label by a px: anchor() follows at once and the next placement a frame
      // later, so the layer would step half a px and back for a reason that isn't the press. Measure once the font is in.
      await document.fonts.ready;
      b.focus();
      await expect.poll(() => tip()?.matches(':popover-open')).toBe(true);
      const before = await spots(tip, 200);
      await userEvent.keyboard('[Space>]');
      const held = await spots(tip, 300);
      const pressed = getComputedStyle(b).scale;
      await userEvent.keyboard('[/Space]');
      const after = await spots(tip, 400);
      expect([pressed, before.length > 0, strayed(before), strayed([...before, ...held, ...after])]).toEqual(['0.97', true, [true, true], [true, true]]);
    });
  });

  test('defaultOpen: shown on arrival, uncontrolled; Escape hides it by itself and tells onOpenChange(false)', async () => {
    const asks: boolean[] = [];
    await render(<Tooltip content="Edit the file" defaultOpen onOpenChange={(v) => asks.push(v)}><button id="tdef">Edit</button></Tooltip>);
    await expect.poll(() => isOpen('tdef')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('tdef')).toBe(false);
    expect(asks.join()).toBe('false');
  });

  test('onOpenChange says why: hover in and out, focus and blur from the keyboard, escape', async () => {
    const why: string[] = [];
    await render(<div style={{ padding: '80px' }}><button id="tbefore">Before</button><Tooltip content="Why" openDelay={0} onOpenChange={(v, d) => why.push((v ? 'show ' : 'hide ') + d.reason)}><button id="twhy">Why</button></Tooltip></div>);
    await userEvent.hover(el('twhy'));
    await expect.poll(() => isOpen('twhy')).toBe(true);
    await away();
    await expect.poll(() => isOpen('twhy')).toBe(false);
    el('tbefore').focus();
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => isOpen('twhy')).toBe(true);
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    await expect.poll(() => isOpen('twhy')).toBe(false);
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => isOpen('twhy')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('twhy')).toBe(false);
    expect(why).toEqual(['show hover', 'hide hover', 'show focus', 'hide blur', 'show focus', 'hide escape']);
  });

  test('L8E106: onOpenChange is called only for a change: not for a press, a blur or a quick pass while hidden, nor while disabled', async () => {
    const asks: string[] = [];
    await render(<div style={{ padding: '80px' }}>
      <Tooltip content="Quiet" onOpenChange={(v, d) => asks.push((v ? 'show ' : 'hide ') + d.reason)}><button id="l8e106a">Quiet</button></Tooltip>
      <Tooltip content="Off" disabled openDelay={0} onOpenChange={(v, d) => asks.push('off ' + (v ? 'show ' : 'hide ') + d.reason)}><button id="l8e106b">Off</button></Tooltip>
    </div>);
    await userEvent.hover(el('l8e106a'));   // passes on before the delay: never shown
    await away();
    await settle(500);
    await userEvent.click(el('l8e106a'));   // a press, then focus that isn't from the keyboard
    el('l8e106b').focus();                  // a blur from the first; the second is disabled
    await userEvent.hover(el('l8e106b'));
    await settle(100);
    expect([isOpen('l8e106a'), asks]).toEqual([false, []]);
  });

  test('wiring: the tooltip (role tooltip) describes its element, keeping an existing aria-describedby; role="label" names it instead', async () => {
    await render(<>
      <Tooltip content="Edit the file"><IconButton id="a" icon="edit" label="Edit" hideTitle aria-describedby="other" /></Tooltip>
      <Tooltip content="Settings" role="label"><button id="b"><Icon name="settings" /></button></Tooltip>
    </>);
    const a = el('a'), b = el('b');
    expect(a.getAttribute('aria-describedby')!.split(' ')[0]).toBe('other');
    expect([tipOf('a').getAttribute('role'), tipOf('a').dataset.component]).toEqual(['tooltip', 'tooltip']);
    expect([!!document.getElementById(b.getAttribute('aria-labelledby')!), b.getAttribute('aria-describedby')]).toEqual([true, null]);
    expect(isOpen('a')).toBe(false);
  });

  test('hover: shows after the 400ms delay, above and centered, 6px away, in the top layer; leaving hides it after a short grace', async () => {
    await render(<div style={{ padding: '120px 200px' }}><Tooltip content="Edit the file"><button id="a">Edit</button></Tooltip></div>);
    // Timed from before the hover, so a slow machine only makes it later: never early (a fixed wait then a check
    // isn't, as a busy runner can stretch the wait past the delay).
    const t0 = performance.now();
    await userEvent.hover(el('a'));
    await expect.poll(() => isOpen('a')).toBe(true);
    expect(performance.now() - t0).toBeGreaterThanOrEqual(400);
    const t = tipOf('a'), a = el('a');
    expect([t.dataset.side, t.matches(':popover-open')]).toEqual(['top', true]);
    expect(near(rect(a).top - rect(t).bottom, 6)).toBe(true);
    expect(near(rect(t).left + rect(t).width / 2, rect(a).left + rect(a).width / 2)).toBe(true);
    // The grace is timed the same way, from before the pointer leaves: a busy runner can take longer than the grace
    // to move the pointer, so a check straight after the move could find it already closed.
    const t1 = performance.now();
    await away();
    await expect.poll(() => isOpen('a')).toBe(false);
    expect(performance.now() - t1).toBeGreaterThanOrEqual(hoverLeave);
  });

  test('the pointer can move onto the tooltip without it closing (hoverable); Escape hides it even while hovered (dismissible)', async () => {
    await render(<div style={{ padding: '120px 200px' }}><Tooltip content="Edit the file"><button id="a">Edit</button></Tooltip></div>);
    await userEvent.hover(el('a'));
    await expect.poll(() => isOpen('a')).toBe(true);
    await userEvent.hover(tipOf('a'));
    await settle(300);
    expect(isOpen('a')).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(isOpen('a')).toBe(false);
  });

  test('Escape while the pointer waits out the delay cancels the show; leaving and coming back shows it again (GR89)', async () => {
    const asks: string[] = [];
    await render(<div style={{ padding: '120px 200px' }}><Tooltip content="Edit the file" openDelay={500} onOpenChange={(v, d) => asks.push(v + ' ' + d.reason)}><button id="a">Edit</button></Tooltip></div>);
    await userEvent.hover(el('a'));
    await settle(150);
    await userEvent.keyboard('{Escape}');
    await settle(700);
    expect([isOpen('a'), asks]).toEqual([false, []]);
    await away();
    await settle(400);
    await userEvent.hover(el('a'));
    await expect.poll(() => isOpen('a')).toBe(true);
    expect(asks).toEqual(['true hover']);
  });

  test('keyboard focus shows it at once; moving on hides it; bottom puts it 6px below; right-start to the right, tops lined up; a press hides it', async () => {
    await render(<div style={{ padding: '120px 200px', display: 'flex', gap: '24px' }}>
      <Tooltip content="First"><button id="a">A</button></Tooltip>
      <Tooltip content="Below" placement="bottom"><button id="b">B</button></Tooltip>
      <Tooltip content="On the right" placement="right-start"><button id="c">Right</button></Tooltip>
    </div>);
    await userEvent.keyboard('{Tab}');
    expect([document.activeElement!.id, isOpen('a')]).toEqual(['a', true]);
    await userEvent.keyboard('{Tab}');
    const b = tipOf('b');
    expect([isOpen('a'), isOpen('b'), b.dataset.side, near(rect(b).top - rect(el('b')).bottom, 6)]).toEqual([false, true, 'bottom', true]);
    await userEvent.keyboard('{Tab}');
    const c = tipOf('c');
    expect([isOpen('c'), c.dataset.side, near(rect(c).left - rect(el('c')).right, 6), near(rect(c).top, rect(el('c')).top)]).toEqual([true, 'right', true, true]);
    await userEvent.click(el('c'));
    expect(isOpen('c')).toBe(false);
  });

  test('a tap doesn\'t open it later (touch pointerenter, then the compatibility mouseenter), and a press outside hides an open one', async () => {
    await render(<><Tooltip content="Save" openDelay={50}><button id="t">Save</button></Tooltip><p id="out">Page</p></>);
    const b = el('t'), fire = (type: string, init: PointerEventInit = { pointerType: 'touch' }) => b.dispatchEvent(new PointerEvent(type, { bubbles: type !== 'pointerenter', ...init }));
    fire('pointerenter'); fire('pointerdown'); fire('pointerup');
    b.dispatchEvent(new MouseEvent('mouseenter')); b.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    await settle(150);
    expect(isOpen('t')).toBe(false);
    await userEvent.hover(b);
    await expect.poll(() => isOpen('t')).toBe(true);
    el('out').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }));
    await expect.poll(() => isOpen('t')).toBe(false);
  });

  test('interest invokers (174): the element points at its tooltip with interestfor; an interest the pointer or focus didn\'t bring (a long press on a touch screen) shows it at once, the browser\'s own showing cancelled; a press outside hides it', async () => {
    const asks: string[] = [];
    await render(<><Tooltip content="Save" onOpenChange={(v, d) => asks.push(v + ' ' + d.reason)}><button id="t">Save</button></Tooltip><p id="out">Page</p></>);
    const b = el('t'), tip = tipOf('t');
    expect(b.getAttribute('interestfor')).toBe(tip.id);
    if ('interestForElement' in HTMLButtonElement.prototype) expect((b as HTMLButtonElement & { interestForElement: Element | null }).interestForElement).toBe(tip);
    const ev = new Event('interest', { cancelable: true });
    tip.dispatchEvent(ev);
    await expect.poll(() => isOpen('t')).toBe(true);
    expect([ev.defaultPrevented, asks, tip.matches(':popover-open')]).toEqual([true, ['true hover'], true]);
    const lose = new Event('loseinterest', { cancelable: true });
    tip.dispatchEvent(lose);
    expect([lose.defaultPrevented, isOpen('t')]).toEqual([true, true]);
    // A tap outside: on touch the layer waits for the tap's click, so a scroll that starts outside doesn't close it.
    el('out').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
    el('out').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' }));
    el('out').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await expect.poll(() => isOpen('t')).toBe(false);
  });

  test('an interest while the pointer is over the element is the hover\'s: Escape during the delay still cancels the show (174, GR89)', async () => {
    await render(<div style={{ padding: '120px 200px' }}><Tooltip content="Edit the file" openDelay={500}><button id="a">Edit</button></Tooltip></div>);
    await userEvent.hover(el('a'));
    await settle(150);
    await userEvent.keyboard('{Escape}');
    tipOf('a').dispatchEvent(new Event('interest', { cancelable: true }));
    await settle(700);
    expect(isOpen('a')).toBe(false);
  });

  test('controlled: hovering only asks (onOpenChange(true)); open decides. disabled: never shows', async () => {
    const opens: boolean[] = [];
    let setOpen: (v: boolean) => void = () => {};
    function Controlled() {
      const [open, set] = React.useState(false); setOpen = set;
      return <Tooltip content="Controlled" open={open} onOpenChange={(v) => { opens.push(v); }}><button id="d">Controlled</button></Tooltip>;
    }
    await render(<><Controlled /><Tooltip content="Never" disabled openDelay={0}><button id="e">Disabled</button></Tooltip></>);
    await userEvent.hover(el('d'));
    await settle(500);
    expect([isOpen('d'), opens.join()]).toEqual([false, 'true']);
    React.act(() => setOpen(true));
    expect(isOpen('d')).toBe(true);
    await userEvent.hover(el('e'));
    await settle(100);
    expect(isOpen('e')).toBe(false);
  });

  test('disabled while open, the pointer leaving, then enabled again: it stays closed rather than popping back open', async () => {
    const ui = (off: boolean) => <Tooltip content="Hint" openDelay={0} disabled={off}><button id="dz">Hint</button></Tooltip>;
    const screen = await render(ui(false));
    await userEvent.hover(el('dz'));
    await expect.poll(() => isOpen('dz')).toBe(true);
    await screen.rerender(ui(true));
    await away();
    await settle(hoverLeave + 100);
    await screen.rerender(ui(false));
    await settle(100);
    expect(isOpen('dz')).toBe(false);
  });

  test('no room above: it flips below and stays on screen; an overflow: hidden parent can\'t clip it', async () => {
    await render(<>
      <div style={{ position: 'fixed', top: '0px', left: '300px' }}><Tooltip content="Flipped" openDelay={0}><button id="g">Top edge</button></Tooltip></div>
      <div style={{ overflow: 'hidden', width: '60px', height: '30px', position: 'relative', margin: '120px 200px' }}><Tooltip content="Not clipped by overflow hidden" openDelay={0}><button id="h">Clip</button></Tooltip></div>
    </>);
    await userEvent.hover(el('g'));
    await expect.poll(() => { const g = rect(tipOf('g')); return [tipOf('g').dataset.side, isOpen('g') && g.top >= 0 && g.left >= 0 && g.right <= innerWidth && g.bottom <= innerHeight]; }).toEqual(['bottom', true]);
    await userEvent.hover(el('h'));
    await expect.poll(() => { const t = tipOf('h'), r = rect(t); return isOpen('h') && t.contains(document.elementFromPoint(r.left + 4, r.top + r.height / 2)); }).toBe(true);
  });

  test('new text while open places it again, still centered', async () => {
    const tip = (content: string) => <div style={{ padding: '120px 200px' }}><Tooltip content={content} open><button id="n">Name</button></Tooltip></div>;
    const { rerender } = await render(tip('Short'));
    await rerender(tip('A much longer line of text than before'));
    await expect.poll(() => { const t = rect(tipOf('n')), a = rect(el('n')); return t.width > 100 && near(t.left + t.width / 2, a.left + a.width / 2); }).toBe(true);
  });

  test('look: text-xs, 6px corners, 4px 8px padding, 240px at most; --tooltip-bg overrides one', async () => {
    await render(<Tooltip content="Tokens" openDelay={0} style={{ '--tooltip-bg': 'rgb(1, 2, 3)' } as React.CSSProperties}><button id="f">Tokens</button></Tooltip>);
    await userEvent.hover(el('f'));
    await expect.poll(() => isOpen('f')).toBe(true);
    const s = getComputedStyle(tipOf('f'));
    expect([s.backgroundColor, s.fontSize, s.borderTopLeftRadius, s.padding, s.maxWidth]).toEqual(['rgb(1, 2, 3)', '12px', '6px', '4px 8px', '240px']);
  });

  test('long text wraps inside the tooltip, even when the trigger sits in a row that never wraps (a cut sidebar label)', async () => {
    const long = 'Home and recent activity across every project in the workspace';
    await render(<div style={{ whiteSpace: 'nowrap', width: 160 }}><Tooltip content={long} openDelay={0}><button id="nw">Home</button></Tooltip></div>);
    await userEvent.hover(el('nw'));
    await expect.poll(() => isOpen('nw')).toBe(true);
    const t = tipOf('nw');
    // All of it inside the 240px box, on more than one line, rather than running out past its edge.
    expect([t.scrollWidth <= t.clientWidth, t.getBoundingClientRect().width <= 240, t.getBoundingClientRect().height > 30]).toEqual([true, true, true]);
  });

  test('in a Dialog: Escape hides the tooltip and leaves the Dialog open; the next Escape closes the Dialog', async () => {
    function InDialog() {
      const [open, setOpen] = React.useState(false);
      return <><button id="dopen" onClick={() => setOpen(true)}>Open dialog</button>
        <Dialog id="tdlg" open={open} onOpenChange={setOpen} title="In a dialog"><Tooltip content="Inside" openDelay={0}><button id="i">Inside</button></Tooltip></Dialog></>;
    }
    await render(<InDialog />);
    await userEvent.click(el('dopen'));
    await expect.poll(() => (el('tdlg') as HTMLDialogElement).open).toBe(true);
    await userEvent.hover(el('i'));
    await expect.poll(() => isOpen('i')).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('i')).toBe(false);
    expect((el('tdlg') as HTMLDialogElement).open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => (el('tdlg') as HTMLDialogElement).open).toBe(false);
  });

  test('contrast: the text keeps 4.5:1 on the tooltip in every theme', async () => {
    await render(<Tooltip content="Settings" open><button id="b">B</button></Tooltip>);
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const s = getComputedStyle(tipOf('b')), r = contrast(s.color, s.backgroundColor);
      if (r < 4.5) low.push(`${th} ${r.toFixed(2)}`);
    }
    expect(low).toEqual([]);
  });

  test('a shortcut in the tooltip (Kbd) keeps its "+" at 4.5:1 on the tooltip in every theme', async () => {
    await render(<Tooltip content={<>Save <Kbd keys={['mod', 'S']} /></>} open><button id="b">B</button></Tooltip>);
    const plus = [...tipOf('b').querySelectorAll('*')].find((e) => e.textContent === '+')!;
    const low: string[] = [];
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const r = contrast(getComputedStyle(plus).color, getComputedStyle(tipOf('b')).backgroundColor);
      if (r < 4.5) low.push(`${th} ${r.toFixed(2)}`);
    }
    document.documentElement.setAttribute('data-theme', 'blue-light');
    expect(low).toEqual([]);
  });
});

describe('Tooltip warm-up (EC1)', () => {
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  function Bar() {
    return <div style={{ display: 'flex', gap: '8px', padding: '80px' }}>
      <Tooltip content="Bold"><button id="wa">B</button></Tooltip>
      <Tooltip content="Italic"><button id="wb">I</button></Tooltip>
      <Tooltip content="Underline"><button id="wc">U</button></Tooltip>
    </div>;
  }

  test('once one has shown, the next opens at once without a fade and the first closes; after 300ms off them all, the delay is back', async () => {
    await render(<Bar />);
    await away(); await wait(400);
    let t0 = performance.now();
    await userEvent.hover(el('wa'));
    await expect.poll(() => isOpen('wa')).toBe(true);
    expect(performance.now() - t0).toBeGreaterThanOrEqual(400);   // a cold start waits for the delay
    expect(tipOf('wa').hasAttribute('data-warm')).toBe(false);
    await userEvent.hover(el('wb'));
    // at once, with no delay to wait out; WebKit can close the first one a frame after the pointer leaves it
    await expect.poll(() => [isOpen('wb'), isOpen('wa'), tipOf('wb').hasAttribute('data-warm'), tipOf('wb').getAnimations().length], { timeout: 100 }).toEqual([true, false, true, 0]);
    // Off every tooltip for less than 300ms: still warm.
    await away(); await wait(150);
    await userEvent.hover(el('wc'));
    expect(isOpen('wc')).toBe(true);
    // Off them all for longer: cold again.
    await away(); await wait(500);
    t0 = performance.now();
    await userEvent.hover(el('wa'));
    await expect.poll(() => isOpen('wa')).toBe(true);
    expect(performance.now() - t0).toBeGreaterThanOrEqual(400);
    await away();
  });
  test('entry: fades in and slides 4px away from its trigger with a transition, not keyframes (EO1)', async () => {
    await withMotion(async () => {
      await render(<div style={{ padding: '80px' }}><Tooltip content="Bold" placement="bottom"><button id="sl">B</button></Tooltip></div>);
      await userEvent.hover(el('sl'));
      await expect.poll(() => isOpen('sl')).toBe(true);
      const t = tipOf('sl');
      const moves = t.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.transitionProperty).sort();
      expect([moves, t.getAnimations().some((a) => a instanceof CSSAnimation), t.dataset.side]).toEqual([['opacity', 'translate'], false, 'bottom']);
      await settled(t);
      expect([css(t).opacity, css(t).translate]).toEqual(['1', 'none']);
    });
  });

  test('exit: fades and slides back out faster than it came, kept shown until it has gone; handed over to the next one, it goes at once (DZ1)', async () => {
    await withMotion(async () => {
      const ms = (a: Animation) => Number(a.effect!.getComputedTiming().duration);
      const runs = (t: Element) => t.getAnimations().filter((a) => a instanceof CSSTransition && /^(opacity|translate)$/.test(a.transitionProperty)).map((a) => [(a as CSSTransition).transitionProperty, ms(a)]).sort();
      await render(<div style={{ padding: '80px', display: 'flex', gap: '40px' }}>
        <Tooltip content="Bold" placement="bottom"><button id="xa">B</button></Tooltip><Tooltip content="Italic" placement="bottom"><button id="xb">I</button></Tooltip>
      </div>);
      const a = tipOf('xa'), b = tipOf('xb');
      // Read as the transitions start, not after the command returns: a 100ms fade can be over by then on a busy runner.
      const asItStarts = () => new Promise<[string, Array<Array<string | number>>]>((resolve) => a.addEventListener('transitionrun', () => resolve([css(a).display, runs(a)]), { once: true }));
      let started = asItStarts();
      await userEvent.hover(el('xa'));
      await expect.poll(() => a.hidden).toBe(false);
      expect((await started)[1]).toEqual([['opacity', 150], ['translate', 150]]);
      await Promise.all(a.getAnimations().map((x) => x.finished));
      started = asItStarts();
      await userEvent.keyboard('{Escape}');
      expect(a.hidden).toBe(true);
      // Kept in the top layer while it fades only where overlay can be held (Chromium); elsewhere it hides at once.
      if (!CSS.supports('overlay', 'auto')) { expect(css(a).display).toBe('none'); return; }
      expect(await started).toEqual(['block', [['opacity', 100], ['translate', 100]]]);
      await settled(a);
      expect(css(a).display).toBe('none');

      await away();
      await userEvent.hover(el('xa'));
      await expect.poll(() => a.hidden).toBe(false);
      await Promise.all(a.getAnimations().map((x) => x.finished));
      await userEvent.hover(el('xb'));
      await expect.poll(() => b.hidden).toBe(false);
      // On a slow runner the first can hide a task after the second shows; once hidden it must be gone at once, not fading.
      await expect.poll(() => a.hidden).toBe(true);
      expect([css(a).display, a.getAnimations().length, b.getAnimations().length]).toEqual(['none', 0, 0]);
      await away();
    });
  });
});

describe('Tooltip content is plain text (PT5)', () => {
  test('a link or button in content warns once (tooltip-interactive); plain text and a Kbd-style element don\'t', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const calls = () => warn.mock.calls.filter(([m]) => /Tooltip: its content holds a link, button or field/.test(String(m)));
    await render(<>
      <Tooltip content="Download"><button type="button">A</button></Tooltip>
      <Tooltip content={<>Save <kbd>Ctrl S</kbd></>}><button type="button">B</button></Tooltip>
    </>);
    expect(calls()).toHaveLength(0);
    await render(<>
      <Tooltip content={<>See <a href="#help">help</a></>}><button type="button">C</button></Tooltip>
      <Tooltip content={<button type="button">Undo</button>}><button type="button">D</button></Tooltip>
    </>);
    expect(calls()).toHaveLength(1);
    expect(String(calls()[0]![0])).toMatch(/use a Popover/);
    warn.mockRestore();
  });
  test('a Button label cut with an ellipsis shows in full over the hint, hidden from screen readers, and the Button gets no title', async () => {
    const long = 'Benachrichtigungseinstellungen öffnen und anpassen';
    await render(<div style={{ width: 200, padding: 40 }}>
      <Tooltip content="Strg + ," defaultOpen><Button id="cut">{long}</Button></Tooltip>
    </div>);
    await settled();
    const tip = () => document.getElementById(el('cut').getAttribute('aria-describedby')!)!;
    const full = tip().querySelector('[aria-hidden="true"]');
    expect([full && full.textContent, tip().textContent, el('cut').getAttribute('title')]).toEqual([long, long + 'Strg + ,', null]);
    expect(full!.getBoundingClientRect().bottom).toBeLessThanOrEqual(tip().getBoundingClientRect().bottom);
  });

  test('a label that fits, and role="label", show only the content', async () => {
    await render(<div style={{ width: 400, padding: 40 }}>
      <Tooltip content="Strg + ," defaultOpen><Button id="fit">Settings</Button></Tooltip>
      <Tooltip content="Named" role="label" defaultOpen><Button id="lab" style={{ maxWidth: 40 }}>Benachrichtigungseinstellungen</Button></Tooltip>
    </div>);
    await settled();
    const fit = document.getElementById(el('fit').getAttribute('aria-describedby')!)!;
    const lab = document.getElementById(el('lab').getAttribute('aria-labelledby')!.split(' ').pop()!)!;
    expect([fit.textContent, lab.textContent]).toEqual(['Strg + ,', 'Named']);
  });
});


describe('Tooltip: Gemini, 24 December, BUG-010', () => {
  test('with nothing to say it never opens, and the element points at nothing', async () => {
    const onOpenChange = vi.fn();
    await render(<Tooltip content="" defaultOpen openDelay={0} onOpenChange={onOpenChange}><button id="fv-tt1">Trigger</button></Tooltip>);
    const b = el('fv-tt1');
    expect(b.hasAttribute('aria-describedby')).toBe(false);
    expect([...document.querySelectorAll('[role="tooltip"]')].some((t) => !(t as HTMLElement).hidden)).toBe(false);
    await userEvent.hover(b);
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe('Tooltip: Gemini, 25 December (the kind of Sidebar BUG-009)', () => {
  test('role="label" on an element with an aria-label leaves that name, and names one without', async () => {
    await render(<>
      <Tooltip content="Inbox" role="label"><button id="g-named" aria-label="Inbox, 4 unread">i</button></Tooltip>
      <Tooltip content="Sent" role="label"><button id="g-bare">s</button></Tooltip>
    </>);
    const name = (id: string) => { const by = el(id).getAttribute('aria-labelledby'); return by ? document.getElementById(by)?.textContent : el(id).getAttribute('aria-label'); };
    expect([name('g-named'), name('g-bare')]).toEqual(['Inbox, 4 unread', 'Sent']);
  });

  test('HUNT: focused from the keyboard, it stays shown when the pointer passes over the element and leaves', async () => {
    await render(<div style={{ padding: '120px 200px' }}><Tooltip content="Save draft" openDelay={50}><button id="t">Save</button></Tooltip></div>);
    await userEvent.keyboard('{Tab}');
    expect([document.activeElement!.id, isOpen('t')]).toEqual(['t', true]);
    await userEvent.hover(el('t'));
    await away();
    await new Promise((r) => setTimeout(r, hoverLeave + 200));
    expect([document.activeElement!.id, isOpen('t')]).toEqual(['t', true]);
  });
});
