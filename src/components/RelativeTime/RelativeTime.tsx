'use client';
import { dateFormat, relativeFormat } from '../../internal/intl';
import * as React from 'react';
import { cn, omit } from '../../internal/cn';
import { named } from '../../internal/component';
import { isoDate, toDay } from '../../internal/dates';
import { canonicalLocale, localeDir } from '../../internal/locale';
import { useLocale, useOwnLang } from '../../internal/provider';
import { warnOnce } from '../../internal/warn';
import { relativeTick } from '../../internal/timing';

export interface RelativeTimeProps extends Omit<React.TimeHTMLAttributes<HTMLTimeElement>, 'children' | 'dateTime'> {
  /** The moment: a Date, a timestamp in ms, or a string Date can read ("2026-10-24T09:30:00Z"). A day on its own,
      "2026-10-24", is that day on the viewer's calendar, in days: "today", "yesterday", "in 3 days". */
  date: Date | number | string;
  /** 'long' ("3 minutes ago", default), 'short' ("3 min. ago") or 'narrow' ("3m ago"), as Intl.RelativeTimeFormat writes them. */
  format?: 'long' | 'short' | 'narrow' | undefined;
  /** 'auto' (default): "yesterday", "now", "next week" where the language has a word. 'always': "1 day ago". */
  numeric?: 'auto' | 'always' | undefined;
  /** How the exact date in the tooltip (title) is written. Default: { dateStyle: "long", timeStyle: "short" }. false: no tooltip. */
  titleFormat?: Intl.DateTimeFormatOptions | false | undefined;
  /** After how many days, ago or ahead, it shows the date instead of words ("Oct 24, 2026" rather than "340 days
      ago"), as absoluteFormat writes it. Default 7. false: words however far. */
  absoluteAfter?: number | false | undefined;
  /** How that date is written. Default: { dateStyle: "medium" }. */
  absoluteFormat?: Intl.DateTimeFormatOptions | undefined;
  /** A locale for this one; otherwise the SerupaProvider's, else the browser's. */
  locale?: string | undefined;
}

/* One clock for every RelativeTime on the page: it ticks every 15 seconds while any is mounted (and at once when
   the tab comes back into view), so a page of timestamps re-renders together rather than each on its own timer. */
// module state: the browser's one clock (subscribe starts it); a server render reads getServerNow instead.
let now = Date.now();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
const tick = () => { now = Date.now(); listeners.forEach((l) => l()); };
const onVisible = () => { if (document.visibilityState === 'visible') tick(); };
function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!timer) {
    timer = setInterval(tick, relativeTick);
    document.addEventListener('visibilitychange', onVisible);
    if (Math.abs(Date.now() - now) > 1000) tick();   // the clock stood still while nothing was mounted (or was set back)
  }
  return () => {
    listeners.delete(cb);
    if (!listeners.size && timer) { clearInterval(timer); timer = null; document.removeEventListener('visibilitychange', onVisible); }
  };
}
const getNow = () => { if (!timer && Math.abs(Date.now() - now) > relativeTick) now = Date.now(); return now; };
// The server's moment is used for hydration too, so the first client render matches the HTML; the browser's clock
// takes over right after (useSyncExternalStore's server snapshot). It's the same moment for every render within a
// second (one page's times agree, and React reads the snapshot twice), and a new one after that: a long-running
// server would otherwise write the time it started for every request.
// module state: the server's moment, renewed each second, so requests a second apart never share it.
let serverNow = -Infinity;
const getServerNow = () => { const t = Date.now(); if (t - serverNow > 1000 || t < serverNow) serverNow = t; return serverNow; };

const UNITS: Array<[Intl.RelativeTimeFormatUnit, number, number]> = [
  // [unit, its length in seconds, use it while the gap is under this many seconds]
  ['second', 1, 45], ['minute', 60, 45 * 60], ['hour', 3600, 22 * 3600], ['day', 86400, 26 * 86400], ['month', 2629800, 320 * 86400], ['year', 31557600, Infinity],
];
const unit = (i: number): [Intl.RelativeTimeFormatUnit, number, number] => UNITS[i] ?? ['year', 31557600, Infinity];

/* A day on its own ("2026-10-24", as a date column or <input type="date"> gives it) is that local day. Date reads it
   as UTC midnight, the day before west of Greenwich, so "yesterday" came out as "2 days ago" there, and a day from
   this morning as "14 hours ago" (L8E13). */
const dayOf = (date: Date | number | string): Date | null =>
  typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date.trim()) ? toDay(date) || new Date(NaN) : null;

/** The words for a moment relative to now, as RelativeTime writes them: "3 minutes ago", "in 2 days", "now". A day
    on its own ("2026-10-24") is counted in calendar days or more: "today", "yesterday", "in 3 days". */
