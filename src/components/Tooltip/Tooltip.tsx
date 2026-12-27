'use client';
import * as React from 'react';
import { cn, domId, elementRef, omit, useMergedRef, useIsoLayoutEffect, useLatest } from '../../internal/cn';
import { oneElement, useTriggerRef } from '../../internal/trigger';
import type { Placement } from '../../internal/position';
import { useAnchoredLayer } from '../../internal/useAnchoredLayer';
import { named } from '../../internal/component';
import { isComposing } from '../../internal/ime';
import type { OpenChangeDetails, OpenChangeReason } from '../../internal/openChange';
import { hoverIntent, hoverLeave, hoverWarm } from '../../internal/timing';
import { warnOnce } from '../../internal/warn';
import { useControllable } from '../../internal/controllable';

export interface TooltipProps {
  /** What the tooltip says: a short line of text. Keep links and buttons out (people can't reach them). */
  content: React.ReactNode;
  /** One element that can take focus (a Button, a link, an IconButton). The tooltip describes it. */
  children: React.ReactElement;
  /** 'top' (default), 'bottom', 'left', 'right', or with '-start' / '-end' ('bottom-start'). It flips when there's no room. */
  placement?: Placement | undefined;
  /** Milliseconds the pointer rests before it shows. Default: 400. Keyboard focus shows it at once, and so does the pointer while another tooltip is open or closed less than 300ms ago. */
  openDelay?: number | undefined;
  /** 'description' (default): adds to the element's name (aria-describedby). 'label': is its name (aria-labelledby), for an icon-only button with no other label. */
  role?: 'description' | 'label' | undefined;
  /** Open it yourself (controlled); with onOpenChange. */
  open?: boolean | undefined;
  /** Open at first (uncontrolled). Default: false. */
  defaultOpen?: boolean | undefined;
  /** Called when it asks to show or hide, with why: { reason: 'hover' | 'focus' | 'blur' | 'trigger' (a press on the element) | 'escape' | 'outside' }. */
  onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
  /** Never shows it, for example while the element is disabled. */
  disabled?: boolean | undefined;
  /** @internal Shows text the element already holds (TruncatedText's cut line): nothing points at the tooltip and
   *  screen readers skip it, so the text isn't read twice. */
  visual?: boolean | undefined;
  /** Classes on the tooltip. */
  className?: string | undefined;
  /** Styles on the tooltip. */
  style?: React.CSSProperties | undefined;
}

/** The trigger element's props this component reads and adds to. */
type TriggerProps = React.HTMLAttributes<HTMLElement> & React.RefAttributes<HTMLElement>;
type Handler = (e: React.SyntheticEvent<HTMLElement>) => void;

// Warm-up: once a tooltip has shown, the next one opens at once (and the open one hands over to it) until the
// pointer has been off every tooltip for hoverWarm, so scanning a toolbar doesn't wait 400ms per button.
// module state: browser only (pointer and focus events set it); a server never shows a tooltip.
const warm: { until: number; owner: object | null; close: (() => void) | null } = { until: 0, owner: null, close: null };
/** For tests: start cold, as if no tooltip had shown. Not exported from the package. @testseam */
export function coolTooltips(): void { warm.until = 0; }

const OWN = { content: 1, children: 1, placement: 1, openDelay: 1, delay: 1, role: 1, open: 1, defaultOpen: 1, onOpenChange: 1, disabled: 1, visual: 1, className: 1, style: 1, ref: 1 } as const;

/* Tooltip: a short hint about an element, shown while it's hovered (after a delay) or focused, and placed next to
   it in the top layer. Escape hides it; the pointer can move onto the tooltip without it closing (WCAG 1.4.13).
   It describes the element (aria-describedby) or, with role="label", names it. */
