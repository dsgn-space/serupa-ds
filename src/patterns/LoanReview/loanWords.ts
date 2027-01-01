import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { MOST_OF_INCOME, shareOf, affordable, type LoanApplication } from './loanSums';

/* Amounts, hours and the reasons customers get, in the reader's language. */

/** "Rp 1,240,000". Change the currency here for your product. */
export const money = (n: number, locale: string): string => formatNumber(n, locale, { style: 'currency', currency: 'IDR', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 });
export const percent = (n: number, locale: string): string => formatNumber(n, locale, { style: 'percent', maximumFractionDigits: 0 });
/** "3:00 PM today", or "Mar 26, 10:00 AM". */
export const answerTime = (at: string, today: string, locale: string): string =>
  at.slice(0, 10) === today ? `${formatDate(at, locale, { options: { hour: 'numeric', minute: '2-digit' } })} today` : formatDate(at, locale, { options: { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' } });

/** The reasons this application has for a no, as the customer reads them. Only true ones, so a letter can't give another. */
export function reasonsFor(a: LoanApplication, locale: string): { id: string; letter: string }[] {
  const over = affordable(a) < a.amount;
  return [
    ...a.checks.filter((c) => c.ok === false).map((c) => ({ id: c.label, letter: c.letter ?? `${c.label}: ${c.found}.` })),
    ...(over ? [{ id: 'income', letter: `With this loan, ${percent(shareOf(a, a.amount), locale)} of your income would go to paying back loans. We stop at ${percent(MOST_OF_INCOME, locale)}, so you have enough to live on.` }] : []),
  ];
}
