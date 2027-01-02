'use client';
import * as React from 'react';
import { useControllable } from '../../internal/controllable';
import { cn, oneOf, omit, useIsoLayoutEffect, useMergedRef, hasContent } from '../../internal/cn';
import { config } from '../../internal/config';
import * as icons from '../../material/builtin';
import { Icon, type IconSource } from '../Icon/Icon';
import { asIcon } from '../Icon/asIcon';
import { named } from '../../internal/component';
import { SkeletonArt, useSkeletonShown } from '../../internal/skeletonArt';
import { useSettings } from '../../internal/provider';
import { warnOnce } from '../../internal/warn';
import { Checkbox, type CheckboxProps } from '../Checkbox/Checkbox';
import { en as words } from './labels';
import { isRtl } from '../../internal/position';
import { modified } from '../../internal/roving';
import { useVirtual } from '../../internal/virtual';

export interface ListProps extends React.HTMLAttributes<HTMLUListElement> {
  /** ListItems. */
  children?: React.ReactNode | undefined;
  /** 'plain' (default) or 'card': inside a bordered, rounded frame. */
  variant?: 'plain' | 'card' | undefined;
  /** Lines between items. 'inset': each line starts where the text starts, after the avatar or icon. Default: true. */
  divided?: boolean | 'inset' | undefined;
  /** 'ul' (default) or 'ol' when the order matters. */
  as?: 'ul' | 'ol' | undefined;
  /** Its rows are loading (or reloading): sets aria-busy on the list. Pair it with ListLoadingItems. Default: false. */
  loading?: boolean | undefined;
  /** 'multiple': each row gets a checkbox, and the list becomes a grid (a <div> of rows, as a <ul> can't be one) with one Tab stop: Space picks the focused row,
   *  Shift with an arrow or a click picks a run of rows, Ctrl or Cmd+A picks them all. 'single': a press or Space picks
   *  one row. Give each ListItem a value, and the list an aria-label. Default: 'none'. */
  selectionMode?: 'none' | 'single' | 'multiple' | undefined;
  /** The values of the picked rows (controlled). Use with onSelectedChange. */
  selected?: readonly string[] | undefined;
  /** The values picked at first (uncontrolled). */
  defaultSelected?: readonly string[] | undefined;
  /** Called with the picked rows' values, as they now are. */
  onSelectedChange?: ((values: string[]) => void) | undefined;
  /** The values of every row that can be picked, in order: the same list ListSelectAll takes. Give it when not
   *  every row is drawn (ListVirtualItems), so Ctrl or Cmd+A picks all of them and a Shift run reaches rows out of
   *  view. Without it, those go by the rows drawn. */
  values?: readonly string[] | undefined;
}

interface Pick { mode: 'single' | 'multiple'; has: (value: string) => boolean }
const PickContext = /* @__PURE__ */ React.createContext<Pick | null>(null);
const LinesContext = /* @__PURE__ */ React.createContext('');   // the List's own lines between rows, which a ListSection's rows draw too
const ROWS = '[data-list-value]', LIST = '[data-component="list"]';
const INSIDE = 'a[href], button, input, select, textarea, [tabindex]';
const val = (r: HTMLElement) => r.dataset.listValue as string;
const usable = (r: HTMLElement) => r.getAttribute('aria-disabled') !== 'true';

