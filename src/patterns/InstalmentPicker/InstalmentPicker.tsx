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
import { AppHeader } from '../../blocks/AppHeader/AppHeader';
import { useLocale } from '../../internal/provider';
import { payDays, quote } from './instalments';

/* Instalment picker: paying for one thing later, in one payment or several. For an app to copy. What it carries
   (WCAG 2.2):
   - 3.3.2, 3.3.4: each choice says what it costs in all before anyone agrees, with the total above the button.
   - 1.3.1: the choices are a named group of radios, each with its payment and its cost.
   - 4.1.3: what the first month comes to is said again when the choice changes it.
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

const demoOwed = { '2026-04': 1_595_000, '2026-05': 1_205_000, '2026-06': 1_205_000, '2026-07': 560_000, '2026-08': 560_000 };

/** Choose how to pay for one thing later, with all of it on the page. */
export function InstalmentPicker({ purchase = { item: 'Washing machine, 8 kg', shop: 'Rumah Terang', price: 4_200_000 }, choices = [1, 3, 6, 12], defaultMonths = choices[0] ?? 1, owed = demoOwed, lateFee = { perDay: 1_000, atMost: 30_000 }, today = '2026-03-25', currency = 'IDR', onAgree, online }: InstalmentPickerProps) {
  const locale = useLocale();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const day = (iso: string) => formatDate(iso, locale, { options: { month: 'long', day: 'numeric' } });
  const [months, setMonths] = React.useState(defaultMonths);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const title = React.useRef<HTMLHeadingElement>(null), inFlight = React.useRef(false);

  const q = quote(purchase.price, months), days = payDays(today, months), first = days[0] ?? today, last = days.at(-1) ?? first;
  const owedFirst = owed[first.slice(0, 7)] ?? 0;

  React.useEffect(() => { if (done) { window.scrollTo({ top: 0, behavior: 'instant' }); title.current?.focus({ preventScroll: true }); } }, [done]);
  const agree = () => {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setFailed(false);
    void Promise.resolve().then(() => onAgree?.({ months, each: q.each, total: q.total, days })).then(() => setDone(true), () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <AppHeader product="Acme Pay" />
      <main id="main" className="py-8 outline-none">
        {done ? (
          <Container size="md" className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <Heading level={1} ref={title} tabIndex={-1} className="text-balance outline-none">Your order is confirmed</Heading>
              <p className="m-0 text-fg-secondary">Nothing is due today. We’ll remind you three days before each payment.</p>
            </div>
            <DescriptionList dividers>
              <DescriptionItem term="Item">{purchase.item}</DescriptionItem>
              <DescriptionItem term="Payment plan">{months === 1 ? money(q.total) : `${money(q.total)} in ${months} payments of ${money(q.each)}`}</DescriptionItem>
              <DescriptionItem term={months === 1 ? 'Due' : 'First payment'}>{day(first)}</DescriptionItem>
              <DescriptionItem term="Returns">Return the item to cancel your plan.</DescriptionItem>
            </DescriptionList>
          </Container>
        ) : (
          <Container size="lg" className="flex flex-col gap-8">
            <OfflineBanner online={online} placement="inline">You can compare the choices. Ordering needs a connection.</OfflineBanner>
            <div className="flex flex-col gap-2">
              <Heading level={1} className="text-balance">Choose a payment plan</Heading>
              <p className="m-0 text-fg-secondary">{`${purchase.item} from ${purchase.shop}, ${money(purchase.price)}. Nothing due today.`}</p>
            </div>
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-5">
              <Field group label="Payment plan" className="lg:col-span-3">
                <RadioGroup variant="card" value={String(months)} onValueChange={(v) => setMonths(Number(v))}>
                  {choices.map((n) => {
                    const o = quote(purchase.price, n);
                    return <Radio key={n} value={String(n)} description={n === 1 ? 'No interest' : `Total ${money(o.total)}, including ${money(o.cost)} in interest and fees`}>{n === 1 ? `Pay in full on ${day(payDays(today, 1)[0] ?? today)}` : `${n} monthly payments of ${money(o.each)}`}</Radio>;
                  })}
                </RadioGroup>
              </Field>
              <Card as="section" variant="elevated" aria-label="Plan summary" className="top-8 flex flex-col gap-5 lg:sticky lg:col-span-2">
                <DescriptionList layout="split">
                  <DescriptionItem term="Price">{money(purchase.price)}</DescriptionItem>
                  <DescriptionItem term="Interest and fees">{money(q.cost)}</DescriptionItem>
                  <DescriptionItem term="Total" emphasis>{money(q.total)}</DescriptionItem>
                  <DescriptionItem term={months === 1 ? 'Due' : 'First and last payment'}>{months === 1 ? day(first) : `${day(first)}, ${day(last)}`}</DescriptionItem>
                </DescriptionList>
                {owedFirst ? <p role="status" className="m-0 border-t border-separator pt-5">{`Including your other plans, you’ll pay ${money(owedFirst + q.each)} in ${formatDate(first, locale, { options: { month: 'long' } })}.`}</p> : null}
                {failed ? <Alert tone="danger" title="The order didn’t go through">Something went wrong on our side, and you owe nothing new. Try again.</Alert> : null}
                <Button size="lg" className="w-full" loading={busy} onClick={agree}>{'Confirm plan'}</Button>
                <p className="m-0 text-sm text-fg-secondary">{`Late payments cost ${money(lateFee.perDay)} a day, up to ${money(lateFee.atMost)}. You can pay early at any time.`}</p>
              </Card>
            </div>
          </Container>
        )}
      </main>
    </div>
  );
}
