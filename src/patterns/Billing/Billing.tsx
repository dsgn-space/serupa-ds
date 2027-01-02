'use client';
import * as React from 'react';
import { MaskedValue } from '../../components/MaskedValue/MaskedValue';
import { AccountBalance, AccountBalanceWallet, CreditCard } from '../../material/icons';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { Link } from '../../components/Link/Link';
import { Meter } from '../../components/Meter/Meter';
import { Dialog } from '../../components/Dialog/Dialog';
import { Alert } from '../../components/Alert/Alert';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/Table/Table';
import { Toaster, toast } from '../../components/Toast/Toast';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { useLocale } from '../../internal/provider';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Stack } from '../../components/Stack/Stack';
import { Workspace } from '../../blocks/Workspace/Workspace';
import { IconTile } from '../../components/IconTile/IconTile';
import { CARD_LOGOS } from './billingLogos';

/* Billing: the plan with what it costs, how that adds up and when it renews, how much of it is used, how it's paid (a
   card, a direct debit or an e-wallet), who the invoices go to, past invoices, and cancelling. For an app to copy. What it carries (WCAG 2.2, and the Ethical design rules):
   - The plan says what it costs and the day it renews, in the reader's locale, before anyone looks for it.
   - Cancelling takes no more steps than signing up: one button, then a dialog that says what changes and when, with
     Keep my plan and Cancel plan side by side, the same size. Nothing is deleted, and a canceled plan can be resumed.
   - 1.4.1: usage says how much in words ("4 of 10 seats"), and "almost full" in words too, not only in color.
   - 1.3.1: invoices are a table with a caption; each Download link names its invoice ("Download the invoice of
     1 October 2026").
   - 3.3.1: a card that runs out before the next payment says so, in words as well as a badge, and so does a plan
     with no way to pay yet, each with the way to fix it.
   - 3.3.1, 4.1.3: a failed payment says so at the top, with the way to fix it; a cancel that fails says so in the
     dialog, which stays open; cancelling and resuming are said in a toast.
   - 4.1.3: while billing loads, main is busy with one placeholder name ("Loading billing"); a failed load says so,
     with Try again.
   Taking payments and storing the plan are the app's job: onCancel and onResume get the choices. */

export interface BillingPlan {
  name: string;
  /** The price per interval, in the currency's main unit (24 for $24). */
  price: number;
  currency: string;
  interval: 'month' | 'year';
  /** The price of one seat per interval, for a plan paid by the seat: the plan says "4 seats at $6.00 each". */
  seatPrice?: number | undefined;
  /** The next renewal, or the last day when canceled: "2026-12-01". */
  renews: string;
  /** Canceled: it stays active until `renews`, then stops. */
  cancelled?: boolean | undefined;
}
export interface BillingUsage { seats: { used: number; limit: number }; storageGb: { used: number; limit: number } }
export interface BillingCard { brand: string; last4: string; expires: string }
/** How the plan is paid: a card, a direct debit from a bank account, or an e-wallet. */
export type BillingPaymentMethod =
  | ({ kind: 'card' } & BillingCard)
  | { kind: 'bank'; bank: string; last4: string }
  | { kind: 'ewallet'; provider: string; phoneLast4: string };
/** Who the invoices are made out to, and the address they're sent to. */
export interface BillingDetails { company: string; email: string; address: string }
export interface BillingInvoice { id: string; /** Its number, as on the invoice: "INV-0031". */ number: string; date: string; amount: number; status: 'paid' | 'due' | 'failed'; href: string }