/** ListItem's own props; ListItemProps adds `as` and the linkProps that go with it. */
export interface ListItemOwnProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'title' | 'onClick'> {
  /** The item's main line. */
  title: React.ReactNode;
  /** A second, muted line. */
  description?: React.ReactNode | undefined;
  /** Before the text: an Avatar, an icon name or an image. */
  leading?: IconSource | undefined;
  /** After the text: meta (a date, a Badge) or actions (an IconButton, a Menu). Stays outside the link or button. */
  trailing?: React.ReactNode | undefined;
  /** A short value at the end, inside the link or button: what a setting is now ("English"), an amount. It's read with
   *  the title, and a press on it is a press on the row. Actions and Badges go in trailing. */
  detail?: React.ReactNode | undefined;
  /** What a press does, as a mark at the row's end: 'next' (›) goes a level deeper, 'choose' (up and down arrows) picks
   *  a value right here, 'external' (an arrow to the corner) leaves for another app or site. Default: no mark. */
  indicator?: 'next' | 'choose' | 'external' | undefined;
  /** Makes the item's main area a link. */
  href?: string | undefined;
  /** Makes the item's main area a button (when there's no href). */
  onClick?: ((event: React.MouseEvent<HTMLElement>) => void) | undefined;
  /** Shaded (with a bar at its start with more contrast), and aria-current="true" (or aria-pressed for a button). For the current page in a nav list, also pass linkProps={{ "aria-current": "page" }}, which wins. Default: false. */
  selected?: boolean | undefined;
  /** Draws a link or button item in disabled-text and stops it. In a List with selectionMode, it can't be picked either. Default: false. */
  disabled?: boolean | undefined;
  /** In a List with selectionMode: what onSelectedChange reports for this row. Unique within the list. */
  value?: string | undefined;
}

/** ListItem's props: its own, `as`, and linkProps typed by the element `as` names (an <a>'s by default), so
 *  <ListItem as={RouterLink} linkProps={{ to: '/team' }}> checks `to` against RouterLink's props. */
export type ListItemProps<C extends React.ElementType = 'a'> = ListItemOwnProps & {
  /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a'. Its props go in linkProps. */
  as?: C | undefined;
  /** Extra props for the link or button (to for a router link, target, aria-*, data-*). */
  linkProps?: (Partial<React.ComponentPropsWithoutRef<C>> & { [data: `data-${string}`]: string | number | boolean | undefined }) | undefined;
};

