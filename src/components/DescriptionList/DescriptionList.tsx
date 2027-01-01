'use client';
import * as React from 'react';
import { cn, oneOf } from '../../internal/cn';
import { named } from '../../internal/component';

/** How a term sits beside its details. */
export type DescriptionListLayout = 'stacked' | 'inline' | 'split';

export interface DescriptionListProps extends React.HTMLAttributes<HTMLDListElement> {
  /** `inline` (default): the term in a column beside its details, stacked when the list is narrower than 480px.
   *  `stacked`: the term above its details. `split`: the term at the start and the details at the end of one row,
   *  wrapping under it when both don't fit (totals, settings, shortcuts). */
  layout?: DescriptionListLayout | undefined;
  /** A hairline between items. */
  dividers?: boolean | undefined;
  /** DescriptionItem children. */
  children?: React.ReactNode | undefined;
}

function DescriptionListRender({ ref, ...props }: DescriptionListProps & React.RefAttributes<HTMLDListElement>) {
  const { className, layout: layoutProp, dividers, ...rest } = props;
  const layout = oneOf(['stacked', 'inline', 'split'] as const, layoutProp, 'inline');
  return (
    <dl {...rest} ref={ref} data-component="description-list"
      className={cn('srp-description-list', `srp-description-list--${layout}`, dividers && 'srp-description-list--dividers', className)} />
  );
}

/** A list of terms and their details: a record's fields, an order's totals, a set of shortcuts. A `<dl>` whose items
 *  are DescriptionItem.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const DescriptionList = /* @__PURE__ */ named('DescriptionList', DescriptionListRender);

export interface DescriptionItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The term: what the details describe ("Owner", "Subtotal"). */
  term: React.ReactNode;
  /** The details. Several values can go in one item; long ones wrap anywhere rather than widen the list. */
  children?: React.ReactNode | undefined;
  /** A stronger row, such as an order's total. */
  emphasis?: boolean | undefined;
}

function DescriptionItemRender({ ref, ...props }: DescriptionItemProps & React.RefAttributes<HTMLDivElement>) {
  const { className, term, children, emphasis, ...rest } = props;
  return (
    <div {...rest} ref={ref} className={cn('srp-description-list__item', emphasis && 'srp-description-list__item--emphasis', className)}>
      <dt className="srp-description-list__term">{term}</dt>
      <dd className="srp-description-list__details">{children}</dd>
    </div>
  );
}

/** One term and its details in a DescriptionList: a `<div>` holding a `<dt>` and a `<dd>`. */
export const DescriptionItem = /* @__PURE__ */ named('DescriptionItem', DescriptionItemRender);
