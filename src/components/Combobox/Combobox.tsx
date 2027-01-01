'use client';
import * as React from 'react';
import { useControlSize } from '../../internal/controlSize';
import { pressFocuses } from '../../internal/affix';
import { useMergedRef, useLatest, useIsoLayoutEffect, cn, domId, isInvalid, omit, oneOf, SIZES } from '../../internal/cn';
import { useAnchoredLayer } from '../../internal/useAnchoredLayer';
import { useExit } from '../../internal/useExit';
import { warnOnce } from '../../internal/warn';
import { Icon } from '../Icon/Icon';
import { asIcon } from '../Icon/asIcon';
import { LoaderRing } from '../../internal/loaderRing';
import { InputAction, type InputProps } from '../Input/Input';
import { named } from '../../internal/component';
import { FieldContext, useFieldControl } from '../../internal/field';
import { useLocale, useSettings } from '../../internal/provider';
import { displayNumber } from '../../internal/numbers';
import { useFormReset } from '../../internal/useFormReset';
import { isComposing } from '../../internal/ime';
import { fieldName } from '../../internal/fieldName';
import type { OpenChangeDetails, OpenChangeReason } from '../../internal/openChange';
import * as icons from '../../material/builtin';
import { fold } from '../../internal/fold';
import { announce } from '../../internal/announce';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { Badge } from '../Badge/Badge';
import { Highlight } from '../Highlight/Highlight';
import { en as ComboboxWords } from './labels';
import { en as InputWords } from '../Input/labels';
import { en as checkboxWords } from '../Checkbox/labels';
import { windowBlur } from '../../internal/focus';
import { announcePause, typingPause } from '../../internal/timing';
import { useVirtual } from '../../internal/virtual';
import { useControllable } from '../../internal/controllable';
// This component's words and the clear button's, which every clearable field shares.
const words = /* @__PURE__ */ Object.assign({}, ComboboxWords, InputWords);

/** V is the options' values, inferred from options or given, such as Combobox<"red" | "green">. */
export type ComboboxOption<V extends string = string> = V | { value: V; label: string; description?: React.ReactNode; disabled?: boolean };
/** Options under a heading, as Select's optgroup: { label, options }. disabled turns off every option in it. */
export interface ComboboxOptionGroup<V extends string = string> { label: string; options: readonly ComboboxOption<V>[]; disabled?: boolean }
interface ComboboxBaseProps<V extends string = string> extends Omit<InputProps, 'type' | 'actions' | 'showCount' | 'prefix' | 'suffix' | 'value' | 'defaultValue' | 'endIcon' | 'onChange'> {
  /** The choices: strings, or { value, label, description, disabled }. The label is what's typed to find it and shown once picked.
      Groups { label, options } put options under a heading; a group with no match left hides its heading.
      With loadOptions, the ones shown before anything has loaded (or leave it out). */
  options?: readonly (ComboboxOption<V> | ComboboxOptionGroup<V>)[] | undefined;
  /** Loads the options for the typed text, such as from a server: called after typing pauses (debounce), and with ""
      when the list first opens. The signal aborts when newer text is typed or the field goes away, so a slow answer
      for "ca" never replaces the one for "can". The list shows the loading row while it waits and the loadFailed
      message if it rejects; filtering is then yours (filter is ignored). */
  loadOptions?: ((text: string, context: { signal: AbortSignal }) => Promise<readonly (ComboboxOption<V> | ComboboxOptionGroup<V>)[]>) | undefined;
  /** With loadOptions, how long typing must pause before loading, in ms. Default: 250. */
  debounce?: number | undefined;
  /** The text in the field (controlled). Use with onInputValueChange, which is called with every change to it. */
  inputValue?: string | undefined;
  /** The text in the field at first (uncontrolled). Default: the picked option's label, or "". */
  defaultInputValue?: string | undefined;
  /** Called whenever the field's text changes: as it's typed, and when picking, clearing, Escape or leaving the
      field puts a label back. For loading options from a server (with filter={false} and loading), or with inputValue. */
  onInputValueChange?: ((text: string) => void) | undefined;
  /** How typing narrows the list. Default: options whose label contains the text, ignoring case, accents and width ("lodz" finds "Łódź", "strasse" finds "Straße"). false shows every option (filter them yourself). */
  filter?: (false | ((option: { value: V; label: string }, text: string) => boolean)) | undefined;
  /** Whether the list is open (controlled). Use with onOpenChange. */
  open?: boolean | undefined;
  /** Whether the list is open at first (uncontrolled). Default: false. */
  defaultOpen?: boolean | undefined;
  /** Called when the list asks to open or close, with why: { reason: 'trigger' (typing, the arrow keys, a click or the
      chevron) | 'escape' | 'blur' (focus left the field) | 'select' (an option was picked, or Enter with none) | 'api' (the form was reset) }. */
  onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
  /** Shows a × that clears the selection once something is picked. Default: false. */
  clearable?: boolean | undefined;
  /** Shows a loading row in the list. Default: false. */
  loading?: boolean | undefined;
  /** Shown when nothing matches. Default: "No results". */
  emptyText?: React.ReactNode | undefined;
  /** Shown while loading. Default: "Loading…". */
  loadingText?: string | undefined;
  /** The chevron button's name. Default: the showOptions label ("Show options"). */
  toggleLabel?: string | undefined;
  /** The × button's name. Default: the clearValue label, "Clear" and the field's label ("Clear Country"), or "Clear" when it has none. */
  clearLabel?: string | undefined;
  /** Lets people add an option that isn't listed: while the typed text isn't an option's label, the list ends with
      'Add "text"' (the createOption label). Picking it calls onCreate with the text (trimmed); return the new option's
      value to pick it (and add the option to options), or nothing to leave the pick to you. */
  onCreate?: ((text: string) => V | void) | undefined;
  /** Shows at most this many matching options, with "+12 more, keep typing" under them (the moreResults label), said
      with the count once typing stops. For long lists where the first few matches are enough. Default: every match. */
  limit?: number | undefined;
}
/** Picks one option. */
export interface ComboboxSingleProps<V extends string = string> extends ComboboxBaseProps<V> {
  /** Picks one option (default); true picks any number, as tags. */
  multiple?: false | undefined;
  /** true: the typed text is the value and the options only suggest (see ComboboxFreeTextProps). */
  freeText?: false | undefined;
  /** The selected value (controlled), or null. Use with onValueChange. */
  value?: V | null | undefined;
  /** The value selected at first (uncontrolled). */
  defaultValue?: V | null | undefined;
  /** Called with the picked value, or null when the field is emptied or cleared. */
  onValueChange?: ((value: V | null) => void) | undefined;
}
/** Free text is the value; the options only suggest. */
export interface ComboboxFreeTextProps<V extends string = string> extends ComboboxBaseProps<V> {
  /** The typed text is the value, and the options are suggestions: picking one puts its label in the field, Escape
      and leaving the field keep what's typed, and Enter with no suggestion active sends the form. For a search box, a
      city or a job title where anything may be typed. */
  freeText: true;
  /** Completes the text in the field with the first suggestion that starts with it, the added part selected, so
      typing on replaces it and Delete removes it (aria-autocomplete="both"). Default: false. */
  inlineComplete?: boolean | undefined;
  /** Free text is one value: multiple doesn't apply. */
  multiple?: false | undefined;
  /** The text (controlled), or null when the field is empty. Use with onValueChange. */
  value?: string | null | undefined;
  /** The text at first (uncontrolled). */
  defaultValue?: string | null | undefined;
  /** Called with the text as it's typed or a suggestion is picked, or null when the field is emptied. */
  onValueChange?: ((value: string | null) => void) | undefined;
}
/** Picks any number of options, each shown as a tag in the field. */
export interface ComboboxMultipleProps<V extends string = string> extends ComboboxBaseProps<V> {
  /** Picks any number of options: each shows as a removable tag before the text, picking toggles an option and keeps
      the list open, and Backspace in the empty field removes the last tag. */
  multiple: true;
  /** Tags are picked options: freeText doesn't apply. */
  freeText?: false | undefined;
  /** The selected values in order (controlled). Use with onValueChange. */
  value?: readonly V[] | undefined;
  /** The values selected at first (uncontrolled). */
  defaultValue?: readonly V[] | undefined;
  /** Called with every selected value, in the order they were picked. */
  onValueChange?: ((value: V[]) => void) | undefined;
}
export type ComboboxProps<V extends string = string> = ComboboxSingleProps<V> | ComboboxMultipleProps<V> | ComboboxFreeTextProps<V>;
type AnyProps = ComboboxBaseProps & { freeText?: boolean; inlineComplete?: boolean; multiple?: boolean; value?: string | string[] | null; defaultValue?: string | string[] | null; onValueChange?: unknown };
const list = (v: string | string[] | null | undefined): string[] => (Array.isArray(v) ? v : []);

