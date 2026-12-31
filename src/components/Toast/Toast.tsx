'use client';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn, oneOf, useIsoLayoutEffect, useMergedRef, hasContent } from '../../internal/cn';
import { reducedMotion } from '../../internal/mediaList';
import { toMs } from '../../internal/cssTime';
import { announce, ensureAnnouncer } from '../../internal/announce';
import { warnOnce } from '../../internal/warn';
import { Icon } from '../Icon/Icon';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { named } from '../../internal/component';
import { useLocale, useSettings } from '../../internal/provider';
import { displayNumber } from '../../internal/numbers';
import { onModalChange, topModal } from '../../internal/layers';
import { settleTime, speed, track, type Samples } from '../../internal/fling';
import * as icons from '../../material/builtin';
import type { IconData } from '../../material/types';
import { en as ownWords } from './labels';
import { repeatQuiet } from '../../internal/timing';
import { deepActive } from '../../internal/root';
import { pageShared } from '../../internal/pageShared';
import { isApple } from '../../internal/keys';

export type ToastTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
/** Where a Toaster shows its toasts. 'top' and 'bottom' are centered, as a Placement spells the middle. */
export type ToasterPlacement = 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';

export interface ToastOptions {
  /** The main line. */
  title: React.ReactNode;
  /** A muted line under it. */
  description?: React.ReactNode | undefined;
  /** 'neutral' (default, no icon), 'info', 'success', 'warning' or 'danger': an icon in the tone's color. */
  tone?: ToastTone | undefined;
  /** One button in the toast, such as Undo. Choosing it also closes the toast. */
  action?: ({ label: string; onClick: () => void }) | undefined;
  /** Milliseconds before it goes. Default: the Toaster's duration, 5000 unless set. 0 keeps it, as autoDismiss false does. The time stops while it's hovered or focused, or the window is in the background. */
  duration?: number | undefined;
  /** Whether it goes by itself after its duration. Default: the Toaster's autoDismiss, true unless set, with an action
   *  too (its time stops while it's hovered or focused, and F8 reaches it). false keeps it until it's closed: for a
   *  message someone has to act on, such as a failed upload with Retry. */
  autoDismiss?: boolean | undefined;
  /** What screen readers announce. Default: the title and description, when they're text. */
  announcement?: string | undefined;
  /** Reuse an id to replace a toast that's showing (say, "Saving…" → "Saved"). */
  id?: string | undefined;
}

interface Item extends ToastOptions { id: string; tone: ToastTone; count: number }
type Listener = (items: Item[]) => void;
// The toast queue, kept once per page (pageShared): toast() from a second copy of the package on the page (two
// versions, or two apps built apart) shows in the same Toaster, and the newest Toaster of either copy shows them all.
// Beside it, what each mounted Toaster sets (words: the F8 hint, said once; how a repeat count is said; the Undo
// button's word), the timers of repeats, NotificationCenter's
// useToastHistory hooks (watchers, told of each toast as it's shown, replaced or repeated) and what an undo toast does
// when it closes without Undo (onClose: toast.undo's commit, by id) or when Undo is chosen (undos: its onUndo, by id,
// for Ctrl+Z or ⌘Z).
// module state: the browser's toast queue. toast() is for event handlers, and a Toaster starts empty on a server (its
// list fills from the queue after mounting), so a toast() called during a server render never reaches another request's HTML.
// Each mounted Toaster's words, oldest first: the newest one shows the toasts, so its words are the ones used, and
// when it goes the one before it takes over with its own (Gemini, 25 December, BUG-012).
interface ToasterWords { hint: string; repeated: ((count: number) => string) | null; undoWord: string }
const words = (): ToasterWords | undefined => page.words[page.words.length - 1];
const page = /* @__PURE__ */ pageShared('toast@1', () => ({
  items: [] as Item[], listeners: new Set<Listener>(), next: 0,
  hinted: false, words: [] as ToasterWords[],
  repeatTimers: new Map<string, ReturnType<typeof setTimeout>>(),
  watchers: new Set<(t: ShownToast) => void>(),
  onClose: new Map<string, () => void>(),
  undos: new Map<string, () => void>(),
}));
// Only the newest mounted Toaster shows the toasts, so two (one in a layout and one on a page, say) don't show each
// toast twice; when it unmounts, the one before it takes them over.
const emit = () => { let left = page.listeners.size; page.listeners.forEach((l) => l(--left ? [] : page.items)); };
const text = (n: React.ReactNode) => (typeof n === 'string' || typeof n === 'number' ? String(n) : '');
// Words that can be compared: none, or text. Two descriptions made of elements can't be, so they never count as the same.
const plain = (n: React.ReactNode) => n == null || n === false || typeof n === 'string' || typeof n === 'number';
const TONES: readonly ToastTone[] = ['neutral', 'info', 'success', 'warning', 'danger'];
// The key that moves focus to the newest toast and back (as in Radix), and the hint the first toast with an action
// adds to what's announced, in the Toaster's words.
const HOTKEY = 'F8';
// A repeat is said once the burst stops (a second without another), with the count in the Toaster's words.
// A toast as useToastHistory records it.
interface ShownToast { id: string; title: React.ReactNode; description?: React.ReactNode; tone: ToastTone; count: number }
/** For useToastHistory: calls fn with each toast as it's shown, replaced or repeated, and returns the way to stop. */
export function watchToasts(fn: (t: ShownToast) => void): () => void { page.watchers.add(fn); return () => { page.watchers.delete(fn); }; }
const tell = (t: Item) => page.watchers.forEach((w) => w({ id: t.id, title: t.title, description: t.description, tone: t.tone, count: t.count }));
const said = (o: ToastOptions) => (o.announcement != null ? o.announcement : [text(o.title), text(o.description)].filter(Boolean).join('. '));