function ListRender({ ref, ...props }: ListProps & React.RefAttributes<HTMLUListElement>) {
  const rest = omit(props, { variant: 1, divided: 1, as: 1, loading: 1, className: 1, selectionMode: 1, selected: 1, defaultSelected: 1, onSelectedChange: 1, values: 1 });
  const variant = oneOf(['plain', 'card'] as const, props.variant, 'plain');
  const mode = props.selectionMode === 'single' || props.selectionMode === 'multiple' ? props.selectionMode : null;
  const [picked, setOwn] = useControllable<readonly string[]>(props.selected, props.defaultSelected || [], 'List', 'selected');
  const ul = React.useRef<HTMLUListElement | null>(null);
  const merged = useMergedRef(ref, (n: HTMLUListElement | null) => { ul.current = n; });
  const focused = React.useRef<string | null>(null);   // the row that holds the Tab stop
  const anchor = React.useRef<string | null>(null);    // where a Shift run starts
  // Its own rows, in a ListSection or not, but none of a list inside a row.
  const mine = (r: Element) => r.closest(LIST) === ul.current;
  const rows = () => (ul.current ? Array.from(ul.current.querySelectorAll<HTMLElement>(ROWS)).filter(mine) : []);
  // One Tab stop: the focused row (the first until the reader moves), and nothing inside a row in the Tab order;
  // the arrow keys reach a row's checkbox, link and actions.
  const rove = () => {
    const all = rows(), cur = all.find((r) => val(r) === focused.current) || all[0];
    for (const r of all) { r.tabIndex = r === cur ? 0 : -1; r.querySelectorAll<HTMLElement>(INSIDE).forEach((c) => { c.tabIndex = -1; }); }
  };
  useIsoLayoutEffect(() => { if (mode) rove(); });   // every render: rows come and go as children change

  // The selection a second quick press (or a held Shift+arrow's repeats) starts from: the one just set, before React
  // draws it, so none is dropped. A controlled selection stays the app's until it renders it.
  const live = React.useRef(picked);
  useIsoLayoutEffect(() => { live.current = picked; }, [picked]);
  const emit = (next: string[]) => { if (props.selected === undefined) { live.current = next; setOwn(next); } if (props.onSelectedChange) props.onSelectedChange(next); };
  const pick = (row: HTMLElement, run: boolean) => {
    if (!usable(row)) return;
    const v = val(row), picked = live.current;
    if (mode === 'single') { emit(picked.includes(v) ? [] : [v]); return; }
    const all = rows(), from = run && anchor.current != null ? all.findIndex((r) => val(r) === anchor.current) : -1;
    // With every row's value, a run is taken from them: it reaches rows that aren't drawn.
    const every = props.values, a = every && anchor.current != null ? every.indexOf(anchor.current) : -1, b = every ? every.indexOf(v) : -1;
    if (run && a >= 0 && b >= 0) {
      const off = new Set(all.filter((r) => !usable(r)).map(val)), span = every!.slice(Math.min(a, b), Math.max(a, b) + 1).filter((x) => !off.has(x));
      emit(picked.concat(span.filter((x) => !picked.includes(x))));
      return;
    }
    if (from >= 0) {
      const to = all.indexOf(row), span = all.slice(Math.min(from, to), Math.max(from, to) + 1).filter(usable).map(val);
      emit(picked.concat(span.filter((x) => !picked.includes(x))));
      return;
    }
    anchor.current = v;
    emit(picked.includes(v) ? picked.filter((x) => x !== v) : [...picked, v]);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const t = e.target as HTMLElement, row = t.closest<HTMLElement>('[data-list-value]');
    if (!row || e.defaultPrevented || !mine(row) || (modified(e) && e.key.indexOf('Arrow') === 0)) return;
    const all = rows(), i = all.indexOf(row), onRow = t === row;
    const inside = Array.from(row.querySelectorAll<HTMLElement>(INSIDE)).filter((c) => !(c as HTMLButtonElement).disabled);
    const rtl = isRtl(row);
    const go = (j: number) => {
      const r = all[Math.max(0, Math.min(j, all.length - 1))];
      if (!r) return;
      if (e.shiftKey && mode === 'multiple') { if (anchor.current == null) anchor.current = val(row); pick(r, true); }
      r.focus();
    };
    const across = (d: number) => { const j = onRow ? (d > 0 ? 0 : -1) : inside.indexOf(t) + d; (j >= 0 && inside[j] ? inside[j] : row).focus(); };
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home' && onRow) go(0);
    else if (e.key === 'End' && onRow) go(all.length - 1);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') across((e.key === 'ArrowRight') !== rtl ? 1 : -1);
    else if (onRow && e.key === ' ') pick(row, e.shiftKey);
    else if (onRow && e.key === 'Enter') { const main = row.querySelector<HTMLElement>('a.srp-list__main, button.srp-list__main'); if (main) main.click(); else pick(row, false); }
    // Ctrl+A (⌘A), with no Shift or Alt: every row that can be picked, so values leaves out the disabled ones drawn.
    else if (onRow && mode === 'multiple' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'a') {
      const off = new Set(all.filter((r) => !usable(r)).map(val));
      emit(props.values ? props.values.filter((x) => !off.has(x)) : all.filter(usable).map(val));
    }
    else return;
    e.preventDefault();
  };
  // A press on the row picks it, but not one on its link, button or actions: only the checkbox itself among the controls.
  const onClick = (e: React.MouseEvent<HTMLUListElement>) => {
    const t = e.target as HTMLElement, row = t.closest<HTMLElement>('[data-list-value]');
    if (!row || !mine(row)) return;
    const control = t.closest('a, button, input, select, textarea, label, [role="button"], [role="menuitem"]');
    if (control && !(control.matches('input') && control.closest('.srp-list__select'))) return;
    pick(row, e.shiftKey);
  };
  const onFocus = (e: React.FocusEvent<HTMLUListElement>) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>('[data-list-value]');
    if (row && mine(row)) { focused.current = val(row); rove(); }
  };

  const theirs = { key: rest.onKeyDown, click: rest.onClick, focus: rest.onFocus };
  const ctx: Pick | null = mode ? { mode, has: (v) => picked.includes(v) } : null;
  // role="list": Safari drops list semantics from a <ul>/<ol> styled list-style: none, so VoiceOver stops saying "list, 6 items" (FU1).
  // With selectionMode it's a grid of rows, which a <ul> and its <li>s may not be: <div>s then.
  const Tag = (mode ? 'div' : props.as === 'ol' ? 'ol' : 'ul') as 'ul';   // typed as the <ul> its props are for
  const lines = props.divided === 'inset' ? 'srp-list--inset' : props.divided !== false ? 'srp-list--divided' : '';
  const attrs = {
    ...rest,
    'data-component': 'list', role: rest.role ?? (mode ? 'grid' : 'list'), 'aria-busy': rest['aria-busy'] ?? (props.loading || undefined),
    'aria-multiselectable': mode === 'multiple' || undefined,
    onKeyDown: mode ? (e: React.KeyboardEvent<HTMLUListElement>) => { if (theirs.key) theirs.key(e); if (!e.defaultPrevented) onKeyDown(e); } : theirs.key,
    onClick: mode ? (e: React.MouseEvent<HTMLUListElement>) => { if (theirs.click) theirs.click(e); onClick(e); } : theirs.click,
    onFocus: mode ? (e: React.FocusEvent<HTMLUListElement>) => { if (theirs.focus) theirs.focus(e); onFocus(e); } : theirs.focus,
    className: cn('srp-list', variant === 'card' && 'srp-list--card', lines, mode && 'srp-list--selectable', props.className),
  };
  return <PickContext.Provider value={ctx}><LinesContext.Provider value={lines}><Tag {...attrs} ref={merged} /></LinesContext.Provider></PickContext.Provider>;
}