const GAP = 4;   // px between two rows (spacing-1 in Combobox.css)
const ROW = 32 + GAP;   // a guess at an option row's height in px (control-height-md) with the gap, until rows are measured

// g: the option's group, by its place in the options (undefined outside a group), and gl the group's label.
// add: the 'Add "text"' row of onCreate, after the options.
interface Opt { value: string; label: string; description?: React.ReactNode; disabled?: boolean; i: number; folded: string; g?: number; gl?: string; add?: string }
type Given = ComboboxOption | ComboboxOptionGroup;
const isGroup = (o: Given): o is ComboboxOptionGroup => typeof o === 'object' && o !== null && Array.isArray((o as ComboboxOptionGroup).options);
// The options, groups flattened in order, each label folded for matching.
function toOpts(source: readonly Given[] | undefined): Opt[] {
  const out: Opt[] = [];
  const add = (o: ComboboxOption, g?: number, gl?: string, off?: boolean) => {
    const x = typeof o === 'string' ? { value: o, label: o } : { value: String(o.value), label: String(o.label ?? o.value), description: o.description };
    out.push({ ...x, disabled: (typeof o !== 'string' && !!o.disabled) || !!off, i: out.length, folded: fold(x.label), g, gl });
  };
  (source || []).forEach((o, k) => { if (isGroup(o)) for (const x of o.options) add(x, k, String(o.label), o.disabled); else add(o); });
  return out;
}

/* One option row. Memoised, so moving the active option re-renders the two rows that change, not the whole list.
   top: set for the active row while it's outside the drawn window, so aria-activedescendant always finds it; it's
   drawn where it belongs, out of the flow. */
const Row = /* @__PURE__ */ React.memo(function Row(p: { o: Opt; id: string; index: number; slot: number; top?: number; active: boolean; selected: boolean; size: number; query: string; onMove: (i: number) => void; onPick: (i: number) => void }) {
  const o = p.o;
  return (
    <div id={p.id} role="option" data-index={p.slot} style={p.top == null ? undefined : { position: 'absolute', insetInline: 0, top: p.top }}
      aria-selected={p.selected} aria-posinset={p.index + 1} aria-setsize={p.size} aria-disabled={o.disabled || undefined}
      aria-description={typeof o.description === 'string' && o.description ? o.description : undefined}
      className={cn('srp-combobox__option', p.active && 'srp-combobox__option--active', p.selected && 'srp-combobox__option--selected')} data-active={p.active ? '' : undefined} data-last={p.index + 1 === p.size ? '' : undefined}
      onMouseMove={() => { if (!o.disabled && !p.active) p.onMove(o.i); }} onClick={() => p.onPick(o.i)}>
      <span className="srp-combobox__text">
        <span className="srp-combobox__label">{p.query ? <Highlight query={p.query}>{o.label}</Highlight> : o.label}</span>
        {o.description != null && o.description !== '' ? <span className="srp-combobox__description" aria-hidden={typeof o.description === 'string' || undefined}>{o.description}</span> : null}
      </span>
      {p.selected ? <Icon icon={icons.Check} className="srp-combobox__check" /> : null}
    </div>
  );
});

