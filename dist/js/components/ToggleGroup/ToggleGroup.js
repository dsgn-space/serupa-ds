"use client";

// src/components/ToggleGroup/ToggleGroup.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, oneOf, omit, useIsoLayoutEffect } from "../../internal/cn.js";
import { ariaOn } from "../../internal/ariaOn.js";
import { named } from "../../internal/component.js";
import { ButtonGroup } from "../ButtonGroup/ButtonGroup.js";
import { useControllable } from "../../internal/controllable.js";
import { flattenChildren } from "../../internal/children.js";
function ToggleGroupRender(t0) {
  const $ = _c(17);
  const {
    ref,
    ...props
  } = t0;
  const off = !!props.disabled || ariaOn(props["aria-disabled"]);
  const rest = omit(props, {
    selectionMode: 1,
    value: 1,
    defaultValue: 1,
    onValueChange: 1,
    required: 1,
    disabled: 1,
    size: 1,
    variant: 1,
    attached: 1,
    orientation: 1,
    className: 1,
    children: 1
  });
  const vertical = oneOf(["horizontal", "vertical"], props.orientation, "horizontal") === "vertical";
  const single = props.selectionMode !== "multiple";
  const [value, setOwn] = useControllable(props.value, props.defaultValue || [], "ToggleGroup", "value");
  const live = React.useRef(value);
  let t1;
  let t2;
  if ($[0] !== value) {
    t1 = () => {
      live.current = value;
    };
    t2 = [value];
    $[0] = value;
    $[1] = t1;
    $[2] = t2;
  } else {
    t1 = $[1];
    t2 = $[2];
  }
  useIsoLayoutEffect(t1, t2);
  const change = (next) => {
    if (props.value === void 0) {
      live.current = next;
      setOwn(next);
    }
    if (props.onValueChange) {
      props.onValueChange(next);
    }
  };
  const blocked = (on) => single && !on && !!props.required;
  const press = (v, on_0) => {
    if (single) {
      if (on_0) {
        change([v]);
      } else {
        change([]);
      }
      return;
    }
    const now = live.current;
    change(on_0 ? now.includes(v) ? now : now.concat(v) : now.filter((x) => x !== v));
  };
  const children = flattenChildren(props.children).map(function(child) {
    if (!React.isValidElement(child) || child.props.value == null) {
      return child;
    }
    const v_0 = String(child.props.value);
    const own = child.props;
    return React.cloneElement(child, {
      pressed: value.indexOf(v_0) >= 0,
      onPressedChange: (on_1) => {
        if (blocked(on_1)) {
          return;
        }
        if (own.onPressedChange) {
          own.onPressedChange(on_1);
        }
      },
      size: own.size ?? props.size,
      variant: own.variant ?? props.variant,
      disabled: own.disabled || off
    });
  });
  const T0 = ButtonGroup;
  const t3 = single ? "single" : "multiple";
  const t4 = off ? "" : void 0;
  let t5;
  if ($[3] !== t3 || $[4] !== t4) {
    t5 = {
      "data-component": "toggle-group",
      "data-type": t3,
      "data-disabled": t4
    };
    $[3] = t3;
    $[4] = t4;
    $[5] = t5;
  } else {
    t5 = $[5];
  }
  const t6 = off || void 0;
  const t7 = (e) => {
    if (rest.onClick) {
      rest.onClick(e);
    }
    const b = e.defaultPrevented ? null : e.target.closest("button[value]");
    if (!b || b.closest('[data-component="toggle-group"]') !== e.currentTarget || b.disabled) {
      return;
    }
    const v_1 = b.value;
    const on_2 = !live.current.includes(v_1);
    if (!blocked(on_2)) {
      press(v_1, on_2);
    }
  };
  const t8 = vertical ? "vertical" : "horizontal";
  const t9 = props.attached;
  const t10 = cn("srp-toggle-group", props.className);
  let t11;
  if ($[6] !== T0 || $[7] !== children || $[8] !== props || $[9] !== ref || $[10] !== rest || $[11] !== t10 || $[12] !== t5 || $[13] !== t6 || $[14] !== t7 || $[15] !== t8) {
    t11 = /* @__PURE__ */ React.createElement(T0, { ...rest, ref, ...t5, "aria-disabled": t6, onClick: t7, orientation: t8, attached: t9, className: t10 }, children);
    $[6] = T0;
    $[7] = children;
    $[8] = props;
    $[9] = ref;
    $[10] = rest;
    $[11] = t10;
    $[12] = t5;
    $[13] = t6;
    $[14] = t7;
    $[15] = t8;
    $[16] = t11;
  } else {
    t11 = $[16];
  }
  return t11;
}
var ToggleGroup = /* @__PURE__ */ named("ToggleGroup", ToggleGroupRender);
export {
  ToggleGroup
};
//# sourceMappingURL=ToggleGroup.js.map