/** A short hint about one element, shown on hover and keyboard focus. */
export const Tooltip = /* @__PURE__ */ named('Tooltip', function Tooltip(props: TooltipProps): React.ReactElement {
  const id = domId('srp-tip', React.useId());
  const [held, setInner, controlled] = useControllable(props.open, !!props.defaultOpen, 'Tooltip', 'open');
  // Nothing to say (content "", null or false, as a caller passes when there's no hint) shows nothing, as disabled.
  const blank = props.content == null || props.content === false || props.content === '';
  const open = !props.disabled && !blank && !!held;
  const tipRef = React.useRef<HTMLDivElement | null>(null);
  const anchorRef = React.useRef<HTMLElement | null>(null);
  const timer = React.useRef<number | undefined>(undefined);
  const onOpenChange = useLatest(props.onOpenChange);
  // What it shows, and whether it may show: a press, a blur or the pointer leaving while it's hidden (or one of them
  // while disabled) asked onOpenChange to hide it, or to show it, when nothing was to change (L8E106).
  const shown = useLatest(open);
  const off = useLatest(props.disabled || blank);
  const set = React.useCallback((v: boolean, reason: OpenChangeReason) => {
    window.clearTimeout(timer.current);
    if (v === shown.current || (v && off.current)) return;
    if (!controlled) { shown.current = v; setInner(v); }
    if (onOpenChange.current) onOpenChange.current(v, { reason });
  }, [controlled, setInner, off, onOpenChange, shown]);
  // Escape while a hover is waiting out the delay cancels the show (GR89): it was dismissed before it appeared.
  // Nothing is on screen yet, so that Escape goes on to whatever else handles it.
  const armed = React.useRef<((e: KeyboardEvent) => void) | null>(null);
  const unarm = () => { if (armed.current) document.removeEventListener('keydown', armed.current, true); armed.current = null; };
  const later = (v: boolean, ms: number) => {
    window.clearTimeout(timer.current); unarm();
    if (v && off.current) return;   // disabled: a hover now doesn't show it later, once it's enabled again
    timer.current = window.setTimeout(() => { unarm(); set(v, 'hover'); }, ms);
    if (!v || shown.current) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !isComposing(e)) { window.clearTimeout(timer.current); unarm(); } };
    armed.current = esc;
    document.addEventListener('keydown', esc, true);
  };
  React.useEffect(() => () => { window.clearTimeout(timer.current); unarm(); }, []);
  // Disabled while shown: it's hidden for good, not only masked, so enabling it again with the pointer gone doesn't
  // bring it back; a show waiting out its delay is called off.
  React.useEffect(() => {
    if (!props.disabled) return;
    window.clearTimeout(timer.current); unarm();
    if (!controlled) setInner(false);
  }, [props.disabled, controlled, setInner]);
  // Interest invokers (174): the element points at the tooltip with interestfor, so where the browser has them, a
  // long press on a touch screen shows it (Chrome on Android), as a hover does with a mouse. The browser's own showing
  // is canceled and the tooltip shows itself; an interest while the pointer is over the element or it has keyboard
  // focus is one this component already handles (with its delay, its warm-up and Escape canceling a waiting hover),
  // so it's left alone.
  // given: it has focus that no key brought, as when a menu or dialog it opened gives focus back after a tap. The
  // browser takes that for interest too, and the tooltip popped up over what people did next. A new press ends it.
  const hovered = React.useRef(false), focused = React.useRef(false), given = React.useRef(false);
  const fromInterest = () => { if (!hovered.current && !focused.current && !given.current) { setInstant(true); set(true, 'hover'); } };
  const interest = useLatest(fromInterest);
  React.useEffect(() => {
    const tip = tipRef.current;
    if (!tip) return;
    const on = (e: Event) => { e.preventDefault(); interest.current(); };
    const lose = (e: Event) => { e.preventDefault(); };
    tip.addEventListener('interest', on);
    tip.addEventListener('loseinterest', lose);
    return () => { tip.removeEventListener('interest', on); tip.removeEventListener('loseinterest', lose); };
  }, [interest]);
  // The open tooltip is the warm one: opening another closes it, and closing it keeps others warm for hoverWarm.
  const self = React.useRef({});
  // Opened warm: no fade, so moving along a toolbar swaps one tooltip for the next without a flicker. One open on
  // arrival is there from the start, so it doesn't fade in either.
  const [instant, setInstant] = React.useState(open);
  // Handed over to the next tooltip: it goes at once too, rather than fade out beside the one taking its place.
  const [handed, setHanded] = React.useState(false);
  if (open && handed) setHanded(false);
  React.useEffect(() => {
    if (!open) return;
    const me = self.current;
    if (warm.close && warm.owner !== me) warm.close();
    warm.owner = me; warm.close = () => { setHanded(true); set(false, 'hover'); };
    return () => {
      if (warm.owner === me) { warm.owner = null; warm.close = null; }
      warm.until = Date.now() + hoverWarm;
    };
  }, [open, set]);

  // A label in the element cut with an ellipsis (a long Button label in a narrow column) shows in full at the top of
  // the tooltip, which would otherwise hide the title the Button gives it. Hidden from screen readers: it is
  // already the element's name. Not with role="label", whose content is the name.
  const [full, setFull] = React.useState('');
  useIsoLayoutEffect(() => {
    const a = anchorRef.current;
    if (!open || !a || props.role === 'label' || props.visual) return;
    let cut = '';
    for (const n of [a].concat(Array.prototype.slice.call(a.querySelectorAll('*')))) {
      if (n.scrollWidth > n.clientWidth && getComputedStyle(n).textOverflow === 'ellipsis') cut = n.textContent || '';
    }
    setFull(cut.trim());
  }, [open, props.role, props.visual]);

  // Place it while open, and keep it placed as the page scrolls or resizes, or its text changes. A press outside hides it.
  useAnchoredLayer(open, tipRef, anchorRef, { placement: props.placement, fallback: 'top', offsetVar: '--srp-tooltip-offset', closeRequest: false, watch: full || props.content, onOutside: () => set(false, 'outside') });

  /* Its content is plain text: the keyboard can't reach a link or button in it (focus leaving the element hides it),
     and on its inverse fill a link's color measures under 4.5:1 in every theme. Warn when one is there, rendered or not. */
  React.useEffect(() => {
    const tip = tipRef.current;
    if (process.env.NODE_ENV !== 'production' && tip && tip.querySelector('a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]')) warnOnce('tooltip-interactive', "Tooltip: its content holds a link, button or field, and nobody can use it: focus leaving the element hides the tooltip, so the keyboard can't reach it, and touch screens never show it. Keep content to plain text; for anything people press, use a Popover.");
  }, [props.content]);

  // Escape hides it from anywhere while it's open (the element may not have focus when hovered). It's the top
  // layer, so it takes that Escape: caught first (capture) and stopped, so a Dialog or Menu around it stays open.
  React.useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !isComposing(e)) { e.preventDefault(); e.stopPropagation(); set(false, 'escape'); } };
    document.addEventListener('keydown', esc, true);
    return () => document.removeEventListener('keydown', esc, true);
  }, [open, set]);

  const child = oneElement<TriggerProps>(props.children, 'Tooltip', 'child');
  useTriggerRef(anchorRef, 'Tooltip');
  /* A Menu, Popover or other component that clones its trigger may be handed this Tooltip as the trigger: the
     props and ref it adds land here, so they go on to the element, with handlers chained after the element's own. */
  const passed = omit(props as TooltipProps & TriggerProps, OWN) as Record<string, unknown>;
  const fwd: Record<string, unknown> = {};
  for (const k in passed) {
    const own = (child.props as Record<string, unknown>)[k], add = passed[k];
    fwd[k] = typeof own === 'function' && typeof add === 'function' ? (e: React.SyntheticEvent<HTMLElement>) => { (own as Handler)(e); (add as Handler)(e); }
      : k === 'id' && own ? own   // the element's own id stays: other things may point at it
      : (k === 'aria-describedby' || k === 'aria-labelledby') && typeof own === 'string' && typeof add === 'string' ? own + ' ' + add : add;
  }
  const cp: TriggerProps = { ...child.props, ...fwd };
  const passedRef = (props as React.RefAttributes<HTMLElement>).ref;
  const delay = props.openDelay ?? hoverIntent;
  const touch = (e: React.SyntheticEvent) => 'pointerType' in e && e.pointerType === 'touch';
  const chain = (name: keyof TriggerProps, fn: Handler): Handler => (e) => { const own: unknown = cp[name]; if (typeof own === 'function') (own as Handler)(e); fn(e); };
  const childRef = elementRef<HTMLElement>(child);
  const anchorRefs = useMergedRef(childRef, (n) => { anchorRef.current = n; }, passedRef);
  const aria = props.role === 'label' ? 'aria-labelledby' : 'aria-describedby';
  const merged = [cp[aria], blank ? null : id].filter(Boolean).join(' ') || undefined;
  // role="label" on an element whose aria-label says something else ("Inbox, 4 unread" under "Inbox"): that name
  // stays, since aria-labelledby would win over it (Gemini, 25 December, BUG-009). The same words are still linked.
  const own = (cp as { 'aria-label'?: unknown })['aria-label'];
  const words = typeof props.content === 'string' || typeof props.content === 'number' ? String(props.content) : null;
  const named = props.role === 'label' && typeof own === 'string' && own !== '' && !cp['aria-labelledby'] && words != null && own !== words;
  const trigger = React.cloneElement(child, {
    ...fwd,
    ref: anchorRefs,
    ...(props.visual || named ? null : { [aria]: merged }),
    ...({ interestfor: id } as Record<string, string>),   // not in React's types yet
    // Pointer events, not mouse events: a tap sends a mouseenter after its pointerdown and never a mouseleave, so the
    // tooltip opened 400ms after a tap and stayed. A touch pointer doesn't hover; focus still shows it from the keyboard.
    // While it has keyboard focus, the pointer leaving doesn't hide it (WCAG 1.4.13).
    onPointerEnter: chain('onPointerEnter', (e) => { if (!touch(e)) { hovered.current = true; const w = !!warm.owner || Date.now() < warm.until; setInstant(w); if (w) set(true, 'hover'); else later(true, delay); } }),
    onPointerLeave: chain('onPointerLeave', (e) => { if (!touch(e)) { hovered.current = false; if (!focused.current) later(false, hoverLeave); } }),
    onFocus: chain('onFocus', (e) => { const t = e.target as HTMLElement; if (!t.matches || t.matches(':focus-visible:not([data-srp-quiet])')) { focused.current = true; setInstant(!!warm.owner || Date.now() < warm.until); set(true, 'focus'); } else given.current = true; }),
    onBlur: chain('onBlur', () => { focused.current = given.current = false; set(false, 'blur'); }),
    onPointerDown: chain('onPointerDown', () => { given.current = false; set(false, 'trigger'); }),
  });
  // The cut line's full text (visual) is drawn only while there is something to show: its text shouldn't carry a
  // second copy while it fits. The tip is a <span>, typed as a <div> (a fixed span lays out as a block too): its trigger
  // often sits in a button, a link or a line of text, and a <div> there ends the paragraph when the browser reads the
  // server's HTML.
  if (props.visual && props.disabled) return trigger;
  const Tip = 'span' as 'div';
  return (
    <>
      {trigger}
      <Tip ref={tipRef} id={id} role={props.visual ? undefined : 'tooltip'} aria-hidden={props.visual || undefined} {...{ popover: 'manual' }} hidden={!open || undefined}
        className={cn('srp-tooltip', props.className)} style={props.style} data-component="tooltip" data-state={open ? 'open' : 'closed'} data-warm={(open && instant) || (!open && handed) ? '' : undefined}
        onMouseEnter={() => window.clearTimeout(timer.current)} onMouseLeave={() => { if (!focused.current) later(false, hoverLeave); }}>
        {full && props.role !== 'label' ? <span data-full="" aria-hidden="true">{full}</span> : null}
        {props.content}
      </Tip>
    </>
  );
});
