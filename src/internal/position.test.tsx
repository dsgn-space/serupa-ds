import * as React from 'react';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button } from '../components/Button/Button';
import { Menu, MenuItem } from '../components/Menu/Menu';
import { anchorName, cssLength, firstSide, hideLayer, place, placeLayer, showLayer } from './position';

// A phone held sideways: 400 × 390. Anchors are DOMRects at the given top and bottom, 100px wide at x 20.
const at = (top: number, bottom: number) => new DOMRect(20, top, 100, bottom - top);

describe('place', () => {
  beforeAll(async () => { await page.viewport(400, 390); });
  afterAll(async () => { await page.viewport(900, 700); });

  test('fits below: stays below, no max height', () => {
    expect(place(at(20, 46), { width: 200, height: 200 }, 'bottom-start', 4)).toEqual({ x: 20, y: 50, side: 'bottom' });
  });

  test('only the other side fits: flips to it', () => {
    expect(place(at(300, 326), { width: 200, height: 200 }, 'bottom-start', 4)).toEqual({ x: 20, y: 96, side: 'top' });
  });

  test('neither side fits: the roomier side, at the height it has, so all of it is on screen (the audit\'s 30-item menu)', () => {
    // Below: 390 - 8 - 206 - 4 = 172. Above: 180 - 4 - 8 = 168.
    expect(place(at(180, 206), { width: 200, height: 374 }, 'bottom-start', 4)).toEqual({ x: 20, y: 210, side: 'bottom', maxHeight: 172 });
    // Above has more: 250 - 4 - 8 = 238, below 390 - 8 - 276 - 4 = 102.
    expect(place(at(250, 276), { width: 200, height: 374 }, 'bottom-start', 4)).toEqual({ x: 20, y: 8, side: 'top', maxHeight: 238 });
  });

  test('a phone keyboard shrinks the visual viewport: a list under a field near its bottom flips above; pinch-zoom offsets keep it on the visible part', () => {
    const fake = (offsetLeft: number, offsetTop: number, width: number, height: number) => Object.defineProperty(window, 'visualViewport', { configurable: true, value: { offsetLeft, offsetTop, width, height } });
    try {
      // The keyboard covers the bottom 190px: 200px of page show. Below the field (150–176) there are 200 - 8 - 176 - 4 = 12px.
      fake(0, 0, 400, 200);
      expect(place(at(150, 176), { width: 200, height: 100 }, 'bottom-start', 4)).toEqual({ x: 20, y: 46, side: 'top' });
      // Zoomed in on the right half (x 200–400, y 100–300): the layer is kept inside it, 8px from its left edge.
      fake(200, 100, 200, 200);
      expect(place(at(150, 176), { width: 100, height: 50 }, 'bottom-start', 4)).toEqual({ x: 208, y: 180, side: 'bottom' });
    } finally { delete (window as { visualViewport?: unknown }).visualViewport; }
    expect(place(at(20, 46), { width: 200, height: 200 }, 'bottom-start', 4)).toEqual({ x: 20, y: 50, side: 'bottom' });
  });

  test('every side and alignment, to the pixel, against a visual viewport that starts away from the page\'s corner; each limit taken at its exact edge', () => {
    // On screen: x 10–410, y 20–320 (an 8px margin inside that). The anchor is x 100–180, y 120–150, the gap 4px.
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: { offsetLeft: 10, offsetTop: 20, width: 400, height: 300 } });
    try {
      const a = new DOMRect(100, 120, 80, 30), go = (w: number, h: number, p: string, rtl = false, anchor = a) => place(anchor, { width: w, height: h }, p, 4, 'top', 8, rtl);
      // Above: 120 - 4 - 8 - 20 = 88 of room; below: 320 - 8 - 150 - 4 = 158; left: 100 - 4 - 8 - 10 = 78; right: 410 - 8 - 180 - 4 = 218.
      expect([go(60, 40, 'top'), go(60, 40, 'top-start'), go(60, 40, 'top-end'), go(60, 40, 'top-start', true), go(60, 40, 'top-end', true), go(60, 40, 'bottom-end')]).toEqual([
        { x: 110, y: 76, side: 'top' }, { x: 100, y: 76, side: 'top' }, { x: 120, y: 76, side: 'top' }, { x: 120, y: 76, side: 'top' }, { x: 100, y: 76, side: 'top' }, { x: 120, y: 154, side: 'bottom' },
      ]);
      expect([go(50, 20, 'left'), go(50, 20, 'left-start'), go(50, 20, 'left-end'), go(50, 20, 'right')]).toEqual([
        { x: 46, y: 125, side: 'left' }, { x: 46, y: 120, side: 'left' }, { x: 46, y: 130, side: 'left' }, { x: 184, y: 125, side: 'right' },
      ]);
      // Exactly the room stays; a pixel more flips to a side it fits, or takes the room it has when the other is smaller.
      expect([go(60, 88, 'top'), go(60, 89, 'top'), go(60, 158, 'bottom'), go(60, 159, 'bottom'), go(78, 20, 'left'), go(79, 20, 'left')]).toEqual([
        { x: 110, y: 28, side: 'top' }, { x: 110, y: 154, side: 'bottom' }, { x: 110, y: 154, side: 'bottom' }, { x: 110, y: 154, side: 'bottom', maxHeight: 158 },
        { x: 18, y: 125, side: 'left' }, { x: 184, y: 125, side: 'right' },
      ]);
      // Kept 8px inside the screen's edges, and given a max size when it can't fit: taller than the screen beside it,
      // wider than the room on its side.
      expect([go(100, 20, 'bottom', false, new DOMRect(380, 120, 20, 30)), go(100, 20, 'bottom', false, new DOMRect(10, 120, 20, 30)), go(50, 20, 'right-end', false, new DOMRect(100, 22, 80, 10)), go(50, 20, 'right-start', false, new DOMRect(100, 310, 80, 8)), go(50, 300, 'right'), go(230, 20, 'right')]).toEqual([
        { x: 302, y: 154, side: 'bottom' }, { x: 18, y: 154, side: 'bottom' }, { x: 184, y: 28, side: 'right' }, { x: 184, y: 292, side: 'right' },
        { x: 184, y: 28, side: 'right', maxHeight: 284 }, { x: 184, y: 125, side: 'right', maxWidth: 218 },
      ]);
      // As much room above as below (123px each) and neither enough: it keeps the side asked for. Wider than the
      // screen: from the left margin. Exactly the screen's height beside it: no max height; a few pixels more: one.
      expect([go(60, 200, 'bottom', false, new DOMRect(100, 155, 80, 30)), go(500, 20, 'bottom'), go(50, 284, 'right'), go(50, 290, 'right')]).toEqual([
        { x: 110, y: 189, side: 'bottom', maxHeight: 123 }, { x: 18, y: 154, side: 'bottom' }, { x: 184, y: 28, side: 'right' }, { x: 184, y: 28, side: 'right', maxHeight: 284 },
      ]);
    } finally { delete (window as { visualViewport?: unknown }).visualViewport; }
  });

  test('a side placement taller than the screen: the screen\'s height less the margins, from the top margin', () => {
    expect(place(at(100, 126), { width: 100, height: 500 }, 'right', 4)).toEqual({ x: 124, y: 8, side: 'right', maxHeight: 374 });
  });

  test('a side placement wider than the room beside the anchor: a max width of that room, so it stays on screen and its text wraps', () => {
    expect(place(at(100, 126), { width: 300, height: 40 }, 'right', 4)).toEqual({ x: 124, y: 93, side: 'right', maxWidth: 268 });
    expect(place(new DOMRect(300, 100, 50, 26), { width: 400, height: 40 }, 'left', 4)).toEqual({ x: 8, y: 93, side: 'left', maxWidth: 288 });
    expect(place(at(100, 126), { width: 200, height: 40 }, 'right', 4)).toEqual({ x: 124, y: 93, side: 'right' });
  });

  test('placeLayer: --srp-layer-origin is the point on the edge facing the anchor, level with its centre (EO1)', () => {
    const anchor = document.createElement('button'), layer = document.createElement('div');
    anchor.style.cssText = 'position: fixed; left: 120px; top: 100px; height: 26px; width: 60px';
    layer.style.cssText = 'position: fixed; width: 100px; height: 80px';
    document.body.append(anchor, layer);
    const origin = (p: string) => { placeLayer(layer, anchor, p, 4); return [layer.dataset.side, layer.style.getPropertyValue('--srp-layer-origin')]; };
    // bottom-start: the layer's left edge is the anchor's, so the anchor's centre is 30px in, on its top edge.
    expect(origin('bottom-start')).toEqual(['bottom', '30px 0px']);
    expect(origin('bottom-end')).toEqual(['bottom', '70px 0px']);
    expect(origin('top')).toEqual(['top', '50px 80px']);
    expect(origin('right')).toEqual(['right', '0px 40px']);
    expect(origin('left-start')).toEqual(['left', '100px 13px']);
    anchor.remove(); layer.remove();
  });

  test('placeLayer: an anchor shrunk by its press (scale) is placed against at rest, so the layer still lines up once it lets go (FW1)', () => {
    const anchor = document.createElement('button'), layer = document.createElement('div');
    anchor.style.cssText = 'position: fixed; left: 120px; top: 100px; height: 40px; width: 200px; scale: 0.9';
    layer.style.cssText = 'position: fixed; width: 100px; height: 80px';
    document.body.append(anchor, layer);
    placeLayer(layer, anchor, 'bottom-start', 4);
    expect([layer.style.left, layer.style.top]).toEqual(['120px', '144px']);
    anchor.remove(); layer.remove();
  });

  test('placeLayer: a max width of its own (a style prop) is kept, and combined with the room beside the anchor', () => {
    const anchor = document.createElement('button'), layer = document.createElement('div');
    anchor.style.cssText = 'position: fixed; left: 20px; top: 100px; height: 26px; width: 100px';
    layer.style.cssText = 'position: fixed; width: 360px; max-width: 280px';
    document.body.append(anchor, layer);
    placeLayer(layer, anchor, 'bottom-start', 4);
    expect(layer.style.maxWidth).toBe('280px');
    placeLayer(layer, anchor, 'right', 4);
    expect(layer.getBoundingClientRect().width).toBe(268);
    placeLayer(layer, anchor, 'bottom-start', 4);
    expect(layer.style.maxWidth).toBe('280px');
    anchor.remove(); layer.remove();
  });

  test('placeLayer: sets the max height and scrolls inside, keeps the scroll position, and grows back when there is room', async () => {
    const anchor = document.createElement('button'), layer = document.createElement('div');
    anchor.style.cssText = 'position: fixed; left: 20px; top: 180px; height: 26px; width: 100px';
    layer.style.cssText = 'position: fixed; width: 200px';
    for (let i = 0; i < 30; i++) layer.appendChild(Object.assign(document.createElement('div'), { textContent: 'Item ' + i, style: 'height: 20px' }));
    document.body.append(anchor, layer);
    placeLayer(layer, anchor, 'bottom-start', 4);
    const r = layer.getBoundingClientRect();
    expect([layer.style.maxHeight, layer.style.overflowY, r.top, r.bottom <= 390 - 8]).toEqual(['172px', 'auto', 210, true]);
    layer.scrollTop = 200;
    placeLayer(layer, anchor, 'bottom-start', 4);
    expect(layer.scrollTop).toBe(200);
    anchor.style.top = '10px';
    await page.viewport(400, 700);
    placeLayer(layer, anchor, 'bottom-start', 4);
    expect([layer.style.maxHeight, layer.style.overflowY, layer.offsetHeight]).toEqual(['', '', 600]);
    anchor.remove(); layer.remove();
    await page.viewport(400, 390);
  });
});

