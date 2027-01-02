'use client';
import * as React from 'react';
import { CalendarMonth, CleaningServices, Concierge, Group, StickyNote2 } from '../../material/outlined';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { DescriptionItem, DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { Dialog } from '../../components/Dialog/Dialog';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Stack } from '../../components/Stack/Stack';
import { Toaster, toast } from '../../components/Toast/Toast';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { Workspace, type WorkspaceGroup } from '../../blocks/Workspace/Workspace';
import { useLocale } from '../../internal/provider';
import { demoArrivals, demoDepartures, dueOn, type DeskArrival, type DeskDeparture } from './frontDeskDemo';

/* Front desk: who arrives and leaves today, each with the one thing to do next. For an app to copy. What it carries
   (WCAG 2.2):
   - 3.3.3: a room that isn't ready says why, and offers one that is.
   - 3.3.4, 4.1.3: a step happens at once, a toast says it and offers Undo, and one that can't be saved goes back and
     says so.
   - 2.4.3: a row that goes when it's done passes focus to the next one, or to its list's heading.
   - 1.4.1: what's in the way of a check-in or a check-out is a word, not only a color.
   Saving is the app's job: onChange gets each change. Reject its promise when saving fails. */

/** What was done, with the guest as they now are. */
export interface FrontDeskChange {
  kind: 'check-in' | 'check-out' | 'move';
  /** It puts an earlier change back. */
  undo: boolean;
  arrival?: DeskArrival | undefined;
  departure?: DeskDeparture | undefined;
}
export interface FrontDeskProps {
  /** The hotel's day, "yyyy-mm-dd". Default: the demo's. */
  today?: string | undefined;
  /** Who arrives today, in the order they said they would. Default: a demo day. */
  arrivals?: readonly DeskArrival[] | undefined;
  /** Who leaves today, by room. Default: a demo day. */
  departures?: readonly DeskDeparture[] | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** Something was done. Return its promise: a rejection puts it back and says so. */
  onChange?: ((change: FrontDeskChange) => unknown) | undefined;
  /** The day is on its way: one placeholder, named once. Default: false. */
  loading?: boolean | undefined;
  /** The day failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads it again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
const swap = <T extends { id: string }>(list: readonly T[], one: T | undefined) => list.map((x) => (x.id === one?.id ? one : x));

// The places in this app. Yours go here.
const PLACES: WorkspaceGroup[] = [{ links: [
  { label: 'Front desk', href: '#front-desk', icon: Concierge },
  { label: 'Room calendar', href: '#room-calendar', icon: CalendarMonth },
  { label: 'Housekeeping', href: '#housekeeping', icon: CleaningServices },
  { label: 'Guests', href: '#guests', icon: Group },
  { label: 'Reports', href: '#reports', icon: 'bar_chart' },
] }];

/** The day at a hotel's front desk. */
export function FrontDesk({ today = '2026-03-13', arrivals: startArrivals = demoArrivals, departures: startDepartures = demoDepartures, currency = 'IDR', onChange, loading = false, loadFailed = false, onRetry, online }: FrontDeskProps) {
  const locale = useLocale();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const time = (t: string) => formatDate(`${today}T${t}:00`, locale, { options: { hour: 'numeric', minute: '2-digit' } });
  const [arrivals, setArrivals] = React.useState(startArrivals);
  const [departures, setDepartures] = React.useState(startDepartures);
  // What the app passes once loading ends, or a retry works, replaces what was there.
  const waiting = loading || loadFailed;
  const [wasWaiting, setWasWaiting] = React.useState(waiting);
  if (wasWaiting !== waiting) { setWasWaiting(waiting); if (!waiting) { setArrivals(startArrivals); setDepartures(startDepartures); } }

  const [billId, setBillId] = React.useState<string | null>(null);
  const [lastBill, setLastBill] = React.useState<DeskDeparture>();
  const afterBill = React.useRef<HTMLElement | null>(null);
  const bill = departures.find((d) => d.id === billId);
  if (bill && bill !== lastBill) setLastBill(bill);   // the dialog keeps its bill as it closes

  const show = (c: FrontDeskChange) => { setArrivals((l) => swap(l, c.arrival)); setDepartures((l) => swap(l, c.departure)); };
  const drawn = React.useRef(true);
  // every render: a press counts once for each time the page is drawn, so a double one sends once.
  React.useEffect(() => { drawn.current = true; });
  // Every change goes through here: shown at once, sent, and put back when it can't be saved.
  const save = (change: FrontDeskChange, before: Pick<FrontDeskChange, 'arrival' | 'departure'>, title: string, description?: string) => {
    if (!drawn.current) return;
    drawn.current = false;
    show(change);
    const id = `front-desk-${change.arrival?.id ?? change.departure?.id}`;
    toast({ id, title, description, tone: 'success', action: change.undo ? undefined : { label: 'Undo', onClick: () => save({ kind: change.kind, undo: true, ...before }, change, `Undone: ${title}`) } });
    void Promise.resolve().then(() => onChange?.(change)).catch(() => {
      show({ ...change, ...before });
      toast({ id, title: 'That wasn’t saved', description: `“${title}” was put back. Try again.`, tone: 'danger' });
    });
  };
  /** A row is about to go: focus moves to the next one's button, or the list's heading after the last. */
  const passFocus = (id: string) => {
    const row = document.querySelector(`[data-guest="${id}"]`);
    const next = (row?.nextElementSibling ?? row?.previousElementSibling)?.querySelector<HTMLElement>('button'), title = row?.closest('section')?.querySelector<HTMLElement>('h2');
    afterBill.current = next ?? title ?? null;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (document.activeElement === document.body) (next?.isConnected ? next : title)?.focus(); }));
  };
  const checkIn = (a: DeskArrival) => { passFocus(a.id); save({ kind: 'check-in', undo: false, arrival: { ...a, done: true } }, { arrival: a }, `${a.guest} is checked in`, `Room ${a.room.number}, ${plural(a.nights, 'night')}.`); };
  const move = (a: DeskArrival) => { if (a.other) save({ kind: 'move', undo: false, arrival: { ...a, room: a.other, other: undefined } }, { arrival: a }, `${a.guest} has room ${a.other.number}`, `Moved from ${a.room.number}.`); };
  const checkOut = (d: DeskDeparture) => {
    passFocus(d.id); setBillId(null);
    const due = dueOn(d);
    save({ kind: 'check-out', undo: false, departure: { ...d, done: true, paid: d.paid + Math.max(0, due) } }, { departure: d }, `${d.guest} is checked out`, due > 0 ? `${money(due)} paid. Room ${d.room} is free to clean.` : `Room ${d.room} is free to clean.`);
  };

  const toCome = arrivals.filter((a) => !a.done), toGo = departures.filter((d) => !d.done);
  const notReady = toCome.filter((a) => a.room.waitingFor).length;
  const shown = bill ?? lastBill;

  return (
    <Workspace current="Front desk" product="Acme Hotel" nav={PLACES} person={{ name: 'Rina Wulandari', detail: 'Front desk' }} busy={loading && !loadFailed}>
      <Stack gap={8}>
        <OfflineBanner online={online} placement="inline">This is the day as it was when you lost the connection. Checking guests in or out needs it back.</OfflineBanner>
        <PageHeader title={formatDate(today, locale, { options: { weekday: 'long', month: 'long', day: 'numeric' } })}
          description={waiting ? undefined : notReady ? `${plural(notReady, 'guest')} can’t have ${notReady === 1 ? 'their room' : 'their rooms'} yet.` : toCome.length ? 'Every room that’s needed is ready.' : undefined} />
        {loadFailed ? <EmptyLoadFailed title="Couldn’t load today’s guests" onRetry={onRetry} headingLevel={2} /> : loading ? <Card><Skeleton shape="text" lines={8} label="Loading today’s guests" /></Card> : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
            <DeskList title="Arrivals" left={toCome.length} total={arrivals.length} word="checked in" none="Nobody arrives today.">
              {toCome.map((a) => (
                <DeskRow key={a.id} id={a.id} room={a.room.number} guest={a.guest} note={a.note}
                  line={[a.eta ? time(a.eta) : '', plural(a.nights, 'night'), plural(a.people, 'guest')].filter(Boolean).join(' · ')}
                  badge={a.room.waitingFor ? <Badge dot tone="warning">{a.room.waitingFor}</Badge> : null}
                  action={!a.room.waitingFor ? <Button aria-label={`Check in ${a.guest}`} onClick={() => checkIn(a)}>Check in</Button>
                    : a.other ? <Button variant="secondary" aria-label={`Move to ${a.other.number}, a ${a.other.type.toLowerCase()} that’s ready: ${a.guest}`} onClick={() => move(a)}>{`Move to ${a.other.number}`}</Button> : null} />
              ))}
            </DeskList>
            <DeskList title="Departures" left={toGo.length} total={departures.length} word="checked out" none="Nobody leaves today.">
              {toGo.map((d) => {
                const due = dueOn(d);
                return (
                  <DeskRow key={d.id} id={d.id} room={d.room} guest={d.guest} note={d.note}
                    badge={due > 0 ? <Badge dot tone="warning">{`${money(due)} due`}</Badge> : null}
                    action={due > 0 ? <Button variant="secondary" aria-haspopup="dialog" aria-label={`Open bill for ${d.guest}`} onClick={() => { afterBill.current = null; setBillId(d.id); }}>Open bill</Button>
                      : <Button aria-label={`Check out ${d.guest}`} onClick={() => checkOut(d)}>Check out</Button>} />
                );
              })}
            </DeskList>
          </div>
        )}
      </Stack>
      {shown ? (
        <Dialog open={!!bill} onOpenChange={(o) => { if (!o) setBillId(null); }} finalFocus={afterBill} title={`${shown.guest}’s bill`} description={`Room ${shown.room}`}
          footer={<><Button variant="secondary" onClick={() => setBillId(null)}>Not now</Button><Button onClick={() => checkOut(shown)}>{`Take ${money(dueOn(shown))} and check out`}</Button></>}>
          <DescriptionList layout="split">
            {shown.bill.map((l) => <DescriptionItem key={l.label} term={l.label}>{money(l.amount)}</DescriptionItem>)}
            {shown.paid ? <DescriptionItem term="Paid so far">{money(-shown.paid)}</DescriptionItem> : null}
            <DescriptionItem term="To pay" emphasis>{money(dueOn(shown))}</DescriptionItem>
          </DescriptionList>
        </Dialog>
      ) : null}
      <Toaster />
    </Workspace>
  );
}

