'use client';
import * as React from 'react';
import { ariaName } from '../../internal/ariaOn';
import { cn, omit } from '../../internal/cn';
import { named } from '../../internal/component';
import { useControllable } from '../../internal/controllable';
import { useSettings } from '../../internal/provider';
import { Badge } from '../Badge/Badge';
import { Tab, TabList, TabPanel, Tabs } from '../Tabs/Tabs';
import { en as words } from '../StatTile/labels';
import type { StatTileChange } from '../StatTile/StatTile';

/** One number in StatTabs: a tab that shows its own panel. */
export interface StatTabsItem {
  /** Names the tab: what value and onValueChange hold. */
  value: string;
  /** What the number is, in a word or two: "Visitors". */
  label: string;
  /** The number, already formatted for the page: "1,204". */
  stat: React.ReactNode;
  /** How it changed since the period before, as StatTile's: said in words as well as color. */
  change?: StatTileChange | undefined;
  /** It can't be chosen. */
  disabled?: boolean | undefined;
}

export interface StatTabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'onChange'> {
  /** The numbers, in order. Two to five. */
  items: ReadonlyArray<StatTabsItem>;
  /** The chosen number's value (controlled). Use with onValueChange. */
  value?: string | undefined;
  /** The one chosen at first (uncontrolled). Default: the first that isn't disabled. */
  defaultValue?: string | undefined;
  /** Called with the new value when a number is chosen. */
  onValueChange?: ((value: string) => void) | undefined;
  /** What shows under the numbers for the chosen one, usually a Chart: a function of its value, or the same content for all. */
  children?: React.ReactNode | ((value: string) => React.ReactNode);
}

const ARROW = { up: 'arrow_upward', down: 'arrow_downward', flat: 'remove' } as const;

function Change({ change: c }: { change: StatTileChange }) {
  const L = useSettings(words).labels;
  const direction = c.direction === 'up' || c.direction === 'down' ? c.direction : 'flat';
  const tone = direction === 'flat' ? 'neutral' : (c.good ?? direction === 'up') ? 'success' : 'danger';
  return <Badge tone={tone} startIcon={ARROW[direction]}>{direction === 'up' ? L.statTileUp(c.amount) : direction === 'down' ? L.statTileDown(c.amount) : L.statTileFlat}</Badge>;
}

function StatTabsRender({ ref, ...props }: StatTabsProps & React.RefAttributes<HTMLDivElement>) {
  const rest = omit(props, { items: 1, value: 1, defaultValue: 1, onValueChange: 1, children: 1, className: 1, 'aria-label': 1, 'aria-labelledby': 1 } as const);
  const items = props.items;
  const first = items.find((x) => !x.disabled) ?? items[0];
  const [raw, setOwn, controlled] = useControllable<string>(props.value, props.defaultValue ?? first?.value ?? '', 'StatTabs', 'value');
  // A number taken away while it's chosen leaves the first one chosen, so there's always a panel.
  const value = items.some((x) => x.value === raw) ? raw : first?.value ?? '';
  const choose = (v: string) => { if (!controlled) setOwn(v); if (props.onValueChange) props.onValueChange(v); };
  const show = props.children;
  return (
    <div {...rest} ref={ref} className={cn('srp-stat-tabs', props.className)} data-component="stat-tabs"><Tabs value={value} onValueChange={choose} className="srp-stat-tabs__tabs">
      <TabList className="srp-stat-tabs__list" aria-label={ariaName(props['aria-label'])} aria-labelledby={props['aria-labelledby']}>
        {items.map((x) => (
          <Tab key={x.value} value={x.value} disabled={x.disabled} className="srp-stat-tabs__tab">
            <span className="srp-stat-tabs__label">{x.label}</span>{' '}
            <span className="srp-stat-tabs__figure"><span className="srp-stat-tabs__stat">{x.stat}</span>{x.change ? <>{' '}<Change change={x.change} /></> : null}</span>
          </Tab>
        ))}
      </TabList>
      <TabPanel value={value} className="srp-stat-tabs__panel">{typeof show === 'function' ? show(value) : show}</TabPanel>
    </Tabs></div>
  );
}

/* StatTabs: two to five key numbers in a row that are also the tabs of what's under them, so a dashboard shows the
   numbers and one chart instead of a chart for each. It is Tabs (roles, keys and focus are its own) with a number in
   each tab: the label, the number, and how it changed in words, as StatTile says it. */
/** Key numbers in a row that are also the tabs of the chart under them.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const StatTabs = /* @__PURE__ */ named('StatTabs', StatTabsRender);
