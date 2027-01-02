'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { IconTile } from '../../components/IconTile/IconTile';
import { Dialog } from '../../components/Dialog/Dialog';
import { Alert } from '../../components/Alert/Alert';
import { Card } from '../../components/Card/Card';
import { Stepper } from '../../components/Stepper/Stepper';
import { Timeline, TimelineItem } from '../../components/Timeline/Timeline';
import { DescriptionList, DescriptionItem } from '../../components/DescriptionList/DescriptionList';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Toaster, toast } from '../../components/Toast/Toast';
import { FormattedNumber } from '../../components/FormattedNumber/FormattedNumber';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { FormattedDate } from '../../components/FormattedDate/FormattedDate';
import { useLocale } from '../../internal/provider';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Container } from '../../components/Container/Container';
import { Stack } from '../../components/Stack/Stack';
import { LINEN, TOTE } from './orderStatusPictures';

/* Order status: where an order is, after it's placed: its stage in words, the steps it goes through, what happened
   and when, what was bought, and a way to cancel while that's still possible. For an app to copy. What it carries
   (WCAG 2.2):
   - 1.4.1, 1.3.1: the day it arrives and the stage are sentences first ("Arriving Tuesday, March 4", "On its way"), so nobody has to read
     it off a row of dots. The Stepper under it says which steps are done and which is the current one in words.
   - 1.3.1: what happened is an ordered list, newest first, each event with a time a machine can read.
   - 4.1.3: a delay says so in a warning above the steps, with the reason and the new day.
   - 3.3.4, 3.3.6: cancelling asks first, in a dialog that names the order and says what happens to the money, and
     whose way out is "Keep order", not a second "Cancel". A cancel that fails says so in the dialog, which stays open.
   - 2.4.3, 4.1.3: after a cancel the button is gone, so focus goes to the h1, the stage says "Canceled", and a
     toast says so too.
   - 3.2.4, 1.4.1: once the order has shipped there is no Cancel button, and a sentence says why and what to do.
   - 1.3.1: the items are a list, and the totals a description list, with the total in words ("Total").
   - 4.1.3, 3.3.1: while the order loads, placeholders named once; a failed load says so, with Try again.
   Cancelling is the app's job: onCancel is called once the shopper confirms; reject its promise when it fails. */

export type OrderStage = 'placed' | 'packed' | 'shipped' | 'delivered';
export interface OrderEvent {
  id: string;
  /** When it happened: an ISO date and time. */
  at: string;
  /** What happened: "Left the warehouse". */
  title: string;
  /** Where, or what's next: "Jakarta sorting center". */
  detail?: string | undefined;
}
export interface OrderItem {
  id: string;
  /** With the choices made: "Linen shirt, Sand, M". */
  name: string;
  quantity: number;
  /** The price of one, in the currency's main unit. */
  price: number;
  /** Its picture. The name is beside it, so it's hidden from screen readers. */
  picture?: string | undefined;
}
export interface OrderInfo {
  /** What the shop calls it: "1042". */
  number: string;
  stage: OrderStage;
  /** It was canceled: the steps give way to a line that says so. */
  cancelled?: boolean | undefined;
  /** The day it's due, in words: "Tuesday, March 4". */
  arriving?: string | undefined;
  /** Why it's late, as a sentence: "The courier is behind after the storm." */
  delay?: string | undefined;
  /** Who carries it, and its page for this parcel. */
  carrier?: { name: string; href: string } | undefined;
  /** What happened so far, newest first. */
  events: readonly OrderEvent[];
  items: readonly OrderItem[];
  /** What delivery cost. 0 says "Free". */
  delivery: number;
  /** Where it's going, a line each. */
  address: readonly string[];
}

