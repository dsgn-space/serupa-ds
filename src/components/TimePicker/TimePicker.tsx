'use client';
import * as React from 'react';
import { useControlSize } from '../../internal/controlSize';
import { pressFocuses } from '../../internal/affix';
import { cn, domId, isInvalid, oneOf, useMergedRef, SIZES, useIsoLayoutEffect } from '../../internal/cn';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { formatTime, parseTime, timePattern, toHHmm, toMinutes, uses12h } from '../../internal/times';
import { reject } from '../../internal/rejectInput';
import { useAnchoredLayer } from '../../internal/useAnchoredLayer';
import { useExit } from '../../internal/useExit';
import { Icon } from '../Icon/Icon';
import { InputAction } from '../Input/Input';
import { named } from '../../internal/component';
import { useFieldControl } from '../../internal/field';
import { useLocale, useOwnLang, useSettings } from '../../internal/provider';
import { localeDir } from '../../internal/locale';
import { useFormReset } from '../../internal/useFormReset';
import * as icons from '../../material/builtin';
import type { IconData } from '../../material/types';
import { isComposing } from '../../internal/ime';
import { en as TimePickerWords } from './labels';
import { en as DatePickerWords } from '../DatePicker/labels';
import { windowBlur } from '../../internal/focus';
import { useControllable } from '../../internal/controllable';
import { useOpenState, type OpenChangeDetails } from '../../internal/openChange';
// This component's words and the ones it shares with DatePicker.
const words = /* @__PURE__ */ Object.assign({}, TimePickerWords, DatePickerWords);

/* The clock outlined: the filled "schedule" is a solid disc, which reads a weight heavier than DatePicker's calendar
   beside it ("Date and time"); the outlined one has the same open body as the calendar. */
const CLOCK: IconData = { name: 'schedule:outlined', d: 'm520-496v-144q0-17-11.5-28.5t-28.5-11.5-28.5 11.5-11.5 28.5v159q0 8 3 15.5t9 13.5l132 132q11 11 28 11t28-11 11-28-11-28zm-40 416q-83 0-156-31.5t-127-85.5-85.5-127-31.5-156 31.5-156 85.5-127 127-85.5 156-31.5 156 31.5 127 85.5 85.5 127 31.5 156-31.5 156-85.5 127-127 85.5-156 31.5zm0-80q133 0 226.5-93.5t93.5-226.5-93.5-226.5-226.5-93.5-226.5 93.5-93.5 226.5 93.5 226.5 226.5 93.5z' };

export interface TimePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step' | 'children'> {
  /** The chosen time as "HH:mm" (24-hour, controlled), or null. Use with onValueChange. */
  value?: string | null | undefined;
  /** The chosen time at first (uncontrolled). */
  defaultValue?: string | null | undefined;
  /** Called with the new time as "HH:mm", or null when the field is cleared. */
  onValueChange?: ((value: string | null) => void) | undefined;
  /** Called when typed text is put back on blur or Enter: "unreadable" when it isn't a time, "unavailable" when it
      is one that can't be chosen (outside min..max). The field also says so to screen readers. */
  onInvalidInput?: ((text: string, reason: 'unreadable' | 'unavailable') => void) | undefined;
  /** The earliest and latest times, as "HH:mm". */
  min?: string | undefined;
  /** The latest time, as "HH:mm". */
  max?: string | undefined;
  /** Minutes between the times in the list (not seconds, as <input type="time"> counts its step: 15, not 900). Default: 30. Typed times don't have to fall on a step. */
  step?: number | undefined;
  /** A BCP 47 locale for how times are written. Default: the nearest SerupaProvider's locale, else the browser's. */
  locale?: string | undefined;
  /** 12-hour (AM/PM) or 24-hour. Default: the locale's. */
  hour12?: boolean | undefined;
  /** 'sm', 'md' (default) or 'lg', like Input. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** Marks the field invalid (aria-invalid and the error border), as on Input. */
  invalid?: boolean | undefined;
  /** The list's name, and the button's. Default: "Choose a time". */
  listLabel?: string | undefined;
  /** Whether the list of times shows (controlled). Use with onOpenChange. */
  open?: boolean | undefined;
  /** Shows the list at first (uncontrolled). Focus stays where it is either way: the list is the field's. Default: false. */
  defaultOpen?: boolean | undefined;
  /** Called when the list asks to open or close, with why: { reason: 'trigger' | 'escape' | 'outside' | 'blur' | 'select' | 'api' }. */
  onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
}

