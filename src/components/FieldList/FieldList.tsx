'use client';
import { numberFormat } from '../../internal/intl';
import * as React from 'react';
import { cn, domId, omit, useIsoLayoutEffect, useLatest, useMergedRef } from '../../internal/cn';
import { named } from '../../internal/component';
import { useControllable } from '../../internal/controllable';
import { announce, ensureAnnouncer } from '../../internal/announce';
import { useLocale, useSettings } from '../../internal/provider';
import * as icons from '../../material/builtin';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Icon } from '../Icon/Icon';
import { SortableList } from '../SortableList/SortableList';
import { en as words } from './labels';
import { en as tagWords } from '../TagGroup/labels';
import { en as comboWords } from '../Combobox/labels';

/** What each row's render function gets beside the row's value. */
export interface FieldListRow<T> {
  /** The row's place, from 0. */
  index: number;
  /** The row's name, from itemLabel ("Phone 2"). */
  label: string;
  /** A native form name for one of the row's fields: name("number") is "phones[1].number", and name() is
   *  "phones[1]". Undefined without the list's name. */
  name: (field?: string) => string | undefined;
  /** Changes the row's value: a new value, or a function of the current one. */
  update: (next: T | ((row: T) => T)) => void;
  /** The error of the whole row, from errors, so its fields can show it as invalid. Undefined when errors names fields. */
  error: React.ReactNode;
  /** One field's error, from an errors entry that names it: `<Field label="Number" error={errorFor('number')}>` shows
   *  it under that field. */
  errorFor: (field: string) => React.ReactNode;
}

/** A row's errors by field: `{ number: 'Enter a number with its area code' }`. */
export type FieldListRowErrors = Readonly<Record<string, React.ReactNode>>;

export interface FieldListProps<T> extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, 'children' | 'onChange' | 'defaultValue'> {
  /** The list's name, its legend: "Phone numbers". */
  label: React.ReactNode;
  /** Words under the legend: what the list is for, or its limits. The list's error takes its place while there is one. */
  hint?: React.ReactNode | undefined;
  /** Each row's name, from its place (counted from 0): `(i) => 'Phone ' + (i + 1)`. Rows are groups with this name,
   *  their Remove buttons say it ("Remove Phone 2"), and adding or removing one is announced with it. */
  itemLabel: (index: number) => string;
  /** The rows' values, controlled. Use with onValueChange. */
  value?: readonly T[] | undefined;
  /** The rows' values to start with, uncontrolled. Default: min rows made by newItem. */
  defaultValue?: readonly T[] | undefined;
  /** Called with the new rows when one is added, removed, changed or moved. */
  onValueChange?: ((rows: T[]) => void) | undefined;
  /** Makes the value of a row people add: `() => ({ number: '' })`. */
  newItem: () => T;
  /** One row's fields, up to three side by side: `(row, { name, update }) => <Field …><Input …/></Field>`. */
  children: (row: T, state: FieldListRow<T>) => React.ReactNode;
  /** The Add button's words: "Add phone". */
  addLabel: string;
  /** The fewest rows: Remove is hidden while the list has this many. Default 0. */
  min?: number | undefined;
  /** The most rows: at this many, Add stays focusable but does nothing, and says why ("Limit reached: 5."). */
  max?: number | undefined;
  /** The start of each field's native form name ("phones"), so a plain form submit sends phones[0].number and so on. */
  name?: string | undefined;
  /** An error for the whole list ("Add at least one phone"), under the legend, where the hint goes. The hint is hidden while it shows, so say
   *  again what the hint asked for. */
  error?: React.ReactNode | undefined;
  /** An error for each row, by place. Name the field it's about, `{ number: 'Enter a number with its area code' }`, and
   *  the row's errorFor('number') gives it to that Field. Words alone are about the whole row, and show under it. */
  errors?: readonly (React.ReactNode | FieldListRowErrors)[] | undefined;
  /** People can put the rows in their own order, with a handle on each (SortableList). */
  reorderable?: boolean | undefined;
  /** Disables every field, Add and Remove (the fieldset's own disabled). */
  disabled?: boolean | undefined;
}

