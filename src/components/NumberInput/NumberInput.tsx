'use client';
import * as React from 'react';
import { useControllable } from '../../internal/controllable';
import { useControlSize } from '../../internal/controlSize';
import { useIsoLayoutEffect, useLatest, useMergedRef, cn, domId, isInvalid, omit, oneOf, SIZES } from '../../internal/cn';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { pressFocuses, useAffixes } from '../../internal/affix';
import { Icon } from '../Icon/Icon';
import { asIcon } from '../Icon/asIcon';
import type { InputProps } from '../Input/Input';
import { named } from '../../internal/component';
import { useFieldControl } from '../../internal/field';
import { isComposing } from '../../internal/ime';
import { formatNumber, parseNumber } from '../../internal/numbers';
import { gridPlaces, roundTo } from '../../internal/step';
import { useLocale, useOwnLang, useSettings } from '../../internal/provider';
import { minorDigits, pinCurrencyDigits } from '../../internal/currency';
import { useFormReset } from '../../internal/useFormReset';
import { reject } from '../../internal/rejectInput';
import * as icons from '../../material/builtin';
import { en as NumberInputWords } from './labels';
import { en as DatePickerWords } from '../DatePicker/labels';
import { windowBlur } from '../../internal/focus';
import { warnOnce } from '../../internal/warn';
import { holdDelay, holdRepeat } from '../../internal/timing';
import { ownDigits } from '../../internal/digits';
import { ClearButton } from '../../internal/clearButton';
// This component's words and the ones it shares with DatePicker.
const words = /* @__PURE__ */ Object.assign({}, NumberInputWords, DatePickerWords);

export interface NumberInputProps extends Omit<InputProps, 'type' | 'actions' | 'showCount' | 'value' | 'defaultValue' | 'endIcon' | 'min' | 'max' | 'step'> {
  /** The number (controlled), or null when the field is empty. Use with onValueChange. */
  value?: number | null | undefined;
  /** The number at first (uncontrolled). */
  defaultValue?: number | null | undefined;
  /** Called with the new number, or null when emptied: as people type (numbers within min..max), on blur (clamped), and from the arrow keys and buttons. */
  onValueChange?: ((value: number | null) => void) | undefined;
  /** Called when typed text isn't kept as it is, with the text and why: "range" when a number outside min..max is
      brought back within them (on blur or Enter), so a form can say "Quantity was reduced to 100"; "unreadable" when
      the text isn't a number and the previous one comes back, which is also said to screen readers. */
  onInvalidInput?: ((text: string, reason: 'range' | 'unreadable') => void) | undefined;
  /** 'field' (default): the usual box. 'display': the amount is the page's main figure, large over a single line with no
      box and no − and +, for a transfer, a top-up or a donation. */
  variant?: 'field' | 'display' | undefined;
  /** The smallest allowed number. The field snaps to it when it loses focus. */
  min?: number | undefined;
  /** The largest allowed number. */
  max?: number | undefined;
  /** How much the arrow keys and buttons change it. Default: 1. Its decimals set how many the value keeps (step 0.25: two). */
  step?: number | undefined;
  /** How many steps PageUp, PageDown and Shift with an arrow move. Default: 10. */
  largeStep?: number | undefined;
  /** Shows the − and + buttons: both at the end (true), or − at the start and + at the end with the number centered
      between them ("split"), for a quantity. Default: true. */
  steppers?: boolean | 'split' | undefined;
  /** Shows a × that empties the field once something is in it, and puts focus in it; onValueChange gets null. Not while it's disabled or read-only. Default: false. */
  clearable?: boolean | undefined;
  /** The buttons' names. Default: "Decrease" and "Increase". */
  decrementLabel?: string | undefined;
  /** The increase button's name. Default: "Increase". */
  incrementLabel?: string | undefined;
  /** The locale whose decimal and group marks are read and written ("1.500,25" in id-ID). Default: the nearest SerupaProvider's locale, else the browser's. */
  locale?: string | undefined;
  /** How the number is shown, as Intl.NumberFormat options: `{ style: "currency", currency: "IDR" }`, `{ useGrouping: true }`,
      or the percent style (the value is the fraction: 0.15 shows 15%). Default: no grouping and every decimal the value has. */
  formatOptions?: Intl.NumberFormatOptions | undefined;
  /** The digits the value is written in. Default: the locale's own, as other components write numbers (١٬٢٥٠ in ar-EG,
      ۱۲۵۰ in fa-IR); "latn" for Latin digits. Typed digits are read in any script either way. */
  numberingSystem?: string | undefined;
  /** An ISO 4217 code ("IDR", "USD", "JPY"): shows the amount as money, with the symbol where the locale puts it, and keeps
      the currency's decimals (19.99, not 20). Short for formatOptions { style: "currency", currency }; formatOptions still wins. */
  currency?: string | undefined;
  /** With currency: value, defaultValue, onValueChange, min, max and step are whole minor units (cents), so 1999 is
      $19.99 and ¥1999 is ¥1,999. Store money this way to avoid floating-point sums. */
  minorUnits?: boolean | undefined;
}