// The times the list offers: every step from lo to hi, in minutes since midnight.
function timesFrom(lo: number, hi: number, step: number) { const out: number[] = []; for (let n = lo; n <= hi; n += step) out.push(n); return out; }

function TimePickerRender({ ref, ...props }: TimePickerProps & React.RefAttributes<HTMLInputElement>) {
  const nameRef = useNameCheck('TimePicker', NAME_HOW.field);   // warns when it has no accessible name
  props = useFieldControl(props);   // the props a surrounding Field hands it, at any depth
  const sds = useSettings(words);
  const { value: _v, defaultValue: _d, onValueChange, open: _o, defaultOpen: _do, onOpenChange, onInvalidInput, min, max, step: _st, locale: localeProp, hour12: _h, size: _s, invalid: _i, listLabel, className, style, name, placeholder, disabled, readOnly, onBlur, onKeyDown, ...rest } = props;
  const locale = useLocale(localeProp), lang = useOwnLang(localeProp);
  // A locale of its own brings its direction to the time, in the field and the list, so "3:45 PM" in a right-to-left
  // page keeps its order.
  const dir = localeProp ? localeDir(localeProp) : undefined;
  const size = oneOf(SIZES, useControlSize(props.size), 'md');
  const invalid = isInvalid(props.invalid, rest['aria-invalid']);
  const h12 = props.hour12 ?? uses12h(locale);
  const step = props.step && Math.round(props.step) >= 1 ? Math.round(props.step) : 30;
  const lo = toMinutes(min) ?? 0, hi = toMinutes(max) ?? 24 * 60 - 1;
  const [chosen, setOwn, controlled] = useControllable<string | number | null>(props.value, toMinutes(props.defaultValue), 'TimePicker', 'value');
  const value = controlled ? toMinutes(chosen as string | null) : (chosen as number | null);
  const fmt = (n: number | null) => (n == null ? '' : formatTime(n, locale, h12));
  const [text, setText] = React.useState(fmt(value));
  const [shown, setShown] = React.useState({ value, as: locale + '|' + h12 });
  const [rejected, setRejected] = React.useState('');   // what was said about typed text put back, shown under the field
  if (value !== shown.value || shown.as !== locale + '|' + h12) {   // a new value, or a new locale or hour12
    // A new value replaces the text that was put back, so what was said about it goes too.
    if (value !== shown.value && rejected) setRejected('');
    setShown({ value, as: locale + '|' + h12 });
    if (fmt(value) !== text) setText(fmt(value));
  }
  // Notes the value the text now shows; the same one again changes nothing, so no render puts back text the field
  // holds without an input event (a composition in progress).
  const showAs = (n: number | null) => setShown((s) => (s.value === n && s.as === locale + '|' + h12 ? s : { value: n, as: locale + '|' + h12 }));
  const [open, setOpen] = useOpenState(props.open, props.defaultOpen, onOpenChange, 'TimePicker', !!disabled || !!readOnly);
  const [held, setActive] = React.useState(0);
  const id = domId('srp-tp', React.useId());
  const box = React.useRef<HTMLSpanElement | null>(null);
  const field = React.useRef<HTMLInputElement | null>(null);
  useFormReset(field, () => {
    if (controlled) return;
    const n = toMinutes(props.defaultValue);
    showAs(n); setOwn(n); setText(fmt(n)); setRejected(''); setOpen(false, 'api');
  });
  const list = React.useRef<HTMLUListElement | null>(null);
  const typed = React.useRef(false);   // text typed since the list opened or the active time last moved

  const times = timesFrom(lo, hi, step);   // at most 1,440 numbers, cheap enough to make in each render
  // The highlighted time, kept on the list when a new min, max or step shortens it while it's open.
  const active = Math.max(0, Math.min(held, times.length - 1));
  const nearest = (n: number | null) => {
    if (n == null || !times.length) return 0;
    let best = 0;
    times.forEach((x, i) => { if (Math.abs(x - n) < Math.abs((times[best] ?? x) - n)) best = i; });
    return best;
  };
  const commit = (n: number | null) => {
    showAs(n);
    setText(fmt(n));
    if (n === value) return;
    if (!controlled) setOwn(n);
    if (onValueChange) onValueChange(n == null ? null : toHHmm(n));
  };
  // Whether the typed text was taken: false when it was put back.
  const read = () => {
    if (text.trim() === '') { commit(null); return true; }
    const n = parseTime(text, locale);
    if (n != null && n >= lo && n <= hi) { commit(n); return true; }
    reject(text, n != null ? 'unavailable' : 'unreadable', onInvalidInput, sds.labels.inputNotAccepted, setRejected);
    commit(value);
    return false;
  };
  // Text a form would send as nothing, or as another time, stops the form until it's read: "abc" in a required field
  // isn't an answer. Read on blur, so a submit from the keyboard (Enter in another field) still finds it.
  const unread = (() => {
    if (text.trim() === '' || text === fmt(value)) return '';
    const n = parseTime(text, locale);
    return n != null && n >= lo && n <= hi ? '' : sds.labels.inputNotAccepted(text.trim());
  })();
  useIsoLayoutEffect(() => { if (field.current) field.current.setCustomValidity(unread); }, [unread]);
  // Shown another way (defaultOpen, or the app's open), the highlight starts at the chosen (or nearest) time too.
  const [seenOpen, setSeenOpen] = React.useState(false);
  if (open !== seenOpen) { setSeenOpen(open); if (open) setActive(nearest(value)); }
  const show = () => { if (disabled || readOnly || !times.length) return; const n = parseTime(text, locale); setActive(nearest(n != null ? n : value)); typed.current = false; setSeenOpen(true); setOpen(true, 'trigger'); };
  // The list is at least as wide as the field.
  useIsoLayoutEffect(() => { if (open && list.current && box.current) list.current.style.minWidth = box.current.offsetWidth + 'px'; }, [open]);
  // Closing: the times stay (inert) while the list fades out, as Menu's and DatePicker's do (GK1).
  const exit = useExit(open, list);
  useAnchoredLayer(open, list, box, { placement: 'bottom-start', offsetVar: '--srp-tp-offset', onOutside: () => setOpen(false, 'outside'), inside: box });
  // On open, the active time sits near the top; after that, moving keeps it in view.
  const wasOpen = React.useRef(false);
  React.useEffect(() => {
    if (!open) { wasOpen.current = false; return; }
    const opening = !wasOpen.current;
    wasOpen.current = true;
    const l = list.current, o = l ? (l.children[active] as HTMLElement | undefined) : undefined;
    if (!l || !o) return;
    if (opening) l.scrollTop = Math.max(0, o.offsetTop - o.offsetHeight);
    else if (o.offsetTop < l.scrollTop) l.scrollTop = o.offsetTop;
    else if (o.offsetTop + o.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = o.offsetTop + o.offsetHeight - l.clientHeight;
  }, [open, active]);

  const pick = (n: number) => { commit(n); setOpen(false, 'select'); if (field.current) field.current.focus(); };
  const keys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (onKeyDown) onKeyDown(e);
    if (e.defaultPrevented || isComposing(e)) return;
    // With Ctrl or ⌘ the arrows and Page keys are the system's or the browser's (⌘+↓ ends the line, Ctrl+PageDown
    // switches tabs): leave them. Alt+↓ stays the popup's, as the combobox pattern asks (L8E35).
    if ((e.ctrlKey || e.metaKey) && /^(Arrow|Page)/.test(e.key)) return;
    const last = times.length - 1, page = 4;
    const move = (i: number) => { e.preventDefault(); typed.current = false; setActive(i); };
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); }
      else if (e.key === 'Enter') read();
      return;
    }
    switch (e.key) {
      case 'ArrowDown': move(Math.min(last, active + 1)); break;
      case 'ArrowUp': move(Math.max(0, active - 1)); break;
      case 'PageDown': move(Math.min(last, active + page)); break;
      case 'PageUp': move(Math.max(0, active - page)); break;
      case 'Home': if (e.altKey || e.ctrlKey) move(0); break;
      case 'End': if (e.altKey || e.ctrlKey) move(last); break;
      case 'Enter': e.preventDefault(); if (typed.current) { if (read()) setOpen(false, 'select'); } else { const t = times[active]; if (t !== undefined) pick(t); } break;   // what was typed wins over the highlight
      case 'Escape': e.preventDefault(); e.stopPropagation(); setOpen(false, 'escape'); break;
      case 'Tab': setOpen(false, 'blur'); break;
    }
  };
  const label = listLabel || sds.labels.chooseTime;
  const mergedRef = useMergedRef(ref, (n) => { field.current = n; nameRef(n); });
  return (
    <>
    <span ref={box} className={cn('srp-input', 'srp-input--size-' + size, 'srp-time-picker', invalid && 'srp-input--invalid', disabled && 'srp-input--disabled', readOnly && !disabled && 'srp-input--readonly', className)} data-invalid={invalid ? '' : undefined} data-disabled={disabled ? '' : undefined} data-readonly={readOnly && !disabled ? '' : undefined} style={style} data-component="time-picker" data-state={open ? 'open' : 'closed'} data-size={size} onMouseDown={(e) => pressFocuses(field)(e)}>
      <input {...rest} ref={mergedRef}
        lang={rest.lang ?? lang} dir={rest.dir ?? dir} type="text" role="combobox" autoComplete={rest.autoComplete || 'off'} spellCheck={rest.spellCheck ?? false} autoCorrect={rest.autoCorrect ?? 'off'} autoCapitalize={rest.autoCapitalize ?? 'off'} className="srp-input__field" value={text} disabled={disabled} readOnly={readOnly}
        placeholder={placeholder != null ? placeholder : timePattern(locale, h12)} aria-invalid={invalid || undefined} aria-describedby={cn(rest['aria-describedby'], id + '-format', rejected && id + '-rejected')}
        aria-expanded={open} aria-controls={id} aria-autocomplete="none" aria-haspopup="listbox" aria-activedescendant={open ? `${id}-${active}` : undefined}
        onChange={(e) => {
          setText(e.target.value); setRejected('');
          if (open) { typed.current = true; const n = parseTime(e.target.value, locale); if (n != null) setActive(nearest(n)); }   // the highlight follows what's typed
        }} onBlur={(e) => { if (!windowBlur(e)) read(); if (onBlur) onBlur(e); }} onKeyDown={keys} />
      <span className="srp-input__actions">
        <InputAction tabIndex={-1} className="srp-time-picker__button" icon={CLOCK} label={label} aria-controls={id} aria-expanded={open} disabled={!!disabled || !!readOnly}
          onMouseDown={(e) => e.preventDefault()} onClick={() => { if (open) setOpen(false, 'trigger'); else show(); if (field.current) field.current.focus(); }} />
      </span>
      {/* The format to type, read after the field's name (a placeholder is gone once something is typed). */}
      <span id={id + '-format'} hidden>{sds.labels.formatHint(timePattern(locale, h12))}</span>
      {name ? <input type="hidden" name={name} form={rest.form} value={value == null ? '' : toHHmm(value)} disabled={disabled} /> : null}
      <ul ref={list} id={id} role="listbox" aria-label={label} {...{ popover: 'manual' }} hidden={!open || undefined} inert={!open || undefined} data-instant={exit.instant ? '' : undefined} className="srp-time-picker__list">
        {open || exit.leaving ? times.map((n, i) => (
          <li key={n} id={`${id}-${i}`} lang={lang} role="option" aria-selected={n === value} data-value={toHHmm(n)}
            className={cn('srp-time-picker__option', i === active && 'srp-time-picker__option--active', n === value && 'srp-time-picker__option--selected')} data-active={(i === active) ? '' : undefined}
            onMouseDown={(e) => e.preventDefault()} onMouseMove={() => { if (i !== active) { typed.current = false; setActive(i); } }} onClick={() => pick(n)}>
            <span className="srp-time-picker__time">{dir ? <span dir={dir}>{fmt(n)}</span> : fmt(n)}</span>
            {n === value ? <Icon icon={icons.Check} className="srp-time-picker__check" /> : null}
          </li>
        )) : null}
      </ul>
    </span>
      {/* Why typed text was put back (GR232): until the text changes; said out loud already, and read with the field. */}
      {rejected && <span id={id + '-rejected'} className="srp-input-rejected">{rejected}</span>}
    </>
  );
}

/* TimePicker: a field for a time of day with a list of times. People type a time ("2:30 pm", "14:30", "1430",
   "2p") or pick one from a list every step minutes (default 30) between min and max; the field is an ARIA
   combobox and the list a listbox. ArrowDown or the clock button opens the list at the chosen (or nearest) time;
   arrows, Home, End, PageUp and PageDown move, Enter picks, Escape closes. Typed text is read on blur and Enter;
   text that isn't a time, or one outside min..max, puts back the last good value. Values are "HH:mm", the form
   <input type="time"> uses; with name a hidden input sends it. */
/** A time field: type a time or pick one from a list. Values are "HH:mm". */
export const TimePicker = /* @__PURE__ */ named('TimePicker', TimePickerRender);
