/* The hotel's rooms and stays, what the screens work out from them, and a demo hotel. Days are "yyyy-mm-dd" and a stay
   counts nights: one from the 13th to the 16th sleeps on the 13th, 14th and 15th, and the room is free again that night. */

export type RoomStatus = 'dirty' | 'cleaning' | 'ready';
export interface HotelRoom {
  /** The number on the door: "204". */
  number: string;
  /** "Standard", "Deluxe": a guest can be moved to another room of the same type. */
  type: string;
  /** What a night costs. */
  rate: number;
  /** How clean it is. Whether someone is staying in it comes from the stays. */
  status: RoomStatus;
  /** Closed for repairs: why, its first night and the day it opens again. */
  closed?: { reason: string; from: string; until: string } | undefined;
}
export interface HotelStay {
  id: string;
  guest: string;
  /** How many people. */
  people: number;
  room: string;
  /** The first night. */
  arrive: string;
  /** The day they leave. */
  leave: string;
  /** When they said they'd arrive, "14:00". */
  eta?: string | undefined;
  rate: number;
  /** What was added to the bill: breakfast, laundry. */
  extras: readonly { label: string; amount: number }[];
  paid: number;
  /** 'booked' before they check in, 'in' while they stay, 'out' once they've left. */
  state: 'booked' | 'in' | 'out';
  /** What the front desk should know: "Late arrival, needs a cot". */
  note?: string | undefined;
}

const DAY = 86_400_000;
const utc = (iso: string) => Date.parse(iso + 'T00:00:00Z');
/** The day `n` days after a day. */
export const addDays = (iso: string, n: number): string => new Date(utc(iso) + n * DAY).toISOString().slice(0, 10);
/** How many nights from one day to another. */
export const nightsBetween = (from: string, to: string): number => Math.round((utc(to) - utc(from)) / DAY);
/** "3 nights". */
export const count = (n: number, one: string, many = one + 's'): string => `${n} ${n === 1 ? one : many}`;

/** What the guest still owes: the nights and extras, less what they've paid. */
export const dueOn = (s: HotelStay): number => nightsBetween(s.arrive, s.leave) * s.rate + s.extras.reduce((sum, x) => sum + x.amount, 0) - s.paid;

/** Whether a room is free on every night from one day to another, leaving one stay out of the count (the one being moved). */
export function isFree(room: HotelRoom, stays: readonly HotelStay[], from: string, to: string, except?: string): boolean {
  if (room.closed && room.closed.from < to && from < room.closed.until) return false;
  return !stays.some((s) => s.id !== except && s.room === room.number && s.state !== 'out' && s.arrive < to && from < s.leave);
}

/** Who is in a room now, if anyone. */
export const guestIn = (number: string, stays: readonly HotelStay[]): HotelStay | undefined => stays.find((s) => s.room === number && s.state === 'in');

/** Whether a guest can have the room now: clean, open and empty. */
export const canMoveIn = (room: HotelRoom, stays: readonly HotelStay[]): boolean => room.status === 'ready' && !guestIn(room.number, stays);

/** Another room of the same type a waiting guest could have now, for their whole stay. */
export function otherRoom(stay: HotelStay, rooms: readonly HotelRoom[], stays: readonly HotelStay[]): HotelRoom | undefined {
  const type = rooms.find((r) => r.number === stay.room)?.type;
  return rooms.find((r) => r.number !== stay.room && r.type === type && canMoveIn(r, stays) && isFree(r, stays, stay.arrive, stay.leave, stay.id));
}

/** The day the demo is set on: a Friday. */
export const DEMO_TODAY = '2026-03-13';
const on = (n: number) => addDays(DEMO_TODAY, n);

