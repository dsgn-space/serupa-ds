import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { addDays, type HotelStay } from './hotelData';

/* Amounts, days and times as the hotel's screens write them, in the reader's language. */

/** "Rp650,000". Change the currency here for your hotel. */
export const money = (n: number, locale: string): string => formatNumber(n, locale, { style: 'currency', currency: 'IDR', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 });
/** "Mar 13". */
export const shortDay = (iso: string, locale: string): string => formatDate(iso, locale, { options: { month: 'short', day: 'numeric' } });
/** "Mar 13 – 16": the day they arrive and the day they leave. */
export const stayDays = (s: Pick<HotelStay, 'arrive' | 'leave'>, locale: string): string => formatDate(s.arrive, locale, { to: s.leave, options: { month: 'short', day: 'numeric' } });
/** "2:00 PM" for "14:00". */
export const timeWords = (time: string, locale: string): string => formatDate(`2026-01-01T${time}:00`, locale, { options: { hour: 'numeric', minute: '2-digit' } });
/** The nights shown from a day on. */
export const nightsFrom = (start: string, n: number): string[] => Array.from({ length: n }, (_, i) => addDays(start, i));
