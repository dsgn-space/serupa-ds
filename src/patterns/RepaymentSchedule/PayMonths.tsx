'use client';
import * as React from 'react';
import { Card } from '../../components/Card/Card';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { Heading } from '../../components/Heading/Heading';
import { useLocale } from '../../internal/provider';
import { monthsOf, type PayLine } from './payPlans';

/* Everything still owed as a run of months that gets shorter, down to the day it's done. Press a month to see what it's
   made of: each block in a bar is one payment. */

export interface PayMonthsProps {
  lines: readonly PayLine[];
  money: (n: number) => string;
  day: (iso: string) => string;
  month: (iso: string) => string;
}

/** A size worked out here, set through the element too: a strict Content Security Policy blocks it in server HTML. */
const sized = (style: React.CSSProperties) => ({ style, ref: (el: HTMLElement | null) => { if (el) Object.assign(el.style, style); } });

/** The months to come, and what the chosen one is made of: each block in a bar is one payment. */
export function PayMonths({ lines, money, day, month }: PayMonthsProps) {
  const locale = useLocale(), id = React.useId();
  const months = monthsOf(lines), most = Math.max(...months.map((m) => m.total), 1);
  const short = (m: string) => formatDate(m + '-01', locale, { options: { month: 'short' } });
  const [picked, setPicked] = React.useState<string | null>(null);
  const shown = months.find((m) => m.month === picked) ?? months[0], last = lines.at(-1);
  if (!shown || !last) return null;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Heading level={2} size="lg" id={id}>{`You’re done on ${formatDate(last.day, locale, { options: { month: 'long', day: 'numeric' } })}`}</Heading>
        <p className="m-0 text-fg-secondary">Every payment left, month by month. Press a month to see what it’s made of.</p>
      </div>
      <Card className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <ul role="list" className="m-0 flex list-none gap-2 p-0 lg:col-span-2">
          {months.map((m) => (
            <li key={m.month} className="min-w-0 flex-1">
              <button type="button" aria-pressed={m === shown} aria-label={`${short(m.month)}, ${money(m.total)}`} onClick={() => setPicked(m.month)}
                className="flex w-full cursor-pointer flex-col items-stretch gap-2 rounded-md border-0 bg-transparent p-0 text-sm text-fg">
                <span className="flex h-40 items-end"><span className="flex w-full flex-col gap-px" {...sized({ height: `${(m.total / most) * 100}%` })}>{m.lines.map((l) => <span key={l.plan.id + l.n} className={`w-full rounded-sm ${m === shown ? 'bg-accent' : 'bg-border-strong'}`} {...sized({ flexGrow: l.amount })} />)}</span></span>
                <span className={m === shown ? 'font-semibold' : 'text-fg-secondary'}>{short(m.month)}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex min-w-0 flex-col gap-3" aria-live="polite">
          <Heading level={3} size="base">{month(shown.month)}</Heading>
          <p className="m-0 text-3xl font-semibold tabular-nums">{money(shown.total)}</p>
          <ul role="list" className="m-0 flex list-none flex-col divide-y divide-separator p-0">
            {shown.lines.map((l) => <li key={l.plan.id + l.n} className="flex justify-between gap-3 py-2"><span className="min-w-0">{l.plan.item}<span className="block text-sm text-fg-secondary">{day(l.day)}</span></span><span className="tabular-nums">{money(l.amount)}</span></li>)}
          </ul>
        </div>
      </Card>
    </section>
  );
}