/** Shows a toast in the page's <Toaster> and returns its id. */
function show(options: ToastOptions | string): string {
  const o: ToastOptions = typeof options === 'string' ? { title: options } : options;
  const tone = oneOf(TONES, o.tone, 'neutral');
  // The same message again (same words and tone, no id, no action), such as "Network error" in a burst: one toast
  // with a count ("×12") whose time starts over. It's said when it first shows, and once more with the count when
  // the burst stops, so screen reader users hear that it happened again without hearing it twelve times.
  const same = o.id || o.action ? -1 : page.items.findIndex((x) => !x.action && x.tone === tone && text(x.title) !== '' && text(x.title) === text(o.title) && plain(x.description) && plain(o.description) && text(x.description) === text(o.description));
  const was = page.items[same];
  if (was) {
    const again = Object.assign({}, was, { count: was.count + 1 });
    page.items = page.items.map((x, i) => (i === same ? again : x));
    emit();
    tell(again);
    const rid = again.id;
    const wait = page.repeatTimers.get(rid);
    if (wait) clearTimeout(wait);
    page.repeatTimers.set(rid, setTimeout(() => {
      page.repeatTimers.delete(rid);
      const now = page.items.find((x) => x.id === rid), say = now ? said(now) : '';
      const again = words()?.repeated;
      if (now && say && again) announce(say + '. ' + again(now.count) + '.', { assertive: now.tone === 'danger' });
    }, repeatQuiet));
    return rid;
  }
  const id = o.id || 'srp-toast-' + ++page.next;
  const item: Item = Object.assign({}, o, { id: id, tone: tone, count: 1 });
  const at = page.items.findIndex((x) => x.id === id);
  // A toast that replaces an undo toast takes its Undo away: that action is done for good now, as undo() does.
  const before = at >= 0 ? page.onClose.get(id) : undefined;
  if (before) { page.onClose.delete(id); before(); }
  page.items = at >= 0 ? page.items.map((x, i) => (i === at ? item : x)) : page.items.concat(item);
  emit();
  tell(item);
  let say = said(o);
  const hint = words()?.hint;
  if (say && o.action && hint && !page.hinted) { say += '. ' + hint; page.hinted = true; }
  if (say) announce(say, { assertive: item.tone === 'danger' });   // an error interrupts; the rest wait their turn
  return id;
}
/** Closes one toast, or every toast with no id. */
function dismiss(id?: string): void {
  const gone = id == null ? page.items : page.items.filter((x) => x.id === id);
  page.items = id == null ? [] : page.items.filter((x) => x.id !== id);
  emit();
  for (const x of gone) { const then = page.onClose.get(x.id); if (then) { page.onClose.delete(x.id); then(); } }
}
/** What a toast.promise step shows: options, the text alone, or a function of the result (or the error) that returns either. */
export type ToastMessage<A> = ToastOptions | string | ((arg: A) => ToastOptions | string);
export interface ToastPromiseMessages<T> {
  /** While it's pending: neutral, and it stays until the promise settles. */
  loading: ToastOptions | string;
  /** Once it resolves, replacing the loading toast; success tone. A function gets the value. */
  success: ToastMessage<T>;
  /** Once it rejects, replacing the loading toast; danger tone, said at once. A function gets the reason. */
  error: ToastMessage<unknown>;
}
const asOptions = (m: ToastOptions | string): ToastOptions => (typeof m === 'string' ? { title: m } : m);
/* toast.promise: "Saving…" while the promise is pending, then "Saved" or "Couldn't save" in its place (the same id),
   in the success or danger tone unless the message says otherwise, with the normal duration. Returns the promise
   itself, so the caller still awaits it and handles its rejection. */
function promise<T>(work: Promise<T> | (() => Promise<T>), messages: ToastPromiseMessages<T>): Promise<T> {
  const p = typeof work === 'function' ? work() : work;
  // Its own id, so a second promise with the same words gets its own toast rather than a count on this one.
  const id = 'srp-toast-' + ++page.next;
  show(Object.assign({ autoDismiss: false }, asOptions(messages.loading), { id: id }));
  // A message function that throws (GR234) mustn't leave "Saving…" up for good or reject where no one catches it: a
  // throwing success message shows the error message for what it threw; a throwing error message closes the toast.
  // Either way development warns, so the bug in the message function is still seen.
  const settle = <A,>(m: ToastMessage<A>, arg: A, tone: ToastTone): void => {
    let o: ToastOptions;
    try { o = asOptions(typeof m === 'function' ? m(arg) : m); } catch (thrown) {
      if (process.env.NODE_ENV !== 'production') warnOnce('toast-promise-threw', 'toast.promise: the ' + (tone === 'success' ? 'success' : 'error') + ' message threw (' + String(thrown) + '), so ' + (tone === 'success' ? 'the error message shows instead.' : 'the toast closes.'));
      if (tone === 'success') settle(messages.error, thrown, 'danger'); else dismiss(id);
      return;
    }
    show(Object.assign({}, o, { tone: o.tone ?? tone, id: id }));   // tone: undefined keeps the default, as leaving it out does
  };
  p.then((v) => settle(messages.success, v, 'success'), (e: unknown) => settle(messages.error, e, 'danger'));
  return p;
}
export interface ToastUndoOptions extends Omit<ToastOptions, 'action'> {
  /** Does the action for good. It runs once, when the toast closes without Undo: its time runs out, it's closed, or
   *  the page is left. */
  commit: () => void;
  /** Runs instead of commit when Undo is chosen: show things as they were. */
  onUndo?: (() => void) | undefined;
  /** The button's text. Default: "Undo" (labels.undo). */
  undoLabel?: string | undefined;
}
/* toast.undo: the undo pattern. The action looks done at once (the item is gone from the list), and a toast says so
   with an Undo button; the action is done for good (commit) only when the toast closes without Undo, or when the
   page is left (pagehide), so nothing is lost and nothing needs a "Are you sure?" first. Undo runs onUndo instead.
   Either runs once. Its time follows autoDismiss and duration like any toast's, the Toaster's unless it sets its own,
   so an app that keeps toasts until they're closed (WCAG 2.2.1) keeps this one too, rather than committing after 5 s
   (GR223). */
