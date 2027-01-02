'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Link } from '../../components/Link/Link';
import { Badge, type BadgeTone } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { Field } from '../../components/Field/Field';
import { SearchInput } from '../../components/SearchInput/SearchInput';
import { Select } from '../../components/Select/Select';
import { LoadMore } from '../../components/LoadMore/LoadMore';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Toaster, toast } from '../../components/Toast/Toast';
import { FormattedNumber } from '../../components/FormattedNumber/FormattedNumber';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { FormattedDate } from '../../components/FormattedDate/FormattedDate';
import { useLocale } from '../../internal/provider';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed, EmptyNoResults } from '../../blocks/EmptyStates/EmptyStates';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Container } from '../../components/Container/Container';
import { Stack } from '../../components/Stack/Stack';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { BEANIE, DENIM, FLANNEL, HEADPHONES, LINEN, OXFORD, POUR_OVER, TOTE } from './orderHistoryPictures';

/* Order history: every order you've placed, newest first, found by what was in it or by where it's got to, each with a
   way to see it and buy it again. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1, 2.4.6: the orders are a list, each headed by what people come to check ("Arriving Dec 23", "Delivered Nov
     24") and, for a screen reader, its number, so no two headings are the same.
   - 1.3.1: its number, date, total and items are said in words.
   - 1.1.1: the pictures of what was in it are for the eye: the items are named beside them, so they aren't read twice.
   - 1.4.1: where an order has got to is said in its heading and, while it's still going, a badge ("On the way"), never by
     a color or an icon alone.
   - 2.4.4, 2.4.6: each link and button names its order ("View order A-10432", "Buy again: order A-10432").
   - 4.1.3: how many orders match is a status, read out as the search or the filter changes.
   - 3.3.1: no match says so with the words searched for, and a way to clear the search and the filter.
   - 2.4.3: Show more adds the next orders and puts focus on the first new one, so nothing is read twice.
   - 4.1.3: Buy again shows it's busy, then a toast says what went into the cart, or that it couldn't.
   - 4.1.3, 3.3.1: while the orders load, a placeholder named once; a failed load says so, with Try again.
   The orders are the app's: pass them all, or page them with onLoadMore; onBuyAgain puts an order's items in the
   cart, and rejects when it can't. */

export type OrderState = 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';

export interface PastOrder {
  /** "A-10432". */
  number: string;
  /** When it was placed: "2025-03-04". */
  placed: string;
  total: number;
  state: OrderState;
  /** What was in it, by name: ["Linen shirt", "Canvas tote"]. */
  items: string[];
  /** Pictures of them, in the same order: the first four show, so an order is known at a glance. */
  pictures?: string[] | undefined;
  /** The day it should arrive, while it's on its way: "2025-03-09". It leads the order, since it's what people come to check. */
  arrives?: string | undefined;
  /** The day it was delivered: "2025-03-09". */
  delivered?: string | undefined;
  href?: string | undefined;
  /** Where the parcel is, while it's on its way: Track takes the place of Buy again, since where it is comes first. */
  trackHref?: string | undefined;
}