/* List: rows of related things (people, files, settings), each a title with an optional description, leading
   avatar or icon and trailing meta or actions. A row can be a link or a button; trailing actions stay outside
   it so controls are never nested. className and every other prop go to the <ul>. */
/** Rows of related things: title, description, leading avatar or icon, trailing meta or actions; rows can be links. */
export const List = /* @__PURE__ */ named('List', ListRender);

const MARKS = { next: icons.ChevronRight, choose: icons.UnfoldMore, external: icons.ArrowOutward };

function ListItemBaseRender({ ref, ...props }: ListItemProps<React.ElementType> & React.RefAttributes<HTMLLIElement>) {
  const rest = omit(props, { title: 1, description: 1, leading: 1, trailing: 1, detail: 1, indicator: 1, href: 1, onClick: 1, as: 1, linkProps: 1, selected: 1, disabled: 1, className: 1, value: 1 });
  const pick = React.useContext(PickContext);
  const titleId = React.useId();
  if (process.env.NODE_ENV !== 'production' && pick && props.value == null) warnOnce('list-value', 'ListItem: in a List with selectionMode, give each ListItem a value, which onSelectedChange reports.');
  const value = props.value != null ? props.value : titleId;
  const on = pick ? pick.has(value) : false;
  const lead = asIcon(props.leading as React.ReactNode);
  const mark = props.indicator && Object.hasOwn(MARKS, props.indicator) ? MARKS[props.indicator] : null;
  const body = <>
    {lead != null && lead !== false ? <span className={cn('srp-list__leading', typeof props.leading === 'string' && 'srp-list__leading--icon')}>{lead}</span> : null}
    <span className="srp-list__text">
      <span className="srp-list__title" id={pick ? titleId : undefined}>{props.title}</span>
      {hasContent(props.description) ? <span className="srp-list__description">{props.description}</span> : null}
    </span>
    {hasContent(props.detail) ? <>{' '}<span className="srp-list__detail">{props.detail}</span></> : null}
    {mark ? <Icon icon={mark} className="srp-list__indicator" /> : null}
  </>;
  const lp: Record<string, unknown> = Object.assign({}, props.linkProps);
  let main: React.ReactNode;
  if (props.href != null || props.as) {
    const attrs: Record<string, unknown> = Object.assign(lp, { className: cn('srp-list__main', lp.className), 'aria-current': lp['aria-current'] !== undefined ? lp['aria-current'] : props.selected ? 'true' : undefined });
    // Disabled, it's a plain <a> without an address: a router link would still draw its href from to (or a similar
    // prop), which a middle or Ctrl click opens. Only the names, data and look of linkProps stay (L8E67).
    const keep = (k: string) => /^(aria-|data-)/.test(k) || k === 'id' || k === 'title' || k === 'style' || k === 'className' || k === 'lang' || k === 'dir';
    if (props.disabled) {
      for (const k of Object.keys(attrs)) if (!keep(k)) delete attrs[k];
      Object.assign(attrs, { 'aria-disabled': true, tabIndex: -1, onClick: (e: React.MouseEvent) => e.preventDefault() });
    }
    else { attrs.href = props.href; if (props.onClick) attrs.onClick = props.onClick; }
    main = React.createElement(props.disabled ? 'a' : props.as || config.link, attrs, body);
  } else if (props.onClick) {
    main = <button type="button" {...lp} className={cn('srp-list__main', lp.className)} onClick={props.onClick} disabled={props.disabled} aria-pressed={props.selected === undefined ? undefined : !!props.selected}>{body}</button>;
  } else {
    main = <div className="srp-list__main srp-list__main--static" role={pick ? 'gridcell' : undefined}>{body}</div>;
  }
  const interactive = props.href != null || !!props.as || !!props.onClick;
  // In a List with selectionMode: a grid row named by its title, with a cell for the checkbox, the main area and the actions.
  const Li = (pick ? 'div' : 'li') as 'li';   // a row in a grid, which an <li> may not be
  const row = pick ? { role: 'row', 'data-list-value': value, 'aria-selected': on, 'aria-disabled': props.disabled || undefined, 'aria-labelledby': titleId } : null;
  return (
    <Li {...rest} {...row} ref={ref} className={cn('srp-list__item', interactive && 'srp-list__item--interactive', pick && !interactive && 'srp-list__item--pickable', (props.selected || on) && 'srp-list__item--selected', props.disabled && 'srp-list__item--disabled', props.className)} data-selected={(props.selected || on) ? '' : undefined} data-disabled={props.disabled ? '' : undefined}>
      {pick && pick.mode === 'multiple' ? (
        <span role="gridcell" className="srp-list__select">
          <Checkbox tabIndex={-1} aria-labelledby={titleId} checked={on} disabled={props.disabled} onChange={noop} />
        </span>
      ) : null}
      {pick && interactive ? <span role="gridcell" className="srp-list__cell">{main}</span> : main}
      {props.trailing != null ? <span className="srp-list__trailing" role={pick ? 'gridcell' : undefined}>{props.trailing}</span> : null}
    </Li>
  );
}

