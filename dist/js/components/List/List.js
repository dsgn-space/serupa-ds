"use client";

// src/components/List/List.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { cn, oneOf, omit, useIsoLayoutEffect, useMergedRef, hasContent } from "../../internal/cn.js";
import { config } from "../../internal/config.js";
import { asIcon } from "../Icon/asIcon.js";
import { named } from "../../internal/component.js";
import { SkeletonArt, useSkeletonShown } from "../../internal/skeletonArt.js";
import { useSettings } from "../../internal/provider.js";
import { warnOnce } from "../../internal/warn.js";
import { Checkbox } from "../Checkbox/Checkbox.js";
import { en as words } from "./labels.js";
import { isRtl } from "../../internal/position.js";
import { modified } from "../../internal/roving.js";
import { useVirtual } from "../../internal/virtual.js";
var PickContext = /* @__PURE__ */ React.createContext(null);
var ROWS = ":scope > [data-list-value]";
var INSIDE = "a[href], button, input, select, textarea, [tabindex]";
var val = (r) => r.dataset.listValue;
var usable = (r) => r.getAttribute("aria-disabled") !== "true";
function ListRender(t0) {
  const $ = _c(22);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, {
    variant: 1,
    divided: 1,
    as: 1,
    loading: 1,
    className: 1,
    selectionMode: 1,
    selected: 1,
    defaultSelected: 1,
    onSelectedChange: 1,
    values: 1
  });
  const variant = oneOf(["plain", "card"], props.variant, "plain");
  const mode = props.selectionMode === "single" || props.selectionMode === "multiple" ? props.selectionMode : null;
  const [picked, setOwn] = useControllable(props.selected, props.defaultSelected || [], "List", "selected");
  const ul = React.useRef(null);
  let t1;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t1 = (n) => {
      ul.current = n;
    };
    $[0] = t1;
  } else {
    t1 = $[0];
  }
  const merged = useMergedRef(ref, t1);
  const focused = React.useRef(null);
  const anchor = React.useRef(null);
  let t2;
  if ($[1] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t2 = () => ul.current ? Array.from(ul.current.querySelectorAll(ROWS)) : [];
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const rows = t2;
  let t3;
  if ($[2] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t3 = () => {
      const all = rows();
      const cur = all.find((r) => val(r) === focused.current) || all[0];
      for (const r_0 of all) {
        r_0.tabIndex = r_0 === cur ? 0 : -1;
        r_0.querySelectorAll(INSIDE).forEach(_temp);
      }
    };
    $[2] = t3;
  } else {
    t3 = $[2];
  }
  const rove = t3;
  useIsoLayoutEffect(() => {
    if (mode) {
      rove();
    }
  });
  const live = React.useRef(picked);
  let t4;
  let t5;
  if ($[3] !== picked) {
    t4 = () => {
      live.current = picked;
    };
    t5 = [picked];
    $[3] = picked;
    $[4] = t4;
    $[5] = t5;
  } else {
    t4 = $[4];
    t5 = $[5];
  }
  useIsoLayoutEffect(t4, t5);
  const emit = (next) => {
    if (props.selected === void 0) {
      live.current = next;
      setOwn(next);
    }
    if (props.onSelectedChange) {
      props.onSelectedChange(next);
    }
  };
  const pick = (row, run) => {
    if (!usable(row)) {
      return;
    }
    const v = val(row);
    const picked_0 = live.current;
    if (mode === "single") {
      emit(picked_0.includes(v) ? [] : [v]);
      return;
    }
    const all_0 = rows();
    const from = run && anchor.current != null ? all_0.findIndex((r_1) => val(r_1) === anchor.current) : -1;
    const every = props.values;
    const a = every && anchor.current != null ? every.indexOf(anchor.current) : -1;
    const b = every ? every.indexOf(v) : -1;
    if (run && a >= 0 && b >= 0) {
      const off = new Set(all_0.filter(_temp2).map(val));
      const span = every.slice(Math.min(a, b), Math.max(a, b) + 1).filter((x) => !off.has(x));
      emit(picked_0.concat(span.filter((x_0) => !picked_0.includes(x_0))));
      return;
    }
    if (from >= 0) {
      const to = all_0.indexOf(row);
      const span_0 = all_0.slice(Math.min(from, to), Math.max(from, to) + 1).filter(usable).map(val);
      emit(picked_0.concat(span_0.filter((x_1) => !picked_0.includes(x_1))));
      return;
    }
    anchor.current = v;
    emit(picked_0.includes(v) ? picked_0.filter((x_2) => x_2 !== v) : [...picked_0, v]);
  };
  const onKeyDown = (e) => {
    const t = e.target;
    const row_0 = t.closest("[data-list-value]");
    if (!row_0 || e.defaultPrevented || row_0.parentElement !== ul.current || modified(e) && e.key.indexOf("Arrow") === 0) {
      return;
    }
    const all_1 = rows();
    const i = all_1.indexOf(row_0);
    const onRow = t === row_0;
    const inside = Array.from(row_0.querySelectorAll(INSIDE)).filter(_temp3);
    const rtl = isRtl(row_0);
    const go = (j) => {
      const r_3 = all_1[Math.max(0, Math.min(j, all_1.length - 1))];
      if (!r_3) {
        return;
      }
      if (e.shiftKey && mode === "multiple") {
        if (anchor.current == null) {
          anchor.current = val(row_0);
        }
        pick(r_3, true);
      }
      r_3.focus();
    };
    const across = (d) => {
      const j_0 = onRow ? d > 0 ? 0 : -1 : inside.indexOf(t) + d;
      (j_0 >= 0 && inside[j_0] ? inside[j_0] : row_0).focus();
    };
    if (e.key === "ArrowDown") {
      go(i + 1);
    } else {
      if (e.key === "ArrowUp") {
        go(i - 1);
      } else {
        if (e.key === "Home" && onRow) {
          go(0);
        } else {
          if (e.key === "End" && onRow) {
            go(all_1.length - 1);
          } else {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              across(e.key === "ArrowRight" !== rtl ? 1 : -1);
            } else {
              if (onRow && e.key === " ") {
                pick(row_0, e.shiftKey);
              } else {
                if (onRow && e.key === "Enter") {
                  const main = row_0.querySelector("a.srp-list__main, button.srp-list__main");
                  if (main) {
                    main.click();
                  } else {
                    pick(row_0, false);
                  }
                } else {
                  if (onRow && mode === "multiple" && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "a") {
                    const off_0 = new Set(all_1.filter(_temp4).map(val));
                    emit(props.values ? props.values.filter((x_3) => !off_0.has(x_3)) : all_1.filter(usable).map(val));
                  } else {
                    return;
                  }
                }
              }
            }
          }
        }
      }
    }
    e.preventDefault();
  };
  const onClick = (e_0) => {
    const t_0 = e_0.target;
    const row_1 = t_0.closest("[data-list-value]");
    if (!row_1 || row_1.parentElement !== ul.current) {
      return;
    }
    const control = t_0.closest('a, button, input, select, textarea, label, [role="button"], [role="menuitem"]');
    if (control && !(control.matches("input") && control.closest(".srp-list__select"))) {
      return;
    }
    pick(row_1, e_0.shiftKey);
  };
  const onFocus = (e_1) => {
    const row_2 = e_1.target.closest("[data-list-value]");
    if (row_2 && row_2.parentElement === ul.current) {
      focused.current = val(row_2);
      rove();
    }
  };
  const theirs = {
    key: rest.onKeyDown,
    click: rest.onClick,
    focus: rest.onFocus
  };
  const ctx = mode ? {
    mode,
    has: (v_0) => picked.includes(v_0)
  } : null;
  const Tag = mode ? "div" : props.as === "ol" ? "ol" : "ul";
  const t6 = "list";
  const t7 = rest.role ?? (mode ? "grid" : "list");
  const t8 = rest["aria-busy"] ?? (props.loading || void 0);
  const t9 = mode === "multiple" || void 0;
  const t10 = mode ? (e_2) => {
    if (theirs.key) {
      theirs.key(e_2);
    }
    if (!e_2.defaultPrevented) {
      onKeyDown(e_2);
    }
  } : theirs.key;
  const t11 = mode ? (e_3) => {
    if (theirs.click) {
      theirs.click(e_3);
    }
    onClick(e_3);
  } : theirs.click;
  const t12 = mode ? (e_4) => {
    if (theirs.focus) {
      theirs.focus(e_4);
    }
    onFocus(e_4);
  } : theirs.focus;
  const t13 = cn("srp-list", variant === "card" && "srp-list--card", props.divided === "inset" ? "srp-list--inset" : props.divided !== false && "srp-list--divided", mode && "srp-list--selectable", props.className);
  let t14;
  if ($[6] !== rest || $[7] !== t10 || $[8] !== t11 || $[9] !== t12 || $[10] !== t13 || $[11] !== t7 || $[12] !== t8 || $[13] !== t9) {
    t14 = {
      ...rest,
      "data-component": t6,
      role: t7,
      "aria-busy": t8,
      "aria-multiselectable": t9,
      onKeyDown: t10,
      onClick: t11,
      onFocus: t12,
      className: t13
    };
    $[6] = rest;
    $[7] = t10;
    $[8] = t11;
    $[9] = t12;
    $[10] = t13;
    $[11] = t7;
    $[12] = t8;
    $[13] = t9;
    $[14] = t14;
  } else {
    t14 = $[14];
  }
  const attrs = t14;
  let t15;
  if ($[15] !== Tag || $[16] !== attrs || $[17] !== merged) {
    t15 = /* @__PURE__ */ React.createElement(Tag, { ...attrs, ref: merged });
    $[15] = Tag;
    $[16] = attrs;
    $[17] = merged;
    $[18] = t15;
  } else {
    t15 = $[18];
  }
  let t16;
  if ($[19] !== ctx || $[20] !== t15) {
    t16 = /* @__PURE__ */ React.createElement(PickContext.Provider, { value: ctx }, t15);
    $[19] = ctx;
    $[20] = t15;
    $[21] = t16;
  } else {
    t16 = $[21];
  }
  return t16;
}
function _temp4(r_4) {
  return !usable(r_4);
}
function _temp3(c_0) {
  return !c_0.disabled;
}
function _temp2(r_2) {
  return !usable(r_2);
}
function _temp(c) {
  c.tabIndex = -1;
}
var List = /* @__PURE__ */ named("List", ListRender);
function ListItemBaseRender(t0) {
  const $ = _c(23);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, {
    title: 1,
    description: 1,
    leading: 1,
    trailing: 1,
    href: 1,
    onClick: 1,
    as: 1,
    linkProps: 1,
    selected: 1,
    disabled: 1,
    className: 1,
    value: 1
  });
  const pick = React.useContext(PickContext);
  const titleId = React.useId();
  if (process.env.NODE_ENV !== "production" && pick && props.value == null) {
    warnOnce("list-value", "ListItem: in a List with selectionMode, give each ListItem a value, which onSelectedChange reports.");
  }
  const value = props.value != null ? props.value : titleId;
  const on = pick ? pick.has(value) : false;
  const lead = asIcon(props.leading);
  const body = /* @__PURE__ */ React.createElement(React.Fragment, null, lead != null && lead !== false ? /* @__PURE__ */ React.createElement("span", { className: cn("srp-list__leading", typeof props.leading === "string" && "srp-list__leading--icon") }, lead) : null, /* @__PURE__ */ React.createElement("span", { className: "srp-list__text" }, /* @__PURE__ */ React.createElement("span", { className: "srp-list__title", id: pick ? titleId : void 0 }, props.title), hasContent(props.description) ? /* @__PURE__ */ React.createElement("span", { className: "srp-list__description" }, props.description) : null));
  const lp = Object.assign({}, props.linkProps);
  let main;
  if (props.href != null || props.as) {
    const attrs = Object.assign(lp, {
      className: cn("srp-list__main", lp.className),
      "aria-current": lp["aria-current"] !== void 0 ? lp["aria-current"] : props.selected ? "true" : void 0
    });
    const keep = _temp5;
    if (props.disabled) {
      for (const k_0 of Object.keys(attrs)) {
        if (!keep(k_0)) {
          delete attrs[k_0];
        }
      }
      Object.assign(attrs, {
        "aria-disabled": true,
        tabIndex: -1,
        onClick: _temp6
      });
    } else {
      attrs.href = props.href;
      if (props.onClick) {
        attrs.onClick = props.onClick;
      }
    }
    main = React.createElement(props.disabled ? "a" : props.as || config.link, attrs, body);
  } else {
    if (props.onClick) {
      main = /* @__PURE__ */ React.createElement("button", { type: "button", ...lp, className: cn("srp-list__main", lp.className), onClick: props.onClick, disabled: props.disabled, "aria-pressed": props.selected === void 0 ? void 0 : !!props.selected }, body);
    } else {
      main = /* @__PURE__ */ React.createElement("div", { className: "srp-list__main srp-list__main--static", role: pick ? "gridcell" : void 0 }, body);
    }
  }
  const interactive = props.href != null || !!props.as || !!props.onClick;
  const Li = pick ? "div" : "li";
  const row = pick ? {
    role: "row",
    "data-list-value": value,
    "aria-selected": on,
    "aria-disabled": props.disabled || void 0,
    "aria-labelledby": titleId
  } : null;
  const t1 = cn("srp-list__item", interactive && "srp-list__item--interactive", pick && !interactive && "srp-list__item--pickable", (props.selected || on) && "srp-list__item--selected", props.disabled && "srp-list__item--disabled", props.className);
  const t2 = props.selected || on ? "" : void 0;
  const t3 = props.disabled ? "" : void 0;
  let t4;
  if ($[0] !== on || $[1] !== pick || $[2] !== props.disabled || $[3] !== titleId) {
    t4 = pick && pick.mode === "multiple" ? /* @__PURE__ */ React.createElement("span", { role: "gridcell", className: "srp-list__select" }, /* @__PURE__ */ React.createElement(Checkbox, { tabIndex: -1, "aria-labelledby": titleId, checked: on, disabled: props.disabled, onChange: noop })) : null;
    $[0] = on;
    $[1] = pick;
    $[2] = props.disabled;
    $[3] = titleId;
    $[4] = t4;
  } else {
    t4 = $[4];
  }
  let t5;
  if ($[5] !== interactive || $[6] !== main || $[7] !== pick) {
    t5 = pick && interactive ? /* @__PURE__ */ React.createElement("span", { role: "gridcell", className: "srp-list__cell" }, main) : main;
    $[5] = interactive;
    $[6] = main;
    $[7] = pick;
    $[8] = t5;
  } else {
    t5 = $[8];
  }
  let t6;
  if ($[9] !== pick || $[10] !== props.trailing) {
    t6 = props.trailing != null ? /* @__PURE__ */ React.createElement("span", { className: "srp-list__trailing", role: pick ? "gridcell" : void 0 }, props.trailing) : null;
    $[9] = pick;
    $[10] = props.trailing;
    $[11] = t6;
  } else {
    t6 = $[11];
  }
  let t7;
  if ($[12] !== Li || $[13] !== ref || $[14] !== rest || $[15] !== row || $[16] !== t1 || $[17] !== t2 || $[18] !== t3 || $[19] !== t4 || $[20] !== t5 || $[21] !== t6) {
    t7 = /* @__PURE__ */ React.createElement(Li, { ...rest, ...row, ref, className: t1, "data-selected": t2, "data-disabled": t3 }, t4, t5, t6);
    $[12] = Li;
    $[13] = ref;
    $[14] = rest;
    $[15] = row;
    $[16] = t1;
    $[17] = t2;
    $[18] = t3;
    $[19] = t4;
    $[20] = t5;
    $[21] = t6;
    $[22] = t7;
  } else {
    t7 = $[22];
  }
  return t7;
}
function _temp6(e) {
  return e.preventDefault();
}
function _temp5(k) {
  return /^(aria-|data-)/.test(k) || k === "id" || k === "title" || k === "style" || k === "className" || k === "lang" || k === "dir";
}
var ListItemBase = /* @__PURE__ */ named("ListItem", ListItemBaseRender);
var ListItem = ListItemBase;
var noop = () => {
};
function ListSelectAllRender(t0) {
  const $ = _c(10);
  const {
    ref,
    ...props
  } = t0;
  const L = useSettings(words).labels;
  const rest = omit(props, {
    values: 1,
    selected: 1,
    onSelectedChange: 1,
    children: 1
  });
  const some = props.values.filter((v) => props.selected.includes(v)).length;
  const all = props.values.length > 0 && some === props.values.length;
  let t1;
  if ($[0] !== props) {
    t1 = (checked) => props.onSelectedChange(checked ? props.selected.concat(props.values.filter((v_0) => !props.selected.includes(v_0))) : props.selected.filter((v_1) => !props.values.includes(v_1)));
    $[0] = props;
    $[1] = t1;
  } else {
    t1 = $[1];
  }
  const change = t1;
  const t2 = some > 0 && !all;
  const t3 = props.disabled || props.values.length === 0;
  const t4 = props.children != null ? props.children : L.listSelectAll;
  let t5;
  if ($[2] !== all || $[3] !== change || $[4] !== ref || $[5] !== rest || $[6] !== t2 || $[7] !== t3 || $[8] !== t4) {
    t5 = /* @__PURE__ */ React.createElement(Checkbox, { ...rest, ref, checked: all, indeterminate: t2, disabled: t3, onCheckedChange: change }, t4);
    $[2] = all;
    $[3] = change;
    $[4] = ref;
    $[5] = rest;
    $[6] = t2;
    $[7] = t3;
    $[8] = t4;
    $[9] = t5;
  } else {
    t5 = $[9];
  }
  return t5;
}
var ListSelectAll = /* @__PURE__ */ named("ListSelectAll", ListSelectAllRender);
var LEADS = ["icon", "xs", "sm", "md", "lg", "xl"];
function ListLoadingItems(props) {
  const $ = _c(8);
  const rows = Math.min(50, Math.max(1, Math.floor(Number(props.rows)) || 3));
  let t0;
  if ($[0] !== props.leading) {
    t0 = props.leading == null ? null : oneOf(LEADS, props.leading, "md");
    $[0] = props.leading;
    $[1] = t0;
  } else {
    t0 = $[1];
  }
  const lead = t0;
  const sds = useSettings();
  const label = props.label == null ? sds.labels.loading : props.label;
  const waiting = !useSkeletonShown(label);
  const Li = React.useContext(PickContext) ? "div" : "li";
  let t1;
  if ($[2] !== Li || $[3] !== lead || $[4] !== props.showDescription || $[5] !== rows || $[6] !== waiting) {
    const out = [];
    for (let r = 0; r < rows; r++) {
      out.push(/* @__PURE__ */ React.createElement(Li, { key: r, className: "srp-list__item srp-list__loading" }, /* @__PURE__ */ React.createElement("div", { className: "srp-list__main srp-list__main--static" }, lead ? /* @__PURE__ */ React.createElement("span", { className: "srp-list__leading srp-list__leading--" + lead }, /* @__PURE__ */ React.createElement(SkeletonArt, { shape: "circle", waiting })) : null, /* @__PURE__ */ React.createElement("span", { className: "srp-list__text" }, /* @__PURE__ */ React.createElement(SkeletonArt, { lines: props.showDescription ? 2 : 1, waiting })))));
    }
    t1 = /* @__PURE__ */ React.createElement(React.Fragment, null, out);
    $[2] = Li;
    $[3] = lead;
    $[4] = props.showDescription;
    $[5] = rows;
    $[6] = waiting;
    $[7] = t1;
  } else {
    t1 = $[7];
  }
  return t1;
}
function ListVirtualItems(props) {
  const $ = _c(43);
  let t0;
  if ($[0] !== props.count) {
    t0 = Number.isFinite(props.count) ? Math.max(0, Math.floor(props.count)) : 0;
    $[0] = props.count;
    $[1] = t0;
  } else {
    t0 = $[1];
  }
  const count = t0;
  const estimate = props.estimatedItemHeight && props.estimatedItemHeight > 0 ? props.estimatedItemHeight : 56;
  const t1 = props.overscan != null && props.overscan >= 0 ? props.overscan : 4;
  let t2;
  if ($[2] !== count || $[3] !== estimate || $[4] !== t1) {
    t2 = {
      count,
      estimate,
      overscan: t1
    };
    $[2] = count;
    $[3] = estimate;
    $[4] = t1;
    $[5] = t2;
  } else {
    t2 = $[5];
  }
  const r = useVirtual(t2);
  const [focused, setFocused] = React.useState(null);
  const lead = React.useRef(null);
  const scrollTo = React.useRef(r.scrollToIndex);
  let t3;
  if ($[6] !== r.scrollToIndex) {
    t3 = () => {
      scrollTo.current = r.scrollToIndex;
    };
    $[6] = r.scrollToIndex;
    $[7] = t3;
  } else {
    t3 = $[7];
  }
  useIsoLayoutEffect(t3);
  const attach = r.ref;
  const want = React.useRef(null);
  const [, setWanted] = React.useState(0);
  const countRef = React.useRef(count);
  let t4;
  if ($[8] !== count) {
    t4 = () => {
      countRef.current = count;
      const list = lead.current && lead.current.parentElement;
      const i = want.current;
      if (!list || i == null) {
        return;
      }
      const row = list.querySelector(`:scope > [data-index="${i}"]`);
      if (row) {
        want.current = null;
        if (!row.hasAttribute("tabindex")) {
          row.tabIndex = -1;
        }
        row.focus();
      }
    };
    $[8] = count;
    $[9] = t4;
  } else {
    t4 = $[9];
  }
  useIsoLayoutEffect(t4);
  let t5;
  if ($[10] !== attach || $[11] !== setWanted) {
    t5 = () => {
      const list_0 = lead.current && lead.current.parentElement;
      if (!list_0) {
        return;
      }
      attach(list_0);
      const indexOf = (t) => {
        const li = t instanceof HTMLElement ? t.closest("[data-index]") : null;
        return li && li.parentElement === list_0 ? Number(li.dataset.index) : null;
      };
      const onIn = (e) => {
        const i_0 = indexOf(e.target);
        setFocused(i_0);
        if (i_0 != null) {
          scrollTo.current(i_0);
        }
      };
      const onOut = (e_0) => {
        if (!list_0.contains(e_0.relatedTarget)) {
          setFocused(null);
        }
      };
      const onKey = (e_1) => {
        const i_1 = indexOf(e_1.target);
        if (i_1 == null || e_1.target !== list_0.querySelector(`:scope > [data-index="${i_1}"]`) || !list_0.classList.contains("srp-list--selectable")) {
          return;
        }
        if ((e_1.key === "End" || e_1.key === "Home") && !e_1.altKey && !e_1.ctrlKey && !e_1.metaKey && !e_1.shiftKey) {
          want.current = e_1.key === "End" ? countRef.current - 1 : 0;
          setWanted(_temp7);
        }
      };
      list_0.addEventListener("focusin", onIn);
      list_0.addEventListener("focusout", onOut);
      list_0.addEventListener("keydown", onKey);
      return () => {
        list_0.removeEventListener("focusin", onIn);
        list_0.removeEventListener("focusout", onOut);
        list_0.removeEventListener("keydown", onKey);
      };
    };
    $[10] = attach;
    $[11] = setWanted;
    $[12] = t5;
  } else {
    t5 = $[12];
  }
  let t6;
  if ($[13] !== attach) {
    t6 = [attach];
    $[13] = attach;
    $[14] = t6;
  } else {
    t6 = $[14];
  }
  useIsoLayoutEffect(t5, t6);
  const any = count > 0;
  let t7;
  let t8;
  if ($[15] !== any) {
    t7 = () => {
      const list_1 = lead.current && lead.current.parentElement;
      if (!list_1 || !any || list_1.hasAttribute("tabindex") || list_1.classList.contains("srp-list--selectable")) {
        return;
      }
      list_1.tabIndex = 0;
      return () => list_1.removeAttribute("tabindex");
    };
    t8 = [any];
    $[15] = any;
    $[16] = t7;
    $[17] = t8;
  } else {
    t7 = $[16];
    t8 = $[17];
  }
  useIsoLayoutEffect(t7, t8);
  const {
    renderItem,
    itemKey
  } = props;
  let t9;
  if ($[18] !== count || $[19] !== itemKey || $[20] !== r || $[21] !== renderItem) {
    t9 = (i_2, out) => {
      const el = renderItem(i_2);
      const style = out ? {
        ...el.props.style,
        position: "absolute",
        insetInline: 0,
        top: r.offsetOf(i_2)
      } : el.props.style;
      return React.cloneElement(el, {
        key: itemKey ? itemKey(i_2) : i_2,
        "data-index": i_2,
        "aria-posinset": i_2 + 1,
        "aria-setsize": count,
        style
      });
    };
    $[18] = count;
    $[19] = itemKey;
    $[20] = r;
    $[21] = renderItem;
    $[22] = t9;
  } else {
    t9 = $[22];
  }
  const row_0 = t9;
  let rows;
  if ($[23] !== count || $[24] !== focused || $[25] !== r.end || $[26] !== r.start || $[27] !== row_0) {
    rows = [];
    const keep = focused != null && focused < count && (focused < r.start || focused >= r.end) ? focused : null;
    if (keep != null && keep < r.start) {
      let t102;
      if ($[29] !== keep || $[30] !== row_0) {
        t102 = row_0(keep, true);
        $[29] = keep;
        $[30] = row_0;
        $[31] = t102;
      } else {
        t102 = $[31];
      }
      rows.push(t102);
    }
    for (let i_3 = r.start; i_3 < r.end; i_3++) {
      rows.push(row_0(i_3, false));
    }
    if (keep != null && keep >= r.end) {
      let t102;
      if ($[32] !== keep || $[33] !== row_0) {
        t102 = row_0(keep, true);
        $[32] = keep;
        $[33] = row_0;
        $[34] = t102;
      } else {
        t102 = $[34];
      }
      rows.push(t102);
    }
    $[23] = count;
    $[24] = focused;
    $[25] = r.end;
    $[26] = r.start;
    $[27] = row_0;
    $[28] = rows;
  } else {
    rows = $[28];
  }
  let t10;
  if ($[35] !== r.before) {
    t10 = /* @__PURE__ */ React.createElement("li", { ref: lead, "aria-hidden": "true", className: "srp-list__spacer", style: {
      height: r.before
    } });
    $[35] = r.before;
    $[36] = t10;
  } else {
    t10 = $[36];
  }
  let t11;
  if ($[37] !== r.after) {
    t11 = /* @__PURE__ */ React.createElement("li", { "aria-hidden": "true", className: "srp-list__spacer", style: {
      height: r.after
    } });
    $[37] = r.after;
    $[38] = t11;
  } else {
    t11 = $[38];
  }
  let t12;
  if ($[39] !== rows || $[40] !== t10 || $[41] !== t11) {
    t12 = /* @__PURE__ */ React.createElement(React.Fragment, null, t10, rows, t11);
    $[39] = rows;
    $[40] = t10;
    $[41] = t11;
    $[42] = t12;
  } else {
    t12 = $[42];
  }
  return t12;
}
function _temp7(n) {
  return n + 1;
}
export {
  List,
  ListItem,
  ListLoadingItems,
  ListSelectAll,
  ListVirtualItems
};
//# sourceMappingURL=List.js.map
