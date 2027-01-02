'use client';
import * as React from 'react';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Container } from '../../components/Container/Container';
import { DateRangePicker } from '../../components/DateRangePicker/DateRangePicker';
import { Field } from '../../components/Field/Field';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { useLocale } from '../../internal/provider';
import { demoRooms } from './roomDemo';
import { PhotoButton, PhotoViewer } from './RoomPhotos';
import { fullNights, nearestFree, nightsOf, stayTotal, type RoomDates, type RoomType } from './roomRates';

/* Room picker: the rooms of one hotel for your dates, each with one price. For an app to copy. What it carries (WCAG 2.2):
   - 3.3.2: one price a room, for the whole stay with taxes and fees, so rooms compare at a glance.
   - 4.1.3: changing the dates or guests changes the rooms in place, and how many are free is said in a status.
   - 3.3.3: a room that's full says which night, and its button offers the nearest dates it's free.
   - 1.4.1, 4.1.2: the chosen room has a ring, a check and a pressed button, not only a color. */

export interface RoomChoice extends RoomDates { room: string; guests: number; total: number }
export interface RoomPickerProps {
  /** The kinds of room, cheapest first. Default: a demo of three. */
  rooms?: readonly RoomType[] | undefined;
  /** Today at the hotel, "yyyy-mm-dd". Default: the demo's. */
  today?: string | undefined;
  /** The dates chosen at first. Default: none. */
  defaultDates?: RoomDates | undefined;
  /** The id of the room chosen at first, as when coming back from the checkout. Default: none. */
  defaultRoom?: string | undefined;
  /** How many guests at first. Default: 2. */
  defaultGuests?: number | undefined;
  /** An ISO 4217 code. Default: "IDR". */
  currency?: string | undefined;
  /** Continue was pressed: open your checkout. */
  onContinue?: ((choice: RoomChoice) => void) | undefined;
  /** The rooms are on their way: placeholders, named once. Default: false. */
  loading?: boolean | undefined;
  /** The rooms failed to load: a message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads the rooms again, after a failed load. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Stays', href: '#stays' }, { label: 'Saved', href: '#saved' }, { label: 'Trips', href: '#trips' }];

/** One hotel's rooms for your dates, with the whole stay's price on each. */
export function RoomPicker({ rooms = demoRooms, today = '2026-03-11', defaultDates, defaultRoom, defaultGuests = 2, currency = 'IDR', onContinue, loading = false, loadFailed = false, onRetry, online }: RoomPickerProps) {
  const locale = useLocale();
  const money = (n: number) => formatNumber(n, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: currency === 'IDR' ? 0 : undefined });
  const dayOptions = { weekday: 'short', month: 'short', day: 'numeric' } as const;
  const day = (iso: string) => formatDate(iso, locale, { options: dayOptions });
  // Node and the browser space a range differently, so both get a plain space.
  const range = (d: RoomDates) => formatDate(d.start, locale, { to: d.end, options: { month: 'short', day: 'numeric' } }).replace(/\u2009/g, ' ');

  const [picked, setPicked] = React.useState<{ start: string | null; end: string | null }>(defaultDates ?? { start: null, end: null });
  const [guestCount, setGuests] = React.useState<number | null>(defaultGuests);
  const [chosen, setChosen] = React.useState(defaultRoom);
  const [viewing, setViewing] = React.useState<{ room: RoomType; index: number } | null>(null);

