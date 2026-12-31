"use client";

// src/components/KeyboardShortcuts/KeyboardShortcuts.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, hasContent, omit } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useSettings } from "../../internal/provider.js";
import { characterKey, current, none, on, parse, setSingleKeys, singleKeysOn, useShortcut, watch } from "../../internal/shortcuts.js";
import { Dialog } from "../Dialog/Dialog.js";
import { Kbd } from "../Kbd/Kbd.js";
import { Switch } from "../Switch/Switch.js";
import { DescriptionItem, DescriptionList } from "../DescriptionList/DescriptionList.js";
import { en as words } from "./labels.js";
function KeyboardShortcutsRender(t0) {
  const $ = _c(42);
  const {
    ref,
    ...props
  } = t0;
  const sds = useSettings(words);
  const labels = sds.labels;
  const rest = omit(props, {
    title: 1,
    shortcuts: 1,
    helpKeys: 1,
    open: 1,
    defaultOpen: 1,
    onOpenChange: 1,
    className: 1
  });
  const [own, setOwn] = React.useState(!!props.defaultOpen);
  const open = props.open != null ? props.open : own;
  const {
    onOpenChange
  } = props;
  let t1;
  if ($[0] !== onOpenChange || $[1] !== props.open) {
    t1 = (next, details) => {
      if (props.open == null) {
        setOwn(next);
      }
      if (onOpenChange) {
        onOpenChange(next, details);
      }
    };
    $[0] = onOpenChange;
    $[1] = props.open;
    $[2] = t1;
  } else {
    t1 = $[2];
  }
  const change = t1;
  let t2;
  if ($[3] !== props.helpKeys) {
    t2 = props.helpKeys === false ? null : props.helpKeys && props.helpKeys.length ? props.helpKeys : ["?"];
    $[3] = props.helpKeys;
    $[4] = t2;
  } else {
    t2 = $[4];
  }
  const help = t2;
  let t3;
  if ($[5] !== help) {
    t3 = help || [];
    $[5] = help;
    $[6] = t3;
  } else {
    t3 = $[6];
  }
  let t4;
  if ($[7] !== change) {
    t4 = () => change(true, {
      reason: "trigger"
    });
    $[7] = change;
    $[8] = t4;
  } else {
    t4 = $[8];
  }
  const t5 = !!help && !open;
  let t6;
  if ($[9] !== labels.showShortcuts || $[10] !== t5) {
    t6 = {
      description: labels.showShortcuts,
      enabled: t5
    };
    $[9] = labels.showShortcuts;
    $[10] = t5;
    $[11] = t6;
  } else {
    t6 = $[11];
  }
  useShortcut(t3, t4, t6);
  const live = React.useSyncExternalStore(watch, current, none);
  const singleKeys = React.useSyncExternalStore(watch, singleKeysOn, on);
  const single1 = _temp;
  let t7;
  if ($[12] !== help || $[13] !== live || $[14] !== props.shortcuts) {
    t7 = !!help && single1(help) || live.some(characterKey) || (props.shortcuts || []).some((x) => single1(x.keys));
    $[12] = help;
    $[13] = live;
    $[14] = props.shortcuts;
    $[15] = t7;
  } else {
    t7 = $[15];
  }
  const hasSingle = t7;
  let t8;
  if ($[16] !== change || $[17] !== hasSingle || $[18] !== help || $[19] !== labels.generalShortcuts || $[20] !== labels.keyboardShortcuts || $[21] !== labels.showShortcuts || $[22] !== labels.singleKeyHint || $[23] !== labels.singleKeyShortcuts || $[24] !== live || $[25] !== open || $[26] !== props.className || $[27] !== props.shortcuts || $[28] !== props.title || $[29] !== ref || $[30] !== rest || $[31] !== singleKeys) {
    const groups = /* @__PURE__ */ new Map();
    const seen = /* @__PURE__ */ new Set();
    for (const s of [...props.shortcuts || [], ...live.filter(_temp2), ...help && open ? [{
      keys: help,
      description: labels.showShortcuts
    }] : []]) {
      const name = s.group || labels.generalShortcuts;
      const key = JSON.stringify([name, s.keys, s.description]);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      groups.set(name, (groups.get(name) || []).concat({
        keys: s.keys,
        description: s.description || ""
      }));
    }
    let t9;
    if ($[33] !== props.className) {
      t9 = cn("srp-keyboard-shortcuts", props.className);
      $[33] = props.className;
      $[34] = t9;
    } else {
      t9 = $[34];
    }
    let t10;
    if ($[35] !== labels || $[36] !== props.title) {
      t10 = hasContent(props.title) ? props.title : labels.keyboardShortcuts;
      $[35] = labels;
      $[36] = props.title;
      $[37] = t10;
    } else {
      t10 = $[37];
    }
    let t11;
    if ($[38] !== hasSingle || $[39] !== labels || $[40] !== singleKeys) {
      t11 = hasSingle ? /* @__PURE__ */ React.createElement(Switch, { className: "srp-keyboard-shortcuts__single", checked: singleKeys, onCheckedChange: setSingleKeys, description: labels.singleKeyHint }, labels.singleKeyShortcuts) : void 0;
      $[38] = hasSingle;
      $[39] = labels;
      $[40] = singleKeys;
      $[41] = t11;
    } else {
      t11 = $[41];
    }
    t8 = /* @__PURE__ */ React.createElement(Dialog, { ...rest, ref, className: t9, title: t10, open, onOpenChange: change, footer: t11 }, [...groups].map((t12) => {
      const [name_0, items] = t12;
      return /* @__PURE__ */ React.createElement("section", { key: name_0, className: "srp-keyboard-shortcuts__group" }, groups.size > 1 ? /* @__PURE__ */ React.createElement("h3", { className: "srp-keyboard-shortcuts__heading" }, name_0) : null, /* @__PURE__ */ React.createElement(DescriptionList, { layout: "split", className: "srp-keyboard-shortcuts__list" }, items.map(_temp3)));
    }));
    $[16] = change;
    $[17] = hasSingle;
    $[18] = help;
    $[19] = labels.generalShortcuts;
    $[20] = labels.keyboardShortcuts;
    $[21] = labels.showShortcuts;
    $[22] = labels.singleKeyHint;
    $[23] = labels.singleKeyShortcuts;
    $[24] = live;
    $[25] = open;
    $[26] = props.className;
    $[27] = props.shortcuts;
    $[28] = props.title;
    $[29] = ref;
    $[30] = rest;
    $[31] = singleKeys;
    $[32] = t8;
  } else {
    t8 = $[32];
  }
  return t8;
}
function _temp3(s_0, i) {
  return /* @__PURE__ */ React.createElement(DescriptionItem, { key: i, className: "srp-keyboard-shortcuts__row", term: s_0.description }, /* @__PURE__ */ React.createElement(Kbd, { keys: s_0.keys }));
}
function _temp2(x_0) {
  return x_0.description;
}
function _temp(keys) {
  const c = parse(keys);
  return !!c && characterKey(c);
}
var KeyboardShortcuts = /* @__PURE__ */ named("KeyboardShortcuts", KeyboardShortcutsRender);
export {
  KeyboardShortcuts,
  useShortcut
};
//# sourceMappingURL=KeyboardShortcuts.js.map