const OWN = { label: 1, hint: 1, itemLabel: 1, value: 1, defaultValue: 1, onValueChange: 1, newItem: 1, children: 1, addLabel: 1, min: 1, max: 1, name: 1, error: 1, errors: 1, reorderable: 1, className: 1 } as const;
const allWords = /* @__PURE__ */ Object.assign({}, words, tagWords, comboWords);
// The first field of a row, skipping its Remove button and the reorder handle.
const FIELD = 'input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])';
const firstField = (row: Element | null | undefined) => (row ? Array.from(row.querySelectorAll<HTMLElement>(FIELD)).find((e) => !e.closest('.srp-field-list__remove, .srp-sortable-list__handle')) || null : null);
// An errors entry that names fields: a plain object, not an element, a list or another node React draws.
const byField = (v: React.ReactNode | FieldListRowErrors): v is FieldListRowErrors => v != null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype && !('$$typeof' in v);
const shows = (v: React.ReactNode) => v != null && v !== false && v !== '';
interface Keyed { keys: number[]; next: number; of: readonly unknown[]; asked: { keys: number[]; next: number; of: readonly unknown[] } | null }
// The rows a change asked for, arrived: the same array, or one with the same items in the same places.
const sameRows = (a: readonly unknown[], b: readonly unknown[]) => a === b || (a.length === b.length && a.every((v, i) => Object.is(v, b[i])));

/* FieldList: a <fieldset> with a legend, its rows (each a group named by itemLabel, its fields from children and a
   Remove button), then Add. Rows keep their own keys as they come and go, so a field keeps its focus and its text
   while the rows around it change. Add moves focus to the new row's first field, and Remove to the field of the row
   before, or to Add when the first row goes; each is said politely ("Phone 3 added"). At max, Add stays in the Tab
   order (aria-disabled) and says why; at min, Remove is gone. */
// A row's fields, drawn from the caller's children as an element of their own: its state carries update, which reads
// the newest rows when it's called, and JSX props hand it over without the render calling it.
function RowFields({ fields, value, state }: { fields: FieldListProps<unknown>['children']; value: unknown; state: FieldListRow<unknown> }) {
  return fields(value, state);
}

