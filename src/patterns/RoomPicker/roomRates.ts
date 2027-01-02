/* Which rooms are free, and what a stay in each costs. A day is "yyyy-mm-dd",
   and a stay counts nights: from the 13th to the 16th is three. */

import type { IconSource } from '../../components/Icon/Icon';

export interface RoomPhoto {
  src: string;
  /** What it shows. */
  alt: string;
  /** Who took it, shown under it full size. */
  credit?: string | undefined;
}
export interface RoomType {
  id: string;
  name: string;
  /** A sentence on what's different about it. */
  description: string;
  /** The facts people choose by: the bed, the view, the size. */
  facts: readonly { icon: IconSource & string; text: string }[];
  /** How many it sleeps. */
  sleeps: number;
  /** The first is on its card; they all open full size. */
  photos: readonly RoomPhoto[];
  /** A night from Sunday to Thursday, taxes and fees included. */
  price: number;
  /** A Friday or Saturday night, taxes and fees included. */
  weekendPrice: number;
  /** Nights with no room of this type left. */
  full: readonly string[];
}
export interface RoomDates { start: string; end: string }

const DAY = 86_400_000;
const utc = (iso: string) => Date.parse(iso + 'T00:00:00Z');
export const shiftDay = (iso: string, n: number): string => new Date(utc(iso) + n * DAY).toISOString().slice(0, 10);
/** Each night of a stay, by the day it starts. */
export const nightsOf = ({ start, end }: RoomDates): string[] => Array.from({ length: Math.max(0, Math.round((utc(end) - utc(start)) / DAY)) }, (_, i) => shiftDay(start, i));
const isWeekend = (iso: string) => [5, 6].includes(new Date(utc(iso)).getUTCDay());

/** What the whole stay costs. */
export const stayTotal = (room: RoomType, dates: RoomDates): number => nightsOf(dates).reduce((sum, n) => sum + (isWeekend(n) ? room.weekendPrice : room.price), 0);
/** The nights of a stay this room can't be had. */
export const fullNights = (room: RoomType, dates: RoomDates): string[] => nightsOf(dates).filter((n) => room.full.includes(n));

/** The same number of nights as near as possible to the dates asked for, up to ten days either way: free, and not in the past. */
export function nearestFree(room: RoomType, dates: RoomDates, today: string): RoomDates | undefined {
  for (let n = 1; n <= 10; n++) for (const by of [n, -n]) {
    const at = { start: shiftDay(dates.start, by), end: shiftDay(dates.end, by) };
    if (at.start >= today && !fullNights(room, at).length) return at;
  }
  return undefined;
}
