'use client';
import * as React from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Container } from '../../components/Container/Container';
import { Field } from '../../components/Field/Field';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Radio, RadioGroup } from '../../components/Radio/Radio';
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { useLocale } from '../../internal/provider';
import { addMonths, dayBefore, demoPlans, yearTotal, type GymPlan, type MembershipChangeTo } from './membership';

/* Membership change: pause it, change the plan, or cancel, all in one place. For an app to copy. What it
   carries (WCAG 2.2):
   - 3.3.2, 3.3.4: what happens and when is a sentence before the button, and the button says it again.
   - 4.1.3: what the year comes to is said again when the choice changes it.
   - 2.4.3: once it's done the h1 says so and takes focus, and there's a way back.
   Saving is the app's job: onChange gets the change, or null when it's taken back. Reject its promise when saving
   fails. */

export type { GymPlan, MembershipChangeTo } from './membership';
export interface MembershipChangeProps {
  /** Every plan, cheapest first. Default: a demo of three. */
  plans?: readonly GymPlan[] | undefined;
  /** The id of the one they have. Default: "anytime". */
  current?: string | undefined;
  /** The day of the next payment, "yyyy-mm-dd". Changes start then. Default: the demo's. */
  nextPayment?: string | undefined;
  /** The longest pause, in months. Default: 3. */
  longestPause?: number | undefined;
  /** What's open at first. Default: 'pause'. */
  defaultTab?: MembershipChangeTo['kind'] | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** What was decided, or null when it's taken back. Return a promise: a rejection says nothing has changed. */
  onChange?: ((change: MembershipChangeTo | null) => unknown) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Classes', href: '#classes' }, { label: 'Coaches', href: '#coaches' }, { label: 'Membership', href: '#membership' }];

/** Pause, change or cancel a membership. */
export function MembershipChange({ plans = demoPlans, current = 'anytime', nextPayment = '2026-04-05', longestPause = 3, defaultTab = 'pause', currency = 'IDR', onChange, online }: MembershipChangeProps) {
  const locale = useLocale();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const date = (iso: string) => formatDate(iso, locale, { options: { month: 'long', day: 'numeric' } });
  const plan = plans.find((p) => p.id === current) ?? plans[0]!, others = plans.filter((p) => p !== plan);

  const [tab, setTab] = React.useState(defaultTab);
  const [months, setMonths] = React.useState(1);
  const [to, setTo] = React.useState(others[0]?.id ?? '');
  const [done, setDone] = React.useState<MembershipChangeTo | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const title = React.useRef<HTMLHeadingElement>(null), inFlight = React.useRef(false);

  const other = others.find((p) => p.id === to) ?? others[0] ?? plan;
  const change: MembershipChangeTo = tab === 'pause' ? { kind: 'pause', months } : tab === 'plan' ? { kind: 'plan', plan: other } : { kind: 'cancel' };
  const total = yearTotal(plan, change), less = yearTotal(plan) - total;
  const back = addMonths(nextPayment, months);

  const save = (next: MembershipChangeTo | null) => {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setFailed(false);
    void Promise.resolve().then(() => onChange?.(next)).then(() => { setDone(next); requestAnimationFrame(() => requestAnimationFrame(() => title.current?.focus())); }, () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };
  const says = tab === 'pause' ? `You pay nothing until ${date(back)}, and then it starts again by itself. We remind you a week before.`
    : tab === 'plan' ? `It starts on ${date(nextPayment)}. Until then you have ${plan.name}, which is paid for.`
      : `You can come until ${date(dayBefore(nextPayment))}, which is paid for. After that we take nothing. No call and no form.`;

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme Gym" links={LINKS} current="Membership" search={false} size="md" />
      <main id="main" className="outline-none">
        <Container size="md" className="flex flex-col gap-8 py-8">
          <OfflineBanner online={online} placement="inline">You can look at what each choice does. Changing anything needs a connection.</OfflineBanner>
          <div className="flex flex-col gap-2">
            <Heading level={1} ref={title} tabIndex={-1} className="text-balance outline-none">{!done ? 'Your membership' : done.kind === 'pause' ? `Paused until ${date(back)}` : done.kind === 'plan' ? `${done.plan.name} from ${date(nextPayment)}` : `Your membership ends on ${date(dayBefore(nextPayment))}`}</Heading>
            <p className="m-0 text-fg-secondary">{done ? says : `${plan.name}, ${money(plan.price)} a month. The next payment is on ${date(nextPayment)}.`}</p>
          </div>
          {done ? null : (
            <div className="flex flex-col items-start gap-6">
              <SegmentedControl size="lg" aria-label="What would you like to do?" value={tab} onValueChange={(v) => { setTab(v); setFailed(false); }} options={[{ value: 'pause', label: 'Pause' }, { value: 'plan', label: 'Change plan' }, { value: 'cancel', label: 'Cancel' }]} />
              {tab === 'pause' ? (
                <Field group label="How long?" className="w-full">
                  <RadioGroup variant="card" orientation="horizontal" value={String(months)} onValueChange={(v) => setMonths(Number(v))}>{Array.from({ length: longestPause }, (_, i) => i + 1).map((n) => <Radio key={n} value={String(n)} description={`Back on ${date(addMonths(nextPayment, n))}`}>{`${n} ${n === 1 ? 'month' : 'months'}`}</Radio>)}</RadioGroup>
                </Field>
              ) : tab === 'plan' ? (
                <Field group label="Which plan?" className="w-full">
                  <RadioGroup variant="card" orientation="horizontal" value={other.id} onValueChange={(v) => setTo(v)}>{others.map((p) => <Radio key={p.id} value={p.id} description={`${money(p.price)} a month. ${p.what}.`}>{p.name}</Radio>)}</RadioGroup>
                </Field>
              ) : null}
            </div>
          )}
          {failed ? <Alert tone="danger" title="Nothing has changed">Something went wrong on our side. Your membership is as it was. Try again in a minute.</Alert> : null}
          <div className="flex flex-col items-start gap-4">
            {done ? <Button size="lg" variant="secondary" loading={busy} onClick={() => save(null)}>Take it back</Button> : (
              <>
                <div className="flex flex-col gap-1">
                  <p className="m-0">{says}</p>
                  <p role="status" className="m-0 text-fg-secondary">{tab === 'cancel' ? `You keep ${money(less)} over the next 12 months.` : `The next 12 months come to ${money(total)}${less ? `, ${money(Math.abs(less))} ${less > 0 ? 'less' : 'more'} than now` : ''}.`}</p>
                </div>
                <Button size="lg" loading={busy} onClick={() => save(change)}>{tab === 'pause' ? `Pause until ${date(back)}` : tab === 'plan' ? `Change to ${other.name}` : 'Cancel my membership'}</Button>
              </>
            )}
          </div>
        </Container>
      </main>
    </div>
  );
}
