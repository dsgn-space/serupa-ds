'use client';
import * as React from 'react';
import { Button } from '../../components/Button/Button';
import { Badge, type BadgeTone } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { Heading } from '../../components/Heading/Heading';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { useLocale } from '../../internal/provider';
import { guestIn, type HotelRoom, type HotelStay, type RoomStatus } from './hotelData';
import { shortDay, timeWords } from './hotelWords';

/* Housekeeping, for a phone in a corridor: the rooms in the order they're needed, the first guest's first, each with the
   one button that moves it on. */

export interface HotelHousekeepingProps {
  today: string;
  rooms: readonly HotelRoom[];
  stays: readonly HotelStay[];
  roomsFailed: boolean;
  onRetry?: (() => void | Promise<unknown>) | undefined;
  onStatus: (room: HotelRoom, status: RoomStatus) => void;
}

/** The rooms, by when they're needed. */
export function HotelHousekeeping({ today, rooms, stays, roomsFailed, onRetry, onStatus }: HotelHousekeepingProps) {
  const locale = useLocale();
  if (roomsFailed) return <Card><EmptyLoadFailed title="Couldn’t load which rooms are clean" description="Arrivals, departures and the room calendar still work." onRetry={onRetry} headingLevel={2} /></Card>;

  const next = (r: HotelRoom) => stays.find((s) => s.room === r.number && s.arrive === today && s.state === 'booked');
  const isClosed = (r: HotelRoom) => !!r.closed && r.closed.from <= today && today < r.closed.until;
  const waiting = rooms.filter((r) => !isClosed(r) && (guestIn(r.number, stays) ? guestIn(r.number, stays)?.leave === today : r.status !== 'ready'));
  const due = (r: HotelRoom) => next(r)?.eta ?? '99';
  const groups: Array<[string, string, HotelRoom[]]> = [
    ['Needed today', 'No guest is waiting for a room.', waiting.filter(next).sort((a, b) => due(a).localeCompare(due(b)))],
    ['When there’s time', 'Nothing else to clean.', waiting.filter((r) => !next(r))],
    ['Ready', 'No empty room is ready yet.', rooms.filter((r) => !isClosed(r) && !guestIn(r.number, stays) && r.status === 'ready')],
    ['Leave these', 'No guests are staying on and no rooms are closed.', rooms.filter((r) => isClosed(r) || (!waiting.includes(r) && !!guestIn(r.number, stays)))],
  ];

  return (
    <div className="flex flex-col gap-8">
      {groups.map(([title, none, list]) => (
        <section key={title} aria-label={title} className="flex flex-col gap-3">
          <div className="flex items-baseline gap-2">
            <Heading level={2} size="lg" tabIndex={-1} className="outline-none">{title}</Heading>
            <span className="text-sm text-fg-secondary">{list.length}</span>
          </div>
          {list.length ? (
            <ul role="list" className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((r) => {
                const inside = guestIn(r.number, stays), coming = next(r);
                const [word, tone]: [string, BadgeTone] = isClosed(r) ? ['Closed', 'neutral'] : inside ? ['Guest inside', 'neutral']
                  : r.status === 'ready' ? ['Ready', 'success'] : r.status === 'cleaning' ? ['Being cleaned', 'info'] : ['Needs cleaning', 'warning'];
                const why = [
                  isClosed(r) && r.closed ? `${r.closed.reason}. Opens ${shortDay(r.closed.until, locale)}.` : '',
                  inside ? (inside.leave === today ? `${inside.guest} leaves today.` : `${inside.guest} stays until ${shortDay(inside.leave, locale)}.`) : '',
                  coming ? `${coming.guest} arrives${coming.eta ? ` around ${timeWords(coming.eta, locale)}` : ' today'}.` : '',
                ].filter(Boolean).join(' ');
                return (
                  <Card as="li" key={r.number} padding="sm" data-room={r.number} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <Heading level={3} size="lg">{r.number}<span className="text-sm font-normal text-fg-secondary"> {r.type}</span></Heading>
                      <Badge dot tone={tone}>{word}</Badge>
                    </div>
                    {why ? <p className="m-0 text-sm text-fg-secondary">{why}</p> : null}
                    {inside || isClosed(r) || r.status === 'ready' ? null : r.status === 'dirty'
                      ? <Button key="next" size="lg" variant="secondary" className="mt-auto w-full" aria-label={`Start cleaning, room ${r.number}`} onClick={() => onStatus(r, 'cleaning')}>Start cleaning</Button>
                      : <Button key="next" size="lg" className="mt-auto w-full" aria-label={`Mark ready, room ${r.number}`} onClick={() => onStatus(r, 'ready')}>Mark ready</Button>}
                  </Card>
                );
              })}
            </ul>
          ) : <p className="m-0 text-fg-secondary">{none}</p>}
        </section>
      ))}
    </div>
  );
}
