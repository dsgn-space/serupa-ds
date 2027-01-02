'use client';
import * as React from 'react';
import { Button } from '../../components/Button/Button';
import { IconButton } from '../../components/IconButton/IconButton';
import { Heading } from '../../components/Heading/Heading';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { Table, TableBody, TableCell, TableFoot, TableHead, TableHeaderCell, TableRow } from '../../components/Table/Table';
import { announce } from '../../internal/announce';
import { useLocale } from '../../internal/provider';
import { addDays, isFree, nightsBetween, type CalendarRoom, type CalendarStay } from './calendarStays';

/* Rooms down the side, nights across. A stay is one button as wide as its nights, and so is each run of free nights, so
   the keyboard goes from stay to stay rather than through two hundred cells. The color says what needs doing today. */

const NIGHTS = 14, BEFORE = 2;
/** "Mar 13 – 16": the day they arrive and the day they leave. Node and the browser space a range differently, so both get a plain space. */
export const stayDays = (s: Pick<CalendarStay, 'arrive' | 'leave'>, locale: string): string => formatDate(s.arrive, locale, { to: s.leave, options: { month: 'short', day: 'numeric' } }).replace(/\u2009/g, ' ');
const nightsFrom = (start: string, n: number): string[] => Array.from({ length: n }, (_, i) => addDays(start, i));

export interface RoomNightsProps {
  today: string;
  rooms: readonly CalendarRoom[];
  stays: readonly CalendarStay[];
  onOpen: (stay: CalendarStay) => void;
  /** Free nights were pressed: book this room from this night. */
  onBook: (room: CalendarRoom, night: string) => void;
}

/** What a stay needs on the day, in words. */
function needOf(s: CalendarStay, today: string): { words: string; now: boolean } {
  if (s.state === 'out') return { words: 'left', now: false };
  if (s.state === 'in') return s.leave <= today ? { words: 'leaving today', now: true } : { words: 'staying', now: false };
  return s.arrive <= today ? { words: 'arriving today', now: true } : { words: 'booked', now: false };
}

type Run = { from: string; to: string } & ({ kind: 'stay'; stay: CalendarStay } | { kind: 'closed'; reason: string } | { kind: 'free' } | { kind: 'past' });
/** A room's nights as runs, in order, from the first night shown to the last. */
function runsOf(room: CalendarRoom, stays: readonly CalendarStay[], start: string, end: string, today: string): Run[] {
  const taken: Run[] = stays.filter((s) => s.room === room.number && s.arrive < end && start < s.leave).map((s) => ({ kind: 'stay', stay: s, from: s.arrive, to: s.leave }));
  const shut = room.closed;
  if (shut && shut.from < end && start < shut.until) taken.push({ kind: 'closed', reason: shut.reason, from: shut.from, to: shut.until });
  taken.sort((a, b) => a.from.localeCompare(b.from));
  const out: Run[] = [];
  let at = start;
  const empty = (to: string) => {
    if (at < to && at < today) { const past = to < today ? to : today; out.push({ kind: 'past', from: at, to: past }); at = past; }
    if (at < to) { out.push({ kind: 'free', from: at, to }); at = to; }
  };
  for (const run of taken) {
    empty(run.from < end ? run.from : end);
    const to = run.to < end ? run.to : end;
    if (at < to) { out.push({ ...run, from: at, to }); at = to; }
  }
  empty(end);
  return out;
}

