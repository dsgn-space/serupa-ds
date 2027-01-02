'use client';
import * as React from 'react';
import { cn, domId, omit } from '../../internal/cn';
import { named } from '../../internal/component';
import { displayNumber } from '../../internal/numbers';
import { useLocale } from '../../internal/provider';
import { useServerStyles } from '../../internal/serverStyles';
import { asIcon } from '../Icon/asIcon';
import type { IconSource } from '../Icon/Icon';

/** One row of a BarList. */
export interface BarListItem {
  /** What was counted: a page, a country, a referrer. */
  label: string;
  /** How many. The bar's length is its share of the largest one. */
  value: number;
  /** A small picture before the label: an icon name, a flag or a logo. Left out of what screen readers hear. */
  icon?: IconSource | undefined;
  /** Makes the row a link, such as to the same page filtered by it. */
  href?: string | undefined;
  /** Tells apart two rows with the same label. Default: the label. */
  id?: string | undefined;
}

export interface BarListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The rows, in the order they show: largest first is usual, and the order isn't changed. */
  items: ReadonlyArray<BarListItem>;
  /** What the rows are, over the labels: "Pages". With valueLabel, it names the list. */
  label: string;
  /** What the numbers are, over the values: "Visitors". */
  valueLabel: string;
  /** Turns a value into words: (v) => "$1.2K". Default: the locale's number. */
  formatValue?: ((value: number) => string) | undefined;
  /** The value a full bar stands for, such as the total, so a bar shows a share of it. Default: the largest value. */
  max?: number | undefined;
}

function BarListRender({ ref, ...props }: BarListProps & React.RefAttributes<HTMLDivElement>) {
  const rest = omit(props, { items: 1, label: 1, valueLabel: 1, formatValue: 1, max: 1, className: 1 } as const);
  const locale = useLocale();
  const restyle = useServerStyles(ref);   // the bars keep their lengths under a strict CSP
  const base = domId('srp-bar-list', React.useId());
  const size = (v: number) => (v > 0 && isFinite(v) ? v : 0);
  const full = props.max != null && props.max > 0 ? props.max : Math.max(0, ...props.items.map((x) => size(x.value)));
  return (
    <div {...rest} ref={restyle} className={cn('srp-bar-list', props.className)} data-component="bar-list">
      <div className="srp-bar-list__head"><span id={base + '-label'}>{props.label}</span><span id={base + '-value'}>{props.valueLabel}</span></div>
      <ol role="list" className="srp-bar-list__rows" aria-labelledby={`${base}-label ${base}-value`}>
        {props.items.map((x) => {
          const inside = <>
            <span className="srp-bar-list__bar" aria-hidden="true" style={{ inlineSize: full ? Math.min(100, (size(x.value) / full) * 100) + '%' : 0 }} />
            {x.icon != null ? <span className="srp-bar-list__icon" aria-hidden="true">{asIcon(x.icon)}</span> : null}
            <span className="srp-bar-list__label" dir="auto">{x.label}</span>{' '}
            <span className="srp-bar-list__value">{props.formatValue ? props.formatValue(x.value) : displayNumber(x.value, locale)}</span>
          </>;
          return <li key={x.id ?? x.label} className="srp-bar-list__row">{x.href != null ? <a className="srp-bar-list__main" href={x.href}>{inside}</a> : <div className="srp-bar-list__main">{inside}</div>}</li>;
        })}
      </ol>
    </div>
  );
}

/* BarList: counts ranked in a list, each row a pale bar behind its label with the number at the end: top pages,
   countries, referrers. The bars only help the eye compare; each row's label and number say it all, so the bars are
   hidden from screen readers, which hear a list named "Pages Visitors" of "/pricing 1,204". */
/** Counts ranked in a list, each with a bar behind its label.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const BarList = /* @__PURE__ */ named('BarList', BarListRender);