describe('placeLayer in the page and at the screen\'s edges', () => {
  beforeAll(async () => { await page.viewport(400, 390); });
  afterAll(async () => { await page.viewport(900, 700); });
  const make = (anchorCss: string, layerCss: string) => {
    const anchor = document.createElement('button'), layer = document.createElement('div');
    anchor.style.cssText = 'position: fixed; ' + anchorCss;
    layer.style.cssText = 'position: fixed; ' + layerCss;
    document.body.append(anchor, layer);
    return [anchor, layer] as const;
  };

  test('a min-width wider than the room beside the anchor: it slides back on screen over the anchor, 8px from the edge it would run past', () => {
    // Right of the anchor there are 400 - 8 - 120 - 4 = 268px; the layer is 300: it slides left to 400 - 8 - 300.
    const [anchor, layer] = make('left: 20px; top: 100px; height: 26px; width: 100px', 'min-width: 300px; height: 40px');
    placeLayer(layer, anchor, 'right', 4);
    expect([layer.dataset.side, layer.style.left]).toEqual(['right', '92px']);
    // Left of an anchor at 300 there are 288px, and 390 doesn't fit the screen at all: from the left margin.
    anchor.style.left = '300px'; anchor.style.width = '50px'; layer.style.minWidth = '390px';
    placeLayer(layer, anchor, 'left', 4);
    expect([layer.dataset.side, layer.style.left]).toEqual(['left', '8px']);
    anchor.remove(); layer.remove();
  });

  test('in the page: placed against the page, its scroll added, so the page\'s scroll moves it with the anchor; back against the screen when it is no longer in the page', () => {
    const spacer = Object.assign(document.createElement('div'), { style: 'width: 3000px; height: 3000px' });
    document.body.append(spacer);
    const [anchor, layer] = make('left: 20px; top: 100px; height: 26px; width: 100px', 'width: 100px; height: 40px');
    try {
      window.scrollTo(30, 100);
      const sx = window.scrollX, sy = window.scrollY;
      placeLayer(layer, anchor, 'bottom-start', 4, undefined, false, undefined, true);
      expect([layer.style.position, layer.style.left, layer.style.top]).toEqual(['absolute', 20 + sx + 'px', 130 + sy + 'px']);
      expect([sx, sy]).toEqual([30, 100]);
      placeLayer(layer, anchor, 'bottom-start', 4, undefined, false, undefined, false);
      expect([layer.style.position, layer.style.left, layer.style.top]).toEqual(['', '20px', '130px']);
    } finally { window.scrollTo(0, 0); spacer.remove(); anchor.remove(); layer.remove(); }
  });

  test('in the page, a layer wider than the window stays on the screen, so the page doesn\'t scroll sideways; one that isn\'t in the page keeps its position', () => {
    const spacer = Object.assign(document.createElement('div'), { style: 'height: 3000px' });
    document.body.append(spacer);
    const [anchor, layer] = make('left: 20px; top: 100px; height: 26px; width: 100px', 'width: 500px; height: 40px');
    try {
      window.scrollTo(0, 100);
      placeLayer(layer, anchor, 'bottom-start', 4, undefined, false, undefined, true);
      expect([layer.style.position, layer.style.left, layer.style.top]).toEqual(['', '8px', '130px']);
      layer.style.position = 'fixed';
      placeLayer(layer, anchor, 'bottom-start', 4);
      expect([layer.style.position, layer.style.left, layer.style.top]).toEqual(['fixed', '8px', '130px']);
    } finally { window.scrollTo(0, 0); spacer.remove(); anchor.remove(); layer.remove(); }
  });

  test('an anchor off the screen: a side placement is still kept 8px inside it', () => {
    // On screen: x 10–410 (a visual viewport away from the page's corner).
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: { offsetLeft: 10, offsetTop: 20, width: 400, height: 300 } });
    try {
      const go = (anchor: DOMRect, w: number, p: string) => place(anchor, { width: w, height: 20 }, p, 4, 'top', 8, false).x;
      // Past the left edge, opening right: from the left margin. Past the right edge, opening left: up to the right
      // margin, or from the left margin when it is wider than the screen.
      expect([go(new DOMRect(-20, 120, 20, 30), 50, 'right'), go(new DOMRect(500, 120, 20, 30), 50, 'left'), go(new DOMRect(500, 120, 20, 30), 500, 'left')]).toEqual([18, 352, 18]);
    } finally { delete (window as { visualViewport?: unknown }).visualViewport; }
  });
});

