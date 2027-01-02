'use client';
import * as React from 'react';
import { flushSync } from 'react-dom';
import { cn, domId, omit, useMergedRef, useIsoLayoutEffect, useLatest } from '../../internal/cn';
import { useServerStyles } from '../../internal/serverStyles';
import { named } from '../../internal/component';
import { announce } from '../../internal/announce';
import { isComposing } from '../../internal/ime';
import { useLocale, useSettings } from '../../internal/provider';
import { displayNumber } from '../../internal/numbers';
import { SkeletonArt, useSkeletonShown } from '../../internal/skeletonArt';
import { Icon } from '../Icon/Icon';
import { IconButton } from '../IconButton/IconButton';
import { Menu, MenuItem } from '../Menu/Menu';
import * as icons from '../../material/builtin';
import { en as words } from './labels';
import { isRtl } from '../../internal/position';
import { modified } from '../../internal/roving';
import { glide, notePlaces } from '../../internal/glide';
import { reflow } from '../../internal/reflow';
import { prefersReducedMotion } from '../../internal/media';
import { edgeScroll, onControl, useHandleDrag, type HandlePointer } from '../../internal/handleDrag';

/** One column of a Kanban board. */
export interface KanbanColumn<T> {
  /** A stable id for the column. */
  id: string;
  /** The column's name: its heading, and in what's said as cards move ("Done"). */
  title: string;
  /** A small picture before the name, such as the stage's status Icon. Decorative: the name says it in words. */
  icon?: React.ReactNode | undefined;
  /** The cards in the column, top to bottom. */
  items: readonly T[];
  /** The most cards the column should hold (a work-in-progress limit). Over it, the count says "Over limit" in danger. Cards can still be moved in. */
  limit?: number | undefined;
}

/** Where a card went: its column and position (from 0) before and after. */
export interface KanbanMove<T> {
  item: T;
  from: { column: string; index: number };
  to: { column: string; index: number };
}

export interface KanbanProps<T> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'onChange'> {
  /** The columns and their cards, in order. Controlled: pass the new columns back from onMove. */
  columns: readonly KanbanColumn<T>[];
  /** A stable key for each card (its id), so focus follows it as it moves. */
  getKey: (item: T) => string | number;
  /** The card's name in words ("Fix login"): on its buttons and in what's said as it moves. */
  getLabel: (item: T) => string;
  /** What each card shows, beside its handle. */
  renderCard: (item: T, state: { column: string; index: number; dragging: boolean }) => React.ReactNode;
  /** Called with the new columns when a card is dropped somewhere new, and the move. */
  onMove: (columns: KanbanColumn<T>[], move: KanbanMove<T>) => void;
  /** What a card can be dragged by: "handle" (default), or "item", anywhere on the card as well as its handle, except its
   *  links, buttons and fields; with a mouse, the handle and the menu then show over the card's corner as it's pointed at
   *  or focused, so the card is all content. A finger holds the card for a moment first, so a swipe on it still scrolls the page. */
  dragFrom?: 'handle' | 'item' | undefined;
  /** The column headings' level. Default: 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** Shows the cards without handles or "Move to…" menus. Default: false. */
  disabled?: boolean | undefined;
  /** Its cards are loading (or reloading): sets aria-busy on the board, and while no column has cards yet, each
      shows its title and two placeholder cards, with no count. Default: false. */
  loading?: boolean | undefined;
  /** Said once as the placeholder cards appear ("Loading tasks"), after the loader's delay. Default: "Loading…" (labels.loading). */
  loadingLabel?: string | undefined;
}

type Place = { column: number; index: number };
type Drag = { key: string | number; from: Place; to: Place; pointer: boolean };


/* Placeholder cards for a column while the board loads: decorative, the card's padding and border around two lines of
   text. The first column's label is said once, after the loader's delay (a quick load says nothing). */
function KanbanLoadingCards(props: { label: string }) {
  const waiting = !useSkeletonShown(props.label);
  return <>{[0, 1].map((i) => <li key={i} className="srp-kanban__card srp-kanban__loading"><SkeletonArt lines={2} waiting={waiting} /></li>)}</>;
}

