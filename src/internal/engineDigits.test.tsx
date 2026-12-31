import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { SerupaProvider } from './provider';
import { displayNumber, formatNumber as fieldNumber } from './numbers';
import { dateFormat, numberFormat, relativeFormat } from './intl';
import { latinDigits } from './digits';
import { formatNumber } from '../components/FormattedNumber/formatNumber';
import { Meter } from '../components/Meter/Meter';
import { Progress } from '../components/Progress/Progress';
import { labels as ar, locale as arLocale } from '../labels/ar';
import { Agenda } from '../patterns/Agenda/Agenda';
import { Billing } from '../patterns/Billing/Billing';
import { Dashboard } from '../patterns/Dashboard/Dashboard';
import { Timesheet } from '../patterns/Timesheet/Timesheet';

// The server and the browser write a number in the same digits, whatever CLDR each engine ships. The engines disagree
// where CLDR changed: plain "ar" writes Latin digits in Node and Chromium but Arabic-Indic ones in WebKit, so a page
// made in Node hydrated in Safari with "٦٨٪" where the server wrote "68%" (the nightly cross-browser run, /ar pages).
// Here Intl is made to default the way WebKit does (Arabic-Indic for "ar" when nothing names the digits) while the
// formatters are built, and what they write must be what Node writes.
const KINDS = ['NumberFormat', 'DateTimeFormat', 'RelativeTimeFormat'] as const;
function likeWebKit<T>(run: () => T): T {
  const real = KINDS.map((k) => Intl[k]);
  KINDS.forEach((k, i) => {
    const C = real[i] as unknown as new (l?: string | string[], o?: { numberingSystem?: string }) => object;
    const Old = function (l?: string | string[], o?: { numberingSystem?: string }) {
      const old = typeof l === 'string' && /^ar(-|$)/.test(l) && !/-u-/.test(l) && !o?.numberingSystem ? l + '-u-nu-arab' : l;
      return new C(old, o);
    };
    Object.assign(Old, { supportedLocalesOf: (C as unknown as typeof Intl.NumberFormat).supportedLocalesOf, prototype: C.prototype as object });
    (Intl as unknown as Record<string, unknown>)[k] = Old;
  });
  // toLocaleString and its kin ask the engine's ICU directly, not through Intl, so they're made to default the same way.
  const methods = [[Number.prototype, 'toLocaleString'], [Date.prototype, 'toLocaleString'], [Date.prototype, 'toLocaleDateString'], [Date.prototype, 'toLocaleTimeString']] as const;
  const realMethods = methods.map(([o, m]) => o[m as keyof typeof o] as (l?: string | string[], o?: { numberingSystem?: string }) => string);
  methods.forEach(([o, m], i) => {
    const f = realMethods[i]!;
    Object.defineProperty(o, m, { configurable: true, writable: true, value(this: unknown, l?: string | string[], opt?: { numberingSystem?: string }) {
      return f.call(this, typeof l === 'string' && /^ar(-|$)/.test(l) && !/-u-/.test(l) && !opt?.numberingSystem ? l + '-u-nu-arab' : l, opt);
    } });
  });
  try { return run(); } finally {
    KINDS.forEach((k, i) => { (Intl as unknown as Record<string, unknown>)[k] = real[i]; });
    methods.forEach(([o, m], i) => { Object.defineProperty(o, m, { configurable: true, writable: true, value: realMethods[i] }); });
  }
}
const day = new Date(Date.UTC(2026, 11, 30, 12));

describe('the same digits in every engine', () => {
  test('in "ar", every formatter writes Latin digits, as Node does, even where the engine defaults to Arabic-Indic', () => {
    const seen = likeWebKit(() => [
      displayNumber(0.68, 'ar', { style: 'percent', minimumFractionDigits: 1 }),
      formatNumber(1234.5, 'ar', { format: 'percent', minimumFractionDigits: 1 }),
      fieldNumber(68.25, 'ar'),
      numberFormat('ar', { minimumIntegerDigits: 3 }).format(68),
      dateFormat('ar', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(day),
      relativeFormat('ar', { numeric: 'always', style: 'short' }).format(3, 'day'),
      ar.cascadeLevel(2, '2'),
      // Zero too, which takes its own plural form ("# آخرين") in Arabic.
      ar.avatarMore(0, '0'), ar.chatThoughtFor(0), ar.tableSelected(0, '0'),
    ]);
    expect(seen.filter((s) => s !== latinDigits(s))).toEqual([]);
  });

  test('a Meter and a Progress server-rendered in "ar" write their percentage the same where the engine defaults differently', () => {
    const page = () => renderToString(<SerupaProvider locale={arLocale} labels={ar}>
      <Meter label="Storage" value={68} showValue /><Progress label="Upload" value={41} showValue />
    </SerupaProvider>);
    const text = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };
    expect(text(likeWebKit(page))).toBe(text(page()));
    expect(text(page())).toMatch(/68/);
  });

  test('the patterns server-rendered in "ar" write their times, dates, sizes and amounts the same where the engine defaults differently', () => {
    const text = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };
    for (const page of [<Agenda key="a" />, <Dashboard key="d" />, <Billing key="b" />, <Timesheet key="t" />]) {
      const html = () => renderToString(<SerupaProvider locale={arLocale} labels={ar}>{page}</SerupaProvider>);
      const shown = text(html());
      expect(text(likeWebKit(html)), String(page.key)).toBe(shown);
      expect(shown).toMatch(/[0-9]/);
    }
  });

  test('a locale the engine has no data for gets its own digits all the same: ckb and sd in Arabic-Indic, as in Node', () => {
    const digits = (s: string) => s.replace(/[^\p{Nd}]/gu, '');
    expect([displayNumber(68, 'ckb'), displayNumber(68, 'sd'), displayNumber(68, 'ar-EG'), displayNumber(68, 'fa'), displayNumber(68, 'bn'), displayNumber(68, 'ar'), displayNumber(68, 'ar-u-nu-arab'), displayNumber(68, 'en')].map(digits))
      .toEqual(['٦٨', '٦٨', '٦٨', '۶۸', '৬৮', '68', '٦٨', '68']);
  });
});
