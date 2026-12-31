'use client';
import { numberFormat } from '../../internal/intl';
import * as React from 'react';
import { cn, omit, useMergedRef, useIsoLayoutEffect } from '../../internal/cn';
import { onFontsLoaded } from '../../internal/fontsLoaded';
import { Icon } from '../Icon/Icon';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import { named } from '../../internal/component';
import { LoaderRing } from '../../internal/loaderRing';
import { displayNumber } from '../../internal/numbers';
import { useLocale, useSettings } from '../../internal/provider';
import * as icons from '../../material/builtin';
import { en as words } from './labels';
import { activeIn } from '../../internal/root';

export interface StepperStep {
  title: React.ReactNode;
  /** A muted line under the title. */
  description?: React.ReactNode | undefined;
  /** Shows "Optional" under the title. */
  optional?: boolean | undefined;
  /** 'error': marks the step in danger, such as a step with a problem to fix. 'warning': amber, for a softer
      problem that doesn't block going on, such as a field left for later. 'loading': a spinner in place of its number
      or check, while its work runs (saving, checking a file). */
  status?: 'error' | 'warning' | 'loading' | undefined;
}
export interface StepperProps extends React.HTMLAttributes<HTMLElement> {
  /** The steps, in order. */
  steps: StepperStep[];
  /** The current step's index, from 0. Steps before it are complete; steps.length marks them all complete. */
  current: number;
  /** 'circles' (default): a numbered circle for each step, joined by lines. 'bar': a thin bar over each title, all as
      wide as each other, with no numbers: quieter, for a few steps with short titles. Bars always stand side by side. */
  variant?: 'circles' | 'bar' | undefined;
  /** 'horizontal' (default): side by side, joined by lines. 'vertical': stacked, for narrow spaces or long descriptions. The bar variant is always horizontal. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** 'sm' (24px circles, text-xs) or 'md' (32px, text-sm, default). */
  size?: 'sm' | 'md' | undefined;
  /** Makes steps buttons that go to them: the completed ones, or every one but the current with clickable="all". */
  onStepClick?: ((index: number) => void) | undefined;
  /** Which steps onStepClick makes buttons. 'completed' (default): the ones before the current step. 'all': every
      step but the current one, for a form people can fill in any order. */
  clickable?: 'completed' | 'all' | undefined;
  /** Words read out or shown: { completed: 'completed', error: 'has an error', warning: 'needs attention', loading: 'Loading…', optional: 'Optional', stepOf: (step, total, stepText, totalText) => `Step ${stepText} of ${totalText}` }; stepText and totalText are the numbers in the locale's digits. */
  labels?: ({ completed?: string; error?: string; warning?: string; loading?: string; optional?: string; stepOf?: (step: number, total: number, stepText: string, totalText: string) => string }) | undefined;
}

const OWN = { steps: 1, current: 1, variant: 1, orientation: 1, size: 1, onStepClick: 1, clickable: 1, labels: 1, className: 1 } as const;

