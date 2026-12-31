'use client';
import * as React from 'react';
import { cn, domId, oneOf, omit, SIZES, useLatest } from '../../internal/cn';
import { useServerStyles } from '../../internal/serverStyles';
import { named } from '../../internal/component';
import { displayNumber } from '../../internal/numbers';
import { useLocale, useSettings } from '../../internal/provider';
import { announce, ensureAnnouncer } from '../../internal/announce';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { en as ownWords } from './labels';

export type ProgressTone = 'primary' | 'success' | 'warning' | 'danger';
export interface ProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** How far along, from 0 to max. Leave it out (or null) when you can't tell: the bar then shows an animated segment. */
  value?: number | null | undefined;
  /** The value that means done. Default: 100. */
  max?: number | undefined;
  /** 'bar' (default): a horizontal bar, full width. 'circle': a ring. */
  variant?: 'bar' | 'circle' | undefined;
  /** The bar's thickness: 'sm' 4px, 'md' 8px (default), 'lg' 12px. The ring: 24, 40 or 64px. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** The fill color: 'primary' (default), 'success', 'warning' or 'danger'. */
  tone?: ProgressTone | undefined;
  /** A visible name above the bar, which also names it; a ring has no room to show it, so there it only names it.
      Without one, give it an aria-label. */
  label?: React.ReactNode | undefined;
  /** Shows the value: at the end of the label row, or inside the ring (md and lg). Default: false. */
  showValue?: boolean | undefined;
  /** Turns the value into words, shown and read out. Default: the percentage as the locale writes it: "45%", "%45" in
      Turkish, "45 %" in French, "٤٥٪" in Egyptian Arabic. */
  formatValue?: ((value: number, max: number) => string) | undefined;
  /** Says politely that it's done when the value reaches max: true says "Upload: complete" (the label or aria-label,
      then labels.progressComplete), or pass your own words. The bar's value changes aren't read out on their own. */
  announceComplete?: boolean | string | undefined;
  /** Called once each time the value reaches max (not when it starts there). */
  onComplete?: (() => void) | undefined;
}

const TONES: readonly ProgressTone[] = ['primary', 'success', 'warning', 'danger'];
const OWN = { value: 1, max: 1, variant: 1, size: 1, tone: 1, label: 1, showValue: 1, formatValue: 1, announceComplete: 1, onComplete: 1, className: 1 } as const;
// Whole percents rounded down (toPrecision drops the float's noise first: 0.57 * 100 is 56.99…), so 99.6 says 99%
// and only a bar at max says 100%.
const PERCENT = { style: 'percent', maximumFractionDigits: 0 } as const;
// The ring's gap between arc and track, in hundredths of the ring: the arc's round end reaches 1.5 of the 24-unit box
// past its length (half the 3-unit stroke, 2.3 hundredths of the 66-unit ring), and as much again is left clear.
const RING_GAP = 4.5;