function FieldListRender({ ref, ...props }: FieldListProps<unknown> & React.RefAttributes<HTMLFieldSetElement>) {
  const rest = omit(props, OWN);
  const L = useSettings(allWords).labels;
  const locale = useLocale();
  const base = domId('srp-fl', React.useId());
  const min = Math.max(0, Math.floor(props.min || 0));
  const max = props.max != null && props.max >= Math.max(1, min) ? Math.floor(props.max) : Infinity;
  const { newItem, itemLabel, onValueChange } = props;
  const [start] = React.useState(() => props.defaultValue ? props.defaultValue.slice() : Array.from({ length: min }, () => newItem()));
  const [rows, setOwn] = useControllable<readonly unknown[]>(props.value, start, 'FieldList', 'value');
  // Each row's key, beside its value: kept in step by add, remove and move, and padded or cut when the caller
  // changes the number of rows some other way.
  // State, so a render compares without reading a ref; next is the key the next new row takes, of the rows the keys
  // are for, and asked the keys a change wants once its rows arrive. Controlled, the rows may never arrive (the app
  // turned the change down): the keys stay with the rows shown.
  const [keyed, setKeyed] = React.useState<Keyed>(() => ({ keys: rows.map((_, i) => i), next: rows.length, of: rows, asked: null }));
  let shown = keyed;
  if (rows !== keyed.of) {
    const asked = keyed.asked;
    if (asked && sameRows(asked.of, rows)) shown = { keys: asked.keys, next: asked.next, of: rows, asked: null };
    else {
      const padded = keyed.keys.slice(0, rows.length);
      let next = Math.max(keyed.next, asked ? asked.next : 0);
      while (padded.length < rows.length) padded.push(next++);
      shown = { keys: padded, next, of: rows, asked: null };
    }
    setKeyed(shown);
  }
  const keys = shown.keys;
  // What the handlers build on: the newest rows and keys, set by commit too, so two changes in one event both count.
  const latestRef = useLatest({ rows, keys, next: shown.next });
  const own = React.useRef<HTMLFieldSetElement | null>(null);
  const setRef = useMergedRef(ref, (n: HTMLFieldSetElement | null) => { own.current = n; });
  const addRef = React.useRef<HTMLButtonElement | null>(null);
  const focusNext = React.useRef<number | 'add' | null>(null);
  React.useEffect(() => { ensureAnnouncer(); }, []);   // no cleanup: the region is shared
  const commit = (list: unknown[], order: number[], next: number) => {
    latestRef.current = { rows: list, keys: order, next };
    setKeyed((k) => ({ ...k, asked: { keys: order, next, of: list } }));
    setOwn(list);
    if (onValueChange) onValueChange(list);
  };
  const add = () => {
    if (latestRef.current.rows.length >= max || props.disabled) return;   // the newest count: two quick clicks add one at max - 1
    const { rows: now, keys: order0, next } = latestRef.current;
    const list = now.concat([newItem()]);
    const order = order0.concat([next]);
    focusNext.current = next;
    commit(list, order, next + 1);
    announce(L.valueAdded(itemLabel(list.length - 1)));
  };
  const remove = (at: number) => {
    if (latestRef.current.rows.length <= min) return;
    const label = itemLabel(at);
    const list = latestRef.current.rows.slice(), order = latestRef.current.keys.slice();
    list.splice(at, 1);
    order.splice(at, 1);
    focusNext.current = at > 0 ? order[at - 1] as number : 'add';
    commit(list, order, latestRef.current.next);
    announce(L.valueRemoved(label));
  };
  const update = (at: number, value: unknown) => {
    const list = latestRef.current.rows.slice();
    list[at] = typeof value === 'function' ? (value as (row: unknown) => unknown)(list[at]) : value;
    commit(list, latestRef.current.keys.slice(), latestRef.current.next);
  };
  // every render: acts once, in the render that follows an add or a remove.
  useIsoLayoutEffect(() => {
    const want = focusNext.current;
    focusNext.current = null;
    if (want == null || !own.current) return;
    const target = want === 'add' ? addRef.current : firstField(own.current.querySelector(`[data-row-key="${want}"]`));
    if (target) target.focus();
  });

  const atMax = rows.length >= max;
  const limit = atMax ? L.fieldListLimit(numberFormat(locale).format(max)) : '';
  // The list's error takes the hint's place while there is one, as a Field's does.
  const hintId = shows(props.hint) && !shows(props.error) ? base + '-hint' : undefined, errorId = shows(props.error) ? base + '-error' : undefined;
  const rowFor = (value: unknown, at: number) => {
    const label = itemLabel(at), given = props.errors ? props.errors[at] : undefined;
    const fieldErrors = byField(given) ? given : undefined, rowError = byField(given) ? undefined : given;
    const rowErrorId = shows(rowError) ? `${base}-${keys[at]}-error` : undefined;
    const state: FieldListRow<unknown> = {
      index: at,
      label,
      name: (field) => (props.name ? `${props.name}[${at}]${field ? '.' + field : ''}` : undefined),
      update: (v) => update(at, v),
      error: rowError,
      errorFor: (field) => (fieldErrors ? fieldErrors[field] : undefined),
    };
    return (
      <div className="srp-field-list__row" role="group" aria-label={label} aria-describedby={rowErrorId} data-row-key={keys[at]}>
        <div className="srp-field-list__fields"><RowFields fields={props.children} value={value} state={state} /></div>
        {rows.length > min ? <IconButton className="srp-field-list__remove" icon={icons.Close} label={L.tagRemove(label)} onClick={() => remove(at)} /> : null}
        {rowErrorId ? <div className="srp-field-list__error srp-field-list__row-error"><Icon icon={icons.Error} className="srp-field-list__error-icon" /><span id={rowErrorId}>{rowError}</span></div> : null}
      </div>
    );
  };
  const list = !rows.length ? null : props.reorderable
    ? <SortableList className="srp-field-list__rows" items={rows.map((value, at) => ({ value, at, key: keys[at] as number }))} getKey={(r) => r.key} getLabel={(r) => itemLabel(r.at)} disabled={props.disabled}
        renderItem={(r) => rowFor(r.value, r.at)}
        onReorder={(moved) => commit(moved.map((r) => r.value), moved.map((r) => r.key), latestRef.current.next)} />
    : <ul role="list" className="srp-field-list__rows">{rows.map((value, at) => <li key={keys[at]}>{rowFor(value, at)}</li>)}</ul>;
  return (
    <fieldset {...rest} ref={setRef} className={cn('srp-field-list', props.className)} data-component="field-list" aria-describedby={cn(hintId, errorId, rest['aria-describedby']) || undefined}>
      <legend className="srp-field-list__label">{props.label}</legend>
      {hintId ? <div className="srp-field-list__hint" id={hintId}>{props.hint}</div> : null}
      {errorId ? <div className="srp-field-list__error"><Icon icon={icons.Error} className="srp-field-list__error-icon" /><span id={errorId}>{props.error}</span></div> : null}
      {list}
      <div className="srp-field-list__add">
        <Button ref={addRef} variant="secondary" size="sm" startIcon={icons.Add} disabled={atMax} disabledReason={limit || undefined} onClick={add}>{props.addLabel}</Button>
        {atMax ? <span className="srp-field-list__limit" aria-hidden>{limit}</span> : null}
      </div>
    </fieldset>
  );
}

/** Rows people add and remove in a form, such as phone numbers or invoice lines, each a named group of a few fields.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const FieldList = /* @__PURE__ */ named('FieldList', FieldListRender) as <T>(props: FieldListProps<T> & { ref?: React.Ref<HTMLFieldSetElement> | undefined }) => React.ReactElement;