function StepperRender({ ref, ...props }: StepperProps & React.RefAttributes<HTMLElement>) {
  const sds = useSettings(words);
  const locale = useLocale();
  const rest = omit(props, OWN);
  const steps = props.steps || [];
  const current = Math.max(0, Math.min(steps.length, Math.floor(Number(props.current)) || 0));
  const bar = props.variant === 'bar', vertical = props.orientation === 'vertical' && !bar;
  const size = props.size === 'sm' ? 'sm' : 'md';
  const L = { completed: sds.labels.completed, error: sds.labels.hasError, warning: sds.labels.hasWarning, loading: sds.labels.loading, optional: sds.labels.optional, stepOf: sds.labels.stepOf, ...(props.labels || {}) };
  const nav = React.useRef<HTMLElement | null>(null);
  const [compact, setCompact] = React.useState(false);
  const [tight, setTight] = React.useState(false);
  // What the measure depends on: the steps' text when it is plain text, so an inline steps array (a new array each
  // render) doesn't measure again; titles that are elements are compared by the array itself.
  const text = (n: React.ReactNode) => (n == null || typeof n === 'string' || typeof n === 'number' || typeof n === 'boolean' ? String(n) : null);
  const parts = steps.map((s) => [text(s.title), text(s.description), String(!!s.optional), s.status || '']);
  const shape = parts.every((p) => p[0] != null && p[1] != null) ? parts.map((p) => p.join('\u0001')).join('\u0000') : steps;
  // Measure the titles side by side (at their full width, with the shortest lines) against the width there is.
  useIsoLayoutEffect(() => {
    const el = nav.current;
    if (!el || vertical) { setCompact(false); return; }
    // GR62: from here the script fits the row (compact when the titles don't fit), so the no-script layout below in
    // Stepper.css, which wraps the steps, gives way.
    el.setAttribute('data-fit', '');
    const fit = () => {
      const list = el.firstElementChild as HTMLElement, has = (c: string) => el.classList.contains(c);
      el.classList.add('srp-stepper--measure');
      const need = list.scrollWidth;
      el.classList.remove('srp-stepper--measure');
      const narrow = need > el.clientWidth;
      // Circles only and still too wide (many steps): the sm circles (GN2). Lay the row out compact with md circles
      // for a moment to tell.
      let small = false;
      if (narrow && size === 'md' && !bar) {
        const was = [has('srp-stepper--compact'), has('srp-stepper--tight')];
        el.classList.add('srp-stepper--compact'); el.classList.remove('srp-stepper--tight');
        small = list.scrollWidth > el.clientWidth;
        el.classList.toggle('srp-stepper--compact', was[0]); el.classList.toggle('srp-stepper--tight', was[1]);
      }
      setCompact(narrow); setTight(small);
    };
    fit();
    // Again when web fonts load: titles drawn first in a fallback font change width when the real one arrives
    // (font-display: swap), and the nav's own width doesn't, so the ResizeObserver doesn't fire (GR65).
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    let live = true;
    if (fonts && fonts.status !== 'loaded') fonts.ready.then(() => { if (live) fit(); }, () => {});
    const off = onFontsLoaded(fit);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    if (ro) ro.observe(el);
    return () => { live = false; off(); if (ro) ro.disconnect(); };
  }, [vertical, bar, shape, size]);
  // Going to a step makes its button the current step's plain head, so React replaces the element that has focus
  // and focus would drop to the page: put it on the new current head instead (GN1).
  const going = React.useRef<number | null>(null);
  useIsoLayoutEffect(() => {
    const el = nav.current, to = going.current;
    going.current = null;
    if (!el || to !== current) return;
    // Only when focus fell to the page: the app may have moved it on (to a field), and it stays there. What has focus
    // is read in the stepper's own document or shadow root, where document.activeElement is the shadow host (GR95).
    const active = activeIn(el);
    if (active && active !== document.body) return;
    const head = el.querySelectorAll<HTMLElement>('.srp-stepper__head')[current];
    if (head) head.focus();
  }, [current]);
  // Focus moved on to something else (the app didn't go to the step clicked, and people went on): a later move to
  // that step isn't theirs, and focus stays where they put it. Focus dropping to the page (relatedTarget null) is the
  // head being replaced, which the effect above handles.
  const leave = (e: React.FocusEvent<HTMLElement>) => {
    if (e.relatedTarget instanceof Node && !e.currentTarget.contains(e.relatedTarget)) going.current = null;
    if (rest.onBlur) rest.onBlur(e);
  };
  const shown = Math.min(current, steps.length - 1);
  const mergedRef = useMergedRef(ref, (node) => { nav.current = node; });
  return (
    <nav {...rest} ref={mergedRef} aria-label={rest['aria-label'] || (rest['aria-labelledby'] ? undefined : sds.labels.progress)}
      className={cn('srp-stepper', vertical ? 'srp-stepper--vertical' : 'srp-stepper--horizontal', compact && 'srp-stepper--compact', compact && tight && 'srp-stepper--tight', 'srp-stepper--size-' + size, bar && 'srp-stepper--bar', props.className)}
      data-component="stepper" data-variant={bar ? 'bar' : undefined} data-orientation={vertical ? 'vertical' : 'horizontal'} data-size={size} onBlur={leave}>
      <ol role="list" className="srp-stepper__list">
        {steps.map((s, i) => {
          const loading = s.status === 'loading';
          // A step still working isn't complete yet, so until it's done it looks like one to come.
          const state = s.status === 'error' || s.status === 'warning' ? s.status : i === current ? 'current' : i < current && !loading ? 'complete' : 'upcoming';
          const mark = loading ? <LoaderRing size="sm" /> : state === 'complete' ? <Icon icon={icons.Check} /> : state === 'error' ? <Icon icon={icons.PriorityHigh} /> : state === 'warning' ? <Icon icon={icons.Warning} /> : null;
          const said = loading ? L.loading : state === 'complete' ? L.completed : state === 'error' ? L.error : state === 'warning' ? L.warning : null;
          const clickable = !!props.onStepClick && (props.clickable === 'all' ? i !== current : i < current);
          const Head: React.ElementType = clickable ? 'button' : 'div';
          const hasDesc = s.description != null && s.description !== '';
          return (
            <li key={i} className={cn('srp-stepper__step', 'srp-stepper__step--' + state, i < current && 'srp-stepper__step--done')} data-done={(i < current) ? '' : undefined} data-state={state} aria-current={i === current ? 'step' : undefined}>
              <Head className="srp-stepper__head" {...(clickable ? { type: 'button', onClick: () => { going.current = i; props.onStepClick!(i); } } : props.onStepClick && i === current ? { tabIndex: -1 } : {})}>
                {bar ? <span className="srp-stepper__bar" aria-hidden /> : <span className="srp-stepper__indicator" aria-hidden>{mark || displayNumber(i + 1, locale)}</span>}
                <span className="srp-stepper__text">
                  <span className="srp-stepper__title">
                    {bar && mark ? <span className="srp-stepper__mark" aria-hidden>{mark}</span> : null}
                    {s.title}
                    {said ? <VisuallyHidden>{', ' + said}</VisuallyHidden> : null}
                  </span>
                  {hasDesc ? <span className="srp-stepper__description">{s.description}</span> : null}
                  {s.optional ? <span className="srp-stepper__description srp-stepper__optional">{L.optional}</span> : null}
                </span>
              </Head>
              {i < steps.length - 1 && !bar ? <span className="srp-stepper__connector" aria-hidden /> : null}
            </li>
          );
        })}
      </ol>
      {compact && shown >= 0 ? <p className="srp-stepper__summary" aria-hidden>{L.stepOf(shown + 1, steps.length, numberFormat(locale).format(shown + 1), numberFormat(locale).format(steps.length)) + ': '}<span className="srp-stepper__title">{steps[shown]?.title}</span></p> : null}
    </nav>
  );
}

/* Stepper: where people are in a task split into steps (sign-up, checkout, setup). Each step has a numbered
   circle, a title and an optional description; completed steps show a check and fill in primary, the current
   one is filled, a step with status "error" turns danger and one with "warning" amber, and one that's "loading" shows a spinner. variant="bar"
   draws a thin bar over each title instead of the circles and lines. Horizontal (default), joined by lines, or
   vertical. A <nav> around an <ol>; the current step has aria-current="step", and completed or error steps say
   so to screen readers. With onStepClick, completed steps are buttons that go back to them (every step but the
   current one with clickable="all"). When a horizontal
   Stepper is too narrow for its titles side by side (a phone, 400% zoom), it keeps the circles and shows one line
   under them, "Step 2 of 4: Profile"; the titles stay in the list for screen readers. */
/** Where people are in a task split into steps: numbered circles joined by lines. */
export const Stepper = /* @__PURE__ */ named('Stepper', StepperRender);
