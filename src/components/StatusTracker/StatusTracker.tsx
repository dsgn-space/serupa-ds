'use client';
import { numberFormat, dateFormat } from '../../internal/intl';
import * as React from 'react';
import { cn, omit, setRef, useLatest } from '../../internal/cn';
import { named } from '../../internal/component';
import { useLocale, useSettings } from '../../internal/provider';
import { en as words } from './labels';
import { isRtl } from '../../internal/position';
import { modified } from '../../internal/roving';
import { isComposing } from '../../internal/ime';
import { useHandleDrag, type HandlePointer } from '../../internal/handleDrag';

/** A day's state: up, degraded (partly working), down, or none (no data). */
export type StatusState = 'up' | 'degraded' | 'down' | 'none';

/** One bar: a day (or any period) and how it went. */
export interface StatusDay {
  /** The day: a Date or a "yyyy-mm-dd" string. */
  date: Date | string;
  state: StatusState;
  /** More about it, said after the state ("API slow for 40 minutes"). */
  note?: string | undefined;
}

export interface StatusTrackerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The days, oldest first. */
  days: StatusDay[];
  /** What it tracks ("API"): names the strip for screen readers. */
  label: string;
  /** The line under the strip. Default: "99.8% uptime, 2 incidents in 90 days", worked out from days; null for none. */
  summary?: React.ReactNode | null | undefined;
  /** A key to the four states under the strip. Default: true. */
  legend?: boolean | undefined;
}

const STATES: StatusState[] = ['up', 'degraded', 'down', 'none'];
const toDate = (d: Date | string) => {
  if (d instanceof Date) return d;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(d);
};

const wordOf = (L: typeof words, s: StatusState) => (s === 'up' ? L.statusUp : s === 'degraded' ? L.statusDegraded : s === 'down' ? L.statusDown : L.statusNone);

// A bar, named in words. Memoized: pointing at a day changes only it, the one before and the caption, so the 90 bars
// aren't drawn again on every move of the pointer, nor when a parent renders with the same days.
const Bar = /* @__PURE__ */ React.memo(function Bar(p: { i: number; day: StatusDay; say: (d: StatusDay) => string; tab: 0 | -1; shown: boolean; on: (i: number, focus: boolean) => void }) {
  return (
    <li className="srp-status-tracker__day" data-state={p.day.state} data-shown={p.shown ? '' : undefined} aria-label={p.say(p.day)} {...{ tabIndex: p.tab }}
      onFocus={() => p.on(p.i, true)} onMouseEnter={() => p.on(p.i, false)} />
  );
});

// The strip of bars, one element for the parent: the parent renders again on every pointer move and every page render,
// and handing it 90 new bar elements each time cost all 90 a comparison (×10 in the nightly benchmark, 23 Dec). With
// the same days it's skipped whole; a pointer move goes on to the two bars it changes.
const Bars = /* @__PURE__ */ React.memo(function Bars(p: { days: StatusDay[]; current: number; shown: number | null; say: (d: StatusDay) => string; on: (i: number, focus: boolean) => void }) {
  return p.days.map((d, i) => <Bar key={i} i={i} day={d} say={p.say} tab={i === p.current ? 0 : -1} shown={i === p.shown} on={p.on} />);
});