export interface OrderStatusProps {
  /** The order. Default: a demo order on its way. */
  order?: OrderInfo | undefined;
  /** An ISO 4217 code. Default: "USD". */
  currency?: string | undefined;
  /** Cancels the order, once the shopper has confirmed. Return its promise: a rejection keeps the dialog open and
      says so. Without it there is no Cancel order button. */
  onCancel?: (() => unknown) | undefined;
  /** The order is on its way from the server: placeholders, named once ("Loading order"). Default: false. */
  loading?: boolean | undefined;
  /** The order failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads the order again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: OrderInfo = {
  number: '1042', stage: 'shipped', arriving: 'Tuesday, March 4',
  carrier: { name: 'JNE', href: '#jne' },
  events: [
    { id: 'e4', at: '2025-03-02T08:15:00', title: 'Arrived at the sorting center', detail: 'Jakarta' },
    { id: 'e3', at: '2025-03-01T16:40:00', title: 'Left the warehouse', detail: 'Bandung' },
    { id: 'e2', at: '2025-03-01T11:05:00', title: 'Packed' },
    { id: 'e1', at: '2025-02-28T19:22:00', title: 'Order placed', detail: 'Paid by card ending 4242' },
  ],
  items: [
    { id: 'i1', name: 'Linen shirt, Sand, M', quantity: 2, price: 39, picture: LINEN },
    { id: 'i2', name: 'Canvas tote', quantity: 1, price: 18, picture: TOTE },
  ],
  delivery: 0,
  address: ['Ana Lima', 'Jl. Braga No. 12', 'Bandung 40111', 'Indonesia'],
};

const STAGES: readonly OrderStage[] = ['placed', 'packed', 'shipped', 'delivered'];
const STAGE_ICONS: Record<OrderStage, string> = { placed: 'receipt_long', packed: 'package_2', shipped: 'local_shipping', delivered: 'check_circle' };
const STEPS = [{ title: 'Placed' }, { title: 'Packed' }, { title: 'Shipped' }, { title: 'Delivered' }];

/** The day it arrives first, as that's what people come to check, then the stage: { title: "Arriving Tuesday, March 4",
    detail: "On its way: the courier has it." }. Without a day, or once it's done, the stage leads. */
export function stageWords(order: Pick<OrderInfo, 'stage' | 'cancelled' | 'arriving'>): { title: string; detail: string } {
  if (order.cancelled) return { title: 'Canceled', detail: 'Anything you paid goes back to you within 5 working days.' };
  if (order.stage === 'delivered') return { title: 'Delivered', detail: 'It’s been handed over at the address below.' };
  const [stage, detail] = order.stage === 'shipped' ? ['On its way', 'The courier has it.']
    : order.stage === 'packed' ? ['Packed', 'It’s waiting for the courier.'] : ['Order placed', 'We’re getting it ready.'];
  return order.arriving ? { title: `Arriving ${order.arriving}`, detail: `${stage}. ${detail}` } : { title: stage, detail: detail };
}

/** Whether the order can still be canceled: only before it has shipped. */
export const canCancel = (order: Pick<OrderInfo, 'stage' | 'cancelled'>): boolean => !order.cancelled && (order.stage === 'placed' || order.stage === 'packed');

/** What the items cost together, before delivery. */
export const subtotal = (items: readonly OrderItem[]): number => items.reduce((n, i) => n + i.price * i.quantity, 0);

/** The order's page: a skip link, a header, then main with the order's h1, its stage, what happened and what's in it. */
export function OrderStatus({ order: start = demo, currency = 'USD', onCancel, loading = false, loadFailed = false, onRetry, online }: OrderStatusProps) {
  const locale = useLocale(undefined);
  const [order, setOrder] = React.useState(start);
  // What the app passes once loading ends replaces what was there, which was empty or the demo.
  const [wasLoading, setWasLoading] = React.useState(loading);
  if (wasLoading !== loading) { setWasLoading(loading); if (!loading) { setOrder(start); } }
  const heading = React.useRef<HTMLHeadingElement>(null);
  const money = (n: number) => <FormattedNumber value={n} format="currency" currency={currency} />;
  const words = stageWords(order);
  const name = `Order ${order.number}`;
  const sum = subtotal(order.items);

  // Canceling: asked first, and done only once the server says so.
  const [asking, setAsking] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const inFlight = React.useRef(false);
  const [failed, setFailed] = React.useState(false);
  const ask = (open: boolean) => { if (open) setFailed(false); setAsking(open); };
  const cancel = () => {
    setFailed(false);
    if (inFlight.current) return;   // a second press before the button shows it's busy sends nothing
    inFlight.current = true;
    setBusy(true);
    void Promise.resolve().then(() => onCancel?.()).then(() => {
      setOrder((o) => ({ ...o, cancelled: true, delay: undefined, events: [{ id: 'cancelled', at: new Date().toISOString(), title: 'Order canceled' }, ...o.events] }));
      setAsking(false);
      toast({ title: `${name} is canceled`, tone: 'success' });
    }, () => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };
  // The Cancel button goes with the order, so focus goes to the page's h1.
  const was = React.useRef(!!order.cancelled);
  React.useEffect(() => { if (order.cancelled && !was.current) heading.current?.focus(); was.current = !!order.cancelled; }, [order.cancelled]);

  const section = 'flex flex-col gap-4';
  // The courier's page, once the parcel has left.
  const track = !order.cancelled && !canCancel(order) ? order.carrier : undefined;
  return (
    <div className="min-h-screen bg-bg-sunken text-fg">
      <SkipLink />
      <SiteHeader bag={2} />
      <Container as="main" size="lg" className="py-8 outline-none" id="main" aria-busy={loading && !loadFailed ? true : undefined}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">This is where your order was when the page loaded. Canceling needs a connection.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: 'Orders', href: '#orders' }, { label: name }]} title={name} headingRef={heading} />

          <div className={loading || loadFailed ? 'pt-6' : 'grid grid-cols-1 items-start gap-6 pt-6 lg:grid-cols-3'}>
            {loadFailed ? <EmptyLoadFailed title="Couldn’t load the order" onRetry={onRetry} headingLevel={2} />
              : loading ? <Card><Skeleton shape="text" lines={5} label="Loading order" /></Card> : <>
                <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
                  <Card>
                    <section aria-labelledby="stage" className="flex flex-col gap-5">
                      <div className="flex flex-wrap items-start gap-4">
                        <IconTile icon={order.cancelled ? 'cancel' : STAGE_ICONS[order.stage]} tone={order.cancelled ? 'danger' : order.stage === 'delivered' ? 'success' : 'primary'} size="lg" />
                        <div className="flex min-w-0 grow basis-48 flex-col gap-1">
                          <Heading level={2} size="2xl" id="stage">{words.title}</Heading>
                          <p className="m-0 text-fg-secondary">{words.detail}</p>
                        </div>
                      </div>
                      {order.delay && !order.cancelled ? <Alert tone="warning" title="It’s running late">{order.delay}</Alert> : null}
                      {order.cancelled ? null : <Stepper aria-label="Order progress" steps={STEPS} current={order.stage === 'delivered' ? STEPS.length : STAGES.indexOf(order.stage)} />}
                      {track || (onCancel && canCancel(order)) ? (
                        <div className="flex flex-wrap items-center gap-3">
                          {track ? <Button href={track.href} target="_blank" startIcon="local_shipping" endIcon="open_in_new">Track the parcel with {track.name}</Button> : null}
                          {onCancel && canCancel(order) ? <Button variant="outline" destructive onClick={() => ask(true)} data-print="hide">Cancel order</Button> : null}
                        </div>
                      ) : null}
                      {!order.cancelled && !canCancel(order) && order.stage === 'shipped'
                        ? <p className="m-0 text-sm text-fg-secondary">It has shipped, so it can’t be canceled. You can send it back once it arrives.</p> : null}
                    </section>
                  </Card>

                  <Card>
                    <section aria-labelledby="happened" className={section}>
                      <Heading level={2} size="lg" id="happened">What’s happened</Heading>
                      <Timeline aria-labelledby="happened">
                        {order.events.map((e, i) => (
                          <TimelineItem key={e.id} title={e.detail ? <>{e.title}<span className="font-normal text-fg-secondary"> · {e.detail}</span></> : e.title}
                            time={<FormattedDate value={e.at} timeStyle="short" />} tone={i === 0 ? (order.cancelled ? 'danger' : 'primary') : 'neutral'} />
                        ))}
                      </Timeline>
                    </section>
                  </Card>
                </div>

                <div className="flex min-w-0 flex-col gap-6">
                  <Card>
                    <section aria-labelledby="items" className={section}>
                      <Heading level={2} size="lg" id="items">Items</Heading>
                      <ul role="list" className="m-0 flex list-none flex-col gap-4 p-0">
                        {order.items.map((i) => (
                          <li key={i.id} className="flex items-center gap-3">
                            {i.picture ? <img src={i.picture} alt="" className="size-14 shrink-0 rounded-md border border-separator object-cover" /> : null}
                            <span className="min-w-0 flex-1 text-sm wrap-break-word"><span className="text-fg-secondary">{formatNumber(i.quantity, locale)} × </span>{i.name}</span>
                            <span className="text-sm tabular-nums">{money(i.price * i.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                      <DescriptionList layout="split" className="gap-2 border-t border-separator pt-4 text-sm">
                        <DescriptionItem term="Subtotal">{money(sum)}</DescriptionItem>
                        <DescriptionItem term="Delivery">{order.delivery ? money(order.delivery) : 'Free'}</DescriptionItem>
                        <DescriptionItem term="Total" emphasis>{money(sum + order.delivery)}</DescriptionItem>
                      </DescriptionList>
                    </section>
                  </Card>

                  <Card>
                    <section aria-labelledby="address" className={section}>
                      <Heading level={2} size="lg" id="address">Delivery address</Heading>
                      <div className="flex gap-3">
                        <Icon name="location_on" className="mt-1 shrink-0 text-fg-secondary" />
                        <address className="text-sm not-italic">{order.address.map((line, i) => <div key={i}>{line}</div>)}</address>
                      </div>
                    </section>
                  </Card>
                </div>
              </>}
          </div>

          <Dialog open={asking} onOpenChange={ask} title={`Cancel ${name.toLowerCase()}?`}
            description="It won’t be sent, and anything you paid goes back to you within 5 working days.">
            <div className="flex flex-col gap-4">
              {failed ? <Alert tone="danger">Couldn’t cancel the order. Try again.</Alert> : null}
              <div className="flex flex-wrap gap-2">
                <Button destructive loading={busy} onClick={cancel}>Cancel order</Button>
                <Button variant="outline" onClick={() => ask(false)}>Keep order</Button>
              </div>
            </div>
          </Dialog>
        </Stack>
      </Container>
      <Toaster />
    </div>
  );
}
