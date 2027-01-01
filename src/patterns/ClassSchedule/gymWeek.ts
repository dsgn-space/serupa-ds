/* A week of classes for the demo, and the questions the page asks about them. A class starts at "yyyy-mm-ddThh:mm", on
   the gym's own clock. */

export type ClassKind = 'strength' | 'cardio' | 'calm';
export interface GymClass {
  id: string;
  name: string;
  kind: ClassKind;
  coach: string;
  room: string;
  start: string;
  minutes: number;
  places: number;
  /** How many places other people have. */
  taken: number;
  /** How many other people wait for one. */
  waiting?: number | undefined;
}
/** 'in' has a place, 'line' waits for one. */
export type ClassPlace = 'in' | 'line';
export type MyClasses = Readonly<Record<string, ClassPlace>>;

const at = (iso: string) => Date.parse(iso + ':00Z');
export const addDays = (day: string, n: number): string => new Date(Date.parse(day + 'T00:00:00Z') + n * 86_400_000).toISOString().slice(0, 10);
/** The moment some hours before, or after with a minus. */
export const before = (start: string, hours: number): string => new Date(at(start) - hours * 3_600_000).toISOString().slice(0, 16);
export const freeIn = (c: GymClass): number => Math.max(0, c.places - c.taken);
/** A class they have a place in that's on at the same time. */
export const clashOf = (c: GymClass, classes: readonly GymClass[], mine: MyClasses): GymClass | undefined => classes
  .find((o) => o.id !== c.id && mine[o.id] === 'in' && at(o.start) < at(c.start) + c.minutes * 60_000 && at(c.start) < at(o.start) + o.minutes * 60_000);

type Row = [time: string, minutes: number, name: string, kind: ClassKind, coach: string, room: string, places: number];
const EVEN: Row[] = [
  ['06:30', 45, 'Sunrise spin', 'cardio', 'Bima Santoso', 'Studio 2', 20], ['09:00', 60, 'Slow yoga', 'calm', 'Laras Widodo', 'Studio 1', 24],
  ['12:15', 30, 'Lunch lift', 'strength', 'Dewi Anggraini', 'Weights floor', 12], ['17:30', 60, 'Barbell basics', 'strength', 'Dewi Anggraini', 'Weights floor', 10],
  ['18:00', 45, 'Spin intervals', 'cardio', 'Bima Santoso', 'Studio 2', 20], ['19:30', 60, 'Stretch and breathe', 'calm', 'Laras Widodo', 'Studio 1', 24],
];
const ODD: Row[] = [
  ['07:00', 60, 'Pilates', 'calm', 'Sari Nugroho', 'Studio 1', 16], ['10:00', 45, 'Boxing for beginners', 'cardio', 'Yoga Pratama', 'Studio 2', 14],
  ['17:45', 45, 'Kettlebells', 'strength', 'Yoga Pratama', 'Weights floor', 12], ['18:30', 60, 'Evening yoga', 'calm', 'Laras Widodo', 'Studio 1', 24], ['19:45', 30, 'Core', 'strength', 'Sari Nugroho', 'Studio 2', 20],
];
const TAKEN = [0.55, 1, 0.75, 0.9, 1, 0.3, 0.6, 1, 0.4, 0.85, 0.7];

/** Seven days of classes from a day on. Some are full. */
export const demoWeek = (today: string): GymClass[] => Array.from({ length: 7 }, (_, d) => d).flatMap((d) => (d % 2 ? ODD : EVEN).map(([time, minutes, name, kind, coach, room, places], i) => {
  const taken = Math.round(places * TAKEN[(d * 6 + i) % TAKEN.length]!);
  return { id: `${d}-${i}`, name, kind, coach, room, start: `${addDays(today, d)}T${time}`, minutes, places, taken, waiting: taken >= places ? (i % 3) + 1 : 0 };
}));
/** Two places this week: tonight's, and Thursday's. */
export const demoMine: MyClasses = { '0-3': 'in', '1-3': 'in' };