function undo(options: ToastUndoOptions): string {
  const { commit, onUndo, undoLabel, ...rest } = options;
  // A new undo toast with the id of one still open replaces it: the first one's action is done for good now, as its
  // Undo is gone, rather than lost.
  const prev = rest.id != null ? page.onClose.get(rest.id) : undefined;
  if (prev) { page.onClose.delete(rest.id!); prev(); }
  let settled = false;
  // Leaving commits, since the page may never come back. If it does come back from the back/forward cache, the
  // toast is still there but its Undo can no longer undo anything, so it goes (FEC5).
  // Only this toast: one that took its id meanwhile is another action, with its own Undo.
  const returned = (e: PageTransitionEvent) => { window.removeEventListener('pageshow', returned); if (e.persisted && item && page.items.includes(item)) dismiss(id); };
  const once = (f?: () => void, leaving?: boolean) => () => {
    if (settled) return;
    settled = true;
    page.undos.delete(id);
    window.removeEventListener('pagehide', left);
    if (leaving) window.addEventListener('pageshow', returned);
    if (f) f();
  };
  const keep = once(commit), back = once(onUndo), left = once(commit, true);
  const id = show(Object.assign({}, rest, { action: { label: undoLabel || words()?.undoWord || ownWords.undo, onClick: back } }));
  const item = page.items.find((x) => x.id === id);
  page.onClose.set(id, keep);
  page.undos.set(id, back);
  window.addEventListener('pagehide', left);
  unseen();
  return id;
}
/* An undo toast that no Toaster shows (none is mounted, or the last one unmounted, as a page's own does when it's
   left) can never be undone: its action is done for good, a moment later, so a Toaster mounting in the same commit
   (or React's development remount) still takes it. Warns in development. */
// module state: the browser's one pending check of the toast queue above; toast() runs in event handlers, not on a server.
let unseenTimer: ReturnType<typeof setTimeout> | undefined;
function unseen() {
  clearTimeout(unseenTimer);
  unseenTimer = setTimeout(() => {
    if (page.listeners.size || !page.onClose.size) return;
    if (process.env.NODE_ENV !== 'production') warnOnce('toast-undo-no-toaster', "toast.undo: no Toaster is mounted, so its Undo can't be seen and the action was done for good. Render one Toaster, once, near the root.");
    for (const id of [...page.onClose.keys()]) dismiss(id);
  }, 0);
}
/** Shows a toast in the page's <Toaster> and returns its id; toast.dismiss(id) closes it, toast.promise(p, { loading, success, error }) follows a promise, and toast.undo({ title, commit, onUndo }) does an action for good only if Undo isn't chosen. */
export const toast = /* @__PURE__ */ Object.assign(show, { dismiss, promise, undo });

export interface ToasterProps extends React.HTMLAttributes<HTMLElement> {
  /** Where toasts appear: 'bottom-end' (default), 'bottom-start', 'bottom', 'top-start', 'top' or 'top-end'. 'top' and 'bottom' are centered; start and end follow the text direction. */
  placement?: ToasterPlacement | undefined;
  /** The region's name for screen readers. Default: 'Notifications'. */
  'aria-label'?: string | undefined;
  /** The close button's name. Default: 'Dismiss'. */
  dismissLabel?: string | undefined;
  /** The most toasts shown at once; the newest show, and older ones wait under a "+2 more" line until there's room. Default: 3. */
  limit?: number | undefined;
  /** How long each toast stays, in milliseconds, unless it sets its own duration. Default: 5000. */
  duration?: number | undefined;
  /** Whether toasts go by themselves, unless one sets its own autoDismiss. Default: true. */
  autoDismiss?: boolean | undefined;
}

// The class each placement draws with: the centered ones keep their -center class.
const POSITIONS = ['top-start', 'top-center', 'top-end', 'bottom-start', 'bottom-center', 'bottom-end'] as const;
const ICONS: Record<ToastTone, IconData | null> = { neutral: null, info: icons.Info, success: icons.CheckCircle, warning: icons.Warning, danger: icons.Error };

// A field that edits text has its own undo, so Ctrl+Z or ⌘Z there undoes the typing, not a toast.undo.
const typing = (e: Element | null) => e instanceof HTMLElement && (e.isContentEditable || e instanceof HTMLTextAreaElement
  || (e instanceof HTMLInputElement && !/^(button|checkbox|radio|submit|reset|image|color|file|range)$/.test(e.type)));