describe('layer helpers', () => {
  test('anchorName adds a name to the ones the element has, and takes only its own off again', () => {
    if (!CSS.supports('anchor-name', '--a')) return;
    const el = document.createElement('button');
    el.style.setProperty('anchor-name', '--mine');
    const [name, off] = anchorName(el);
    expect(el.style.getPropertyValue('anchor-name')).toBe('--mine, ' + name);
    off();
    expect(el.style.getPropertyValue('anchor-name')).toBe('--mine');
  });

  test('firstSide sets the side only when it has none; hideLayer hides an open popover and takes null', () => {
    const el = document.createElement('div');
    el.setAttribute('popover', 'manual');
    document.body.append(el);
    firstSide(el, 'bottom');
    firstSide(el, 'top');
    expect(el.dataset.side).toBe('bottom');
    showLayer(el);
    expect(el.matches(':popover-open')).toBe(true);
    hideLayer(el);
    expect(el.matches(':popover-open')).toBe(false);
    expect(() => hideLayer(null)).not.toThrow();
    el.remove();
  });

  test('cssLength reads rem against the page\'s font size and em against the element\'s', () => {
    const el = document.createElement('div');
    el.style.cssText = 'font-size: 20px; --a: 0.5rem; --b: 0.5em; --c: 6px';
    document.body.append(el);
    document.documentElement.style.fontSize = '20px';
    try {
      expect([cssLength(el, '--a'), cssLength(el, '--b'), cssLength(el, '--c')]).toEqual([10, 10, 6]);
    } finally { document.documentElement.style.fontSize = ''; el.remove(); }
  });
});

