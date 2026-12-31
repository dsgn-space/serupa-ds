'use client';
import * as React from 'react';
import { cn, hasContent, useIsoLayoutEffect } from '../../internal/cn';
import { named } from '../../internal/component';
import { displayNumber } from '../../internal/numbers';
import { useLocale, useSettings } from '../../internal/provider';
import { announce } from '../../internal/announce';
import { useFocusHandover } from '../../internal/focus';
import { useServerStyles } from '../../internal/serverStyles';
import { quickArrival } from '../../internal/timing';
import type { OpenChangeDetails } from '../../internal/openChange';
import { Dialog } from '../Dialog/Dialog';
import { Icon } from '../Icon/Icon';
import { IconButton } from '../IconButton/IconButton';
import * as icons from '../../material/builtin';
import { en as words } from './labels';
import { isRtl } from '../../internal/position';

/** One picture in a Lightbox. */
export interface LightboxItem {
  /** The full-size picture's address. */
  src: string;
  /** What it shows: the viewer's title while it's shown. Required; it names the picture for people who can't see it. */
  alt: string;
  /** A line under the picture, such as who took it or when. */
  caption?: React.ReactNode | undefined;
  /** Its size, so the stage has its shape before it loads. */
  width?: number | undefined;
  height?: number | undefined;
}

export interface LightboxProps extends Omit<React.DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'title' | 'children'> {
  /** The pictures, in order. */
  items: readonly LightboxItem[];
  /** Whether it's open (controlled). */
  open?: boolean | undefined;
  /** Whether it's open at first (uncontrolled). Default: false. */
  defaultOpen?: boolean | undefined;
  /** Asked to open or close: Escape, the × or the backdrop. */
  onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
  /** The picture shown (controlled), from 0. */
  index?: number | undefined;
  /** The picture shown at first (uncontrolled). Default: 0. */
  defaultIndex?: number | undefined;
  /** Another picture was asked for: the arrows, the arrow keys, Home and End, or a swipe. */
  onIndexChange?: ((index: number) => void) | undefined;
  /** After the last picture comes the first again, and before the first the last. Default: false. */
  loop?: boolean | undefined;
}

const SWIPE = 48;   // px a touch has to move sideways to turn the page

/* The stage: a muted fill with the picture's shape while it loads, a broken-image icon if it fails. The Dialog is
   titled with the alt text, so the picture itself has alt="" and isn't read twice. Keyed by src, so each picture
   starts loading afresh. */
function Stage({ item }: { item: LightboxItem }) {
  const [state, setState] = React.useState<'loading' | 'loaded' | 'error'>('loading');
  const [own, setOwn] = React.useState<[number, number] | null>(null);
  // A picture that arrives within quickArrival ms (cached, or a data: URL) just shows; one that takes longer fades in.
  const since = React.useRef(0);
  React.useEffect(() => { since.current = performance.now(); }, []);
  const [fades, setFades] = React.useState(false);
  const given: [number, number] | null = item.width && item.height ? [item.width, item.height] : null;
  const [w, h] = own || given || [4, 3];
  return (
    <span className="srp-lightbox__stage" data-state={state} data-fades={fades || undefined} style={{ '--srp-lightbox-ratio': w + ' / ' + h, '--srp-lightbox-w': own || given ? w + 'px' : '100%' } as React.CSSProperties}>
      {state === 'error'
        ? <span className="srp-lightbox__fallback" aria-hidden="true"><Icon icon={icons.BrokenImage} /></span>
        : <img src={item.src} alt="" className="srp-lightbox__img" decoding="async"
            onLoad={(e) => { const i = e.currentTarget; if (i.naturalWidth > 0) setOwn([i.naturalWidth, i.naturalHeight]); setFades(performance.now() - since.current > quickArrival); setState('loaded'); }}
            onError={() => setState('error')} />}
    </span>
  );
}

