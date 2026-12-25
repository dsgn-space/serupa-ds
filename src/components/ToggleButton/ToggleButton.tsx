'use client';
import * as React from 'react';
import { useControllable } from '../../internal/controllable';
import { cn, oneOf, useIsoLayoutEffect } from '../../internal/cn';
import { ButtonBase, type ButtonAsButtonProps } from '../Button/Button';
import type { IconSource } from '../Icon/Icon';
import { named } from '../../internal/component';

export interface ToggleButtonProps extends Omit<ButtonAsButtonProps, 'variant' | 'destructive' | 'loading' | 'loadingLabel'> {
  /** Whether it's on (controlled). Use with onPressedChange. */
  pressed?: boolean | undefined;
  /** Whether it starts on (uncontrolled). Default: false. */
  defaultPressed?: boolean | undefined;
  /** Called with the new state when it's pressed. */
  onPressedChange?: ((pressed: boolean) => void) | undefined;
  /** 'outline' (default) or 'ghost' (for toolbars). */
  variant?: 'outline' | 'ghost' | undefined;
  /** Icon-only: an icon name (custom or Material Symbols) or element, in a square at the size's height, in place of children; give it an aria-label. */
  icon?: IconSource | undefined;
}

function ToggleButtonRender({ ref, ...props }: ToggleButtonProps & React.RefAttributes<HTMLButtonElement>) {
  const { pressed, defaultPressed, onPressedChange, variant, className, onClick, ...rest } = props;
  const [pressedIn, setOwn, controlled] = useControllable<boolean>(pressed, !!defaultPressed, 'ToggleButton', 'pressed');
  const on = !!pressedIn;
  // Pressed as last rendered, or as the last click set it (uncontrolled): two quick clicks turn it on and off again.
  const now = React.useRef(on);
  useIsoLayoutEffect(() => { now.current = on; }, [on]);
  const v = oneOf(['outline', 'ghost'] as const, variant, 'outline');
  return (
    <ButtonBase {...rest} ref={ref} variant={v} aria-pressed={on}
      className={cn('srp-toggle-button', on && 'srp-toggle-button--pressed', className)}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        if (onClick) onClick(e);
        if (e.defaultPrevented) return;
        const next = !now.current;
        if (!controlled) { now.current = next; setOwn(next); }   // controlled, it's the app's until it renders it
        if (onPressedChange) onPressedChange(next);
      }} />
  );
}

/* ToggleButton: a Button that stays on or off (aria-pressed), for a setting that applies right away: bold,
   mute, show grid. On, it's accent-subtle with fg-accent text. Every Button prop but variant, destructive and
   loading goes through. */
/** A Button that turns something on and off, with aria-pressed: bold, mute, show grid. */
export const ToggleButton = /* @__PURE__ */ named('ToggleButton', ToggleButtonRender);
