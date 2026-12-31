'use client';
import * as React from 'react';
import { cn, oneOf, omit, useIsoLayoutEffect } from '../../internal/cn';
import { ariaOn } from '../../internal/ariaOn';
import { named } from '../../internal/component';
import { ButtonGroup, type ButtonGroupProps } from '../ButtonGroup/ButtonGroup';
import type { ToggleButtonProps } from '../ToggleButton/ToggleButton';
import { useControllable } from '../../internal/controllable';
import { flattenChildren } from '../../internal/children';

export interface ToggleGroupProps extends Omit<ButtonGroupProps, 'defaultValue' | 'onChange'> {
  /** 'single' (default): turning one on turns the others off, and pressing the one that's on turns it off. 'multiple': each turns on and off by itself. */
  selectionMode?: 'single' | 'multiple' | undefined;
  /** The values of the buttons that are on (controlled). Use with onValueChange. */
  value?: string[] | undefined;
  /** The values of the buttons that are on at first (uncontrolled). */
  defaultValue?: string[] | undefined;
  /** Called with the values of the buttons that are on, when one is pressed. */
  onValueChange?: ((value: string[]) => void) | undefined;
  /** With selectionMode="single": one button always stays on, so pressing the one that's on does nothing. Default: false. */
  required?: boolean | undefined;
  /** Turns every button off and out of use. */
  disabled?: boolean | undefined;
  /** The buttons' size, for those that don't set their own. */
  size?: ToggleButtonProps['size'] | undefined;
  /** The buttons' variant, for those that don't set their own: 'outline' (default) or 'ghost'. */
  variant?: ToggleButtonProps['variant'] | undefined;
  /** ToggleButtons, each with a value ("bold", "left"). Other children render as they are. */
  children?: React.ReactNode | undefined;
}

function ToggleGroupRender({ ref, ...props }: ToggleGroupProps & React.RefAttributes<HTMLDivElement>) {
  // aria-disabled passed straight in is the same as disabled: every button in it is disabled.
  const off = !!props.disabled || ariaOn(props['aria-disabled']);
  const rest = omit(props, { selectionMode: 1, value: 1, defaultValue: 1, onValueChange: 1, required: 1, disabled: 1, size: 1, variant: 1, attached: 1, orientation: 1, className: 1, children: 1 });
  const vertical = oneOf(['horizontal', 'vertical'] as const, props.orientation, 'horizontal') === 'vertical';
  const single = props.selectionMode !== 'multiple';
  const [value, setOwn] = useControllable<string[]>(props.value, props.defaultValue || [], 'ToggleGroup', 'value');
  // The value a second quick press starts from: the one just set, before React draws it, so pressing two buttons
  // at once keeps both. A controlled value stays the app's until it renders it.
  const live = React.useRef(value);
  useIsoLayoutEffect(() => { live.current = value; }, [value]);
  const change = (next: string[]) => {
    if (props.value === undefined) { live.current = next; setOwn(next); }
    if (props.onValueChange) props.onValueChange(next);
  };
  // Pressing the one that's on in a required single group does nothing: no value change, and no button change either.
  const blocked = (on: boolean) => single && !on && !!props.required;
  const press = (v: string, on: boolean) => {
    if (single) { if (on) change([v]); else change([]); return; }
    const now = live.current;
    change(on ? (now.includes(v) ? now : now.concat(v)) : now.filter((x) => x !== v));
  };
  // Opened Fragments too, so `{justify && <><ToggleButton /><ToggleButton /></>}` share the group's value.
  const children = flattenChildren(props.children).map(function (child) {
    if (!React.isValidElement<ToggleButtonProps>(child) || child.props.value == null) return child;
    const v = String(child.props.value), own = child.props;
    return React.cloneElement(child, {
      pressed: value.indexOf(v) >= 0,
      // The group's value changes in onClick below, from the value just set: a closure made here can't read it.
      onPressedChange: (on: boolean) => { if (blocked(on)) return; if (own.onPressedChange) own.onPressedChange(on); },
      size: own.size ?? props.size,
      variant: own.variant ?? props.variant,
      disabled: own.disabled || off,
    });
  });
  // A ButtonGroup, so it looks, lays out and wraps the same (GP1). size goes to each button rather than through
  // ButtonGroup's, so a button's own size still wins.
  return (
    <ButtonGroup {...rest} ref={ref} {...{ 'data-component': 'toggle-group', 'data-type': single ? 'single' : 'multiple', 'data-disabled': off ? '' : undefined }}
      aria-disabled={off || undefined}
      onClick={(e: React.MouseEvent<HTMLDivElement>) => {
        if (rest.onClick) rest.onClick(e);
        // After the button's own click: one it prevented changes nothing, as it doesn't change the button.
        const b = e.defaultPrevented ? null : (e.target as Element).closest<HTMLButtonElement>('button[value]');
        if (!b || b.closest('[data-component="toggle-group"]') !== e.currentTarget || b.disabled) return;
        const v = b.value, on = !live.current.includes(v);
        if (!blocked(on)) press(v, on);
      }}
      orientation={vertical ? 'vertical' : 'horizontal'} attached={props.attached} className={cn('srp-toggle-group', props.className)}>
      {children}
    </ButtonGroup>
  );
}

/* ToggleGroup: a ButtonGroup whose ToggleButtons share one value. With selectionMode="single" it works like a set of
   radios that can all be off (text alignment, a view mode in a toolbar); with selectionMode="multiple" each button is its
   own setting but the group reports them together (bold, italic, underline). Each button keeps aria-pressed and
   its own Tab stop, as in a ButtonGroup; inside a Toolbar the arrow keys move between them. */
/** ToggleButtons that share one value: one on at a time, or any number. */
export const ToggleGroup = /* @__PURE__ */ named('ToggleGroup', ToggleGroupRender);
