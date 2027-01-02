'use client';
import * as React from 'react';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Field } from '../../components/Field/Field';
import { SearchInput } from '../../components/SearchInput/SearchInput';
import { Select } from '../../components/Select/Select';
import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/Table/Table';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { IconTile } from '../../components/IconTile/IconTile';
import { Stack } from '../../components/Stack/Stack';
import { Workspace, type WorkspaceGroup } from '../../blocks/Workspace/Workspace';

/* Transactions: an account's money in and out by month, found by what it was or its category, with the month's
   totals first. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: the transactions are a table with a caption that names the month; each one's description is its row
     header, so every amount is read with it.
   - 1.4.1: money in and money out are their own columns, never a color or a sign alone; a pending one says
     "Pending" in a badge.
   - 1.3.1: the month's totals are a list of terms before the table: in, out, and the difference.
   - 4.1.3: searching or filtering says how many transactions show, of how many that month.
   - 3.3.2: the search and the filters are named by visible labels, and Clear filters puts them back.
   - 1.4.10: the table scrolls on its own at narrow widths; the page doesn't.
   Fetching the account's transactions is the app's job: pass them, and each one's date as YYYY-MM-DD. */

export interface Transaction { id: string; date: string; description: string; category: string; amount: number; pending?: boolean | undefined }

export interface TransactionsProps {
  transactions?: Transaction[] | undefined;
  /** The money it's in. Default: "USD". */
  currency?: string | undefined;
  /** The account's name, in the title. */
  account?: string | undefined;
  /** Still loading: a placeholder shows instead of the transactions. Default: false. */
  loading?: boolean | undefined;
  /** Loading failed: a "Couldn’t load your transactions" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, from Try again. Return a promise: the button shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const T = (id: string, date: string, description: string, category: string, amount: number, pending?: boolean): Transaction => ({ id, date, description, category, amount, pending });
const demo: Transaction[] = [
  T('t12', '2026-11-14', 'Corner Café', 'Eating out', -6.4, true),
  T('t11', '2026-11-13', 'City Transit', 'Transport', -32),
  T('t10', '2026-11-12', 'Fresh Market', 'Groceries', -84.15),
  T('t9', '2026-11-10', 'Refund: Acme Shoes', 'Shopping', 59.99),
  T('t8', '2026-11-05', 'Rent for November', 'Home', -1250),
  T('t7', '2026-11-01', 'Salary, Acme Ltd', 'Income', 3420),
  T('t6', '2026-10-28', 'Fresh Market', 'Groceries', -71.3),
  T('t5', '2026-10-21', 'Power and water', 'Home', -96.8),
  T('t4', '2026-10-15', 'Noodle House', 'Eating out', -23.5),
  T('t3', '2026-10-05', 'Rent for October', 'Home', -1250),
  T('t2', '2026-10-01', 'Salary, Acme Ltd', 'Income', 3420),
];

/** Each category's icon, beside its word; any other gets a receipt. */
const CATEGORY_ICON: Record<string, string> = { 'Eating out': 'restaurant', Transport: 'directions_bus', Groceries: 'shopping_cart', Shopping: 'shopping_bag', Home: 'home', Income: 'payments' };

/** The months that have transactions, as YYYY-MM, newest first. */
export function monthsOf(tx: Transaction[]) {
  return [...new Set(tx.map((t) => t.date.slice(0, 7)))].sort().reverse();
}

/** Money in and money out (as a positive number) of some transactions. */
export function totals(tx: Transaction[]) {
  const into = tx.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const out = -tx.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0);
  return { into: Math.round(into * 100) / 100, out: Math.round(out * 100) / 100 };
}

/** The transactions of a month whose description has the words searched for, in a category ('' for any). */
export function findTx(tx: Transaction[], month: string, query: string, category: string) {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return tx.filter((t) => t.date.startsWith(month) && (!category || t.category === category) && words.every((w) => t.description.toLocaleLowerCase().includes(w)));
}

// The places in this app. Yours go here.
const PLACES: WorkspaceGroup[] = [{ links: [
  { label: 'Home', href: '#home', icon: 'home' },
  { label: 'Accounts', href: '#accounts', icon: 'account_balance' },
  { label: 'Payments', href: '#payments', icon: 'swap_horiz' },
  { label: 'Cards', href: '#cards', icon: 'credit_card' },
  { label: 'Savings', href: '#savings', icon: 'savings' },
] }, { title: 'You', links: [{ label: 'Messages', href: '#messages', icon: 'mail' }, { label: 'Settings', href: '#settings', icon: 'settings' }] }];

