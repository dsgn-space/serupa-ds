// Places a floating element (a tooltip, popover or menu) next to its anchor, inside the viewport: it flips to
// the other side when there's no room, slides along the side to stay on screen, and when neither side has room it
// takes the roomier one and scrolls inside. Fixed coordinates, so it
// isn't clipped by scrolling or overflow: hidden ancestors (and in the top layer when shown as a popover).

export type Side = 'top' | 'bottom' | 'left' | 'right';
export type Align = 'start' | 'center' | 'end';
export type Placement = Side | `${Side}-${'start' | 'end'}`;

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/** Splits "bottom-start" into its side and alignment. Unknown values become the fallback. */
export function parsePlacement(p: string | undefined, fallback: Placement): [Side, Align] {
  const m = /^(top|bottom|left|right)(?:-(start|end))?$/.exec(p || '') || /^(top|bottom|left|right)(?:-(start|end))?$/.exec(fallback)!;
  return [m[1] as Side, (m[2] as Align) || 'center'];
}

/** Whether text at `el` (the page, by default) runs right to left: a style read, so a caller placing often reads it
    once and passes it on. Read at the anchor, a dir="rtl" block on a left-to-right page counts, and the other way. */
export const isRtl = (el: Element = document.documentElement): boolean => getComputedStyle(el).direction === 'rtl';

/** Where to put the floating element (left, top in viewport px), the side it ended up on, and a maxHeight when it's
    taller than the room it has: then it takes that height and scrolls inside, so all of it stays on screen. On the
    left or right, a maxWidth too when it's wider than the room beside the anchor (its text wraps instead). */
export function place(anchor: DOMRect, floating: { width: number; height: number }, placement: string | undefined, offset: number, fallback: Placement = 'top', margin = 8, rtl = isRtl()): { x: number; y: number; side: Side; maxHeight?: number; maxWidth?: number } {
  // The part of the page on screen: the visual viewport where there is one, which a phone's on-screen keyboard
  // shrinks and pinch-zoom moves; anchor and result are in layout-viewport px, as getBoundingClientRect gives them.
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  const L = vv ? vv.offsetLeft : 0, T = vv ? vv.offsetTop : 0;
  const R = vv ? L + vv.width : document.documentElement.clientWidth, B = vv ? T + vv.height : document.documentElement.clientHeight;
  const parsed = parsePlacement(placement, fallback), align = parsed[1];
  let side = parsed[0];
  // The room on each side, between the anchor (and the gap) and the screen's margin.
  const space = (s: Side) => s === 'top' ? anchor.top - offset - margin - T
    : s === 'bottom' ? B - margin - anchor.bottom - offset
    : s === 'left' ? anchor.left - offset - margin - L
    : R - margin - anchor.right - offset;
  const need = (s: Side) => s === 'top' || s === 'bottom' ? floating.height : floating.width;
  // Flip when only the other side fits; when neither does, take the side with more room.
  const other = OPPOSITE[side];
  if (space(side) < need(side) && (space(other) >= need(other) || space(other) > space(side))) side = other;
  let x: number, y: number, height = floating.height, maxHeight: number | undefined, maxWidth: number | undefined;
  if (side === 'top' || side === 'bottom') {
    if (height > space(side)) height = maxHeight = Math.max(0, Math.floor(space(side)));
    y = side === 'top' ? anchor.top - offset - height : anchor.bottom + offset;
    const start = rtl ? anchor.right - floating.width : anchor.left, end = rtl ? anchor.left : anchor.right - floating.width;
    x = align === 'start' ? start : align === 'end' ? end : anchor.left + (anchor.width - floating.width) / 2;
    x = Math.min(Math.max(x, L + margin), Math.max(L + margin, R - margin - floating.width));
  } else {
    if (height > B - T - 2 * margin) height = maxHeight = Math.max(0, Math.floor(B - T - 2 * margin));
    let width = floating.width;
    if (width > space(side)) width = maxWidth = Math.max(0, Math.floor(space(side)));
    x = side === 'left' ? anchor.left - offset - width : anchor.right + offset;
    x = Math.min(Math.max(x, L + margin), Math.max(L + margin, R - margin - width));
    y = align === 'start' ? anchor.top : align === 'end' ? anchor.bottom - height : anchor.top + (anchor.height - height) / 2;
    y = Math.min(Math.max(y, T + margin), Math.max(T + margin, B - margin - height));
  }
  const out: { x: number; y: number; side: Side; maxHeight?: number; maxWidth?: number } = { x: Math.round(x), y: Math.round(y), side };
  if (maxHeight !== undefined) out.maxHeight = maxHeight;
  if (maxWidth !== undefined) out.maxWidth = maxWidth;
  return out;
}

