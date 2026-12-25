'use client';
import { numberFormat } from '../../internal/intl';
import * as React from 'react';
import { cn, domId, omit, useMergedRef, useIsoLayoutEffect, useLatest } from '../../internal/cn';
import { named } from '../../internal/component';
import type { OpenChangeDetails, OpenChangeReason } from '../../internal/openChange';
import { hideLayer, showLayer, type Placement } from '../../internal/position';
import { deepActive, rootOf } from '../../internal/root';
import { useLocale, useSettings } from '../../internal/provider';
import { useAnchoredLayer } from '../../internal/useAnchoredLayer';
import { useCloseWatcher } from '../../internal/closeWatcher';
import { useExit } from '../../internal/useExit';
import * as icons from '../../material/builtin';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { en as stepper } from '../Stepper/labels';
import { en as tour } from './labels';
import { useControllable } from '../../internal/controllable';

// Its words, with Stepper's ("Step 2 of 4"): a property read here would keep this module in every bundle.
const words = /* @__PURE__ */ Object.assign({}, stepper, tour);

/** One step of a Tour. */
export interface TourStep {
  /** What the step points at: a CSS selector ("#new-project"), an element, or a ref to one. Leave it out (or give one
   *  not on the page) for a step in the middle of the screen, such as a welcome. */
  target?: string | Element | React.RefObject<Element | null> | null | undefined;
  /** The step's heading, which also names its panel for screen readers. */
  title: React.ReactNode;
  /** What the step says: a sentence or two. */
  content?: React.ReactNode | undefined;
  /** Where the panel goes next to the target: 'bottom' (default), 'top', 'left', 'right', with '-start' or '-end'. It flips when there's no room. */
  placement?: Placement | undefined;
}