// ListItem before its generic signature (below).
const ListItemBase = /* @__PURE__ */ named('ListItem', ListItemBaseRender);

/** One row in a List. `as` renders your router's link, and linkProps are typed with its props. */
export const ListItem = ListItemBase as {
  <C extends React.ElementType = 'a'>(props: ListItemProps<C> & React.RefAttributes<HTMLLIElement>): React.ReactElement | null;
  displayName?: string | undefined;
};

export interface ListSectionProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'title' | 'value'> {
  /** What its rows share: a month, a team, a kind of setting. It names them. */
  title: React.ReactNode;
  /** At the header's end: the rows' total or count ("$103.45"). */
  detail?: React.ReactNode | undefined;
  /** Makes the title a heading, so people can jump to it by heading. Default: plain text. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** ListItems. */
  children?: React.ReactNode | undefined;
}

function ListSectionRender({ ref, ...props }: ListSectionProps & React.RefAttributes<HTMLLIElement>) {
  const rest = omit(props, { title: 1, detail: 1, headingLevel: 1, className: 1, children: 1 });
  const pick = React.useContext(PickContext), lines = React.useContext(LinesContext);
  const titleId = React.useId();
  const Title = (props.headingLevel && [2, 3, 4, 5, 6].includes(props.headingLevel) ? 'h' + props.headingLevel : 'span') as 'span';
  const Li = (pick ? 'div' : 'li') as 'li', Rows = (pick ? 'div' : 'ul') as 'ul';   // in a selectable List's grid: a rowgroup
  return (
    <Li {...rest} ref={ref} className={cn('srp-list__section', props.className)}>
      <div className="srp-list__header">
        <Title className="srp-list__heading" id={titleId}>{props.title}</Title>
        {hasContent(props.detail) ? <>{' '}<span className="srp-list__total">{props.detail}</span></> : null}
      </div>
      <Rows role={pick ? 'rowgroup' : 'list'} aria-labelledby={titleId} className={cn('srp-list__rows', lines, pick && 'srp-list--selectable')}>{props.children}</Rows>
    </Li>
  );
}