function StatusTrackerRender({ ref, ...props }: StatusTrackerProps & React.RefAttributes<HTMLDivElement>) {
  const sds = useSettings(words), L = sds.labels, locale = useLocale();
  const rest = omit(props, { days: 1, label: 1, summary: 1, legend: 1, className: 1, 'aria-describedby': 1 } as const);   // aria-describedby goes on the list, with its name
  const days = props.days || [];
  // The day with the tab stop; null is the latest, so days loaded after it mounts, or a new day, keep it there.
  const [at, setAtIndex] = React.useState<number | null>(null);
  const setAt = (i: number) => setAtIndex(i === days.length - 1 ? null : i);
  // The day pointed at wins over the focused one; the pointer leaving shows the focused day again.
  const [focused, setFocused] = React.useState<number | null>(null);
  const [hovered, setHovered] = React.useState<number | null>(null);
  const shown = hovered ?? focused;
  const list = React.useRef<HTMLOListElement | null>(null);
  const dateFmt = React.useMemo(() => dateFormat(locale, { dateStyle: 'medium' }), [locale]);
  // A date that doesn't read as one leaves that day unnamed rather than throwing the whole strip away.
  const say = React.useCallback((d: StatusDay) => L.statusDay(((t) => (isNaN(t.getTime()) ? '' : dateFmt.format(t)))(toDate(d.date)), wordOf(L, d.state)) + (d.note ? '. ' + d.note : ''), [L, dateFmt]);

  const known = days.filter((d) => d.state !== 'none');
  const upShare = known.length ? known.filter((d) => d.state === 'up').length / known.length : 1;
  const incidents = known.filter((d) => d.state !== 'up').length;
  // A day not up never rounds to 100% up: 99.95% says 99.9%.
  const percent = numberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(upShare < 1 ? Math.min(upShare, 0.999) : 1);
  // With no days there's nothing to sum up, rather than "100% uptime in 0 days".
  const summary = props.summary === undefined ? (days.length ? L.statusSummary(percent, days.length, incidents) : null) : props.summary;

  const current = Math.min(Math.max(at ?? days.length - 1, 0), days.length - 1);
  const move = (i: number, still = false) => {
    const n = Math.min(Math.max(i, 0), days.length - 1);
    setAt(n); setFocused(n);
    const el = list.current && list.current.children[n];
    if (el instanceof HTMLElement) el.focus({ preventScroll: still });
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLOListElement>) => {
    if (e.defaultPrevented || isComposing(e) || modified(e)) return;   // a key prevented before it here is left alone
    const rtl = isRtl(e.currentTarget);
    const k = e.key, next = rtl ? 'ArrowLeft' : 'ArrowRight', prev = rtl ? 'ArrowRight' : 'ArrowLeft';
    // From the day focus is on: a second arrow before the render goes on from where the first one moved focus.
    const on = list.current ? Array.prototype.indexOf.call(list.current.children, e.target) : -1;
    const from = on >= 0 ? on : current;
    if (k === next) move(from + 1);
    else if (k === prev) move(from - 1);
    else if (k === 'Home') move(0);
    else if (k === 'End') move(days.length - 1);
    // Escape hides the caption; only then is it the strip's, so an outer Escape (a Dialog's) isn't also run.
    else if (k === 'Escape') { if (shown == null) return; setHovered(null); setFocused(null); e.stopPropagation(); }
    else return;
    e.preventDefault();
  };

  const listEvents = {
    onKeyDown, onPointerDown: (e: React.PointerEvent<HTMLOListElement>) => slide(e),
    onMouseLeave: () => setHovered(null),
    onBlur: (e: React.FocusEvent<HTMLOListElement>) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(null); },
  };
  // Too many days for the width: the strip scrolls in its own box, starting at the latest day. Not for a pixel over,
  // which is only rounding (Chrome 129 measures 601 of 600) and would cut the first day's ring by that pixel.
  const [scrolls, setScrolls] = React.useState(false);
  React.useEffect(() => {
    const el = list.current;
    if (!el) return;
    const wide = () => el.scrollWidth - el.clientWidth > 1;
    if (wide()) el.scrollLeft = isRtl(el) ? -el.scrollWidth : el.scrollWidth;
    const look = () => setScrolls(wide());
    look();
    const ro = new ResizeObserver(look);
    ro.observe(el);
    return () => ro.disconnect();
  }, [days.length]);
  // A finger (or a pen) slid along the strip shows the day under it, as the mouse does; let go, that day keeps the
  // caption and the tab stop. Up and down still scrolls the page (touch-action in the CSS). A strip that scrolls
  // sideways itself keeps its swipe: there, a finger rests on it for a moment first.
  const { begin, hold, keepStill } = useHandleDrag();
  const under = (p: HandlePointer) => {
    const el = list.current, bars = el ? [...el.children] : [];
    let near = 0, best = Infinity;
    bars.forEach((bar, i) => { const b = bar.getBoundingClientRect(), d = Math.abs(p.x - (b.left + b.width / 2)); if (d < best) { best = d; near = i; } });
    return near;
  };
  const slide = (e: React.PointerEvent<HTMLOListElement>) => {
    const el = list.current;
    if (!el || e.pointerType === 'mouse' || e.button !== 0 || !e.isPrimary || !days.length) return;
    const go = (from: { pointerId: number; pointerType?: string; clientX: number; clientY: number }, held: boolean) => begin('day', from, el, {
      axis: 'x', scroll: () => false,
      place: (p) => setHovered(under(p)),
      end: (p, cancel) => { setHovered(null); if (!cancel) move(under(p), true); },
    }, held);
    if (scrolls) hold(e.nativeEvent, (from) => go(from, true)); else go(e, false);
  };
  React.useEffect(() => {
    const el = list.current;
    if (!el) return;
    el.addEventListener('touchmove', keepStill, { passive: false });
    return () => el.removeEventListener('touchmove', keepStill);
  }, [keepStill]);
  // The bars read the latest setAt through this, so their props stay the same while only the pointed day changes.
  const live = useLatest(setAt);
  const on = React.useCallback((i: number, focus: boolean) => { if (focus) { live.current(i); setFocused(i); } else setHovered(i); }, [live]);
  const day = shown != null ? days[shown] : undefined;
  return (
    <div {...rest} ref={(n) => setRef(ref, n)} className={cn('srp-status-tracker', props.className)} data-component="status-tracker">
      {/* One tab stop for the days (roving tabindex, as Table's and CodeBlock's scroll areas spread theirs): the keys
          move focus between the list's own items, so the list takes them. */}
      <ol className="srp-status-tracker__days" role="list" ref={list} aria-label={props.label} aria-describedby={props['aria-describedby']} data-fade={day ? '' : undefined} data-scrolls={scrolls ? '' : undefined} {...listEvents}>
        <Bars days={days} current={current} shown={shown} say={say} on={on} />
      </ol>
      <div className="srp-status-tracker__caption" aria-hidden>{(day && say(day)) || ' '}</div>
      {summary != null && summary !== false && summary !== '' ? <p className="srp-status-tracker__summary">{summary}</p> : null}
      {props.legend !== false ? (
        <ul className="srp-status-tracker__legend" role="list">
          {STATES.map((s) => <li key={s} className="srp-status-tracker__key" data-state={s}><span className="srp-status-tracker__swatch" aria-hidden />{wordOf(L, s)}</li>)}
        </ul>
      ) : null}
    </div>
  );
}

/* StatusTracker: a strip of bars, one a day, for uptime or job history. Each state is a
   plain bar in its color, light for no data; in forced colors and with more contrast each has its own shape too. The
   strip is one tab stop: the arrow keys, Home and End move between days, and the caption under it says the focused or pointed day in words ("Nov 3,
   2026: Degraded. API slow"), as each bar's name does for screen readers, while the other bars fade. A finger slid along the strip shows each day it passes. A summary line and a legend follow. */
/** A strip of day bars for uptime or job history, with each day in words and a summary.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const StatusTracker = /* @__PURE__ */ named('StatusTracker', StatusTrackerRender);