  const guests = guestCount ?? 1;
  const dates: RoomDates | null = picked.start && picked.end && picked.start < picked.end ? { start: picked.start, end: picked.end } : null;
  const nights = dates ? nightsOf(dates).length : 0;
  const free = rooms.filter((r) => r.sleeps >= guests && (!dates || !fullNights(r, dates).length));
  // A chosen room stays chosen only while it can be had.
  const room = dates ? free.find((r) => r.id === chosen) : undefined;
  const ready = !loading && !loadFailed;

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme Stays" links={LINKS} current="Stays" search={false} />
      <main id="main" className="outline-none" aria-busy={loading && !loadFailed ? true : undefined}>
        <Container size="lg" className="flex flex-col gap-6 py-8">
          <OfflineBanner online={online} placement="inline">These rooms were free when the page loaded. Booking one needs a connection.</OfflineBanner>
          <div className="flex flex-col gap-1">
            <Heading level={1}>Choose your room</Heading>
            <p role="status" className="m-0 text-fg-secondary">
              {!ready ? '' : !dates ? 'Choose your dates to see what the whole stay costs.'
                : free.length ? `${plural(free.length, 'kind')} of room free for ${plural(nights, 'night')}. Breakfast, taxes and fees are in every price.` : 'Nothing is free for all of these nights. The nearest dates are on each room.'}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2"><Field label="When are you coming?"><DateRangePicker min={today} startLabel="Arrive" endLabel="Leave" value={picked} onValueChange={(_, { iso }) => setPicked(iso)} /></Field></div>
            <Field label="How many guests?"><NumberInput min={1} max={Math.max(...rooms.map((r) => r.sleeps), 1)} value={guestCount} onValueChange={setGuests} /></Field>
          </div>
          {loadFailed ? <EmptyLoadFailed title="Couldn’t load the rooms" onRetry={onRetry} headingLevel={2} /> : loading ? <Card><Skeleton shape="text" lines={8} label="Loading the rooms" /></Card> : (
            <ul role="list" className="m-0 flex list-none flex-col gap-4 p-0">
              {[...rooms].sort((a, b) => Number(b.sleeps >= guests) - Number(a.sleeps >= guests)).map((r) => {
                const small = r.sleeps < guests, missing = dates ? fullNights(r, dates) : [], [photo] = r.photos;
                const near = !small && dates && missing.length ? nearestFree(r, dates, today) : undefined;
                const on = r === room, name = r.name.toLowerCase();
                return (
                  <Card as="li" key={r.id} padding="none" className={`grid grid-cols-1 gap-0 overflow-hidden md:grid-cols-5 ${on ? 'border-accent ring-2 ring-accent' : ''}`}>
                    {photo ? (
                      <div className="relative md:col-span-2">
                        <PhotoButton photo={photo} shape="4 / 3" className="md:h-full" onOpen={() => setViewing({ room: r, index: 0 })} />
                        {r.photos.length > 1 ? <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-bg px-2 py-1 text-xs font-medium text-fg"><Icon name="photo_library" size="sm" />{r.photos.length}</span> : null}
                      </div>
                    ) : null}
                    <div className="flex flex-col gap-5 p-6 md:col-span-3">
                      <div className="flex flex-col gap-1">
                        <Heading level={2} size="lg">{r.name}</Heading>
                        <p className="m-0 text-fg-secondary">{r.description}</p>
                      </div>
                      <ul role="list" className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-2 p-0 text-sm">
                        {[{ icon: 'group' as const, text: `Sleeps ${r.sleeps}` }, ...r.facts].map((f) => <li key={f.text} className="flex items-center gap-2"><Icon name={f.icon} size="sm" className="text-fg-secondary" />{f.text}</li>)}
                      </ul>
                      <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
                        {small ? <Badge>{`Too small for ${guests}`}</Badge> : missing.length ? (
                          <>
                            <Badge tone="warning">{missing.length === 1 ? `Full on ${day(missing[0] ?? '')}` : `Full on ${plural(missing.length, 'night')}`}</Badge>
                            {near ? <Button variant="secondary" aria-label={`Change to ${range(near)} for the ${name}`} onClick={() => { setPicked(near); setChosen(r.id); }}>{`Change to ${range(near)}`}</Button> : null}
                          </>
                        ) : (
                          <>
                            <p className="m-0"><span className="block text-2xl font-semibold tabular-nums">{money(dates ? stayTotal(r, dates) : r.price)}</span><span className="text-sm text-fg-secondary">{dates ? `for ${plural(nights, 'night')}, all in` : 'a night and up, all in'}</span></p>
                            {dates ? <Button variant={on ? 'primary' : 'secondary'} startIcon={on ? 'check' : undefined} aria-pressed={on} aria-label={`${on ? 'Chosen' : 'Choose'}: ${name}`} onClick={() => setChosen(r.id)}>{on ? 'Chosen' : 'Choose'}</Button> : null}
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </ul>
          )}
        </Container>
        {room && dates && ready ? (
          <section aria-label="Your stay" className="sticky bottom-0 z-sticky border-t border-separator bg-bg">
            <Container size="lg" className="flex items-center justify-between gap-4 py-3">
              <p className="m-0 min-w-0"><span className="block text-lg font-semibold tabular-nums">{money(stayTotal(room, dates))}</span><span className="text-sm text-fg-secondary">{`${room.name}, ${range(dates)}`}</span></p>
              <Button size="lg" className="shrink-0" onClick={() => onContinue?.({ ...dates, room: room.id, guests, total: stayTotal(room, dates) })}>Continue</Button>
            </Container>
          </section>
        ) : null}
        <PhotoViewer photos={viewing?.room.photos ?? []} index={viewing?.index ?? null} onIndex={(index) => setViewing((v) => (v && index !== null ? { ...v, index } : null))} />
      </main>
    </div>
  );
}