describe('style reads while a layer follows its anchor (148)', () => {
  test('a scroll re-places an open menu with one style read (the anchor\'s scale); the gap and the page\'s direction are read once', async () => {
    await render(<div style={{ height: 2000, paddingTop: 100 }}><Menu defaultOpen trigger={<Button>Actions</Button>}><MenuItem>Edit</MenuItem></Menu></div>);
    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
    await expect.poll(() => menu.matches(':popover-open')).toBe(true);
    const reads = vi.spyOn(window, 'getComputedStyle');
    try {
      for (let i = 0; i < 10; i++) window.dispatchEvent(new Event('scroll'));
      expect(reads.mock.calls.length).toBeLessThanOrEqual(10);
    } finally { reads.mockRestore(); }
  });
});

describe('a layer on a button in the page', () => {
  test('a menu on a button in a scrolling box or a fixed bar stays placed against the screen, so it follows that box', async () => {
    await render(<div>
      <div style={{ position: 'fixed', insetBlockStart: 0, insetInlineStart: 0 }}><Menu defaultOpen trigger={<Button>Bar</Button>}><MenuItem>Edit</MenuItem></Menu></div>
      <div style={{ overflow: 'auto', height: 200, marginBlockStart: 100 }}><div style={{ height: 600 }}><Menu defaultOpen trigger={<Button>Box</Button>}><MenuItem>Delete</MenuItem></Menu></div></div>
    </div>);
    const menus = () => [...document.querySelectorAll<HTMLElement>('[role="menu"]')];
    await expect.poll(() => menus().filter((m) => m.matches(':popover-open')).length).toBe(2);
    expect(menus().map((m) => getComputedStyle(m).position)).toEqual(['fixed', 'fixed']);
  });

  test('with a mouse it stays placed against the screen: in the page, a window made narrower left it where it was for a frame, past the new edge, and the page scrolled sideways (phones place it in the page: pageLayer.test.tsx)', async () => {
    await render(<div style={{ paddingTop: 100, paddingInlineStart: 300 }}><Menu defaultOpen trigger={<Button>Actions</Button>}><MenuItem>Edit</MenuItem></Menu></div>);
    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
    await expect.poll(() => menu.matches(':popover-open')).toBe(true);
    expect(getComputedStyle(menu).position).toBe('fixed');
  });
});

