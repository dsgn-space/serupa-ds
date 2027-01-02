'use client';
import * as React from 'react';
import { CalendarMonth, CleaningServices, Concierge, Group } from '../../material/outlined';
import { Alert } from '../../components/Alert/Alert';
import { Card } from '../../components/Card/Card';
import { DescriptionItem, DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { Drawer } from '../../components/Drawer/Drawer';
import { Field } from '../../components/Field/Field';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Select } from '../../components/Select/Select';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Stack } from '../../components/Stack/Stack';
import { Toaster, toast } from '../../components/Toast/Toast';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { Workspace, type WorkspaceGroup } from '../../blocks/Workspace/Workspace';
import { useLocale } from '../../internal/provider';
import { NewStay } from './NewStay';
import { RoomNights, stayDays } from './RoomNights';
import { count, demoRooms, demoStays, demoToday, isFree, nightsBetween, type CalendarRoom, type CalendarStay } from './calendarStays';

/* Room calendar: every room's nights for two weeks, who has them, and which are free to book. For an app to copy. What
   it carries (WCAG 2.2):
   - 1.3.1: it's a table, its rows headed by room and its columns by night.
   - 2.5.7, 2.1.1: nothing needs a drag. A guest changes room from a list of the rooms that are free, and free nights are
     buttons.
   - 1.4.1: a stay says what it needs in its name and with an icon, and a key says what the colors mean.
   - 3.3.4, 4.1.3: a change happens at once, a toast says it and offers Undo, and one that can't be saved goes back and
     says so.
   Saving is the app's job: onChange gets each stay. Reject its promise when saving fails. */

