import * as React from 'react';
import { cn } from './cn';
import { fieldName } from './fieldName';
import { useSettings } from './provider';
import { Icon } from '../components/Icon/Icon';
import { en as words } from '../components/Input/labels';
import * as icons from '../material/builtin';

const never = () => () => {};

/* The × of a clearable field, drawn as an Input's icon action: it empties the field, and a press leaves focus where it
   is (the field's own clear puts it in the field). Named "Clear" and the field's label ("Clear Due date"). A field
   people can empty by typing keeps it out of the Tab order, as Combobox's is; one with no other way to empty it
   (Select, PeriodPicker, CascadeSelect) gives it a Tab stop. */
export function ClearButton({ field, className, tabStop, onClear }: {
  field: React.RefObject<Parameters<typeof fieldName>[0]>;
  className?: string | undefined;
  tabStop?: boolean | undefined;
  onClear: () => void;
}) {
  const sds = useSettings(words);
  // The field's label is the page's, so it's read from there: once the field is drawn, and at each render after.
  const name = React.useSyncExternalStore(never, () => fieldName(field.current), () => '');
  return (
    <button type="button" tabIndex={tabStop ? undefined : -1} className={cn('srp-input-action srp-input-action--icon srp-input-action--clear', className)} aria-label={sds.labels.clearValue(name)}
      onMouseDown={(e) => e.preventDefault()} onClick={onClear}>
      <span className="srp-input-action__icon" aria-hidden><Icon icon={icons.Close} /></span>
    </button>
  );
}

/** Empties a native field as if people had: its onChange runs, so a controlled field's app hears it too. */
export function emptyNative(el: HTMLInputElement | HTMLSelectElement) {
  const select = el.tagName === 'SELECT', proto = select ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  const value = Object.getOwnPropertyDescriptor(proto, 'value');
  if (value && value.set) value.set.call(el, ''); else el.value = '';
  el.dispatchEvent(new Event('input', { bubbles: true }));
  if (select) el.dispatchEvent(new Event('change', { bubbles: true }));
}
