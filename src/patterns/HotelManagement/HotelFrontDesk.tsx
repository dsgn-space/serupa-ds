'use client';
import * as React from 'react';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { Heading } from '../../components/Heading/Heading';
import { StatTile } from '../../components/StatTile/StatTile';
import { useLocale } from '../../internal/provider';
import { canMoveIn, count, dueOn, guestIn, nightsBetween, otherRoom, type HotelRoom, type HotelStay } from './hotelData';
import { money, timeWords } from './hotelWords';

/* The front desk's day: who is still to arrive and to leave, each with the one thing to do next. A row goes once it's
   done, so what's left is the work left. */

export interface HotelFrontDeskProps {
  today: string;
  rooms: readonly HotelRoom[];
  stays: readonly HotelStay[];
  /** The rooms' cleaning didn't load, so nobody is told a room is ready or not. */
  roomsFailed: boolean;
  onOpen: (stay: HotelStay) => void;
  onCheckIn: (stay: HotelStay) => void;
  onCheckOut: (stay: HotelStay) => void;
  onMove: (stay: HotelStay, room: HotelRoom) => void;
}

/** Why a room can't be had yet, in words. */
function waitingFor(room: HotelRoom, stays: readonly HotelStay[]): string {
  const inside = guestIn(room.number, stays);
  if (inside) return `${inside.guest} hasn’t left yet`;
  return room.status === 'cleaning' ? 'Being cleaned' : 'Needs cleaning';
}

/** The day at the front desk. */
export function HotelFrontDesk({ today, rooms, stays, roomsFailed, onOpen, onCheckIn, onCheckOut, onMove }: HotelFrontDeskProps) {
  const locale = useLocale();
  const arrivals = stays.filter((s) => s.arrive === today), departures = stays.filter((s) => s.leave === today);
  const toCome = arrivals.filter((s) => s.state === 'booked').sort((a, b) => (a.eta ?? '99').localeCompare(b.eta ?? '99'));
  const toGo = departures.filter((s) => s.state === 'in').sort((a, b) => a.room.localeCompare(b.room, 'en', { numeric: true }));
  const open = rooms.filter((r) => !(r.closed && r.closed.from <= today && today < r.closed.until));
  const tonight = open.filter((r) => stays.some((s) => s.room === r.number && s.state !== 'out' && s.arrive <= today && today < s.leave)).length;
  const toClean = open.filter((r) => r.status !== 'ready' && !guestIn(r.number, stays)).length;

  return (
    <div className="flex flex-col gap-6">
      <ul role="list" aria-label="Right now" className="m-0 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4">
        <StatTile as="li" label="Rooms taken tonight" value={`${tonight} of ${open.length}`} />
        <StatTile as="li" label="Still to arrive" value={toCome.length} />
        <StatTile as="li" label="Still to leave" value={toGo.length} />
        <StatTile as="li" label="Empty rooms to clean" value={roomsFailed ? '–' : toClean} />
      </ul>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <StayList title="Arriving" done={arrivals.length - toCome.length} total={arrivals.length} doneWord="checked in" none="Nobody is due to arrive today.">
          {toCome.map((s) => {
            const room = rooms.find((r) => r.number === s.room);
            const ready = !!room && canMoveIn(room, stays);
            const other = ready || roomsFailed ? undefined : otherRoom(s, rooms, stays);
            return (
              <StayRow key={s.id} stay={s} onOpen={onOpen}
                line={[`Room ${s.room}`, count(nightsBetween(s.arrive, s.leave), 'night'), s.eta ? `around ${timeWords(s.eta, locale)}` : ''].filter(Boolean).join(' · ')}
                badge={roomsFailed || !room ? null : <Badge dot tone={ready ? 'success' : 'warning'}>{ready ? 'Room ready' : waitingFor(room, stays)}</Badge>}
                action={ready || roomsFailed
                  ? <Button aria-label={`Check in ${s.guest}`} onClick={() => onCheckIn(s)}>Check in</Button>
                  : other ? <Button variant="secondary" aria-label={`Move to ${other.number}, which is ready: ${s.guest}`} onClick={() => onMove(s, other)}>{`Move to ${other.number}`}</Button> : null} />
            );
          })}
        </StayList>
        <StayList title="Leaving" done={departures.length - toGo.length} total={departures.length} doneWord="checked out" none="Nobody is due to leave today.">
          {toGo.map((s) => {
            const due = dueOn(s);
            return (
              <StayRow key={s.id} stay={s} onOpen={onOpen} line={`Room ${s.room}`}
                badge={due > 0 ? <Badge dot tone="warning">{`${money(due, locale)} to pay`}</Badge> : <Badge dot tone="success">Paid</Badge>}
                action={due > 0
                  ? <Button variant="secondary" aria-label={`Open the bill for ${s.guest}`} onClick={() => onOpen(s)}>Open bill</Button>
                  : <Button aria-label={`Check out ${s.guest}`} onClick={() => onCheckOut(s)}>Check out</Button>} />
            );
          })}
        </StayList>
      </div>
    </div>
  );
}

function StayList({ title, done, total, doneWord, none, children }: { title: string; done: number; total: number; doneWord: string; none: string; children: React.ReactNode }) {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        {/* Takes focus when the last row, and its button, go. */}
        <Heading level={2} size="lg" id={id} tabIndex={-1} className="outline-none">{title}</Heading>
        {total ? <p className="m-0 text-sm text-fg-secondary">{`${done} of ${total} ${doneWord}`}</p> : null}
      </div>
      <Card padding="none">
        {total === done ? <p className="m-0 p-4 text-fg-secondary">{total ? `Everyone is ${doneWord}.` : none}</p>
          : <ul role="list" className="m-0 list-none divide-y divide-separator p-0">{children}</ul>}
      </Card>
    </section>
  );
}

function StayRow({ stay, line, badge, action, onOpen }: { stay: HotelStay; line: string; badge: React.ReactNode; action: React.ReactNode; onOpen: (stay: HotelStay) => void }) {
  return (
    <li data-stay={stay.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <Button variant="link" className="px-0" aria-haspopup="dialog" onClick={() => onOpen(stay)}>{stay.guest}</Button>
        <p className="m-0 text-sm text-fg-secondary">{line}</p>
        {badge ? <div className="mt-2">{badge}</div> : null}
      </div>
      {action}
    </li>
  );
}