/* ListSection: rows of a List under a header of their own: what they share, and their total at its end. The rows are a
   list named by the header, inside the List's own row (a rowgroup in a selectable List, whose arrow keys, runs and
   Ctrl+A go on through every section). With variant="card" each section gets the frame, and the header sits above it. */
/** Rows of a List under a header: a title and, at its end, their total or count. */
export const ListSection = /* @__PURE__ */ named('ListSection', ListSectionRender);

export interface ListLoadingItemsProps {
  /** How many placeholder rows: about as many as will load, up to a screenful. Default: 3. */
  rows?: number | undefined;
  /** The rows will have a description: each placeholder gets a second, shorter line. Default: false. */
  showDescription?: boolean | undefined;
  /** What the rows will start with: an icon (20px), or an Avatar of that size ('md' is 40px). Default: nothing. */
  leading?: 'icon' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | undefined;
  /** Said once as the rows appear ("Loading people"), after the loader's delay. Default: "Loading…" (labels.loading). */
  label?: string | undefined;
}

const noop = () => {};   // the List picks on the click, so the box's own change does nothing

export interface ListSelectAllProps extends Omit<CheckboxProps, 'checked' | 'defaultChecked' | 'indeterminate' | 'onChange' | 'onCheckedChange' | 'selectAll' | 'name' | 'value' | 'variant' | 'labelPlacement' | 'icon' | 'description' | 'invalid'> {
  /** The values of every row it picks: the List's enabled rows. */
  values: readonly string[];
  /** The values picked now: the List's selected. */
  selected: readonly string[];
  /** Called with every value when it's checked, or none of them when it's cleared: the List's onSelectedChange. */
  onSelectedChange: (values: string[]) => void;
  /** Its label. Default: "Select all" (labels.listSelectAll). */
  children?: React.ReactNode;
}

function ListSelectAllRender({ ref, ...props }: ListSelectAllProps & React.RefAttributes<HTMLInputElement>) {
  const L = useSettings(words).labels;
  const rest = omit(props, { values: 1, selected: 1, onSelectedChange: 1, children: 1 });
  const some = props.values.filter((v) => props.selected.includes(v)).length;
  const all = props.values.length > 0 && some === props.values.length;
  const change = (checked: boolean) => props.onSelectedChange(checked
    ? props.selected.concat(props.values.filter((v) => !props.selected.includes(v)))
    : props.selected.filter((v) => !props.values.includes(v)));
  return (
    <Checkbox {...rest} ref={ref} checked={all} indeterminate={some > 0 && !all} disabled={props.disabled || props.values.length === 0} onCheckedChange={change}>
      {props.children != null ? props.children : L.listSelectAll}
    </Checkbox>
  );
}

/* ListSelectAll: a Checkbox that picks every row of a List with selectionMode="multiple", or clears them: checked
   when all are picked and indeterminate (a dash, said as mixed) when some are. Picks outside values are kept. */
/** The "Select all" box for a List with selectionMode="multiple": checked when every row is picked, a dash when some are. */
export const ListSelectAll = /* @__PURE__ */ named('ListSelectAll', ListSelectAllRender);

const LEADS = ['icon', 'xs', 'sm', 'md', 'lg', 'xl'] as const;

