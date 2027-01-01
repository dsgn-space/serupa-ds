'use client';
import * as React from 'react';
import { useControlSize } from '../../internal/controlSize';
import { useValidityMessages } from '../../internal/validity';
import { cn, domId, isInvalid, omit, oneOf, useMergedRef, SIZES } from '../../internal/cn';
import type { IconSource } from '../Icon/Icon';
import { asIcon } from '../Icon/asIcon';
import { named } from '../../internal/component';
import { activeIn } from '../../internal/root';
import { useFieldControl } from '../../internal/field';
import { displayNumber } from '../../internal/numbers';
import { useLocale } from '../../internal/provider';
import { useTextLimit } from '../../internal/textLimit';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { pressFocuses, useAffixes } from '../../internal/affix';
import { applyMask, digitsOnly, isPlain, parseMask, unmask } from '../../internal/mask';
import { isComposing } from '../../internal/ime';
import { ClearButton, emptyNative } from '../../internal/clearButton';

const PLAIN = { useGrouping: false } as const;
// Fields whose text isn't words: the phone keyboard shouldn't capitalize, correct or underline it. A card number,
// expiry, security code or postcode isn't words either, nor is anything typed into a mask (an IBAN, a reference).
const VERBATIM = /^(email|url)$/;
const VERBATIM_AUTOCOMPLETE = /\b(username|email|url|one-time-code|cc-number|cc-exp|cc-csc|postal-code)\b/;

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'children' | 'prefix'> {
  /** 'sm' (24px, text-xs), 'md' (32px, text-sm, default) or 'lg' (44px, text-base): the control heights, like Button. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** A danger border and focus ring, and aria-invalid. Say what's wrong in text next to it, linked with aria-describedby. */
  invalid?: boolean | undefined;
  /** A decorative icon inside the field, before the text: an icon name or an element. */
  startIcon?: IconSource | undefined;
  /** A decorative icon inside the field, after the text. */
  endIcon?: IconSource | undefined;
  /** Text inside the field, before what's typed, such as "https://" or "@". It's added to the field's description, so it's heard too. */
  prefix?: React.ReactNode | undefined;
  /** Text inside the field, after what's typed, such as "kg" or ".com". It's added to the field's description too. */
  suffix?: React.ReactNode | undefined;
  /** A character count at the end of the field, "12 / 50" with maxLength (text-colored once it's reached), read out
      only when few characters are left and at the limit. Linked to the field with aria-describedby. Default: false. */
  showCount?: boolean | undefined;
  /** Keeps the text in a pattern as people type, paste or delete, with the caret where they left it: 9 takes a digit,
      a a letter, A a letter in capitals, * a letter or digit; \ makes the next character plain; the rest shows as it is
      ("9999 9999 9999 9999", "99/99/9999", "AA99 **** **** ****"). value, defaultValue and onChange's
      event.target.value are the masked text. A digits-only mask gets the number keyboard on phones. */
  mask?: string | undefined;
  /** Buttons at the end of the field, inside its box: InputAction elements (copy, clear, show, "Apply" for a coupon).
      They come after the field in the Tab order, and are disabled with it. */
  actions?: React.ReactNode | undefined;
  /** Shows a × that empties the field once something is typed, and puts focus in it; onChange gets the empty value. Not while it's disabled or read-only. Default: false. */
  clearable?: boolean | undefined;
}

export interface InputActionProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** An icon for an icon-only action: an icon name or an element. Name it with label. */
  icon?: IconSource | undefined;
  /** The action's name. With an icon it's the button's accessible name; without one it's the
      words on the button, such as "Apply". */
  label: string;
}

// Set by Input around its actions: a disabled field disables them too, and they take its size.
const InputBox = /* @__PURE__ */ React.createContext<{ disabled: boolean }>({ disabled: false });

/* mask: the value shown in the pattern, and each edit put back into it with the caret after the same character it
   was after (so typing in the middle, pasting or deleting doesn't throw it to the end). Backspace or Delete next to the
   pattern's own text (a space, a /) removes the typed character beyond it, not the text the pattern puts back. */
