'use client';
import * as React from 'react';
import { AppShell } from '../../components/AppShell/AppShell';
import { Avatar } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import { BottomNav, BottomNavLink } from '../../components/BottomNav/BottomNav';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { CommandPalette, type Command } from '../../components/CommandPalette/CommandPalette';
import { Navbar } from '../../components/Navbar/Navbar';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Sidebar, SidebarItem, SidebarSection } from '../../components/Sidebar/Sidebar';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Stack } from '../../components/Stack/Stack';
import { Toaster, toast } from '../../components/Toast/Toast';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { useLocale } from '../../internal/provider';
import { HotelFrontDesk } from './HotelFrontDesk';
import { HotelHousekeeping } from './HotelHousekeeping';
import { HotelNewBooking } from './HotelNewBooking';
import { HotelRoomCalendar } from './HotelRoomCalendar';
import { HotelStayPanel } from './HotelStayPanel';
import { DEMO_TODAY, demoRooms, demoStays, dueOn, guestIn, type HotelRoom, type HotelStay, type RoomStatus } from './hotelData';
import { stayDays } from './hotelWords';

/* Hotel management: the front desk's day, the room calendar, housekeeping and each guest's stay, on one set of rooms and
   stays, so a check-out on one screen is a room to clean on another. For an app to copy. What it carries (WCAG 2.2):
   - 1.4.1: a stay on the calendar says what it needs in its name and with an icon, and a key says what the colors mean;
     a room's state is a word in a badge.
   - 2.5.7, 2.1.1: nothing needs a drag. A guest changes room from a list of the rooms that are free, and the calendar's
     free nights are buttons.
   - 1.3.1: the calendar is a table, its rows headed by room and its columns by night.
   - 3.3.4, 4.1.3: every step happens at once, a toast says it and offers Undo, and one that can't be saved goes back and
     says so.
   - 2.4.3: a row that goes when it's done passes focus to the next one, or to its list's heading; a change of screen puts
     focus on the new h1.
   - 3.3.1, 3.3.3: a room that isn't ready says why, and offers one that is.
   Saving is the app's job: onChange gets each change. Reject its promise when saving fails. */

