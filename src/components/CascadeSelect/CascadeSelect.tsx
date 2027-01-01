'use client';
import * as React from 'react';
import { ariaName } from '../../internal/ariaOn';
import { useControlSize } from '../../internal/controlSize';
import { cn, domId, isInvalid, omit, useMergedRef, useIsoLayoutEffect } from '../../internal/cn';
import { named } from '../../internal/component';
import { useLocale, useSettings } from '../../internal/provider';
import { displayNumber } from '../../internal/numbers';
import { useFieldControl } from '../../internal/field';
import { useFormReset } from '../../internal/useFormReset';
import { useAnchoredLayer } from '../../internal/useAnchoredLayer';
import { useExit } from '../../internal/useExit';
import { isComposing } from '../../internal/ime';
import { moveFocus } from '../../internal/lastInput';
import { useFocusBack } from '../../internal/focus';
import { activeIn } from '../../internal/root';
import { PickerButton, PickerValidity } from '../../internal/pickerButton';
import { typeahead, type Typed } from '../../internal/typeahead';
import { Icon } from '../Icon/Icon';
import * as icons from '../../material/builtin';
import { en as words } from './labels';
import { TruncatedText } from '../TruncatedText/TruncatedText';
import { useControllable } from '../../internal/controllable';
import { useRequired } from '../../internal/required';
import { isRtl } from '../../internal/position';
import { ClearButton } from '../../internal/clearButton';

/** One choice in a CascadeSelect, with the choices under it. */
export interface CascadeOption {
  /** What it submits and what value holds. Unique among its siblings. */
  value: string;
  /** What people read. */
  label: string;
  /** The choices under it. Leave it out, with loadOptions, to load them when it's opened; an empty list makes it a last step. */
  children?: CascadeOption[] | undefined;
  /** It has nothing under it, even with loadOptions. */
  isLeaf?: boolean | undefined;
  /** Can't be chosen. */
  disabled?: boolean | undefined;
}

export interface CascadeSelectProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange' | 'children' | 'type'> {
  /** The first column's choices, with their children. */
  options: CascadeOption[];
  /** The chosen path, as values from the first column down (controlled). */
  value?: string[] | undefined;
  /** The path it starts with (uncontrolled). */
  defaultValue?: string[] | undefined;
  /** Called with the new path and its options when a choice is made; with [] when a clearable one is cleared. */
  onValueChange?: ((value: string[], details: { options: CascadeOption[] }) => void) | undefined;
  /** Loads the children of the last option of path, when it has none yet: return them (a promise). */
  loadOptions?: ((path: CascadeOption[]) => Promise<CascadeOption[]>) | undefined;
  /** Each column's name, from the first: ["Provinsi", "Kabupaten/Kota", "Kecamatan"]. Default: "Level 1", "Level 2"… */
  levels?: string[] | undefined;
  /** Lets a choice that has children be chosen too (Enter on it), not only a last step. Default: false. */
  selectParents?: boolean | undefined;
  /** Shows a × that goes back to the placeholder once a path is chosen. Not while it's disabled or read-only. Default: false. */
  clearable?: boolean | undefined;
  /** Shown on the button with nothing chosen. Default: "Choose…". */
  placeholder?: string | undefined;
  /** 'sm', 'md' (default) or 'lg', at the control heights 24, 32 and 44px. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** A danger outline, and aria-invalid. In a Field with an error, it's set for you. */
  invalid?: boolean | undefined;
  /** A path must be chosen: aria-required on the button, and a form isn't sent without one (the button is marked
   *  invalid and takes focus). In a required Field, aria-required is set for you. */
  required?: boolean | undefined;
  /** Shows the chosen path without letting it change: focusable and read out (aria-readonly), and a form still sends the value, unlike disabled. It doesn't open. */
  readOnly?: boolean | undefined;
  /** Submits the last value of the path with a form, under this name. */
  name?: string | undefined;
  /** Whether the panel is open (controlled). Use with onOpenChange. */
  open?: boolean | undefined;
  /** Whether the panel is open at first (uncontrolled). Default: false. */
  defaultOpen?: boolean | undefined;
  /** Called when the panel asks to open or close, with why: 'trigger' (the button or ArrowDown/ArrowUp on it),
   *  'select' (a choice was made), 'escape', 'outside' (a click outside), 'blur' (focus moved outside) or 'reset' (the form was reset). */
  onOpenChange?: ((open: boolean, details: { reason: 'trigger' | 'select' | 'escape' | 'outside' | 'blur' | 'reset' }) => void) | undefined;
}

