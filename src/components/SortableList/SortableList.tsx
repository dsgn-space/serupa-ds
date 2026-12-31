'use client';
import * as React from 'react';
import { useMergedRef, cn, domId, omit, useIsoLayoutEffect, useLatest } from '../../internal/cn';
import { named } from '../../internal/component';
import { useAutoFocus } from '../../internal/focus';
import { announce } from '../../internal/announce';
import { isComposing } from '../../internal/ime';
import { reflow } from '../../internal/reflow';
import { useSettings } from '../../internal/provider';
import { Icon } from '../Icon/Icon';
import * as icons from '../../material/builtin';
import { en as words } from './labels';
import { isRtl } from '../../internal/position';
import { modified } from '../../internal/roving';
import { edgeScroll, onControl, useHandleDrag, type HandlePointer } from '../../internal/handleDrag';

export interface SortableListProps<T> extends Omit<React.HTMLAttributes<HTMLUListElement>, 'children' | 'onChange'> {
  /** The items, in order. Controlled: pass the new order back from onReorder. */
  items: readonly T[];
  /** A stable key for each item (its id), so focus and React state follow it as it moves. */
  getKey: (item: T) => string | number;
  /** The item's name in words ("Apollo"): on its handle ("Reorder Apollo") and in what's announced as it moves. */
  getLabel: (item: T) => string;
  /** What each row shows, after its handle. dragging is true for the item being moved. */
  renderItem: (item: T, state: { index: number; dragging: boolean }) => React.ReactNode;
  /** Called with the new order when an item is dropped somewhere new: the item, and the positions it moved between
   *  (from 0). The same shape as Kanban's onMove, whose from and to also name the column. */
  onReorder: (items: T[], move: { item: T; from: number; to: number }) => void;
  /** Shows the items without handles. */
  disabled?: boolean | undefined;
  /** The word before an item's name on its handle. Default: "Reorder" (from SerupaProvider labels). */
  reorderLabel?: string | undefined;
  /** What a row can be dragged by: "handle" (default), or "item", anywhere on the row as well as its handle, except its
   *  links, buttons and fields. A finger holds the row for a moment first, so a swipe on it still scrolls the page. */
  dragFrom?: 'handle' | 'item' | undefined;
  /** Which way the items run: "vertical" (default), a column, or "horizontal", a row (tabs, chips, a board's columns)
   *  that drags and auto-scrolls sideways. In a row, Left and Right follow the reading direction, so in right-to-left
   *  ArrowLeft moves an item later. */
  orientation?: 'vertical' | 'horizontal' | undefined;
}

type Drag = { key: string | number; from: number; to: number; pointer: boolean };