/* ListLoadingItems: placeholder rows inside a List, built from the rows' own parts (padding, gap, text lines, a
   circle the size of the leading icon or Avatar), so each is as tall as the row that replaces it and nothing moves.
   They're decorative: the label is said once, after the loader's delay, and the List's loading marks it as loading. */
/** Placeholder rows (skeletons) the height of real ListItems, while a List's rows load. Put it inside the List and set its loading. */
export function ListLoadingItems(props: ListLoadingItemsProps): React.ReactElement {
  const rows = Math.min(50, Math.max(1, Math.floor(Number(props.rows)) || 3));
  const lead = props.leading == null ? null : oneOf(LEADS, props.leading, 'md');
  const sds = useSettings();
  const label = props.label == null ? sds.labels.loading : props.label;
  const waiting = !useSkeletonShown(label);
  const Li = (React.useContext(PickContext) ? 'div' : 'li') as 'li';   // in a selectable List's grid, no <li>
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) out.push(
    <Li key={r} className="srp-list__item srp-list__loading">
      <div className="srp-list__main srp-list__main--static">
        {lead ? <span className={'srp-list__leading srp-list__leading--' + lead}><SkeletonArt shape="circle" waiting={waiting} /></span> : null}
        <span className="srp-list__text"><SkeletonArt lines={props.showDescription ? 2 : 1} waiting={waiting} /></span>
      </div>
    </Li>,
  );
  return <>{out}</>;
}

export interface ListVirtualItemsProps {
  /** How many rows there are. */
  count: number;
  /** Draws row `index`: a ListItem (or another element that passes its props and style on to an <li>). */
  renderItem: (index: number) => React.ReactElement;
  /** A stable key for row `index` (its id), so a row keeps its state when rows are added or removed. Default: the index. */
  itemKey?: ((index: number) => React.Key) | undefined;
  /** A guess at a row's height in px, for rows not drawn yet. Rows are measured once drawn. Default: 56. */
  estimatedItemHeight?: number | undefined;
  /** Rows drawn beyond each edge of the view, so a fast scroll doesn't show a gap. Default: 4. */
  overscan?: number | undefined;
}

/* ListVirtualItems: the rows of a List of any length, drawing only those in view plus a few either side (useVirtual
   in src/internal/virtual.ts, as Table's TableVirtualBody and Combobox do). The List it sits in becomes the scroller,
   up to 384px tall (--list-virtual-height), and keyboard scrollable (tabIndex 0 unless the List sets one or picks
   rows, none while there are no rows: an empty box isn't a stop); an empty <li> above and below the drawn rows
   stands in for the rest. Each drawn row gets aria-posinset and aria-setsize, so screen readers still say "row 5,001
   of 10,000". A row with focus stays drawn when it scrolls out of view, so focus is never lost. */
