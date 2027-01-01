/* A hotel's rooms as housekeeping sees them on one day, and a demo of fifteen. */

export type CleanState = 'dirty' | 'cleaning' | 'ready';
export interface CleanRoom {
  /** The number on the door: "204". */
  number: string;
  type: string;
  floor: string;
  state: CleanState;
  /** Someone is in it: who, and whether they leave today or stay on. */
  inside?: { guest: string; leavesToday: boolean } | undefined;
  /** Who has it next today, and when they said they'd arrive, "14:00". */
  next?: { guest: string; eta?: string | undefined } | undefined;
  /** What to do there: "Put a cot in". */
  note?: string | undefined;
  /** What's broken, as it was reported. */
  problem?: string | undefined;
}

const room = (number: string, state: CleanState, more: Partial<CleanRoom> = {}): CleanRoom => ({ number, state, floor: number.startsWith('1') ? 'Ground floor' : number.startsWith('2') ? 'First floor' : 'Top floor', type: number.startsWith('1') ? 'Garden room' : number.startsWith('2') ? 'Sea room' : 'Sunrise suite', ...more });
export const demoRooms: CleanRoom[] = [
  room('101', 'dirty', { inside: { guest: 'Ana Putri', leavesToday: true }, next: { guest: 'Tom Becker', eta: '14:00' } }),
  room('102', 'ready', { inside: { guest: 'Budi Santoso', leavesToday: false } }),
  room('103', 'ready', { next: { guest: 'Chen Wei', eta: '13:00' } }),
  room('104', 'ready'),
  room('105', 'dirty'),
  room('106', 'dirty', { problem: 'The shower drips' }),
  room('201', 'cleaning', { next: { guest: 'Priya Nair', eta: '15:30' }, note: 'Flowers from the desk go on the bed' }),
  room('202', 'ready', { inside: { guest: 'Marco Rossi', leavesToday: false } }),
  room('203', 'dirty', { inside: { guest: 'Yuki Tanaka', leavesToday: true } }),
  room('204', 'ready'),
  room('205', 'dirty', { next: { guest: 'Dewi Lestari', eta: '19:30' } }),
  room('206', 'dirty', { next: { guest: 'Hana Suzuki', eta: '16:00' }, note: 'Put a cot by the window' }),
  room('301', 'ready', { inside: { guest: 'Rafael Costa', leavesToday: false } }),
  room('302', 'ready'),
  room('303', 'dirty'),
];