function useMask<P extends InputProps>(input: P, mask: string | undefined): P {
  const slots = React.useMemo(() => (mask ? parseMask(mask) : null), [mask]);
  if (!slots) return input;
  const rest: P = { ...input };   // a copy with the masked value and handlers, returned
  const show = (v: unknown) => applyMask(slots, unmask(slots, String(v))).text;
  if (rest.value != null && !Array.isArray(rest.value)) rest.value = show(rest.value);
  if (rest.defaultValue != null && !Array.isArray(rest.defaultValue)) rest.defaultValue = show(rest.defaultValue);
  if (rest.inputMode === undefined && digitsOnly(slots)) rest.inputMode = 'numeric';
  const change = rest.onChange, key = rest.onKeyDown;
  rest.onChange = function (e) {
    const el = e.target, v = el.value, at = el.selectionStart != null ? el.selectionStart : v.length;
    const typed = unmask(slots, v), { text, ends } = applyMask(slots, typed);
    if (text !== v) {
      const n = Math.min(unmask(slots, v.slice(0, at)).length, ends.length);
      el.value = text;
      if (activeIn(el) === el) { const end = ends[n - 1] ?? 0; el.setSelectionRange(end, end); }
    }
    if (change) change(e);
  };
  rest.onKeyDown = function (e) {
    // Yours runs first, so preventing Backspace or Delete there stops the caret skip too; and the skip waits while
    // an input method is composing, whose Backspace edits the composition (L8E31).
    if (key) key(e);
    const el = e.currentTarget, at = el.selectionStart;
    if (!e.defaultPrevented && !isComposing(e) && (e.key === 'Backspace' || e.key === 'Delete') && at != null && at === el.selectionEnd) {
      const back = e.key === 'Backspace';
      let p = at;
      while (back ? p > 0 && isPlain(slots, el.value, p - 1) : p < el.value.length && isPlain(slots, el.value, p)) p += back ? -1 : 1;
      if (p !== at && (back ? p > 0 : p < el.value.length)) el.setSelectionRange(p, p);
    }
  };
  return rest;
}

function InputRender({ ref, ...props }: InputProps & React.RefAttributes<HTMLInputElement>) {
  const nameRef = useNameCheck('Input', NAME_HOW.field);   // warns when it has no accessible name
  props = useFieldControl(props);   // the props a surrounding Field hands it, at any depth
  let rest = omit(props, { size: 1, invalid: 1, startIcon: 1, endIcon: 1, prefix: 1, suffix: 1, showCount: 1, mask: 1, actions: 1, clearable: 1, className: 1, style: 1 } as const);
  const size = oneOf(SIZES, useControlSize(props.size), 'md');
  const invalid = isInvalid(props.invalid, rest['aria-invalid']);
  if (invalid) rest['aria-invalid'] = true;
  if (rest.type === undefined) rest.type = 'text';
  if (VERBATIM.test(rest.type) || VERBATIM_AUTOCOMPLETE.test(rest.autoComplete || '') || props.mask) {
    if (rest.autoCapitalize === undefined) rest.autoCapitalize = 'off';
    if (rest.autoCorrect === undefined) rest.autoCorrect = 'off';
    if (rest.spellCheck === undefined) rest.spellCheck = false;
  }
  const own = React.useRef<HTMLInputElement | null>(null);
  rest = useMask(rest, props.mask);
  const limited = useTextLimit(rest, own, { announce: !!props.showCount }), { length, max } = limited;
  rest = useValidityMessages(limited.props, own);   // the browser's message for a failed constraint, in the provider's words
  const countId = domId('srp-in', React.useId());
  const locale = useLocale();
  const num = (n: number) => displayNumber(n, locale, PLAIN);   // the locale's digits, as Textarea's
  const setRefs = useMergedRef(ref, function (node: HTMLInputElement | null) {
    own.current = node;
    nameRef(node);
  });
  const affix = useAffixes(props.prefix, props.suffix, countId, own);
  if (affix.ids || props.showCount) rest = { ...rest, 'aria-describedby': cn(rest['aria-describedby'], affix.ids, props.showCount && countId) };
  const clear = () => { const el = own.current; if (el) { emptyNative(el); el.focus(); } };
  const showClear = !!props.clearable && length > 0 && !rest.disabled && !rest.readOnly;
  const hasActions = props.actions != null && props.actions !== false;
  const icon = function (source: IconSource, side: string) {
    const node = asIcon(source);
    return node == null || node === false ? null : <span className={'srp-input__icon srp-input__icon--' + side} aria-hidden key={side}>{node}</span>;
  };
  return (
    <span className={cn('srp-input', 'srp-input--size-' + size, invalid && 'srp-input--invalid', rest.disabled && 'srp-input--disabled', rest.readOnly && !rest.disabled && 'srp-input--readonly', props.className)} data-invalid={invalid ? '' : undefined} data-disabled={rest.disabled ? '' : undefined} data-readonly={rest.readOnly && !rest.disabled ? '' : undefined} style={props.style} data-component="input" data-size={size} onMouseDown={(e) => pressFocuses(own)(e)}>
      {icon(props.startIcon, 'start')}
      {affix.prefix}
      <input {...rest} ref={setRefs} className="srp-input__field" key="field" />
      {affix.suffix}
      {props.showCount ? <span className={cn('srp-input__count', max != null && length >= max && 'srp-input__count--full')} id={countId} key="count">{max != null ? num(length) + ' / ' + num(max) : num(length)}</span> : null}
      {icon(props.endIcon, 'end')}
      {showClear || hasActions ? <span className="srp-input__actions" key="actions">
        {showClear ? <ClearButton field={own} onClear={clear} /> : null}
        {hasActions ? <InputBox.Provider value={{ disabled: !!rest.disabled }}>{props.actions}</InputBox.Provider> : null}
      </span> : null}
    </span>
  );
}