/** columns with the card at `from` moved to `to`. */
function moveCard<T>(columns: readonly KanbanColumn<T>[], from: Place, to: Place): KanbanColumn<T>[] {
  const out = columns.map((c) => ({ ...c, items: c.items.slice() }));
  // A column gone since the card was picked up (the app's columns changed mid-drag) moves nothing.
  const src = out[from.column], dst = out[to.column];
  if (!src || !dst) return out;
  const [it] = src.items.splice(from.index, 1);
  if (it !== undefined) dst.items.splice(Math.min(to.index, dst.items.length), 0, it);
  return out;
}

/* What a card calls back into the board with. The board keeps these in a ref and swaps in fresh ones each render,
   so a card's own props say only what it shows. */
interface KanbanCardApi {
  click: (key: string | number) => void;
  keyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  blur: () => void;
  pointerDown: (key: string | number, e: { pointerId: number; button: number; clientX: number; clientY: number }, row: HTMLElement) => void;
  moveTo: (key: string | number, column: number) => void;
  handle: (key: string | number, node: HTMLButtonElement | null) => void;
}
interface KanbanCardProps {
  item: unknown; itemKey: string | number; name: string; column: string; c: number; index: number;
  dragging: boolean; pressed: boolean; disabled: boolean;
  targets: readonly { id: string; title: string }[];   // the "Move to…" columns, all of them (this one is left out)
  renderCard: KanbanProps<unknown>['renderCard']; labels: typeof words; hint: string; api: React.RefObject<KanbanCardApi>;
}

/* One card: memoised on what it shows, so moving a card by keyboard or pointer redraws the cards whose place
   changes, not every card on the board (3 columns of 1,000 took a fifth of a second per arrow press). */
const KanbanCard = /* @__PURE__ */ React.memo(function KanbanCard(props: KanbanCardProps) {
  const { itemKey: key, name, api, labels: L } = props;
  return (
    <li data-key={String(key)} className={cn('srp-kanban__card', props.dragging && 'srp-kanban__card--dragging')} data-dragging={props.dragging ? '' : undefined} data-state={props.dragging ? 'dragging' : undefined}>
      {props.disabled ? null : (
        <button type="button" className="srp-kanban__handle" aria-label={L.kanbanMove + ' ' + name} aria-describedby={props.hint} aria-pressed={props.pressed}
          ref={(n) => api.current.handle(key, n)}
          onClick={() => api.current.click(key)} onKeyDown={(e) => api.current.keyDown(e)} onBlur={() => api.current.blur()}
          onPointerDown={(e) => api.current.pointerDown(key, e, e.currentTarget.closest('li')!)}>
          <Icon icon={icons.DragIndicator} />
        </button>
      )}
      <div className="srp-kanban__content">{props.renderCard(props.item, { column: props.column, index: props.index, dragging: props.dragging })}</div>
      {props.disabled || props.targets.length < 2 ? null : (
        <Menu placement="bottom-end" trigger={<IconButton className="srp-kanban__menu" icon={icons.MoreVert} label={L.kanbanMoveTo(name)} size="sm" variant="ghost" />}>
          {props.targets.map((target, t) => t === props.c ? null : <MenuItem key={target.id} onSelect={() => api.current.moveTo(key, t)}>{target.title}</MenuItem>)}
        </Menu>
      )}
    </li>
  );
});