export function relativeTime(date: Date | number | string, now: number, locale?: string, options?: { format?: 'long' | 'short' | 'narrow'; numeric?: 'auto' | 'always' }): string {
  const day = dayOf(date);
  const t = (day || new Date(date)).getTime();
  if (!isFinite(t)) return '';
  const secs = (t - now) / 1000, abs = Math.abs(secs);
  const rtf = relativeFormat(locale ? canonicalLocale(locale) : undefined, { style: options?.format || 'long', numeric: options?.numeric || 'auto' });
  let i = UNITS.findIndex(([, , under]) => abs < under);
  if (day) i = Math.max(i, 3);
  // Under 45 seconds is "now" ("0 seconds ago" with numeric always): a timer every 15s can't keep seconds honest.
  if (i === 0) return rtf.format(secs < 0 ? -0 : 0, 'second');
  // With numeric "auto", "yesterday", "last month" and "last year" are calendar words: days, months and years are
  // counted on the viewer's calendar, not by elapsed time, and a moment on the same calendar day (month, year)
  // falls back to the unit below (GL2). 01:00 seen at 23:00 is "22 hours ago", not "yesterday".
  // A day on its own is always counted on the calendar, and is "today" on its own day.
  if (options?.numeric !== 'always' || day) {
    const a = new Date(t), b = new Date(now);
    for (; i >= 3; i--) {
      let n = i === 3 ? Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 86400000)
        : i === 4 ? (a.getFullYear() - b.getFullYear()) * 12 + a.getMonth() - b.getMonth() : a.getFullYear() - b.getFullYear();
      // Across a short month boundary (Jan 31 to Mar 1 is 29 days), calendar months can overshoot elapsed time ("2 months ago"),
      // and across a new year so can years (Dec 31, 2025 to Jan 1, 2027 is a year and a day, not "2 years ago").
      if (i >= 4 && !day) {
        const cap = Math.max(1, Math.round(abs / unit(i)[1]));
        if (Math.abs(n) > cap) n = Math.sign(n) * cap;
      }
      if (n !== 0 || (day && i === 3)) return rtf.format(n === 0 && secs < 0 ? -0 : n, unit(i)[0]);
    }
  }
  return rtf.format(Math.round(secs / unit(i)[1]), unit(i)[0]);
}

function RelativeTimeRender({ ref, ...props }: RelativeTimeProps & React.RefAttributes<HTMLTimeElement>) {
  const rest = omit(props, { date: 1, format: 1, numeric: 1, titleFormat: 1, absoluteAfter: 1, absoluteFormat: 1, locale: 1, className: 1 });
  const locale = useLocale(props.locale), lang = useOwnLang(props.locale);
  const current = React.useSyncExternalStore(subscribe, getNow, getServerNow);
  const day = dayOf(props.date), d = day || new Date(props.date), valid = isFinite(d.getTime());
  React.useEffect(() => {   // in the browser only, once per page
    if (process.env.NODE_ENV !== 'production' && !valid) warnOnce('relative-time-date', 'RelativeTime: date ' + JSON.stringify(String(props.date)) + " isn't a date, so it shows nothing. Pass a Date, a timestamp in ms, or a string Date can read, such as \"2026-10-24T09:30:00Z\".");
  }, [valid, props.date]);
  // Far off, a date says more than "340 days ago" (KW8); the tooltip keeps the exact date either way.
  // A day on its own counts calendar days from today, as its words do: from now, 7 days ago (that day's midnight) was
  // over 7 days, so it showed the date a day earlier than "in 7 days" did (L8E97).
  const gap = (d.getTime() - (day ? new Date(current).setHours(0, 0, 0, 0) : current)) / 864e5;   // in days (rounded for a day: DST)
  const after = props.absoluteAfter ?? 7, far = valid && after !== false && Math.abs(day ? Math.round(gap) : gap) > after;
  const text = !valid ? '' : far ? dateFormat(locale, props.absoluteFormat || { dateStyle: 'medium' }).format(d)
    : relativeTime(day ? props.date : d, current, locale, { format: props.format, numeric: props.numeric });
  // A day has no time of day to show, and its datetime is the day itself.
  const title = !valid || props.titleFormat === false ? undefined : dateFormat(locale, props.titleFormat || { dateStyle: 'long', timeStyle: day ? undefined : 'short' }).format(d);
  // A locale of its own brings its direction with its lang, so English words in a right-to-left page keep their order.
  return <time lang={lang} dir={props.locale ? localeDir(props.locale) : undefined} {...rest} ref={ref} dateTime={valid ? (day ? isoDate(d) : d.toISOString()) : undefined} title={rest.title ?? title} className={cn('srp-relative-time', props.className)}
    data-component="relative-time" suppressHydrationWarning>{text}</time>;
}

/* RelativeTime: a <time datetime> that says how long ago (or how far ahead) a moment is, in the locale's words:
   "3 minutes ago", "yesterday", "in 2 hours". It updates on one shared 15-second clock, and the exact date is its
   tooltip (title). format "long" (default), "short" or "narrow"; numeric "auto" (default) or "always". More than
   absoluteAfter days away (7 by default) it shows the date instead. */
/** How long ago a moment was, in words ("3 minutes ago"), kept up to date; the exact date in its tooltip. */
export const RelativeTime = /* @__PURE__ */ named('RelativeTime', RelativeTimeRender);