/* Input: a single-line text field. size "sm", "md" (default) or "lg" (24, 32, 44px: the control heights, like
   Button); invalid (a danger border and aria-invalid); startIcon / endIcon (decorative, inside the field); prefix / suffix (text inside the field, heard as its description);
   showCount (a character count at the end, "12 / 50" with maxLength); maxLength (in characters as people see them,
   applied by Input). Email, URL, username, one-time-code, card, postcode and masked fields get autocapitalize,
   autocorrect and spellcheck off.
   Renders <span class="srp-input"> around a native <input>: className and style go to the wrapper, every other
   prop (type, value, onChange, placeholder, disabled, readOnly, aria-*…) and ref to the <input>. */
/** A single-line text field: a native <input> (ref, value, onChange and every input attribute go to it) in a box that holds the icons; className and style go to the box. Label it with <label htmlFor> or aria-label. */
export const Input = /* @__PURE__ */ named('Input', InputRender);

function InputActionRender({ ref, ...props }: InputActionProps & React.RefAttributes<HTMLButtonElement>) {
  const box = React.useContext(InputBox);
  const rest = omit(props, { icon: 1, label: 1, className: 1 } as const);
  const node = props.icon != null ? asIcon(props.icon) : null;
  const iconOnly = node != null && node !== false;
  return (
    <button type="button" {...rest} ref={ref} disabled={!!rest.disabled || !!box.disabled}
      className={cn('srp-input-action', iconOnly ? 'srp-input-action--icon' : 'srp-input-action--text', props.className)} data-component="input-action"
      aria-label={iconOnly ? rest['aria-label'] ?? props.label : rest['aria-label']}>
      {iconOnly ? <span className="srp-input-action__icon" aria-hidden>{node}</span> : props.label}
    </button>
  );
}

/* InputAction: a button inside an Input's box, at the end, sized to the field (its height less the box's border and
   a 2px inset). An icon action (icon + label) is a muted icon named by label, shaded on hover; a text action (label
   alone, such as "Apply") is in the primary color. type="button", so it never sends a form; disabled with the Input. */
/** A button inside an Input, at the end of its box: copy, clear, show or "Apply". Pass it in Input's actions.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const InputAction = /* @__PURE__ */ named('InputAction', InputActionRender);
