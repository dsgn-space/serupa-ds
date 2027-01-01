/* What a year of membership comes to, as it is and after a change. A day is "yyyy-mm-dd". */

export interface GymPlan { id: string; name: string; price: number; what: string }
export type MembershipChangeTo = { kind: 'pause'; months: number } | { kind: 'plan'; plan: GymPlan } | { kind: 'cancel' };
export interface MemberMonth { day: string; pays: number; state: 'on' | 'paused' | 'ended' }

/** The same day some months later, or the month's last day when it's shorter. */
export function addMonths(iso: string, n: number): string {
  const [y = 0, m = 1, d = 1] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
}
export const dayBefore = (iso: string): string => new Date(Date.parse(iso + 'T00:00:00Z') - 86_400_000).toISOString().slice(0, 10);
/** The next twelve payments from a day on, with a change or without one. */
export const yearOf = (plan: GymPlan, next: string, change?: MembershipChangeTo): MemberMonth[] => Array.from({ length: 12 }, (_, i) => {
  const day = addMonths(next, i);
  if (change?.kind === 'cancel') return { day, pays: 0, state: 'ended' };
  if (change?.kind === 'pause' && i < change.months) return { day, pays: 0, state: 'paused' };
  return { day, pays: change?.kind === 'plan' ? change.plan.price : plan.price, state: 'on' };
});
export const totalOf = (months: readonly MemberMonth[]): number => months.reduce((n, m) => n + m.pays, 0);

export const demoPlans: readonly GymPlan[] = [
  { id: 'offpeak', name: 'Off-peak', price: 290_000, what: 'Weekdays from 9:00 AM to 4:00 PM' },
  { id: 'anytime', name: 'Anytime', price: 450_000, what: 'The gym, whenever it’s open' },
  { id: 'classes', name: 'Classes', price: 650_000, what: 'The gym and every class' },
];
