'use client';
import * as React from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Container } from '../../components/Container/Container';
import { DatePicker } from '../../components/DatePicker/DatePicker';
import { Field } from '../../components/Field/Field';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { Link } from '../../components/Link/Link';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Radio, RadioGroup } from '../../components/Radio/Radio';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Timeline, TimelineItem } from '../../components/Timeline/Timeline';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { useLocale } from '../../internal/provider';

/* Late payment: a payment was missed, and here are the ways out. For an app to copy. What it carries (WCAG 2.2):
   - 3.3.2, 3.3.4: each way says what it costs and when, and the button repeats it.
   - 1.3.1: the ways are a named group of radios, and what happens next is an ordered list with its days.
   - 3.3.1: a day that's missing is said beside its field, which takes focus.
   - 2.4.3: once it's settled, the new page's h1 takes focus.
   Money and dates are the app's job: onSettle gets what was chosen. Reject its promise when it fails. */

export type LateChoice = 'now' | 'split' | 'later' | 'help';
export interface LateAnswer {
  kind: LateChoice;
  /** What's paid today. */
  today: number;
  /** What's paid later, and the day, "yyyy-mm-dd". */
  later?: { amount: number; day: string } | undefined;
}
export interface LatePaymentProps {
  /** What was missed. Default: a demo phone. */
  payment?: { item: string; amount: number; due: string } | undefined;
  /** The day it is, "yyyy-mm-dd". Default: the demo's. */
  today?: string | undefined;
  /** What a late day costs, and the most it can come to. Default: Rp 1,000 and Rp 30,000. */
  lateFee?: { perDay: number; atMost: number } | undefined;
  /** How many days later it can be paid. Default: 30. */
  longest?: number | undefined;
  /** The account payments come from, as the bank writes it. Default: the demo's. */
  bank?: string | undefined;
  /** A number with people behind it. Default: a demo number. */
  phone?: string | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** The way chosen at first. Default: 'now'. */
  defaultChoice?: LateChoice | undefined;
  /** Takes the payment, moves it, or asks for a call. Return a promise: a rejection says nothing has changed. */
  onSettle?: ((answer: LateAnswer) => unknown) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const utc = (iso: string) => Date.parse(iso + 'T00:00:00Z');
const addDays = (iso: string, n: number) => new Date(utc(iso) + n * 86_400_000).toISOString().slice(0, 10);

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Payments', href: '#payments' }, { label: 'Shops', href: '#shops' }, { label: 'Help', href: '#help' }];

/** A missed payment, and four ways to put it right. */
export function LatePayment({ payment = { item: 'Phone', amount: 645_000, due: '2026-03-29' }, today = '2026-04-02', lateFee = { perDay: 1_000, atMost: 30_000 }, longest = 30, bank = 'BCA, ending in 4021', phone = '021 555 0188', currency = 'IDR', defaultChoice = 'now', onSettle, online }: LatePaymentProps) {
  const locale = useLocale(), id = React.useId();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const date = (iso: string) => formatDate(iso, locale, { options: { month: 'long', day: 'numeric' } });
  const days = Math.max(1, Math.round((utc(today) - utc(payment.due)) / 86_400_000)), fee = Math.min(lateFee.atMost, days * lateFee.perDay), owed = payment.amount + fee;
  const half = Math.ceil(owed / 2), secondHalf = addDays(today, 14), paused = addDays(today, 14);

  const [choice, setChoice] = React.useState(defaultChoice);
  const [to, setTo] = React.useState<string | null>(null);
  const [noDay, setNoDay] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const title = React.useRef<HTMLHeadingElement>(null), dayField = React.useRef<HTMLInputElement>(null), inFlight = React.useRef(false);
  React.useEffect(() => { if (done) { window.scrollTo({ top: 0, behavior: 'instant' }); title.current?.focus({ preventScroll: true }); } }, [done]);

  const answer: LateAnswer = choice === 'now' ? { kind: choice, today: owed } : choice === 'split' ? { kind: choice, today: half, later: { amount: owed - half, day: secondHalf } }
    : choice === 'later' ? { kind: choice, today: 0, later: to ? { amount: owed, day: to } : undefined } : { kind: choice, today: 0 };
  const settle = () => {
    if (inFlight.current) return;
    if (choice === 'later' && !to) { setNoDay(true); dayField.current?.focus(); return; }
    inFlight.current = true; setBusy(true); setFailed(false);
    void Promise.resolve().then(() => onSettle?.(answer)).then(() => setDone(true), () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };

  const steps: { title: string; time: string; detail: string }[] = [
    ...(answer.today ? [{ title: `You pay ${money(answer.today)}`, time: 'Today', detail: `From ${bank}.` }] : []),
    ...(choice === 'help' ? [{ title: 'The fee stops', time: 'Today', detail: `It stays at ${money(fee)} until ${date(paused)}.` }, { title: 'We call you', time: 'Tomorrow, 9 AM to 5 PM', detail: 'To find an amount you can keep up with. You can say no to it.' }]
      : choice === 'now' ? [{ title: 'It’s settled', time: 'Today', detail: 'The next payment keeps its date.' }]
        : [...(choice === 'later' ? [{ title: 'The fee stops', time: 'Today', detail: `It stays at ${money(fee)}.` }] : []), { title: `You pay ${money(answer.later?.amount ?? owed)}`, time: answer.later ? date(answer.later.day) : 'The day you choose', detail: 'We remind you three days before.' }]),
  ];
  const next = <Timeline>{steps.map((s, i) => <TimelineItem key={s.time + s.title} title={s.title} time={s.time} tone={i ? 'neutral' : 'primary'}>{s.detail}</TimelineItem>)}</Timeline>;

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme Pay" links={LINKS} current="Payments" search={false} />
      <main id="main" className="outline-none">
        {done ? (
          <Container size="md" className="flex flex-col gap-8 py-12">
            <Heading level={1} ref={title} tabIndex={-1} className="text-balance outline-none">{choice === 'now' ? 'Paid, and you’re back on track' : choice === 'help' ? 'We’ll call you tomorrow' : `You’re set until ${date(answer.later?.day ?? today)}`}</Heading>
            {next}
            <p className="m-0 text-fg-secondary">If something changes, call us on <Link href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</Link>.</p>
          </Container>
        ) : (
          <Container size="lg" className="flex flex-col gap-8 py-8">
            <OfflineBanner online={online} placement="inline">You can look at the choices. Paying or moving it needs a connection.</OfflineBanner>
            <div className="flex flex-col gap-2">
              <Heading level={1} className="text-balance">{`Your ${payment.item.toLowerCase()} payment is ${days} ${days === 1 ? 'day' : 'days'} late`}</Heading>
              <p className="m-0 text-fg-secondary">{`${money(payment.amount)} was due on ${date(payment.due)}. ${fee < lateFee.atMost ? `The late fee is ${money(fee)} so far, and never more than ${money(lateFee.atMost)}.` : `The late fee is ${money(fee)}, and won’t go up.`}`}</p>
            </div>
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-5">
              <div className="flex min-w-0 flex-col gap-5 lg:col-span-3">
                <Field group label="What works for you?">
                  <RadioGroup variant="card" value={choice} onValueChange={(v) => { setChoice(v); setFailed(false); }}>
                    <Radio value="now" description={`${money(owed)}, and it’s over.`}>Pay it today</Radio>
                    <Radio value="split" description={`${money(half)} today and ${money(owed - half)} on ${date(secondHalf)}. No more fees.`}>Pay half today</Radio>
                    <Radio value="later" description={`Any day until ${date(addDays(today, longest))}. The fee stops while you wait.`}>Pay on another day</Radio>
                    <Radio value="help" description="We stop the fee for two weeks and call you to find a way.">I can’t pay this</Radio>
                  </RadioGroup>
                </Field>
                {choice === 'later' ? (
                  <Field label="Which day?" error={noDay && !to ? 'Choose a day, such as the day after you’re paid.' : undefined}>
                    <DatePicker ref={dayField} value={to} min={addDays(today, 1)} max={addDays(today, longest)} onValueChange={(_, { iso }) => setTo(iso)} />
                  </Field>
                ) : null}
              </div>
              <Card as="section" variant="elevated" aria-labelledby={id} className="top-8 flex flex-col gap-5 lg:sticky lg:col-span-2">
                <Heading level={2} size="lg" id={id}>What happens next</Heading>
                <div aria-live="polite">{next}</div>
                {failed ? <Alert tone="danger" title="Nothing has changed">Something went wrong on our side, and no money was taken. Try again in a minute.</Alert> : null}
                <Button size="lg" className="w-full" loading={busy} onClick={settle}>{answer.today ? `Pay ${money(answer.today)}` : choice === 'help' ? 'Call me' : to ? `Move it to ${date(to)}` : 'Move it'}</Button>
                <p className="m-0 text-sm text-fg-secondary">Nobody else is told, and nobody will visit. Rather talk? Call <Link href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</Link>.</p>
              </Card>
            </div>
          </Container>
        )}
      </main>
    </div>
  );
}