/** Places `layer` next to `anchor` with place(): its left, top and data-side, and a max-height with overflow-y: auto
    while it's taller than the room it has. It's measured at its own height each time, so it grows back when there's
    room again, and it keeps its scroll position. */
// The max-width the layer had before placeLayer first set one (a style prop's, or none), put back on each call.
// module state: browser elements, weakly held.
const ownMaxWidth = new WeakMap<HTMLElement, string>();

/** With `name`, the anchor's anchor-name (see anchorName): left and top are written against anchor() rather than in
    px, so the layer moves with the anchor in CSS as the page scrolls, in the same frame, instead of a frame behind
    once the scroll handler places it again. The decisions (side, slide, caps, origin) are place()'s either way; each
    anchor() carries the px it is now as its fallback, for an anchor CSS can't reach. With `page`, for an anchor that
    moves only as the page scrolls, the layer is placed in the page instead (position: absolute, which in the top layer
    is against the page): the page's scroll moves it with the anchor in the same frame in every browser, a phone's too.
    Never with anchor() as well: WebKit adds the page's scroll to an absolute layer in the top layer twice. */
export function placeLayer(layer: HTMLElement, anchor: Element, placement: string | undefined, offset: number, fallback?: Placement, rtl?: boolean, name?: string, page?: boolean): void {
  // Its scroll, and a scrolling list's inside it (Combobox's listbox): clearing the cap below lets the list grow, which
  // clamped a list scrolled to its end back up, so each placing (a phone's keyboard, a pan) made it jump.
  const scroll = layer.scrollTop;
  const inner = [...layer.querySelectorAll<HTMLElement>('*')].filter((e) => e.scrollTop > 0).map((e) => [e, e.scrollTop] as const);
  if (!ownMaxWidth.has(layer)) ownMaxWidth.set(layer, layer.style.maxWidth);
  const own = ownMaxWidth.get(layer)!;
  layer.style.maxHeight = ''; layer.style.overflowY = ''; layer.style.maxWidth = own;
  const a = restingRect(anchor);
  // In the page, against the anchor on a whole px: a phone scrolls by fractions of one, and rounding against the screen
  // moved the layer up to a px against its anchor from one placing to the next.
  const from = page ? new DOMRect(Math.round(a.left), Math.round(a.top), a.width, a.height) : a;
  const r = place(from, { width: layer.offsetWidth, height: layer.offsetHeight }, placement, offset, fallback, undefined, rtl);
  // The default anchor (position-anchor): the one a scroll moves the layer with; anchor() of any other is fixed where it was.
  if (page) { layer.style.position = 'absolute'; layer.style.removeProperty('position-anchor'); name = undefined; }
  else { if (page === false) layer.style.removeProperty('position'); if (name) layer.style.setProperty('position-anchor', name); }
  // What takes a place on the screen to one in the page: the scroll, and what rounding the anchor took off it there.
  let sx = page ? Math.round(a.left + window.scrollX) - from.left : 0, sy = page ? Math.round(a.top + window.scrollY) - from.top : 0;
  // Against the anchor's centre, not its edges: anchor() reads the box as it's drawn, so a Button's press (a scale about
  // its centre) moved the edges, and with them the layer, while it shrank and grew back. The centre stays put.
  const cx = from.left + a.width / 2, cy = from.top + a.height / 2;
  const at = (x: number, y: number) => {
    layer.style.left = name ? `calc(anchor(${name} center, ${cx}px) + ${x - cx}px)` : x + sx + 'px';
    layer.style.top = name ? `calc(anchor(${name} center, ${cy}px) + ${y - cy}px)` : y + sy + 'px';
  };
  at(r.x, r.y); layer.dataset.side = r.side;
  if (r.maxHeight !== undefined) { layer.style.maxHeight = r.maxHeight + 'px'; layer.style.overflowY = 'auto'; }
  if (r.maxWidth !== undefined) {
    layer.style.maxWidth = own ? 'min(' + own + ', ' + r.maxWidth + 'px)' : r.maxWidth + 'px';
    // A min-width can keep it wider than that room (a Menu's): then it slides back on screen over the anchor
    // rather than run off the edge (WCAG 1.4.10).
    if (layer.offsetWidth > r.maxWidth) {
      const vv = window.visualViewport, L = vv ? vv.offsetLeft : 0, R = vv ? L + vv.width : document.documentElement.clientWidth;
      r.x = Math.round(Math.max(L + 8, Math.min(r.x, R - 8 - layer.offsetWidth)));
      at(r.x, r.y);
    }
  }
  // In the page, a layer that runs past the window's side (wider than the window) would widen the page, which would
  // then scroll sideways (WCAG 1.4.10): it stays on the screen instead, as it did before.
  if (page && (r.x < 0 || r.x + layer.offsetWidth > document.documentElement.clientWidth)) {
    layer.style.removeProperty('position'); sx = 0; sy = 0;
    at(r.x, r.y);
  }
  layer.scrollTop = scroll;
  for (const [e, top] of inner) e.scrollTop = top;
  // --srp-layer-origin: the point on the layer's edge facing the anchor, level with the anchor's centre, so a layer that
  // scales in grows out of what opened it (wherever it slid to stay on screen, and mirrored in right to left on its own).
  const w = layer.offsetWidth, h = layer.offsetHeight, clamp = (v: number, max: number) => Math.round(Math.min(Math.max(v, 0), max));
  const ox = r.side === 'left' ? w : r.side === 'right' ? 0 : clamp(a.left + a.width / 2 - r.x, w);
  const oy = r.side === 'top' ? h : r.side === 'bottom' ? 0 : clamp(a.top + a.height / 2 - r.y, h);
  layer.style.setProperty('--srp-layer-origin', ox + 'px ' + oy + 'px');
}