export interface BillingProps {
  /** The plan. Default: a demo Team plan. */
  plan?: BillingPlan | undefined;
  /** How much of the plan is used. Default: demo numbers. */
  usage?: BillingUsage | undefined;
  /** The card it's paid with. Pass `paymentMethod` instead for a bank account or an e-wallet. */
  card?: BillingCard | undefined;
  /** How it's paid: a card, a direct debit or an e-wallet; null when nothing is on file yet. Wins over `card`. */
  paymentMethod?: BillingPaymentMethod | null | undefined;
  /** Who the invoices are made out to and sent to; null leaves the section out. Default: a demo company. */
  details?: BillingDetails | null | undefined;
  /** Where Edit billing details leads. Default: "#billing-details". */
  editDetailsHref?: string | undefined;
  /** Past invoices, newest first. */
  invoices?: readonly BillingInvoice[] | undefined;
  /** Cancel plan was confirmed. Return its promise: a rejection keeps the dialog open and says so. */
  onCancel?: (() => unknown) | undefined;
  /** Resume plan was pressed on a canceled plan. */
  onResume?: (() => void) | undefined;
  /** Where Change plan leads. Default: "#plans". */
  changePlanHref?: string | undefined;
  /** Where Update (or Change payment method, or Add payment method) leads. Default: "#card". */
  updateCardHref?: string | undefined;
  /** Billing is on its way: placeholder parts, named once ("Loading billing"). Default: false. */
  loading?: boolean | undefined;
  /** Billing failed to load: a "Couldn’t load billing" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, after a failed load. Return a promise: Try again shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** The plan and card loaded but the invoices didn't: the Invoices section says so, with Try again, which calls onRetry. Default: false. */
  invoicesFailed?: boolean | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demoPlan: BillingPlan = { name: 'Team', price: 24, seatPrice: 6, currency: 'USD', interval: 'month', renews: '2026-12-01' };
const demoUsage: BillingUsage = { seats: { used: 4, limit: 10 }, storageGb: { used: 8.6, limit: 10 } };
const demoCard: BillingCard = { brand: 'Visa', last4: '4242', expires: '2028-04' };
const demoDetails: BillingDetails = { company: 'Acme Inc.', email: 'billing@acme.example', address: 'Jl. Sudirman 21, Jakarta 12920, Indonesia' };
const demoInvoices: BillingInvoice[] = [
  { id: 'in3', number: 'INV-0031', date: '2026-11-01', amount: 24, status: 'paid', href: '#invoice-in3' },
  { id: 'in2', number: 'INV-0030', date: '2026-10-01', amount: 24, status: 'paid', href: '#invoice-in2' },
  { id: 'in1', number: 'INV-0029', date: '2026-09-01', amount: 24, status: 'paid', href: '#invoice-in1' },
];

// "1 December 2026" in the reader's locale for "2026-12-01", read as that calendar day wherever the reader is; a
// month ("2028-04") as "April 2028"; anything else as it came.
export function billingDate(iso: string, locale: string): string {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(iso);
  if (!m) return iso;
  return (m[3] ? formatDate(iso, locale, { dateStyle: 'long' }) : formatDate(`${iso}-01`, locale, { options: { month: 'long', year: 'numeric' } })) || iso;
}

/** An amount in the reader's locale: "$24.00". */
export function money(amount: number, currency: string, locale: string): string {
  return /^[a-z]{3}$/i.test(currency) ? formatNumber(amount, locale, { format: 'currency', currency }) : `${amount} ${currency}`;
}

/** The method, its number masked: "Visa •••• 4242", "BCA •••• 7781", "GoPay •••• 4410". */
export function MethodName({ method: m }: { method: BillingPaymentMethod }) {
  return m.kind === 'card' ? <>{m.brand} <MaskedValue label="card" value={`••••${m.last4}`} /></>
    : m.kind === 'bank' ? <>{m.bank} <MaskedValue label="account" value={`••••${m.last4}`} /></> : <>{m.provider} <MaskedValue label="phone" value={`••••${m.phoneLast4}`} /></>;
}

const STATUS = { paid: ['Paid', 'success'], due: ['Due', 'warning'], failed: ['Failed', 'danger'] } as const;

/** The billing page: the app’s frame, then main with the h1, the plan, usage, the card and the invoices. */
export function Billing({ plan = demoPlan, usage = demoUsage, card = demoCard, paymentMethod, details = demoDetails, editDetailsHref = '#billing-details', invoices = demoInvoices, onCancel, onResume,
  changePlanHref = '#plans', updateCardHref = '#card', loading = false, loadFailed = false, onRetry, invoicesFailed = false, online }: BillingProps) {
  const locale = useLocale();
  const [cancelled, setCancelled] = React.useState(!!plan.cancelled);
  const [asking, setAsking] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const date = (iso: string) => billingDate(iso, locale);
  const price = money(plan.price, plan.currency, locale);
  const unpaid = invoices.find((i) => i.status === 'failed');
  const method = paymentMethod === undefined ? { kind: 'card' as const, ...card } : paymentMethod;
  const mark = method?.kind === 'card' ? CARD_LOGOS[method.brand.toLowerCase()] : undefined;
  // The way to fix the method names what it is: a card is updated, anything else is changed, and nothing is added.
  const fix = !method ? 'Add payment method' : method.kind === 'card' ? 'Update' : 'Change payment method';
  // A card that runs out before the next payment ("2026-11" before a renewal on "2026-12-01") fails on that day.
  const runsOut = !cancelled && method?.kind === 'card' && method.expires < plan.renews.slice(0, 7);

  // Each opening is a round: a cancel that fails after its dialog closed says nothing in the next one. One that
  // goes through still cancels, as the server did.
  const round = React.useRef(0);
  const ask = (open: boolean) => { round.current++; setAsking(open); setFailed(false); };
  // A cancel that fails, by rejecting or by throwing, keeps the dialog open and says so. The promise goes back to
  // the button, which shows it's busy while it runs.
  const cancel = () => {
    setFailed(false);
    const mine = round.current;
    return Promise.resolve().then(() => onCancel?.()).then(() => {
      setCancelled(true);
      setAsking(false);
      toast({ title: `Canceled. ${plan.name} stays active until ${date(plan.renews)}.` });
    }, () => { if (mine === round.current) setFailed(true); });
  };
  const [busy, setBusy] = React.useState(false);
  const inFlight = React.useRef(false);
  const confirm = () => { if (inFlight.current) return; inFlight.current = true; setBusy(true); void cancel().finally(() => { inFlight.current = false; setBusy(false); }); };
  const resume = () => { setCancelled(false); onResume?.(); toast({ title: `Resumed. ${plan.name} renews on ${date(plan.renews)}.`, tone: 'success' }); };

  // A limit of 0 is no limit to be near: 0 of 0 isn't almost full.
  const full = (used: number, limit: number) => (limit > 0 && used >= limit * 0.8 ? ', almost full' : '');
  // Canceling swaps Cancel plan for Resume plan: the dialog gives focus back to Resume plan, not to <body>.
  const resumeButton = React.useRef<HTMLButtonElement>(null);

  return (
    <Workspace current="Billing" busy={loading && !loadFailed}>
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">This is your plan as it was when the page loaded. Changes and payments need a connection.</OfflineBanner>
          <PageHeader title="Billing" />
          {loadFailed ? <EmptyLoadFailed title="Couldn’t load billing" onRetry={onRetry} headingLevel={2} /> : loading ? (
            ['Plan', 'Usage', 'Invoices'].map((t, i) => (
              <section key={t} aria-labelledby={`billing-loading-${i}`} className="flex flex-col gap-4">
                <Heading level={2} size="lg" id={`billing-loading-${i}`}>{t}</Heading>
                <Card><Skeleton shape="text" lines={3} label={i === 0 ? 'Loading billing' : ''} /></Card>
              </section>
            ))
          ) : <>
            {unpaid ? (
              <Alert tone="danger" title={`The payment on ${date(unpaid.date)} failed`}
                actions={<Link href={updateCardHref}>{fix}</Link>}>
                {method?.kind === 'card' ? 'Update your card' : method ? 'Change your payment method' : 'Add a payment method'} to keep {plan.name}. We’ll try the payment again when you do.
              </Alert>
            ) : null}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section aria-labelledby="billing-plan" className="flex flex-col gap-4">
              <Heading level={2} size="lg" id="billing-plan">Plan</Heading>
              <Card className="flex flex-1 flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="m-0 text-lg font-semibold wrap-anywhere">{plan.name}{cancelled ? <Badge tone="warning" className="ms-2">Canceled</Badge> : null}</p>
                  <div className="flex flex-wrap gap-2">
                    {cancelled ? <Button ref={resumeButton} onClick={resume}>Resume plan</Button> : <>
                      <Button href={changePlanHref} variant="outline">Change plan</Button>
                      <Button variant="ghost" onClick={() => ask(true)}>Cancel plan</Button>
                    </>}
                  </div>
                </div>
                <div className="mt-auto flex flex-col gap-1">
                  <p className="m-0 text-fg-secondary"><span className="text-3xl font-semibold tabular-nums text-fg">{price}</span> per {plan.interval}</p>
                  <p className="m-0 text-sm text-fg-secondary">
                    {cancelled ? `Active until ${date(plan.renews)}. Your data is kept after that.`
                      : `${plan.seatPrice ? `${formatNumber(usage.seats.used, locale)} ${usage.seats.used === 1 ? 'seat' : 'seats'} at ${money(plan.seatPrice, plan.currency, locale)} each. ` : ''}Renews on ${date(plan.renews)}.`}
                  </p>
                </div>
              </Card>
            </section>

            <section aria-labelledby="billing-usage" className="flex flex-col gap-4">
              <Heading level={2} size="lg" id="billing-usage">Usage</Heading>
              <Card className="flex flex-1 flex-col justify-center gap-6">
                <Meter label="Seats" showValue value={usage.seats.used} max={usage.seats.limit} high={usage.seats.limit * 0.8} optimum={0}
                  formatValue={(v, _, max) => `${formatNumber(v, locale)} of ${formatNumber(max, locale)} ${max === 1 ? 'seat' : 'seats'}${full(v, max)}`} />
                <Meter label="Storage" showValue value={usage.storageGb.used} max={usage.storageGb.limit} high={usage.storageGb.limit * 0.8} optimum={0}
                  formatValue={(v, _, max) => `${formatNumber(v, locale)} GB of ${formatNumber(max, locale)} GB${full(v, max)}`} />
              </Card>
            </section>
            </div>

            <div className={details ? 'grid grid-cols-1 gap-6 lg:grid-cols-2' : 'grid grid-cols-1 gap-6'}>
            <section aria-labelledby="billing-card" className="flex flex-col gap-4">
              <Heading level={2} size="lg" id="billing-card">Payment method</Heading>
              <Card className="flex flex-1 flex-row flex-wrap items-center gap-4">
                {/* A card shows its brand's mark, on white as on the card itself; anything else, what kind of thing it is. */}
                {mark ? <span aria-hidden="true" className="inline-flex h-10 w-14 shrink-0 items-center justify-center rounded-md border border-separator bg-white p-2">{mark}</span>
                  : <IconTile icon={method?.kind === 'bank' ? AccountBalance : method?.kind === 'ewallet' ? AccountBalanceWallet : CreditCard} />}
                <div className="flex min-w-0 grow basis-40 flex-col gap-0.5">
                  <p className="m-0 font-medium wrap-anywhere">{method ? <MethodName method={method} /> : 'No payment method'}{runsOut ? <Badge tone="warning" className="ms-2">Expires soon</Badge> : null}</p>
                  {method?.kind === 'card' ? <p className="m-0 text-sm text-fg-secondary">Expires {date(method.expires)}</p> : null}
                  {runsOut ? <p className="m-0 text-sm text-fg-secondary">This card expires before your next payment on {date(plan.renews)}.</p>
                    : !method && !cancelled ? <p className="m-0 text-sm text-fg-secondary">Add one by {date(plan.renews)} to keep {plan.name}.</p> : null}
                </div>
                <Button variant="outline" href={updateCardHref}>{fix}</Button>
              </Card>
            </section>
            {details ? (
              <section aria-labelledby="billing-details" className="flex flex-col gap-4">
                <Heading level={2} size="lg" id="billing-details">Billing details</Heading>
                <Card className="flex flex-1 flex-row flex-wrap items-center gap-4">
                  <div className="flex min-w-0 grow basis-40 flex-col gap-0.5">
                    <p className="m-0 font-medium wrap-anywhere">{details.company}</p>
                    <p className="m-0 text-sm text-fg-secondary wrap-anywhere">{details.email}</p>
                    <p className="m-0 text-sm text-fg-secondary">{details.address}</p>
                  </div>
                  <Button variant="outline" href={editDetailsHref} aria-label="Edit billing details">Edit</Button>
                </Card>
              </section>
            ) : null}
            </div>

            <section aria-labelledby="billing-invoices" className="flex flex-col gap-4">
              <Heading level={2} size="lg" id="billing-invoices">Invoices</Heading>
              {invoicesFailed ? <EmptyLoadFailed size="sm" headingLevel={3} title="Couldn’t load your invoices" description="Your plan and payment method aren’t affected." onRetry={onRetry} />
              : invoices.length ? (
                <Table caption="Invoices" hideCaption pinEnd>
                  <TableHead><TableRow>
                    <TableHeaderCell>Date</TableHeaderCell><TableHeaderCell>Invoice</TableHeaderCell><TableHeaderCell align="end">Amount</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell><TableHeaderCell align="end"><span className="sr-only">Download</span></TableHeaderCell>
                  </TableRow></TableHead>
                  <TableBody>{invoices.map((i) => (
                    <TableRow key={i.id}>
                      {/* A table's dates are medium ("Nov 1, 2026"), as List search's, Referral's and Activity log's are: the long form
                          left Status past a phone's edge. Prose keeps the long form. */}
                      <TableCell className="whitespace-nowrap"><time dateTime={i.date}>{formatDate(i.date, locale, { dateStyle: 'medium' }) || i.date}</time></TableCell>
                      <TableCell className="whitespace-nowrap">{i.number}</TableCell>
                      <TableCell align="end">{money(i.amount, plan.currency, locale)}</TableCell>
                      <TableCell><Badge tone={STATUS[i.status][1]}>{STATUS[i.status][0]}</Badge></TableCell>
                      <TableCell align="end" className="whitespace-nowrap"><Button size="sm" variant="ghost" startIcon="download" href={i.href} aria-label={`Download the invoice of ${date(i.date)}`}>Download</Button></TableCell>
                    </TableRow>
                  ))}</TableBody>
                </Table>
              ) : <p className="m-0 text-fg-secondary">No invoices yet. The first comes on {date(plan.renews)}.</p>}
            </section>
          </>}

          <Dialog alert open={asking} onOpenChange={ask} finalFocus={resumeButton} title={`Cancel ${plan.name}?`}
            description={`${plan.name} stays active until ${date(plan.renews)}, and you won’t be charged again. After that, your workspace moves to the Free plan and your data is kept.`}>
            <div className="flex flex-col gap-4">
              {failed ? <Alert tone="danger">Couldn’t cancel {plan.name}. Try again.</Alert> : null}
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => ask(false)}>Keep my plan</Button>
                <Button variant="outline" destructive loading={busy} onClick={confirm}>Cancel plan</Button>
              </div>
            </div>
          </Dialog>
        </Stack>
      <Toaster />
    </Workspace>
  );
}