/** The rows of a List of thousands that draws only the ones in view: put it inside a List, which then scrolls. */
export function ListVirtualItems(props: ListVirtualItemsProps): React.ReactElement {
  const count = Number.isFinite(props.count) ? Math.max(0, Math.floor(props.count)) : 0;
  const estimate = props.estimatedItemHeight && props.estimatedItemHeight > 0 ? props.estimatedItemHeight : 56;
  const r = useVirtual({ count, estimate, overscan: props.overscan != null && props.overscan >= 0 ? props.overscan : 4 });
  // The row that has focus, kept drawn (in place, absolutely) while it's out of the window.
  const [focused, setFocused] = React.useState<number | null>(null);
  const lead = React.useRef<HTMLLIElement | null>(null);
  const scrollTo = React.useRef(r.scrollToIndex);
  useIsoLayoutEffect(() => { scrollTo.current = r.scrollToIndex; });   // every render: this render's rows and offsets
  const attach = r.ref;
  // The row End or Home went to, focused once it's drawn (the scroll there can take a render or two).
  const want = React.useRef<number | null>(null);
  const [, setWanted] = React.useState(0);
  const countRef = React.useRef(count);
  // every render: the latest count for the key listener, and the row asked for focused once it's drawn.
  useIsoLayoutEffect(() => {
    countRef.current = count;
    const list = lead.current && lead.current.parentElement, i = want.current;
    if (!list || i == null) return;
    const row = list.querySelector<HTMLElement>(`:scope > [data-index="${i}"]`);
    // A row drawn since the List last rendered has no tabindex yet (List gives the rows theirs as it renders): -1 lets
    // it take focus, and the List then makes it the Tab stop.
    if (row) { want.current = null; if (!row.hasAttribute('tabindex')) row.tabIndex = -1; row.focus(); }
  });
  // The List's <ul> is the scroller: attached here, with its Tab stop and the focus listeners, as TableVirtualBody
  // does with the Table's frame.
  useIsoLayoutEffect(() => {
    const list = lead.current && lead.current.parentElement;
    if (!list) return undefined;
    attach(list);
    const indexOf = (t: EventTarget | null) => {
      const li = t instanceof HTMLElement ? t.closest<HTMLElement>('[data-index]') : null;
      return li && li.parentElement === list ? Number(li.dataset.index) : null;
    };
    // A row Tab reaches is scrolled into view by the list, not only the browser: Firefox scrolled with the guessed
    // heights, and the rows measured on the way left the focused one below the view. scrollToIndex keeps it in view
    // while they're measured; a row already in view doesn't move.
    const onIn = (e: FocusEvent) => { const i = indexOf(e.target); setFocused(i); if (i != null) scrollTo.current(i); };
    const onOut = (e: FocusEvent) => { if (!list.contains(e.relatedTarget as Node | null)) setFocused(null); };
    // In a List that picks rows, End and Home on a row go to the last and first row of all: the list scrolls there
    // (useVirtual), and focus follows once that row is drawn, where it stayed on a row now out of view.
    const onKey = (e: KeyboardEvent) => {
      const i = indexOf(e.target);
      if (i == null || e.target !== list.querySelector(`:scope > [data-index="${i}"]`) || !list.classList.contains('srp-list--selectable')) return;
      if ((e.key === 'End' || e.key === 'Home') && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) { want.current = e.key === 'End' ? countRef.current - 1 : 0; setWanted((n) => n + 1); }
    };
    list.addEventListener('focusin', onIn);
    list.addEventListener('focusout', onOut);
    list.addEventListener('keydown', onKey);
    return () => { list.removeEventListener('focusin', onIn); list.removeEventListener('focusout', onOut); list.removeEventListener('keydown', onKey); };
  }, [attach]);
  // The Tab stop, only while there are rows, and only on a List that doesn't set its own or pick rows (its rows are the stop).
  const any = count > 0;
  useIsoLayoutEffect(() => {
    const list = lead.current && lead.current.parentElement;
    if (!list || !any || list.hasAttribute('tabindex') || list.classList.contains('srp-list--selectable')) return undefined;
    list.tabIndex = 0;
    return () => list.removeAttribute('tabindex');
  }, [any]);

  const { renderItem, itemKey } = props;
  const row = (i: number, out: boolean) => {
    const el = renderItem(i) as React.ReactElement<{ style?: React.CSSProperties }>;
    const style = out ? { ...el.props.style, position: 'absolute' as const, insetInline: 0, top: r.offsetOf(i) } : el.props.style;
    return React.cloneElement(el, { key: itemKey ? itemKey(i) : i, 'data-index': i, 'aria-posinset': i + 1, 'aria-setsize': count, style } as React.Attributes);
  };
  const rows: React.ReactElement[] = [];
  const keep = focused != null && focused < count && (focused < r.start || focused >= r.end) ? focused : null;
  if (keep != null && keep < r.start) rows.push(row(keep, true));
  for (let i = r.start; i < r.end; i++) rows.push(row(i, false));
  if (keep != null && keep >= r.end) rows.push(row(keep, true));
  return <>
    <li ref={lead} aria-hidden="true" className="srp-list__spacer" style={{ height: r.before }} />
    {rows}
    <li aria-hidden="true" className="srp-list__spacer" style={{ height: r.after }} />
  </>;
}