// Format options back from their JSON key, so a memo can depend on the options by value.
const keyed = (key: string) => (key ? (JSON.parse(key) as Intl.NumberFormatOptions) : undefined);

function NumberInputRender({ ref, ...props }: NumberInputProps & React.RefAttributes<HTMLInputElement>) {
  const nameRef = useNameCheck('NumberInput', NAME_HOW.field);   // warns when it has no accessible name
  props = useFieldControl(props);   // the props a surrounding Field hands it, at any depth
  const sds = useSettings(words);
  // The callbacks read once: called through props, they could change props (and the options) for the compiler.
  const { onValueChange, onInvalidInput } = props;
  const rest = omit(props, { size: 1, variant: 1, invalid: 1, startIcon: 1, prefix: 1, suffix: 1, className: 1, style: 1, value: 1, defaultValue: 1, onValueChange: 1, onInvalidInput: 1, min: 1, max: 1, step: 1, largeStep: 1, steppers: 1, clearable: 1, decrementLabel: 1, incrementLabel: 1, locale: 1, formatOptions: 1, numberingSystem: 1, currency: 1, minorUnits: 1 } as const);
  const size = oneOf(SIZES, useControlSize(props.size), 'md');
  const invalid = isInvalid(props.invalid, rest['aria-invalid']);
  // Without a locale from the prop or a provider: en-US on the server and while hydrating, then the browser's.
  const locale = useLocale(props.locale), lang = useOwnLang(props.locale);
  // A currency's decimals are pinned (pinCurrencyDigits), so the server and every browser write the same amount.
  const given: Intl.NumberFormatOptions | undefined = props.currency ? { style: 'currency', currency: props.currency, ...props.formatOptions } : props.formatOptions;
  const formatOptions = given && pinCurrencyDigits(given);
  // With minorUnits, the props are whole cents (1999) and the field works in the currency's units (19.99).
  const minor = !!(props.minorUnits && formatOptions?.style === 'currency' && formatOptions.currency);
  const factor = minor ? 10 ** minorDigits(formatOptions.currency!) : 1;
  // Out as whole minor units for every currency, yen (no minor digits) too: a typed 2.5 is 3, as the field shows (GR154).
  const out = (n: number) => (minor ? Math.round(n * factor) : n);
  // NaN (Number() of an empty answer) and Infinity (a division by zero) are no number, as null is. A number as text
  // ("9", as a Form's draft gives an answer back) is that number.
  const major = (v: unknown) => { const n = typeof v === 'string' && v.trim() ? Number(v) : v; return typeof n !== 'number' || !Number.isFinite(n) ? null : factor === 1 ? n : n / factor; };
  // A percent's value is the fraction (0.15 shows 15%), so without a step it moves one percent, not 100% (GR175).
  const rawStep = Number(props.step), rawLarge = Number(props.largeStep);
  const step = Number.isFinite(rawStep) && rawStep > 0 ? rawStep / factor : formatOptions?.style === 'percent' ? 0.01 : 1;
  const large = Number.isFinite(rawLarge) && rawLarge > 0 ? rawLarge : 10;
  const min = props.min != null && isFinite(props.min) ? (major(props.min) as number) : undefined;
  const max = props.max != null && isFinite(props.max) ? (major(props.max) as number) : undefined;
  // min above max: no value can be entered, and assistive tech hears a range that runs backwards (GR161).
  if (process.env.NODE_ENV !== 'production' && min != null && max != null && min > max) warnOnce('number-range', `NumberInput: min (${props.min}) is above max (${props.max}), so no value fits. Swap them, or check where they come from.`);
  // Money keeps the decimals it's shown with (19.99 with a step of 1), so what people see is the value. A percent keeps
  // the ones it's shown with too, two more as a fraction: 12.5% with one decimal is 0.125 (GR175).
  // formatOptions by value: the memos read the options back from their key (keyed), so an inline object doesn't redo them.
  // String() marks the key as a plain string for the React Compiler, which can't tell what JSON.stringify returns.
  const optionsKey = String(formatOptions ? JSON.stringify(formatOptions) : '');
  const shownPlaces = React.useMemo(() => { const o = keyed(optionsKey); const shown = o?.style === 'currency' || o?.style === 'percent' ? new Intl.NumberFormat(locale, o).resolvedOptions().maximumFractionDigits ?? 0 : 0;
    return o?.style === 'percent' ? shown + 2 : shown; },
    [locale, optionsKey]);
  const places = Math.max(gridPlaces(min, step), shownPlaces);
  // What the shown number is multiplied by: 100 for the percent style, 1 otherwise.
  const scale = React.useMemo(() => { const o = keyed(optionsKey); return o ? parseNumber(formatNumber(1, locale, o), locale) || 1 : 1; },
    [locale, optionsKey]);
  // GR48: the value in the locale's own digits, as Meter, Pagination and Calendar write numbers (١٬٢٥٠٬٠٠٠ ج.م.‏ in
  // ar-EG), unless numberingSystem (or formatOptions') says otherwise. parseNumber reads it back in any script.
  // Strings made with String(), which the compiler knows can't change later, so the memos below keep their deps.
  const digits = String(props.numberingSystem || formatOptions?.numberingSystem || '');
  const shownOptions = React.useMemo((): Intl.NumberFormatOptions => ({ ...(keyed(optionsKey) || { useGrouping: false, maximumFractionDigits: 20 }),
    numberingSystem: digits || ownDigits(locale) || new Intl.NumberFormat(locale).resolvedOptions().numberingSystem }), [locale, optionsKey, digits]);
  const show = (v: number | null) => (v == null ? '' : formatNumber(v, locale, shownOptions));
  // A value is taken as it's shown (GR47): one with more decimals than the format writes (19.995 as US$20,00) is the
  // number shown, so the form sends what people see, and leaving the field without an edit changes nothing.
  // Compact notation writes 1500 as 1.5K (1,5 rb in id-ID, 1500 as 1500 but 15000 as 1.5万 in ja): the words it uses,
  // longest first, with what each multiplies by, so "1.5K" reads back as 1500 and not 1.5.
  const compact = React.useMemo(() => {
    const o = keyed(optionsKey);
    if (o?.notation !== 'compact') return null;
    const f = new Intl.NumberFormat(locale, { notation: 'compact', compactDisplay: o.compactDisplay, numberingSystem: 'latn' });
    // Each word multiplies by what it stands for, read off the number written beside it, and in every plural form:
    // in long form "10 тысяч" is 10 thousand and "2 Millionen" 2 million. Taken as 10 ** e, "тысяч" (first seen at
    // 10,000) and "Millionen" (at 10 million) read 15 тысяч and 2 Millionen 10 times too big.
    const words: [string, number][] = [];
    for (let e = 3; e <= 15; e++) for (const m of [1, 2, 3, 5, 10, 11, 21, 100]) {
      const parts = f.formatToParts(m * 10 ** e), w = parts.find((p) => p.type === 'compact')?.value.trim().toLowerCase();
      const shown = Number(parts.filter((p) => p.type === 'integer' || p.type === 'fraction').map((p) => p.value).join('.') || '1');
      const times = 10 ** Math.round(Math.log10((m * 10 ** e) / shown));
      if (w && times > 1 && !words.some(([x]) => x === w)) words.push([w, times]);
    }
    // The currency's or unit's own text ("MX$", "km") isn't a compact word: its m or k doesn't multiply.
    const own = new Intl.NumberFormat(locale, o);
    const affixes = [...new Set([1, 2, 1000].flatMap((n) => own.formatToParts(n).filter((p) => p.type === 'currency' || p.type === 'unit').map((p) => p.value.trim())))].filter(Boolean).sort((a, b) => b.length - a.length);
    return { words: words.sort((a, b) => b[0].length - a[0].length), affixes };
  }, [locale, optionsKey]);
  const parse = (s: string): number | null | undefined => {   // undefined: not a number (yet)
    let t = s, times = 1;
    if (compact) for (const a of compact.affixes) t = t.split(a).join(' ');
    const hit = compact?.words.find(([w]) => t.toLowerCase().includes(w));
    if (hit) { const at = t.toLowerCase().indexOf(hit[0]); t = t.slice(0, at) + t.slice(at + hit[0].length); times = hit[1]; }
    const n = parseNumber(t, locale);
    if (n == null) return n;
    const m = times === 1 ? n : Number((n * times).toPrecision(15));
    return scale !== 1 ? m / scale : m;
  };
  const asShown = (v: number | null | undefined): number | null => {
    if (v == null || !formatOptions) return v ?? null;
    const n = parse(show(v));
    return typeof n === 'number' ? n : v;
  };
  const [held, setOwnValue, controlled] = useControllable<number | null>(props.value, asShown(major(props.defaultValue)), 'NumberInput', 'value');
  const value = controlled ? asShown(major(held)) : held;
  const shown = show(value);
  const [text, setShownText] = React.useState(shown);
  // The text as last written, for steps that come before the next render: two quick presses of + step twice.
  const live = React.useRef(shown);
  const setText = (t: string) => { live.current = t; setShownText(t); };
  const typing = React.useRef(false);
  // A new value from outside replaces the text that was put back, so what was said about it goes too.
  const [seen, setSeen] = React.useState(value);
  if (value !== seen) setSeen(value);
  // A new value, locale or format from outside rewrites the field, unless people are typing in it. After a step, a
  // blur or Enter it's rewritten from the value too (synced), so a controlled field whose parent kept its value, or
  // changed it, shows that value and not what was typed.
  const [synced, resync] = React.useState(0);
  React.useEffect(() => { if (!typing.current) { live.current = shown; setShownText(shown); } }, [shown, synced]);
  const el = React.useRef<HTMLInputElement | null>(null);
  // The form gets the number itself ("1500000", or cents with minorUnits) from a hidden input, not the shown text
  // ("Rp 1.500.000"), so the visible field has no name. form (the attribute) goes to both, so a field outside its form works.
  const name = rest.name;
  delete rest.name;
  const raw = React.useRef<HTMLInputElement | null>(null);
  // A form reset puts the default back (uncontrolled) and rewrites the text, which the browser reset to its first value.
  const [, rerender] = React.useState(0);
  useFormReset(name ? raw : el, () => {
    typing.current = false;
    const v = controlled ? value : asShown(major(props.defaultValue));
    if (!controlled) setOwnValue(v);
    setText(show(v));
    rerender((n) => n + 1);
  });
  const locked = !!rest.disabled || !!rest.readOnly;
  const readOnly = !!rest.readOnly && !rest.disabled;   // disabled says it all: a disabled field isn't also read-only

  const fit = (v: number) => {
    let n = roundTo(v, places);
    if (min !== undefined && n < min) n = min;
    if (max !== undefined && n > max) n = max;
    return n;
  };
  // A finished entry: a decimal mark left at the end ("5." or "7,") is read without it, since nothing more is coming.
  // While typing it stays "not a number yet", so the value doesn't move under the caret (GR235).
  const finished = (s: string): number | null | undefined => {
    const n = parse(s), t = s.trim();
    return n === undefined && /[.,\u066b]$/.test(t) ? parse(t.slice(0, -1)) : n;
  };
  // Against the app's own value, not the one shown: a controlled 10.004 shown as $10.00 is told 10 when the field is
  // left, so the app holds what people see.
  const commit = (v: number | null) => {
    if (!controlled) setOwnValue(v);
    if (v !== (controlled ? major(held) : value) && onValueChange) onValueChange(v == null ? v : out(v));
  };
  const put = (v: number | null) => {   // a finished change: the field shows the value
    typing.current = false;
    setText(show(v)); commit(v); resync((n) => n + 1);
  };
  const nudge = (by: number) => {
    if (locked) return;
    const base = parse(live.current);
    const from = typeof base === 'number' ? base : (value ?? (min !== undefined && min > 0 ? min - step : max !== undefined && max < 0 ? max + step : 0));
    // From a typed value off the grid of min and step, the first step lands on the grid point in that direction, as
    // the native field and Slider do: 0.1 and ↑ with step 0.25 gives 0.25, not 0.35. Money shown with finer decimals
    // than its step ($19.99 with a step of $1) keeps them, so ↑ is $20.99.
    const origin = min ?? 0, k = roundTo((from - origin) / step, 9);
    const onGrid = Number.isInteger(k) || places > gridPlaces(min, step);
    const to = onGrid ? k + by : by > 0 ? Math.floor(k) + by : Math.ceil(k) + by;
    put(fit(origin + to * step));
  };
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value); typing.current = true;
    const n = parse(e.target.value);   // a number out of range waits for blur, which clamps it
    if (n === null || (n !== undefined && (min === undefined || n >= min) && (max === undefined || n <= max))) commit(n);
    if (rest.onChange) rest.onChange(e);
  };
  const outside = (n: number) => (min !== undefined && n < min) || (max !== undefined && n > max);
  const onBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (windowBlur(e)) { if (rest.onBlur) rest.onBlur(e); return; }   // switched windows: still typing
    // Tabbing through a field nobody typed in leaves the value alone, even one outside min and max that the app
    // set: clamping it would change the app's value and report a range error for something no one entered (GR236).
    if (!typing.current) { if (rest.onBlur) rest.onBlur(e); return; }
    const n = finished(text);
    const v = n == null ? null : fit(n === undefined ? (value ?? 0) : n);
    const out = n === undefined ? value : v;
    put(out);
    if (n === undefined) reject(text, 'unreadable', onInvalidInput, sds.labels.inputNotAccepted);
    else if (n != null && outside(n) && onInvalidInput) onInvalidInput(text.trim(), 'range');
    if (rest.onBlur) rest.onBlur(e);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (rest.onKeyDown) rest.onKeyDown(e);
    if (e.defaultPrevented || isComposing(e)) return;
    const k = e.key, big = e.shiftKey ? large : 1;
    // With Alt, Ctrl or ⌘ the keys are the browser's or the system's (Alt+← goes back a page): leave them (L8E29).
    if ((e.altKey || e.ctrlKey || e.metaKey) && k !== 'Enter') return;
    if (k === 'ArrowUp') nudge(big);
    else if (k === 'ArrowDown') nudge(-big);
    else if (k === 'PageUp') nudge(large);
    else if (k === 'PageDown') nudge(-large);
    else if (k === 'Home' && min !== undefined && !locked) put(min);
    else if (k === 'End' && max !== undefined && !locked) put(max);
    else if (k === 'Enter') {
      if (!typing.current) return;   // nothing typed (or read-only): the value stays as it is, as on blur (GR236)
      const n = finished(text);
      if (n != null) { put(fit(n)); if (outside(n) && onInvalidInput) onInvalidInput(text.trim(), 'range'); return; }
      // Text that isn't a number is put back, as on blur, and the form isn't sent with the old value under it.
      if (n === undefined) { put(value); reject(text, 'unreadable', onInvalidInput, sds.labels.inputNotAccepted); e.preventDefault(); }
      return;
    }
    else return;
    e.preventDefault();
  };
  const current = parse(text);
  // Text that isn't a number stops the form until it's read: "abc" in a required field isn't an answer, and the form
  // would send the old number (or nothing) under it.
  const unread = text.trim() !== '' && finished(text) === undefined ? sds.labels.inputNotAccepted(text.trim()) : '';
  useIsoLayoutEffect(() => { if (el.current) el.current.setCustomValidity(unread); }, [unread]);
  const now = typeof current === 'number' ? current : value;
  const left = asIcon(props.startIcon);
  const niId = domId('srp-ni', React.useId());
  const affix = useAffixes(props.prefix, props.suffix, niId, el);
  const press = (by: number) => { nudge(by); if (el.current && document.activeElement !== el.current) el.current.focus({ preventScroll: true }); };
  // Holding − or + repeats: one step on the press, then after 400ms one every 50ms, until the pointer goes up or
  // leaves the button, Escape, or the end of the range. The press already stepped, so its click doesn't; a click with
  // no press behind it (a screen reader's) is one step.
  const nudgeRef = useLatest(nudge);
  const hold = React.useRef<{ by: number; timer: number } | null>(null);
  const stop = React.useCallback(() => { const h = hold.current; if (h) { window.clearTimeout(h.timer); window.clearInterval(h.timer); h.timer = 0; } }, []);
  // The page's listeners that end a hold are there only from a press to the pointerup after it, so a page of a
  // thousand fields listens to nothing while no one holds a button.
  const unlisten = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => { stop(); unlisten.current?.(); }, [stop]);
  const atEnd = (by: number) => locked || (by < 0 ? min !== undefined && now != null && now <= min : max !== undefined && now != null && now >= max);
  // every render: the end of the range disables the button, and a disabled button gets no pointerup, so a hold stops there.
  React.useEffect(() => { const h = hold.current; if (h && h.timer && atEnd(h.by)) stop(); });
  // The steppers' handlers, each told its direction in the JSX (not made by a function called while rendering).
  const holdDown = (e: React.PointerEvent<HTMLButtonElement>, by: number) => {
    e.preventDefault();   // focus stays in the field, for any button
    if (e.button !== 0) return;
    stop(); press(by);
    if (!unlisten.current) {
      const onKey = (k: KeyboardEvent) => { if (k.key === 'Escape') stop(); };
      // The press's click comes right after pointerup, if at all (not when it ended off the button): forget the press after it.
      const up = () => { stop(); off(); window.setTimeout(() => { hold.current = null; }, 0); };
      const off = () => { unlisten.current = null; window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', stop); window.removeEventListener('blur', stop); window.removeEventListener('keydown', onKey); };
      window.addEventListener('pointerup', up); window.addEventListener('pointercancel', stop); window.addEventListener('blur', stop); window.addEventListener('keydown', onKey);
      unlisten.current = off;
    }
    const h = { by: by, timer: 0 };
    h.timer = window.setTimeout(() => { if (hold.current === h) h.timer = window.setInterval(() => nudgeRef.current(by), holdRepeat); }, holdDelay);
    hold.current = h;
  };
  const longTouch = (e: React.MouseEvent) => { if (hold.current && hold.current.timer) e.preventDefault(); };   // a long touch
  const clickStep = (by: number) => { if (hold.current) hold.current = null; else press(by); };
  const mergedRef = useMergedRef(ref, nameRef, el);
  const display = props.variant === 'display';
  const steppers = display ? false : props.steppers;
  const split = steppers === 'split';
  const clear = props.clearable && !locked && text !== '' ? <ClearButton field={el} onClear={() => { put(null); el.current?.focus(); }} /> : null;
  const minus = (
    <button type="button" tabIndex={-1} className="srp-number-input__step" aria-label={props.decrementLabel || sds.labels.decrease} aria-controls={rest.id}
      disabled={atEnd(-1)} onPointerDown={(e) => holdDown(e, -1)} onPointerLeave={stop} onContextMenu={longTouch} onClick={() => clickStep(-1)}>
      <Icon icon={icons.Remove} />
    </button>
  );
  return (
    <>
    <span className={cn('srp-input srp-number-input', 'srp-input--size-' + size, invalid && 'srp-input--invalid', rest.disabled && 'srp-input--disabled', readOnly && 'srp-input--readonly', steppers !== false && 'srp-number-input--steppers', split && 'srp-number-input--split', display && 'srp-number-input--display', props.className)} data-invalid={invalid ? '' : undefined} data-disabled={rest.disabled ? '' : undefined} data-readonly={readOnly ? '' : undefined}
      style={props.style} data-component="number-input" data-size={size} onMouseDown={(e) => pressFocuses(el)(e)}>
      {split ? <span className="srp-number-input__steppers">{minus}</span> : null}
      {left != null && left !== false ? <span className="srp-input__icon srp-input__icon--start" aria-hidden>{left}</span> : null}
      {affix.prefix}
      <input {...rest} aria-invalid={invalid || rest['aria-invalid']} ref={mergedRef}
        lang={rest.lang ?? lang} type="text" inputMode={rest.inputMode || (places > 0 || (min !== undefined && min < 0) || min === undefined ? 'decimal' : 'numeric')}
        role="spinbutton" aria-valuenow={now ?? undefined} aria-valuetext={formatOptions && now != null ? show(now) : undefined} aria-valuemin={min} aria-valuemax={max}
        autoComplete={rest.autoComplete || 'off'} className="srp-input__field" value={text}
        aria-describedby={cn(rest['aria-describedby'], affix.ids) || undefined}
        onChange={onChange} onBlur={onBlur} onKeyDown={onKeyDown} onFocus={rest.onFocus} />
      {affix.suffix}
      {name ? <input type="hidden" ref={raw} name={name} form={rest.form} disabled={rest.disabled} value={value == null ? '' : String(out(value))} /> : null}
      {steppers !== false ? (
        <span className="srp-number-input__steppers">
          {clear}
          {split ? null : minus}
          <button type="button" tabIndex={-1} className="srp-number-input__step" aria-label={props.incrementLabel || sds.labels.increase} aria-controls={rest.id}
            disabled={atEnd(1)} onPointerDown={(e) => holdDown(e, 1)} onPointerLeave={stop} onContextMenu={longTouch} onClick={() => clickStep(1)}>
            <Icon icon={icons.Add} />
          </button>
        </span>
      ) : clear ? <span className="srp-input__actions">{clear}</span> : null}
    </span>
    </>
  );
}

/* NumberInput: a field for a number, with − and + buttons at the end. role="spinbutton" with aria-valuenow,
   min and max. ArrowUp and ArrowDown change it by step, PageUp, PageDown and Shift+arrows by largeStep steps,
   Home and End go to min and max. People can type freely, in the locale's marks ("1.500" is 1500 in id-ID); on blur
   the text is parsed, clamped to min..max, rounded to the step's decimals and written back in the locale's form. It uses Input's box and tokens: className and style go to the box; ref and
   every other prop to the <input> (type="text" with inputMode="decimal", so mobile keyboards show digits). */
/** A number field with − and + buttons, arrow keys, min, max and step. */
export const NumberInput = /* @__PURE__ */ named('NumberInput', NumberInputRender);