function LightboxRender({ ref, ...props }: LightboxProps & React.RefAttributes<HTMLDialogElement>) {
  const { items, open: openProp, defaultOpen, onOpenChange, index: indexProp, defaultIndex, onIndexChange, loop, className, ...rest } = props;
  const sds = useSettings(words);
  const locale = useLocale();
  const [ownOpen, setOwnOpen] = React.useState(!!defaultOpen);
  const [ownIndex, setOwnIndex] = React.useState(defaultIndex || 0);
  const open = openProp ?? ownOpen;
  const count = items.length;
  const index = Math.min(Math.max(0, indexProp ?? ownIndex), Math.max(0, count - 1));
  const item = items[index];
  const root = React.useRef<HTMLDivElement>(null);
  const restyle = useServerStyles(root);   // the stage's shape, under a strict Content Security Policy after hydrating

  const setOpen = (o: boolean, d: OpenChangeDetails) => { if (openProp === undefined) setOwnOpen(o); if (onOpenChange) onOpenChange(o, d); };
  // The picture as last rendered, or as the last move set it (uncontrolled): two quick presses of Next move two pictures.
  const live = React.useRef(index);
  useIsoLayoutEffect(() => { live.current = index; }, [index]);
  const go = (to: number) => {
    const next = loop ? ((to % count) + count) % count : Math.min(Math.max(0, to), count - 1);
    if (next === live.current || !count) return;
    if (indexProp === undefined) { live.current = next; setOwnIndex(next); }
    if (onIndexChange) onIndexChange(next);
  };

  // The label writes plain digits; they're shown in the language's own, as other numbers are.
  const place = sds.labels.imageOf(index + 1, count).replace(/\d+/g, (n) => displayNumber(Number(n), locale, { useGrouping: false }));
  // Say the new picture when it changes while open; opening is said by the Dialog's title.
  const said = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (!open || !item) { said.current = null; return; }
    if (said.current != null && said.current !== index) announce(item.alt + ', ' + place);
    said.current = index;
  }, [open, index, item, place]);

  // Load the pictures on either side, so the next one is there when it's asked for.
  React.useEffect(() => {
    if (!open || count < 2) return;
    for (const i of [index + 1, index - 1]) {
      const near = items[loop ? (i + count) % count : i];
      if (near && near !== item) { const img = new window.Image(); img.decoding = 'async'; img.src = near.src; }
    }
  }, [open, index, items, item, count, loop]);

  const rtl = () => !!root.current && isRtl(root.current);

  // The arrow that reaches an end turns off under focus: focus goes to the other one, so it stays in the dialog.
  const handover = useFocusHandover();
  const prevNav = React.useRef<HTMLButtonElement | null>(null), nextNav = React.useRef<HTMLButtonElement | null>(null);
  // On the dialog, so the keys work wherever focus is in it: the × it starts on, or the arrows.
  const onKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (rest.onKeyDown) rest.onKeyDown(e);
    // With Alt, Ctrl, ⌘ or Shift the keys are the browser's (Alt+← goes back a page); in a field they move the caret.
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || (e.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) return;
    const back = rtl() ? 'ArrowRight' : 'ArrowLeft', fwd = rtl() ? 'ArrowLeft' : 'ArrowRight';
    // From an arrow button, a key that reaches an end turns that button off under focus, as a press does: focus goes
    // to the other arrow.
    const on = e.target;
    if ([back, fwd, 'Home', 'End'].includes(e.key) && (on === prevNav.current || on === nextNav.current)) handover(on as HTMLElement, () => (on === prevNav.current ? nextNav.current : prevNav.current));
    if (e.key === back) go(live.current - 1);
    else if (e.key === fwd) go(live.current + 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(count - 1);
    else return;
    e.preventDefault();
  };

  // A sideways swipe with a finger or pen turns the page; a mouse drag doesn't (it selects, as on any page),
  // and neither does a finger that starts on an arrow.
  const start = React.useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => { start.current = e.pointerType === 'mouse' || !e.isPrimary || (e.target as HTMLElement).closest('button') ? null : { x: e.clientX, y: e.clientY }; };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 2) return;
    const forward = dx < 0 !== rtl();   // a swipe to the left brings the next picture in left-to-right text
    go(live.current + (forward ? 1 : -1));
  };

  // The arrows go when the pictures come down to one: if one had focus, the close button takes it, not the page.
  const keepFocus = (nav: HTMLDivElement | null) => {
    if (!nav) return;
    return () => {
      if (!nav.contains(nav.ownerDocument.activeElement)) return;
      const close = nav.closest('dialog')?.querySelector<HTMLElement>('.srp-dialog__close');
      queueMicrotask(() => { if (close && close.isConnected) close.focus(); });
    };
  };
  const first = !loop && index === 0, last = !loop && index === count - 1;
  // The count under the picture describes the dialog: shown once, not again under the title.
  const countId = React.useId();
  // Icon mirrors chevrons in a right-to-left page itself.
  const prevIcon = icons.ChevronLeft, nextIcon = icons.ChevronRight;
  return (
    <Dialog {...rest} ref={ref} onKeyDown={onKeyDown} open={open && !!item} onOpenChange={setOpen} size="lg" title={item ? item.alt : undefined}
      aria-describedby={cn(rest['aria-describedby'], count > 1 && countId) || undefined}
      className={cn('srp-lightbox', className)} data-component="lightbox">
      {item ? (
        <div ref={restyle} className="srp-lightbox__body" data-index={index} data-captioned={items.some((i) => hasContent(i.caption)) || undefined} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { start.current = null; }}>
          <figure className="srp-lightbox__figure">
            <Stage key={item.src} item={item} />
            {hasContent(item.caption) ? <figcaption className="srp-lightbox__caption">{item.caption}</figcaption> : null}
          </figure>
          {count > 1 ? (
            <>
              <div className="srp-lightbox__nav" ref={keepFocus}>
                <IconButton className="srp-lightbox__arrow" icon={prevIcon} label={sds.labels.previousImage} variant="outline" shape="circle" ref={prevNav} disabled={first} onClick={(e) => { handover(e.currentTarget, () => nextNav.current); go(live.current - 1); }} />
                <IconButton className="srp-lightbox__arrow" icon={nextIcon} label={sds.labels.nextImage} variant="outline" shape="circle" ref={nextNav} disabled={last} onClick={(e) => { handover(e.currentTarget, () => prevNav.current); go(live.current + 1); }} />
              </div>
              <span className="srp-lightbox__count" id={countId}>{place}</span>
            </>
          ) : null}
        </div>
      ) : null}
    </Dialog>
  );
}

/* Lightbox: a set of pictures shown full size, one at a time, in a modal Dialog titled with the shown picture's alt
   text. The arrows over the picture's sides (and the arrow keys, Home and End, which follow the reading direction, or a sideways swipe) move
   through them; "2 of 5" says where you are, and a change is announced. The next and previous pictures load ahead,
   so moving on is quick. Without loop, the arrows stop at the ends. */
/** A set of pictures shown full size one at a time, with arrows and a count, in a modal dialog. */
export const Lightbox = /* @__PURE__ */ named('Lightbox', LightboxRender);