export interface TourProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'title' | 'role' | 'content'> {
  /** The steps, in order. */
  steps: readonly TourStep[];
  /** Show it yourself (controlled), with onOpenChange. */
  open?: boolean | undefined;
  /** Show it at first (uncontrolled). Default: false. */
  defaultOpen?: boolean | undefined;
  /** Called when it asks to close, with why: { reason: 'escape' (Escape) | 'close' (the close button, or Done) }. */
  onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
  /** The step shown, from 0 (controlled), with onStepChange. */
  step?: number | undefined;
  /** The step shown each time it opens, from 0 (uncontrolled). Default: 0. */
  defaultStep?: number | undefined;
  /** Called with the new step when Back or Next is pressed. */
  onStepChange?: ((step: number) => void) | undefined;
  /** Called when Done is pressed on the last step, before it closes: the tour was seen to the end. */
  onFinish?: (() => void) | undefined;
  /** The heading level of each step's title, to fit the page's outline. Default: 2. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
}

const OWN = { steps: 1, open: 1, defaultOpen: 1, onOpenChange: 1, step: 1, defaultStep: 1, onStepChange: 1, onFinish: 1, headingLevel: 1, className: 1, id: 1 } as const;

// The element a step points at, if it's on the page now. A selector is looked up in the tour's own document or
// shadow root, so a tour inside a shadow root finds its targets there.
function find(t: TourStep['target'], near: Node | null): HTMLElement | null {
  const el = typeof t === 'string' ? rootOf(near).querySelector(t) : t && 'current' in t ? t.current : t;
  return el instanceof Element ? (el as HTMLElement) : null;
}

/* Tour: a short guided walk through a page, one step at a time. Each step is a small non-modal dialog next to the
   element it explains, which gets a ring, with Back, Next (Done on the last step) and a close button; a step with no
   element sits in the middle of the screen. The page stays usable: nothing is dimmed and a press outside doesn't end
   it. Showing a step moves focus to its panel, so screen readers read its title and text; Escape or the close button
   ends it and focus goes back to where it was. */
/** A guided tour: steps that point at parts of the page, one at a time, with Back, Next and Done.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
const TABBABLE = 'a[href], button:not(:disabled), input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), [tabindex], [contenteditable="true"]';

function TourRender({ ref, ...props }: TourProps & React.RefAttributes<HTMLDivElement>) {
  const sds = useSettings(words), locale = useLocale();
  const own = domId('srp-tour', React.useId());
  const id = props.id || own;
  const steps = props.steps || [];
  const [isOpen, setOwnOpen] = useControllable(props.open, !!props.defaultOpen, 'Tour', 'open');
  const open = steps.length > 0 && !!isOpen;
  const [stepAt, setOwnStep] = useControllable(props.step, props.defaultStep || 0, 'Tour', 'step');
  const at = Math.max(0, Math.min(steps.length - 1, stepAt));
  const step = steps[at];
  // Opened again, an uncontrolled tour starts over at defaultStep rather than carrying on where it was closed.
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open && props.step === undefined) setOwnStep(props.defaultStep || 0);
  }
  const panel = React.useRef<HTMLDivElement | null>(null);
  const anchor = React.useRef<HTMLElement | null>(null);
  const opener = React.useRef<Element | null>(null);
  const [target, setTarget] = React.useState<HTMLElement | null>(null);

  const close = (reason: OpenChangeReason) => {
    if (props.open === undefined) setOwnOpen(false);
    if (props.onOpenChange) props.onOpenChange(false, { reason });
  };
  const go = (to: number) => {
    if (props.step === undefined) setOwnStep(to);
    if (props.onStepChange) props.onStepChange(to);
  };
  const last = at === steps.length - 1;
  const next = () => {
    if (!last) { go(at + 1); return; }
    if (props.onFinish) props.onFinish();
    close('close');
  };

  // The step's element: found each time a step shows (it may have appeared since), brought into view and ringed. By
  // its target, not the step object: a page that writes steps inline makes new ones on every render, and scrolling
  // back to the same element each time pulled the reader back to it.
  const stepTarget = open && step ? step.target : undefined;
  useIsoLayoutEffect(() => {
    const el = stepTarget ? find(stepTarget, panel.current) : null;
    anchor.current = el;
    setTarget(el);
    if (!el) return;
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    el.setAttribute('data-tour-target', '');
    return () => el.removeAttribute('data-tour-target');
  }, [stepTarget, at]);
  const exit = useExit(open, panel);
  useAnchoredLayer(open && !!target, panel, anchor, { placement: step && step.placement, offsetVar: '--srp-tour-offset', watch: target });
  // A centered step has no anchored layer to take the system's close request (Escape on the page, Android's Back):
  // it takes it here, so every step ends the same way.
  useCloseWatcher(open && !target, () => close('escape'));
  // A step with nothing to point at: the panel in the middle of the screen (the class), shown here, and taken out
  // of the top layer here when the tour ends on it.
  useIsoLayoutEffect(() => {
    const p = panel.current;
    if (target || !p) return;
    if (!open) { hideLayer(p); return; }
    p.style.top = p.style.left = '';
    // What anchoring left on it: hidden when the last step's element scrolled out of view, and its anchor and limits.
    for (const k of ['visibility', 'position-anchor', 'max-height', 'max-width', 'overflow-y', '--srp-layer-origin']) p.style.removeProperty(k);
    showLayer(p);
  }, [open, target]);
  // Focus: where it was is kept when the tour opens, each step's panel takes it (so its title and text are read),
  // and it goes back when the tour ends, unless it has moved elsewhere on the page meanwhile.
  useIsoLayoutEffect(() => {
    const p = panel.current;
    if (!open || !p) return;
    if (!opener.current) opener.current = deepActive();   // inside a shadow root, what had focus there, not its host
    p.focus({ preventScroll: true });
  }, [open, at]);
  const giveBack = () => {
    const back = opener.current as HTMLElement | null, p = panel.current, now = deepActive();
    opener.current = null;
    if (back && back.isConnected && typeof back.focus === 'function' && (!now || now === document.body || (!!p && p.contains(now)))) back.focus({ preventScroll: true });
  };
  useIsoLayoutEffect(() => { if (!open) giveBack(); }, [open]);
  // Taken off the page while open ({show && <Tour open />}), it gives focus back too, before its panel goes.
  const giveBackLatest = useLatest(giveBack);
  useIsoLayoutEffect(() => () => giveBackLatest.current(), [giveBackLatest]);

  // Escape ends it, from anywhere in the panel: a listener on the panel itself, as it isn't an interactive element.
  // Tab and Shift+Tab go round the panel's own controls: past Next, focus would land on the page under the panel,
  // where nobody can see it (WCAG 2.4.11). The page is still a click away, as the tour isn't modal.
  useIsoLayoutEffect(() => {
    const p = panel.current;
    if (!open || !p) return;
    const esc = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      if (e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const stops = Array.prototype.filter.call(p.querySelectorAll(TABBABLE), (n: HTMLElement) => n.tabIndex >= 0 && n.getClientRects().length > 0) as HTMLElement[];
        if (!stops.length) return;
        const now = deepActive(), first = stops[0], end = stops[stops.length - 1];
        const to = e.shiftKey ? (now === first || now === p ? end : null) : (now === end ? first : null);
        if (to) { e.preventDefault(); to.focus(); }
        return;
      }
      if (e.key !== 'Escape') return;
      e.preventDefault(); e.stopPropagation(); close('escape');
    };
    p.addEventListener('keydown', esc);
    return () => p.removeEventListener('keydown', esc);
  }, [open, close]);

  const mergedRef = useMergedRef(ref, (n) => { panel.current = n; });
  if (!step) return null;
  // No text, or an empty string: no text box for the panel to be described by.
  const text = step.content != null && step.content !== '' && step.content !== false;
  const H = ('h' + ([2, 3, 4, 5, 6].indexOf(props.headingLevel as number) >= 0 ? props.headingLevel : 2)) as 'h2';
  return (
    <div {...omit(props, OWN)} ref={mergedRef} id={id} role="dialog" tabIndex={-1} {...{ popover: 'manual' }}
      hidden={!open || undefined} inert={!open || undefined} aria-labelledby={props['aria-labelledby'] ?? (props['aria-label'] == null ? id + '-title' : undefined)}
      aria-describedby={cn(props['aria-describedby'], text && id + '-text') || undefined}
      className={cn('srp-tour', !target && 'srp-tour--center', props.className)} data-component="tour" data-state={open ? 'open' : 'closed'} data-instant={exit.instant ? '' : undefined}>
      {open || exit.leaving ? <>
        <div className="srp-tour__head">
          <H id={id + '-title'} className="srp-tour__title">{step.title}</H>
          <IconButton className="srp-tour__close" icon={icons.Close} label={sds.labels.close} size="sm" hideTitle onClick={() => close('close')} />
        </div>
        {text ? <div id={id + '-text'} className="srp-tour__text">{step.content}</div> : null}
        <div className="srp-tour__foot">
          {steps.length > 1 ? <span className="srp-tour__count">{sds.labels.stepOf(at + 1, steps.length, numberFormat(locale).format(at + 1), numberFormat(locale).format(steps.length))}</span> : null}
          <span className="srp-tour__actions">
            {at > 0 ? <Button size="sm" variant="secondary" onClick={() => go(at - 1)}>{sds.labels.tourBack}</Button> : null}
            <Button size="sm" onClick={next}>{last ? sds.labels.tourDone : sds.labels.tourNext}</Button>
          </span>
        </div>
      </> : null}
    </div>
  );
}

export const Tour = /* @__PURE__ */ named('Tour', TourRender);