function ToasterRender({ ref, ...props }: ToasterProps & React.RefAttributes<HTMLElement>): React.ReactElement {
  const sds = useSettings(ownWords);
  const { placement, dismissLabel, limit, duration, autoDismiss, className, ...rest } = props;
  // Empty at first, as on a server, where a toast() from another request could be in the queue; the effect reads it.
  const [list, setList] = React.useState<Item[]>([]);
  const self = React.useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(ref, (n) => { self.current = n; });
  // Where each toast was before the list changes, so the ones left glide to their new place (below).
  const before = React.useRef<Map<string, number> | null>(null);
  const snap = () => {
    const region = self.current;
    if (!region || before.current) return;
    before.current = new Map([...region.querySelectorAll<HTMLElement>(MOVES)].map((e) => [e.dataset.toast || 'more', e.getBoundingClientRect().top]));
  };
  // Toasts already there as the Toaster arrives (in its first effects) are shown from the first frame, not slid in.
  const [early, setEarly] = React.useState<ReadonlySet<string>>(() => new Set()), arriving = React.useRef(true);
  React.useEffect(() => {
    ensureAnnouncer(); page.hinted = false;
    if (process.env.NODE_ENV !== 'production' && page.listeners.size) warnOnce('toaster-twice', 'Toaster: another Toaster is already mounted, so only this newer one shows toasts. Render one Toaster, once, near the root.');
    const take: Listener = (l) => { snap(); if (arriving.current) setEarly((e) => new Set([...e, ...l.map((x) => x.id)])); setList(l); };
    arriving.current = true;
    page.listeners.add(take); emit();
    void Promise.resolve().then(() => { arriving.current = false; });
    return () => { page.listeners.delete(take); emit(); unseen(); };
  }, []);
  const pos = oneOf(POSITIONS, placement === 'top' || placement === 'bottom' ? `${placement}-center` as const : /-center$/.test(String(placement)) ? undefined : placement, 'bottom-end');
  // The F8 hint is set once the Toaster is in the page, not while rendering, and goes with it: with no Toaster, F8
  // does nothing, so a toast doesn't mention it.
  const shortcut = sds.labels.toastShortcut(HOTKEY);
  const times = sds.labels.toastRepeated, locale = useLocale();
  const undoText = sds.labels.undo;
  const mine = React.useRef<ToasterWords | null>(null);
  React.useEffect(() => {
    const w: ToasterWords = { hint: '', repeated: null, undoWord: '' };
    mine.current = w;
    page.words = page.words.concat(w);
    return () => { page.words = page.words.filter((x) => x !== w); mine.current = null; };
  }, []);
  React.useEffect(() => {
    const w = mine.current;
    if (!w) return;
    w.hint = shortcut; w.repeated = (n) => times(n, displayNumber(n, locale)); w.undoWord = undoText;
  }, [shortcut, times, locale, undoText]);
  const back = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    const away = () => { const b = back.current; back.current = null; if (b && b.isConnected) b.focus(); };
    const onKey = (e: KeyboardEvent) => {
      const region = self.current;
      if (!region || e.defaultPrevented) return;
      // Focus read through shadow roots, so a Toaster inside one (or a page field inside one) still counts (GR60).
      const active = deepActive(), inside = region.contains(active);
      // Undo where people expect it (Ctrl+Z, ⌘Z): the newest undo toast shown, one per press, as its Undo button does.
      // Shift is redo, which a toast can't do; a text field keeps its own undo; an app that handles the keys itself
      // (preventDefault) keeps them.
      if (e.key.toLowerCase() === 'z' && !e.altKey && !e.shiftKey && (isApple() ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey)) {
        if (typing(active)) return;
        const ids = [...region.querySelectorAll<HTMLElement>('[data-toast]:not([data-leaving])')].map((t) => t.dataset.toast!).filter((x) => page.undos.has(x));
        const id = ids[pos.startsWith('top') ? 0 : ids.length - 1];
        if (id == null) return;
        e.preventDefault();
        // As its Undo button: a toast that onUndo put in its place, under the same id, stays.
        const was = page.items.find((x) => x.id === id);
        page.undos.get(id)!();
        if (!was || page.items.includes(was)) dismiss(id);
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === HOTKEY) {
        const toasts = region.querySelectorAll<HTMLElement>('[data-toast]:not([data-leaving])');
        if (inside) { e.preventDefault(); away(); return; }
        if (!toasts.length) return;
        e.preventDefault();
        back.current = active as HTMLElement | null;
        // The newest one: last in the list, or first when the toasts stack downward from the top.
        toasts[pos.startsWith('top') ? 0 : toasts.length - 1]?.focus();
      } else if (e.key === 'Escape' && inside && back.current) { e.preventDefault(); away(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pos]);
  // A toast closing with keyboard focus in it (its ×, its action, toast.dismiss()) would drop focus on <body>: it
  // goes back where F8 came from, else to the toast next to it. held is the focused toast; a blur to nowhere that
  // leaves it in the page (a click on blank space) lets go of it, so a later close doesn't take focus. Closed with
  // the mouse (FO1), focus isn't moved: on the toast next to it, it would stop that one's time until a click elsewhere.
  const held = React.useRef<{ toast: HTMLElement; at: number; keys: boolean } | null>(null);
  const onFocus = (e: React.FocusEvent<HTMLElement>) => {
    if (rest.onFocus) rest.onFocus(e);
    const t = (e.target).closest<HTMLElement>('.srp-toast');
    if (t && self.current) held.current = { toast: t, at: [...self.current.querySelectorAll('[data-toast]:not([data-leaving])')].indexOf(t), keys: e.target.matches(':focus-visible') };
  };
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (rest.onPointerDown) rest.onPointerDown(e);
    if (held.current) held.current.keys = false;
  };
  const onBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (rest.onBlur) rest.onBlur(e);
    const h = held.current, to = e.relatedTarget as Node | null;
    if (to && self.current && !self.current.contains(to)) held.current = null;
    else if (!to && h) window.setTimeout(() => { if (held.current === h && h.toast.isConnected && !h.toast.contains(deepActive())) held.current = null; }, 0);
  };
  useIsoLayoutEffect(() => {
    const h = held.current, region = self.current;
    // A toast fading out (data-leaving, inert) is gone as far as focus goes.
    if (!h || (h.toast.isConnected && !h.toast.hasAttribute('data-leaving')) || !region) return;
    held.current = null;
    if (!h.keys) return;
    const now = deepActive();
    if (now && now !== document.body && now.isConnected && !h.toast.contains(now)) return;
    const b = back.current, toasts = region.querySelectorAll<HTMLElement>('[data-toast]:not([data-leaving])');
    if (b && b.isConnected) { back.current = null; b.focus(); }
    else toasts[Math.min(h.at, toasts.length - 1)]?.focus();
  }, [list]);
  // The newest few show; the rest wait (their time hasn't started) and come back as those close. A burst can't
  // push the stack past the screen's edge.
  // On a short screen (a phone in landscape) fewer fit: room is how many do, found below; a new size tries all again.
  const [room, setRoom] = React.useState(Infinity);
  // A toast going makes room: all may fit again (a tall one closed), so all are tried again, as after a resize.
  const [had, setHad] = React.useState(list.length);
  if (had !== list.length) { setHad(list.length); if (list.length < had && room !== Infinity) setRoom(Infinity); }
  React.useEffect(() => {
    const all = () => setRoom(Infinity);
    window.addEventListener('resize', all);
    return () => window.removeEventListener('resize', all);
  }, []);
  const max = Math.max(1, Math.min(room, Math.floor(limit != null && limit > 0 ? limit : 3)));
  const shown = list.slice(-max), waiting = list.length - shown.length;
  // The waiting line fades in and out (FO1), and glides with the toasts; once gone, it fades out with its last words.
  const [moreWas, setMoreWas] = React.useState({ waiting: 0, words: '' });
  const words = waiting > 0 ? sds.labels.moreToasts(waiting, displayNumber(waiting, locale)) : moreWas.words;
  if (waiting !== moreWas.waiting || (waiting > 0 && words !== moreWas.words)) setMoreWas({ waiting: waiting, words: waiting > 0 ? words : moreWas.words });
  const moreRef = React.useRef<HTMLLIElement | null>(null);
  const moreLeaving = waiting === 0 && words !== '';
  useIsoLayoutEffect(() => {
    const e = moreRef.current;
    if (!moreLeaving || !e) return;
    const runs = typeof e.getAnimations === 'function' ? e.getAnimations().filter((a) => a.id !== 'srp-toast-move') : [];
    const end = () => { snap(); setMoreWas((m) => (m.waiting ? m : { waiting: 0, words: '' })); };
    if (!runs.length) { end(); return; }
    let on = true;
    void Promise.all(runs.map((a) => a.finished.catch(() => {}))).then(() => { if (on) end(); });
    return () => { on = false; };
  }, [moreLeaving]);
  // Only toasts there as the Toaster arrived waiting: there from the first frame, like them.
  const moreInstant = list.slice(0, waiting).every((x) => early.has(x.id));
  const more = words ? <li key="more" ref={moreRef} className="srp-toaster__more" data-leaving={moreLeaving ? '' : undefined} data-instant={moreInstant ? '' : undefined} aria-hidden={moreLeaving || undefined}>{words}</li> : null;
  const ordered = pos.startsWith('top') ? shown.slice().reverse() : shown;   // newest nearest the edge, the waiting line farthest
  // Closed toasts stay where they were, fading out (DZ1), until their transitions end; one shown again comes back.
  // Each goes back after the toast it followed (FO1), not at its old index, which with toasts arriving above it
  // put it ahead of that one: React moved the other one's <li>, and it faded in again and slid past. One pushed
  // into the waiting line (queued) folds toward the line rather than leaving by its edge.
  const [gone, setGone] = React.useState<Array<{ item: Item; at: number; after: string | null; queued: boolean }>>([]);
  const [last, setLast] = React.useState<Item[]>([]);
  const key = ordered.map((t) => t.id).join(' ');
  // Kept as they were last shown, so one that closes fades out with what it said last, not what it first said.
  if (ordered.length !== last.length || ordered.some((t, i) => t !== last[i])) {
    if (key !== last.map((t) => t.id).join(' ')) {
      const ids = new Set(ordered.map((t) => t.id)), held = new Set(list.map((t) => t.id));
      setGone(gone.filter((g) => !ids.has(g.item.id)).concat(last.flatMap((t, at) => (ids.has(t.id) ? [] : [{ item: t, at, after: last[at - 1]?.id ?? null, queued: held.has(t.id) }]))));
    }
    setLast(ordered);
  }
  const rows: Array<{ item: Item; leaving: false | 'closed' | 'queued' }> = ordered.map((t) => ({ item: t, leaving: false }));
  for (const g of gone) {
    const i = g.after == null ? -1 : rows.findIndex((r) => r.item.id === g.after);
    rows.splice(g.after == null ? 0 : i >= 0 ? i + 1 : Math.min(g.at, rows.length), 0, { item: g.item, leaving: g.queued ? 'queued' : 'closed' });
  }
  // How long each toast that has been seen has left (FO1). One pushed into the waiting line keeps its time running
  // there and comes back with what's left, so they still go in the order they came; one never shown waits paused.
  const [clocks] = React.useState(() => new Map<string, Clock>());
  React.useEffect(() => {
    const ids = new Set(list.map((t) => t.id));
    for (const id of clocks.keys()) if (!ids.has(id)) clocks.delete(id);
    const run = list.slice(0, waiting).flatMap((t) => {
      const c = clocks.get(t.id);
      if (!c || c.item !== t || !(c.left > 0)) return [];
      c.since = Date.now();
      return [{ c, timer: window.setTimeout(() => toast.dismiss(t.id), c.left) }];
    });
    return () => { for (const r of run) { window.clearTimeout(r.timer); r.c.left = timeLeft(r.c); r.c.since = null; } };
  }, [list, waiting, clocks]);
  const done = React.useCallback((id: string) => { snap(); setGone((l) => l.filter((g) => g.item.id !== id)); }, []);
  // The toasts left glide to their new place over --srp-toast-move (FLIP), from wherever they are (a glide that's
  // still running included); with reduced motion they move at once.
  // every render: a count or a replaced message can change a toast's height too, and it only acts after a snap.
  useIsoLayoutEffect(() => {
    const was = before.current, region = self.current;
    before.current = null;
    if (!was || !region || reducedMotion(region)) return;
    // toMs: a custom property keeps the text it was given, and a minified stylesheet says .2s where the tokens say 200ms.
    const cs = getComputedStyle(region), ms = toMs(cs.getPropertyValue('--srp-toast-move'));
    if (!ms) return;
    for (const e of region.querySelectorAll<HTMLElement>(MOVES)) {
      const from = was.get(e.dataset.toast || 'more');
      if (from == null || typeof e.animate !== 'function') continue;
      for (const a of e.getAnimations()) if (a.id === 'srp-toast-move') a.cancel();
      const dy = from - e.getBoundingClientRect().top;
      if (Math.abs(dy) < 0.5) continue;
      // One flicked away is on its way out sideways (its own translate, set by the swipe): it keeps the height it was
      // let go at, moved by its top, so it leaves straight sideways instead of sinking as the stack closes up.
      if (e.style.translate && e.hasAttribute('data-gone')) { e.style.top = parseFloat(e.style.top) + dy + 'px'; continue; }
      e.animate([{ translate: '0 ' + dy + 'px' }, { translate: '0 0' }], { duration: ms, easing: cs.getPropertyValue('--srp-toast-move-ease').trim() || 'ease', id: 'srp-toast-move', composite: e.style.translate ? 'add' : 'replace' });   // add: one still under a finger
    }
  });
  // The stack can't run past the far edge of the screen out of reach (GQ1b): when the toasts shown and the waiting
  // line are taller than the screen less the Toaster's offset at both ends, the oldest shown one waits too.
  // every render: a toast's height changes with its text and count, and the screen's with a resize.
  useIsoLayoutEffect(() => {
    const region = self.current;
    if (!region) return;
    const live = [...region.querySelectorAll<HTMLElement>('[data-toast]:not([data-leaving]), .srp-toaster__more:not([data-leaving])')];
    const toastsLive = live.filter((e) => e.hasAttribute('data-toast')).length;
    if (toastsLive < 2) return;
    const cs = getComputedStyle(region), gap = parseFloat(getComputedStyle(region.firstElementChild as Element).rowGap) || 0;
    const edge = parseFloat(pos.startsWith('top') ? cs.top : cs.bottom) || 0;
    const tall = live.reduce((h, e) => h + e.getBoundingClientRect().height, 0) + gap * (live.length - 1);
    if (tall > window.innerHeight - 2 * edge + 0.5) setRoom(toastsLive - 1);
  });
  const spaceVar = '--srp-toaster-space-' + pos, edgeVar = '--srp-toaster-space-' + pos.split('-')[0];
  // The room the toasts take at their edge, so a Fab there rises above them rather than under them (GR157): the
  // Toaster's offset from the edge, the toasts' heights and gaps (laid out, so a toast still sliding in counts in
  // full) and 8px, in --srp-toaster-space-<position> (and -top or -bottom) on the root while one shows. Fab.css reads
  // the first, Toast.css's scroll padding the second.
  // every render: a toast's height changes with its text and count.
  useIsoLayoutEffect(() => {
    const region = self.current, root = document.documentElement;
    const live = region ? [...region.querySelectorAll<HTMLElement>('[data-toast]:not([data-leaving]), .srp-toaster__more:not([data-leaving])')] : [];
    if (!region || !live.some((e) => e.hasAttribute('data-toast'))) { root.style.removeProperty(spaceVar); root.style.removeProperty(edgeVar); return; }
    const cs = getComputedStyle(region), gap = parseFloat(getComputedStyle(region.firstElementChild as Element).rowGap) || 0;
    const edge = parseFloat(pos.startsWith('top') ? cs.top : cs.bottom) || 0;
    const tall = live.reduce((h, e) => h + e.offsetHeight, 0) + gap * (live.length - 1);
    root.style.setProperty(spaceVar, Math.ceil(edge + tall + 8) + 'px');
    root.style.setProperty(edgeVar, Math.ceil(edge + tall + 8) + 'px');   // the edge's too: Toast.css pads scrolling by it
  });
  React.useEffect(() => () => { document.documentElement.style.removeProperty(spaceVar); document.documentElement.style.removeProperty(edgeVar); }, [spaceVar, edgeVar]);
  // While a Dialog or Drawer is open the page behind it is inert and under it, so the toasts move into it: a
  // "Couldn't save, Retry" toast from inside a dialog can be seen and clicked.
  const modal = React.useSyncExternalStore(onModalChange, topModal, () => null);
  const region = (
    <section {...rest} ref={mergedRef} onFocus={onFocus} onBlur={onBlur} onPointerDown={onPointerDown} aria-label={rest['aria-label'] || (rest['aria-labelledby'] ? undefined : sds.labels.notifications)} className={cn('srp-toaster', 'srp-toaster--' + pos, className)} data-component="toaster" data-position={pos}>
      <ol className="srp-toaster__list" role="list">
        {pos.startsWith('top') ? null : more}
        {rows.map((r) => <ToastView key={r.item.id} item={r.item} leaving={r.leaving} clocks={clocks} instant={early.has(r.item.id)} onGone={done} dismissLabel={dismissLabel || sds.labels.dismiss} time={(r.item.autoDismiss ?? autoDismiss ?? true) ? Math.max(0, r.item.duration ?? duration ?? 5000) : 0} />)}
        {pos.startsWith('top') ? more : null}
      </ol>
    </section>
  );
  return modal ? createPortal(region, modal) : region;
}

