/* What the booking site works out from the hotel's rooms: which are free, and what a stay costs. A day is "yyyy-mm-dd",
   and a stay counts nights: from the 13th to the 16th is three. */

export interface HotelRoomType {
  id: string;
  name: string;
  /** A sentence on what's different about it. */
  description: string;
  /** The facts people choose by: the bed, the view, the size. */
  facts: readonly string[];
  /** How many it sleeps. */
  sleeps: number;
  picture: { src: string; alt: string };
  /** A night from Sunday to Thursday, taxes and fees included. */
  price: number;
  /** A Friday or Saturday night, taxes and fees included. */
  weekendPrice: number;
  /** Nights with no room of this type left. */
  full: readonly string[];
}
export interface HotelDates { start: string; end: string }

const DAY = 86_400_000;
const utc = (iso: string) => Date.parse(iso + 'T00:00:00Z');
export const shiftDay = (iso: string, n: number): string => new Date(utc(iso) + n * DAY).toISOString().slice(0, 10);
/** Each night of a stay, by the day it starts. */
export const nightsOf = ({ start, end }: HotelDates): string[] => Array.from({ length: Math.max(0, Math.round((utc(end) - utc(start)) / DAY)) }, (_, i) => shiftDay(start, i));
const isWeekend = (iso: string) => [5, 6].includes(new Date(utc(iso)).getUTCDay());

/** The nights of a stay by price, as the bill lists them: weeknights, then weekend nights. */
export function nightLines(room: HotelRoomType, dates: HotelDates): { weekend: boolean; nights: number; price: number }[] {
  const all = nightsOf(dates), weekend = all.filter(isWeekend).length;
  return [{ weekend: false, nights: all.length - weekend, price: room.price }, { weekend: true, nights: weekend, price: room.weekendPrice }].filter((l) => l.nights > 0);
}
/** What the whole stay costs. */
export const stayTotal = (room: HotelRoomType, dates: HotelDates): number => nightLines(room, dates).reduce((sum, l) => sum + l.nights * l.price, 0);
/** The nights of a stay this room can't be had. */
export const fullNights = (room: HotelRoomType, dates: HotelDates): string[] => nightsOf(dates).filter((n) => room.full.includes(n));

/** The same number of nights as near as possible to the dates asked for, up to ten days either way: free, and not in the past. */
export function nearestFree(room: HotelRoomType, dates: HotelDates, today: string): HotelDates | undefined {
  for (let n = 1; n <= 10; n++) for (const by of [n, -n]) {
    const at = { start: shiftDay(dates.start, by), end: shiftDay(dates.end, by) };
    if (at.start >= today && !fullNights(room, at).length) return at;
  }
  return undefined;
}
/** The cheapest stay as long as this one starting within two days of it, when that costs less. */
export function cheaperDates(room: HotelRoomType, dates: HotelDates, today: string): { dates: HotelDates; saves: number } | undefined {
  const now = stayTotal(room, dates);
  return [1, -1, 2, -2].map((by) => ({ start: shiftDay(dates.start, by), end: shiftDay(dates.end, by) }))
    .filter((d) => d.start >= today && !fullNights(room, d).length)
    .map((d) => ({ dates: d, saves: now - stayTotal(room, d) }))
    .filter((d) => d.saves > 0).sort((a, b) => b.saves - a.saves)[0];
}