function KanbanRender({ ref, ...props }: KanbanProps<unknown> & React.RefAttributes<HTMLDivElement>) {
  const rest = omit(props, { columns: 1, getKey: 1, getLabel: 1, renderCard: 1, onMove: 1, dragFrom: 1, headingLevel: 1, disabled: 1, loading: 1, loadingLabel: 1, className: 1 } as const);
  const sds = useSettings(words), L = sds.labels, locale = useLocale();
  const { getKey, getLabel } = props;
  const columns = props.columns || [];
  const base = domId('srp-kb', React.useId());
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const current = useLatest(drag);
  const board = React.useRef<HTMLDivElement | null>(null);
  const { pointerRef, draggedRef, begin, hold, keepStill, cancel } = useHandleDrag();
  const handles = React.useRef(new Map<string | number, HTMLButtonElement>());
  const level = [2, 3, 4, 5, 6].indexOf(props.headingLevel as number) < 0 ? 3 : (props.headingLevel as number);
  const H = ('h' + level) as 'h3';
  const rtl = () => !!board.current && isRtl(board.current);

  const find = (key: string | number): Place | null => {
    for (const [c, col] of columns.entries()) {
      const i = col.items.findIndex((it) => getKey(it) === key);
      if (i >= 0) return { column: c, index: i };
    }
    return null;
  };
  const from = drag ? find(drag.key) : null;

  // How cards move on screen. The others glide within their column (glide, as SortableList's rows). A card let go of, or
  // one that goes to another column, flies there: floating above the board as a dragged one does, so no column clips it,
  // from where it showed to the slot that holds its place. flying is that card, and flight where it starts.
  const lists = () => board.current ? [...board.current.querySelectorAll<HTMLElement>('.srp-kanban__cards')] : [];
  const cardOf = (key: string | number) => board.current ? board.current.querySelector<HTMLElement>(`li[data-key="${CSS.escape(String(key))}"]`) : null;
  const [flying, setFlying] = React.useState<string | number | null>(null);
  const flight = React.useRef<DOMRect | null>(null);
  const fly = (key: string | number) => {
    const li = cardOf(key);
    if (!li || !board.current || prefersReducedMotion(li)) return;
    const b = li.getBoundingClientRect();
    flight.current = b;
    board.current.style.setProperty('--srp-kanban-slot', b.height + 'px');
    setFlying(key);
  };
  // Columns added or taken away while a card is held (a sync, another person): it stays over the same column, by id,
  // and goes back to its own place when that column is gone. Drag keeps the column's index, so it's moved with it.
  const [seen, setSeen] = React.useState(props.columns);
  if (seen !== props.columns) {
    setSeen(props.columns);
    const over = drag && seen?.[drag.to.column]?.id, now = columns.findIndex((c) => c.id === over);
    if (drag && from && now !== drag.to.column) setDrag({ ...drag, to: now < 0 ? from : { ...drag.to, column: now } });
  }
  // The card being moved taken off the board by the app (a sync, another person): the move ends with it. Its handle
  // went with it, so no blur would end it, and a move left on would hold every other card still. A board disabled
  // mid-move ends it the same way: its handles go, and the card goes back where it was.
  if (drag && (!from || props.disabled)) setDrag(null);
  // While moving, the board shows the card at its new place; nothing is reported until it's dropped.
  const shown = drag && from ? moveCard(columns, from, drag.to) : columns;
  const sizeAt = (to: Place, moving: boolean) => (columns[to.column]?.items.length ?? 0) + (moving && from && from.column !== to.column ? 1 : 0);

  const commit = (key: string | number, to: Place) => {
    const at = find(key), from = at && columns[at.column], item = at && from?.items[at.index], col = columns[to.column];
    if (!at || !from || item === undefined || !col) return;
    const name = getLabel(item);
    const total = col.items.length + (at.column === to.column ? 0 : 1);
    const index = Math.min(to.index, total - 1);
    announce(L.kanbanDropped(name, col.title, index + 1, total));
    if (at.column !== to.column || at.index !== index)
      props.onMove(moveCard(columns, at, { column: to.column, index }), { item, from: { column: from.id, index: at.index }, to: { column: col.id, index } });
  };
  // The move finish last ended: a blur's drop a frame later and a click before that drop is drawn both hold the same
  // move, and the second does nothing (WebKit heard it dropped twice).
  const ended = React.useRef<Drag | null>(null);
  const finish = (d: Drag, drop: boolean) => {
    if (ended.current === d) return;
    ended.current = d;
    const back = !drop && !d.pointer && d.to.column !== d.from.column;
    if (d.pointer || back) fly(d.key);
    setDrag(null);
    const at = find(d.key), col = at && columns[at.column], item = at && col?.items[at.index];
    if (!at || !col || item === undefined) return;
    if (drop) commit(d.key, d.to);
    else announce(L.kanbanCancelled(getLabel(item), col.title, at.index + 1, col.items.length));
  };

  // A card moved to another column is a new element there: focus goes back to its handle, and it's kept in view.
  const [refocus, setRefocus] = React.useState<string | number | null>(null);
  // Keyboard, and a click that didn't drag (a screen reader's virtual click, a tap): pick up, then drop.
  const onClick = (key: string | number) => {
    if (props.disabled) return;
    if (draggedRef.current) { draggedRef.current = false; return; }
    // A click on the card being moved, or on another card's handle, drops it where it stands.
    if (drag && !drag.pointer) { finish(drag, true); return; }
    const at = find(key), col = at && columns[at.column], item = at && col?.items[at.index];
    if (!at || !col || item === undefined) return;
    lists().forEach((l) => notePlaces(l));
    setDrag({ key, from: at, to: at, pointer: false });
    announce(L.kanbanGrabbed(getLabel(item), col.title, at.index + 1, col.items.length));
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!drag || drag.pointer || !from || e.defaultPrevented || isComposing(e) || modified(e)) return;
    const k = e.key, back = rtl() ? 'ArrowRight' : 'ArrowLeft', on = rtl() ? 'ArrowLeft' : 'ArrowRight';
    let to = drag.to;
    const last = (c: number) => sizeAt({ column: c, index: 0 }, true) - 1;
    if (k === 'ArrowUp') to = { ...to, index: Math.max(0, to.index - 1) };
    else if (k === 'ArrowDown') to = { ...to, index: Math.min(last(to.column), to.index + 1) };
    else if (k === back && to.column > 0) to = { column: to.column - 1, index: Math.min(to.index, last(to.column - 1)) };
    else if (k === on && to.column < columns.length - 1) to = { column: to.column + 1, index: Math.min(to.index, last(to.column + 1)) };
    else if (k === 'Home') to = { ...to, index: 0 };
    else if (k === 'End') to = { ...to, index: last(to.column) };
    else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(drag, false); setRefocus(drag.key); return; }   // back in its first column, it's a new element: focus follows
    else if (k === 'Tab') {
      // Leaving it drops it where it stands. Rendered first, so Tab goes on from its new place.
      flushSync(() => finish(drag, true));
      const h = handles.current.get(drag.key);
      if (h && document.activeElement !== h) h.focus({ preventScroll: true });
      return;
    }
    else if (k !== back && k !== on) return;
    e.preventDefault();
    const item = columns[from.column]?.items[from.index], col = columns[to.column];
    if ((to.column !== drag.to.column || to.index !== drag.to.index) && item !== undefined && col) {
      // Up or down as it's still on its way from another column, it flies on from where it shows.
      if (to.column !== drag.to.column || flying === drag.key) fly(drag.key);
      setDrag({ ...drag, to });
      announce(L.kanbanMoved(getLabel(item), col.title, to.index + 1, sizeAt(to, true)));
    }
  };
  // Focus leaving a picked-up card (a click elsewhere) drops it where it stands; only Escape puts it back. Checked a frame later: a move refocuses it first.
  const onBlur = () => requestAnimationFrame(() => {
    const d = current.current;
    if (d && !d.pointer && handles.current.get(d.key) !== document.activeElement) finish(d, true);
  });
  // every render: a keyboard move re-renders the cards; nothing is read unless a card is being moved by keyboard.
  useIsoLayoutEffect(() => {
    const key = drag && !drag.pointer ? drag.key : refocus;
    if (key == null) return;
    const h = handles.current.get(key);
    if (h && document.activeElement !== h) h.focus({ preventScroll: true });
    if (h && typeof h.scrollIntoView === 'function' && (drag ? drag.to !== drag.from : true)) {
      // A card on its way to its slot is out of the column's flow: the slot is what has to be in view.
      const li = h.closest('li')!, slot = li.previousElementSibling;
      (slot && slot.classList.contains('srp-kanban__slot') ? slot : li).scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    if (refocus != null && !drag) setRefocus(null);
  });

  // "Move to…": the card goes to the end of the chosen column.
  const moveTo = (key: string | number, column: number) => {
    lists().forEach((l) => notePlaces(l));
    fly(key);
    commit(key, { column, index: columns[column]?.items.length ?? 0 });
    setRefocus(key);
  };

  // Pointer: press a handle (or, with dragFrom="item", the card) and move a few pixels to drag; the card follows the pointer over the columns.
  // The card's size when it was pressed: the floating card keeps it, and the slot holding its place takes it.
  const liftSize = React.useRef({ width: 0, height: 0 });
  // A board disabled while a card is carried, or while a finger rests on one, ends the drag: nothing is dropped. A
  // hold picks its card up later, so it reads the latest disabled.
  const latest = useLatest({ columns, find, finish, disabled: props.disabled });
  React.useEffect(() => { if (props.disabled) cancel(); }, [props.disabled, cancel]);
  const onPointerDown = (key: string | number, e: { pointerId: number; pointerType?: string; button: number; clientX: number; clientY: number }, row: HTMLElement, held?: boolean) => {
    draggedRef.current = false;
    if (latest.current.disabled || e.button !== 0) return;
    const box = row.getBoundingClientRect();
    liftSize.current = { width: box.width, height: box.height };
    if (board.current) board.current.style.setProperty('--srp-kanban-slot', box.height + 'px');
    const placeAt = (p: HandlePointer): Drag | undefined => {
      const at = latest.current.find(p.key);
      if (!at) return undefined;
      // Another card picked up from the keyboard is dropped where it stands as this one is dragged.
      const picked = current.current;
      if (picked && !picked.pointer && picked.key !== p.key) latest.current.finish(picked, true);
      // The column: the one whose box the pointer is across from, or the nearest one.
      const ls = lists();
      let column = 0, best = Infinity;
      ls.forEach((l, c) => {
        const b = l.getBoundingClientRect(), d = p.x < b.left ? b.left - p.x : p.x > b.right ? p.x - b.right : 0;
        if (d < best) { best = d; column = c; }
      });
      // The place in it: how many of its other cards have their middle above the dragged card's middle.
      const self = cardOf(p.key);
      const middle = p.y - p.gy + (self ? self.getBoundingClientRect().height / 2 : 0);
      let index = 0;
      const list = ls[column];
      if (list) for (const li of list.children as HTMLCollectionOf<HTMLElement>) {
        if (li === self || !li.dataset.key) continue;
        const b = li.getBoundingClientRect();
        if (b.top + b.height / 2 < middle) index++;
      }
      // Only a new place re-renders the board: most moves stay in the same one, and the card itself follows the
      // pointer through its transform, not through state (GR239: every move re-rendered every card).
      const d = current.current;
      if (d && d.pointer && d.key === p.key && d.to.column === column && d.to.index === index && d.from.column === at.column && d.from.index === at.index) return d;
      if (!d) ls.forEach((l) => notePlaces(l));
      setFlying(null);
      const next = { key: p.key, from: at, to: { column, index }, pointer: true };
      setDrag(next);
      return next;
    };
    begin(key, e, row, {
      axis: 'both',
      place: (p) => { placeAt(p); followRef.current(); },
      // Near an edge of the board (sideways) or of the column under the pointer (up and down), it scrolls that way,
      // faster the closer the pointer is.
      scroll: (p) => {
        const d = current.current, col = d ? lists()[d.to.column] : undefined;
        let scrolled = false;
        if (board.current) { const b = board.current.getBoundingClientRect(); scrolled = edgeScroll(board.current, true, p.x, b.left, b.right); }
        if (col) { const b = col.getBoundingClientRect(); scrolled = edgeScroll(col, false, p.y, b.top, b.bottom) || scrolled; }
        return scrolled;
      },
      end: (p, cancel) => { const d = placeAt(p) || current.current; if (d && d.pointer) latest.current.finish(d, !cancel); },
    }, held);
  };
  // The dragged card sits under the pointer, wherever the board has placed it: after each render that moves it, and
  // on each pointer move or scroll that doesn't (those leave the board's state alone).
  // Only the dragged card is moved, so only it (and the one moved last, if another) is touched, not every card.
  const moved = React.useRef<HTMLElement | null>(null);
  const putDown = (li: HTMLElement) => { li.style.transform = ''; li.style.inlineSize = ''; delete li.dataset.lifted; delete li.dataset.flying; };
  const follow = () => {
    const p = pointerRef.current, d = current.current;
    const li = p && p.moved && d && d.pointer ? cardOf(d.key) : null;
    if (moved.current && moved.current !== li) putDown(moved.current);
    moved.current = li;
    if (li && p) {
      // Lifted out of its column (position: fixed, at its own width), so no column's scrolling list clips it.
      li.dataset.lifted = ''; li.style.inlineSize = liftSize.current.width + 'px';
      li.style.transform = '';
      const b = li.getBoundingClientRect();
      li.style.transform = 'translate(' + Math.round(p.x - p.gx - b.left) + 'px, ' + Math.round(p.y - p.gy - b.top) + 'px)';
    }
  };
  const followRef = useLatest(follow);
  // Picked up from the keyboard, the card can be dragged from anywhere on it, not only by its handle (by touch too:
  // its CSS takes touch-action then). Focus stays on the handle, so the card isn't dropped first. With dragFrom="item",
  // the mouse can take any card so, and a finger held on it (one that moves first scrolls the board).
  const press = useLatest((e: PointerEvent | MouseEvent) => {
    const d = current.current, li = e.target instanceof Element && !onControl(e.target) ? e.target.closest<HTMLElement>('li[data-key]') : null;
    if (!li || li.closest('.srp-kanban') !== board.current || e.defaultPrevented) return;
    if (d && !d.pointer && li.dataset.key === String(d.key)) {
      if (e.type === 'mousedown') e.preventDefault();
      else onPointerDown(d.key, e as PointerEvent, li);
    } else if (props.dragFrom === 'item' && e.type === 'pointerdown' && !props.disabled) {
      const it = columns.flatMap((col) => col.items).find((x) => String(getKey(x)) === li.dataset.key), p = e as PointerEvent;
      if (it === undefined) return;
      if (p.pointerType === 'mouse') onPointerDown(getKey(it), p, li); else hold(p, (at) => onPointerDown(getKey(it), at, li, true));
    }
  });
  React.useEffect(() => {
    const b = board.current;
    if (!b) return;
    const on = (e: PointerEvent | MouseEvent) => press.current(e);
    b.addEventListener('pointerdown', on); b.addEventListener('mousedown', on);
    if (props.dragFrom === 'item') b.addEventListener('touchmove', keepStill, { passive: false });
    return () => { b.removeEventListener('pointerdown', on); b.removeEventListener('mousedown', on); b.removeEventListener('touchmove', keepStill); };
  }, [press, keepStill, props.dragFrom]);
  // every render: a render moves the cards; outside a drag it only clears a transform left behind.
  useIsoLayoutEffect(() => { follow(); });

  // The flying card, from where it showed to its slot. The board draws it again only when it's there: the slot goes, and the card is
  // back in its column.
  const landed = React.useRef<HTMLElement | null>(null);
  // every render: only a new flight does anything.
  useIsoLayoutEffect(() => {
    const from = flight.current, li = flying == null ? null : cardOf(flying), slot = li && li.previousElementSibling;
    if (landed.current && landed.current !== li) { putDown(landed.current); landed.current = null; }
    if (!from) return;
    flight.current = null;
    if (!li || !slot) return;
    landed.current = li;
    putDown(li);
    li.dataset.lifted = '';
    li.style.inlineSize = slot.getBoundingClientRect().width + 'px';
    const b = li.getBoundingClientRect(), to = slot.getBoundingClientRect();
    const place = (r: DOMRect) => { li.style.transform = 'translate(' + Math.round(r.left - b.left) + 'px, ' + Math.round(r.top - b.top) + 'px)'; };
    place(from);
    reflow(li);
    li.dataset.flying = '';
    place(to);
    // Over when its transition is (at once when it has none), unless it was sent on somewhere else meanwhile.
    const runs = li.getAnimations();
    void Promise.allSettled(runs.map((a) => a.finished)).then(() => { if (li.isConnected && landed.current === li && !li.getAnimations().some((a) => a.playState === 'running' && !runs.includes(a))) setFlying(null); });
  });

  // The other cards of each column glide to their new places while a card moves, and as it lands. After the flight, which
  // takes the card out of its column: counted there beside its slot, it pushed every card below it a place down.
  const gliding = React.useRef(false);
  // every render: nothing is read unless a card is moving, or has just been put down.
  useIsoLayoutEffect(() => {
    const on = !!drag || flying != null;
    if (on || gliding.current) lists().forEach((l) => glide(l, drag && drag.pointer ? String(drag.key) : flying != null ? String(flying) : null));
    gliding.current = on;
  });

  const api = useLatest<KanbanCardApi>({
    click: onClick, keyDown: onKeyDown, blur: onBlur, pointerDown: onPointerDown, moveTo,
    handle: (key, n) => { if (n) handles.current.set(key, n); else handles.current.delete(key); },
  });
  // The "Move to…" columns, kept the same while their ids and titles are, so a drop doesn't redraw every card's menu.
  const [kept, setKept] = React.useState(() => columns.map((c) => ({ id: c.id, title: c.title })));
  let targets = kept;
  if (kept.length !== columns.length || columns.some((c, i) => c.id !== kept[i]?.id || c.title !== kept[i]?.title)) {
    targets = columns.map((c) => ({ id: c.id, title: c.title }));
    setKept(targets);
  }

  // Under a strict CSP the server's style attributes are ignored, such as a board's own --kanban-column-width (serverStyles).
  const mergedRef = useServerStyles(useMergedRef(ref, (n) => { board.current = n; }));
  // Placeholders only for the first load: cards already shown stay while new ones load.
  const loading = props.loading && columns.every((c) => !c.items.length) ? (props.loadingLabel || L.loading) : null;
  const off = props.disabled || loading != null;
  // Disabled, loading or with no cards at all, nothing inside takes focus, so the board does: keyboard people can still
  // scroll a wide one.
  const stop = off || columns.every((c) => !c.items.length);
  return (<>
    <div tabIndex={stop ? 0 : undefined} aria-busy={props.loading || undefined} {...rest} ref={mergedRef} role={rest.role ?? 'group'}
      className={cn('srp-kanban', drag && 'srp-kanban--moving', props.disabled && 'srp-kanban--disabled', props.className)} data-component="kanban"
      data-drag-from={props.dragFrom === 'item' && !off ? 'item' : undefined} data-carrying={drag && drag.pointer ? '' : undefined}>
      {shown.map((col, c) => {
        const count = columns[c]?.items.length ?? 0, over = col.limit != null && count > col.limit, titleId = base + '-col-' + c;
        return (
          <section key={col.id} className={cn('srp-kanban__column', over && 'srp-kanban__column--over')} aria-labelledby={titleId} data-column={col.id}>
            <div className="srp-kanban__header">
              {col.icon ? <span className="srp-kanban__status" aria-hidden="true">{col.icon}</span> : null}
              <H className="srp-kanban__title" id={titleId}>{col.title}</H>
              <span className={cn('srp-kanban__count', over && 'srp-kanban__count--over')} data-over={over ? '' : undefined}>
                {over ? <Icon icon={icons.Warning} /> : null}
                {loading != null ? null : col.limit == null ? displayNumber(count, locale) : L.kanbanCount(displayNumber(count, locale), displayNumber(col.limit, locale))}
                {over ? <span className="srp-kanban__over">{L.kanbanOverLimit}</span> : null}
              </span>
            </div>
            <ul role="list" className="srp-kanban__cards" aria-labelledby={titleId}>
              {loading != null ? <KanbanLoadingCards label={c === 0 ? loading : ''} /> : col.items.flatMap((it, index) => {
                const key = getKey(it), dragging = !!drag && drag.key === key;
                const card = <KanbanCard key={key} item={it} itemKey={key} name={getLabel(it)} column={col.id} c={c} index={index}
                  dragging={dragging} pressed={dragging && !drag.pointer} disabled={!!props.disabled} targets={targets}
                  renderCard={props.renderCard} labels={L} hint={base + '-hint'} api={api} />;
                // Dragged by the pointer, the card floats above the board and a dashed slot its size holds its place.
                // On its way there by itself, the slot is only the room it takes.
                return (dragging && drag.pointer) || key === flying ? [<li key="srp-slot" className="srp-kanban__slot" data-flying={key === flying ? '' : undefined} aria-hidden="true" />, card] : [card];
              })}
              {loading != null || col.items.length ? null : <li className="srp-kanban__empty">{L.kanbanEmpty}</li>}
            </ul>
          </section>
        );
      })}
    </div>
    {off ? null : <span hidden id={base + '-hint'}>{L.kanbanInstructions}</span>}
  </>);
}

/* Kanban: a board of columns of cards. A card moves by dragging its handle, by keyboard (Space or Enter on the handle
   picks it up, Up and Down move it within its column, Left and Right to the next column in reading order, Home and
   End to the top and bottom, Space or Enter drops it, as leaving it does, and Escape puts it back), or with its "Move to…" menu, the
   single-pointer way (WCAG 2.5.7). Each step is said ("Fix login, Done, position 2 of 5"). Nothing is reported until
   a drop (onMove), so a canceled move changes nothing. The board scrolls sideways in its own box, and a drag near an
   edge scrolls the board or the column. */
/** A board of columns of cards that people move by dragging, by keyboard or from a "Move to…" menu, with every move announced.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const Kanban = /* @__PURE__ */ named('Kanban', KanbanRender) as <T>(props: KanbanProps<T> & { ref?: React.Ref<HTMLDivElement> | undefined }) => React.ReactElement;