/** The page: the app’s frame, then main with the h1, the month and its totals, the filters, and the table. */
export function Transactions({ transactions = demo, currency = 'USD', account = 'Everyday account', loading = false, loadFailed = false, onRetry, online }: TransactionsProps) {
  const locale = useLocale();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency });
  const months = monthsOf(transactions);
  const monthName = (m: string) => formatDate(`${m}-15`, locale, { options: { month: 'long', year: 'numeric' } });
  const day = (iso: string) => formatDate(iso, locale, { options: { day: 'numeric', month: 'short' } });
  const [picked, setMonth] = React.useState(months[0] ?? '');
  // The month picked while it still has transactions, else the newest: they can arrive after the first render.
  const month = months.includes(picked) ? picked : months[0] ?? '';
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('');
  // Clear filters goes away once pressed, so it hands focus to the search rather than to the page (2.4.3).
  const search = React.useRef<HTMLInputElement>(null);
  const ofMonth = findTx(transactions, month, '', '');
  const shown = findTx(transactions, month, query, category);
  const sum = totals(ofMonth);
  const categories = [...new Set(ofMonth.map((t) => t.category))].sort();
  const filtered = !!(query || category);
  const name = monthName(month);

  return (
    <Workspace current="Accounts" product="Acme Bank" nav={PLACES} busy={loading && !loadFailed}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">These are the transactions loaded before you went offline. New ones show when you’re back.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: 'Accounts', href: '#accounts' }, { label: account }]} title={`${account}: transactions`} />
          {loadFailed ? <div className="pt-6"><EmptyLoadFailed title="Couldn’t load your transactions" onRetry={onRetry} headingLevel={2} /></div>
            : loading ? <Card className="mt-6"><Skeleton shape="text" lines={6} label="Loading transactions" /></Card>
            : !transactions.length ? <div className="pt-6"><EmptyState icon="receipt_long" title="No transactions yet" headingLevel={2}
                description="Money in and out of this account shows here, by month, as soon as it moves." /></div> : (<>
          <section aria-labelledby="tx-sums" className="flex flex-col gap-4 pt-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="tx-sums" className="m-0 text-lg font-semibold">{name}</h2>
              <Field label="Month" id="tx-month">
                <Select value={month} onChange={(e) => { setMonth(e.target.value); setCategory(''); }} options={months.map((m) => ({ value: m, label: monthName(m) }))} />
              </Field>
            </div>
            <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { term: 'Money in', value: sum.into, icon: 'south_west', tone: 'success' as const },
                { term: 'Money out', value: sum.out, icon: 'north_east', tone: 'neutral' as const },
                { term: sum.into >= sum.out ? 'You kept' : 'You spent more by', value: Math.abs(sum.into - sum.out), icon: 'savings', tone: sum.into >= sum.out ? 'primary' as const : 'warning' as const },
              ].map((x) => (
                <div key={x.term} className="flex items-center gap-3 rounded-lg border border-separator bg-bg-raised p-4">
                  <IconTile icon={x.icon} tone={x.tone} />
                  <div className="min-w-0">
                    <dt className="text-sm text-fg-secondary">{x.term}</dt>
                    <dd className="m-0 text-xl font-semibold tabular-nums">{money(x.value)}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>
          <div role="search" aria-label="Transactions" data-print="hide" className="flex flex-wrap items-end gap-4 pt-6">
            <div className="min-w-0 grow basis-64">
              <Field label="Search transactions" id="tx-search">
                <SearchInput ref={search} value={query} onChange={(e) => setQuery(e.target.value)} />
              </Field>
            </div>
            <Field label="Category" id="tx-category">
              <Select value={category} onChange={(e) => setCategory(e.target.value)} options={[{ value: '', label: 'All categories' }, ...categories]} />
            </Field>
            {filtered ? <Button variant="outline" onClick={() => { setQuery(''); setCategory(''); search.current?.focus(); }}>Clear filters</Button> : null}
          </div>
          <p role="status" id="tx-shown" className="m-0 pt-4 text-sm text-fg-secondary">
            {filtered ? `Showing ${formatNumber(shown.length, locale)} of ${formatNumber(ofMonth.length, locale)} ${ofMonth.length === 1 ? 'transaction' : 'transactions'}` : `${formatNumber(ofMonth.length, locale)} ${ofMonth.length === 1 ? 'transaction' : 'transactions'}`} in {name}
          </p>
          <div className="pt-3">
            {shown.length ? (
              <Table caption={`Transactions in ${name}`} hideCaption>
                <TableHead><TableRow>
                  {/* On a phone the date and the category go under each description rather than in columns of their own,
                     so the table fits a 390px screen in every language with money in and money out still in their own columns. */}
                  <TableHeaderCell className="hidden sm:table-cell">Date</TableHeaderCell>
                  <TableHeaderCell>Description</TableHeaderCell>
                  <TableHeaderCell className="hidden sm:table-cell">Category</TableHeaderCell>
                  <TableHeaderCell align="end">Money out</TableHeaderCell>
                  <TableHeaderCell align="end">Money in</TableHeaderCell>
                </TableRow></TableHead>
                <TableBody>
                  {shown.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="hidden whitespace-nowrap sm:table-cell">{day(t.date)}</TableCell>
                      <TableHeaderCell scope="row" className="font-normal">
                        <span className="flex items-center gap-3">
                          <IconTile icon={CATEGORY_ICON[t.category] ?? 'receipt'} size="sm" shape="circle" className="hidden sm:inline-flex" />
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="min-w-0 font-medium wrap-break-word">{t.description}</span>
                              {t.pending ? <Badge tone="warning" startIcon="schedule">Pending</Badge> : null}
                            </span>
                            <span className="block text-sm text-fg-secondary sm:hidden">{day(t.date)} · {t.category}</span>
                          </span>
                        </span>
                      </TableHeaderCell>
                      <TableCell className="hidden sm:table-cell">{t.category}</TableCell>
                      <TableCell align="end" className="tabular-nums">{t.amount < 0 ? money(-t.amount) : ''}</TableCell>
                      <TableCell align="end" className="font-medium text-success tabular-nums">{t.amount > 0 ? money(t.amount) : ''}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : <p className="m-0">No transactions in {name} match. Try other words, or clear the filters.</p>}
          </div>
          </>)}
        </Stack>
    </Workspace>
  );
}
