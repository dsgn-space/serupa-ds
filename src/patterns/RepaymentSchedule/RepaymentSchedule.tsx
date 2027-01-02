'use client';
import * as React from 'react';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Container } from '../../components/Container/Container';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Progress } from '../../components/Progress/Progress';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Toaster, toast } from '../../components/Toast/Toast';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { useLocale } from '../../internal/provider';
import { PayDialog, type PayAsk } from './PayDialog';
import { PayMonths } from './PayMonths';
import { addMonths, demoPlans, linesOf, payOff, type PayPlan } from './payPlans';

/* Repayment schedule: the next payment, every month after it, and the day it's all paid. For an app to copy. What it
   carries (WCAG 2.2):
   - 3.3.4: every payment is confirmed with its amount and its bank account.
   - 1.3.1, 1.4.1: the months are a list, and a plan's progress is a number beside its bar.
   - 2.4.3: closing the dialog gives focus back. After a payment it goes to the h1, which says what's next.
   - 4.1.3: what was paid is said in a toast.
   Money is the app's job: onPay gets what was agreed. Reject its promise when it fails. */

export type { PayPlan } from './payPlans';
export interface RepaymentScheduleProps {
  /** The plans being paid back. Default: a demo of three. */
  plans?: readonly PayPlan[] | undefined;
  /** The account payments come from, as the bank writes it. Default: the demo's. */
  bank?: string | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** Takes the next payment, or everything left. Return a promise: a rejection says nothing was paid. */
  onPay?: ((payment: { plan: PayPlan; all: boolean; amount: number }) => unknown) | undefined;
  /** The plans are on their way: one placeholder, named once. Default: false. */
  loading?: boolean | undefined;
  /** The plans failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads the plans again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Payments', href: '#payments' }, { label: 'Shops', href: '#shops' }, { label: 'Help', href: '#help' }];

/** What's owed, as months that get shorter until it's done. */
export function RepaymentSchedule({ plans: startPlans = demoPlans, bank = 'BCA, ending in 4021', currency = 'IDR', onPay, loading = false, loadFailed = false, onRetry, online }: RepaymentScheduleProps) {
  const locale = useLocale(), id = React.useId();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const day = (iso: string) => formatDate(iso, locale, { options: { weekday: 'short', month: 'short', day: 'numeric' } });
  const [plans, setPlans] = React.useState(startPlans);
  // What the app passes once loading ends, or a retry works, replaces what was there.
  const waiting = loading || loadFailed;
  const [wasWaiting, setWasWaiting] = React.useState(waiting);
  if (wasWaiting !== waiting) { setWasWaiting(waiting); if (!waiting) setPlans(startPlans); }
  const [ask, setAsk] = React.useState<{ q: PayAsk; open: boolean; n: number } | null>(null);
  const title = React.useRef<HTMLHeadingElement>(null), afterAsk = React.useRef<HTMLElement | null>(null);

  const question = (plan: PayPlan, all: boolean) => { afterAsk.current = null; setAsk((a) => ({ q: { plan, all }, open: true, n: (a?.n ?? 0) + 1 })); };
  const close = () => setAsk((a) => a && { ...a, open: false });
  const pay = ({ plan, all }: PayAsk, amount: number) => Promise.resolve().then(() => onPay?.({ plan, all, amount })).then(() => {
    const over = all || plan.paid + 1 >= plan.of;
    setPlans((list) => (over ? list.filter((p) => p.id !== plan.id) : list.map((p) => (p.id === plan.id ? { ...p, paid: p.paid + 1, due: addMonths(p.due, 1) } : p))));
    afterAsk.current = title.current;   // what was asked from may be gone
    close();
    toast({ title: `Paid ${money(amount)}`, description: over ? `The ${plan.item.toLowerCase()} is all paid.` : `The next one is on ${day(addMonths(plan.due, 1))}.`, tone: 'success' });
  });

  const lines = linesOf(plans), next = lines[0], owed = lines.reduce((n, l) => n + l.amount, 0);
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme Pay" links={LINKS} current="Payments" search={false} />
      <main id="main" className="outline-none" aria-busy={loading && !loadFailed ? true : undefined}>
        <Container size="lg" className="flex flex-col gap-12 py-8">
          <OfflineBanner online={online} placement="inline">Your payments are as they were when the page loaded. Paying needs a connection.</OfflineBanner>
          {waiting ? (
            <div className="flex flex-col gap-6">
              <Heading level={1}>Your payments</Heading>
              {loadFailed ? <EmptyLoadFailed title="Couldn’t load your payments" onRetry={onRetry} headingLevel={2} /> : <Card><Skeleton shape="text" lines={8} label="Loading your payments" /></Card>}
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4">
              <Heading level={1} ref={title} tabIndex={-1} className="text-balance outline-none">{next ? `${money(next.amount)} on ${formatDate(next.day, locale, { options: { weekday: 'long', month: 'long', day: 'numeric' } })}` : 'You don’t owe anything'}</Heading>
              {next ? <><p className="m-0 text-fg-secondary">{`For the ${next.plan.item.toLowerCase()}, payment ${next.n} of ${next.plan.of}. We take it from ${bank}.`}</p><Button size="lg" aria-haspopup="dialog" onClick={() => question(next.plan, false)}>Pay it now</Button></> : null}
            </div>
          )}
          {waiting ? null : !next ? <EmptyState icon="savings" headingLevel={2} title="Nothing to pay back" description="When you borrow or pay a shop later, every payment shows up here, month by month." /> : (
            <>
              <PayMonths lines={lines} money={money} />
              <section aria-labelledby={id} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <Heading level={2} size="lg" id={id}>What you’re paying for</Heading>
                  <p className="m-0 text-fg-secondary">{`${money(owed)} left in all.`}</p>
                </div>
                <Card padding="none">
                  <ul role="list" className="m-0 list-none divide-y divide-separator p-0">
                    {plans.map((p) => {
                      const off = payOff(p);
                      return (
                        <li key={p.id} className="grid grid-cols-1 items-center gap-4 p-5 md:grid-cols-3">
                          <div className="min-w-0"><Heading level={3} size="lg">{p.item}</Heading><p className="m-0 text-sm text-fg-secondary">{p.from}</p></div>
                          <Progress value={p.paid} max={p.of} label={`${money(p.amount)} a month`} showValue formatValue={() => `${p.paid} of ${p.of} paid`} />
                          <div className="flex flex-col items-start gap-1 md:items-end">
                            <Button variant="secondary" aria-haspopup="dialog" aria-label={`Pay it off: ${p.item.toLowerCase()}, ${money(off.amount)}`} onClick={() => question(p, true)}>Pay it off</Button>
                            <p className="m-0 text-sm text-fg-secondary md:text-end">{`${money(off.amount)} today${off.saves ? `, and you save ${money(off.saves)}` : ''}`}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </Card>
              </section>
            </>
          )}
        </Container>
      </main>
      {ask ? <PayDialog key={ask.n} ask={ask.q} open={ask.open} bank={bank} money={money} finalFocus={afterAsk} onClose={close} onPay={pay} /> : null}
      <Toaster />
    </div>
  );
}
