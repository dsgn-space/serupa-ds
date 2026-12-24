'use client';
import * as React from 'react';
import { useControllable } from '../../internal/controllable';
import { useControlSize } from '../../internal/controlSize';
import { useMergedRef, cn, isInvalid, omit, oneOf, SIZES } from '../../internal/cn';
import { NAME_HOW, useNameCheck } from '../../internal/nameCheck';
import { Icon } from '../Icon/Icon';
import { Loader } from '../Loader/Loader';
import { InputAction, type InputProps } from '../Input/Input';
import { named } from '../../internal/component';
import { useFieldControl } from '../../internal/field';
import { isComposing } from '../../internal/ime';
import { pressFocuses } from '../../internal/affix';
import { useFormReset } from '../../internal/useFormReset';
import { useSettings } from '../../internal/provider';
import * as icons from '../../material/builtin';
import { en as words } from './labels';

export interface SearchInputProps extends Omit<InputProps, 'type' | 'actions' | 'showCount' | 'prefix' | 'suffix' | 'startIcon' | 'endIcon'> {
  /** Called with the text when Enter is pressed. */
  onSearch?: ((value: string) => void) | undefined;
  /** Called after the field is cleared, by the × or Escape. The field's onChange also gets an empty value. */
  onClear?: (() => void) | undefined;
  /** The clear button's name. Default: "Clear search". */
  clearLabel?: string | undefined;
  /** Shows a small loader in place of the search icon while results load. Default: false. */
  loading?: boolean | undefined;
  /** The loader's name, announced when it appears. Default: "Searching". */
  loadingLabel?: string | undefined;
}

function SearchInputRender({ ref, ...props }: SearchInputProps & React.RefAttributes<HTMLInputElement>) {
  const nameRef = useNameCheck('SearchInput', NAME_HOW.field);   // warns when it has no accessible name
  props = useFieldControl(props);   // the props a surrounding Field hands it, at any depth
  const sds = useSettings(words);
  const rest = omit(props, { size: 1, invalid: 1, className: 1, style: 1, onSearch: 1, onClear: 1, clearLabel: 1, loading: 1, loadingLabel: 1 } as const);
  const size = oneOf(SIZES, useControlSize(props.size), 'md');
  const invalid = isInvalid(props.invalid, rest['aria-invalid']);
  if (invalid) rest['aria-invalid'] = true;
  const el = React.useRef<HTMLInputElement | null>(null);
  const [held, setTyped, controlled] = useControllable<string | number | readonly string[]>(props.value, String(props.defaultValue ?? ''), 'SearchInput', 'value');
  const text = String(held ?? '');
  const locked = !!rest.disabled || !!rest.readOnly;
  // A form reset empties the field (or puts defaultValue back): the × follows it, instead of staying on an empty field.
  useFormReset(el, () => { if (!controlled) setTyped(String(props.defaultValue ?? '')); });

  const clear = () => {
    const i = el.current;
    if (!i) return;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (setValue && setValue.set) setValue.set.call(i, ''); else i.value = '';
    i.dispatchEvent(new Event('input', { bubbles: true }));
    if (!controlled) setTyped('');
    i.focus();
    if (props.onClear) props.onClear();
  };
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => { if (!controlled) setTyped(e.target.value); if (rest.onChange) rest.onChange(e); };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (rest.onKeyDown) rest.onKeyDown(e);
    if (e.defaultPrevented || isComposing(e)) return;
    if (e.key === 'Escape' && e.currentTarget.value !== '' && !locked) { e.preventDefault(); e.stopPropagation(); clear(); }
    else if (e.key === 'Enter' && props.onSearch) props.onSearch(e.currentTarget.value);
  };
  const mergedRef = useMergedRef(ref, (n) => { el.current = n; nameRef(n); });
  return (
    <span className={cn('srp-input srp-search-input', 'srp-input--size-' + size, invalid && 'srp-input--invalid', rest.disabled && 'srp-input--disabled', rest.readOnly && !rest.disabled && 'srp-input--readonly', props.className)} data-invalid={invalid ? '' : undefined} data-disabled={rest.disabled ? '' : undefined} data-readonly={rest.readOnly && !rest.disabled ? '' : undefined}
      style={props.style} data-component="search-input" data-size={size} onMouseDown={(e) => pressFocuses(el)(e)}>
      <span className="srp-input__icon srp-input__icon--start srp-search-input__icon" aria-hidden={props.loading ? undefined : true}>
        {props.loading ? <Loader size="sm" delay={0} label={props.loadingLabel ?? sds.labels.searching} /> : <Icon icon={icons.Search} />}
      </span>
      <input {...rest} ref={mergedRef}
        type="search" enterKeyHint={rest.enterKeyHint || 'search'} className="srp-input__field" onChange={onChange} onKeyDown={onKeyDown} />
      {text !== '' && !locked ? (
        <span className="srp-input__actions">
          <InputAction className="srp-search-input__clear" icon={icons.Close} label={props.clearLabel || sds.labels.clearSearch} aria-controls={rest.id}
            onClick={clear} onMouseDown={(e) => e.preventDefault()} />
        </span>
      ) : null}
    </span>
  );
}

/* SearchInput: an Input for searching: a search icon at the start, type="search", and a × at the end once
   something is typed, which clears the field and puts focus back in it. Escape clears it too, and Enter calls
   onSearch. Clearing fires the input's own onChange with an empty value, so controlled and uncontrolled fields
   both work. It uses Input's box and tokens: className and style go to the box; ref and every other prop to the
   <input>. */
/** A search field: a search icon, a clear button once something is typed, Escape to clear and Enter to search. */
export const SearchInput = /* @__PURE__ */ named('SearchInput', SearchInputRender);