/** One change: a new booking, or a guest in another room. */
export interface RoomCalendarChange {
  kind: 'book' | 'move';
  /** It puts an earlier move back. */
  undo: boolean;
  stay: CalendarStay;
}
export interface RoomCalendarProps {
  /** The hotel's day, "yyyy-mm-dd". Default: the demo's. */
  today?: string | undefined;
  /** The rooms, in the order to list them. Default: a demo of fifteen. */
  rooms?: readonly CalendarRoom[] | undefined;
  /** The stays: past, present and booked. Default: two demo weeks. */
  stays?: readonly CalendarStay[] | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** Something changed. Return its promise: a rejection puts it back and says so. */
  onChange?: ((change: RoomCalendarChange) => unknown) | undefined;
  /** The stays are on their way: one placeholder, named once. Default: false. */
  loading?: boolean | undefined;
  /** The stays failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads them again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

// The places in this app. Yours go here.
const PLACES: WorkspaceGroup[] = [{ links: [
  { label: 'Front desk', href: '#front-desk', icon: Concierge },
  { label: 'Room calendar', href: '#room-calendar', icon: CalendarMonth },
  { label: 'Housekeeping', href: '#housekeeping', icon: CleaningServices },
  { label: 'Guests', href: '#guests', icon: Group },
  { label: 'Reports', href: '#reports', icon: 'bar_chart' },
] }];

/** Two weeks of a hotel's rooms, by night. */
export function RoomCalendar({ today = demoToday, rooms = demoRooms, stays: startStays = demoStays, currency = 'IDR', onChange, loading = false, loadFailed = false, onRetry, online }: RoomCalendarProps) {
  const locale = useLocale();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const [stays, setStays] = React.useState(startStays);
  // What the app passes once loading ends, or a retry works, replaces what was there.
  const waiting = loading || loadFailed;
  const [wasWaiting, setWasWaiting] = React.useState(waiting);
  if (wasWaiting !== waiting) { setWasWaiting(waiting); if (!waiting) setStays(startStays); }

  const [openId, setOpenId] = React.useState<string | null>(null);
  const [last, setLast] = React.useState<CalendarStay>();
  const [booking, setBooking] = React.useState<{ room: string; night: string } | null>(null);
  const [bookings, setBookings] = React.useState(0);
  const stay = stays.find((s) => s.id === openId);
  if (stay && stay !== last) setLast(stay);   // the panel keeps its guest as it slides away

  const book = (from: { room: string; night: string }) => { setBookings((n) => n + 1); setBooking(from); };
  // Every change goes through here: shown at once, sent, and put back when it can't be saved.
  const save = (change: RoomCalendarChange, before: CalendarStay | undefined, title: string, description?: string) => {
    const { stay: now } = change;
    setStays((all) => (all.some((s) => s.id === now.id) ? all.map((s) => (s.id === now.id ? now : s)) : [...all, now]));
    const id = `stay-${now.id}`;
    // A new booking has nothing to go back to: it's canceled from its own page in your app.
    toast({ id, title, description, tone: 'success', action: change.undo || !before ? undefined : { label: 'Undo', onClick: () => save({ kind: change.kind, undo: true, stay: before }, now, `Undone: ${title}`) } });
    void Promise.resolve().then(() => onChange?.(change)).catch(() => {
      setStays((all) => (before ? all.map((s) => (s === now ? before : s)) : all.filter((s) => s !== now)));
      toast({ id, title: 'That wasn’t saved', description: `“${title}” was put back. Try again.`, tone: 'danger' });
    });
  };
  const added = (s: Omit<CalendarStay, 'id'>) => { setBooking(null); save({ kind: 'book', undo: false, stay: { ...s, id: `new-${bookings}` } }, undefined, `Booked ${s.guest}`, `Room ${s.room}, ${stayDays(s, locale)}.`); };

  const s = stay ?? last, nights = s ? nightsBetween(s.arrive, s.leave) : 0;
  const choices = s ? rooms.filter((r) => r.number === s.room || isFree(r, stays, s.arrive, s.leave, s.id)) : [];

  return (
    <Workspace current="Room calendar" product="Acme Hotel" nav={PLACES} person={{ name: 'Rina Wulandari', detail: 'Front desk' }} size="full" busy={loading && !loadFailed}>
      <Stack gap={6}>
        <OfflineBanner online={online} placement="inline">These are the rooms as they were when you lost the connection. Booking or moving a guest needs it back.</OfflineBanner>
        <PageHeader title="Room calendar" primary={{ label: 'New booking', icon: 'add', disabled: waiting, onSelect: () => book({ room: '', night: today }) }} />
        {loadFailed ? <EmptyLoadFailed title="Couldn’t load the rooms" onRetry={onRetry} headingLevel={2} /> : loading ? <Card><Skeleton shape="text" lines={10} label="Loading the rooms" /></Card>
          : <RoomNights today={today} rooms={rooms} stays={stays} onOpen={(one) => setOpenId(one.id)} onBook={(r, night) => book({ room: r.number, night })} />}
      </Stack>
      {s ? (
        <Drawer open={!!stay} onOpenChange={(o) => { if (!o) setOpenId(null); }} title={s.guest} description={`${stayDays(s, locale)} · ${count(nights, 'night')} · ${count(s.people, 'guest')}`}>
          <div className="flex flex-col gap-6">
            {s.note ? <Alert tone="info">{s.note}</Alert> : null}
            {s.state === 'out' ? <p className="m-0">{`Stayed in room ${s.room}, and has left.`}</p> : (
              <Field label="Room" hint={choices.length > 1 ? 'Only rooms free for the whole stay. The price agreed stays the same.' : 'No other room is free for the whole stay.'}>
                <Select value={s.room} options={choices.map((r) => ({ value: r.number, label: `${r.number}, ${r.type}` }))}
                  onChange={(e) => save({ kind: 'move', undo: false, stay: { ...s, room: e.target.value } }, s, `${s.guest} has room ${e.target.value}`, `Moved from ${s.room}.`)} />
              </Field>
            )}
            <DescriptionList layout="split">
              <DescriptionItem term={`${count(nights, 'night')} at ${money(s.rate)}`}>{money(nights * s.rate)}</DescriptionItem>
            </DescriptionList>
          </div>
        </Drawer>
      ) : null}
      <NewStay key={bookings} today={today} from={booking} rooms={rooms} stays={stays} money={money} onClose={() => setBooking(null)} onBook={added} />
      <Toaster />
    </Workspace>
  );
}
