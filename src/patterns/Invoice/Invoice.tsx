'use client';
import * as React from 'react';
import { Button } from '../../components/Button/Button';
import { Link } from '../../components/Link/Link';
import { VisuallyHidden } from '../../components/VisuallyHidden/VisuallyHidden';
import { Alert } from '../../components/Alert/Alert';
import { Badge, type BadgeTone } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/Table/Table';
import { DescriptionList, DescriptionItem } from '../../components/DescriptionList/DescriptionList';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Toaster, toast } from '../../components/Toast/Toast';
import { FormattedNumber } from '../../components/FormattedNumber/FormattedNumber';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { Brand } from '../../blocks/AppHeader/AppHeader';
import { Workspace } from '../../blocks/Workspace/Workspace';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Icon } from '../../components/Icon/Icon';
import { IconTile } from '../../components/IconTile/IconTile';
import { Stack } from '../../components/Stack/Stack';

// The decimals a currency is shown in (none for yen or rupiah), as formatNumber writes it in every engine.
const shownDigits = (currency: string) => (formatNumber(0, 'en-US', { format: 'currency', currency, currencyDisplay: 'code' }).split('.')[1] ?? '').length;

/* Invoice: one bill, as the person paying it reads it: whether it's due, paid or overdue in words, who it's from and
   to, its lines as a table, the totals, and a way to pay or keep a copy. For an app to copy. What it carries (WCAG 2.2):
   - 1.4.1, 1.3.1: its state is a word in a badge and a sentence with the day ("Due on March 31, 2025", "Overdue by
     5 days"), never a color alone.
   - 1.3.1: the lines are a table with a caption and column headers, the amounts aligned at the end; the totals are a
     description list, with the amount due named so.
   - 2.4.4: Download names what it downloads ("Download PDF of invoice INV-2041"), starting with the words it shows (2.5.3).
   - 3.3.4, 4.1.3: Pay shows it's busy and marks the invoice paid only once the server says so; a payment that fails
     says so next to the button.
   - 2.4.3, 4.1.3: once paid, the Pay button is gone, so focus goes to the h1; the state says "Paid" and a toast says so.
   - 4.1.3, 3.3.1: while the invoice loads, a placeholder named once; a failed load says so, with Try again.
   Paying is the app's job: onPay is called with the amount due; reject its promise when the payment fails. */

export interface InvoiceLine {
  id: string;
  /** What it's for: "Design system workshop, 2 days". */
  description: string;
  quantity: number;
  /** The price of one, in the currency's main unit. */
  price: number;
}
export interface InvoiceInfo {
  /** What it's called: "INV-2041". */
  number: string;
  /** When it was issued and when it's due, as "yyyy-mm-dd". */
  issued: string;
  due: string;
  /** When it was paid, as "yyyy-mm-dd", or empty. */
  paid: string;
  /** Who it's from and to, a line each. */
  from: readonly string[];
  to: readonly string[];
  lines: readonly InvoiceLine[];
  /** The tax rate, as a fraction: 0.11 for 11%. */
  taxRate: number;
  /** Where the PDF is. */
  pdf: string;
}