function DeskList({ title, left, total, word, none, children }: { title: string; left: number; total: number; word: string; none: string; children: React.ReactNode }) {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        {/* Takes focus when the last row, and its button, go. */}
        <Heading level={2} size="lg" id={id} tabIndex={-1} className="outline-none">{title}</Heading>
        {total ? <p className="m-0 text-sm text-fg-secondary">{`${total - left} of ${total} ${word}`}</p> : null}
      </div>
      <Card padding="none">
        {left ? <ul role="list" className="m-0 list-none divide-y divide-separator p-0">{children}</ul> : <p className="m-0 p-6 text-fg-secondary">{total ? `Everyone is ${word}.` : none}</p>}
      </Card>
    </section>
  );
}

/** A guest: the room number first, because that's what the desk looks for. */
function DeskRow({ id, room, guest, line, note, badge, action }: { id: string; room: string; guest: string; line?: string; note?: string | undefined; badge: React.ReactNode; action: React.ReactNode }) {
  return (
    <li data-guest={id} className="flex items-start gap-4 p-5">
      <p className="m-0 w-12 shrink-0 text-2xl font-semibold tabular-nums"><span className="sr-only">Room </span>{room}</p>
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col items-start gap-1">
          <Heading level={3} size="base">{guest}</Heading>
          {line ? <p className="m-0 text-sm text-fg-secondary">{line}</p> : null}
          {note ? <p className="m-0 flex items-start gap-2 text-sm"><Icon icon={StickyNote2} size="sm" className="mt-0.5 text-fg-secondary" />{note}</p> : null}
          {badge ? <div className="mt-1">{badge}</div> : null}
        </div>
        {action}
      </div>
    </li>
  );
}
