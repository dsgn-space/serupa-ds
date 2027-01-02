/* A loan application, and the sums a lender decides by. An hour is "yyyy-mm-ddThh:mm", on the lender's own clock. */

export interface LoanCheck {
  /** What was looked at: "ID card". */
  label: string;
  /** true: fine. false: a reason to say no. null: still missing, so nobody can decide. */
  ok: boolean | null;
  /** What was found, in a few words. */
  found: string;
  /** With ok false: the reason, as the customer reads it. */
  letter?: string | undefined;
}
export type LoanAnswer =
  | { kind: 'yes'; amount: number }
  | { kind: 'no'; reasons: readonly string[] }
  | { kind: 'ask'; missing: string };
export interface LoanApplication {
  id: string;
  person: string;
  amount: number;
  months: number;
  /** What it's for, as it follows "for": "a motorbike for deliveries". */
  purpose: string;
  /** What they earn in a month. */
  income: number;
  /** What they already pay back in a month, elsewhere and here. */
  owes: number;
  /** When they were promised an answer. */
  answerBy: string;
  checks: readonly LoanCheck[];
}
/** What a loan costs for each month, as a share of what's borrowed. */
export const MONTHLY_COST = 0.02;
/** The most of someone's income that may go to paying back, this loan included. */
export const MOST_OF_INCOME = 0.35;
export const plural = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : 's'}`;

/** What a loan takes each month, its cost included. */
export const monthly = (amount: number, months: number): number => Math.round((amount * (1 + MONTHLY_COST * months)) / months);
/** The share of their income that goes to paying back, with a loan of this size. */
export const shareOf = (a: LoanApplication, amount: number): number => (a.income > 0 ? (a.owes + (amount ? monthly(amount, a.months) : 0)) / a.income : 1);
/** The most they can borrow over the same months and stay under the limit, in steps of Rp 500,000. Never more than they asked for. */
export function affordable(a: LoanApplication): number {
  const room = a.income * MOST_OF_INCOME - a.owes;
  const most = (room * a.months) / (1 + MONTHLY_COST * a.months);
  return Math.max(0, Math.min(a.amount, Math.floor(most / 500_000) * 500_000));
}

export type LoanStep = { kind: 'approve'; amount: number } | { kind: 'offer'; amount: number } | { kind: 'ask'; missing: string } | { kind: 'no' };
/** The one thing to do next: ask for what's missing, say no to what failed, or lend what they can afford. */
export function nextStep(a: LoanApplication): LoanStep {
  const missing = a.checks.find((c) => c.ok === null);
  if (missing) return { kind: 'ask', missing: missing.label };
  if (a.checks.some((c) => c.ok === false)) return { kind: 'no' };
  const amount = affordable(a);
  return amount === a.amount ? { kind: 'approve', amount } : amount ? { kind: 'offer', amount } : { kind: 'no' };
}

const fine = (income: string): LoanCheck[] => [
  { label: 'ID card', ok: true, found: 'Matches the selfie' },
  { label: 'Payslips', ok: true, found: income },
  { label: 'Past payments', ok: true, found: 'Always on time' },
];
/** Requested more than fits. */
export const tooMuch: LoanApplication = { id: 'a2', person: 'Raka Pratama', amount: 20_000_000, months: 12, purpose: 'a new kitchen', income: 7_200_000, owes: 900_000, answerBy: '2026-03-25T16:00', checks: fine('Three months, same employer') };
/** Everything fits. */
export const affordableOne: LoanApplication = { id: 'a1', person: 'Nadia Rahma', amount: 12_000_000, months: 12, purpose: 'a motorbike for deliveries', income: 7_400_000, owes: 450_000, answerBy: '2026-03-25T15:00', checks: fine('Three months, same employer') };
/** A paper can't be read. */
export const paperMissing: LoanApplication = { id: 'a3', person: 'Maya Kusuma', amount: 5_000_000, months: 6, purpose: 'a laptop for college', income: 6_000_000, owes: 0, answerBy: '2026-03-25T17:00',
  checks: [{ label: 'ID card', ok: true, found: 'Matches the selfie' }, { label: 'February payslip', ok: null, found: 'The photo is too blurred to read' }, { label: 'Past payments', ok: true, found: 'First loan, nothing against it' }] };
/** Late with another lender. */
export const lateElsewhere: LoanApplication = { id: 'a4', person: 'Joko Susilo', amount: 3_000_000, months: 3, purpose: 'school fees', income: 4_800_000, owes: 300_000, answerBy: '2026-03-26T10:00',
  checks: [{ label: 'ID card', ok: true, found: 'Matches the selfie' }, { label: 'Payslips', ok: true, found: 'Three months, two employers' },
    { label: 'Past payments', ok: false, found: 'Two payments to another lender are over 30 days late', letter: 'Two of your payments to another lender are more than 30 days late. Once they’re paid, you can ask again.' }] };