describe('a layer tracks its anchor in CSS (anchor positioning)', () => {
  test('a scroll of the box a button is in moves its open menu with it even with no scroll handler run (the compositor scrolls it, a frame ahead of script)', async () => {
    // Every scroll event stopped before the layer's own handler hears it, and no resize seen: only CSS can move it now.
    const stop = (e: Event) => e.stopImmediatePropagation();
    window.addEventListener('scroll', stop, true);
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
    try {
      await render(<div data-box style={{ overflow: 'auto', height: 300 }}><div style={{ height: 2000, paddingTop: 100, paddingInlineStart: 300 }}><Menu placement="bottom-start" trigger={<Button>Actions</Button>}><MenuItem>Edit</MenuItem><MenuItem>Delete</MenuItem></Menu></div></div>);
      const menu = document.querySelector<HTMLElement>('[role="menu"]')!, button = document.querySelector<HTMLElement>('button')!;
      // Opened once the button's font is in: with no ResizeObserver nothing places it again when the button's width
      // changes, and the layer keeps to the button's centre (which a press's scale leaves put).
      await document.fonts.ready;
      button.click();
      await expect.poll(() => menu.matches(':popover-open')).toBe(true);
      // || 0: WebKit rounds a hair under 0 to -0, which toEqual tells apart from 0.
      const gap = () => [Math.round(menu.getBoundingClientRect().top - button.getBoundingClientRect().bottom) || 0, Math.round(menu.getBoundingClientRect().left - button.getBoundingClientRect().left) || 0];
      const before = gap();
      document.querySelector<HTMLElement>('[data-box]')!.scrollTop = 60;
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      // Where there's no anchor() (Chrome before 125) the layer is placed in px, still under its button, and the
      // scroll handler moves it: a left and top in anchor() there would be dropped, leaving it mid-screen.
      if (CSS.supports('top', 'anchor(--a top, 0px)')) expect([before, gap()]).toEqual([[4, 0], [4, 0]]);
      else expect([before, menu.style.top.includes('anchor(')]).toEqual([[4, 0], false]);
    } finally { window.removeEventListener('scroll', stop, true); vi.unstubAllGlobals(); document.documentElement.scrollTop = 0; }
  });

});
