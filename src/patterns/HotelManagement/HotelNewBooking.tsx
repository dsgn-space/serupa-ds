'use client';
import * as React from 'react';
import { Button } from '../../components/Button/Button';
import { DateRangePicker } from '../../components/DateRangePicker/DateRangePicker';
import { Dialog } from '../../components/Dialog/Dialog';
import { Field } from '../../components/Field/Field';
import { Input } from '../../components/Input/Input';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { Select } from '../../components/Select/Select';
import { useLocale } from '../../internal/provider';
import { addDays, count, isFree, nightsBetween, type HotelRoom, type HotelStay } from './hotelData';
import { money } from './hotelWords';

/* A new booking on one screen: dates, a room that's free for all of them, a name. The price is worked out as it's filled
   in, so the front desk can say it on the phone. */

export interface HotelNewBookingProps {
  today: string;
  /** Where it starts: a room and a night from the calendar, or neither. Null while it's closed. */
  from: { room: string; night: string } | null;
  rooms: readonly HotelRoom[];
  stays: readonly HotelStay[];
  onClose: () => void;
  onBook: (stay: Omit<HotelStay, 'id'>) => void;
}

/** The booking form, in a dialog. Give it a new key each time it opens. */
export function HotelNewBooking({ today, from, rooms, stays, onClose, onBook }: HotelNewBookingProps) {
  const locale = useLocale();
  const ids = React.useId();
  const first = from?.night ?? today;
  const [dates, setDates] = React.useState<{ start: string | null; end: string | null }>({ start: first, end: addDays(first, 1) });
  const [chosen, setChosen] = React.useState(from?.room ?? '');
  const [guest, setGuest] = React.useState('');
  const [people, setPeople] = React.useState<number | null>(2);
  const [tried, setTried] = React.useState(false);

  const nights = dates.start && dates.end ? nightsBetween(dates.start, dates.end) : 0;
  const free = dates.start && dates.end && nights > 0 ? rooms.filter((r) => isFree(r, stays, dates.start ?? '', dates.end ?? '')) : [];
  const room = free.find((r) => r.number === chosen);
  const problems = {
    dates: nights > 0 ? undefined : 'Choose the day they arrive and a later day they leave.',
    // The dates come first: with none there's no room to choose.
    room: room || nights <= 0 ? undefined : chosen ? `Room ${chosen} isn’t free on all those nights. Choose another.` : 'Choose a room.',
    guest: guest.trim() ? undefined : 'Enter the guest’s name.',
  };
  const book = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    const wrong = (['dates', 'room', 'guest'] as const).find((k) => problems[k]);
    if (wrong) { document.getElementById(`${ids}-${wrong}`)?.focus(); return; }
    if (room && dates.start && dates.end) onBook({ guest: guest.trim(), people: people ?? 1, room: room.number, arrive: dates.start, leave: dates.end, rate: room.rate, extras: [], paid: 0, state: 'booked' });
  };

  return (
    <Dialog open={from != null} onOpenChange={(o) => { if (!o) onClose(); }} title="New booking" unsaved={from != null && guest.trim() !== ''}>
      <form onSubmit={book} noValidate className="flex flex-col gap-4">
        <Field label="Dates" id={`${ids}-dates`} hint="The day they arrive and the day they leave." error={tried ? problems.dates : undefined} required>
          <DateRangePicker min={today} startLabel="Arrive" endLabel="Leave" value={dates} onValueChange={(_, { iso }) => setDates(iso)} />
        </Field>
        {/* A room that stops being free is said at once: it's the dates that changed it, not what was typed here. */}
        <Field label="Room" id={`${ids}-room`} error={tried || (chosen && !room) ? problems.room : undefined} required>
          <Select placeholder={free.length || nights <= 0 ? 'Choose a room' : 'No room is free on all those nights'} value={room ? chosen : ''} onChange={(e) => setChosen(e.target.value)}
            options={[...new Set(free.map((r) => r.type))].map((type) => ({ label: type, options: free.filter((r) => r.type === type).map((r) => ({ value: r.number, label: `${r.number}, ${money(r.rate, locale)} a night` })) }))} />
        </Field>
        <Field label="Guest’s name" id={`${ids}-guest`} error={tried ? problems.guest : undefined} required>
          <Input autoComplete="off" value={guest} onChange={(e) => setGuest(e.target.value)} />
        </Field>
        <Field label="How many guests"><NumberInput min={1} max={6} value={people} onValueChange={setPeople} /></Field>
        <p role="status" className="m-0 font-semibold">{room ? `${count(nights, 'night')}, ${money(nights * room.rate, locale)}` : ''}</p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Book</Button>
        </div>
      </form>
    </Dialog>
  );
}
