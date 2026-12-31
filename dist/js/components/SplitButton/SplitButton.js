"use client";

// src/components/SplitButton/SplitButton.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, omit, useLatest } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import * as icons from "../../material/builtin.js";
import { Button } from "../Button/Button.js";
import { IconButton } from "../IconButton/IconButton.js";
import { Menu } from "../Menu/Menu.js";
var OWN = {
  children: 1,
  onClick: 1,
  menu: 1,
  menuLabel: 1,
  variant: 1,
  size: 1,
  destructive: 1,
  startIcon: 1,
  disabled: 1,
  loading: 1,
  placement: 1,
  open: 1,
  defaultOpen: 1,
  onOpenChange: 1,
  className: 1
};
function SplitButtonRender(t0) {
  const $ = _c(35);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, OWN);
  const variant = props.variant === "secondary" || props.variant === "outline" ? props.variant : "primary";
  const size = props.size === "sm" || props.size === "md" || props.size === "lg" ? props.size : void 0;
  const label = rest["aria-label"];
  const labelledBy = rest["aria-labelledby"];
  delete rest["aria-label"];
  delete rest["aria-labelledby"];
  const [startOpen, setStartOpen] = React.useState(!!props.defaultOpen);
  const [wasDisabled, setWasDisabled] = React.useState(!!props.disabled);
  if (!!props.disabled !== wasDisabled) {
    setWasDisabled(!!props.disabled);
    if (props.disabled && startOpen) {
      setStartOpen(false);
    }
  }
  const latest = useLatest(props.onOpenChange);
  let t1;
  if ($[0] !== latest) {
    t1 = (o, details) => {
      if (!o) {
        setStartOpen(false);
      }
      latest.current?.(o, details);
    };
    $[0] = latest;
    $[1] = t1;
  } else {
    t1 = $[1];
  }
  const onOpenChange = t1;
  const t2 = cn("srp-split-button", props.className);
  let t3;
  if ($[2] !== props.children || $[3] !== props.destructive || $[4] !== props.disabled || $[5] !== props.loading || $[6] !== props.onClick || $[7] !== props.startIcon || $[8] !== size || $[9] !== variant) {
    t3 = /* @__PURE__ */ React.createElement(Button, { size, variant, destructive: props.destructive, startIcon: props.startIcon, disabled: props.disabled, loading: props.loading, onClick: props.onClick }, props.children);
    $[2] = props.children;
    $[3] = props.destructive;
    $[4] = props.disabled;
    $[5] = props.loading;
    $[6] = props.onClick;
    $[7] = props.startIcon;
    $[8] = size;
    $[9] = variant;
    $[10] = t3;
  } else {
    t3 = $[10];
  }
  const t4 = props.disabled ? "off" : "on";
  const t5 = props.placement ?? "bottom-end";
  const t6 = props.open === void 0 ? void 0 : !props.disabled && props.open;
  const t7 = !props.disabled && startOpen;
  let t8;
  if ($[11] !== props.destructive || $[12] !== props.disabled || $[13] !== props.menuLabel || $[14] !== size || $[15] !== variant) {
    t8 = /* @__PURE__ */ React.createElement(IconButton, { className: "srp-split-button__menu", size, variant, destructive: props.destructive, disabled: props.disabled, icon: icons.ExpandMore, label: props.menuLabel });
    $[11] = props.destructive;
    $[12] = props.disabled;
    $[13] = props.menuLabel;
    $[14] = size;
    $[15] = variant;
    $[16] = t8;
  } else {
    t8 = $[16];
  }
  let t9;
  if ($[17] !== onOpenChange || $[18] !== props.menu || $[19] !== t4 || $[20] !== t5 || $[21] !== t6 || $[22] !== t7 || $[23] !== t8) {
    t9 = /* @__PURE__ */ React.createElement(Menu, { key: t4, placement: t5, open: t6, defaultOpen: t7, onOpenChange, trigger: t8 }, props.menu);
    $[17] = onOpenChange;
    $[18] = props.menu;
    $[19] = t4;
    $[20] = t5;
    $[21] = t6;
    $[22] = t7;
    $[23] = t8;
    $[24] = t9;
  } else {
    t9 = $[24];
  }
  let t10;
  if ($[25] !== label || $[26] !== labelledBy || $[27] !== t3 || $[28] !== t9) {
    t10 = /* @__PURE__ */ React.createElement("div", { role: "group", "aria-label": label, "aria-labelledby": labelledBy, "data-component": "button-group", "data-orientation": "horizontal", className: "srp-button-group srp-button-group--attached" }, t3, t9);
    $[25] = label;
    $[26] = labelledBy;
    $[27] = t3;
    $[28] = t9;
    $[29] = t10;
  } else {
    t10 = $[29];
  }
  let t11;
  if ($[30] !== ref || $[31] !== rest || $[32] !== t10 || $[33] !== t2) {
    t11 = /* @__PURE__ */ React.createElement("div", { ...rest, ref, className: t2, "data-component": "split-button" }, t10);
    $[30] = ref;
    $[31] = rest;
    $[32] = t10;
    $[33] = t2;
    $[34] = t11;
  } else {
    t11 = $[34];
  }
  return t11;
}
var SplitButton = /* @__PURE__ */ named("SplitButton", SplitButtonRender);
export {
  SplitButton
};
//# sourceMappingURL=SplitButton.js.map
