"use client";

// src/components/PeriodPicker/PeriodPicker.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControlSize } from "../../internal/controlSize.js";
import { cn, domId, isInvalid, omit, useMergedRef, useIsoLayoutEffect } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useLocale, useOwnLang, useSettings } from "../../internal/provider.js";
import { useFieldControl } from "../../internal/field.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { useAnchoredLayer } from "../../internal/useAnchoredLayer.js";
import { useExit } from "../../internal/useExit.js";
import { moveFocus } from "../../internal/lastInput.js";
import { useFocusBack, useFocusHandover } from "../../internal/focus.js";
import { isComposing } from "../../internal/ime.js";
import { PickerButton, PickerValidity } from "../../internal/pickerButton.js";
import { IconButton } from "../IconButton/IconButton.js";
import { Icon } from "../Icon/Icon.js";
import * as icons from "../../material/builtin.js";
import { en as words } from "./labels.js";
import { TruncatedText } from "../TruncatedText/TruncatedText.js";
import { useControllable } from "../../internal/controllable.js";
import { useRequired } from "../../internal/required.js";
import { useOpenState } from "../../internal/openChange.js";
import { gridKey, periodCell } from "../../internal/gridKeys.js";
import { withDigits } from "../../internal/digits.js";
import { ClearButton } from "../../internal/clearButton.js";
var PER = {
  month: 12,
  quarter: 4,
  year: 1
};
var COLS = {
  month: 3,
  quarter: 2,
  year: 3
};
function periodIndex(s, unit) {
  const m = typeof s === "string" ? /^(\d{4})(?:-(Q?)(\d{1,2}))?$/.exec(s.trim()) : null;
  if (!m) return null;
  const y = Number(m[1]), i = m[3] ? +m[3] - 1 : -1;
  if (unit === "year") return m[3] ? null : y;
  if (unit === "quarter") return m[2] && i >= 0 && i < 4 ? y * 4 + i : null;
  return !m[2] && i >= 0 && i < 12 ? y * 12 + i : null;
}
function periodValue(n, unit) {
  const per = PER[unit], y = Math.floor(n / per), i = n - y * per;
  return String(y).padStart(4, "0") + (unit === "month" ? "-" + String(i + 1).padStart(2, "0") : unit === "quarter" ? "-Q" + (i + 1) : "");
}
function convertIndex(n, from, to) {
  if (from === to) return n;
  const y = Math.floor(n / PER[from]), month = (n - y * PER[from]) * (12 / PER[from]);
  return y * PER[to] + Math.floor(month / (12 / PER[to]));
}
function rangeOf(n, unit) {
  const months = 12 / PER[unit], y = Math.floor(n / PER[unit]), m = (n - y * PER[unit]) * months;
  const start = new Date(2e3, 0, 1), end = new Date(2e3, 0, 1);
  start.setFullYear(y, m, 1);
  end.setFullYear(y, m + months, 0);
  return {
    start,
    end
  };
}
var pageOf = (n, unit) => unit === "year" ? Math.floor(n / 12) * 12 : Math.floor(n / PER[unit]) * PER[unit];
var pageSize = (unit) => unit === "year" ? 12 : PER[unit];
var never = () => () => {
};
var yes = () => true;
var no = () => false;
function PeriodPickerRender(t0) {
  const $ = _c(58);
  const {
    ref,
    ...t1
  } = t0;
  let props = t1;
  props = useFieldControl(props);
  const sds = useSettings(words);
  const L = sds.labels;
  const rest = omit(props, {
    unit: 1,
    value: 1,
    defaultValue: 1,
    onValueChange: 1,
    min: 1,
    max: 1,
    locale: 1,
    placeholder: 1,
    size: 1,
    invalid: 1,
    required: 1,
    readOnly: 1,
    clearable: 1,
    name: 1,
    open: 1,
    defaultOpen: 1,
    onOpenChange: 1,
    className: 1,
    style: 1,
    form: 1,
    disabled: 1
  });
  const unit = props.unit === "quarter" || props.unit === "year" ? props.unit : "month";
  const locale = useLocale(props.locale);
  const lang = useOwnLang(props.locale);
  const base = domId("srp-pp", React.useId());
  const sized = useControlSize(props.size);
  const size = sized === "sm" || sized === "lg" ? sized : "md";
  const invalid = isInvalid(props.invalid, props["aria-invalid"]);
  const disabled = !!props.disabled;
  const readOnly = !disabled && (!!props.readOnly || props["aria-readonly"] === true || props["aria-readonly"] === "true");
  const [chosen, setOwn, controlled] = useControllable(props.value, periodIndex(props.defaultValue, unit), "PeriodPicker", "value");
  const value = controlled ? periodIndex(chosen, unit) : chosen;
  const min = Math.max(periodIndex(props.min, unit) ?? 0, 0);
  const max = periodIndex(props.max, unit);
  let t2;
  if ($[0] !== max || $[1] !== min) {
    t2 = (n) => min != null && n < min || max != null && n > max;
    $[0] = max;
    $[1] = min;
    $[2] = t2;
  } else {
    t2 = $[2];
  }
  const off = t2;
  const clamp = (n_0) => min != null && n_0 < min ? min : max != null && n_0 > max ? max : n_0;
  const hydrated = React.useSyncExternalStore(never, yes, no);
  const now = /* @__PURE__ */ new Date();
  const current = now.getFullYear() * PER[unit] + Math.floor(now.getMonth() / (12 / PER[unit]));
  const [open, setOpenState] = useOpenState(props.open, props.defaultOpen, props.onOpenChange, "PeriodPicker", disabled || readOnly);
  const [held, setFocus] = React.useState(() => clamp(value ?? current));
  const [seenUnit, setSeenUnit] = React.useState(unit);
  const [firstUnit] = React.useState(unit);
  if (seenUnit !== unit) {
    setSeenUnit(unit);
    if (!controlled && typeof chosen === "number") {
      setOwn(convertIndex(chosen, seenUnit, unit));
    }
    setFocus(convertIndex(held, seenUnit, unit));
  }
  const [wasOpen, setWasOpen] = React.useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setFocus(clamp(value ?? current));
    }
  }
  const focus = clamp(held);
  const page = pageOf(focus, unit);
  const count = pageSize(unit);
  const cols = COLS[unit];
  const button = React.useRef(null);
  const required = !!props.required;
  let t3;
  if ($[3] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t3 = () => button.current?.focus();
    $[3] = t3;
  } else {
    t3 = $[3];
  }
  const {
    missing,
    onInvalid,
    reset: unmark
  } = useRequired(value != null, t3);
  const panel = React.useRef(null);
  const grid = React.useRef(null);
  const hidden = React.useRef(null);
  const prevNav = React.useRef(null);
  const nextNav = React.useRef(null);
  const wantFocus = React.useRef(false);
  const handover = useFocusHandover();
  let t4;
  if ($[4] !== locale) {
    t4 = new Intl.DateTimeFormat(locale, withDigits(locale, {
      calendar: "gregory",
      year: "numeric"
    }));
    $[4] = locale;
    $[5] = t4;
  } else {
    t4 = $[5];
  }
  let t5;
  if ($[6] !== locale) {
    t5 = new Intl.DateTimeFormat(locale, withDigits(locale, {
      calendar: "gregory",
      month: "short"
    }));
    $[6] = locale;
    $[7] = t5;
  } else {
    t5 = $[7];
  }
  let t6;
  if ($[8] !== locale) {
    t6 = new Intl.DateTimeFormat(locale, withDigits(locale, {
      calendar: "gregory",
      month: "long",
      year: "numeric"
    }));
    $[8] = locale;
    $[9] = t6;
  } else {
    t6 = $[9];
  }
  let t7;
  if ($[10] !== t4 || $[11] !== t5 || $[12] !== t6) {
    t7 = {
      year: t4,
      short: t5,
      long: t6
    };
    $[10] = t4;
    $[11] = t5;
    $[12] = t6;
    $[13] = t7;
  } else {
    t7 = $[13];
  }
  const fmt = t7;
  let t8;
  if ($[14] !== fmt.year) {
    t8 = (y) => {
      const d = new Date(2e3, 6, 1);
      d.setFullYear(y);
      return fmt.year.format(d);
    };
    $[14] = fmt.year;
    $[15] = t8;
  } else {
    t8 = $[15];
  }
  const yearText = t8;
  const name = (n_1) => {
    const {
      start
    } = rangeOf(n_1, unit);
    const y_0 = Math.floor(n_1 / PER[unit]);
    return unit === "month" ? fmt.long.format(start) : unit === "quarter" ? L.periodQuarter(n_1 - y_0 * 4 + 1, yearText(y_0)) : yearText(y_0);
  };
  const cellText = (n_2) => {
    const y_1 = Math.floor(n_2 / PER[unit]);
    return unit === "month" ? fmt.short.format(rangeOf(n_2, unit).start) : unit === "quarter" ? L.periodQuarter(n_2 - y_1 * 4 + 1) : yearText(y_1);
  };
  const title = unit === "year" ? yearText(page) + "\u2013" + yearText(page + 11) : yearText(page / PER[unit]);
  let t10;
  let t9;
  if ($[16] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t9 = () => button.current;
    t10 = () => panel.current;
    $[16] = t10;
    $[17] = t9;
  } else {
    t10 = $[16];
    t9 = $[17];
  }
  const focusBack = useFocusBack(open, props.open !== void 0, t9, t10);
  let t11;
  if ($[18] !== focusBack || $[19] !== setOpenState) {
    t11 = (toButton, reason) => {
      setOpenState(false, reason);
      focusBack(toButton);
    };
    $[18] = focusBack;
    $[19] = setOpenState;
    $[20] = t11;
  } else {
    t11 = $[20];
  }
  const close = t11;
  const show = () => {
    if (disabled || readOnly) {
      return;
    }
    setFocus(clamp(value ?? current));
    wantFocus.current = true;
    setOpenState(true, "trigger");
  };
  const pick = (n_3) => {
    if (off(n_3)) {
      return;
    }
    if (!controlled) {
      setOwn(n_3);
    }
    if (n_3 !== value && props.onValueChange) {
      props.onValueChange(periodValue(n_3, unit), {
        range: rangeOf(n_3, unit)
      });
    }
    close(true, "select");
  };
  const clear = () => {
    if (!controlled) {
      setOwn(null);
    }
    if (props.onValueChange) {
      props.onValueChange("", {
        range: null
      });
    }
    button.current?.focus();
  };
  const showClear = !!props.clearable && value != null && !disabled && !readOnly;
  const move = (n_4) => {
    setFocus(clamp(n_4));
    wantFocus.current = true;
  };
  let t12;
  if ($[21] !== close) {
    t12 = (e) => {
      if (e.key === "Escape" && !e.defaultPrevented && !isComposing(e)) {
        e.preventDefault();
        e.stopPropagation();
        close(true, "escape");
      }
    };
    $[21] = close;
    $[22] = t12;
  } else {
    t12 = $[22];
  }
  const escape = t12;
  const onKeyDown = (e_0) => {
    if (e_0.key === "Escape") {
      return escape(e_0);
    }
    if (e_0.defaultPrevented || e_0.altKey || e_0.ctrlKey || e_0.metaKey || isComposing(e_0)) {
      return;
    }
    const k = gridKey(e_0);
    if (!k) {
      return;
    }
    e_0.preventDefault();
    if (k === "pick") {
      pick(focus);
    } else {
      move(periodCell(k, focus, page, cols, count));
    }
  };
  useFormReset(hidden, () => {
    if (!controlled) {
      const n_5 = periodIndex(props.defaultValue, firstUnit);
      setOwn(n_5 === null ? null : convertIndex(n_5, firstUnit, unit));
    }
    unmark();
    setOpenState(false, "api");
  }, props.form);
  const exit = useExit(open, panel);
  let t13;
  if ($[23] !== close) {
    t13 = {
      placement: "bottom-start",
      offsetVar: "--srp-pp-offset",
      onOutside: () => close(false, "outside"),
      onFocusOutside: () => close(false, "blur"),
      inside: button
    };
    $[23] = close;
    $[24] = t13;
  } else {
    t13 = $[24];
  }
  useAnchoredLayer(open, panel, button, t13);
  let t14;
  if ($[25] !== open) {
    t14 = () => {
      if (!open || !wantFocus.current || !grid.current) {
        return;
      }
      wantFocus.current = false;
      const b = grid.current.querySelector('[tabindex="0"]');
      if (b) {
        moveFocus(b);
      }
    };
    $[25] = open;
    $[26] = t14;
  } else {
    t14 = $[26];
  }
  useIsoLayoutEffect(t14);
  const placeholder = props.placeholder ?? L.periodPlaceholder(unit);
  const cells = [];
  for (let i = 0; i < count; i++) {
    cells.push(page + i);
  }
  const rows = [];
  for (let i_0 = 0; i_0 < cells.length; i_0 = i_0 + cols, i_0) {
    rows.push(cells.slice(i_0, i_0 + cols));
  }
  let t15;
  if ($[27] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t15 = (n_6) => {
      button.current = n_6;
    };
    $[27] = t15;
  } else {
    t15 = $[27];
  }
  const mergedRef = useMergedRef(ref, t15);
  const t16 = cn("srp-period-picker", "srp-period-picker--size-" + size, (invalid || missing) && "srp-period-picker--invalid", disabled && "srp-period-picker--disabled", readOnly && "srp-period-picker--readonly", props.className);
  const t17 = props.style;
  let t18;
  if ($[28] !== close) {
    t18 = () => close(false, "trigger");
    $[28] = close;
    $[29] = t18;
  } else {
    t18 = $[29];
  }
  const t19 = value == null && "srp-period-picker__value--empty";
  let t20;
  if ($[30] !== t19) {
    t20 = cn("srp-period-picker__value", t19);
    $[30] = t19;
    $[31] = t20;
  } else {
    t20 = $[31];
  }
  const t21 = value == null ? "" : void 0;
  const t22 = value == null ? placeholder : name(value);
  let t23;
  if ($[32] !== t20 || $[33] !== t21 || $[34] !== t22) {
    t23 = /* @__PURE__ */ React.createElement(TruncatedText, { className: t20, "data-empty": t21 }, t22);
    $[32] = t20;
    $[33] = t21;
    $[34] = t22;
    $[35] = t23;
  } else {
    t23 = $[35];
  }
  let t24;
  if ($[36] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t24 = /* @__PURE__ */ React.createElement(Icon, { icon: icons.CalendarToday, className: "srp-period-picker__icon" });
    $[36] = t24;
  } else {
    t24 = $[36];
  }
  const t25 = props;
  const t26 = props;
  const t27 = value == null ? "" : periodValue(value, unit);
  const t28 = disabled || !props.name;
  let t29;
  if ($[37] !== t25.name || $[38] !== t26.form || $[39] !== t27 || $[40] !== t28) {
    t29 = /* @__PURE__ */ React.createElement("input", { ref: hidden, type: "hidden", name: t25.name, form: t26.form, value: t27, disabled: t28 });
    $[37] = t25.name;
    $[38] = t26.form;
    $[39] = t27;
    $[40] = t28;
    $[41] = t29;
  } else {
    t29 = $[41];
  }
  const t30 = value != null;
  const t31 = disabled || readOnly;
  const t32 = props;
  let t33;
  if ($[42] !== onInvalid || $[43] !== required || $[44] !== t30 || $[45] !== t31 || $[46] !== t32.form) {
    t33 = /* @__PURE__ */ React.createElement(PickerValidity, { block: "srp-period-picker", required, filled: t30, disabled: t31, form: t32.form, onInvalid });
    $[42] = onInvalid;
    $[43] = required;
    $[44] = t30;
    $[45] = t31;
    $[46] = t32.form;
    $[47] = t33;
  } else {
    t33 = $[47];
  }
  const t34 = base + "-panel";
  const t35 = "dialog";
  const t36 = L.periodPlaceholder(unit);
  let t37;
  if ($[48] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t37 = {
      popover: "manual"
    };
    $[48] = t37;
  } else {
    t37 = $[48];
  }
  const t38 = !open || void 0;
  const t39 = !open || void 0;
  const t40 = exit.instant ? "" : void 0;
  const t41 = "srp-period-picker__panel";
  const t42 = open || exit.leaving ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "srp-period-picker__header" }, /* @__PURE__ */ React.createElement(IconButton, { ref: prevNav, icon: icons.ChevronLeft, className: "srp-period-picker__nav", label: L.periodPrevious(unit), size: "sm", variant: "ghost", hideTitle: true, onKeyDown: escape, disabled: min != null && page - 1 < min, onClick: (e_1) => {
    handover(e_1.currentTarget, () => nextNav.current);
    setFocus(clamp(focus - count));
  } }), /* @__PURE__ */ React.createElement("h2", { className: "srp-period-picker__title", id: base + "-title", "aria-live": "polite" }, title), /* @__PURE__ */ React.createElement(IconButton, { ref: nextNav, icon: icons.ChevronRight, className: "srp-period-picker__nav", label: L.periodNext(unit), size: "sm", variant: "ghost", hideTitle: true, onKeyDown: escape, disabled: max != null && page + count > max, onClick: (e_2) => {
    handover(e_2.currentTarget, () => prevNav.current);
    setFocus(clamp(focus + count));
  } })), /* @__PURE__ */ React.createElement("table", { ref: grid, role: "grid", className: "srp-period-picker__grid", "aria-labelledby": base + "-title", onKeyDown }, /* @__PURE__ */ React.createElement("tbody", null, rows.map((row) => /* @__PURE__ */ React.createElement("tr", { key: row[0] }, row.map((n_7) => {
    const sel = n_7 === value;
    const no$0 = off(n_7);
    const here = hydrated && n_7 === current;
    return /* @__PURE__ */ React.createElement("td", { key: n_7, role: "gridcell", "aria-selected": sel }, /* @__PURE__ */ React.createElement("button", { type: "button", tabIndex: n_7 === focus ? 0 : -1, "aria-disabled": no$0 || void 0, "aria-current": here ? "date" : void 0, className: cn("srp-period-picker__period", sel && "srp-period-picker__period--selected", here && "srp-period-picker__period--current", no$0 && "srp-period-picker__period--disabled"), "data-selected": sel ? "" : void 0, "data-current": here ? "" : void 0, "data-disabled": no$0 ? "" : void 0, "data-value": periodValue(n_7, unit), onClick: () => pick(n_7), onFocus: () => {
      if (n_7 !== focus) {
        setFocus(n_7);
      }
    } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": true }, cellText(n_7)), /* @__PURE__ */ React.createElement("span", { className: "srp-visually-hidden" }, name(n_7))));
  })))))) : null;
  let t43;
  if ($[49] !== lang || $[50] !== t34 || $[51] !== t36 || $[52] !== t37 || $[53] !== t38 || $[54] !== t39 || $[55] !== t40 || $[56] !== t42) {
    t43 = /* @__PURE__ */ React.createElement("div", { ref: panel, id: t34, role: t35, "aria-label": t36, lang, ...t37, hidden: t38, inert: t39, "data-instant": t40, className: t41 }, t42);
    $[49] = lang;
    $[50] = t34;
    $[51] = t36;
    $[52] = t37;
    $[53] = t38;
    $[54] = t39;
    $[55] = t40;
    $[56] = t42;
    $[57] = t43;
  } else {
    t43 = $[57];
  }
  return /* @__PURE__ */ React.createElement("div", { className: t16, "data-invalid": invalid || missing ? "" : void 0, "data-disabled": disabled ? "" : void 0, "data-readonly": readOnly ? "" : void 0, style: t17, "data-component": "period-picker", "data-state": open ? "open" : "closed", "data-unit": unit, "data-clearable": showClear ? "" : void 0 }, /* @__PURE__ */ React.createElement(PickerButton, { ...rest, block: "srp-period-picker", buttonRef: mergedRef, lang: rest.lang ?? lang, open, panelId: base + "-panel", invalid: invalid || missing, required, readOnly, disabled, onOpen: show, onClose: t18 }, t23, t24), showClear ? /* @__PURE__ */ React.createElement("span", { className: "srp-period-picker__clear" }, /* @__PURE__ */ React.createElement(ClearButton, { field: button, tabStop: true, onClear: clear })) : null, t29, t33, t43);
}
var PeriodPicker = /* @__PURE__ */ named("PeriodPicker", PeriodPickerRender);
export {
  PeriodPicker,
  periodIndex,
  periodValue
};
//# sourceMappingURL=PeriodPicker.js.map
