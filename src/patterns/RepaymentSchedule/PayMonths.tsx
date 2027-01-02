'use client';
import * as React from 'react';
import { Card } from '../../components/Card/Card';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { Heading } from '../../components/Heading/Heading';
import { useLocale } from '../../internal/provider';
import { monthsOf, type PayLine } from './payPlans';

/* Everything still owed, one line a month, down to the day it's done. */

export interface PayMonthsProps {
  lines: readonly PayLine[];
  money: (n: number) => string;
}

/** The months to come: what each one comes to, and what for. */
export function PayMonths({ lines, money }: PayMonthsProps) {
  const locale = useLocale(), id = React.useId(), last = lines.at(-1);
  const date = (iso: string, options: Intl.DateTimeFormatOptions) => formatDate(iso, locale, { options });
  if (!last) return null;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <Heading level={2} size="lg" id={id}>Upcoming payments</Heading>
        <p className="m-0 text-fg-secondary">{`Last payment ${date(last.day, { month: 'long', day: 'numeric' })}`}</p>
      </div>
      <Card padding="none">
        <ul role="list" className="m-0 list-none divide-y divide-separator p-0">
          {monthsOf(lines).map((m) => (
            <li key={m.month} className="grid grid-cols-2 gap-x-4 gap-y-1 px-5 py-4 md:grid-cols-6">
              <span className="font-semibold">{date(m.month + '-01', { month: 'long' })}</span>
              <span className="text-end font-semibold tabular-nums md:order-last">{money(m.total)}</span>
              <span className="col-span-2 flex flex-wrap gap-x-6 gap-y-1 text-fg-secondary md:col-span-4">{m.lines.map((l) => <span key={l.plan.id + l.n}>{`${l.plan.item}, ${date(l.day, { month: 'short', day: 'numeric' })}`}</span>)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
