/* The payments still to come, by month, and what paying early saves. A day is "yyyy-mm-dd". */

export interface PayPlan {
  id: string;
  /** What it was for: "Phone". */
  item: string;
  /** Where it was bought, or "Cash" for a loan. */
  from: string;
  /** Each payment, its cost included. */
  amount: number;
  /** How much of each payment is the cost. Paying early saves what hasn't come due. */
  cost: number;
  /** How many payments it has, and how many are paid. */
  of: number;
  paid: number;
  /** The next one's day: the ones after it follow, a month apart. */
  due: string;
}
export interface PayLine { plan: PayPlan; n: number; day: string; amount: number }

/** The same day some months later, or the month's last day when it's shorter. */
export function addMonths(iso: string, n: number): string {
  const [y = 0, m = 1, d = 1] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
}
/** Every payment still to come, soonest first. */
export const linesOf = (plans: readonly PayPlan[]): PayLine[] => plans
  .flatMap((plan) => Array.from({ length: plan.of - plan.paid }, (_, i) => ({ plan, n: plan.paid + i + 1, day: addMonths(plan.due, i), amount: plan.amount })))
  .sort((a, b) => a.day.localeCompare(b.day));
/** The payments by the month they fall in, "yyyy-mm". */
export function monthsOf(lines: readonly PayLine[]): { month: string; total: number; lines: PayLine[] }[] {
  const months = new Map<string, PayLine[]>();
  for (const l of lines) months.set(l.day.slice(0, 7), [...(months.get(l.day.slice(0, 7)) ?? []), l]);
  return [...months].map(([month, own]) => ({ month, total: own.reduce((n, l) => n + l.amount, 0), lines: own }));
}
/** To finish a plan today: what's left, without the cost of the months that haven't come. The next payment keeps its own. */
export function payOff(p: PayPlan): { amount: number; saves: number } {
  const left = p.of - p.paid, saves = Math.max(0, left - 1) * p.cost;
  return { amount: left * p.amount - saves, saves };
}

export const demoPlans: readonly PayPlan[] = [
  { id: 'phone', item: 'Phone', from: 'Gawai Kita', amount: 645_000, cost: 69_000, of: 6, paid: 3, due: '2026-03-29' },
  { id: 'washer', item: 'Washing machine', from: 'Rumah Terang', amount: 560_000, cost: 60_000, of: 6, paid: 1, due: '2026-04-05' },
  { id: 'cash', item: 'Motorbike repair', from: 'Cash loan', amount: 390_000, cost: 36_667, of: 3, paid: 2, due: '2026-04-12' },
];
