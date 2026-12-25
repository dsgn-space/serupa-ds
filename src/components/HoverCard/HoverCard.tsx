'use client';
import * as React from 'react';
import { cn, domId, elementRef, omit, useMergedRef, useLatest } from '../../internal/cn';
import { oneElement, useTriggerRef } from '../../internal/trigger';
import type { Placement } from '../../internal/position';
import { useAnchoredLayer } from '../../internal/useAnchoredLayer';
import { useExit } from '../../internal/useExit';
import { named } from '../../internal/component';
import { isComposing } from '../../internal/ime';
import type { OpenChangeDetails, OpenChangeReason } from '../../internal/openChange';
import { cardIntent, cardLeave } from '../../internal/timing';
import { useControllable } from '../../internal/controllable';
import { activeIn } from '../../internal/root';

/** The trigger element's props this component reads and adds to. */
type TriggerProps = React.HTMLAttributes<HTMLElement> & React.RefAttributes<HTMLElement>;
type Handler = (e: React.SyntheticEvent<HTMLElement>) => void;
/** Calls the trigger's own handler first, when it has one. */
const theirs = (f: unknown, e: React.SyntheticEvent<HTMLElement>) => { if (typeof f === 'function') (f as Handler)(e); };

export interface HoverCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'content'> {
  /** The element it previews: one element that can take focus, usually a link to the page with the full details. */
  trigger: React.ReactElement;
  /** What the card shows: a person's name, photo and role, a page's title and summary. Links and buttons are fine. */
  children: React.ReactNode;
  /** Where it goes: 'bottom' (default), 'top', 'left', 'right', with '-start' or '-end'. It flips when there's no room. */
  placement?: Placement | undefined;
  /** Milliseconds the pointer rests on the trigger, or keyboard focus stays on it, before the card opens. Default: 500. */
  openDelay?: number | undefined;
  /** Milliseconds after the pointer leaves the trigger and the card (or focus leaves both) before it closes. Default: 300. */
  closeDelay?: number | undefined;
  /** Open it yourself (controlled), with onOpenChange. */
  open?: boolean | undefined;
  /** Open at first (uncontrolled). Default: false. */
  defaultOpen?: boolean | undefined;
  /** Called when it asks to open or close, with why: { reason: 'hover' | 'focus' | 'blur' | 'escape' | 'outside' }. */
  onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
  /** Never opens, for example while the trigger is disabled. */
  disabled?: boolean | undefined;
  /** Classes on the card. The other HTML attributes (id, data-*, aria-*) and the ref go on the card too. */
  className?: string | undefined;
  /** Styles on the card. */
  style?: React.CSSProperties | undefined;
}

// The panel is a <span>, typed as the <div> it lays out as (a popover in the top layer is fixed, so a block): its
// trigger often sits in a line of text, and a <div> there ends the paragraph when the browser reads the server's HTML.
const Panel = 'span' as 'div';
// The trigger, given the card's handlers and ref. Cloned here, in its own component, so HoverCard's handlers reach it
// as props rather than as arguments to a call the React Compiler can't see into (ADR-0017).
function Trigger({ element, add }: { element: React.ReactElement<TriggerProps>; add: TriggerProps }) {
  return React.cloneElement(element, add);
}
const OWN = { trigger: 1, children: 1, placement: 1, openDelay: 1, closeDelay: 1, open: 1, defaultOpen: 1, onOpenChange: 1, disabled: 1, className: 1, style: 1, onBlur: 1, onFocus: 1, onPointerEnter: 1, onPointerLeave: 1 } as const;