function ProgressRender({ ref, ...props }: ProgressProps & React.RefAttributes<HTMLDivElement>) {
  const nameRef = useNameCheck('Progress', NAME_HOW.label);   // warns when it has no accessible name
  const restyle = useServerStyles(ref);
  const rest = omit(props, OWN);
  const locale = useLocale();
  const base = domId('srp-prg', React.useId());
  const variant = props.variant === 'circle' ? 'circle' : 'bar';
  const size = oneOf(SIZES, props.size, 'md');
  const tone = oneOf(TONES, props.tone, 'primary');
  const max = Number(props.max) > 0 && Number.isFinite(Number(props.max)) ? Number(props.max) : 100;
  const known = props.value != null && isFinite(Number(props.value));
  const value = known ? Math.min(max, Math.max(0, Number(props.value))) : 0;
  const text = known ? (props.formatValue ? props.formatValue(value, max) : displayNumber(Math.floor(+(value / max * 100).toPrecision(12)) / 100, locale, PERCENT)) : '';
  const hasLabel = props.label != null && props.label !== false && (typeof props.label !== 'string' || props.label.trim() !== '');   // only spaces names nothing
  const showValue = !!props.showValue && known;
  const share = known ? value / max : 0;
  // Reaching max is said once, and onComplete called, when the value gets there (not when it renders there).
  const sds = useSettings(ownWords);
  const done = known && value >= max;
  const was = React.useRef(done);
  const name = typeof props.label === 'string' || typeof props.label === 'number' ? String(props.label) : typeof rest['aria-label'] === 'string' ? rest['aria-label'] : '';
  const words = props.announceComplete ? (typeof props.announceComplete === 'string' ? props.announceComplete : sds.labels.progressComplete(name)) : '';
  const finish = useLatest({ words, onComplete: props.onComplete });
  const speaks = !!props.announceComplete;
  React.useEffect(() => { if (speaks) ensureAnnouncer(); }, [speaks]);
  React.useEffect(() => {
    if (done && !was.current) {
      if (finish.current.words) announce(finish.current.words);
      if (finish.current.onComplete) finish.current.onComplete();
    }
    was.current = done;
  }, [done, finish]);
  const aria: React.AriaAttributes & { role?: React.AriaRole } = { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': max };
  if (known) { aria['aria-valuenow'] = value; aria['aria-valuetext'] = text; }
  // A ring has no room to show its label, so the label names it: as its aria-label when it's text, else through a
  // hidden copy (L8E70). aria-label or aria-labelledby, when given, win.
  const nameless = hasLabel && !rest['aria-label'] && !rest['aria-labelledby'];
  const said = typeof props.label === 'string' || typeof props.label === 'number' ? String(props.label) : null;
  const ringText = nameless && variant === 'circle' && said != null;
  if (ringText) aria['aria-label'] = said;
  else if (nameless) aria['aria-labelledby'] = base + '-label';
  const cls = cn('srp-progress', 'srp-progress--' + variant, 'srp-progress--size-' + size, tone !== 'primary' && 'srp-progress--' + tone, !known && 'srp-progress--indeterminate', props.className);
  const data = { 'data-component': 'progress', 'data-variant': variant, 'data-size': size, 'data-tone': tone, 'data-state': known ? (value >= max ? 'complete' : 'loading') : 'indeterminate' };

  if (variant === 'circle') {
    // The track runs only where the arc doesn't, with a gap at each of its ends (RING_GAP), so the arc needs 3:1
    // against the page alone, not against the track as well (WCAG 1.4.11).
    const done = known ? share * 100 : 25;
    return (
      <div {...rest} {...aria} {...data} ref={(n) => { restyle(n); nameRef(n); }} className={cls}>
        <svg className="srp-progress__ring" width="1em" height="1em" viewBox="0 0 24 24" aria-hidden focusable="false">
          <circle className="srp-progress__track" cx={12} cy={12} r={10.5} pathLength={100} strokeDasharray={Math.max(0, 100 - done - 2 * RING_GAP) + ' 100'} strokeDashoffset={-(done + RING_GAP)} />
          {/* At 0 the arc is hidden: its round caps would still paint a dot at the top. */}
          <circle className="srp-progress__arc srp-progress__arc--edge" cx={12} cy={12} r={10.5} pathLength={100} strokeDasharray={done + ' 100'} visibility={done > 0 ? undefined : 'hidden'} />
          <circle className="srp-progress__arc" cx={12} cy={12} r={10.5} pathLength={100} strokeDasharray={done + ' 100'} visibility={done > 0 ? undefined : 'hidden'} />
        </svg>
        {showValue && size !== 'sm' ? <span className="srp-progress__value" aria-hidden>{text}</span> : null}
        {nameless && !ringText ? <span id={base + '-label'} hidden>{props.label}</span> : null}
      </div>
    );
  }
  // What names and describes it goes on the progressbar, not the box around it and its label.
  const outer = omit(rest, { 'aria-label': 1, 'aria-labelledby': 1, 'aria-describedby': 1 } as const);
  return (
    <div {...outer} {...data} ref={restyle} className={cls}>
      {hasLabel || showValue ? (
        <div className="srp-progress__header">
          {hasLabel ? <span className="srp-progress__label" id={base + '-label'}>{props.label}</span> : null}
          {showValue ? <span className="srp-progress__value" aria-hidden>{text}</span> : null}
        </div>
      ) : null}
      <div {...aria} ref={nameRef} className="srp-progress__track" aria-label={rest['aria-label']} aria-labelledby={rest['aria-labelledby'] || aria['aria-labelledby']} aria-describedby={rest['aria-describedby']}>
        <div className="srp-progress__fill" style={known ? { '--srp-progress-rest': +((1 - share) * 100).toFixed(4) + '%' } as React.CSSProperties : undefined} />
      </div>
    </div>
  );
}

/* Progress: how far along a task is, when you can tell: an upload, a setup, a quota. variant "bar" (default) or
   "circle"; size sm, md, lg; tone primary (default), success, warning or danger; an optional label above the
   bar and the value (45%, in the locale's digits and signs) beside it or inside the ring. Without a value it's
   indeterminate: an animated segment (or turning arc) for when you can't tell; Loader is the lighter choice for
   that. Renders role="progressbar" with aria-valuenow / min / max and aria-valuetext. */
/** How far along a task is: a bar or a ring with role="progressbar"; leave value out when you can't tell. */
export const Progress = /* @__PURE__ */ named('Progress', ProgressRender);
