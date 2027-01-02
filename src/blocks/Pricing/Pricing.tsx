'use client';
import * as React from 'react';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { Link } from '../../components/Link/Link';
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';

/* Pricing (BL6): plans side by side, for an app to copy. What it carries (WCAG 2.2):
   - 1.3.1 in Safari: role="list" on the lists without bullets, since WebKit stops calling them lists (FU1, GR151).
   - 1.3.1: the plans are a list, each plan's name is a heading, and what a plan includes is a real list named after it.
   - 1.4.1 / 1.3.3: the current plan and the recommended one say so in words, not only with a color or a border.
   - 2.4.6 / 2.5.3: each plan has one action, named after the plan ("Choose Pro"), so a list of buttons still makes
     sense out of context.
   - Monthly or yearly is a radio group (SegmentedControl, one choice); the yearly option says the saving in words.
   - 1.4.10: a long word, such as a German compound, wraps inside its card rather than running out of it (GR137).
   - Ethical design: under the plans, a line says paid plans renew until canceled and links to where to cancel, before
     anyone chooses ("Say when a plan renews and what it will cost before someone chooses it, and how to cancel").
   - Prices are written the way the reader's locale writes money. Each word is a label, English by default. */

export type PricingPeriod = 'monthly' | 'yearly';

export interface PricingPlan {
  id: string;
  /** "Pro". */
  name: string;
  /** Who it's for, in a sentence. */
  description?: string | undefined;
  /** The price of one month, billed monthly. */
  monthly: number;
  /** The price of one year, billed yearly. */
  yearly: number;
  /** What it includes, one line each. */
  features: readonly string[];
  /** The person is on this plan now: it says so instead of offering a button. */
  current?: boolean | undefined;
  /** The plan most people should pick: marked in words. */
  recommended?: boolean | undefined;
}

export interface PricingLabels {
  /** The radio group's name. */
  period: string;
  monthly: string;
  /** The yearly option. savingPercent is the biggest saving yearly billing gives across the plans, rounded down (0
      for none); upTo is true when the plans save different amounts, so the words must say "up to" (GR138); formatted is
      savingPercent in the locale's digits, to show. */
  yearly: (savingPercent: number, upTo: boolean, formatted: string) => string;
  perMonth: string;
  /** Under a yearly price per month: what is paid once a year. */
  billedYearly: (total: string) => string;
  current: string;
  recommended: string;
  /** The name of a plan's list of what it includes. */
  included: (plan: string) => string;
  /** A plan's button. */
  choose: (plan: string) => string;
  /** Under the plans: that paid plans renew, every month or every year, until canceled. */
  renews: (period: PricingPeriod) => string;
  /** The link to where a plan is canceled, after the renews line. */
  cancel: string;
}

const english: PricingLabels = {
  period: 'Billing period',
  monthly: 'Monthly',
  yearly: (saving, upTo, formatted) => (saving > 0 ? `Yearly, save ${upTo ? 'up to ' : ''}${formatted}%` : 'Yearly'),
  perMonth: 'per month',
  billedYearly: (total) => `${total} billed yearly`,
  current: 'Your current plan',
  recommended: 'Recommended',
  included: (plan) => `Included in ${plan}`,
  choose: (plan) => `Choose ${plan}`,
  renews: (period) => `Paid plans renew every ${period === 'yearly' ? 'year' : 'month'} at the price shown until you cancel.`,
  cancel: 'Cancel any time in Billing settings',
};

export interface PricingProps {
  /** The plans, side by side, each with its prices and what it includes. */
  plans: readonly PricingPlan[];
  /** An ISO 4217 code: "USD", "IDR", "EUR". */
  currency: string;
  /** The period shown, when the page holds it. */
  period?: PricingPeriod | undefined;
  /** The period shown first, when Pricing holds it. Default: monthly. */
  defaultPeriod?: PricingPeriod | undefined;
  /** Monthly or yearly was chosen. */
  onPeriodChange?: ((period: PricingPeriod) => void) | undefined;
  /** A plan's button was pressed. */
  onChoose: (planId: string, period: PricingPeriod) => void | Promise<unknown>;
  /** Each plan's name. Default: 3, under the page's h2. */
  headingLevel?: 2 | 3 | 4 | undefined;
  /** The block's own words, for another language. Leave out the ones you don't change. */
  labels?: Partial<PricingLabels> | undefined;
  /** Where a plan is canceled, linked under the plans. Default: "#settings-billing". */
  cancelHref?: string | undefined;
}