export type HotelScreen = 'today' | 'calendar' | 'housekeeping';
/** One change: what was done, with the stay or the room as it now is. */
export interface HotelChange {
  kind: 'check-in' | 'check-out' | 'move' | 'book' | 'room-status';
  /** The change puts an earlier one back. */
  undo: boolean;
  stay?: HotelStay | undefined;
  room?: HotelRoom | undefined;
}
export interface HotelManagementProps {
  /** The hotel's name, in the bar. Default: a demo hotel. */
  hotel?: string | undefined;
  /** The hotel's day, "yyyy-mm-dd". Default: the demo's. */
  today?: string | undefined;
  /** The rooms, in the order to list them. Default: a demo of fifteen. */
  rooms?: readonly HotelRoom[] | undefined;
  /** The stays: past, present and booked. Default: two demo weeks. */
  stays?: readonly HotelStay[] | undefined;
  /** The screen shown first. Default: 'today'. */
  defaultScreen?: HotelScreen | undefined;
  /** A stay to open with, by its id. */
  defaultStay?: string | undefined;
  /** Something was done. Return its promise: a rejection puts it back and says so. */
  onChange?: ((change: HotelChange) => unknown) | undefined;
  /** The stays are on their way: one placeholder, named once. Default: false. */
  loading?: boolean | undefined;
  /** The stays failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** The stays loaded but which rooms are clean didn't: housekeeping says so, and the front desk can still check people in. Default: false. */
  roomsFailed?: boolean | undefined;
  /** Loads again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const SCREENS = [
  { id: 'today', label: 'Today', icon: 'concierge' },
  { id: 'calendar', label: 'Room calendar', icon: 'calendar_month' },
  { id: 'housekeeping', label: 'Housekeeping', icon: 'cleaning_services' },
] as const;

interface Hotel { rooms: readonly HotelRoom[]; stays: readonly HotelStay[] }
/** The hotel with a stay and a room as they now are: a new stay is added. */
const put = (h: Hotel, stay?: HotelStay, room?: HotelRoom): Hotel => ({
  rooms: room ? h.rooms.map((r) => (r.number === room.number ? room : r)) : h.rooms,
  stays: !stay ? h.stays : h.stays.some((s) => s.id === stay.id) ? h.stays.map((s) => (s.id === stay.id ? stay : s)) : [...h.stays, stay],
});

// The sun coming up over the water: put your own mark here.
function HotelBrand({ name }: { name: string }) {
  return <span className="inline-flex items-center gap-2 text-lg font-semibold"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-accent"><path d="M5.5 12a6.5 6.5 0 0 1 13 0z" fill="currentColor" stroke="none" /><path d="M3 15.5h18M7 20h10" /></svg>{name}</span>;
}

/** The hotel's app: a bar with search, its screens beside main (under it on a phone), and a panel for each stay. */
export function HotelManagement({ hotel: name = 'Tirta Pagi Hotel', today = DEMO_TODAY, rooms: startRooms = demoRooms, stays: startStays = demoStays, defaultScreen = 'today', defaultStay, onChange, loading = false, loadFailed = false, roomsFailed = false, onRetry, online }: HotelManagementProps) {
  const locale = useLocale();
  const [hotel, setHotel] = React.useState<Hotel>({ rooms: startRooms, stays: startStays });
  // What the app passes once loading ends, or a retry works, replaces what was there.
  const waiting = loading || loadFailed;
  const [wasWaiting, setWasWaiting] = React.useState(waiting);
  if (wasWaiting !== waiting) { setWasWaiting(waiting); if (!waiting) setHotel({ rooms: startRooms, stays: startStays }); }
  const { rooms, stays } = hotel;

  const [screen, setScreen] = React.useState<HotelScreen>(defaultScreen);
  const [openId, setOpenId] = React.useState<string | null>(defaultStay ?? null);
  const [searching, setSearching] = React.useState(false);
  const [booking, setBooking] = React.useState<{ room: string; night: string } | null>(null);
  const [bookings, setBookings] = React.useState(0);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const afterPanel = React.useRef<HTMLElement | null>(null);

  const open = (s: HotelStay) => { afterPanel.current = null; setOpenId(s.id); };
  const book = (from: { room: string; night: string }) => { setBookings((n) => n + 1); setBooking(from); };
  const go = (to: HotelScreen) => {
    setOpenId(null);
    setScreen(to);
    requestAnimationFrame(() => { window.scrollTo({ top: 0, behavior: 'instant' }); heading.current?.focus(); });
  };
  const link = (to: HotelScreen) => ({ href: `#${to}`, current: screen === to, onClick: (e: React.MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(to); } });

  // Everything that changes the hotel goes through here: shown at once, sent, and put back when it can't be saved.
  // It's put back only while it's still the latest word on that stay or room.
  const save = (change: HotelChange, before: { stay?: HotelStay | undefined; room?: HotelRoom | undefined }, title: string, description?: string) => {
    setHotel((h) => put(h, change.stay, change.room));
    const back = () => setHotel((h) => {
      const stay = change.stay && h.stays.includes(change.stay), room = change.room && h.rooms.includes(change.room);
      const kept = stay && !before.stay ? { ...h, stays: h.stays.filter((s) => s !== change.stay) } : h;
      return put(kept, stay ? before.stay : undefined, room ? before.room : undefined);
    });
    const id = `hotel-${change.stay?.id ?? change.room?.number}`;
    toast({
      id, title, description, tone: 'success',
      // A new booking has nothing to go back to: it's cancelled from its own page in your app.
      action: change.undo || (change.stay && !before.stay) ? undefined : {
        label: 'Undo', onClick: () => save({ kind: change.kind, undo: true, ...before }, change, `Undone: ${title}`),
      },
    });
    void Promise.resolve().then(() => onChange?.(change)).catch(() => {
      back();
      toast({ id, title: 'That wasn’t saved', description: `“${title}” was put back. Try again.`, tone: 'danger' });
    });
  };

  /** Where focus goes when a stay's or a room's row leaves its list: the next one's button, or the list's heading. */
  const passFocus = (row: string) => {
    const here = document.querySelector<HTMLElement>(row), list = here?.closest('section');
    const next = (here?.nextElementSibling ?? here?.previousElementSibling)?.querySelector<HTMLElement>('button');
    const title = list?.querySelector<HTMLElement>('h2') ?? heading.current;
    afterPanel.current = next ?? title;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (document.activeElement && document.activeElement !== document.body) return;   // the row kept its focus
      (next?.isConnected ? next : title)?.focus();
    }));
  };

  const checkIn = (s: HotelStay) => {
    passFocus(`[data-stay="${s.id}"]`);
    setOpenId(null);
    save({ kind: 'check-in', undo: false, stay: { ...s, state: 'in' } }, { stay: s }, `${s.guest} is checked in`, `Room ${s.room}, ${stayDays(s, locale)}.`);
  };
  const checkOut = (s: HotelStay) => {
    const room = rooms.find((r) => r.number === s.room);
    passFocus(`[data-stay="${s.id}"]`);
    setOpenId(null);
    // Out early or on the day, the nights they didn't use are free again.
    save({ kind: 'check-out', undo: false, stay: { ...s, state: 'out', paid: s.paid + Math.max(0, dueOn(s)) }, room: room && { ...room, status: 'dirty' } }, { stay: s, room },
      `${s.guest} is checked out`, `Room ${s.room} is on housekeeping’s list.`);
  };
  const move = (s: HotelStay, to: HotelRoom) => {
    if (to.number === s.room) return;
    const from = rooms.find((r) => r.number === s.room);
    // Someone who was in it leaves it to clean.
    const left = s.state === 'in' && from ? { change: { ...from, status: 'dirty' as const }, before: from } : undefined;
    save({ kind: 'move', undo: false, stay: { ...s, room: to.number }, room: left?.change }, { stay: s, room: left?.before }, `${s.guest} has room ${to.number}`, `Moved from ${s.room}.`);
  };
  const setStatus = (r: HotelRoom, status: RoomStatus) => {
    if (status === 'ready') passFocus(`[data-room="${r.number}"]`);
    save({ kind: 'room-status', undo: false, room: { ...r, status } }, { room: r }, status === 'ready' ? `Room ${r.number} is ready` : `Room ${r.number} is being cleaned`);
  };
  const added = (s: Omit<HotelStay, 'id'>) => {
    const stay = { ...s, id: `new-${bookings}` };
    setBooking(null);
    save({ kind: 'book', undo: false, stay }, {}, `Booked ${stay.guest}`, `Room ${stay.room}, ${stayDays(stay, locale)}.`);
  };

  const commands: Command[] = [
    ...SCREENS.map((s): Command => ({ id: s.id, label: s.label, group: 'Screens', icon: s.icon, onSelect: () => go(s.id) })),
    ...stays.filter((s) => s.state !== 'out').map((s): Command => ({ id: s.id, label: s.guest, group: 'Guests', icon: 'person', description: `Room ${s.room}, ${stayDays(s, locale)}`, onSelect: () => open(s) })),
  ];
  const toClean = rooms.filter((r) => r.status !== 'ready' && !guestIn(r.number, stays) && !(r.closed && r.closed.from <= today && today < r.closed.until)).length;
  const clean = waiting || roomsFailed || !toClean ? undefined : <Badge count={toClean} tone="neutral" />;
  const title = SCREENS.find((s) => s.id === screen)?.label ?? '';

  return (
    <AppShell background="muted" sidebarFrom="md"
      header={<Navbar sticky size="full"
        brand={<HotelBrand name={name} />}
        actions={<><Button variant="ghost" startIcon="search" aria-keyshortcuts="Control+K Meta+K" disabled={waiting} onClick={() => setSearching(true)}>Find a guest</Button><Avatar name="Wayan Adi" size="sm" /></>} />}
      sidebar={<Sidebar aria-label="Hotel"><SidebarSection>
        {SCREENS.map((s) => <SidebarItem key={s.id} icon={s.icon} label={s.label} badge={s.id === 'housekeeping' ? clean : undefined} {...link(s.id)} />)}
      </SidebarSection></Sidebar>}
      bottomNav={<BottomNav aria-label="Hotel" hideFrom="md">
        {SCREENS.map((s) => <BottomNavLink key={s.id} icon={s.icon} badge={s.id === 'housekeeping' ? clean : undefined} {...link(s.id)}>{s.id === 'calendar' ? 'Rooms' : s.label}</BottomNavLink>)}
      </BottomNav>}>
      <Stack gap={6} aria-busy={loading && !loadFailed ? true : undefined}>
        <OfflineBanner online={online} placement="inline">This is the hotel as it was when you lost the connection. Checking guests in or out needs it back.</OfflineBanner>
        <PageHeader headingRef={heading} title={title} description={formatDate(today, locale, { dateStyle: 'full' })}
          primary={screen === 'housekeeping' ? undefined : { label: 'New booking', icon: 'add', disabled: waiting, onSelect: () => book({ room: '', night: today }) }} />
        {loadFailed ? <Card><EmptyLoadFailed title="Couldn’t load today’s stays" onRetry={onRetry} headingLevel={2} /></Card>
          : loading ? <Card><Skeleton shape="text" lines={8} label="Loading the hotel’s day" /></Card>
          : screen === 'today' ? <HotelFrontDesk today={today} rooms={rooms} stays={stays} roomsFailed={roomsFailed} onOpen={open} onCheckIn={checkIn} onCheckOut={checkOut} onMove={move} />
          : screen === 'calendar' ? <HotelRoomCalendar today={today} rooms={rooms} stays={stays} onOpen={open} onBook={(r, night) => book({ room: r.number, night })} />
          : <HotelHousekeeping today={today} rooms={rooms} stays={stays} roomsFailed={roomsFailed} onRetry={onRetry} onStatus={setStatus} />}
      </Stack>
      {waiting ? null : <>
        <HotelStayPanel today={today} stay={stays.find((s) => s.id === openId) ?? null} rooms={rooms} stays={stays} roomsFailed={roomsFailed}  finalFocus={afterPanel} onClose={() => setOpenId(null)} onCheckIn={checkIn} onCheckOut={checkOut} onMove={move} />
        <HotelNewBooking key={bookings} today={today} from={booking} rooms={rooms} stays={stays} onClose={() => setBooking(null)} onBook={added} />
        <CommandPalette open={searching} onOpenChange={setSearching} commands={commands} placeholder="Find a guest or a screen" emptyText="No guest or screen by that name" />
      </>}
      <Toaster />
    </AppShell>
  );
}