type Loaded = Map<string, CascadeOption[] | 'loading' | 'failed'>;
const keyOf = (values: string[]) => JSON.stringify(values);

function CascadeSelectRender({ ref, ...props }: CascadeSelectProps & React.RefAttributes<HTMLButtonElement>) {
  props = useFieldControl(props);
  const sds = useSettings(words), L = sds.labels, locale = useLocale();
  const rest = omit(props, { options: 1, value: 1, defaultValue: 1, onValueChange: 1, loadOptions: 1, levels: 1, selectParents: 1, placeholder: 1, size: 1, invalid: 1, required: 1, name: 1, open: 1, defaultOpen: 1, onOpenChange: 1, className: 1, style: 1, form: 1, disabled: 1, readOnly: 1, clearable: 1 } as const);
  const base = domId('srp-cs', React.useId());
  const sized = useControlSize(props.size);
  const size = (sized === 'sm' || sized === 'lg' ? sized : 'md');
  const invalid = isInvalid(props.invalid, props['aria-invalid']);
  const disabled = !!props.disabled, readOnly = !disabled && (!!props.readOnly || props['aria-readonly'] === true || props['aria-readonly'] === 'true');
  const [value, setOwn, controlled] = useControllable<string[]>(props.value, props.defaultValue || [], 'CascadeSelect', 'value');
  const [loaded, setLoaded] = React.useState<Loaded>(() => new Map());
  // Options chosen before, kept so a path whose children were loaded still reads in words.
  const [known, setKnown] = React.useState<CascadeOption[]>([]);
  const [heldOpen, setOwnOpen, openControlled] = useControllable(props.open, !!props.defaultOpen, 'CascadeSelect', 'open');
  const open = !disabled && !readOnly && heldOpen;
  // Disabled or read-only while open closes it for good, so turning that off again doesn't open it by itself.
  if ((disabled || readOnly) && heldOpen && !openControlled) setOwnOpen(false);
  type Reason = 'trigger' | 'select' | 'escape' | 'outside' | 'blur' | 'reset';
  const setOpen = (next: boolean, reason: Reason) => {
    if (next === open) return;
    if (!openControlled) setOwnOpen(next);
    if (props.onOpenChange) props.onOpenChange(next, { reason });
  };
  // The path being looked at while open (the highlighted option in each column), and the focused column.
  const [path, setPath] = React.useState<string[]>(value);
  const [col, setCol] = React.useState(Math.max(0, value.length - 1));
  const button = React.useRef<HTMLButtonElement | null>(null);
  const required = !!props.required;
  const { missing, onInvalid, reset: unmark } = useRequired(value.length > 0, () => button.current?.focus());
  const panel = React.useRef<HTMLDivElement | null>(null);
  const hidden = React.useRef<HTMLInputElement | null>(null);
  const typed = React.useRef<Typed>({ text: '', at: 0 });
  const rtl = () => !!button.current && isRtl(button.current);
  // The hint names the arrow that opens a column, which flips right to left: read from the page once it opens.
  const [openRtl, setOpenRtl] = React.useState(false);
  useIsoLayoutEffect(() => { if (open) setOpenRtl(rtl()); }, [open]);

  const childrenOf = (o: CascadeOption | null, at: string[]): CascadeOption[] | 'loading' | 'failed' | null => {
    if (!o) return props.options || [];
    if (o.children) return o.children;
    if (o.isLeaf || !props.loadOptions) return null;
    return loaded.get(keyOf(at)) || null;
  };
  // With loadOptions, more until its children have loaded as none: then it's a last step, as children={[]} is.
  const hasMore = (o: CascadeOption, at: string[]) => { if (o.isLeaf) return false; if (o.children) return o.children.length > 0; const l = loaded.get(keyOf(at)); return !!props.loadOptions && (!Array.isArray(l) || l.length > 0); };
  // The columns for a path: the first column, then the children of each option on it.
  const columnsFor = (p: string[]) => {
    const cols: { options: CascadeOption[] | 'loading' | 'failed'; chosen: CascadeOption | null }[] = [];
    let list: ReturnType<typeof childrenOf> = childrenOf(null, []);
    for (let i = 0; list; i++) {
      const at = p[i];
      const chosen = Array.isArray(list) ? list.find((o) => o.value === at) || null : null;
      cols.push({ options: list, chosen });
      if (!chosen) break;
      list = childrenOf(chosen, p.slice(0, i + 1));
      if (Array.isArray(list) && !list.length) break;   // children that loaded as none: no empty column
    }
    return cols;
  };
  const optionsOf = (p: string[]) => {
    const out: CascadeOption[] = [];
    for (const c of columnsFor(p)) if (c.chosen) out.push(c.chosen);
    return out;
  };
  const columns = columnsFor(open ? path : value);

  const load = (p: string[]) => {
    const opts = optionsOf(p), last = opts[opts.length - 1];
    // Only once every step of the path is known: before that, a deeper path would load the wrong option's children.
    if (!props.loadOptions || !last || opts.length !== p.length || last.children || last.isLeaf || (loaded.has(keyOf(p)) && loaded.get(keyOf(p)) !== 'failed')) return;
    setLoaded((m) => new Map(m).set(keyOf(p), 'loading'));
    props.loadOptions(opts).then((kids) => setLoaded((m) => new Map(m).set(keyOf(p), kids)), () => setLoaded((m) => new Map(m).set(keyOf(p), 'failed')));
  };

  // A value set from outside (a saved one in an edit form): its deeper levels are loaded without opening, a level at
  // a time, so the button reads it in words. A load that failed isn't tried again until the panel opens.
  // every render: each level that arrives lets the next one load, and load() itself skips what's loaded or loading.
  React.useEffect(() => {
    if (!props.loadOptions) return;
    for (let i = 1; i < value.length; i++) { const p = value.slice(0, i); if (!loaded.has(keyOf(p))) load(p); }
  });
  // The value in words: from the options, or from the ones chosen before (loaded children), or the values themselves.
  const chosenLabels = value.map((v, i) => {
    const o = optionsOf(value)[i] || known.find((k, j) => j === i && k.value === v);
    return o ? o.label : v;
  });

  const choose = (p: string[]) => {
    const opts = optionsOf(p);
    setKnown(opts);
    // The path already chosen, confirmed again, closes the popup without a change to report (as PeriodPicker and TimePicker).
    const same = p.length === value.length && p.every((v, i) => v === value[i]);
    if (!same && !controlled) setOwn(p);
    if (!same && props.onValueChange) props.onValueChange(p, { options: opts });
    close(true, 'select');
  };
  const clear = () => {
    if (!controlled) setOwn([]);
    if (props.onValueChange) props.onValueChange([], { options: [] });
    button.current?.focus();
  };
  const showClear = !!props.clearable && value.length > 0 && !disabled && !readOnly;
  const focusBack = useFocusBack(open, openControlled, () => button.current, () => panel.current);
  const close = (focus: boolean, reason: Reason) => { setOpen(false, reason); focusBack(focus); };
  // The dialog is named as the field is: its aria-label, else its <label>'s text (a Field's), read when it opens.
  const [dialogName, setDialogName] = React.useState('');
  const show = () => { if (!disabled && !readOnly) setOpen(true, 'trigger'); };
  // Each time it opens: the chosen path highlighted, its column focused, the columns on it loaded, the dialog named.
  const focusCol = React.useRef<number | null>(null);
  // Open on arrival (defaultOpen) isn't an opening: focus stays where it is. Kept across StrictMode's second run of
  // the effect, which a flag flipped by the first run wasn't.
  const was = React.useRef(open);
  useIsoLayoutEffect(() => {
    const opening = open && !was.current;
    was.current = open;
    if (!open) return;
    const b = button.current, label = b && b.labels && b.labels[0];
    setDialogName(ariaName(props['aria-label']) || (label && label.textContent) || (props.levels && props.levels[0]) || L.cascadePlaceholder);
    const start = value.slice(), c = Math.max(0, start.length - 1);
    setPath(start); setCol(c);
    if (opening) focusCol.current = c;
    start.forEach((_, i) => load(start.slice(0, i + 1)));
  }, [open]);
  useFormReset(hidden, () => { if (!controlled) setOwn(props.defaultValue || []); unmark(); setOpen(false, 'reset'); }, props.form);
  const exit = useExit(open, panel);
  useAnchoredLayer(open, panel, button, { placement: 'bottom-start', offsetVar: '--srp-cs-offset', onOutside: () => close(false, 'outside'), onFocusOutside: () => close(false, 'blur'), inside: button });

  // Focus follows the focused column's open option (or its first). A column still loading, or that failed, has
  // no list: focus waits on its Back button, which is the one control a narrow screen shows then (else it would fall
  // to the page), and goes into the list once it arrives. Children that loaded as none take the column away: focus
  // goes back to the column before.
  // every render: a key or a load that moves focus sets focusCol, and the column it names is in this render's panel.
  React.useEffect(() => {
    if (!open || focusCol.current == null || !panel.current) return;
    const cols = panel.current.querySelectorAll<HTMLElement>(':scope > .srp-cascade-select__column');
    if (focusCol.current > cols.length - 1) focusCol.current = cols.length - 1;
    const column = cols[focusCol.current], list = column && column.querySelector<HTMLElement>('[role=listbox]');
    if (!list) { const back = column && column.querySelector<HTMLElement>('.srp-cascade-select__back'); if (back && back.getClientRects().length) moveFocus(back, { preventScroll: true }); return; }
    const target = list.querySelector<HTMLElement>("[role=option][tabindex='0']") || list;
    moveFocus(target, { preventScroll: true });
    // A column a narrow screen hides until this render's state lands (reopened on a shorter path) takes no focus:
    // asked again on the next render.
    if (activeIn(target) !== target) return;
    if (typeof target.scrollIntoView === 'function') target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    focusCol.current = null;
  });

  const pick = (c: number, o: CascadeOption, viaKey: boolean) => {
    if (o.disabled) return;
    const next = path.slice(0, c).concat(o.value);
    // A last step is chosen at once; with selectParents, a second click on a highlighted parent chooses it too.
    if (!hasMore(o, next) || (props.selectParents && path[c] === o.value && path.length === c + 1)) { choose(next); return; }
    setPath(next);
    load(next);
    if (!viaKey) { setCol(c + 1); focusCol.current = c + 1; }
  };
  const onKeyDown = (c: number, list: CascadeOption[]) => (e: React.KeyboardEvent<HTMLElement>) => {
    // With Alt, Ctrl or ⌘ the arrows, Home and End are the browser's or the system's (Alt+← goes back a page).
    if (e.defaultPrevented || isComposing(e) || ((e.altKey || e.ctrlKey || e.metaKey) && e.key !== 'Escape' && e.key !== 'Tab')) return;
    const k = e.key, into = rtl() ? 'ArrowLeft' : 'ArrowRight', back = rtl() ? 'ArrowRight' : 'ArrowLeft';
    const enabled = list.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
    const at = list.findIndex((o) => o.value === path[c]);
    // Nothing opened in the column yet: the option with focus (its first) is the one the keys act on.
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>('[role=option]') : null, here = at < 0 && el ? Number(el.dataset.index) : at;
    const go = (i: number) => {
      if (i < 0 || !list[i]) return;
      const next = path.slice(0, c).concat(list[i].value);
      setPath(next); setCol(c); focusCol.current = c;
    };
    // Into the option's column, on its first item.
    const openInto = (o: CascadeOption) => {
      const p = path.slice(0, c).concat(o.value), kids = childrenOf(o, p), first = Array.isArray(kids) ? kids.find((x) => !x.disabled) : undefined;
      load(p); setPath(first ? p.concat(first.value) : p); setCol(c + 1); focusCol.current = c + 1;
    };
    if (k === 'ArrowDown') go(enabled.find((i) => i > here) ?? -1);
    else if (k === 'ArrowUp') go([...enabled].reverse().find((i) => i < at) ?? (at < 0 ? enabled[enabled.length - 1] ?? -1 : -1));
    else if (k === 'Home') go(enabled[0] ?? -1);
    else if (k === 'End') go(enabled[enabled.length - 1] ?? -1);
    else if (k === into) {
      const o = list[here];
      if (!o || o.disabled || !hasMore(o, path.slice(0, c).concat(o.value))) return;
      openInto(o);
    } else if (k === back) { if (c > 0) { setPath(path.slice(0, c)); setCol(c - 1); focusCol.current = c - 1; } }
    else if (k === 'Enter' || k === ' ') {
      const o = list[here];
      if (!o || o.disabled) return;
      const p = path.slice(0, c).concat(o.value);
      if (!hasMore(o, p) || props.selectParents) choose(p);
      else openInto(o);
    } else if (k === 'Escape') { e.stopPropagation(); close(true, 'escape'); }
    else if (k === 'Tab') return;
    else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      go(typeahead(typed.current, k, list.map((o) => (o.disabled ? '' : o.label)), here));
    } else return;
    e.preventDefault();
  };

  const labelFor = (c: number) => (props.levels && props.levels[c]) || L.cascadeLevel(c + 1, displayNumber(c + 1, locale));
  const empty = !value.length;
  // The chosen path stays marked while another one is looked at, until a new choice: its first step always, a deeper
  // one while the steps before it are the ones open.
  const chosenAt = (c: number, o: CascadeOption) => value[c] === o.value && value.slice(0, c).every((v, i) => path[i] === v);
  // The option Tab reaches in a column: the open one, else the first that can be picked.
  const stop = (c: number, list: CascadeOption[]) => { const i = list.findIndex((o) => o.value === path[c]); return i < 0 ? list.findIndex((o) => !o.disabled) : i; };
  const mergedRef = useMergedRef(ref, (n) => { button.current = n; });
  return (
    <div className={cn('srp-cascade-select', 'srp-cascade-select--size-' + size, (invalid || missing) && 'srp-cascade-select--invalid', disabled && 'srp-cascade-select--disabled', readOnly && 'srp-cascade-select--readonly', open && 'srp-cascade-select--open', props.className)} data-invalid={(invalid || missing) ? '' : undefined} data-disabled={disabled ? '' : undefined} data-readonly={readOnly ? '' : undefined} style={props.style} data-clearable={showClear ? '' : undefined} data-component="cascade-select" data-state={open ? 'open' : 'closed'}>
      <PickerButton {...rest} block="srp-cascade-select" buttonRef={mergedRef} open={open} panelId={base + '-panel'} invalid={invalid || missing} required={required} readOnly={readOnly} disabled={disabled} onOpen={show} onClose={() => close(false, 'trigger')}>
        <TruncatedText className={cn('srp-cascade-select__value', empty && 'srp-cascade-select__value--empty')} data-empty={empty ? '' : undefined} dir="auto">{empty ? props.placeholder ?? L.cascadePlaceholder : L.cascadePath(chosenLabels)}</TruncatedText>
        <Icon icon={icons.ExpandMore} className="srp-cascade-select__chevron" />
      </PickerButton>
      {showClear ? <span className="srp-cascade-select__clear"><ClearButton field={button} tabStop onClear={clear} /></span> : null}
      {props.name ? <input ref={hidden} type="hidden" name={props.name} form={props.form} value={value[value.length - 1] || ''} disabled={disabled} /> : <input ref={hidden} type="hidden" disabled />}
      <PickerValidity block="srp-cascade-select" required={required} filled={value.length > 0} disabled={disabled || readOnly} form={props.form} onInvalid={onInvalid} />
      <span id={base + '-more'} hidden>{L.cascadeHasMore(open && openRtl)}</span>
      <div ref={panel} id={base + '-panel'} role="dialog" aria-labelledby={props['aria-labelledby']} aria-label={props['aria-labelledby'] ? undefined : dialogName}
        {...{ popover: 'manual' }} hidden={!open || undefined} inert={!open || undefined} data-instant={exit.instant ? '' : undefined} className="srp-cascade-select__panel">
        {open || exit.leaving ? columns.map((column, c) => (
          <div key={c} className="srp-cascade-select__column" data-active={c === Math.min(col, columns.length - 1) ? '' : undefined}>
            <div className="srp-cascade-select__level">
              {c > 0 ? <button type="button" className="srp-cascade-select__back" tabIndex={-1} aria-label={L.cascadeBack}
                onKeyDown={(e) => { if (e.key === 'Escape' && !e.defaultPrevented && !isComposing(e) && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); e.stopPropagation(); close(true, 'escape'); } }} onClick={() => { setPath(path.slice(0, c)); setCol(c - 1); focusCol.current = c - 1; }}><Icon icon={icons.ChevronLeft} /></button> : null}
              {/* The level's text alone names the listbox: the Back button beside it isn't part of the name. */}
              <span id={base + '-level-' + c}>{labelFor(c)}</span>
            </div>
            {Array.isArray(column.options) ? (
              <div role="listbox" className="srp-cascade-select__list" aria-labelledby={base + '-level-' + c} tabIndex={stop(c, column.options) < 0 ? 0 : -1}
                onKeyDown={onKeyDown(c, column.options)} onFocus={() => setCol(c)}
                onClick={(e) => { const el = e.target instanceof Element ? e.target.closest<HTMLElement>('[role=option]') : null, o = el && Array.isArray(column.options) ? column.options[Number(el.dataset.index)] : null; if (o) { setCol(c); pick(c, o, false); } }}>
                {column.options.length ? column.options.map((o, i) => {
                  const on = path[c] === o.value, chosen = chosenAt(c, o), more = hasMore(o, path.slice(0, c).concat(o.value));
                  return (
                    <div key={o.value} role="option" id={base + '-' + c + '-' + o.value} className={cn('srp-cascade-select__option', on && 'srp-cascade-select__option--on')} aria-selected={chosen} aria-disabled={o.disabled || undefined}
                      aria-describedby={more ? base + '-more' : undefined} tabIndex={i === stop(c, column.options as CascadeOption[]) ? 0 : -1} dir="auto" data-index={i}>
                      <span className="srp-cascade-select__label">{o.label}</span>
                      {more ? <Icon icon={icons.ChevronRight} className="srp-cascade-select__more" /> : (chosen && value.length === c + 1 ? <Icon icon={icons.Check} className="srp-cascade-select__check" /> : null)}
                    </div>
                  );
                }) : <div className="srp-cascade-select__note">{L.cascadeEmpty}</div>}
              </div>
            ) : (
              <div className="srp-cascade-select__note" role="status" aria-live="polite" aria-busy={column.options === 'loading' || undefined}>{column.options === 'loading' ? L.cascadeLoading : L.cascadeFailed}</div>
            )}
          </div>
        )) : null}
      </div>
    </div>
  );
}

/* CascadeSelect: a button (role="combobox", so a Field's label, error and required reach it) that opens a dialog of
   side-by-side listboxes, one per level: picking in one shows its children in the next. Up and Down move in a column,
   Right (Left in right-to-left) goes into the children, Left goes back, Home and End, letters jump; Enter or a click
   on a last step chooses the path and closes it, Escape closes it without a change. Children can load when an option
   is opened (loadOptions). Narrower than three columns, it shows one column at a time with a Back button. */
/** A choice made through a hierarchy, such as Provinsi › Kabupaten/Kota › Kecamatan, in side-by-side columns.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const CascadeSelect = /* @__PURE__ */ named('CascadeSelect', CascadeSelectRender);