/** Each option's label by value, added to `into` (a later option with the same value wins). */
function labelsOf(opts: Opt[], into: Map<string, string>) {
  for (const o of opts) into.set(o.value, o.label);
  return into;
}

function ComboboxRender({ ref, ...given }: ComboboxProps & React.RefAttributes<HTMLInputElement>) {
  const nameRef = useNameCheck('Combobox', NAME_HOW.field);   // warns when it has no accessible name
  const props = useFieldControl(given as AnyProps);   // the props a surrounding Field hands it, at any depth
  const fieldLabel = React.useContext(FieldContext)?.labelId;   // names the listbox when a Field's <label for> names the field
  const sds = useSettings(words);
  // A required field with text that picked nothing says what Checkbox's required group says.
  const pickOne = useSettings(checkboxWords).labels.selectAtLeastOne;
  const locale = useLocale();
  const rest = omit(props, { size: 1, invalid: 1, startIcon: 1, className: 1, style: 1, options: 1, value: 1, defaultValue: 1, onValueChange: 1, onInputValueChange: 1, inputValue: 1, defaultInputValue: 1, filter: 1, clearable: 1, loading: 1, emptyText: 1, loadingText: 1, toggleLabel: 1, clearLabel: 1, name: 1, multiple: 1, loadOptions: 1, debounce: 1, open: 1, defaultOpen: 1, onOpenChange: 1, onCreate: 1, limit: 1, freeText: 1, inlineComplete: 1 } as const);
  const multi = props.multiple === true;
  const free = !multi && props.freeText === true, inline = free && !!props.inlineComplete;
  const size = oneOf(SIZES, useControlSize(props.size), 'md');
  const invalid = isInvalid(props.invalid, rest['aria-invalid']);
  if (invalid) rest['aria-invalid'] = true;
  const base = domId('srp-cbx', React.useId());
  // Mapped, with each label folded for matching, once per options array rather than on every render and keystroke.
  // With loadOptions, the options are the latest answer (the options prop until one comes).
  const [loaded, setLoaded] = React.useState<readonly Given[] | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  // Enter or leaving the field while typed text is still loading: what to do once its answer comes (GR106).
  const later = React.useRef<'select' | 'blur' | null>(null);
  const source = props.loadOptions && loaded ? loaded : props.options;
  const opts: Opt[] = React.useMemo(() => toOpts(source), [source]);
  // Every option seen, by value, so a picked one keeps its label when a later answer doesn't include it.
  // Kept as state, starting with the first options (so mounting renders once), and brought up to date while
  // rendering when later options bring a new label (and used at once). A copy is made only then.
  const [seenHeld, setSeen] = React.useState(() => labelsOf(opts, new Map<string, string>()));
  let seen = seenHeld;
  if (opts.some((o) => seenHeld.get(o.value) !== o.label)) {
    const next = labelsOf(opts, new Map(seenHeld));
    // Two options with one value and two labels never match the map: copy only when it holds something new.
    if (opts.some((o) => next.get(o.value) !== seenHeld.get(o.value))) { setSeen(next); seen = next; }
  }
  // Two options with one value: picking the second shows the first's label and marks both as selected (GR161).
  React.useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      const had = new Set<string>();
      const twice = opts.find((o) => (had.has(o.value) ? true : (had.add(o.value), false)));
      if (twice) warnOnce('combobox-duplicate-value', `Combobox: more than one option has the value "${twice.value}", so picking one shows the first one's label and marks them all as selected. Give every option its own value.`);
    }
  }, [opts]);
  const creatable = !!props.onCreate && !free;
  // loadOptions: one request at a time. A new one (after the debounce) aborts the one before, and an answer that
  // isn't for the latest request is dropped, so a slow answer never overwrites a newer one.
  const loader = React.useRef<{ timer: number; ctl: AbortController | null; n: number; q: string | null }>({ timer: 0, ctl: null, n: 0, q: null });
  const loadFnRef = useLatest(props.loadOptions);
  const load = (q: string, wait: number) => {
    const l = loader.current, fn = loadFnRef.current;
    if (!fn) return;
    window.clearTimeout(l.timer);
    if (l.ctl) l.ctl.abort();
    l.ctl = null; l.q = q;
    setBusy(true); setFailed(false);
    const go = () => {
      const ctl = new AbortController(), n = ++l.n;
      l.ctl = ctl;
      let answer: Promise<readonly Given[]>;
      try { answer = Promise.resolve(fn(q, { signal: ctl.signal })); } catch (err) { answer = Promise.reject(err instanceof Error ? err : new Error(String(err))); }
      answer.then((list) => {
        if (n !== l.n || ctl.signal.aborted) return;
        const got: readonly Given[] = Array.isArray(list) ? list : [];
        setLoaded(got); setBusy(false);
        // The first match, as typing does; with onCreate and no option of that label, the add row (GR106).
        const o = toOpts(got), t = fold(q.trim()), first = t ? o.findIndex((x) => !x.disabled) : -1;
        setActive(first < 0 && t && creatable && !props.loading && !o.some((x) => x.folded === t) ? o.length : first);
      },
        () => { if (n === l.n && !ctl.signal.aborted) { setFailed(true); setBusy(false); } });
    };
    if (wait > 0) l.timer = window.setTimeout(go, wait); else go();
  };
  React.useEffect(() => () => { const l = loader.current; window.clearTimeout(l.timer); if (l.ctl) l.ctl.abort(); }, []);
  const pause = typeof props.debounce === 'number' && props.debounce >= 0 ? props.debounce : typingPause;
  const loading = !!props.loading || busy;
  const one = (v: string | string[] | null | undefined) => (multi || typeof v !== 'string' ? null : v);
  // One own copy for both modes: a string or null, or the list with multiple.
  const [held, setHeld, controlled] = useControllable<string | string[] | null>(props.value, multi ? list(props.defaultValue) : one(props.defaultValue), 'Combobox', 'value');
  const value = multi ? null : one(held);
  const values = multi ? list(held) : [];
  const chosen = new Set(values);
  const selected = multi ? null : opts.find((o) => (free ? o.label === value : o.value === value)) || null;
  const pickedLabel = free ? value ?? '' : selected ? selected.label : value != null ? seen.get(value) ?? '' : '';
  // The field's text: inputValue when given (controlled), else its own. Every change goes through setText, which
  // tells onInputValueChange, so a controlled field follows picks, Escape and clearing as well as typing.
  const [textHeld, setOwnText] = useControllable<string>(props.inputValue, props.defaultInputValue ?? pickedLabel, 'Combobox', 'inputValue');
  const text = textHeld;
  // The text as last set (a handler can set it twice before a render), and the newest onInputValueChange.
  const textNowRef = useLatest(text);
  const toldRef = useLatest(props.onInputValueChange);
  const setText = (t: string) => {
    // The same text again queues nothing: a blur's "" waiting behind a new value from outside would otherwise land
    // after the render that put the value's label in the field.
    if (t === textNowRef.current) return;
    setOwnText(t);
    textNowRef.current = t;
    if (toldRef.current) toldRef.current(t);
  };
  // A new value's label replaces the text while rendering (below); onInputValueChange hears of it after the render.
  const [synced, setSynced] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (synced === null) return;
    setSynced(null);
    if (toldRef.current) toldRef.current(synced);
  }, [synced, toldRef]);
  const [typed, setTyped] = React.useState(false);   // false: show every option (just opened); true: filter by the text
  // Open: the open prop when given (controlled), else its own. Every change goes through setOpen, which tells
  // onOpenChange why; a disabled or read-only field never shows its list.
  const [openHeld, setOwnOpen] = useControllable(props.open, !!props.defaultOpen, 'Combobox', 'open');
  const open = !(rest.disabled || rest.readOnly) && !!openHeld;
  const openNowRef = useLatest(open);
  const askOpenRef = useLatest(props.onOpenChange);
  const setOpen = (v: boolean, reason: OpenChangeReason) => {
    setOwnOpen(v);
    if (v === openNowRef.current) return;
    openNowRef.current = v;
    if (askOpenRef.current) askOpenRef.current(v, { reason });
  };
  const [active, setActive] = React.useState(-1);    // index into opts
  const box = React.useRef<HTMLSpanElement | null>(null);
  const input = React.useRef<HTMLInputElement | null>(null);
  // A closed Dialog or Drawer keeps its fields on the page, hidden: the field has gone, so its load is called off.
  React.useEffect(() => {
    const d = input.current?.closest('dialog');
    if (!d) return;
    const stop = () => { const l = loader.current; window.clearTimeout(l.timer); if (l.ctl) l.ctl.abort(); setBusy(false); };
    d.addEventListener('close', stop);
    return () => d.removeEventListener('close', stop);
  }, []);
  const mergedRef = useMergedRef(ref, (n) => { input.current = n; nameRef(n); });
  const pop = React.useRef<HTMLDivElement | null>(null);
  const locked = !!rest.disabled || !!rest.readOnly;
  const showClear = !!props.clearable && (multi ? values.length > 0 : value != null) && !locked;
  const [name, setName] = React.useState('');   // the field's label, read from the page once the × shows
  React.useEffect(() => { if (showClear) setName(fieldName(input.current)); }, [showClear]);
  useFormReset(input, () => {
    if (controlled) return;
    const v = one(props.defaultValue), o = opts.find((x) => x.value === v);
    // With freeText the value is the text itself, an option's or not. An option loaded earlier keeps its label (seen).
    setHeld(multi ? list(props.defaultValue) : v); setText(free ? v ?? '' : o ? o.label : v != null ? seen.get(v) ?? '' : ''); setTyped(false); setOpen(false, 'api');
  });
  // Required, with text that picked nothing (the answer to it still on its way): the field isn't filled, though its
  // text box is, so the form isn't sent with nothing for it.
  const unpicked = !!rest.required && !multi && !free && value == null && text.trim() !== '' ? pickOne : '';
  useIsoLayoutEffect(() => { if (input.current) input.current.setCustomValidity(unpicked); }, [unpicked]);

  // A new value (or a new label for it) puts its label in the field, unless the person is typing. Done while
  // rendering, not in an effect, so the field never shows the old label for a frame.
  const label = pickedLabel;
  const [shownFor, setShownFor] = React.useState<[string | null, string]>([value, label]);
  if (shownFor[0] !== value || shownFor[1] !== label) {
    setShownFor([value, label]);
    if ((!open || !typed) && label !== text) { setOwnText(label); setSynced(label); }
  }

  const filter = props.loadOptions ? false : props.filter;
  const matches = React.useMemo(() => {
    if (!typed || filter === false) return opts;
    if (typeof filter === 'function') return opts.filter((o) => filter({ value: o.value, label: o.label }, text));
    const q = fold(text.trim());
    return opts.filter((o) => o.folded.includes(q));
  }, [opts, typed, filter, text]);
  // With onCreate, 'Add "text"' ends the list while the typed text isn't an option's label (any case or accents),
  // and not while options are loading: the answer may have it (185).
  const addText = text.trim();
  const adding: Opt | null = React.useMemo(() => {
    if (!creatable || !typed || !addText || loading) return null;
    const t = fold(addText);
    return opts.some((o) => o.folded === t) ? null : { value: '', label: '', i: opts.length, folded: '', add: addText };
  }, [creatable, typed, addText, loading, opts]);
  const cap = typeof props.limit === 'number' && props.limit >= 1 ? Math.floor(props.limit) : Infinity;
  const more = Math.max(0, matches.length - cap);
  const shown = React.useMemo(() => {
    const few = cap < matches.length ? matches.slice(0, cap) : matches;
    return adding ? few.concat(adding) : few;
  }, [matches, adding, cap]);
  // An option by its index: the options, then the add row.
  const byIndex = (i: number) => (adding && i === adding.i ? adding : opts[i]);
  // The enabled matches, which the arrow and Page keys move through. Only the rows in view are drawn (below), so a
  // list of thousands opens and narrows quickly, and each row's aria-posinset and aria-setsize count every match.
  const usable = React.useMemo(() => shown.filter((o) => !o.disabled), [shown]);

  const changed = props.onValueChange as ((v: string | null | string[]) => void) | undefined;
  const commit = (v: string | null) => {
    if (!controlled) setHeld(v);
    if (v !== value && changed) changed(v);
  };
  // With multiple: the new list of values, and what a screen reader hears (focus stays in the field, so it says
  // which tag was added or removed).
  const commitMany = (next: string[], said?: string) => {
    if (!controlled) setHeld(next);
    if (changed) changed(next);
    if (said) announce(said);
  };
  const labelOf = (v: string) => seen.get(v) ?? v;
  const remove = (v: string) => commitMany(values.filter((x) => x !== v), sds.labels.valueRemoved(labelOf(v)));
  const show = (to?: 'first' | 'last' | 'selected') => {
    if (locked) return;
    later.current = null;
    setOpen(true, 'trigger');
    if (loader.current.q !== '') load('', 0);   // opening lists what "" finds, unless that's what's loaded
    const list = opts.filter((o) => !o.disabled);
    const sel = selected && !selected.disabled ? selected.i : -1;
    setActive(to === 'last' ? (sel >= 0 ? sel : list.at(-1)?.i ?? -1) : to === 'first' ? (sel >= 0 ? sel : list[0]?.i ?? -1) : sel);
  };
  const hide = (reason: OpenChangeReason, revert = true) => {
    later.current = null;
    setOpen(false, reason); setActive(-1); setTyped(false);
    if (revert) setText(pickedLabel);
  };
  const pick = (o: Opt, reason: OpenChangeReason = 'select') => {
    if (o.disabled) return;
    later.current = null;
    if (free) { commit(o.label); setText(o.label); setOpen(false, reason); setActive(-1); setTyped(false); return; }
    if (o.add != null) {
      // The add row: the app adds the option, and the value it returns is picked, labeled with the text until the
      // option arrives in options.
      const made = props.onCreate ? props.onCreate(o.add) : undefined;
      if (typeof made !== 'string') { hide(reason, !multi); if (multi) setText(''); return; }
      const added = o.add;
      setSeen((m) => new Map(m).set(made, added));
      pick({ value: made, label: added, i: -1, folded: fold(added) }, reason);
      return;
    }
    if (multi) {
      // Toggles it and keeps the list open on it; the search text empties so the next pick starts from every option.
      // An option the add row made that's picked already stays picked.
      if (chosen.has(o.value)) { if (o.i >= 0) remove(o.value); }
      else commitMany(values.concat(o.value), sds.labels.valueAdded(o.label));
      setActive(o.i); setTyped(false);
      if (text) { setText(''); load('', 0); }
      return;
    }
    commit(o.value); setText(o.label); setOpen(false, reason); setActive(-1); setTyped(false);
  };
  // With multiple: a pasted list ("ana@x.com, budi@x.com", or a column copied from a sheet) picks every option whose
  // label or value it names, any case and accents, in one go and said once; what matches nothing stays in the field
  // to search or fix. Text without a comma, semicolon, tab or new line pastes as usual.
  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (rest.onPaste) rest.onPaste(e);
    if (!multi || e.defaultPrevented || locked) return;
    const pasted = e.clipboardData.getData('text');
    if (!/[,;\t\n]/.test(pasted)) return;
    const parts = pasted.split(/[,;\t\r\n]+/).map((t) => t.trim()).filter(Boolean);
    const next = values.slice(), added: string[] = [], left: string[] = [];
    for (const t of parts) {
      const f = fold(t), o = opts.find((x) => !x.disabled && x.add == null && (x.folded === f || fold(x.value) === f));
      if (!o) { left.push(t); continue; }
      if (next.indexOf(o.value) < 0) { next.push(o.value); added.push(o.label); }
    }
    if (!added.length) return;   // nothing matched: the browser pastes the text, to search or fix
    e.preventDefault();
    commitMany(next, sds.labels.valueAdded(added.join(', ')));
    setText(left.join(', '));
    if (left.length) { setTyped(true); load(left.join(', '), 0); }
  };
  // The one enabled option whose label is the typed text (any case and accents): leaving the field or Enter picks it.
  const exact = () => {
    const t = fold(text.trim());
    const same = typed && t ? opts.filter((o) => !o.disabled && o.folded === t) : [];
    return same.length === 1 ? same[0] : null;
  };
  const move = (by: number) => {
    if (!usable.length) return;
    const i = usable.findIndex((o) => o.i === active);
    const n = i < 0 ? (by > 0 ? 0 : usable.length - 1) : (i + by + usable.length) % usable.length;
    setActive(usable[n]?.i ?? -1);
  };

  // PageDown and PageUp move by what the list shows at once (about six options at 240px), stopping at the ends.
  const page = (dir: 1 | -1) => {
    if (!usable.length) return;
    const lb = listbox.current, row = lb && lb.querySelector<HTMLElement>('[role=option]');
    const h = row ? row.offsetHeight : 0;
    const by = h && lb ? Math.max(1, Math.floor((lb.clientHeight + GAP) / (h + GAP))) : 10;
    const i = usable.findIndex((o) => o.i === active);
    const n = i < 0 ? (dir > 0 ? 0 : usable.length - 1) : Math.min(usable.length - 1, Math.max(0, i + dir * by));
    setActive(usable[n]?.i ?? -1);
  };

  // Typed text whose options are still loading: Enter and leaving wait for the answer, sending the request at once
  // if the typing pause hasn't, so a fast typist's "bandung" is picked rather than emptied (GR106).
  const waiting = () => {
    if (!busy || !props.loadOptions || !typed || !text.trim()) return false;
    if (!loader.current.ctl) load(text, 0);
    return true;
  };
  // every render: it reads the answer just drawn (opts, exact, usable), and returns at once with nothing waiting.
  React.useEffect(() => {
    const why = later.current;
    if (!why || busy) return;
    later.current = null;
    // A failed load: leaving puts the picked label back as usual; after Enter the list stays open, saying so.
    if (failed) { if (why === 'blur') hide('blur'); return; }
    const x = exact();
    if (why === 'blur') { if (x) pick(x, 'blur'); else hide('blur'); return; }
    const o = x || usable[0];   // as Enter on a list that was there: the exact label, else the first match or the add row
    if (o) pick(o); else hide('select');
  });
  // Inline completion: the first suggestion that starts with the text fills in the rest, selected, and the new text
  // is returned. Never after a deletion (Backspace on "Jak" mustn't bring back "Jakarta"), or while composing.
  const complete = (el: HTMLInputElement, t: string) => {
    const head = fold(t);
    const o = inline && t ? opts.find((x) => !x.disabled && x.folded.startsWith(head) && fold(x.label.slice(0, t.length)) === head) : undefined;
    if (!o || o.label.length <= t.length) return t;
    // Set on the field now too: typing "a" over the selected "akarta" of "jakarta" leaves the text as it was, so
    // nothing renders and only this selects the rest again.
    const n = t.length;
    t = t + o.label.slice(n);
    select.current = [n, t.length];
    el.value = t;
    el.setSelectionRange(n, t.length);
    return t;
  };
  const onCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    if (rest.onCompositionEnd) rest.onCompositionEnd(e);
    if (!free || !inline) return;
    const el = e.currentTarget, t = complete(el, el.value);
    if (t !== text) { commit(t === '' ? null : t); setText(t); }
  };
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    later.current = null;
    let t = e.target.value;
    if (free) {
      // Not while an input method is composing (Japanese, Chinese, Korean): the text is still being chosen there, and
      // completing it would replace it under the IME. onCompositionEnd completes it once it's confirmed.
      const kind = (e.nativeEvent as InputEvent).inputType || '', composing = isComposing(e) || kind === 'insertCompositionText';
      if (!kind.startsWith('delete') && !composing) t = complete(e.target, t);
      commit(t === '' ? null : t);
    }
    setText(t); setTyped(true);
    if (!locked) setOpen(true, 'trigger');
    const q = fold(t.trim());
    const first = opts.find((o) => !o.disabled && (filter === false || (typeof filter === 'function' ? filter({ value: o.value, label: o.label }, t) : o.folded.includes(q))));
    // With freeText nothing is highlighted unless it is what's typed, so Enter keeps the text and sends the form.
    // No match: the add row (onCreate), so Enter adds the text.
    setActive(free ? (first && first.label === t ? first.i : -1) : t.trim() && first ? first.i : t.trim() && props.onCreate && !props.loadOptions && !props.loading && !opts.some((o) => o.folded === q) ? opts.length : -1);
    load(t, pause);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (rest.onKeyDown) rest.onKeyDown(e);
    if (e.defaultPrevented || locked || isComposing(e)) return;
    // With Ctrl or ⌘ the arrows and Page keys are the system's or the browser's (⌘+↓ ends the line, Ctrl+PageDown
    // switches tabs): leave them. Alt+↓ stays the popup's, as the combobox pattern asks (L8E35).
    if ((e.ctrlKey || e.metaKey) && /^(Arrow|Page)/.test(e.key)) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) show(e.altKey ? 'selected' : 'first'); else move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (!open) show('last'); else move(-1); }
    else if (e.key === 'Enter' && open && waiting()) { e.preventDefault(); later.current = 'select'; }
    else if (e.key === 'Enter' && open && free) { const o = byIndex(active); if (o && shown.includes(o)) { e.preventDefault(); pick(o); } else hide('select', false); }
    else if (e.key === 'Enter' && open) { e.preventDefault(); const o = byIndex(active); if (o && shown.includes(o)) pick(o); else { const x = exact() || adding; if (x) pick(x); else hide('select'); } }
    else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); hide('escape', !free); }
    else if ((e.key === 'PageDown' || e.key === 'PageUp') && open) { e.preventDefault(); page(e.key === 'PageDown' ? 1 : -1); }
    else if (e.key === 'Backspace' && multi && text === '') { const last = values.at(-1); if (last !== undefined) remove(last); }
  };
  const onBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (rest.onBlur) rest.onBlur(e);
    if (windowBlur(e)) return;   // switched windows: the typing goes on when they come back
    if (multi) { hide('blur'); return; }
    if (free) { hide('blur', false); return; }   // what's typed is the value already
    // Its answer still decides the pick (GR106), but the list closes now, so it doesn't sit over the next field (GR107).
    if (waiting()) { later.current = 'blur'; setOpen(false, 'blur'); return; }
    const x = exact();
    // Emptied: no value. The field shows it as cleared already; an app that keeps its value (a controlled one) puts
    // the value's label back in the render that follows, as any value from outside does.
    if (text.trim() === '' && value != null) { commit(null); setOpen(false, 'blur'); setActive(-1); setTyped(false); setText(''); setShownFor([null, '']); }
    else if (x) pick(x, 'blur');
    else hide('blur');
  };
  const clear = () => {
    if (multi) commitMany([]); else commit(null);
    setText(''); setTyped(false); setActive(-1);
    // Options loaded for the text just cleared would stay in the list: load them for no text, as a pick in multiple does.
    if (text) load('', 0);
    if (input.current) input.current.focus();
  };

  // While typing, how many options match is said once the typing stops, and so are "No results" and "Couldn't load"
  // (GR53): a role=status row inserted with its text already in it isn't read by VoiceOver or JAWS, so those rows
  // are plain text and the shared announcer says them, as it says the counts.
  const count = usable.length - (adding ? 1 : 0);
  const empty = typeof props.emptyText === 'string' ? props.emptyText : sds.labels.noResults;
  const moreText = more ? sds.labels.moreResults(more, displayNumber(more, locale)) : '';
  const said = failed ? sds.labels.loadFailed : shown.length === 0 ? empty : count ? sds.labels.resultsCount(count + more, displayNumber(count + more, locale)) + (moreText ? '. ' + moreText : '') : adding ? sds.labels.createOption(adding.add!) : moreText;   // shown ones all unavailable: still says more match
  React.useEffect(() => {
    if (!open || !typed || loading || !said) return;
    const t = setTimeout(() => announce(said), announcePause);
    return () => clearTimeout(t);
  }, [open, typed, loading, said, text]);

  // Opened by the app (defaultOpen or the open prop) rather than show(): list what "" finds, as show() does.
  const openedRef = useLatest(() => { if (!typed && loader.current.q !== '') load('', 0); });
  React.useEffect(() => { if (open) openedRef.current(); }, [open, openedRef]);

  // Place the list under the field, in the top layer, as wide as the field at least.
  // Closing: the options stay (inert) while the list fades out, as Menu's and DatePicker's do (GK1).
  const exit = useExit(open, pop), shownList = open || exit.leaving;
  useAnchoredLayer(open, pop, box, { placement: 'bottom-start', offsetVar: '--srp-combobox-offset', matchWidth: true });
  // The listbox scrolls, and draws only the rows in view and a few either side (useVirtual, as List's ListVirtualItems does);
  // its ::before and ::after stand in for the rest. The active row is always drawn, and scrolled into view.
  const listbox = React.useRef<HTMLDivElement | null>(null);
  // The rows: each shown option, and a heading before the first shown option of each group. slot: an option's row.
  const lay = React.useMemo(() => {
    const items: Array<{ n: number; g?: number; gl?: string }> = [], slot: number[] = [];
    let g: number | undefined;
    shown.forEach((o, n) => {
      if (o.g !== undefined && o.g !== g) items.push({ n: -1, g: o.g, gl: o.gl });
      g = o.g;
      slot.push(items.length);
      items.push({ n, g: o.g, gl: o.gl });
    });
    return { items, slot };
  }, [shown]);
  const win = useVirtual({ count: shownList ? lay.items.length : 0, estimate: ROW });
  const attach = win.ref;
  const setListbox = (n: HTMLDivElement | null) => { listbox.current = n; attach(n); };   // memoized by the compiler, on attach
  const at = active >= 0 ? shown.findIndex((o) => o.i === active) : -1;
  const toActiveRef = useLatest(() => { const s = lay.slot[at]; if (open && s !== undefined) win.scrollToIndex(s); });
  React.useEffect(() => toActiveRef.current(), [active, open, toActiveRef]);

  // Inline completion's added part, selected once the field shows it.
  const select = React.useRef<[number, number] | null>(null);
  // The completion is set while typing, and the field's value lands in whichever render follows. The ref is empty
  // on every other render, so then this does nothing and measures nothing.
  // every render: it can't know which render carries the completed value.
  React.useLayoutEffect(() => {
    const r = select.current, el = input.current;
    select.current = null;
    if (r && el && el.value.length >= r[1]) el.setSelectionRange(r[0], r[1]);
  });
  const left = asIcon(props.startIcon);
  const keep = (e: React.MouseEvent) => e.preventDefault();   // presses in the list and buttons keep focus in the field
  const listId = base + '-list';
  // Stable handlers for the memoised rows, reading the latest state through a ref.
  const latestRef = useLatest({ pick, byIndex });
  const onMove = setActive;   // stable already: a state setter
  const onPick = React.useCallback((i: number) => { const l = latestRef.current; const o = l.byIndex(i); if (o) l.pick(o); }, [latestRef]);
  const activeShown = at >= 0;
  // The typed text, marked in each option's label as the list narrows (185): only with the default filter, which
  // matches the same way (a custom filter or the server's results may match on something else).
  const mark = typed && filter === undefined ? text.trim() : '';
  const row = (n: number, top?: number) => {
    let o = shown[n];
    if (!o) return null;
    if (o.add != null) o = { ...o, label: sds.labels.createOption(o.add) };
    return <Row key={o.add != null ? '\u0000add' : o.value} o={o} id={base + '-opt-' + o.i} index={n} slot={lay.slot[n] ?? n} top={top} active={o.i === active} selected={o.add == null && (multi ? chosen.has(o.value) : free ? o.label === value : o.value === value)} size={shown.length} query={o.add != null ? '' : mark} onMove={onMove} onPick={onPick} />;
  };
  // The drawn rows, those of a group inside a role="group" named after it (the heading is drawn for the eye only,
  // and may be scrolled out of the drawn window while its options aren't).
  const rows: React.ReactNode[] = [];
  const inGroup = (key: string, g: number | undefined, gl: string | undefined, kids: React.ReactNode[]) =>
    g === undefined ? kids : [<div key={key} role="group" aria-label={gl} className="srp-combobox__group">{kids}</div>];
  if (shownList) {
    const a = lay.slot[at] ?? -1, out = a >= 0 && (a < win.start || a >= win.end);
    const lone = () => inGroup('ga', shown[at]?.g, shown[at]?.gl, [row(at, win.offsetOf(a))]);
    if (out && a < win.start) rows.push(...lone());
    let seg: React.ReactNode[] = [], g: number | undefined, gl: string | undefined;
    const flush = () => { if (seg.length) rows.push(...inGroup('g' + g, g, gl, seg)); seg = []; };
    for (let k = win.start; k < win.end; k++) {
      const it = lay.items[k];
      if (!it) continue;
      if (it.g !== g) { flush(); g = it.g; gl = it.gl; }
      seg.push(it.n >= 0 ? row(it.n) : <div key={'h' + it.g} data-index={k} role="presentation" aria-hidden className="srp-combobox__group-label">{it.gl}</div>);
    }
    flush();
    if (out && a >= win.end) rows.push(...lone());
  }
  const field = (
      <input {...rest} ref={mergedRef}
        type="text" role="combobox" aria-expanded={open} aria-controls={open ? listId : undefined} aria-autocomplete={inline ? 'both' : 'list'} aria-haspopup="listbox"
        aria-activedescendant={open && activeShown ? base + '-opt-' + active : undefined}
        autoComplete={rest.autoComplete || 'off'} autoCorrect="off" autoCapitalize={rest.autoCapitalize ?? 'off'} spellCheck={false} className="srp-input__field" value={text}
        // With multiple, the text is empty once tags are picked, so a native required blocked the form with tags in
        // it: the browser's check needs a tag or text, and screen readers still hear "required" (L8E18).
        required={multi && values.length ? false : rest.required} aria-required={rest['aria-required'] ?? (rest.required || undefined)}
        onChange={onChange} onCompositionEnd={onCompositionEnd} onKeyDown={onKeyDown} onBlur={onBlur} onPaste={onPaste}
        onClick={(e) => { if (rest.onClick) rest.onClick(e); if (!open) show('selected'); }} />
  );
  return (
    <span ref={box} className={cn('srp-input srp-combobox', multi && 'srp-combobox--multiple', 'srp-input--size-' + size, invalid && 'srp-input--invalid', rest.disabled && 'srp-input--disabled', rest.readOnly && !rest.disabled && 'srp-input--readonly', props.className)} data-invalid={invalid ? '' : undefined} data-disabled={rest.disabled ? '' : undefined} data-readonly={rest.readOnly && !rest.disabled ? '' : undefined}
      style={props.style} data-component="combobox" data-size={size} data-state={open ? 'open' : 'closed'} onMouseDown={(e) => pressFocuses(input)(e)}>
      {left != null && left !== false ? <span className="srp-input__icon srp-input__icon--start" aria-hidden>{left}</span> : null}
      {multi ? <span className="srp-combobox__values">
        {values.length ? <span className="srp-combobox__tags" onMouseDown={keep}>
          {values.map((v) => <Badge key={v} className="srp-combobox__tag" removeLabel={sds.labels.remove}
            onRemove={locked ? undefined : () => { remove(v); if (input.current) input.current.focus(); }}>{labelOf(v)}</Badge>)}
        </span> : null}
        {field}
      </span> : field}
      <span className="srp-input__actions">
        {showClear ? <InputAction tabIndex={-1} className="srp-combobox__button srp-combobox__clear" icon={icons.Close} label={props.clearLabel || sds.labels.clearValue(name || '')} onMouseDown={keep} onClick={clear} /> : null}
        <InputAction tabIndex={-1} className="srp-combobox__button srp-combobox__toggle" icon={icons.ExpandMore} label={props.toggleLabel || sds.labels.showOptions} aria-expanded={open} aria-controls={open ? listId : undefined}
          disabled={locked} onMouseDown={keep} onClick={() => { if (open) hide('trigger'); else show('selected'); if (input.current) input.current.focus(); }} />
      </span>
      <div ref={pop} className="srp-combobox__popup" {...{ popover: 'manual' }} hidden={!open || undefined} inert={!open || undefined} data-instant={exit.instant ? '' : undefined} onMouseDown={keep}>
        {loading ? <div className="srp-combobox__message" role="status"><LoaderRing size="sm" />{props.loadingText || sds.labels.loadingResults}</div> : null}
        <div ref={setListbox} id={listId} role="listbox" className="srp-combobox__listbox" style={win.before || win.after ? { '--srp-cbx-before': win.before + 'px', '--srp-cbx-after': win.after + 'px' } as React.CSSProperties : undefined} aria-multiselectable={multi || undefined} aria-labelledby={rest['aria-labelledby'] || (rest['aria-label'] ? undefined : fieldLabel)} aria-label={rest['aria-labelledby'] ? undefined : rest['aria-label']}>
          {/* Only while open (and fading out): a closed Combobox with thousands of options keeps none of them in the page. */}
          {shownList ? rows : null}
        </div>
        {more && !loading && !failed ? <div className="srp-combobox__message">{moreText}</div> : null}
        {!loading && failed ? <div className="srp-combobox__message">{sds.labels.loadFailed}</div> : null}
        {!loading && !failed && shown.length === 0 ? <div className="srp-combobox__message">{props.emptyText ?? sds.labels.noResults}</div> : null}
      </div>
      {props.name && multi ? values.map((v) => <input key={v} type="hidden" name={props.name} form={rest.form} value={v} disabled={rest.disabled} />) : null}
      {/* Nameless, so a submit sends nothing: it tells Form the name is a list, even with one or none chosen. */}
      {props.name && multi ? <input type="hidden" data-srp-list={props.name} form={rest.form} disabled={rest.disabled} /> : null}
      {props.name && !multi ? <input type="hidden" name={props.name} form={rest.form} value={value ?? ''} disabled={rest.disabled} /> : null}
    </span>
  );
}

/* Combobox: a text field with a list of options that narrows as you type: pick a country, an assignee, a
   project. Follows the ARIA combobox pattern: the field is role="combobox" (aria-expanded, aria-controls,
   aria-activedescendant) and focus stays in it while ArrowDown and ArrowUp move through a role="listbox" in the
   top layer. Enter or a click picks, Escape closes and puts back the picked label, and leaving the field does
   the same (emptying it clears the selection). Text that is exactly one option's label (any case or accents)
   picks that option on leaving the field. Only listed options can be picked. It uses Input's box and
   tokens: className and style go to the box; ref and every other prop to the <input>. With multiple, the picked
   options are tags (Badges with a remove button) before the text, the listbox is aria-multiselectable, and picking
   toggles an option and keeps the list open; the text is only for searching, so leaving the field empties it. */
/** A text field with a list of options that narrows as you type; picks one listed option. */
export const Combobox = /* @__PURE__ */ named('Combobox', ComboboxRender) as (<V extends string = string>(props: ComboboxProps<V> & React.RefAttributes<HTMLInputElement>) => React.ReactElement | null) & { displayName?: string };
