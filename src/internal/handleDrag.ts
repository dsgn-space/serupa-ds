import * as React from 'react';

/** A press on a drag handle: where it started (sx, sy), where the pointer is now (x, y), where on its row it was
    taken (gx, gy, from the row's top left), and whether it has moved far enough to be a drag. */
export interface HandlePointer { id: number; key: string | number; sx: number; sy: number; x: number; y: number; gx: number; gy: number; moved: boolean }

interface DragHandlers {
  /** Which way a press has to move before it's a drag: along the list's axis only, or any way (a board). */
  axis: 'x' | 'y' | 'both';
  /** Places the dragged row under the pointer: on each move, and after a scroll. */
  place: (p: HandlePointer) => void;
  /** Scrolls what's under the pointer near its edge, once a frame while dragging; true when anything scrolled. */
  scroll: (p: HandlePointer) => boolean;
  /** Let go (or canceled) after a drag, with the pointer where it was let go. */
  end: (p: HandlePointer, cancel: boolean) => void;
}

const EDGE = 48;   // px from a scrolling edge where a drag starts scrolling
const STEP = 16;   // px per frame at the very edge
const SLOP = 4;    // px a press moves before it counts as a drag
const HOLD = 300;  // ms a finger rests on an item before it picks it up
const REST = 8;    // px a resting finger may drift; past that it's scrolling the page

/** A press on something of its own (the handle, a button, a link or a field in the app's content), not on the item. */
export const onControl = (t: EventTarget | null) => t instanceof Element && !!t.closest('button, a, input, select, textarea, label, summary, audio, video, [contenteditable="true"], [draggable="true"], [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="slider"], [role="menuitem"]');

/** Scrolls box along one axis when `at` is near its edge (lo to hi), faster the closer it is; true when it moved. */
export function edgeScroll(box: Element, horizontal: boolean, at: number, lo: number, hi: number): boolean {
  const edge = Math.min(EDGE, (hi - lo) / 4);
  if (!(edge > 0)) return false;   // no room between the edges: nothing to scroll toward
  const by = at < lo + edge ? -Math.ceil((lo + edge - at) / edge * STEP) : at > hi - edge ? Math.ceil((at - hi + edge) / edge * STEP) : 0;
  if (!by) return false;
  const before = horizontal ? box.scrollLeft : box.scrollTop;
  if (horizontal) box.scrollLeft = before + by; else box.scrollTop = before + by;
  return (horizontal ? box.scrollLeft : box.scrollTop) !== before;
}

/* The pointer half of a reorderable list's drag handles (SortableList, Kanban): a press that moves a few pixels is a
   drag, followed on the window (the row moves in the DOM as the order changes, which would drop a pointer capture),
   scrolling near an edge once a frame, until it's let go or canceled. draggedRef is true from the first move until
   the click that ends it, so that click doesn't also pick the row up (nor does anything in the row hear it); pointerRef is
   the press while it lasts. */
