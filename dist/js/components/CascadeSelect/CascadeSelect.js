"use client";

// src/components/CascadeSelect/CascadeSelect.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { ariaName } from "../../internal/ariaOn.js";
import { useControlSize } from "../../internal/controlSize.js";
import { cn, domId, isInvalid, omit, useMergedRef, useIsoLayoutEffect } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { displayNumber } from "../../internal/numbers.js";
import { useFieldControl } from "../../internal/field.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { useAnchoredLayer } from "../../internal/useAnchoredLayer.js";
import { useExit } from "../../internal/useExit.js";
import { isComposing } from "../../internal/ime.js";
import { moveFocus } from "../../internal/lastInput.js";
import { useFocusBack } from "../../internal/focus.js";
import { activeIn } from "../../internal/root.js";
import { PickerButton, PickerValidity } from "../../internal/pickerButton.js";
import { typeahead } from "../../internal/typeahead.js";
import { Icon } from "../Icon/Icon.js";
import * as icons from "../../material/builtin.js";
import { en as words } from "./labels.js";
import { TruncatedText } from "../TruncatedText/TruncatedText.js";
import { useControllable } from "../../internal/controllable.js";
import { useRequired } from "../../internal/required.js";
import { isRtl } from "../../internal/position.js";
import { ClearButton } from "../../internal/clearButton.js";
var keyOf = (values) => JSON.stringify(values);
function CascadeSelectRender(t0) {
  const $ = _c(46);
  const {
    ref,
    ...t1
  } = t0;
  let props = t1;
  props = useFieldControl(props);
  const sds = useSettings(words);
  const L = sds.labels;
  const locale = useLocale();
  const rest = omit(props, {
    options: 1,
    value: 1,
    defaultValue: 1,
    onValueChange: 1,
    loadOptions: 1,
    levels: 1,
    selectParents: 1,
    placeholder: 1,
    size: 1,
    invalid: 1,
    required: 1,
    name: 1,
    open: 1,
    defaultOpen: 1,
    onOpenChange: 1,
    className: 1,
    style: 1,
    form: 1,
    disabled: 1,
    readOnly: 1,
    clearable: 1
  });
  const base = domId("srp-cs", React.useId());
  const sized = useControlSize(props.size);
  const size = sized === "sm" || sized === "lg" ? sized : "md";
  const invalid = isInvalid(props.invalid, props["aria-invalid"]);
  const disabled = !!props.disabled;
  const readOnly = !disabled && (!!props.readOnly || props["aria-readonly"] === true || props["aria-readonly"] === "true");
  const [value, setOwn, controlled] = useControllable(props.value, props.defaultValue || [], "CascadeSelect", "value");
  const [loaded, setLoaded] = React.useState(_temp);
  let t2;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t2 = [];
    $[0] = t2;
  } else {
    t2 = $[0];
  }
  const [known, setKnown] = React.useState(t2);
  const [heldOpen, setOwnOpen, openControlled] = useControllable(props.open, !!props.defaultOpen, "CascadeSelect", "open");
  const open = !disabled && !readOnly && heldOpen;
  if ((disabled || readOnly) && heldOpen && !openControlled) {
    setOwnOpen(false);
  }
  const setOpen = (next, reason) => {
    if (next === open) {
      return;
    }
    if (!openControlled) {
      setOwnOpen(next);
    }
    if (props.onOpenChange) {
      props.onOpenChange(next, {
        reason
      });
    }
  };
  const [path, setPath] = React.useState(value);
  const [col, setCol] = React.useState(Math.max(0, value.length - 1));
  const button = React.useRef(null);
  const required = !!props.required;
  let t3;
  if ($[1] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t3 = () => button.current?.focus();
    $[1] = t3;
  } else {
    t3 = $[1];
  }
  const {
    missing,
    onInvalid,
    reset: unmark
  } = useRequired(value.length > 0, t3);
  const panel = React.useRef(null);
  const hidden = React.useRef(null);
  const typed = React.useRef({
    text: "",
    at: 0
  });
  let t4;
  if ($[2] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t4 = () => !!button.current && isRtl(button.current);
    $[2] = t4;
  } else {
    t4 = $[2];
  }
  const rtl = t4;
  const [openRtl, setOpenRtl] = React.useState(false);
  let t5;
  let t6;
  if ($[3] !== open) {
    t5 = () => {
      if (open) {
        setOpenRtl(rtl());
      }
    };
    t6 = [open];
    $[3] = open;
    $[4] = t5;
    $[5] = t6;
  } else {
    t5 = $[4];
    t6 = $[5];
  }
  useIsoLayoutEffect(t5, t6);
  const childrenOf = (o, at) => {
    if (!o) {
      return props.options || [];
    }
    if (o.children) {
      return o.children;
    }
    if (o.isLeaf || !props.loadOptions) {
      return null;
    }
    return loaded.get(keyOf(at)) || null;
  };
  const hasMore = (o_0, at_0) => {
    if (o_0.isLeaf) {
      return false;
    }
    if (o_0.children) {
      return o_0.children.length > 0;
    }
    const l = loaded.get(keyOf(at_0));
    return !!props.loadOptions && (!Array.isArray(l) || l.length > 0);
  };
  const columnsFor = (p) => {
    const cols = [];
    let list = childrenOf(null, []);
    for (let i = 0; list; i++) {
      const at_1 = p[i];
      const chosen = Array.isArray(list) ? list.find((o_1) => o_1.value === at_1) || null : null;
      cols.push({
        options: list,
        chosen
      });
      if (!chosen) {
        break;
      }
      list = childrenOf(chosen, p.slice(0, i + 1));
      if (Array.isArray(list) && !list.length) {
        break;
      }
    }
    return cols;
  };
  const optionsOf = (p_0) => {
    const out = [];
    for (const c of columnsFor(p_0)) {
      if (c.chosen) {
        out.push(c.chosen);
      }
    }
    return out;
  };
  const columns = columnsFor(open ? path : value);
  const load = (p_1) => {
    const opts = optionsOf(p_1);
    const last = opts[opts.length - 1];
    if (!props.loadOptions || !last || opts.length !== p_1.length || last.children || last.isLeaf || loaded.has(keyOf(p_1)) && loaded.get(keyOf(p_1)) !== "failed") {
      return;
    }
    setLoaded((m) => new Map(m).set(keyOf(p_1), "loading"));
    props.loadOptions(opts).then((kids) => setLoaded((m_0) => new Map(m_0).set(keyOf(p_1), kids)), () => setLoaded((m_1) => new Map(m_1).set(keyOf(p_1), "failed")));
  };
  React.useEffect(() => {
    if (!props.loadOptions) {
      return;
    }
    for (let i_0 = 1; i_0 < value.length; i_0++) {
      const p_2 = value.slice(0, i_0);
      if (!loaded.has(keyOf(p_2))) {
        load(p_2);
      }
    }
  });
  const chosenLabels = value.map((v, i_1) => {
    const o_2 = optionsOf(value)[i_1] || known.find((k, j) => j === i_1 && k.value === v);
    return o_2 ? o_2.label : v;
  });
  const choose = (p_3) => {
    const opts_0 = optionsOf(p_3);
    setKnown(opts_0);
    const same = p_3.length === value.length && p_3.every((v_0, i_2) => v_0 === value[i_2]);
    if (!same && !controlled) {
      setOwn(p_3);
    }
    if (!same && props.onValueChange) {
      props.onValueChange(p_3, {
        options: opts_0
      });
    }
    close(true, "select");
  };
  const clear = () => {
    if (!controlled) {
      setOwn([]);
    }
    if (props.onValueChange) {
      props.onValueChange([], {
        options: []
      });
    }
    button.current?.focus();
  };
  const showClear = !!props.clearable && value.length > 0 && !disabled && !readOnly;
  let t7;
  let t8;
  if ($[6] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t7 = () => button.current;
    t8 = () => panel.current;
    $[6] = t7;
    $[7] = t8;
  } else {
    t7 = $[6];
    t8 = $[7];
  }
  const focusBack = useFocusBack(open, openControlled, t7, t8);
  const close = (focus, reason_0) => {
    setOpen(false, reason_0);
    focusBack(focus);
  };
  const [dialogName, setDialogName] = React.useState("");
  const show = () => {
    if (!disabled && !readOnly) {
      setOpen(true, "trigger");
    }
  };
  const focusCol = React.useRef(null);
  const was = React.useRef(open);
  let t9;
  if ($[8] !== open) {
    t9 = [open];
    $[8] = open;
    $[9] = t9;
  } else {
    t9 = $[9];
  }
  useIsoLayoutEffect(() => {
    const opening = open && !was.current;
    was.current = open;
    if (!open) {
      return;
    }
    const b = button.current;
    const label = b && b.labels && b.labels[0];
    setDialogName(ariaName(props["aria-label"]) || label && label.textContent || props.levels && props.levels[0] || L.cascadePlaceholder);
    const start = value.slice();
    const c_0 = Math.max(0, start.length - 1);
    setPath(start);
    setCol(c_0);
    if (opening) {
      focusCol.current = c_0;
    }
    start.forEach((_, i_3) => load(start.slice(0, i_3 + 1)));
  }, t9);
  useFormReset(hidden, () => {
    if (!controlled) {
      setOwn(props.defaultValue || []);
    }
    unmark();
    setOpen(false, "reset");
  }, props.form);
  const exit = useExit(open, panel);
  useAnchoredLayer(open, panel, button, {
    placement: "bottom-start",
    offsetVar: "--srp-cs-offset",
    onOutside: () => close(false, "outside"),
    onFocusOutside: () => close(false, "blur"),
    inside: button
  });
  let t10;
  if ($[10] !== open) {
    t10 = () => {
      if (!open || focusCol.current == null || !panel.current) {
        return;
      }
      const cols_0 = panel.current.querySelectorAll(":scope > .srp-cascade-select__column");
      if (focusCol.current > cols_0.length - 1) {
        focusCol.current = cols_0.length - 1;
      }
      const column = cols_0[focusCol.current];
      const list_0 = column && column.querySelector("[role=listbox]");
      if (!list_0) {
        const back = column && column.querySelector(".srp-cascade-select__back");
        if (back && back.getClientRects().length) {
          moveFocus(back, {
            preventScroll: true
          });
        }
        return;
      }
      const target = list_0.querySelector("[role=option][tabindex='0']") || list_0;
      moveFocus(target, {
        preventScroll: true
      });
      if (activeIn(target) !== target) {
        return;
      }
      if (typeof target.scrollIntoView === "function") {
        target.scrollIntoView({
          block: "nearest",
          inline: "nearest"
        });
      }
      focusCol.current = null;
    };
    $[10] = open;
    $[11] = t10;
  } else {
    t10 = $[11];
  }
  React.useEffect(t10);
  const pick = (c_1, o_3, viaKey) => {
    if (o_3.disabled) {
      return;
    }
    const next_0 = path.slice(0, c_1).concat(o_3.value);
    if (!hasMore(o_3, next_0) || props.selectParents && path[c_1] === o_3.value && path.length === c_1 + 1) {
      choose(next_0);
      return;
    }
    setPath(next_0);
    load(next_0);
    if (!viaKey) {
      setCol(c_1 + 1);
      focusCol.current = c_1 + 1;
    }
  };
  const onKeyDown = (c_2, list_1) => (e) => {
    if (e.defaultPrevented || isComposing(e) || (e.altKey || e.ctrlKey || e.metaKey) && e.key !== "Escape" && e.key !== "Tab") {
      return;
    }
    const k_0 = e.key;
    const into = rtl() ? "ArrowLeft" : "ArrowRight";
    const back_0 = rtl() ? "ArrowRight" : "ArrowLeft";
    const enabled = list_1.map(_temp2).filter(_temp3);
    const at_2 = list_1.findIndex((o_5) => o_5.value === path[c_2]);
    const el = e.target instanceof Element ? e.target.closest("[role=option]") : null;
    const here = at_2 < 0 && el ? Number(el.dataset.index) : at_2;
    const go = (i_6) => {
      if (i_6 < 0 || !list_1[i_6]) {
        return;
      }
      const next_1 = path.slice(0, c_2).concat(list_1[i_6].value);
      setPath(next_1);
      setCol(c_2);
      focusCol.current = c_2;
    };
    const openInto = (o_6) => {
      const p_4 = path.slice(0, c_2).concat(o_6.value);
      const kids_0 = childrenOf(o_6, p_4);
      const first = Array.isArray(kids_0) ? kids_0.find(_temp4) : void 0;
      load(p_4);
      setPath(first ? p_4.concat(first.value) : p_4);
      setCol(c_2 + 1);
      focusCol.current = c_2 + 1;
    };
    if (k_0 === "ArrowDown") {
      go(enabled.find((i_7) => i_7 > here) ?? -1);
    } else {
      if (k_0 === "ArrowUp") {
        go([...enabled].reverse().find((i_8) => i_8 < at_2) ?? (at_2 < 0 ? enabled[enabled.length - 1] ?? -1 : -1));
      } else {
        if (k_0 === "Home") {
          go(enabled[0] ?? -1);
        } else {
          if (k_0 === "End") {
            go(enabled[enabled.length - 1] ?? -1);
          } else {
            if (k_0 === into) {
              const o_7 = list_1[here];
              if (!o_7 || o_7.disabled || !hasMore(o_7, path.slice(0, c_2).concat(o_7.value))) {
                return;
              }
              openInto(o_7);
            } else {
              if (k_0 === back_0) {
                if (c_2 > 0) {
                  setPath(path.slice(0, c_2));
                  setCol(c_2 - 1);
                  focusCol.current = c_2 - 1;
                }
              } else {
                if (k_0 === "Enter" || k_0 === " ") {
                  const o_8 = list_1[here];
                  if (!o_8 || o_8.disabled) {
                    return;
                  }
                  const p_5 = path.slice(0, c_2).concat(o_8.value);
                  if (!hasMore(o_8, p_5) || props.selectParents) {
                    choose(p_5);
                  } else {
                    openInto(o_8);
                  }
                } else {
                  if (k_0 === "Escape") {
                    e.stopPropagation();
                    close(true, "escape");
                  } else {
                    if (k_0 === "Tab") {
                      return;
                    } else {
                      if (k_0.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                        go(typeahead(typed.current, k_0, list_1.map(_temp5), here));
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
      }
    }
    e.preventDefault();
  };
  const labelFor = (c_3) => props.levels && props.levels[c_3] || L.cascadeLevel(c_3 + 1, displayNumber(c_3 + 1, locale));
  const empty = !value.length;
  const chosenAt = (c_4, o_10) => value[c_4] === o_10.value && value.slice(0, c_4).every((v_1, i_9) => path[i_9] === v_1);
  const stop = (c_5, list_2) => {
    const i_10 = list_2.findIndex((o_11) => o_11.value === path[c_5]);
    return i_10 < 0 ? list_2.findIndex(_temp6) : i_10;
  };
  let t11;
  if ($[12] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t11 = (n) => {
      button.current = n;
    };
    $[12] = t11;
  } else {
    t11 = $[12];
  }
  const mergedRef = useMergedRef(ref, t11);
  const t12 = cn("srp-cascade-select", "srp-cascade-select--size-" + size, (invalid || missing) && "srp-cascade-select--invalid", disabled && "srp-cascade-select--disabled", readOnly && "srp-cascade-select--readonly", open && "srp-cascade-select--open", props.className);
  const t13 = props.style;
  const t14 = empty && "srp-cascade-select__value--empty";
  let t15;
  if ($[13] !== t14) {
    t15 = cn("srp-cascade-select__value", t14);
    $[13] = t14;
    $[14] = t15;
  } else {
    t15 = $[14];
  }
  const t16 = empty ? "" : void 0;
  const t17 = empty ? props.placeholder ?? L.cascadePlaceholder : L.cascadePath(chosenLabels);
  let t18;
  if ($[15] !== t15 || $[16] !== t16 || $[17] !== t17) {
    t18 = /* @__PURE__ */ React.createElement(TruncatedText, { className: t15, "data-empty": t16, dir: "auto" }, t17);
    $[15] = t15;
    $[16] = t16;
    $[17] = t17;
    $[18] = t18;
  } else {
    t18 = $[18];
  }
  let t19;
  if ($[19] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t19 = /* @__PURE__ */ React.createElement(Icon, { icon: icons.ExpandMore, className: "srp-cascade-select__chevron" });
    $[19] = t19;
  } else {
    t19 = $[19];
  }
  let t20;
  if ($[20] !== clear || $[21] !== showClear) {
    t20 = showClear ? /* @__PURE__ */ React.createElement("span", { className: "srp-cascade-select__clear" }, /* @__PURE__ */ React.createElement(ClearButton, { field: button, tabStop: true, onClear: clear })) : null;
    $[20] = clear;
    $[21] = showClear;
    $[22] = t20;
  } else {
    t20 = $[22];
  }
  const t21 = value.length > 0;
  const t22 = disabled || readOnly;
  const t23 = props;
  let t24;
  if ($[23] !== onInvalid || $[24] !== required || $[25] !== t21 || $[26] !== t22 || $[27] !== t23.form) {
    t24 = /* @__PURE__ */ React.createElement(PickerValidity, { block: "srp-cascade-select", required, filled: t21, disabled: t22, form: t23.form, onInvalid });
    $[23] = onInvalid;
    $[24] = required;
    $[25] = t21;
    $[26] = t22;
    $[27] = t23.form;
    $[28] = t24;
  } else {
    t24 = $[28];
  }
  const t25 = base + "-more";
  let t26;
  if ($[29] !== L || $[30] !== open || $[31] !== openRtl) {
    t26 = L.cascadeHasMore(open && openRtl);
    $[29] = L;
    $[30] = open;
    $[31] = openRtl;
    $[32] = t26;
  } else {
    t26 = $[32];
  }
  let t27;
  if ($[33] !== t25 || $[34] !== t26) {
    t27 = /* @__PURE__ */ React.createElement("span", { id: t25, hidden: true }, t26);
    $[33] = t25;
    $[34] = t26;
    $[35] = t27;
  } else {
    t27 = $[35];
  }
  const t28 = base + "-panel";
  const t29 = "dialog";
  const t30 = props["aria-labelledby"];
  const t31 = props["aria-labelledby"] ? void 0 : dialogName;
  let t32;
  if ($[36] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t32 = {
      popover: "manual"
    };
    $[36] = t32;
  } else {
    t32 = $[36];
  }
  const t33 = !open || void 0;
  const t34 = !open || void 0;
  const t35 = exit.instant ? "" : void 0;
  const t36 = "srp-cascade-select__panel";
  const t37 = open || exit.leaving ? columns.map((column_0, c_6) => /* @__PURE__ */ React.createElement("div", { key: c_6, className: "srp-cascade-select__column", "data-active": c_6 === Math.min(col, columns.length - 1) ? "" : void 0 }, /* @__PURE__ */ React.createElement("div", { className: "srp-cascade-select__level" }, c_6 > 0 ? /* @__PURE__ */ React.createElement("button", { type: "button", className: "srp-cascade-select__back", tabIndex: -1, "aria-label": L.cascadeBack, onKeyDown: (e_0) => {
    if (e_0.key === "Escape" && !e_0.defaultPrevented && !isComposing(e_0) && !e_0.altKey && !e_0.ctrlKey && !e_0.metaKey) {
      e_0.preventDefault();
      e_0.stopPropagation();
      close(true, "escape");
    }
  }, onClick: () => {
    setPath(path.slice(0, c_6));
    setCol(c_6 - 1);
    focusCol.current = c_6 - 1;
  } }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.ChevronLeft })) : null, /* @__PURE__ */ React.createElement("span", { id: base + "-level-" + c_6 }, labelFor(c_6))), Array.isArray(column_0.options) ? /* @__PURE__ */ React.createElement("div", { role: "listbox", className: "srp-cascade-select__list", "aria-labelledby": base + "-level-" + c_6, tabIndex: stop(c_6, column_0.options) < 0 ? 0 : -1, onKeyDown: onKeyDown(c_6, column_0.options), onFocus: () => setCol(c_6), onClick: (e_1) => {
    const el_0 = e_1.target instanceof Element ? e_1.target.closest("[role=option]") : null;
    const o_13 = el_0 && Array.isArray(column_0.options) ? column_0.options[Number(el_0.dataset.index)] : null;
    if (o_13) {
      setCol(c_6);
      pick(c_6, o_13, false);
    }
  } }, column_0.options.length ? column_0.options.map((o_14, i_11) => {
    const on = path[c_6] === o_14.value;
    const chosen_0 = chosenAt(c_6, o_14);
    const more = hasMore(o_14, path.slice(0, c_6).concat(o_14.value));
    return /* @__PURE__ */ React.createElement("div", { key: o_14.value, role: "option", id: base + "-" + c_6 + "-" + o_14.value, className: cn("srp-cascade-select__option", on && "srp-cascade-select__option--on"), "aria-selected": chosen_0, "aria-disabled": o_14.disabled || void 0, "aria-describedby": more ? base + "-more" : void 0, tabIndex: i_11 === stop(c_6, column_0.options) ? 0 : -1, dir: "auto", "data-index": i_11 }, /* @__PURE__ */ React.createElement("span", { className: "srp-cascade-select__label" }, o_14.label), more ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.ChevronRight, className: "srp-cascade-select__more" }) : chosen_0 && value.length === c_6 + 1 ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.Check, className: "srp-cascade-select__check" }) : null);
  }) : /* @__PURE__ */ React.createElement("div", { className: "srp-cascade-select__note" }, L.cascadeEmpty)) : /* @__PURE__ */ React.createElement("div", { className: "srp-cascade-select__note", role: "status", "aria-live": "polite", "aria-busy": column_0.options === "loading" || void 0 }, column_0.options === "loading" ? L.cascadeLoading : L.cascadeFailed))) : null;
  let t38;
  if ($[37] !== t28 || $[38] !== t30 || $[39] !== t31 || $[40] !== t32 || $[41] !== t33 || $[42] !== t34 || $[43] !== t35 || $[44] !== t37) {
    t38 = /* @__PURE__ */ React.createElement("div", { ref: panel, id: t28, role: t29, "aria-labelledby": t30, "aria-label": t31, ...t32, hidden: t33, inert: t34, "data-instant": t35, className: t36 }, t37);
    $[37] = t28;
    $[38] = t30;
    $[39] = t31;
    $[40] = t32;
    $[41] = t33;
    $[42] = t34;
    $[43] = t35;
    $[44] = t37;
    $[45] = t38;
  } else {
    t38 = $[45];
  }
  return /* @__PURE__ */ React.createElement("div", { className: t12, "data-invalid": invalid || missing ? "" : void 0, "data-disabled": disabled ? "" : void 0, "data-readonly": readOnly ? "" : void 0, style: t13, "data-clearable": showClear ? "" : void 0, "data-component": "cascade-select", "data-state": open ? "open" : "closed" }, /* @__PURE__ */ React.createElement(PickerButton, { ...rest, block: "srp-cascade-select", buttonRef: mergedRef, open, panelId: base + "-panel", invalid: invalid || missing, required, readOnly, disabled, onOpen: show, onClose: () => close(false, "trigger") }, t18, t19), t20, props.name ? /* @__PURE__ */ React.createElement("input", { ref: hidden, type: "hidden", name: props.name, form: props.form, value: value[value.length - 1] || "", disabled }) : /* @__PURE__ */ React.createElement("input", { ref: hidden, type: "hidden", disabled: true }), t24, t27, t38);
}
function _temp6(o_12) {
  return !o_12.disabled;
}
function _temp5(o_9) {
  return o_9.disabled ? "" : o_9.label;
}
function _temp4(x) {
  return !x.disabled;
}
function _temp3(i_5) {
  return i_5 >= 0;
}
function _temp2(o_4, i_4) {
  return o_4.disabled ? -1 : i_4;
}
function _temp() {
  return /* @__PURE__ */ new Map();
}
var CascadeSelect = /* @__PURE__ */ named("CascadeSelect", CascadeSelectRender);
export {
  CascadeSelect
};
//# sourceMappingURL=CascadeSelect.js.map
