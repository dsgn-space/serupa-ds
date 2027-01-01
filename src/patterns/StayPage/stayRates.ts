import type { IconSource } from '../../components/Icon/Icon';

/* What a stay is, which nights it's free and what they cost. A day is "yyyy-mm-dd", and a stay counts nights: from the
   13th to the 16th is three. */

export interface StayPhoto {
  src: string;
  /** What it shows. */
  alt: string;
  /** Who took it, shown under it full size. */
  credit?: string | undefined;
}
export interface StayPlace {
  name: string;
  /** Under the name: what it is and where. */
  line: string;
  /** The first is large, the next four beside it, and all of them open full size. */
  photos: readonly StayPhoto[];
  /** What guests gave it, out of 5, and how many did. */
  score: number;
  count: number;
  sleeps: number;
  /** A night from Sunday to Thursday, taxes and fees included. */
  price: number;
  /** A Friday or Saturday night, taxes and fees included. */
  weekendPrice: number;
  /** Nights someone else has. */
  taken: readonly string[];
  /** The three reasons to pick it, each with an icon. */
  highlights: readonly { icon: IconSource & string; title: string; text: string }[];
  bedrooms: readonly { name: string; beds: string; photo: StayPhoto }[];
  offers: readonly { icon: IconSource & string; text: string }[];
  scores: readonly { label: string; score: number }[];
  reviews: readonly { name: string; when: string; stars: number; text: string }[];
  /** The address, and how to get there. */
  where: string;
  /** x and y place each on the map, in percent. The place itself is in the middle. */
  near: readonly { icon: IconSource & string; name: string; away: string; x: number; y: number }[];
  rules: readonly { title: string; lines: readonly string[] }[];
}
export interface StayDates { start: string; end: string }

const DAY = 86_400_000;
const utc = (iso: string) => Date.parse(iso + 'T00:00:00Z');
export const shiftDay = (iso: string, n: number): string => new Date(utc(iso) + n * DAY).toISOString().slice(0, 10);
/** Each night of a stay, by the day it starts. */
export const nightsOf = ({ start, end }: StayDates): string[] => Array.from({ length: Math.max(0, Math.round((utc(end) - utc(start)) / DAY)) }, (_, i) => shiftDay(start, i));
const isWeekend = (iso: string) => [5, 6].includes(new Date(utc(iso)).getUTCDay());

type Priced = Pick<StayPlace, 'price' | 'weekendPrice' | 'taken'>;
/** The nights by price, as the bill lists them. */
export function nightLines(place: Priced, dates: StayDates): { weekend: boolean; nights: number; price: number }[] {
  const all = nightsOf(dates), weekend = all.filter(isWeekend).length;
  return [{ weekend: false, nights: all.length - weekend, price: place.price }, { weekend: true, nights: weekend, price: place.weekendPrice }].filter((l) => l.nights > 0);
}
/** What the whole stay costs. */
export const stayTotal = (place: Priced, dates: StayDates): number => nightLines(place, dates).reduce((sum, l) => sum + l.nights * l.price, 0);
/** The nights of a stay someone else has. */
export const takenNights = (place: Priced, dates: StayDates): string[] => nightsOf(dates).filter((n) => place.taken.includes(n));

/** Whether nobody can arrive or leave on a day: someone has the night before it and the night after. */
export const noChangeover = (place: Priced, day: Date): boolean => {
  const iso = [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  return place.taken.includes(iso) && place.taken.includes(shiftDay(iso, -1));
};

/** As many nights as near as possible to the dates asked for, up to two weeks either way: free, and not in the past. */
export function nearestFree(place: Priced, dates: StayDates, today: string): StayDates | undefined {
  for (let n = 1; n <= 14; n++) for (const by of [n, -n]) {
    const at = { start: shiftDay(dates.start, by), end: shiftDay(dates.end, by) };
    if (at.start >= today && !takenNights(place, at).length) return at;
  }
  return undefined;
}
/** The cheapest stay as long as this one starting within two days of it, when that costs less. */
export function cheaperDates(place: Priced, dates: StayDates, today: string): { dates: StayDates; saves: number } | undefined {
  const now = stayTotal(place, dates);
  return [1, -1, 2, -2].map((by) => ({ start: shiftDay(dates.start, by), end: shiftDay(dates.end, by) }))
    .filter((d) => d.start >= today && !takenNights(place, d).length)
    .map((d) => ({ dates: d, saves: now - stayTotal(place, d) }))
    .filter((d) => d.saves > 0).sort((a, b) => b.saves - a.saves)[0];
}
