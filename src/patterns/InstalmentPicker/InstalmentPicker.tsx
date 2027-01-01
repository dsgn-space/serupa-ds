'use client';
import * as React from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Container } from '../../components/Container/Container';
import { DescriptionItem, DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { Field } from '../../components/Field/Field';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Radio, RadioGroup } from '../../components/Radio/Radio';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { useLocale } from '../../internal/provider';
import { monthsAhead, payDays, quote } from './instalments';

/* Instalment picker: paying for one thing later, in one payment or several. For an app to copy. What it carries
   (WCAG 2.2):
   - 3.3.2, 3.3.4: each choice says what it costs in all before anyone agrees, and the button says what's agreed to.
   - 1.3.1: the choices are a named group of radios, each with its payment and its cost.
   - 1.4.1: the bars say their months in a list a screen reader gets with the amounts.
   - 4.1.3: what next month comes to is said again when the choice changes it.
   - 2.4.3: once it's ordered, the new page's h1 takes focus.
   The order is the app's job: onAgree gets the plan. Reject its promise when it can't go through. */

export interface InstalmentPlan { months: number; each: number; total: number; /** The payments' days, "yyyy-mm-dd". */ days: readonly string[] }
export interface InstalmentPickerProps {
  /** What's being bought, and where. Default: a demo washing machine. */
  purchase?: { item: string; shop: string; price: number } | undefined;
  /** The choices, in months. 1 is all of it in 30 days, for free. Default: 1, 3, 6 and 12. */
  choices?: readonly number[] | undefined;
  /** The one chosen at first. Default: the first. */
  defaultMonths?: number | undefined;
  /** What they pay already, by month: { '2026-04': 1035000 }. Default: the demo's. */
  owed?: Readonly<Record<string, number>> | undefined;
  /** What a late payment costs a day, and at most. Default: Rp 1,000 and Rp 30,000. */
  lateFee?: { perDay: number; atMost: number } | undefined;
  /** The day it is, "yyyy-mm-dd". Default: the demo's. */
  today?: string | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** Places the order. Return a promise: a rejection keeps the choice and says so. */
  onAgree?: ((plan: InstalmentPlan) => unknown) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

/** A size worked out here, set through the element too: a strict Content Security Policy blocks it in server HTML. */
const sized = (style: React.CSSProperties) => ({ style, ref: (el: HTMLElement | null) => { if (el) Object.assign(el.style, style); } });

const demoOwed = { '2026-04': 1_595_000, '2026-05': 1_205_000, '2026-06': 1_205_000, '2026-07': 560_000, '2026-08': 560_000 };

/** Choose how to pay for one thing later, with all of it on the page. */
export function InstalmentPicker({ purchase = { item: 'Washing machine, 8 kg', shop: 'Rumah Terang', price: 4_200_000 }, choices = [1, 3, 6, 12], defaultMonths = choices[0] ?? 1, owed = demoOwed, lateFee = { perDay: 1_000, atMost: 30_000 }, today = '2026-03-25', currency = 'IDR', onAgree, online }: InstalmentPickerProps) {
  const locale = useLocale();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const day = (iso: string) => formatDate(iso, locale, { options: { month: 'long', day: 'numeric' } });
  const monthName = (m: string, month: 'long' | 'short' = 'long') => formatDate(m + '-01', locale, { options: { month } });
  const [months, setMonths] = React.useState(defaultMonths);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const title = React.useRef<HTMLHeadingElement>(null), inFlight = React.useRef(false);

  const q = quote(purchase.price, months), days = payDays(today, months), first = days[0] ?? today, last = days.at(-1) ?? first;
  const ahead = monthsAhead(days, q.each, owed), most = Math.max(...ahead.map((m) => m.owed + m.added));
  const next = ahead[0], hasOwed = ahead.some((m) => m.owed > 0);

  React.useEffect(() => { if (done) { window.scrollTo({ top: 0, behavior: 'instant' }); title.current?.focus({ preventScroll: true }); } }, [done]);
  const agree = () => {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setFailed(false);
    void Promise.resolve().then(() => onAgree?.({ months, each: q.each, total: q.total, days })).then(() => setDone(true), () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <main id="main" className="outline-none">
        {done ? (
          <Container size="md" className="flex flex-col gap-8 py-12">
            <div className="flex flex-col gap-2">
              <Heading level={1} size="4xl" ref={title} tabIndex={-1} className="text-balance outline-none">{`${purchase.shop} has your order`}</Heading>
              <p className="m-0 text-lg text-fg-secondary">You’ve paid nothing today. We’ll remind you three days before each payment.</p>
            </div>
            <DescriptionList dividers>
              <DescriptionItem term="You bought">{purchase.item}</DescriptionItem>
              <DescriptionItem term="You’ll pay">{months === 1 ? money(q.total) : `${money(q.total)} in ${months} payments of ${money(q.each)}`}</DescriptionItem>
              <DescriptionItem term={months === 1 ? 'On' : 'First payment'}>{day(first)}</DescriptionItem>
              <DescriptionItem term="Changed your mind?">Send it back to the shop, and the plan ends with it.</DescriptionItem>
            </DescriptionList>
          </Container>
        ) : (
          <Container size="lg" className="flex flex-col gap-8 py-8">
            <OfflineBanner online={online} placement="inline">You can compare the choices. Ordering needs a connection.</OfflineBanner>
            <div className="flex flex-col gap-2">
              <Heading level={1} size="4xl" className="text-balance">How would you like to pay?</Heading>
              <p className="m-0 text-lg text-fg-secondary">{`${purchase.item} from ${purchase.shop}, ${money(purchase.price)}. Nothing to pay today.`}</p>
            </div>
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-5">
              <Field group label="Pay it back" className="lg:col-span-3">
                <RadioGroup variant="card" value={String(months)} onValueChange={(v) => setMonths(Number(v))}>
                  {choices.map((n) => {
                    const o = quote(purchase.price, n);
                    return <Radio key={n} value={String(n)} description={n === 1 ? 'Free. You pay the shop’s price and nothing more.' : `${money(o.cost)} more than the price, ${money(o.total)} in all.`}>{n === 1 ? `All of it on ${day(payDays(today, 1)[0] ?? today)}` : `${n} payments of ${money(o.each)}`}</Radio>;
                  })}
                </RadioGroup>
              </Field>
              <Card as="section" variant="elevated" aria-label="What you agree to" className="top-8 flex flex-col gap-5 lg:sticky lg:col-span-2">
                <p role="status" className="m-0"><span className="block text-3xl font-semibold tabular-nums">{money((next?.owed ?? 0) + q.each)}</span><span className="text-fg-secondary">{`is what ${monthName(first.slice(0, 7))} comes to${next?.owed ? `. It’s ${money(next.owed)} without this.` : '.'}`}</span></p>
                <div className="flex flex-col gap-3">
                  <ul role="list" aria-label="The months ahead" className="m-0 flex list-none gap-1 p-0">
                    {ahead.map((m) => (
                      <li key={m.month} className="flex min-w-0 flex-1 flex-col gap-1">
                        <span aria-hidden="true" className="flex h-32 flex-col justify-end gap-px">
                          <span className="rounded-sm bg-accent" {...sized({ height: `${(m.added / most) * 100}%` })} />
                          <span className="rounded-sm bg-border-strong" {...sized({ height: `${(m.owed / most) * 100}%` })} />
                        </span>
                        <span aria-hidden="true" className="text-center text-xs text-fg-secondary">{monthName(m.month, 'short').slice(0, 1)}</span>
                        <span className="sr-only">{`${monthName(m.month)}, ${money(m.owed + m.added)}`}</span>
                      </li>
                    ))}
                  </ul>
                  <p aria-hidden="true" className="m-0 flex flex-wrap gap-x-5 gap-y-1 text-sm text-fg-secondary"><span className="inline-flex items-center gap-2"><span className="size-3 rounded-sm bg-accent" />This</span>{hasOwed ? <span className="inline-flex items-center gap-2"><span className="size-3 rounded-sm bg-border-strong" />What you pay already</span> : null}</p>
                </div>
                <DescriptionList layout="split" className="border-t border-separator pt-5">
                  <DescriptionItem term="The price">{money(purchase.price)}</DescriptionItem>
                  <DescriptionItem term="Paying later">{q.cost ? money(q.cost) : 'Free'}</DescriptionItem>
                  <DescriptionItem term="You pay in all" emphasis>{money(q.total)}</DescriptionItem>
                  <DescriptionItem term={months === 1 ? 'Due' : 'First and last payment'}>{months === 1 ? day(first) : `${day(first)}, ${day(last)}`}</DescriptionItem>
                </DescriptionList>
                {failed ? <Alert tone="danger" title="The order didn’t go through">Something went wrong on our side, and you owe nothing new. Try again.</Alert> : null}
                <Button size="lg" className="w-full" loading={busy} onClick={agree}>{`Agree to pay ${money(q.total)}`}</Button>
                <p className="m-0 text-sm text-fg-secondary">{`A late payment costs ${money(lateFee.perDay)} a day, never more than ${money(lateFee.atMost)}. Pay early and you pay less.`}</p>
              </Card>
            </div>
          </Container>
        )}
      </main>
    </div>
  );
}