/* Toaster: where toast() messages appear. Render one, once, near the root. Each toast has a title, an optional
   description, tone icon, action and close button, and goes after its duration unless autoDismiss is false; the
   time stops while it's hovered or focused. New toasts are announced through the shared polite live region. F8
   moves focus to the newest toast, and F8 or Escape takes it back to where it was. Ctrl+Z (⌘Z on Apple devices)
   chooses Undo on the newest toast.undo shown, outside a text field. */
/** The place toast() messages appear: render one, once, near the root of the app. */
export const Toaster = /* @__PURE__ */ named('Toaster', ToasterRender);

// A seen toast's time: what was left when it last stopped, and since when it has run in the waiting line.
interface Clock { item: Item; left: number; since: number | null }
const timeLeft = (c: Clock) => c.left - (c.since == null ? 0 : Date.now() - c.since);
const MOVES = '[data-toast], .srp-toaster__more';

// The longest a style's transitions run, delay included, in ms: durations and delays are lists that repeat to the
// length of the longer.
function longestTransition(cs: CSSStyleDeclaration): number {
  const d = cs.transitionDuration.split(','), w = cs.transitionDelay.split(',');
  let most = 0;
  for (let i = 0; i < Math.max(d.length, w.length); i++) most = Math.max(most, toMs(d[i % d.length]!) + toMs(w[i % w.length]!));
  return most;
}
function ToastView(props: { item: Item; leaving: false | 'closed' | 'queued'; instant: boolean; clocks: Map<string, Clock>; onGone: (id: string) => void; dismissLabel: string; time: number }): React.ReactElement {
  const t = props.item;
  const self = React.useRef<HTMLLIElement | null>(null);
  // Closed: gone once its fade and slide end, or at once when nothing runs.
  const { leaving, onGone } = props;
  useIsoLayoutEffect(() => {
    const e = self.current;
    if (!e) return;
    // Shown again while it was leaving: back in the flow.
    if (!leaving) { if (e.hasAttribute('data-gone')) { e.removeAttribute('data-gone'); e.style.top = ''; } return; }
    // It leaves the flow where it is (data-gone, at its own top), so the toasts and the waiting line close up at once,
    // in the same glide as everything else, rather than in a second one once its fade ends.
    if (!e.hasAttribute('data-gone')) { e.style.top = e.offsetTop + 'px'; e.setAttribute('data-gone', ''); }
    const runs = typeof e.getAnimations === 'function' ? e.getAnimations().filter((a) => a.id !== 'srp-toast-move') : [];
    if (!runs.length) {
      // Safari on iOS can list no animation yet for the fade this same change has just started: it waits out the
      // longest transition its style names instead of vanishing at once. Nothing named (reduced data, none set): now.
      const ms = longestTransition(getComputedStyle(e));
      if (!ms) { onGone(t.id); return; }
      const timer = window.setTimeout(() => onGone(t.id), ms);
      return () => window.clearTimeout(timer);
    }
    let on = true;
    void Promise.all(runs.map((a) => a.finished.catch(() => {}))).then(() => { if (on) onGone(t.id); });
    return () => { on = false; };
  }, [leaving]);
  const sds = useSettings(ownWords);
  const duration = props.time;   // 0 when it stays
  // Each reason to stop the time is kept apart, so leaving with the mouse doesn't restart it while focus is still inside.
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  // A toast shown while the tab is in the background waits for it: its time runs only once it can be seen.
  const [hidden, setHidden] = React.useState(() => typeof document !== 'undefined' && document.hidden);
  const [held, setHeld] = React.useState(false);   // under a finger (a swipe)
  const paused = hovered || focused || hidden || held;
  // Back from the waiting line, it goes on with the time it had left.
  const { clocks } = props;
  const [kept] = React.useState(() => clocks.get(t.id));
  const left = React.useRef(kept && kept.item === t ? Math.max(0, timeLeft(kept)) : duration);
  const shown = React.useRef(t), timed = React.useRef(duration);
  // A replaced toast starts its time again, and so does one whose Toaster's time changes (autoDismiss turned on).
  React.useEffect(() => { if (shown.current !== t || timed.current !== duration) { shown.current = t; timed.current = duration; left.current = duration; } }, [t, duration]);
  React.useEffect(() => {
    if (leaving) return;
    clocks.set(t.id, { item: t, left: left.current, since: null });
    if (!duration || paused) return;
    const start = Date.now();
    const timer = window.setTimeout(() => toast.dismiss(t.id), left.current);
    return () => { window.clearTimeout(timer); left.current -= Date.now() - start; clocks.set(t.id, { item: t, left: left.current, since: null }); };
  }, [paused, t, duration, leaving, clocks]);
  React.useEffect(() => {
    const vis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, []);
  // Swipe to dismiss (touch): sideways, it follows the finger and fades as it goes. Let go past a third of its width,
  // or flicked away, it carries on at the finger's speed (ease-fling, as Drawer and Carousel) and closes; otherwise
  // it slides back. The × stays the way to close it without a swipe (WCAG 2.5.1).
  // A flick is anything faster than 0.2 px/ms the way it was dragged, the same as Drawer's: a gentle flick counts too.
  const FLICK = 0.2;
  const drag = React.useRef<{ id: number; x: number; y: number; d: number; on: boolean; s: Samples } | null>(null);
  const onSwipeDown = (e: React.PointerEvent<HTMLLIElement>) => {
    if (leaving || e.pointerType !== 'touch' || !e.isPrimary || (e.target as Element).closest('button, a, input, textarea, select')) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, on: false, s: [{ t: e.timeStamp, p: 0 }] };
  };
  const onSwipeMove = (e: React.PointerEvent<HTMLLIElement>) => {
    const g = drag.current;
    if (!g || e.pointerId !== g.id) return;
    const d = e.clientX - g.x, across = Math.abs(e.clientY - g.y), el = e.currentTarget;
    if (!g.on) {
      if (across > 10 && across > Math.abs(d)) { drag.current = null; return; }
      if (Math.abs(d) < 10) return;
      g.on = true;
      setHeld(true);
      el.setAttribute('data-dragging', '');   // follows the finger, with no transition behind it
      try { el.setPointerCapture(e.pointerId); } catch { /* a pointer that already ended */ }
    }
    g.d = d;
    track(g.s, e.timeStamp, d);
    el.style.translate = d + 'px 0';
    el.style.opacity = String(Math.max(0, 1 - Math.abs(d) / el.offsetWidth));
  };
  const onSwipeEnd = (e: React.PointerEvent<HTMLLIElement>) => {
    const g = drag.current;
    if (!g || e.pointerId !== g.id) return;
    drag.current = null;
    const el = e.currentTarget, w = el.offsetWidth, v = speed(g.s), dir = Math.sign(g.d);
    el.removeAttribute('data-dragging');
    setHeld(false);
    if (!g.on) return;
    const away = v * dir;   // px per ms, the way it was dragged
    const out = e.type === 'pointerup' && (away > FLICK || (Math.abs(g.d) > w / 3 && away > -0.1));
    if (out && !reducedMotion(el)) {
      el.style.transition = ['translate', 'opacity'].map((p) => p + ' ' + settleTime(w - Math.abs(g.d), Math.max(0, away)) + 'ms var(--ease-fling)').join(', ');
      el.style.translate = dir * w + 'px 0';
      el.style.opacity = '0';
    } else el.style.translate = el.style.opacity = '';
    if (!out) return;
    toast.dismiss(t.id);
  };
  const titleId = t.id + '-title', descId = t.id + '-desc';
  // The repeat count in the locale's digits ("×١٢" in ar-EG), as Badge writes its count (GR25).
  const locale = useLocale();
  const icon = ICONS[t.tone];
  // An action of more than a word or two goes under the text (Toast.css): beside it, the text was left a narrow column.
  const actionBelow = !!t.action && t.action.label.length > 12;
  return (
    <li ref={self} tabIndex={-1} className={cn('srp-toast', 'srp-toast--' + t.tone)} data-tone={t.tone} data-toast={t.id} data-action={actionBelow ? 'below' : undefined}
      data-leaving={leaving ? (leaving === 'queued' ? 'queued' : '') : undefined} data-instant={props.instant ? '' : undefined} inert={leaving ? true : undefined} aria-labelledby={titleId} aria-describedby={hasContent(t.description) ? descId : undefined}
      onPointerDown={onSwipeDown} onPointerMove={onSwipeMove} onPointerUp={onSwipeEnd} onPointerCancel={onSwipeEnd}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      {icon ? <span className="srp-toast__icon" aria-hidden="true"><Icon icon={icon} /></span> : null}
      <div className="srp-toast__content">
        <p className="srp-toast__title" id={titleId}>{t.title}{t.count > 1 ? <span className="srp-toast__count"><span aria-hidden="true">{'×' + displayNumber(t.count, locale, { useGrouping: false })}</span><span className="srp-visually-hidden">{', ' + sds.labels.toastRepeated(t.count, displayNumber(t.count, locale))}</span></span> : null}</p>
        {hasContent(t.description) ? <p className="srp-toast__description" id={descId}>{t.description}</p> : null}
      </div>
      {t.action ? <Button className="srp-toast__action" size="sm" variant="outline" onClick={() => { t.action!.onClick(); if (page.items.includes(t)) toast.dismiss(t.id); }}>{t.action.label}</Button> : null}
      <IconButton className="srp-toast__close" icon={icons.Close} label={props.dismissLabel} aria-describedby={titleId} size="sm" hideTitle onClick={() => toast.dismiss(t.id)} />
    </li>
  );
}