// module state: a counter for unique anchor names.
let anchors = 0;
/** Gives `el` an anchor name of its own, added to any it has (a Button can anchor a Tooltip and a Menu at once), and
    returns it with the function that takes it off again. */
export function anchorName(el: HTMLElement): [string, () => void] {
  const name = '--srp-anchor-' + ++anchors;
  const list = () => el.style.getPropertyValue('anchor-name').split(',').map((x) => x.trim()).filter((x) => x && x !== 'none');
  el.style.setProperty('anchor-name', [...list(), name].join(', '));
  return [name, () => { const rest = list().filter((x) => x !== name); if (rest.length) el.style.setProperty('anchor-name', rest.join(', ')); else el.style.removeProperty('anchor-name'); }];
}

/** The anchor's box without its own scale: a Button shrinks while it's pressed, which is when a Menu opens (and
    Firefox has it pressed already when the press's handlers run), so the layer lines up with it at rest. */
function restingRect(el: Element): DOMRect {
  const r = el.getBoundingClientRect(), s = parseFloat(getComputedStyle(el).scale);
  if (!(s > 0) || s === 1) return r;
  const w = r.width / s, h = r.height / s;
  return new DOMRect(r.left - (w - r.width) / 2, r.top - (h - r.height) / 2, w, h);
}

/** Shows an element in the top layer when the browser supports popover="manual", so nothing can cover or clip it. */
/** The side a layer opens on, before placeLayer has measured: kept when it has one already. */
export function firstSide(el: HTMLElement, side: string): void {
  if (!el.dataset.side) el.dataset.side = side;
}
export function showLayer(el: HTMLElement | null): void {
  if (!el) return;
  if (typeof el.showPopover === 'function' && el.hasAttribute('popover')) { try { if (!el.matches(':popover-open')) el.showPopover(); } catch { /* not connected yet */ } }
}
export function hideLayer(el: HTMLElement | null): void {
  if (!el) return;
  if (typeof el.hidePopover === 'function' && el.hasAttribute('popover')) { try { if (el.matches(':popover-open')) el.hidePopover(); } catch { /* already gone */ } }
}

/** A CSS length from a custom property ("0.375rem", "6px") in px. */
export function cssLength(el: Element, prop: string): number {
  const v = getComputedStyle(el).getPropertyValue(prop).trim(), n = parseFloat(v);
  if (isNaN(n)) return 0;
  if (/rem$/.test(v)) return n * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
  if (/em$/.test(v)) return n * (parseFloat(getComputedStyle(el).fontSize) || 16);
  return n;
}