export interface InvoiceProps {
  /** The invoice. Default: a demo invoice that's due. */
  invoice?: InvoiceInfo | undefined;
  /** An ISO 4217 code. Default: "USD". */
  currency?: string | undefined;
  /** Today, as "yyyy-mm-dd", to say whether it's overdue. Default: "2025-03-20", for the demo. */
  today?: string | undefined;
  /** Pays the amount due. Return its promise: a rejection says so. Without it there is no Pay button. */
  onPay?: ((amount: number) => unknown) | undefined;
  /** The invoice is on its way from the server: placeholders, named once ("Loading invoice"). Default: false. */
  loading?: boolean | undefined;
  /** The invoice failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads the invoice again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: InvoiceInfo = {
  number: 'INV-2041', issued: '2025-03-01', due: '2025-03-31', paid: '',
  from: ['Acme Studio', 'Jl. Braga No. 12', 'Bandung 40111, Indonesia'],
  to: ['Lima & Co.', 'Jl. Sudirman 5', 'Jakarta 10220, Indonesia'],
  lines: [
    { id: 'l1', description: 'Design system workshop, 2 days', quantity: 2, price: 1200 },
    { id: 'l2', description: 'Component audit', quantity: 1, price: 800 },
    { id: 'l3', description: 'Travel, Jakarta and back', quantity: 1, price: 140 },
  ],
  taxRate: 0.11, pdf: '#inv-2041.pdf',
};

const DAY = 864e5;

// Each formatter made once per locale and options, not on every render (Gemini, 1 Jan).
// module state: a formatter for a locale and its options, the same for every request: it holds nothing of one.
const formats = new Map<string, Intl.DateTimeFormat>();
const dateFormat = (locale: string | undefined, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
  const key = (locale ?? '') + JSON.stringify(opts);
  let f = formats.get(key);
  if (!f) formats.set(key, f = new Intl.DateTimeFormat(locale, opts));
  return f;
};
const day = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y!, m! - 1, d); };

/** The invoice's sums, each in whole cents (or to `digits` decimals: 0 for yen, which has no cents): before tax, the
    tax, and the total. */
export function invoiceTotals(lines: readonly InvoiceLine[], taxRate: number, digits = 2): { subtotal: number; tax: number; total: number } {
  // Rounded to cents, so 3 × 0.10 is 0.30 and not the arithmetic's 0.30000000000000004, which onPay would get.
  const unit = 10 ** digits;
  const cents = (n: number) => Math.round(n * unit) / unit;
  const subtotal = cents(lines.reduce((n, l) => n + l.quantity * l.price, 0));
  const tax = cents(subtotal * taxRate);
  return { subtotal, tax, total: cents(subtotal + tax) };
}

/** Where the invoice stands on a day: paid, due (with the days left), or overdue (with the days late). */
export function invoiceState(inv: Pick<InvoiceInfo, 'due' | 'paid'>, today: string): { state: 'paid' | 'due' | 'overdue'; days: number } {
  if (inv.paid) return { state: 'paid', days: 0 };
  const days = Math.round((day(inv.due).getTime() - day(today).getTime()) / DAY);
  return days < 0 ? { state: 'overdue', days: -days } : { state: 'due', days };
}

const BADGE: Record<'paid' | 'due' | 'overdue', { label: string; tone: BadgeTone }> = {
  paid: { label: 'Paid', tone: 'success' }, due: { label: 'Due', tone: 'warning' }, overdue: { label: 'Overdue', tone: 'danger' },
};

const LOOK = { paid: { icon: 'check', tone: 'success' }, due: { icon: 'schedule', tone: 'warning' }, overdue: { icon: 'priority_high', tone: 'danger' } } as const;

/** The invoice page: the app's frame, then main with the invoice's h1, where it stands, its lines and totals. */
export function Invoice({ invoice: start = demo, currency = 'USD', today = '2025-03-20', onPay, loading = false, loadFailed = false, onRetry, online }: InvoiceProps) {
  const locale = useLocale(undefined);
  const [inv, setInv] = React.useState(start);
  // What the app passes once loading ends replaces what was there, which was empty or the demo.
  const [wasLoading, setWasLoading] = React.useState(loading);
  if (wasLoading !== loading) { setWasLoading(loading); if (!loading) { setInv(start); } }
  const [busy, setBusy] = React.useState(false);
  const inFlight = React.useRef(false);
  const [failed, setFailed] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const money = (n: number) => <FormattedNumber value={n} format="currency" currency={currency} />;
  const date = (s: string) => dateFormat(locale, { dateStyle: 'long', calendar: 'gregory', numberingSystem: 'latn' }).format(day(s));
  // In the decimals the amounts are shown in, so onPay gets the total the page shows.
  const sums = invoiceTotals(inv.lines, inv.taxRate, shownDigits(currency));
  const where = invoiceState(inv, today);
  const name = `Invoice ${inv.number}`;
  const sentence = where.state === 'paid' ? `Paid on ${date(inv.paid)}.`
    : where.state === 'overdue' ? `Overdue by ${formatNumber(where.days, locale)} ${where.days === 1 ? 'day' : 'days'}. It was due on ${date(inv.due)}.`
    : `Due on ${date(inv.due)}${where.days === 0 ? ', today' : ''}.`;

  const pay = () => {
    setFailed(false);
    if (inFlight.current) return;   // a second press before the button shows it's busy sends nothing
    inFlight.current = true;
    setBusy(true);
    void Promise.resolve().then(() => onPay?.(sums.total)).then(() => {
      setInv((i) => ({ ...i, paid: today }));
      toast({ title: `${name} is paid`, tone: 'success' });
    }, () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };
  // The Pay button goes once it's paid, so focus goes to the page's h1.
  const was = React.useRef(!!inv.paid);
  React.useEffect(() => { if (inv.paid && !was.current) heading.current?.focus(); was.current = !!inv.paid; }, [inv.paid]);

  const h2 = 'm-0 text-lg font-semibold';
  return (
    <Workspace current="Billing" background="muted" size="md" busy={loading && !loadFailed}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">This is the invoice as it was when the page loaded. Paying needs a connection.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: 'Invoices', href: '#invoices' }, { label: inv.number }]} title={name} headingRef={heading} />

          <div className="flex flex-col gap-6 pt-6">
            {loadFailed ? <EmptyLoadFailed title="Couldn’t load the invoice" onRetry={onRetry} headingLevel={2} />
              : loading ? <Card><Skeleton shape="text" lines={6} label="Loading invoice" /></Card> : <>
                <Card as="section" aria-labelledby="standing" className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <IconTile icon={LOOK[where.state].icon} tone={LOOK[where.state].tone} size="lg" />
                    <div className="flex min-w-0 grow basis-60 flex-col gap-1">
                      <h2 id="standing" className="m-0 flex flex-wrap items-center gap-3 text-2xl font-semibold tabular-nums">
                        {money(sums.total)} {inv.paid ? 'paid' : 'to pay'}
                        <Badge tone={BADGE[where.state].tone}>{BADGE[where.state].label}</Badge>
                      </h2>
                      <p className="m-0 text-fg-secondary">{sentence}</p>
                    </div>
                    <div data-print="hide" className="flex flex-wrap items-center gap-4">
                      <Link href={inv.pdf} download className="inline-flex items-center gap-1"><Icon name="download" size="sm" />Download PDF<VisuallyHidden> of invoice {inv.number}</VisuallyHidden></Link>
                      {onPay && !inv.paid ? <Button startIcon="credit_card" loading={busy} onClick={pay}>Pay {money(sums.total)}</Button> : null}
                    </div>
                  </div>
                  {failed ? <Alert tone="danger">The payment didn’t go through. Nothing was taken; try again, or use another card.</Alert> : null}
                </Card>

                {/* The invoice itself, laid out as it prints. */}
                <Card padding="none" className="flex flex-col gap-8 p-5 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator pb-6">
                  <p className="m-0 text-xl font-semibold"><Brand /></p>
                  <p className="m-0 text-end text-sm text-fg-secondary">Invoice<span className="block text-base font-medium text-fg">{inv.number}</span></p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  <section aria-labelledby="from">
                    <h2 id="from" className="m-0 text-sm font-semibold text-fg-secondary">From</h2>
                    <address className="not-italic">{inv.from.map((l, i) => <div key={i}>{l}</div>)}</address>
                  </section>
                  <section aria-labelledby="to">
                    <h2 id="to" className="m-0 text-sm font-semibold text-fg-secondary">To</h2>
                    <address className="not-italic">{inv.to.map((l, i) => <div key={i}>{l}</div>)}</address>
                  </section>
                  <section aria-labelledby="dates">
                    <h2 id="dates" className="m-0 text-sm font-semibold text-fg-secondary">Dates</h2>
                    <DescriptionList>
                      <DescriptionItem term="Issued"><time dateTime={inv.issued}>{date(inv.issued)}</time></DescriptionItem>
                      <DescriptionItem term="Due"><time dateTime={inv.due}>{date(inv.due)}</time></DescriptionItem>
                    </DescriptionList>
                  </section>
                </div>

                <section aria-labelledby="lines" className="flex flex-col gap-4">
                  <h2 id="lines" className={h2}>What it’s for</h2>
                  <Table caption={`Lines of invoice ${inv.number}`} hideCaption>
                    <TableHead><TableRow>
                      {/* On a phone the quantity and the price go under each description ("2 × $1,200.00") rather than in
                         columns of their own, so the lines fit a 390px screen in every language. */}
                      <TableHeaderCell>Description</TableHeaderCell>
                      <TableHeaderCell align="end" className="hidden sm:table-cell">Quantity</TableHeaderCell>
                      <TableHeaderCell align="end" className="hidden sm:table-cell">Price</TableHeaderCell>
                      <TableHeaderCell align="end">Amount</TableHeaderCell>
                    </TableRow></TableHead>
                    <TableBody>{inv.lines.map((l) => (
                      <TableRow key={l.id}>
                        <TableCell>{l.description}<span className="block text-sm text-fg-secondary sm:hidden">{formatNumber(l.quantity, locale)} × {money(l.price)}</span></TableCell>
                        <TableCell align="end" className="hidden sm:table-cell">{formatNumber(l.quantity, locale)}</TableCell>
                        <TableCell align="end" className="hidden sm:table-cell">{money(l.price)}</TableCell>
                        <TableCell align="end">{money(l.price * l.quantity)}</TableCell>
                      </TableRow>
                    ))}</TableBody>
                  </Table>
                  {/* The totals are in the table's text size, and their figures end where the Amount column's do: in by
                      the table's cell padding (pe-3) and its 1px frame (me-px). Classes, not a style attribute, so a
                      strict CSP lays it out the same. */}
                  <div className="flex justify-end pe-3">
                    <DescriptionList layout="split" className="w-full max-w-sm me-px text-sm">
                      <DescriptionItem term="Subtotal">{money(sums.subtotal)}</DescriptionItem>
                      <DescriptionItem term={`Tax (${formatNumber(inv.taxRate, locale, { style: 'percent', maximumFractionDigits: 2 })})`}>{money(sums.tax)}</DescriptionItem>
                      <DescriptionItem term="Total">{money(sums.total)}</DescriptionItem>
                      <DescriptionItem term="Paid">{money(inv.paid ? sums.total : 0)}</DescriptionItem>
                      <DescriptionItem term="Amount due" emphasis>{money(inv.paid ? 0 : sums.total)}</DescriptionItem>
                    </DescriptionList>
                  </div>
                </section>
                </Card>
              </>}
          </div>
        </Stack>
      <Toaster />
    </Workspace>
  );
}
