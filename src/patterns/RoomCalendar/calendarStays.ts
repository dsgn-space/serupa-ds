/* A hotel's rooms and stays, which nights are free, and a demo hotel. Days are "yyyy-mm-dd" and a stay
   counts nights: one from the 13th to the 16th sleeps on the 13th, 14th and 15th, and the room is free again that night. */

export interface CalendarRoom {
  /** The number on the door: "204". */
  number: string;
  /** "Garden room". */
  type: string;
  /** What a night costs. */
  rate: number;
  /** Closed for repairs: why, its first night and the day it opens again. */
  closed?: { reason: string; from: string; until: string } | undefined;
}
export interface CalendarStay {
  id: string;
  guest: string;
  /** How many people. */
  people: number;
  room: string;
  /** The first night. */
  arrive: string;
  /** The day they leave. */
  leave: string;
  /** What a night costs them. */
  rate: number;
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

/** Whether a room is free on every night from one day to another, leaving one stay out of the count (the one being moved). */
export function isFree(room: CalendarRoom, stays: readonly CalendarStay[], from: string, to: string, except?: string): boolean {
  if (room.closed && room.closed.from < to && from < room.closed.until) return false;
  return !stays.some((s) => s.id !== except && s.room === room.number && s.state !== 'out' && s.arrive < to && from < s.leave);
}

/** The day the demo is set on: a Friday. */
export const demoToday = '2026-03-13';
const on = (n: number) => addDays(demoToday, n);

const GARDEN = 650_000, SEA = 950_000, SUITE = 1_750_000;
const room = (number: string, type: string, rate: number): CalendarRoom => ({ number, type, rate });
export const demoRooms: CalendarRoom[] = [
  room('101', 'Garden room', GARDEN), room('102', 'Garden room', GARDEN), room('103', 'Garden room', GARDEN),
  room('104', 'Garden room', GARDEN), room('105', 'Garden room', GARDEN),
  { ...room('106', 'Garden room', GARDEN), closed: { reason: 'Shower repair', from: on(-1), until: on(3) } },
  room('201', 'Sea room', SEA), room('202', 'Sea room', SEA), room('203', 'Sea room', SEA),
  room('204', 'Sea room', SEA), room('205', 'Sea room', SEA), room('206', 'Sea room', SEA),
  room('301', 'Sunrise suite', SUITE), room('302', 'Sunrise suite', SUITE), room('303', 'Sunrise suite', SUITE),
];
const stay = (number: string, guest: string, from: number, to: number, state: CalendarStay['state'], more: Partial<CalendarStay> = {}): CalendarStay => {
  const rate = demoRooms.find((r) => r.number === number)?.rate ?? 0;
  return { id: `stay-${number}-${from}`, guest, people: 2, room: number, arrive: on(from), leave: on(to), rate, state, ...more };
};
export const demoStays: CalendarStay[] = [
  stay('101', 'Ana Putri', -2, 0, 'in'),
  stay('101', 'Tom Becker', 0, 3, 'booked'),
  stay('101', 'Ratna Sari', 5, 8, 'booked'),
  stay('102', 'Budi Santoso', -1, 2, 'in', { people: 1 }),
  stay('102', 'Mia Novak', 4, 9, 'booked'),
  stay('103', 'Chen Wei', 0, 2, 'booked', { people: 1, note: 'Asked for a quiet room, away from the lift.' }),
  stay('103', 'Eko Prasetyo', 3, 8, 'booked'),
  stay('104', 'Farah Nabila', 4, 7, 'booked'),
  stay('105', 'Sari Dewi', -3, 0, 'in'),
  stay('105', 'Liam Jones', 1, 5, 'booked'),
  stay('106', 'Ivan Petrov', 5, 9, 'booked'),
  stay('201', 'Oscar Lind', -2, -1, 'out'),
  stay('201', 'Priya Nair', 0, 4, 'booked', { note: 'Anniversary. Flowers are at the desk.' }),
  stay('202', 'Marco Rossi', -2, 1, 'in'),
  stay('202', 'Sofia Lund', 2, 5, 'booked'),
  stay('203', 'Yuki Tanaka', -1, 0, 'in'),
  stay('203', 'Ines Moreau', 1, 4, 'booked'),
  stay('204', 'Omar Haddad', 2, 6, 'booked'),
  stay('205', 'Grace Kim', -2, 0, 'out'),
  stay('205', 'Dewi Lestari', 0, 1, 'booked', { people: 1, note: 'Arrives late. Kitchen knows to keep a meal.' }),
  stay('205', 'Nadia Karim', 3, 6, 'booked'),
  stay('206', 'Hana Suzuki', 0, 7, 'booked', { people: 3, note: 'Needs a cot for a baby.' }),
  stay('301', 'Rafael Costa', -2, 3, 'in'),
  stay('302', 'Lina Hartono', 5, 9, 'booked'),
  stay('101', 'Jonas Meyer', 9, 12, 'booked'), stay('103', 'Aisha Khan', 8, 11, 'booked'), stay('104', 'Diego Ruiz', 8, 11, 'booked'), stay('105', 'Putu Arta', 7, 10, 'booked'),
  stay('201', 'Emma Clarke', 5, 9, 'booked'), stay('202', 'Kevin Tan', 7, 12, 'booked'), stay('203', 'Lucia Romano', 6, 9, 'booked'), stay('205', 'Hugo Martin', 7, 11, 'booked'), stay('206', 'Nina Berg', 8, 10, 'booked'),
  stay('301', 'Wira Kusuma', 4, 8, 'booked'), stay('303', 'Sam Patel', 6, 11, 'booked'),
  stay('303', 'Noor Rahman', -1, 0, 'in'),
  stay('303', 'Aditya Wijaya', 1, 4, 'booked'),
];