export interface OrderHistoryProps {
  /** The orders, newest first. Default: demo orders. */
  orders?: PastOrder[] | undefined;
  /** ISO 4217 currency. Default: "USD". */
  currency?: string | undefined;
  /** How many to show at first, and add with each Show more. Default: 5. */
  pageSize?: number | undefined;
  /** Puts an order's items in the cart again. Reject when it can't. */
  onBuyAgain?: ((order: string) => unknown) | undefined;
  /** The orders are on their way: placeholders, named once ("Loading orders"). Default: false. */
  loading?: boolean | undefined;
  /** They failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

export const STATES: Record<OrderState, { label: string; tone: BadgeTone; icon: string }> = {
  processing: { label: 'Being packed', tone: 'neutral', icon: 'package_2' },
  shipped: { label: 'On the way', tone: 'info', icon: 'local_shipping' },
  delivered: { label: 'Delivered', tone: 'success', icon: 'check_circle' },
  cancelled: { label: 'Canceled', tone: 'danger', icon: 'cancel' },
  returned: { label: 'Returned', tone: 'warning', icon: 'undo' },
};
const GOING: readonly OrderState[] = ['processing', 'shipped'];
const TONES: Partial<Record<BadgeTone, string>> = { success: 'text-fg-success', danger: 'text-fg-danger', warning: 'text-fg-warning', info: 'text-fg-info' };
// What the demo shop sells, with its price and picture.
const SHOP: [name: string, price: number, picture: string][] = [
  ['Linen shirt', 48, LINEN], ['Canvas tote', 18, TOTE], ['Calm 300 headphones', 129, HEADPHONES], ['Flannel shirt', 52, FLANNEL],
  ['Pour-over set', 36, POUR_OVER], ['Wool beanie', 22, BEANIE], ['Oxford shirt', 46, OXFORD], ['Denim shirt', 58, DENIM],
];
const KINDS: OrderState[] = ['shipped', 'processing', 'delivered', 'delivered', 'cancelled', 'delivered', 'returned', 'delivered'];
const ARRIVES: Partial<Record<number, string>> = { 0: '2025-12-23', 1: '2025-12-29' };
const demo: PastOrder[] = Array.from({ length: 12 }, (_, i) => {
  const bought = [i, ...(i % 3 ? [i + 3] : []), ...(i % 4 === 0 ? [i + 5, i + 2] : [])].map((n) => SHOP[n % SHOP.length]!);
  return {
    number: `A-${10432 - i * 37}`,
    placed: `2025-${String(12 - Math.floor(i / 2)).padStart(2, '0')}-${String(20 - (i % 2) * 9).padStart(2, '0')}`,
    arrives: ARRIVES[i],
    delivered: `2025-${String(12 - Math.floor(i / 2)).padStart(2, '0')}-${String(24 - (i % 2) * 9).padStart(2, '0')}`,
    total: bought.reduce((sum, [, price]) => sum + price, 0),
    state: KINDS[i % KINDS.length]!,
    items: bought.map(([name]) => name),
    pictures: bought.map(([, , picture]) => picture),
    href: `#order-A-${10432 - i * 37}`,
    trackHref: i ? undefined : '#track-A-10432',
  };
});

/** The orders that match the words (in the number or an item's name) and the state, in their order. */
export function matchOrders(orders: readonly PastOrder[], q: string, state: OrderState | ''): PastOrder[] {
  const words = q.trim().toLowerCase();
  return orders.filter((o) => (!state || o.state === state)
    && (!words || o.number.toLowerCase().includes(words) || o.items.some((n) => n.toLowerCase().includes(words))));
}

/** "Linen shirt", "Linen shirt and Canvas tote", "Linen shirt, Canvas tote and 2 more". */
export function itemWords(items: readonly string[], more: (n: number) => string = (n) => `${n} more`): string {
  if (items.length <= 2) return items.join(' and ');
  return `${items[0]}, ${items[1]} and ${more(items.length - 2)}`;
}

/** An order's heading: the day it arrives or arrived, or what became of it. */
function headline(o: PastOrder): React.ReactNode {
  if (o.arrives && GOING.includes(o.state)) return <>Arriving <FormattedDate value={o.arrives} options={{ weekday: 'long', month: 'short', day: 'numeric' }} /></>;
  if (o.delivered && o.state === 'delivered') return <>Delivered <FormattedDate value={o.delivered} /></>;
  return STATES[o.state].label;
}

/** The order history page: a skip link, a header, then main with the h1, the search and filter, and the orders. */
export function OrderHistory({ orders = demo, currency = 'USD', pageSize = 5, onBuyAgain, loading = false, loadFailed = false, onRetry, online }: OrderHistoryProps) {
  const locale = useLocale();
  const [q, setQ] = React.useState('');
  const [state, setState] = React.useState<OrderState | ''>('');
  // Pages shown, not rows: a new pageSize takes effect at once.
  const [pages, setPages] = React.useState(1);
  // The orders on their way to the cart: each shows it's busy until its own answer, however many are going.
  const [buying, setBuying] = React.useState<ReadonlySet<string>>(() => new Set());
  // What's being sent, per item: a second press before its button shows it's busy sends nothing.
  const inFlight = React.useRef(new Set<string>());
  const found = matchOrders(orders, q, state);
  const page = found.slice(0, pages * pageSize);
  const n = (x: number) => formatNumber(x, locale);
  const filter = (next: { q?: string; state?: OrderState | '' }) => {
    if (next.q !== undefined) setQ(next.q);
    if (next.state !== undefined) setState(next.state);
    setPages(1);
  };
  const mainRef = React.useRef<HTMLElement>(null);
  const search = React.useRef<HTMLInputElement>(null);
  const more = () => {
    const first = page.length;
    setPages((p) => p + 1);
    requestAnimationFrame(() => mainRef.current?.querySelectorAll<HTMLElement>('[data-order-heading]')[first]?.focus());
  };
  const buyAgain = (o: PastOrder) => {
    if (inFlight.current.has(o.number)) return;
    inFlight.current.add(o.number);
    setBuying((b) => new Set(b).add(o.number));
    void Promise.resolve().then(() => onBuyAgain?.(o.number)).then(
      () => toast({ title: `Added to your cart: ${itemWords(o.items, (k) => `${n(k)} more`)}`, tone: 'success' }),
      () => toast({ title: `Couldn’t add order ${o.number} to your cart. Try again.`, tone: 'danger' }),
    ).finally(() => { inFlight.current.delete(o.number); setBuying((b) => { const n = new Set(b); n.delete(o.number); return n; }); });
  };

  return (
    <div className="min-h-screen bg-bg-sunken text-fg">
      <SkipLink />
      <SiteHeader bag={2} />
      <Container as="main" size="lg" className="py-8 outline-none" ref={mainRef} id="main" aria-busy={loading && !loadFailed ? true : undefined}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">These are the orders loaded before you went offline. Buying again needs a connection.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: 'Account', href: '#account' }, { label: 'Orders' }]} title="Orders" description="Every order you’ve placed, newest first." />
          <div className="flex flex-col gap-5 pt-6">
            {loadFailed ? <EmptyLoadFailed title="Couldn’t load your orders" onRetry={onRetry} headingLevel={2} />
              : loading ? <Card><Skeleton shape="text" lines={6} label="Loading orders" /></Card>
              : !orders.length ? <EmptyState icon="receipt_long" title="No orders yet" description="What you buy shows here, with where it’s got to." headingLevel={2}
                  actions={<Link href="#shop">Start shopping</Link>} />
              : <>
                <div role="search" aria-label="Orders" className="flex flex-wrap items-start gap-3">
                  <Field label="Search orders" hint="By order number or what was in it." className="min-w-0 flex-1">
                    <SearchInput ref={search} value={q} onChange={(e) => filter({ q: e.target.value })} onClear={() => filter({ q: '' })} />
                  </Field>
                  <Field label="Show">
                    <Select value={state} onChange={(e) => filter({ state: e.target.value as OrderState | '' })}
                      options={[{ value: '', label: 'All orders' }, ...(Object.keys(STATES) as OrderState[]).map((k) => ({ value: k, label: STATES[k].label }))]} />
                  </Field>
                </div>
                <p id="order-count" role="status" className="m-0 text-sm text-fg-secondary">
                  {found.length === orders.length ? `${n(orders.length)} ${orders.length === 1 ? 'order' : 'orders'}` : `${n(found.length)} of ${n(orders.length)} ${orders.length === 1 ? 'order' : 'orders'}`}
                </p>
                {!found.length ? (
                  <EmptyNoResults query={q.trim()} title={(text) => (text ? `No orders match “${text}”` : 'No orders match this filter')}
                    description="Check the spelling, or clear the search to see every order." headingLevel={2} onClearFilters={() => { filter({ q: '', state: '' }); search.current?.focus(); }} />
                ) : (
                  <ul role="list" className="m-0 flex list-none flex-col gap-3 p-0">
                    {page.map((o) => (
                      <li key={o.number}>
                        <Card className="flex flex-col gap-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                              <div className="flex flex-wrap items-center gap-2">
                                {GOING.includes(o.state) ? null : <Icon name={STATES[o.state].icon} className={TONES[STATES[o.state].tone]} />}
                                <Heading level={2} size="lg" data-order-heading tabIndex={-1} className="outline-none">{headline(o)}<span className="sr-only">, order {o.number}</span></Heading>
                                {GOING.includes(o.state) && o.arrives ? <Badge tone={STATES[o.state].tone} startIcon={STATES[o.state].icon}>{STATES[o.state].label}</Badge> : null}
                              </div>
                              <p className="m-0 flex flex-wrap gap-x-3 text-sm text-fg-secondary">
                                <span>Order {o.number}</span><span>Placed <FormattedDate value={o.placed} /></span>
                              </p>
                            </div>
                            <p className="m-0 shrink-0 text-base font-semibold tabular-nums"><span className="sr-only">Total: </span><FormattedNumber value={o.total} format="currency" currency={currency} /></p>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex w-full min-w-0 flex-wrap items-center gap-3 sm:w-auto sm:flex-1">
                              {o.pictures?.length ? (
                                <span className="flex gap-2" aria-hidden="true">
                                  {o.pictures.slice(0, 4).map((src, i) => <img key={i} src={src} alt="" className="size-14 rounded-md border border-separator object-cover" />)}
                                </span>
                              ) : null}
                              <p className="m-0 min-w-0 grow basis-40 text-sm wrap-break-word">{itemWords(o.items, (k) => `${n(k)} more`)}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <Button href={o.href ?? '#'} size="sm" variant="outline" aria-label={`View order ${o.number}`}>View order</Button>
                              {o.trackHref ? <Button href={o.trackHref} size="sm" startIcon="local_shipping" aria-label={`Track order ${o.number}`}>Track</Button> : o.state === 'cancelled' ? null : (
                                <Button size="sm" variant="outline" startIcon="replay" loading={buying.has(o.number)} aria-label={`Buy again: order ${o.number}`} onClick={() => buyAgain(o)}>Buy again</Button>
                              )}
                            </div>
                          </div>
                        </Card>
                      </li>
                    ))}
                  </ul>
                )}
                {found.length ? <LoadMore onLoadMore={more} hasMore={page.length < found.length} count={page.length} total={found.length} label="Show more orders" /> : null}
              </>}
          </div>
        </Stack>
      </Container>
      <Toaster />
    </div>
  );
}
