'use client';
import * as React from 'react';
import { DescriptionItem, DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { useLocale } from '../../internal/provider';
import { MOST_OF_INCOME, monthly, shareOf, type LoanApplication } from './loanSums';
import { money, percent } from './loanWords';

/* A month's income as one bar: what already goes to paying back, what this loan would take, and what's left to live on,
   with a line where the team's limit is. It follows the amount as it changes. */

/** A size worked out here, set through the element too: a strict Content Security Policy blocks it in server HTML. */
const sized = (style: React.CSSProperties) => ({ style, ref: (el: HTMLElement | null) => { if (el) Object.assign(el.style, style); } });

/** Someone's month with a loan of this size. */
export function LoanIncome({ application: a, amount }: { application: LoanApplication; amount: number }) {
  const locale = useLocale();
  const pays = monthly(amount, a.months), share = shareOf(a, amount), over = share > MOST_OF_INCOME;
  const limit = percent(MOST_OF_INCOME, locale), said = `${percent(share, locale)} of their income would go to paying back.`;
  const width = (n: number) => sized({ width: `${Math.min(100, (n / Math.max(a.income, a.owes + pays, 1)) * 100)}%` });
  const key = (color: string, label: string) => <span className="inline-flex items-center gap-2"><span aria-hidden="true" className={`size-3 shrink-0 rounded-sm ${color}`} />{label}</span>;
  const loan = over ? 'bg-danger' : 'bg-accent';
  return (
    <div className="flex flex-col gap-4">
      <p className="m-0"><strong>{said}</strong>{` ${over ? `That’s over our limit of ${limit}.` : `Our limit is ${limit}.`}`}</p>
      <div aria-hidden="true" className="relative pt-6">
        <div className="flex h-8 w-full overflow-hidden rounded-md bg-success-subtle">
          <div className="bg-fg-tertiary" {...width(a.owes)} />
          <div className={loan} {...width(pays)} />
        </div>
        <div className="absolute inset-y-0 w-0.5 bg-fg" {...sized({ insetInlineStart: `${MOST_OF_INCOME * 100}%` })} />
        <span className="absolute top-0 ps-2 text-xs text-fg-secondary" {...sized({ insetInlineStart: `${MOST_OF_INCOME * 100}%` })}>{`Limit, ${limit}`}</span>
      </div>
      <DescriptionList layout="split" dividers>
        <DescriptionItem term={key('bg-fg-tertiary', 'Already pays back')}>{money(a.owes, locale)}</DescriptionItem>
        <DescriptionItem term={key(loan, 'This loan')}>{money(pays, locale)}</DescriptionItem>
        <DescriptionItem term={key('border border-solid border-border bg-success-subtle', 'Left to live on')} emphasis>{money(a.income - a.owes - pays, locale)}</DescriptionItem>
      </DescriptionList>
    </div>
  );
}