export function useHandleDrag() {
  const pointerRef = React.useRef<HandlePointer | null>(null);
  const draggedRef = React.useRef(false);
  const stop = React.useRef<(() => void) | null>(null);
  const letGo = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => { if (stop.current) stop.current(); if (letGo.current) letGo.current(); }, []);
  /** Stops the browser scrolling under a finger that carries an item. Heard on the list before any touch starts (iOS
      ignores one added during a touch), and on what was touched, which a move may take out of the list. */
  const keepStill = React.useCallback((e: TouchEvent) => { if (pointerRef.current && pointerRef.current.moved && e.cancelable) e.preventDefault(); }, []);
  /** A finger (or pen) resting on an item: held for a moment it picks the item up; moved first, it scrolls the page. */
  const hold = (e: PointerEvent, start: (at: { pointerId: number; pointerType: string; button: number; clientX: number; clientY: number }) => void) => {
    if (!e.isPrimary || e.button !== 0) return;
    if (letGo.current) letGo.current();
    const target = e.target as Element, at = { pointerId: e.pointerId, pointerType: e.pointerType, button: 0, clientX: e.clientX, clientY: e.clientY };
    const done = (ev?: Event) => {
      if (ev && (ev as PointerEvent).pointerId !== at.pointerId) return;
      clearTimeout(timer); letGo.current = null;
      window.removeEventListener('pointermove', drift); window.removeEventListener('pointerup', done); window.removeEventListener('pointercancel', done);
      window.removeEventListener('contextmenu', menu, true); target.removeEventListener('touchmove', keepStill as EventListener);
    };
    const drift = (ev: PointerEvent) => {
      if (ev.pointerId !== at.pointerId || (pointerRef.current && pointerRef.current.moved)) return;
      if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > REST) done();
      else { at.clientX = ev.clientX; at.clientY = ev.clientY; }
    };
    const menu = (ev: Event) => ev.preventDefault();   // a long press opens no menu here: it picks the item up
    const timer = setTimeout(() => start(at), HOLD);
    letGo.current = done;
    window.addEventListener('pointermove', drift); window.addEventListener('pointerup', done); window.addEventListener('pointercancel', done);
    window.addEventListener('contextmenu', menu, true); target.addEventListener('touchmove', keepStill as EventListener, { passive: false });
  };
  // held: picked up already (hold), so it lifts before it moves.
  const begin = (key: string | number, e: { pointerId: number; pointerType?: string; clientX: number; clientY: number }, row: Element, h: DragHandlers, held = false) => {
    if (stop.current) stop.current();   // a press still held ends first: its off() clears pointerRef
    const b = row.getBoundingClientRect();
    pointerRef.current = { id: e.pointerId, key, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, gx: e.clientX - b.left, gy: e.clientY - b.top, moved: false };
    let frame = 0;
    const tick = () => {
      frame = 0;
      const p = pointerRef.current;
      if (!p || !p.moved) return;
      if (h.scroll(p)) h.place(p);
      frame = requestAnimationFrame(tick);
    };
    const move = (ev: PointerEvent) => {
      const p = pointerRef.current;
      if (!p || p.id !== ev.pointerId) return;
      p.x = ev.clientX; p.y = ev.clientY;
      const far = h.axis === 'x' ? Math.abs(p.x - p.sx) : h.axis === 'y' ? Math.abs(p.y - p.sy) : Math.hypot(p.x - p.sx, p.y - p.sy);
      if (!p.moved && far < SLOP) return;
      p.moved = true;
      draggedRef.current = true;
      ev.preventDefault();
      h.place(p);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const end = (cancel: boolean) => (ev: PointerEvent) => {
      const p = pointerRef.current;
      if (!p || p.id !== ev.pointerId) return;
      off();
      if (!p.moved) return;
      // The click a drag ends in is part of the drag: nothing under the pointer is pressed by it.
      const swallow = (c: MouseEvent) => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => { draggedRef.current = false; window.removeEventListener('click', swallow, true); });
      // Placed where it's let go, not where the last render put it: a release right after a move comes before that
      // move's render.
      p.x = ev.clientX; p.y = ev.clientY;
      h.end(p, cancel);
    };
    const up = end(false), cancel = end(true);
    // Taken by its text or a picture in it, the item moves: nothing is selected, and the browser's own drag doesn't start.
    const own = (ev: Event) => ev.preventDefault();
    const off = () => {
      pointerRef.current = null; stop.current = null;
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('selectstart', own); window.removeEventListener('dragstart', own);
    };
    stop.current = off;
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
    window.addEventListener('selectstart', own); window.addEventListener('dragstart', own);
    // A finger's events go to what it first touched, and stop when the move takes that out of the page (a card drawn
    // again in another column). The list or board stays, so it takes them. A pointer that's already gone can't be taken.
    if (e.pointerType && e.pointerType !== 'mouse') try { row.closest('[data-component]')?.setPointerCapture(e.pointerId); } catch { /* let go already */ }
    if (held) {
      pointerRef.current.moved = true; draggedRef.current = true;
      h.place(pointerRef.current);
      frame = requestAnimationFrame(tick);
    }
  };
  /** Ends a press, a drag or a finger's hold now, with nothing dropped: the list was disabled under it. */
  const cancel = React.useCallback(() => {
    if (letGo.current) letGo.current();
    if (stop.current) stop.current();
    draggedRef.current = false;
  }, []);
  return { pointerRef, draggedRef, begin, hold, keepStill, cancel };
}