/** Every room's nights for two weeks. */
export function RoomNights({ today, rooms, stays, onOpen, onBook }: RoomNightsProps) {
  const locale = useLocale();
  const [start, setStart] = React.useState(addDays(today, -BEFORE));
  const nights = nightsFrom(start, NIGHTS), end = addDays(start, NIGHTS);
  const range = (from: string) => formatDate(from, locale, { to: addDays(from, NIGHTS - 1) }).replace(/\u2009/g, ' ');
  const go = (to: string) => { setStart(to); announce(range(to)); };
  const title = React.useId();

  return (
    <section aria-labelledby={title} className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading level={2} size="lg" id={title}>{range(start)}</Heading>
        <div className="flex items-center gap-2">
          <IconButton variant="outline" icon="chevron_left" label="Previous week" onClick={() => go(addDays(start, -7))} />
          <Button variant="outline" onClick={() => go(addDays(today, -BEFORE))}>Today</Button>
          <IconButton variant="outline" icon="chevron_right" label="Next week" onClick={() => go(addDays(start, 7))} />
        </div>
      </div>
      <Table size="sm" layout="fixed" pinStart caption="Rooms by night" hideCaption style={{ minWidth: '58rem' }}>
        <TableHead><TableRow>
          <TableHeaderCell width="7rem">Room</TableHeaderCell>
          {nights.map((n) => (
            <TableHeaderCell key={n} align="center" aria-current={n === today ? 'date' : undefined} className={n === today ? 'text-fg-accent' : undefined}>
              <span className="block text-xs">{formatDate(n, locale, { options: { weekday: 'short' } })}</span>
              <span className={n === today ? 'font-semibold' : undefined}>{formatDate(n, locale, { options: { day: 'numeric' } })}</span>
            </TableHeaderCell>
          ))}
        </TableRow></TableHead>
        <TableBody>{rooms.map((r) => (
          <TableRow key={r.number}>
            <TableHeaderCell scope="row"><span className="block font-semibold">{r.number}</span><span className="block text-xs text-fg-secondary">{r.type}</span></TableHeaderCell>
            {runsOf(r, stays, start, end, today).map((run) => (
              <TableCell key={run.from} colSpan={nightsBetween(run.from, run.to)} className="px-0.5">
                <RunCell run={run} room={r} today={today} locale={locale} onOpen={onOpen} onBook={onBook} />
              </TableCell>
            ))}
          </TableRow>
        ))}</TableBody>
        <TableFoot><TableRow>
          <TableHeaderCell scope="row">Free rooms</TableHeaderCell>
          {nights.map((n) => <TableCell key={n} align="center" className="tabular-nums">{n < today ? '–' : rooms.filter((r) => isFree(r, stays, n, addDays(n, 1))).length}</TableCell>)}
        </TableRow></TableFoot>
      </Table>
      <ul role="list" aria-label="What the colors mean" className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-sm text-fg-secondary">
        <Key look="bg-accent">Arriving or leaving today</Key>
        <Key look="border border-accent bg-bg-raised">Staying</Key>
        <Key look="border border-border-strong bg-bg-raised">Booked or departed</Key>
      </ul>
    </section>
  );
}

function Key({ look, children }: { look: string; children: React.ReactNode }) {
  return <li className="flex items-center gap-2"><span aria-hidden="true" className={`size-3 shrink-0 rounded-sm ${look}`} />{children}</li>;
}

function RunCell({ run, room, today, locale, onOpen, onBook }: { run: Run; room: CalendarRoom; today: string; locale: string } & Pick<RoomNightsProps, 'onOpen' | 'onBook'>) {
  if (run.kind === 'past') return <span className="sr-only">Vacant</span>;
  if (run.kind === 'closed') return <p className="m-0 truncate rounded-sm bg-warning-subtle px-2 py-1 text-xs text-fg-warning">{`Out of service: ${run.reason}`}</p>;
  if (run.kind === 'free') {
    const nights = nightsBetween(run.from, run.to);
    return (
      <Button variant="ghost" className="w-full justify-start px-5" aria-haspopup="dialog" aria-label={`Book room ${room.number}, free ${nights === 1 ? 'on ' + stayDays({ arrive: run.from, leave: run.from }, locale) : stayDays({ arrive: run.from, leave: addDays(run.to, -1) }, locale)}`}
        onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
          // A pointer books from the night it pressed; the keyboard from the first free one.
          const box = e.currentTarget.getBoundingClientRect(), rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
          const along = e.detail ? (rtl ? box.right - e.clientX : e.clientX - box.left) / box.width : 0;
          onBook(room, addDays(run.from, Math.min(nights - 1, Math.max(0, Math.floor(along * nights)))));
        }}><span aria-hidden="true" className="text-fg-tertiary">+</span></Button>
    );
  }
  const need = needOf(run.stay, today), wide = nightsBetween(run.from, run.to) > 1;
  return (
    <Button className="w-full justify-start px-2" aria-haspopup="dialog" variant={need.now ? 'primary' : run.stay.state === 'in' ? 'secondary' : 'outline'}
      startIcon={need.now && wide ? (run.stay.state === 'in' ? 'logout' : 'login') : undefined}
      aria-label={`${run.stay.guest}, ${need.words}, room ${room.number}, ${stayDays(run.stay, locale)}`} onClick={() => onOpen(run.stay)}>{wide ? run.stay.guest : run.stay.guest.split(' ')[0]}</Button>
  );
}