function HoverCardRender({ ref, ...props }: HoverCardProps & React.RefAttributes<HTMLDivElement>) {
  const own = domId('srp-hcard', React.useId());
  const id = props.id || own;
  const [shown, setInner, controlled] = useControllable(props.open, !!props.defaultOpen, 'HoverCard', 'open');
  const open = !props.disabled && !!shown;
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const timer = React.useRef<number | undefined>(undefined);
  const ask = useLatest(props.onOpenChange);
  const openRef = useLatest(open);
  const shownRef = useLatest(!!shown);
  const off = useLatest(!!props.disabled);   // a disabled card doesn't open, or ask to
  const set = React.useCallback((v: boolean, reason: OpenChangeReason) => {
    window.clearTimeout(timer.current);
    // Against the state itself, not what shows: a card disabled while open still closes (and says so) when the
    // pointer leaves, so it doesn't come back by itself when it's enabled again.
    if (v === shownRef.current || (v && off.current)) return;
    if (!controlled) setInner(v);
    if (ask.current) ask.current(v, { reason });
  }, [controlled, setInner, ask, shownRef, off]);
  // Escape during the open delay cancels the open, and the card stays shut until the pointer or focus leaves the
  // trigger and comes back (GR88): it was dismissed before it showed. Nothing is on screen yet, so that Escape
  // goes on to whatever else handles it.
  const muted = React.useRef(false);
  const armed = React.useRef<((e: KeyboardEvent) => void) | null>(null);
  const unarm = () => { if (armed.current) document.removeEventListener('keydown', armed.current, true); armed.current = null; };
  const later = (v: boolean, ms: number, reason: OpenChangeReason) => {
    window.clearTimeout(timer.current); unarm();
    if (v && (muted.current || off.current)) return;
    timer.current = window.setTimeout(() => { unarm(); set(v, reason); }, ms);
    if (!v || openRef.current) return;
    const esc = (e: KeyboardEvent) => { if (e.key !== 'Escape' || isComposing(e)) return; window.clearTimeout(timer.current); unarm(); muted.current = true; };
    armed.current = esc;
    document.addEventListener('keydown', esc, true);
  };
  const unmute = () => { muted.current = false; };
  const stay = () => window.clearTimeout(timer.current);
  React.useEffect(() => () => { window.clearTimeout(timer.current); unarm(); }, []);
  const openDelay = props.openDelay == null ? cardIntent : props.openDelay;
  const closeDelay = props.closeDelay == null ? cardLeave : props.closeDelay;

  // Closing: the content stays (inert) while the card fades out; one open on arrival doesn't fade in.
  const exit = useExit(open, cardRef);
  useAnchoredLayer(open, cardRef, triggerRef, { placement: props.placement, offsetVar: '--srp-hover-card-offset', watch: props.children, onOutside: () => set(false, 'outside'), inside: triggerRef });

  // Escape closes it from anywhere while it's open (the trigger may only be hovered). It's the top layer, so it
  // takes that Escape: caught first and stopped, so a Dialog around it stays open. From inside, focus goes back.
  React.useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || isComposing(e)) return;
      e.preventDefault(); e.stopPropagation();
      const card = cardRef.current, back = !!card && e.composedPath().includes(card);   // from inside, a shadow root's too
      set(false, 'escape');
      if (back && triggerRef.current) triggerRef.current.focus();
    };
    document.addEventListener('keydown', esc, true);
    return () => document.removeEventListener('keydown', esc, true);
  }, [open, set]);

  // Focus moving somewhere other than the trigger or the card closes it, after the same grace as the pointer.
  const within = (to: EventTarget | null) => !!to && ((!!cardRef.current && cardRef.current.contains(to as Node)) || (!!triggerRef.current && triggerRef.current.contains(to as Node)));
  // Keyboard focus on the trigger or in the card keeps it open when the pointer leaves: it closes once both have gone.
  const keyboardIn = () => { const a = activeIn(cardRef.current || triggerRef.current); return !!a && within(a) && (!a.matches || a.matches(':focus-visible')); };
  const blurred = (e: React.SyntheticEvent) => { if (!within((e as React.FocusEvent).relatedTarget)) { unmute(); later(false, closeDelay, 'blur'); } };
  const touch = (e: React.SyntheticEvent) => 'pointerType' in e && (e as React.PointerEvent).pointerType === 'touch';
  // Interest invokers (174): the trigger points at the card with interestfor, so where the browser has them, a long
  // press on a touch screen opens it at once (Chrome on Android), as a resting pointer does with a mouse. The
  // browser's own showing and hiding are canceled and the card opens itself; a tap outside or Escape closes it. An
  // interest while the pointer is over the trigger or it has keyboard focus is one this component already handles
  // (with its delay and Escape canceling a waiting open), so it's left alone.
  const hovered = React.useRef(false), focused = React.useRef(false);
  const fromInterest = () => { if (!props.disabled && !hovered.current && !focused.current) set(true, 'hover'); };
  const interest = useLatest(fromInterest);
  React.useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const on = (e: Event) => { e.preventDefault(); interest.current(); };
    const lose = (e: Event) => { e.preventDefault(); };
    card.addEventListener('interest', on);
    card.addEventListener('loseinterest', lose);
    return () => { card.removeEventListener('interest', on); card.removeEventListener('loseinterest', lose); };
  }, [interest]);

  const child = oneElement<TriggerProps>(props.trigger, 'HoverCard', 'trigger');
  useTriggerRef(triggerRef, 'HoverCard');
  const cp = child.props;
  const childRef = elementRef<HTMLElement>(child);
  const triggerRefs = useMergedRef(childRef, (n) => { triggerRef.current = n; });
  const trigger = <Trigger element={child} add={{
    ref: triggerRefs,
    ...({ interestfor: id } as Record<string, string>),   // not in React's types yet
    // Pointer events, not mouse events: a tap sends a mouseenter and never a mouseleave. A touch pointer doesn't hover.
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => { theirs(cp.onPointerEnter, e); if (touch(e)) return; hovered.current = true; if (openRef.current) stay(); else later(true, openDelay, 'hover'); },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => { theirs(cp.onPointerLeave, e); if (!touch(e)) { hovered.current = false; unmute(); if (!keyboardIn()) later(false, closeDelay, 'hover'); } },
    // Keyboard focus only (focus-visible): a click on the link is on its way to the page it opens.
    onFocus: (e: React.FocusEvent<HTMLElement>) => { theirs(cp.onFocus, e); const t = e.target; if (openRef.current) stay(); else if (!t.matches || t.matches(':focus-visible')) { focused.current = true; later(true, openDelay, 'focus'); } },
    onBlur: (e: React.FocusEvent<HTMLElement>) => { theirs(cp.onBlur, e); focused.current = false; blurred(e); },
  }} />;
  const mergedRef = useMergedRef(ref, (n) => { cardRef.current = n; });
  return (
    <>
      {trigger}
      <Panel {...omit(props, OWN)} ref={mergedRef} id={id} {...{ popover: 'manual' }} hidden={!open || undefined}
        className={cn('srp-hover-card', props.className)} style={props.style} data-component="hover-card" data-state={open ? 'open' : 'closed'} data-instant={exit.instant ? '' : undefined}
        inert={!open || undefined}
        onPointerEnter={(e) => { if (props.onPointerEnter) props.onPointerEnter(e); stay(); }}
        onPointerLeave={(e) => { if (props.onPointerLeave) props.onPointerLeave(e); if (!touch(e) && !keyboardIn()) later(false, closeDelay, 'hover'); }}
        onFocus={(e) => { if (props.onFocus) props.onFocus(e); stay(); }}
        onBlur={(e) => { if (props.onBlur) props.onBlur(e); blurred(e); }}>
        {open || exit.leaving ? props.children : null}
      </Panel>
    </>
  );
}

/* HoverCard: a preview of what a link points to (a person, a page, a repository), shown while the pointer rests on
   the link or keyboard focus stays on it, and placed next to it in the top layer. Unlike a Tooltip it may hold links
   and buttons: the pointer can move onto it, and it comes right after the trigger in the Tab order, so Tab goes from
   the trigger into it. It stays open while the pointer or focus is on either, and closes a moment after both leave.
   Escape closes it (and brings focus back to the trigger from inside). A touch screen has no hover: a long press
   opens it where the browser has interest invokers, and elsewhere it never opens there, so the link itself goes to
   the details and nothing may live only in the card. */
/** A preview card for a link, shown on hover and keyboard focus, that may hold links of its own. */
export const HoverCard = /* @__PURE__ */ named('HoverCard', HoverCardRender);
