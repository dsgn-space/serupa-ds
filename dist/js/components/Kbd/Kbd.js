"use client";

// src/components/Kbd/Kbd.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, omit } from "../../internal/cn.js";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden.js";
import { named } from "../../internal/component.js";
import { useSettings } from "../../internal/provider.js";
import { en as words } from "./labels.js";
import { useApple } from "../../internal/keys.js";
import { isApple } from "../../internal/keys.js";
var NAMED = {
  mod: ["\u2318", "Command", "Ctrl", "Control"],
  cmd: ["\u2318", "Command", "\u229E", "Windows"],
  meta: ["\u2318", "Command", "\u229E", "Windows"],
  ctrl: ["\u2303", "Control", "Ctrl", "Control"],
  control: ["\u2303", "Control", "Ctrl", "Control"],
  alt: ["\u2325", "Option", "Alt", "Alt"],
  option: ["\u2325", "Option", "Alt", "Alt"],
  shift: ["\u21E7", "Shift", "Shift", "Shift"],
  enter: ["\u21B5", "Enter", "Enter", "Enter"],
  return: ["\u21B5", "Return", "Enter", "Enter"],
  backspace: ["\u232B", "Backspace", "Backspace", "Backspace"],
  delete: ["\u2326", "Delete", "Del", "Delete"],
  esc: ["Esc", "Escape", "Esc", "Escape"],
  escape: ["Esc", "Escape", "Esc", "Escape"],
  tab: ["\u21E5", "Tab", "Tab", "Tab"],
  space: ["Space", "Space", "Space", "Space"],
  up: ["\u2191", "Up arrow", "\u2191", "Up arrow"],
  down: ["\u2193", "Down arrow", "\u2193", "Down arrow"],
  left: ["\u2190", "Left arrow", "\u2190", "Left arrow"],
  right: ["\u2192", "Right arrow", "\u2192", "Right arrow"],
  // KeyboardEvent.key's names, as useShortcut takes them (L8E57).
  arrowup: ["\u2191", "Up arrow", "\u2191", "Up arrow"],
  arrowdown: ["\u2193", "Down arrow", "\u2193", "Down arrow"],
  arrowleft: ["\u2190", "Left arrow", "\u2190", "Left arrow"],
  arrowright: ["\u2192", "Right arrow", "\u2192", "Right arrow"],
  home: ["\u2196", "Home", "Home", "Home"],
  end: ["\u2198", "End", "End", "End"],
  pageup: ["\u21DE", "Page Up", "PgUp", "Page Up"],
  pgup: ["\u21DE", "Page Up", "PgUp", "Page Up"],
  pagedown: ["\u21DF", "Page Down", "PgDn", "Page Down"],
  pgdn: ["\u21DF", "Page Down", "PgDn", "Page Down"],
  capslock: ["\u21EA", "Caps Lock", "Caps Lock", "Caps Lock"],
  insert: ["Ins", "Insert", "Ins", "Insert"],
  ins: ["Ins", "Insert", "Ins", "Insert"],
  fn: ["fn", "Function", "Fn", "Function"]
};
var keyClass = (shown) => [...shown].length === 1 ? "srp-kbd__key srp-kbd__key--char" : "srp-kbd__key";
function Key(t0) {
  const $ = _c(19);
  const {
    k,
    apple,
    say
  } = t0;
  const n = NAMED[k === " " ? "space" : k.length > 1 ? k.toLowerCase().replace(/[\s_-]/g, "") : k.toLowerCase()];
  if (!n) {
    let t12;
    if ($[0] !== k) {
      t12 = k.length === 1 ? k.toUpperCase() : k;
      $[0] = k;
      $[1] = t12;
    } else {
      t12 = $[1];
    }
    const up = t12;
    let t22;
    if ($[2] !== up) {
      t22 = keyClass(up);
      $[2] = up;
      $[3] = t22;
    } else {
      t22 = $[3];
    }
    let t32;
    if ($[4] !== t22 || $[5] !== up) {
      t32 = /* @__PURE__ */ React.createElement("kbd", { className: t22 }, up);
      $[4] = t22;
      $[5] = up;
      $[6] = t32;
    } else {
      t32 = $[6];
    }
    return t32;
  }
  const shown = apple ? n[0] : n[2];
  const t1 = apple ? n[1] : n[3];
  let t2;
  if ($[7] !== say || $[8] !== t1) {
    t2 = say(t1);
    $[7] = say;
    $[8] = t1;
    $[9] = t2;
  } else {
    t2 = $[9];
  }
  const name = t2;
  let t3;
  if ($[10] !== shown) {
    t3 = keyClass(shown);
    $[10] = shown;
    $[11] = t3;
  } else {
    t3 = $[11];
  }
  const t4 = shown === name ? void 0 : name;
  let t5;
  if ($[12] !== name || $[13] !== shown) {
    t5 = shown === name ? shown : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { "aria-hidden": true }, shown), /* @__PURE__ */ React.createElement(VisuallyHidden, null, name));
    $[12] = name;
    $[13] = shown;
    $[14] = t5;
  } else {
    t5 = $[14];
  }
  let t6;
  if ($[15] !== t3 || $[16] !== t4 || $[17] !== t5) {
    t6 = /* @__PURE__ */ React.createElement("kbd", { className: t3, title: t4 }, t5);
    $[15] = t3;
    $[16] = t4;
    $[17] = t5;
    $[18] = t6;
  } else {
    t6 = $[18];
  }
  return t6;
}
function KbdRender(t0) {
  const $ = _c(10);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, {
    keys: 1,
    size: 1,
    className: 1,
    children: 1
  });
  const sds = useSettings(words);
  const say = sds.labels.keyName;
  const apple = useApple();
  const size = props.size === "sm" ? "sm" : "md";
  const keys = props.keys && props.keys.length ? props.keys : typeof props.children === "string" ? [props.children] : null;
  const cls = cn("srp-kbd", "srp-kbd--size-" + size, props.className);
  if (!keys) {
    return /* @__PURE__ */ React.createElement("kbd", { ...rest, ref, className: cn(cls, "srp-kbd--single"), "data-component": "kbd", "data-size": size }, /* @__PURE__ */ React.createElement("kbd", { className: "srp-kbd__key" }, props.children));
  }
  const t1 = cn(cls, keys.length === 1 && "srp-kbd--single");
  const t2 = "kbd";
  let t3;
  if ($[0] !== apple || $[1] !== say || $[2] !== size) {
    t3 = (k, i) => /* @__PURE__ */ React.createElement(React.Fragment, { key: i }, i > 0 && size === "md" ? /* @__PURE__ */ React.createElement("span", { className: "srp-kbd__plus", "aria-hidden": true }, "+") : null, /* @__PURE__ */ React.createElement(Key, { k, apple, say }));
    $[0] = apple;
    $[1] = say;
    $[2] = size;
    $[3] = t3;
  } else {
    t3 = $[3];
  }
  const t4 = keys.map(t3);
  let t5;
  if ($[4] !== ref || $[5] !== rest || $[6] !== size || $[7] !== t1 || $[8] !== t4) {
    t5 = /* @__PURE__ */ React.createElement("kbd", { ...rest, ref, className: t1, "data-component": t2, "data-size": size }, t4);
    $[4] = ref;
    $[5] = rest;
    $[6] = size;
    $[7] = t1;
    $[8] = t4;
    $[9] = t5;
  } else {
    t5 = $[9];
  }
  return t5;
}
var Kbd = /* @__PURE__ */ named("Kbd", KbdRender);
export {
  Kbd,
  isApple
};
//# sourceMappingURL=Kbd.js.map
