"use client";

// src/components/TagGroup/TagGroup.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { cn, omit, useIsoLayoutEffect } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { announce } from "../../internal/announce.js";
import { useSettings } from "../../internal/provider.js";
import { Button } from "../Button/Button.js";
import { Icon } from "../Icon/Icon.js";
import { asIcon } from "../Icon/asIcon.js";
import * as icons from "../../material/builtin.js";
import { en as words } from "./labels.js";
import { en as comboWords } from "../Combobox/labels.js";
import { en as moreWords } from "../ShowMore/labels.js";
import { isRtl } from "../../internal/position.js";
import { modified } from "../../internal/roving.js";
import { isComposing } from "../../internal/ime.js";
import { activeIn } from "../../internal/root.js";
var allWords = /* @__PURE__ */ Object.assign({}, words, comboWords, moreWords);
function TagGroupRender(t0) {
  const $ = _c(19);
  const {
    ref,
    ...props
  } = t0;
  const L = useSettings(allWords).labels;
  const rest = omit(props, {
    items: 1,
    label: 1,
    onRemove: 1,
    selectionMode: 1,
    selected: 1,
    defaultSelected: 1,
    onSelectedChange: 1,
    max: 1,
    emptyText: 1,
    className: 1,
    "aria-label": 1,
    "aria-labelledby": 1,
    onKeyDown: 1
  });
  const emptyText = props.emptyText;
  const id = React.useId();
  const labelId = `${id}-label`;
  const mode = props.selectionMode || "none";
  const [picked, setOwn] = useControllable(props.selected, props.defaultSelected || [], "TagGroup", "selected");
  const [all, setAll] = React.useState(false);
  const max = props.max != null && props.max >= 0 ? Math.floor(props.max) : Infinity;
  const shown = all ? props.items : props.items.slice(0, max);
  const hidden = props.items.length - shown.length;
  const [active, setActive] = React.useState(null);
  const current = shown.some((t) => t.id === active) ? active : shown[0] ? shown[0].id : null;
  const grid = React.useRef(null);
  const pending = React.useRef(null);
  const rowOf = (tid) => grid.current && grid.current.querySelector(`[data-tag-id="${CSS.escape(tid)}"]`);
  React.useLayoutEffect(() => {
    const p = pending.current;
    if (!p || props.items.some((x) => x.id === p.id)) {
      return;
    }
    pending.current = null;
    announce(L.valueRemoved(p.label));
    const to = p.next != null && props.items.some((x_0) => x_0.id === p.next) ? p.next : null;
    if (to) {
      setActive(to);
    }
    const now = activeIn(grid.current);
    const root = grid.current && grid.current.parentElement;
    if (now && now !== now.ownerDocument.body && !(root && root.contains(now))) {
      return;
    }
    const row = to != null ? rowOf(to) : null;
    const none = !row && grid.current && grid.current.parentElement && grid.current.parentElement.querySelector(".srp-tag-group__empty");
    (row || none || grid.current)?.focus();
  }, [props.items, L]);
  const now_0 = React.useRef(picked);
  let t1;
  let t2;
  if ($[0] !== picked) {
    t1 = () => {
      now_0.current = picked;
    };
    t2 = [picked];
    $[0] = picked;
    $[1] = t1;
    $[2] = t2;
  } else {
    t1 = $[1];
    t2 = $[2];
  }
  useIsoLayoutEffect(t1, t2);
  const select = (t_0) => {
    if (mode === "none" || t_0.disabled) {
      return;
    }
    const ids = new Set(props.items.map(_temp));
    const live = now_0.current.filter((x_1) => ids.has(x_1));
    const on = live.includes(t_0.id);
    const next = mode === "single" ? on ? [] : [t_0.id] : on ? live.filter((x_2) => x_2 !== t_0.id) : [...live, t_0.id];
    if (props.selected === void 0) {
      now_0.current = next;
      setOwn(next);
    }
    if (props.onSelectedChange) {
      props.onSelectedChange(next);
    }
  };
  const remove = (t_1) => {
    if (!props.onRemove || t_1.disabled) {
      return;
    }
    const i = props.items.findIndex((x_3) => x_3.id === t_1.id);
    const next_0 = props.items[i + 1] || props.items[i - 1];
    pending.current = {
      id: t_1.id,
      label: t_1.label,
      next: next_0 ? next_0.id : null
    };
    props.onRemove(t_1.id);
  };
  const sent = React.useRef(/* @__PURE__ */ new WeakSet());
  const onKeyDown = (e, t_2, i_0) => {
    sent.current.add(e.nativeEvent);
    props.onKeyDown?.(e);
    if (e.defaultPrevented || isComposing(e) || modified(e)) {
      return;
    }
    const rtl = grid.current ? isRtl(grid.current) : false;
    const step = (d) => {
      const n = shown[Math.min(Math.max(i_0 + d, 0), shown.length - 1)];
      if (n) {
        setActive(n.id);
        const r = rowOf(n.id);
        if (r) {
          r.focus();
        }
      }
    };
    bb183: switch (e.key) {
      case "ArrowRight": {
        step(rtl ? -1 : 1);
        break bb183;
      }
      case "ArrowLeft": {
        step(rtl ? 1 : -1);
        break bb183;
      }
      case "ArrowDown": {
        step(1);
        break bb183;
      }
      case "ArrowUp": {
        step(-1);
        break bb183;
      }
      case "Home": {
        step(-shown.length);
        break bb183;
      }
      case "End": {
        step(shown.length);
        break bb183;
      }
      case "Delete":
      case "Backspace": {
        if (!props.onRemove) {
          return;
        }
        remove(t_2);
        break bb183;
      }
      case " ":
      case "Enter": {
        if (e.target !== e.currentTarget || mode === "none") {
          return;
        }
        select(t_2);
        break bb183;
      }
      default: {
        return;
      }
    }
    e.preventDefault();
  };
  const pickedSet = mode === "none" ? null : new Set(picked);
  const labelled = props.label != null && props.label !== "";
  const named2 = labelled ? labelId : props["aria-labelledby"];
  let t3;
  if ($[3] !== props) {
    t3 = cn("srp-tag-group", props.className);
    $[3] = props;
    $[4] = t3;
  } else {
    t3 = $[4];
  }
  const t4 = "grid";
  const t5 = "srp-tag-group__tags";
  const t6 = shown.length ? void 0 : -1;
  const t7 = named2 ? void 0 : props["aria-label"];
  const t8 = mode === "multiple" || void 0;
  const t9 = shown.map((t_3, i_1) => {
    const on_0 = pickedSet !== null && pickedSet.has(t_3.id);
    return /* @__PURE__ */ React.createElement("div", { key: t_3.id, role: "row", "data-tag-id": t_3.id, tabIndex: t_3.id === current ? 0 : -1, className: cn("srp-tag-group__tag", on_0 && "srp-tag-group__tag--selected"), "data-selected": on_0 ? "" : void 0, "aria-selected": mode !== "none" ? on_0 : void 0, "aria-disabled": t_3.disabled || void 0, onFocus: () => setActive(t_3.id), onKeyDown: (e_1) => onKeyDown(e_1, t_3, i_1), onClick: () => select(t_3) }, /* @__PURE__ */ React.createElement("span", { role: "gridcell", className: "srp-tag-group__text", "aria-colspan": props.onRemove && t_3.disabled ? 2 : void 0 }, mode !== "none" && on_0 ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.Check, className: "srp-tag-group__check" }) : t_3.icon != null ? /* @__PURE__ */ React.createElement("span", { className: "srp-tag-group__icon", "aria-hidden": "true" }, asIcon(t_3.icon)) : null, t_3.avatar != null ? /* @__PURE__ */ React.createElement("span", { className: "srp-tag-group__avatar", "aria-hidden": "true" }, t_3.avatar) : null, t_3.label), props.onRemove && !t_3.disabled ? /* @__PURE__ */ React.createElement("span", { role: "gridcell", className: "srp-tag-group__cell" }, /* @__PURE__ */ React.createElement("button", { type: "button", tabIndex: -1, className: "srp-tag-group__remove", "aria-label": L.tagRemove(t_3.label), onClick: (e_2) => {
      e_2.stopPropagation();
      remove(t_3);
    } }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.Close }))) : null);
  });
  let t10;
  if ($[5] !== grid || $[6] !== named2 || $[7] !== t6 || $[8] !== t7 || $[9] !== t8 || $[10] !== t9) {
    t10 = /* @__PURE__ */ React.createElement("div", { ref: grid, role: t4, className: t5, tabIndex: t6, "aria-labelledby": named2, "aria-label": t7, "aria-multiselectable": t8 }, t9);
    $[5] = grid;
    $[6] = named2;
    $[7] = t6;
    $[8] = t7;
    $[9] = t8;
    $[10] = t9;
    $[11] = t10;
  } else {
    t10 = $[11];
  }
  let t11;
  if ($[12] !== L || $[13] !== all || $[14] !== hidden || $[15] !== max || $[16] !== props || $[17] !== setAll) {
    t11 = hidden > 0 || all && props.items.length > max ? /* @__PURE__ */ React.createElement(Button, { variant: "link", size: "sm", className: "srp-tag-group__more", "aria-expanded": all, onClick: () => setAll(!all) }, all ? L.showLess : L.showMore) : null;
    $[12] = L;
    $[13] = all;
    $[14] = hidden;
    $[15] = max;
    $[16] = props;
    $[17] = setAll;
    $[18] = t11;
  } else {
    t11 = $[18];
  }
  return /* @__PURE__ */ React.createElement("div", { ...rest, ref, className: t3, "data-component": "tag-group", ...{
    onKeyDown: (e_0) => {
      if (!sent.current.has(e_0.nativeEvent)) {
        props.onKeyDown?.(e_0);
      }
    }
  } }, labelled ? /* @__PURE__ */ React.createElement("div", { className: "srp-tag-group__label", id: labelId }, props.label) : null, props.items.length === 0 && emptyText != null ? /* @__PURE__ */ React.createElement("div", { className: "srp-tag-group__empty", tabIndex: -1 }, emptyText) : null, t10, t11);
}
function _temp(o) {
  return o.id;
}
var TagGroup = /* @__PURE__ */ named("TagGroup", TagGroupRender);
export {
  TagGroup
};
//# sourceMappingURL=TagGroup.js.map
