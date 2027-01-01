'use client';
import * as React from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { DescriptionItem, DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { Drawer } from '../../components/Drawer/Drawer';
import { Field } from '../../components/Field/Field';
import { Heading } from '../../components/Heading/Heading';
import { Select } from '../../components/Select/Select';
import { useLocale } from '../../internal/provider';
import { canMoveIn, count, dueOn, guestIn, isFree, nightsBetween, otherRoom, type HotelRoom, type HotelStay } from './hotelData';
import { money, stayDays, timeWords } from './hotelWords';

/* One guest's stay: the room, the bill and the next step. It opens over whichever screen it was asked from, and closes
   back onto it. */

export interface HotelStayPanelProps {
  today: string;
  stay: HotelStay | null;
  rooms: readonly HotelRoom[];
  stays: readonly HotelStay[];
  roomsFailed: boolean;
  finalFocus: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  onCheckIn: (stay: HotelStay) => void;
  /** They leave, having paid what was due. */
  onCheckOut: (stay: HotelStay) => void;
  onMove: (stay: HotelStay, room: HotelRoom) => void;
}

/** A guest's stay, in a drawer. */
export function HotelStayPanel({ today, stay, rooms, stays, roomsFailed, finalFocus, onClose, onCheckIn, onCheckOut, onMove }: HotelStayPanelProps) {
  const locale = useLocale();
  // The panel keeps its guest as it slides away, so it's never a dialog without a name.
  const [last, setLast] = React.useState(stay);
  if (stay && stay !== last) setLast(stay);
  const s = stay ?? last;
  const room = s ? rooms.find((r) => r.number === s.room) : undefined;
  if (!s || !room) return null;

  const nights = nightsBetween(s.arrive, s.leave), due = dueOn(s);
  const arriving = s.state === 'booked' && s.arrive <= today;
  const ready = roomsFailed || canMoveIn(room, stays);
  const other = arriving && !ready ? otherRoom(s, rooms, stays) : undefined;
  const inside = guestIn(room.number, stays);
  const choices = rooms.filter((r) => r.number === s.room || (isFree(r, stays, s.arrive, s.leave, s.id) && (s.state === 'booked' || canMoveIn(r, stays))));

  return (
    <Drawer open={stay != null} onOpenChange={(o) => { if (!o) onClose(); }} finalFocus={finalFocus} title={s.guest}
      description={`${stayDays(s, locale)} · ${count(nights, 'night')} · ${count(s.people, 'guest')}`}
      footer={s.state === 'in' ? <Button onClick={() => onCheckOut(s)}>{due > 0 ? `Take ${money(due, locale)} and check out` : 'Check out'}</Button>
        : arriving && ready ? <Button onClick={() => onCheckIn(s)}>Check in</Button> : undefined}>
      <div className="flex flex-col gap-6">
        <div>{s.state === 'in' ? <Badge dot tone="success">{s.leave === today ? 'Leaves today' : 'Staying'}</Badge> : s.state === 'out' ? <Badge dot>Left</Badge>
          : <Badge dot tone="info">{arriving ? `Arrives today${s.eta ? `, around ${timeWords(s.eta, locale)}` : ''}` : 'Booked'}</Badge>}</div>
        {s.note ? <Alert tone="info">{s.note}</Alert> : null}
        {arriving && !ready ? (
          <Alert tone="warning" title={`Room ${room.number} isn’t ready`}
            actions={other ? <Button size="sm" variant="secondary" onClick={() => onMove(s, other)}>{`Move to ${other.number}`}</Button> : undefined}>
            {`${inside ? `${inside.guest} hasn’t checked out.` : room.status === 'cleaning' ? 'It’s being cleaned.' : 'It hasn’t been cleaned.'} ${other ? `Room ${other.number} is the same type, clean and free for the whole stay.` : `No other ${room.type} room is ready for the whole stay. Housekeeping sees this room first.`}`}
          </Alert>
        ) : null}
        {s.state === 'out' ? <p className="m-0">{`Stayed in room ${s.room}.`}</p> : (
          <Field label="Room" hint={choices.length > 1 ? 'Only rooms free for the whole stay. The price agreed stays the same.' : 'No other room is free for the whole stay.'}>
            <Select value={s.room} options={choices.map((r) => ({ value: r.number, label: `${r.number}, ${r.type}` }))}
              onChange={(e) => { const to = rooms.find((r) => r.number === e.target.value); if (to) onMove(s, to); }} />
          </Field>
        )}
        <section aria-label="Bill" className="flex flex-col gap-3">
          <Heading level={3} size="base">Bill</Heading>
          <DescriptionList layout="split" dividers>
            <DescriptionItem term={`${count(nights, 'night')} at ${money(s.rate, locale)}`}>{money(nights * s.rate, locale)}</DescriptionItem>
            {s.extras.map((x) => <DescriptionItem key={x.label} term={x.label}>{money(x.amount, locale)}</DescriptionItem>)}
            {s.paid ? <DescriptionItem term="Paid">{money(-s.paid, locale)}</DescriptionItem> : null}
            <DescriptionItem term="To pay" emphasis>{money(due, locale)}</DescriptionItem>
          </DescriptionList>
        </section>
      </div>
    </Drawer>
  );
}
