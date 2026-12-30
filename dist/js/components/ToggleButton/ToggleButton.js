"use client";

// src/components/ToggleButton/ToggleButton.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { cn, oneOf, useIsoLayoutEffect } from "../../internal/cn.js";
import { ButtonBase } from "../Button/Button.js";
import { named } from "../../internal/component.js";
function ToggleButtonRender(t0) {
  const $ = _c(16);
  const {
    ref,
    ...props
  } = t0;
  const {
    pressed,
    defaultPressed,
    onPressedChange,
    variant,
    className,
    onClick,
    ...rest
  } = props;
  const [pressedIn, setOwn, controlled] = useControllable(pressed, !!defaultPressed, "ToggleButton", "pressed");
  const on = !!pressedIn;
  const now = React.useRef(on);
  let t1;
  let t2;
  if ($[0] !== on) {
    t1 = () => {
      now.current = on;
    };
    t2 = [on];
    $[0] = on;
    $[1] = t1;
    $[2] = t2;
  } else {
    t1 = $[1];
    t2 = $[2];
  }
  useIsoLayoutEffect(t1, t2);
  const v = oneOf(["outline", "ghost"], variant, "outline");
  const T0 = ButtonBase;
  const t3 = cn("srp-toggle-button", on && "srp-toggle-button--pressed", className);
  let t4;
  if ($[3] !== controlled || $[4] !== onClick || $[5] !== onPressedChange || $[6] !== setOwn) {
    t4 = (e) => {
      if (onClick) {
        onClick(e);
      }
      if (e.defaultPrevented) {
        return;
      }
      const next = !now.current;
      if (!controlled) {
        now.current = next;
        setOwn(next);
      }
      if (onPressedChange) {
        onPressedChange(next);
      }
    };
    $[3] = controlled;
    $[4] = onClick;
    $[5] = onPressedChange;
    $[6] = setOwn;
    $[7] = t4;
  } else {
    t4 = $[7];
  }
  let t5;
  if ($[8] !== T0 || $[9] !== on || $[10] !== ref || $[11] !== rest || $[12] !== t3 || $[13] !== t4 || $[14] !== v) {
    t5 = /* @__PURE__ */ React.createElement(T0, { ...rest, ref, variant: v, "aria-pressed": on, className: t3, onClick: t4 });
    $[8] = T0;
    $[9] = on;
    $[10] = ref;
    $[11] = rest;
    $[12] = t3;
    $[13] = t4;
    $[14] = v;
    $[15] = t5;
  } else {
    t5 = $[15];
  }
  return t5;
}
var ToggleButton = /* @__PURE__ */ named("ToggleButton", ToggleButtonRender);
export {
  ToggleButton
};
//# sourceMappingURL=ToggleButton.js.map
