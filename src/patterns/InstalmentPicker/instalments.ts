/* What paying in parts costs, and the days it's paid. A day is "yyyy-mm-dd" and a month "yyyy-mm". */

/** What paying later costs for each month, as a share of the price. Free when it's all paid in one month. */
export const MONTHLY_COST = 0.02;

const utc = (iso: string) => Date.parse(iso + 'T00:00:00Z');
export const addDays = (iso: string, n: number): string => new Date(utc(iso) + n * 86_400_000).toISOString().slice(0, 10);
/** The same day some months later, or the month's last day when it's shorter. */
export function addMonths(iso: string, n: number): string {
  const [y = 0, m = 1, d = 1] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
}
/** A price over some months: each payment, what paying later costs, and the whole. */
export function quote(price: number, months: number): { each: number; cost: number; total: number } {
  const cost = months === 1 ? 0 : Math.round(price * MONTHLY_COST) * months, each = Math.ceil((price + cost) / months);
  return { each, cost: each * months - price, total: each * months };
}
/** The days of the payments: one is due in 30 days, several on the same day of each month. */
export const payDays = (today: string, months: number): string[] => (months === 1 ? [addDays(today, 30)] : Array.from({ length: months }, (_, i) => addMonths(today, i + 1)));

/** Each month from the first payment to the last one owed: what's owed already, and what this adds. */
export function monthsAhead(days: readonly string[], each: number, owed: Readonly<Record<string, number>>): { month: string; owed: number; added: number }[] {
  const from = days[0]!.slice(0, 7), to = [days.at(-1)!.slice(0, 7), ...Object.keys(owed)].sort().at(-1)!, out = [];
  for (let m = from; m <= to; m = addMonths(m + '-01', 1).slice(0, 7)) out.push({ month: m, owed: owed[m] ?? 0, added: days.some((d) => d.startsWith(m)) ? each : 0 });
  return out;
}
