"use client";

// src/components/DateRangePicker/DateRangePicker.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControlSize } from "../../internal/controlSize.js";
import { useMergedRef, cn, domId, isInvalid, oneOf, SIZES } from "../../internal/cn.js";
import { compare, datePattern, formatDate, isoDate, parseDate, toDay } from "../../internal/dates.js";
import { calendarOf } from "../../internal/calendars.js";
import { reject } from "../../internal/rejectInput.js";
import { useAnchoredLayer } from "../../internal/useAnchoredLayer.js";
import { useExit } from "../../internal/useExit.js";
import { RangePickContext } from "../RangeCalendar/pickContext.js";
import { InputAction } from "../Input/Input.js";
import { named } from "../../internal/component.js";
import { useFieldControl } from "../../internal/field.js";
import { useFieldLabel } from "../../internal/fieldLabel.js";
import { useLocale, useOwnLang, useSettings } from "../../internal/provider.js";
import { useFormReset } from "../../internal/useFormReset.js";
import * as icons from "../../material/builtin.js";
import { isComposing } from "../../internal/ime.js";
import { delegateFocus, useAutoFocus, windowBlur } from "../../internal/focus.js";
import { en as DateRangePickerWords } from "./labels.js";
import { en as DatePickerWords } from "../DatePicker/labels.js";
import { en as CalendarWords } from "../Calendar/labels.js";
import { en as RangeCalendarWords } from "../RangeCalendar/labels.js";
import { PresetList, rangePresets } from "../../internal/datePresets.js";
import { useControllable } from "../../internal/controllable.js";
import { useOpenState } from "../../internal/openChange.js";
import { latePart } from "../../internal/latePart.js";
import { ClearButton } from "../../internal/clearButton.js";
var rangeCalendarPart = /* @__PURE__ */ latePart(() => import("../RangeCalendar/RangeCalendar.js").then((m) => m.RangeCalendar));
var words = /* @__PURE__ */ Object.assign({}, DateRangePickerWords, DatePickerWords, /* @__PURE__ */ Object.assign({}, CalendarWords, RangeCalendarWords));
var norm = (r) => ({
  start: r ? toDay(r.start, "DateRangePicker") : null,
  end: r ? toDay(r.end, "DateRangePicker") : null
});
var key = (d) => d ? d.getTime() : null;
function DateRangePickerRender(t0) {
  const $ = _c(75);
  const {
    ref,
    ...t1
  } = t0;
  let props = t1;
  props = useFieldControl(props);
  const fieldLabel = useFieldLabel(props.id);
  const sds = useSettings(words);
  const {
    value: _v,
    defaultValue: _d,
    onValueChange,
    open: _o,
    defaultOpen: _do,
    onOpenChange,
    onInvalidInput,
    min: minIn,
    max: maxIn,
    isDateDisabled,
    locale: localeProp,
    calendar,
    weekStartsOn,
    weekNumbers,
    size: _s,
    invalid: _i,
    disabled,
    readOnly,
    required: requiredProp,
    id,
    startLabel,
    endLabel,
    startName,
    endName,
    form,
    clearable,
    buttonLabel,
    months: _m,
    presets: presetsProp,
    autoFocus,
    className,
    ...rest
  } = props;
  const locale = useLocale(localeProp);
  const lang = useOwnLang(localeProp);
  const system = calendarOf(calendar, "DateRangePicker");
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  const describedBy = rest["aria-describedby"];
  const required = rest["aria-required"] ?? (requiredProp || void 0);
  const errorMessage = rest["aria-errormessage"];
  delete rest["aria-describedby"];
  delete rest["aria-required"];
  delete rest["aria-errormessage"];
  const [held, setOwn, controlled] = useControllable(props.value, norm(props.defaultValue), "DateRangePicker", "value");
  const value = controlled ? norm(held) : held;
  const min = toDay(minIn, "DateRangePicker") || void 0;
  const max = toDay(maxIn, "DateRangePicker") || void 0;
  let t2;
  if ($[0] !== locale) {
    t2 = (d) => d ? formatDate(d, locale) : "";
    $[0] = locale;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const fmt = t2;
  const [text, setText] = React.useState({
    start: fmt(value.start),
    end: fmt(value.end)
  });
  const [seenStart, setSeenStart] = React.useState(key(value.start));
  const [seenEnd, setSeenEnd] = React.useState(key(value.end));
  const [seenLocale, setSeenLocale] = React.useState(locale);
  if (key(value.start) !== seenStart || key(value.end) !== seenEnd || locale !== seenLocale) {
    setSeenStart(key(value.start));
    setSeenEnd(key(value.end));
    setSeenLocale(locale);
    const t = {
      start: fmt(value.start),
      end: fmt(value.end)
    };
    if (t.start !== text.start || t.end !== text.end) {
      setText(t);
    }
  }
  const [open, setOpen] = useOpenState(props.open, props.defaultOpen, onOpenChange, "DateRangePicker", !!disabled || !!readOnly);
  const [focusIn, setFocusIn] = React.useState(false);
  const [opens, setOpens] = React.useState(0);
  const home = () => {
    const t_0 = /* @__PURE__ */ new Date();
    return min && compare(t_0, min) < 0 ? min : max && compare(t_0, max) > 0 ? max : t_0;
  };
  const [base, setBase] = React.useState(() => system.start(value.start || home()));
  const popId = domId("srp-drp", React.useId());
  const box = React.useRef(null);
  const startField = React.useRef(null);
  let t3;
  if ($[2] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t3 = () => startField.current;
    $[2] = t3;
  } else {
    t3 = $[2];
  }
  const start = t3;
  useAutoFocus(autoFocus, start);
  useFormReset(startField, () => {
    if (controlled) {
      return;
    }
    const r = norm(props.defaultValue);
    setSeenStart(key(r.start));
    setSeenEnd(key(r.end));
    setOwn(r);
    setText({
      start: fmt(r.start),
      end: fmt(r.end)
    });
    setOpen(false, "api");
  });
  const button = React.useRef(null);
  const panel = React.useRef(null);
  const two = props.months !== 1;
  const allowed = (d_0) => !(min && compare(d_0, min) < 0) && !(max && compare(d_0, max) > 0) && !(isDateDisabled && isDateDisabled(d_0));
  const commit = (r_0) => {
    setSeenStart(key(r_0.start));
    setSeenEnd(key(r_0.end));
    setText({
      start: fmt(r_0.start),
      end: fmt(r_0.end)
    });
    if (key(r_0.start) === key(value.start) && key(r_0.end) === key(value.end)) {
      return;
    }
    if (!controlled) {
      setOwn(r_0);
    }
    if (onValueChange) {
      onValueChange(r_0, {
        iso: {
          start: r_0.start ? isoDate(r_0.start) : null,
          end: r_0.end ? isoDate(r_0.end) : null
        }
      });
    }
  };
  const read = (which) => {
    if (readOnly) {
      return;
    }
    const raw = text[which].trim();
    let d_1 = raw === "" ? null : parseDate(raw, locale);
    if (raw !== "" && !(d_1 && allowed(d_1))) {
      reject(raw, d_1 ? "unavailable" : "unreadable", onInvalidInput, sds.labels.inputNotAccepted);
      d_1 = value[which];
    }
    const r_1 = {
      ...value,
      [which]: d_1
    };
    if (r_1.start && r_1.end && compare(r_1.start, r_1.end) > 0) {
      if (which === "start") {
        r_1.end = null;
      } else {
        reject(raw, "unavailable", onInvalidInput, sds.labels.inputNotAccepted);
        r_1.end = value.end;
      }
    }
    commit(r_1);
  };
  const close = (focus, reason) => {
    setOpen(false, reason);
    setFocusIn(false);
    if (focus && startField.current) {
      startField.current.focus();
    }
  };
  const show = () => {
    const typed = parseDate(text.start, locale);
    setBase(system.start((typed && allowed(typed) ? typed : null) || value.start || home()));
    rangeCalendarPart.whenReady(() => {
      setFocusIn(true);
      setOpens(_temp);
      setOpen(true, "trigger");
    });
  };
  const exit = useExit(open, panel);
  useAnchoredLayer(open, panel, box, {
    placement: "bottom-start",
    offsetVar: "--srp-drp-offset",
    onOutside: () => close(false, "outside"),
    onFocusOutside: () => close(false, "blur"),
    inside: button
  });
  const off = !!disabled || !!readOnly;
  const presets = presetsProp === true ? rangePresets(sds.labels, max) : Array.isArray(presetsProp) && presetsProp.length ? presetsProp.map(_temp2) : null;
  const choose = (it) => {
    commit({
      start: it.start,
      end: it.end
    });
    close(true, "select");
  };
  const clear = () => {
    commit({
      start: null,
      end: null
    });
    startField.current?.focus();
  };
  const field = (which_0) => /* @__PURE__ */ React.createElement("input", { type: "text", inputMode: "numeric", autoComplete: "off", lang, className: "srp-input__field srp-date-range-picker__field", ref: which_0 === "start" ? startField : void 0, id: which_0 === "start" ? id : void 0, "aria-label": which_0 === "start" ? startLabel || sds.labels.startDate : endLabel || sds.labels.endDate, "aria-describedby": cn(describedBy, popId + "-format"), "aria-errormessage": invalid ? errorMessage : void 0, "aria-required": required, "aria-invalid": invalid || void 0, value: text[which_0], placeholder: datePattern(locale), disabled, readOnly, required: requiredProp, form, onChange: (e) => setText({
    ...text,
    [which_0]: e.target.value
  }), onBlur: (e_0) => {
    if (!windowBlur(e_0)) {
      read(which_0);
    }
  }, onKeyDown: (e_1) => {
    if (isComposing(e_1)) {
      return;
    }
    if (e_1.key === "Enter") {
      read(which_0);
    } else {
      if (e_1.key === "ArrowDown" && e_1.altKey && !off) {
        e_1.preventDefault();
        read(which_0);
        show();
      }
    }
  } });
  const starts = {
    onStart: (d_2) => {
      commit({
        start: d_2,
        end: null
      });
    }
  };
  const months = /* @__PURE__ */ React.createElement(RangePickContext.Provider, { value: starts }, /* @__PURE__ */ React.createElement(rangeCalendarPart.Part, { key: opens, className: "srp-date-range-picker__calendar", "aria-label": buttonLabel || sds.labels.chooseDates, value, months: two ? 2 : 1, month: base, onMonthChange: setBase, min, max, isDateDisabled, locale, calendar: system.id, weekStartsOn, weekNumbers, autoFocus: focusIn, onValueChange: (r_3) => {
    commit(r_3);
    close(true, "select");
  } }));
  let t4;
  if ($[3] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t4 = (n_0) => {
      box.current = n_0;
      delegateFocus(n_0, start);
    };
    $[3] = t4;
  } else {
    t4 = $[3];
  }
  const mergedRef = useMergedRef(ref, t4);
  const t5 = "group";
  const t6 = rest["aria-labelledby"] ?? (rest["aria-label"] ? void 0 : fieldLabel);
  const t7 = cn("srp-input", "srp-input--size-" + size, "srp-date-range-picker", invalid && "srp-input--invalid", disabled && "srp-input--disabled", readOnly && !disabled && "srp-input--readonly", className);
  const t8 = invalid ? "" : void 0;
  const t9 = disabled ? "" : void 0;
  const t10 = readOnly && !disabled ? "" : void 0;
  const t11 = "date-range-picker";
  const t12 = open ? "open" : "closed";
  const t13 = (e_2) => {
    rangeCalendarPart.warm();
    rest.onPointerEnter?.(e_2);
  };
  const t14 = (e_3) => {
    rangeCalendarPart.warm();
    rest.onFocus?.(e_3);
  };
  const t15 = "srp-date-range-picker__dates";
  const t16 = field("start");
  let t17;
  if ($[4] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t17 = /* @__PURE__ */ React.createElement("span", { className: "srp-date-range-picker__dash", "aria-hidden": true }, "\u2013");
    $[4] = t17;
  } else {
    t17 = $[4];
  }
  const t18 = popId + "-format";
  let t19;
  if ($[5] !== locale || $[6] !== sds.labels) {
    t19 = sds.labels.formatHint(datePattern(locale));
    $[5] = locale;
    $[6] = sds.labels;
    $[7] = t19;
  } else {
    t19 = $[7];
  }
  let t20;
  if ($[8] !== t18 || $[9] !== t19) {
    t20 = /* @__PURE__ */ React.createElement("span", { id: t18, hidden: true }, t19);
    $[8] = t18;
    $[9] = t19;
    $[10] = t20;
  } else {
    t20 = $[10];
  }
  const t21 = field("end");
  let t22;
  if ($[11] !== t16 || $[12] !== t17 || $[13] !== t20 || $[14] !== t21) {
    t22 = /* @__PURE__ */ React.createElement("span", { className: t15 }, t16, t17, t20, t21);
    $[11] = t16;
    $[12] = t17;
    $[13] = t20;
    $[14] = t21;
    $[15] = t22;
  } else {
    t22 = $[15];
  }
  let t23;
  if ($[16] !== clear || $[17] !== clearable || $[18] !== off || $[19] !== text.end || $[20] !== text.start) {
    t23 = clearable && !off && (text.start !== "" || text.end !== "") ? /* @__PURE__ */ React.createElement(ClearButton, { field: box, onClear: clear }) : null;
    $[16] = clear;
    $[17] = clearable;
    $[18] = off;
    $[19] = text.end;
    $[20] = text.start;
    $[21] = t23;
  } else {
    t23 = $[21];
  }
  const t24 = buttonLabel || sds.labels.chooseDates;
  const t25 = open ? popId : void 0;
  let t26;
  if ($[22] !== close || $[23] !== open || $[24] !== read || $[25] !== show) {
    t26 = () => {
      if (open) {
        close(false, "trigger");
      } else {
        read("start");
        show();
      }
    };
    $[22] = close;
    $[23] = open;
    $[24] = read;
    $[25] = show;
    $[26] = t26;
  } else {
    t26 = $[26];
  }
  let t27;
  if ($[27] !== button || $[28] !== off || $[29] !== open || $[30] !== t24 || $[31] !== t25 || $[32] !== t26) {
    t27 = /* @__PURE__ */ React.createElement(InputAction, { ref: button, className: "srp-date-picker__button srp-date-range-picker__button", icon: icons.DateRange, label: t24, "aria-haspopup": "dialog", "aria-expanded": open, "aria-controls": t25, disabled: off, onClick: t26 });
    $[27] = button;
    $[28] = off;
    $[29] = open;
    $[30] = t24;
    $[31] = t25;
    $[32] = t26;
    $[33] = t27;
  } else {
    t27 = $[33];
  }
  let t28;
  if ($[34] !== t23 || $[35] !== t27) {
    t28 = /* @__PURE__ */ React.createElement("span", { className: "srp-input__actions srp-date-range-picker__actions" }, t23, t27);
    $[34] = t23;
    $[35] = t27;
    $[36] = t28;
  } else {
    t28 = $[36];
  }
  let t29;
  if ($[37] !== disabled || $[38] !== form || $[39] !== startName || $[40] !== value) {
    t29 = startName ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name: startName, form, value: value.start ? isoDate(value.start) : "", disabled }) : null;
    $[37] = disabled;
    $[38] = form;
    $[39] = startName;
    $[40] = value;
    $[41] = t29;
  } else {
    t29 = $[41];
  }
  let t30;
  if ($[42] !== disabled || $[43] !== endName || $[44] !== form || $[45] !== value) {
    t30 = endName ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name: endName, form, value: value.end ? isoDate(value.end) : "", disabled }) : null;
    $[42] = disabled;
    $[43] = endName;
    $[44] = form;
    $[45] = value;
    $[46] = t30;
  } else {
    t30 = $[46];
  }
  const t31 = buttonLabel || sds.labels.chooseDates;
  let t32;
  if ($[47] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t32 = {
      popover: "manual"
    };
    $[47] = t32;
  } else {
    t32 = $[47];
  }
  const t33 = !open || void 0;
  const t34 = !open || void 0;
  const t35 = exit.instant ? "" : void 0;
  let t36;
  if ($[48] !== close) {
    t36 = (e_4) => {
      if (e_4.key === "Escape" && !isComposing(e_4)) {
        e_4.preventDefault();
        e_4.stopPropagation();
        close(true, "escape");
      }
    };
    $[48] = close;
    $[49] = t36;
  } else {
    t36 = $[49];
  }
  const t37 = open || exit.leaving ? /* @__PURE__ */ React.createElement(React.Fragment, null, presets ? /* @__PURE__ */ React.createElement("div", { className: "srp-date-range-picker__body" }, /* @__PURE__ */ React.createElement(PresetList, { label: sds.labels.presets, items: presets, allowed, current: value, onPick: choose }), months) : months) : null;
  let t38;
  if ($[50] !== popId || $[51] !== t31 || $[52] !== t33 || $[53] !== t34 || $[54] !== t35 || $[55] !== t36 || $[56] !== t37) {
    t38 = /* @__PURE__ */ React.createElement("div", { ref: panel, id: popId, role: "dialog", "aria-label": t31, ...t32, hidden: t33, inert: t34, "data-instant": t35, className: "srp-date-picker__popup srp-date-range-picker__popup", onKeyDown: t36 }, t37);
    $[50] = popId;
    $[51] = t31;
    $[52] = t33;
    $[53] = t34;
    $[54] = t35;
    $[55] = t36;
    $[56] = t37;
    $[57] = t38;
  } else {
    t38 = $[57];
  }
  let t39;
  if ($[58] !== mergedRef || $[59] !== rest || $[60] !== size || $[61] !== t10 || $[62] !== t12 || $[63] !== t13 || $[64] !== t14 || $[65] !== t22 || $[66] !== t28 || $[67] !== t29 || $[68] !== t30 || $[69] !== t38 || $[70] !== t6 || $[71] !== t7 || $[72] !== t8 || $[73] !== t9) {
    t39 = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { ...rest, ref: mergedRef, role: t5, "aria-labelledby": t6, className: t7, "data-invalid": t8, "data-disabled": t9, "data-readonly": t10, "data-component": t11, "data-state": t12, "data-size": size, onPointerEnter: t13, onFocus: t14 }, t22, t28, t29, t30, t38));
    $[58] = mergedRef;
    $[59] = rest;
    $[60] = size;
    $[61] = t10;
    $[62] = t12;
    $[63] = t13;
    $[64] = t14;
    $[65] = t22;
    $[66] = t28;
    $[67] = t29;
    $[68] = t30;
    $[69] = t38;
    $[70] = t6;
    $[71] = t7;
    $[72] = t8;
    $[73] = t9;
    $[74] = t39;
  } else {
    t39 = $[74];
  }
  return t39;
}
function _temp2(p) {
  const r_2 = norm(typeof p.value === "function" ? p.value() : p.value);
  return {
    label: p.label,
    ...r_2
  };
}
function _temp(n) {
  return n + 1;
}
var DateRangePicker = /* @__PURE__ */ named("DateRangePicker", DateRangePickerRender);
export {
  DateRangePicker
};
//# sourceMappingURL=DateRangePicker.js.map