/** What yearly billing saves over twelve monthly payments, per paid plan, as whole percentages rounded down. */
function savings(plans: readonly PricingPlan[]) {
  // toFixed: 96 of 120 is 20%, not 19.99…%
  return plans.filter((p) => p.monthly > 0).map((p) => Math.max(0, Math.floor(Number(((1 - p.yearly / (p.monthly * 12)) * 100).toFixed(6)))));
}

/** Plans side by side, monthly or yearly, each with what it includes and one clear action. */
export function Pricing({ plans, currency, period, defaultPeriod = 'monthly', onPeriodChange, onChoose, headingLevel = 3, labels, cancelHref = '#settings-billing' }: PricingProps) {
  const l = { ...english, ...labels };
  const locale = useLocale();
  const [own, setOwn] = React.useState<PricingPeriod>(defaultPeriod);
  const shown = period ?? own;
  const uid = React.useId();   // the cards' ids are this block's own: a page can show the same plans twice
  // A whole amount without its cents ("$12", not "$12.00"); anything else as the currency writes it.
  const money = (value: number) => formatNumber(value, locale, { format: 'currency', currency, ...(Number.isInteger(value) && { minimumFractionDigits: 0, maximumFractionDigits: 0 }) });
  const saved = savings(plans), best = Math.max(0, ...saved);
  const change = (next: PricingPeriod) => { setOwn(next); onPeriodChange?.(next); };
  return (
    <div className="flex flex-col gap-6">
      <SegmentedControl<PricingPeriod> aria-label={l.period} value={shown} onValueChange={change} className="self-center"
        options={[{ value: 'monthly', label: l.monthly }, { value: 'yearly', label: l.yearly(best, saved.some((x) => x !== best), formatNumber(best, locale)) }]} />
      <ul role="list" className="m-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-3">
        {plans.map((plan) => {
          const perMonth = shown === 'yearly' ? plan.yearly / 12 : plan.monthly;
          return (
            <Card as="li" key={plan.id} padding="lg" variant={plan.recommended ? 'elevated' : 'outline'} aria-labelledby={`${uid}-${plan.id}-name`}
              className={plan.recommended ? 'grid grid-cols-1 row-span-5 grid-rows-subgrid min-w-0 gap-4 wrap-anywhere border-accent' : 'grid grid-cols-1 row-span-5 grid-rows-subgrid min-w-0 gap-4 wrap-anywhere'}>
              <div className="flex flex-wrap items-center gap-2">
                <Heading level={headingLevel} id={`${uid}-${plan.id}-name`}>{plan.name}</Heading>
                {plan.recommended && <Badge tone="primary">{l.recommended}</Badge>}
              </div>
              {/* Each card's five parts sit on the list's rows (subgrid), so the prices, the lists and the buttons line up across
                 the cards when one description runs longer; a plan without one keeps its row, empty. */}
              {plan.description ? <p className="text-sm text-fg-secondary">{plan.description}</p> : <div />}
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-3xl font-semibold">{money(perMonth)}</span>
                <span className="text-sm text-fg-secondary">{l.perMonth}</span>
                {shown === 'yearly' && plan.yearly > 0 && <span className="w-full text-sm text-fg-secondary">{l.billedYearly(money(plan.yearly))}</span>}
              </p>
              <ul role="list" aria-label={l.included(plan.name)} className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
                {plan.features.map((f, i) => <li key={i} className="flex min-w-0 items-center gap-2"><Icon name="check" size="sm" className="shrink-0 text-fg-success" />{f}</li>)}
              </ul>
              <div className="min-w-0 self-center">
                {plan.current
                  ? <p className="text-sm font-semibold">{l.current}</p>
                  : <Button className="w-full" variant={plan.recommended ? 'primary' : 'secondary'} onClick={() => onChoose(plan.id, shown)}>{l.choose(plan.name)}</Button>}
              </div>
            </Card>
          );
        })}
      </ul>
      {plans.some((p) => p.monthly > 0 || p.yearly > 0) && (
        <p className="text-center text-sm text-fg-secondary">{l.renews(shown)} <Link href={cancelHref}>{l.cancel}</Link>.</p>
      )}
    </div>
  );
}