function SortableListRender({ ref, ...props }: SortableListProps<unknown> & React.RefAttributes<HTMLUListElement>) {
  const rest = omit(props, { items: 1, getKey: 1, getLabel: 1, renderItem: 1, onReorder: 1, disabled: 1, reorderLabel: 1, orientation: 1, dragFrom: 1, className: 1, autoFocus: 1 } as const);
  const sds = useSettings(words);
  const { getKey, getLabel } = props;
  const items: readonly unknown[] = props.items || [];   // missing items (a plain-JS caller): an empty list, not a TypeError
  const [held, setHeld] = React.useState<Drag | null>(null);
  // The row held taken out of items (another user deleted it), or the list disabled, puts it down: there's nothing
  // left to move.
  const lost = !!held && (!!props.disabled || !items.some((it) => getKey(it) === held.key));
  if (lost) setHeld(null);
  // Rows taken away while one is held (another user deleted them) bring its place back inside the list.
  const drag = !held || lost ? null : held.to > items.length - 1 ? { ...held, to: Math.max(0, items.length - 1) } : held;
  const current = React.useRef(drag);
  // every render: the drawn drag, which a press then moves on ahead of the next render.
  useIsoLayoutEffect(() => { current.current = drag; });
  // As each press leaves it, before React draws it: a second click in the same frame drops what the first picked up.
  const setDrag = (d: Drag | null) => { current.current = d; setHeld(d); };
  const hintId = domId('srp-sl', React.useId()) + '-hint';
  const list = React.useRef<HTMLUListElement | null>(null);
  const handles = React.useRef(new Map<string | number, HTMLButtonElement>());
  const { pointerRef, draggedRef, begin, hold, keepStill, cancel } = useHandleDrag();
  const row = props.orientation === 'horizontal';
  // Where a box starts and how long it is along the axis.
  const lead = (b: DOMRect) => row ? b.left : b.top, span = (b: DOMRect) => row ? b.width : b.height;
  // The pointer, and where on its row it was taken, along the axis.
  const along = (p: HandlePointer) => row ? p.x : p.y, grab = (p: HandlePointer) => row ? p.gx : p.gy;
  const rtl = () => row && !!list.current && isRtl(list.current);
  useAutoFocus(props.autoFocus, () => list.current && list.current.querySelector<HTMLButtonElement>('.srp-sortable-list__handle'));
  const total = items.length;
  const from = drag ? items.findIndex((it) => getKey(it) === drag.key) : -1;
  // While dragging, the list shows the item at its new place; nothing is reported until it's dropped.
  const shown = drag && from >= 0 ? move(items, from, drag.to) : items.slice();

  const label = (it: unknown) => getLabel(it);
  const finish = (d: Drag, drop: boolean) => {
    const at = items.findIndex((it) => getKey(it) === d.key);
    setDrag(null);
    if (at < 0) return;
    const name = label(items[at]);
    if (drop) {
      announce(sds.labels.reorderDropped(name, d.to + 1, total));
      if (d.to !== at) props.onReorder(move(items, at, d.to), { item: items[at], from: at, to: d.to });
    } else announce(sds.labels.reorderCancelled(name, at + 1, total));
  };

  // A click picks the item up or drops it: from the keyboard, a screen reader's virtual click, or a press that didn't
  // move (WCAG 2.5.7: a single pointer can reorder without dragging). With one picked up, a click on another row's
  // handle drops it in that row's place.
  // A press on another row's handle while one is picked up: its click drops there, so the blur it causes doesn't drop it first.
  const dropping = React.useRef(false);
  const onClick = (key: string | number, index: number) => () => {
    dropping.current = false;
    if (props.disabled) return;
    if (draggedRef.current) { draggedRef.current = false; return; }   // the click that ends a drag
    const drag = current.current;
    if (drag && !drag.pointer) finish(key === drag.key ? drag : { ...drag, to: index }, true);
    else { setDrag({ key, from: index, to: index, pointer: false }); announce(sds.labels.reorderGrabbed(label(items[index]), index + 1, total)); }
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    // A key something before it already handled (preventDefault) is left alone, as Tabs and Toolbar leave it.
    if (e.defaultPrevented || !drag || drag.pointer || isComposing(e) || modified(e)) return;
    const k = e.key;
    let to = drag.to;
    const back = rtl() ? 'ArrowRight' : 'ArrowLeft', on = rtl() ? 'ArrowLeft' : 'ArrowRight';
    if (k === 'ArrowUp' || k === back) to = Math.max(0, to - 1);
    else if (k === 'ArrowDown' || k === on) to = Math.min(total - 1, to + 1);
    else if (k === 'Home') to = 0;
    else if (k === 'End') to = total - 1;
    else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(drag, false); return; }
    else if (k === 'Tab') { finish(drag, true); return; }   // leaving it drops it where it stands
    else return;
    e.preventDefault();
    if (to !== drag.to) {
      setDrag({ ...drag, to });
      announce(sds.labels.reorderMoved(label(items[from]), to + 1, total));
    }
  };
  // Focus leaving a picked-up item (a click elsewhere) drops it where it stands; only Escape puts it back. Checked a frame later: a move refocuses it first.
  const onBlur = () => requestAnimationFrame(() => {
    const d = current.current;
    if (d && !d.pointer && !dropping.current && handles.current.get(d.key) !== document.activeElement) finish(d, true);
  });
  // Moving a row in the DOM can take focus off its handle: give it back. And keep the moved row on screen (GR69): in
  // a list or row longer than its box, the arrows would carry it out of view while focus stays on it (WCAG 2.4.11).
  // Only once it has moved, so picking it up scrolls nothing.
  const shownAt = React.useRef(-1);
  // every render: a keyboard move re-renders the rows; nothing is read unless a row is being moved.
  useIsoLayoutEffect(() => {
    if (!drag || drag.pointer) { shownAt.current = -1; return; }
    const h = handles.current.get(drag.key);
    if (h && document.activeElement !== h) h.focus({ preventScroll: true });
    if (shownAt.current === -1) { shownAt.current = drag.to; return; }
    if (shownAt.current === drag.to) return;
    shownAt.current = drag.to;
    const row = h && h.closest('li');
    if (row && typeof row.scrollIntoView === 'function') row.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  // Pointer: press a handle (or, with dragFrom="item", the row) and move more than a few pixels to drag; the row follows
  // the pointer.
  // A list disabled while a row is carried, or while a finger rests on one, ends the drag: nothing is dropped. A hold
  // picks its row up later, so it reads the latest disabled.
  const latest = useLatest({ items, getKey, finish, disabled: props.disabled });
  React.useEffect(() => { if (props.disabled) cancel(); }, [props.disabled, cancel]);
  const onPointerDown = (key: string | number) => (e: { pointerId: number; pointerType?: string; button: number; clientX: number; clientY: number }, item: HTMLElement, byHandle: boolean, held?: boolean) => {
    draggedRef.current = false;
    if (byHandle && drag && !drag.pointer && e.button === 0 && !props.disabled) {
      dropping.current = true;
      // Released off the handle, there's no click: then the blur counts after all.
      window.addEventListener('pointerup', () => setTimeout(() => { if (dropping.current) { dropping.current = false; onBlur(); } }), { once: true });
    }
    // A press works while a row is picked up from the keyboard too: dragging that row's handle carries it on with the
    // pointer, dragging another row drops the picked-up one where it stands and drags that one, and a press that doesn't
    // move still drops it there (onClick).
    if (latest.current.disabled || e.button !== 0) return;
    // In a right-to-left row the first item is on the right, so "before" is further right.
    const flip = rtl();
    const placeAt = (p: HandlePointer): Drag | undefined => {
      const { items: all, getKey: keyOf } = latest.current;
      const at = all.findIndex((it) => keyOf(it) === p.key);
      if (at < 0) return undefined;
      const picked = current.current;
      if (picked && !picked.pointer && picked.key !== p.key) latest.current.finish(picked, true);
      // The new place: how many of the other rows have their middle before the dragged row's middle.
      const rows = list.current ? [...list.current.children] as HTMLElement[] : [];
      const self = rows.find((r) => r.dataset.key === String(p.key));
      const middle = along(p) - grab(p) + (self ? span(self.getBoundingClientRect()) / 2 : 0);
      let to = 0;
      for (const r of rows) {
        const b = r.getBoundingClientRect(), mid = lead(b) + span(b) / 2;
        if (r !== self && (flip ? mid > middle : mid < middle)) to++;
      }
      // A new object every move, so the row is placed under the pointer again.
      const next = { key: p.key, from: at, to, pointer: true };
      setDrag(next);
      return next;
    };
    // Near the top or bottom edge (in a row, the left or right edge) of what scrolls (the list itself, as a row does,
    // its scrolling container, or the page), it scrolls that way, faster the closer the pointer is, so a long list can
    // be reordered past the screen. touch-action: none on the handle means the browser won't scroll for a touch drag
    // on its own.
    const scroller = (): HTMLElement => {
      for (let n: HTMLElement | null = list.current; n && n !== document.body; n = n.parentElement) {
        const o = row ? getComputedStyle(n).overflowX : getComputedStyle(n).overflowY;
        if ((o === 'auto' || o === 'scroll') && (row ? n.scrollWidth > n.clientWidth : n.scrollHeight > n.clientHeight)) return n;
      }
      return (document.scrollingElement || document.documentElement) as HTMLElement;
    };
    begin(key, e, item, {
      axis: row ? 'x' : 'y',
      place: placeAt,
      scroll: (p) => {
        const box = scroller(), page = box === document.scrollingElement || box === document.documentElement;
        const b = box.getBoundingClientRect();
        return edgeScroll(box, row, along(p), page ? 0 : lead(b), page ? (row ? window.innerWidth : window.innerHeight) : lead(b) + span(b));
      },
      end: (p, cancel) => { const d = placeAt(p) || current.current; if (d && d.pointer) latest.current.finish(d, !cancel); },
    }, held);
  };
  // dragFrom="item": a mouse press anywhere on a row, or a finger held on it (one that moves first scrolls the page),
  // except on what it holds that's pressed itself. Heard on the list,
  // not through React, so a press in a menu or dialog a row opens elsewhere on the page isn't one.
  const press = useLatest((e: PointerEvent) => {
    if (props.dragFrom !== 'item' || props.disabled || e.defaultPrevented || onControl(e.target)) return;
    const li = e.target instanceof Element ? e.target.closest<HTMLElement>('li[data-key]') : null, it = items.find((x) => String(getKey(x)) === li?.dataset.key);
    if (!li || it === undefined || li.parentElement !== list.current) return;
    const take = onPointerDown(getKey(it));
    if (e.pointerType === 'mouse') take(e, li, false); else hold(e, (at) => take(at, li, false, true));
  });
  React.useEffect(() => {
    const n = list.current;
    if (!n) return;
    const on = (e: PointerEvent) => press.current(e);
    n.addEventListener('pointerdown', on);
    if (props.dragFrom === 'item') n.addEventListener('touchmove', keepStill, { passive: false });
    return () => { n.removeEventListener('pointerdown', on); n.removeEventListener('touchmove', keepStill); };
  }, [press, keepStill, props.dragFrom]);
  const tops = React.useRef(new Map<string, number>());
  // The rows that change place glide there (FLIP): each starts where it showed (mid-way through an earlier move, or
  // where the pointer left it), offset by translate, and the transition in the CSS takes it to its new slot. The row
  // under the pointer is left to follow it. Reduced motion has no transition, so they move at once.
  // every render: a move re-renders the rows; reads each row's offsetTop, and styles only the rows that moved.
  useIsoLayoutEffect(() => {
    const rows = list.current ? [...list.current.children] as HTMLElement[] : [];
    const held = pointerRef.current && drag && drag.pointer ? String(drag.key) : null;
    const next = new Map<string, number>(), moved: [HTMLElement, number][] = [];
    // The window in the rows' own offsets: a row out of it before and after the move has nothing to show gliding, so it
    // isn't measured (End in a list of 1,000 moves every row, and read each one's style).
    const first = rows[0], d = first ? first.getBoundingClientRect()[row ? 'left' : 'top'] - (row ? first.offsetLeft : first.offsetTop) : 0;
    const lo = -d, hi = (row ? window.innerWidth : window.innerHeight) - d;
    for (const r of rows) {
      const key = r.dataset.key || '', top = row ? r.offsetLeft : r.offsetTop, was = tops.current.get(key);
      next.set(key, top);
      if (was === undefined || was === top || key === held) continue;
      const size = row ? r.offsetWidth : r.offsetHeight, out = (at: number) => at + size < lo || at > hi;
      if (out(was) && out(top)) continue;
      const cs = getComputedStyle(r);
      const t = cs.transform === 'none' ? null : new DOMMatrix(cs.transform);
      const shift = (t ? (row ? t.m41 : t.m42) : 0) + (parseFloat(cs.translate.split(' ')[row ? 0 : 1] ?? '') || 0);
      const dy = Math.round(was + shift - top);
      if (dy) moved.push([r, dy]);
    }
    tops.current = next;
    if (!moved.length || !list.current) return;
    for (const [r, dy] of moved) { r.dataset.flip = ''; r.style.translate = row ? dy + 'px 0' : '0 ' + dy + 'px'; }
    reflow(list.current);   // one reflow: they start from where they were
    for (const [r] of moved) { delete r.dataset.flip; r.style.translate = ''; }
  });

  // The dragged row sits where the pointer is, between the others.
  // every render: each pointer move re-renders; outside a drag it only clears a transform left behind.
  useIsoLayoutEffect(() => {
    const p = pointerRef.current, rows = list.current ? [...list.current.children] as HTMLElement[] : [];
    for (const r of rows) {
      if (p && drag && drag.pointer && r.dataset.key === String(drag.key)) {
        r.style.transform = '';
        r.style.transform = (row ? 'translateX(' : 'translateY(') + Math.round(along(p) - grab(p) - lead(r.getBoundingClientRect())) + 'px)';
      } else if (r.style.transform) r.style.transform = '';
    }
  });

  const name = props.reorderLabel || sds.labels.reorder;
  // Stable handlers for the memoised rows, reading the latest through a ref: moving an item redraws the rows whose
  // place changes, not every row.
  const api = useLatest<RowApi>({
    click: (key, index) => onClick(key, index)(), keyDown: onKeyDown, blur: onBlur, pointerDown: (key, e) => onPointerDown(key)(e, e.currentTarget.closest('li') as HTMLElement, true),
    handle: (key, n) => { if (n) handles.current.set(key, n); else handles.current.delete(key); },
  });
  const mergedRef = useMergedRef(ref, (n) => { list.current = n; });
  return (<>
    <ul role="list" {...rest} ref={mergedRef}
      className={cn('srp-sortable-list', drag && 'srp-sortable-list--sorting', props.disabled && 'srp-sortable-list--disabled', props.className)} data-disabled={props.disabled ? '' : undefined} data-component="sortable-list" data-orientation={row ? 'horizontal' : undefined}
      data-drag-from={props.dragFrom === 'item' && !props.disabled ? 'item' : undefined} data-carrying={drag && drag.pointer ? '' : undefined}>
      {shown.map((it, index) => {
        const key = getKey(it), dragging = !!drag && drag.key === key;
        return <SortableRow key={key} item={it} itemKey={key} name={name + ' ' + label(it)} index={index} dragging={dragging}
          pressed={dragging && !drag.pointer} disabled={!!props.disabled} hint={hintId} renderItem={props.renderItem} api={api} />;
      })}
    </ul>
    {props.disabled ? null : <span hidden id={hintId}>{sds.labels.reorderInstructions}</span>}
  </>);
}

/* SortableList: a list people reorder by dragging a handle, or from the keyboard: Space or Enter on a handle picks
   the item up, the arrow keys (Home, End) move it, Space or Enter drops it, as leaving it does, and
   Escape puts it back. Each step is
   announced ("Apollo, position 3 of 5"). A drag moves the other items out of the way as it goes and is only
   reported on drop (onReorder), so a canceled one changes nothing. A <ul> of <li>; className and props go to the <ul>. */
/** A list people reorder by dragging a handle or with the keyboard, with every move announced. */
export const SortableList = /* @__PURE__ */ named('SortableList', SortableListRender) as <T>(props: SortableListProps<T> & { ref?: React.Ref<HTMLUListElement> | undefined }) => React.ReactElement;

/* What a row calls back into the list with. The list keeps these in a ref and swaps in fresh ones each render, so a
   row's own props say only what it shows. */
interface RowApi {
  click: (key: string | number, index: number) => void;
  keyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  blur: () => void;
  pointerDown: (key: string | number, e: React.PointerEvent<HTMLButtonElement>) => void;
  handle: (key: string | number, node: HTMLButtonElement | null) => void;
}

/* One row: memoised on what it shows, so moving an item by keyboard or pointer redraws the rows whose place changes
   (each pointer move during a drag renders the list), not every row. */
const SortableRow = /* @__PURE__ */ React.memo(function SortableRow(props: {
  item: unknown; itemKey: string | number; name: string; index: number; dragging: boolean; pressed: boolean; disabled: boolean; hint: string;
  renderItem: SortableListProps<unknown>['renderItem']; api: React.RefObject<RowApi>;
}) {
  const { itemKey: key, index, dragging, api } = props;
  return (
    <li data-key={String(key)} className={cn('srp-sortable-list__item', dragging && 'srp-sortable-list__item--dragging')} data-dragging={dragging ? '' : undefined} data-state={dragging ? 'dragging' : undefined}>
      {props.disabled ? null : (
        <button type="button" className="srp-sortable-list__handle" aria-label={props.name} aria-describedby={props.hint} aria-pressed={props.pressed}
          ref={(n) => api.current.handle(key, n)}
          onClick={() => api.current.click(key, index)} onKeyDown={(e) => api.current.keyDown(e)} onBlur={() => api.current.blur()}
          onPointerDown={(e) => api.current.pointerDown(key, e)}>
          <Icon icon={icons.DragIndicator} />
        </button>
      )}
      <div className="srp-sortable-list__content">{props.renderItem(props.item, { index, dragging })}</div>
    </li>
  );
});

/** items with the one at `from` moved to `to`. */
function move<T>(items: readonly T[], from: number, to: number): T[] {
  const out = items.slice();
  const [it] = out.splice(from, 1);
  if (it !== undefined) out.splice(to, 0, it);
  return out;
}