const STANDARD = 650_000, DELUXE = 950_000, SUITE = 1_750_000;
const room = (number: string, type: string, rate: number, status: RoomStatus): HotelRoom => ({ number, type, rate, status });
export const demoRooms: HotelRoom[] = [
  room('101', 'Standard', STANDARD, 'dirty'), room('102', 'Standard', STANDARD, 'ready'), room('103', 'Standard', STANDARD, 'ready'),
  room('104', 'Standard', STANDARD, 'ready'), room('105', 'Standard', STANDARD, 'dirty'),
  { ...room('106', 'Standard', STANDARD, 'dirty'), closed: { reason: 'Shower repair', from: on(-1), until: on(3) } },
  room('201', 'Deluxe', DELUXE, 'dirty'), room('202', 'Deluxe', DELUXE, 'ready'), room('203', 'Deluxe', DELUXE, 'dirty'),
  room('204', 'Deluxe', DELUXE, 'ready'), room('205', 'Deluxe', DELUXE, 'cleaning'), room('206', 'Deluxe', DELUXE, 'ready'),
  room('301', 'Suite', SUITE, 'ready'), room('302', 'Suite', SUITE, 'ready'), room('303', 'Suite', SUITE, 'dirty'),
];
const breakfast = (n: number) => ({ label: `Breakfast, ${n}`, amount: n * 85_000 });
let made = 0;
const stay = (number: string, guest: string, from: number, to: number, state: HotelStay['state'], more: Partial<HotelStay> = {}): HotelStay => {
  const rate = demoRooms.find((r) => r.number === number)?.rate ?? 0;
  const s: HotelStay = { id: `stay-${++made}`, guest, people: 2, room: number, arrive: on(from), leave: on(to), rate, extras: [], paid: 0, state, ...more };
  return { ...s, paid: more.paid ?? (state === 'out' ? dueOn(s) : 0) };
};
export const demoStays: HotelStay[] = [
  stay('101', 'Ana Putri', -2, 0, 'in', { extras: [breakfast(4), { label: 'Laundry', amount: 120_000 }], paid: 2 * STANDARD }),
  stay('101', 'Tom Becker', 0, 3, 'booked', { eta: '14:00', paid: STANDARD }),
  stay('101', 'Ratna Sari', 5, 8, 'booked'),
  stay('102', 'Budi Santoso', -1, 2, 'in', { people: 1, paid: 3 * STANDARD }),
  stay('102', 'Mia Novak', 4, 9, 'booked'),
  stay('103', 'Chen Wei', 0, 2, 'booked', { people: 1, eta: '13:00', paid: 2 * STANDARD, note: 'Asked for a quiet room, away from the lift.' }),
  stay('103', 'Eko Prasetyo', 3, 8, 'booked'),
  stay('104', 'Farah Nabila', 4, 7, 'booked'),
  stay('105', 'Sari Dewi', -3, 0, 'in', { paid: 3 * STANDARD }),
  stay('105', 'Liam Jones', 1, 5, 'booked'),
  stay('106', 'Ivan Petrov', 5, 9, 'booked'),
  stay('201', 'Oscar Lind', -2, -1, 'out'),
  stay('201', 'Priya Nair', 0, 4, 'booked', { eta: '15:30', note: 'Anniversary. Flowers are at the desk.' }),
  stay('202', 'Marco Rossi', -2, 1, 'in', { paid: 3 * DELUXE }),
  stay('202', 'Sofia Lund', 2, 5, 'booked'),
  stay('203', 'Yuki Tanaka', -1, 0, 'in', { extras: [breakfast(2)], paid: DELUXE + 170_000 }),
  stay('203', 'Ines Moreau', 1, 4, 'booked'),
  stay('204', 'Omar Haddad', 2, 6, 'booked'),
  stay('205', 'Grace Kim', -2, 0, 'out'),
  stay('205', 'Dewi Lestari', 0, 1, 'booked', { people: 1, eta: '19:30', note: 'Arrives late. Kitchen knows to keep a meal.' }),
  stay('205', 'Nadia Karim', 3, 6, 'booked'),
  stay('206', 'Hana Suzuki', 0, 7, 'booked', { people: 3, eta: '16:00', paid: 2 * DELUXE, note: 'Needs a cot for a baby.' }),
  stay('301', 'Rafael Costa', -2, 3, 'in', { extras: [breakfast(4)], paid: 5 * SUITE }),
  stay('302', 'Lina Hartono', 5, 9, 'booked'),
  stay('303', 'Noor Rahman', -1, 0, 'in', { extras: [{ label: 'Airport car', amount: 300_000 }], paid: SUITE }),
  stay('303', 'Aditya Wijaya', 1, 4, 'booked'),
];
