"use client";

// src/components/DatePicker/DatePicker.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControlSize } from "../../internal/controlSize.js";
import { pressFocuses } from "../../internal/affix.js";
import { useIsoLayoutEffect, useMergedRef, cn, domId, isInvalid, oneOf, SIZES } from "../../internal/cn.js";
import { compare, datePattern, formatDate, isoDate, parseDate, toDay } from "../../internal/dates.js";
import { reject } from "../../internal/rejectInput.js";
import { useAnchoredLayer } from "../../internal/useAnchoredLayer.js";
import { useExit } from "../../internal/useExit.js";
import { InputAction } from "../Input/Input.js";
import { named } from "../../internal/component.js";
import { useFieldControl } from "../../internal/field.js";
import { useLocale, useOwnLang, useSettings } from "../../internal/provider.js";
import { useFormReset } from "../../internal/useFormReset.js";
import * as icons from "../../material/builtin.js";
import { isComposing } from "../../internal/ime.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { en as words } from "./labels.js";
import { windowBlur } from "../../internal/focus.js";
import { useControllable } from "../../internal/controllable.js";
import { useOpenState } from "../../internal/openChange.js";
import { latePart } from "../../internal/latePart.js";
var calendarPart = /* @__PURE__ */ latePart(() => import("../Calendar/Calendar.js").then((m) => m.Calendar));
function DatePickerRender(t0) {
  const $ = _c(34);
  const {
    ref,
    ...t1
  } = t0;
  let props = t1;
  const nameRef = useNameCheck("DatePicker", NAME_HOW.field);
  props = useFieldControl(props);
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
    buttonLabel,
    presets,
    className,
    style,
    name,
    placeholder,
    disabled,
    readOnly,
    onBlur,
    onKeyDown,
    ...rest
  } = props;
  const locale = useLocale(localeProp);
  const lang = useOwnLang(localeProp);
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  const [held, setOwn, controlled] = useControllable(props.value, toDay(props.defaultValue, "DatePicker"), "DatePicker", "value");
  const value = controlled ? toDay(held, "DatePicker") : held;
  const min = toDay(minIn, "DatePicker") || void 0;
  const max = toDay(maxIn, "DatePicker") || void 0;
  const [text, setText] = React.useState(value ? formatDate(value, locale) : "");
  const off = !!disabled || !!readOnly;
  const [open, setOpen] = useOpenState(props.open, props.defaultOpen, onOpenChange, "DatePicker", off);
  const [focusIn, setFocusIn] = React.useState(false);
  const [opens, setOpens] = React.useState(0);
  const [rejected, setRejected] = React.useState("");
  let t2;
  if ($[0] !== setOpen) {
    t2 = () => {
      calendarPart.whenReady(() => {
        setFocusIn(true);
        setOpens(_temp);
        setOpen(true, "trigger");
      });
    };
    $[0] = setOpen;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const openByHand = t2;
  const id = domId("srp-dp", React.useId());
  const field = React.useRef(null);
  const button = React.useRef(null);
  const box = React.useRef(null);
  const panel = React.useRef(null);
  const [seenAt, setSeenAt] = React.useState(value ? value.getTime() : null);
  const [seenLocale, setSeenLocale] = React.useState(locale);
  useFormReset(field, () => {
    if (controlled) {
      return;
    }
    const d = toDay(props.defaultValue);
    setSeenAt(d ? d.getTime() : null);
    setOwn(d);
    setText(d ? formatDate(d, locale) : "");
    setRejected("");
    setOpen(false, "api");
  });
  if ((value ? value.getTime() : null) !== seenAt || locale !== seenLocale) {
    setSeenAt(value ? value.getTime() : null);
    setSeenLocale(locale);
    const t = value ? formatDate(value, locale) : "";
    if (t !== text) {
      setText(t);
    }
  }
  const allowed = (d_0) => !(min && compare(d_0, min) < 0) && !(max && compare(d_0, max) > 0) && !(isDateDisabled && isDateDisabled(d_0));
  const commit = (d_1) => {
    setSeenAt(d_1 ? d_1.getTime() : null);
    setText(d_1 ? formatDate(d_1, locale) : "");
    if ((d_1 ? d_1.getTime() : null) === (value ? value.getTime() : null)) {
      return;
    }
    if (!controlled) {
      setOwn(d_1);
    }
    if (onValueChange) {
      onValueChange(d_1, {
        iso: d_1 ? isoDate(d_1) : null
      });
    }
  };
  const read = () => {
    if (text.trim() === "") {
      return commit(null);
    }
    const d_2 = parseDate(text, locale);
    if (d_2 && allowed(d_2)) {
      return commit(d_2);
    }
    reject(text, d_2 ? "unavailable" : "unreadable", onInvalidInput, sds.labels.inputNotAccepted, setRejected);
    commit(value);
  };
  let t3;
  if ($[2] !== setOpen) {
    t3 = (focusField, reason) => {
      setOpen(false, reason);
      setFocusIn(false);
      if (focusField && field.current) {
        field.current.focus();
      }
    };
    $[2] = setOpen;
    $[3] = t3;
  } else {
    t3 = $[3];
  }
  const close = t3;
  const exit = useExit(open, panel);
  let t4;
  if ($[4] !== close) {
    t4 = {
      placement: "bottom-start",
      offsetVar: "--srp-dp-offset",
      onOutside: () => close(false, "outside"),
      onFocusOutside: () => close(false, "blur"),
      inside: button
    };
    $[4] = close;
    $[5] = t4;
  } else {
    t4 = $[5];
  }
  useAnchoredLayer(open, panel, box, t4);
  const typed = parseDate(text, locale);
  const unread = text.trim() === "" || text === (value ? formatDate(value, locale) : "") || typed && allowed(typed) ? "" : sds.labels.inputNotAccepted(text.trim());
  let t5;
  let t6;
  if ($[6] !== unread) {
    t5 = () => {
      if (field.current) {
        field.current.setCustomValidity(unread);
      }
    };
    t6 = [unread];
    $[6] = unread;
    $[7] = t5;
    $[8] = t6;
  } else {
    t5 = $[7];
    t6 = $[8];
  }
  useIsoLayoutEffect(t5, t6);
  let t7;
  if ($[9] !== nameRef) {
    t7 = (n_0) => {
      field.current = n_0;
      nameRef(n_0);
    };
    $[9] = nameRef;
    $[10] = t7;
  } else {
    t7 = $[10];
  }
  const mergedRef = useMergedRef(ref, t7);
  const t8 = cn("srp-input", "srp-input--size-" + size, "srp-date-picker", invalid && "srp-input--invalid", disabled && "srp-input--disabled", readOnly && !disabled && "srp-input--readonly", className);
  let t9;
  if ($[11] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t9 = (e) => pressFocuses(field)(e);
    $[11] = t9;
  } else {
    t9 = $[11];
  }
  let t10;
  if ($[12] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t10 = (e_0) => {
      setText(e_0.target.value);
      setRejected("");
    };
    $[12] = t10;
  } else {
    t10 = $[12];
  }
  const t11 = id + "-format";
  let t12;
  if ($[13] !== locale || $[14] !== sds.labels) {
    t12 = sds.labels.formatHint(datePattern(locale));
    $[13] = locale;
    $[14] = sds.labels;
    $[15] = t12;
  } else {
    t12 = $[15];
  }
  let t13;
  if ($[16] !== t11 || $[17] !== t12) {
    t13 = /* @__PURE__ */ React.createElement("span", { id: t11, hidden: true }, t12);
    $[16] = t11;
    $[17] = t12;
    $[18] = t13;
  } else {
    t13 = $[18];
  }
  const t14 = "dialog";
  const t15 = buttonLabel || sds.labels.chooseDate;
  let t16;
  if ($[19] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t16 = {
      popover: "manual"
    };
    $[19] = t16;
  } else {
    t16 = $[19];
  }
  const t17 = !open || void 0;
  const t18 = !open || void 0;
  const t19 = exit.instant ? "" : void 0;
  const t20 = "srp-date-picker__popup";
  let t21;
  if ($[20] !== close) {
    t21 = (e_3) => {
      if (e_3.key === "Escape" && !isComposing(e_3)) {
        e_3.preventDefault();
        e_3.stopPropagation();
        close(true, "escape");
      }
    };
    $[20] = close;
    $[21] = t21;
  } else {
    t21 = $[21];
  }
  const t22 = open || exit.leaving ? /* @__PURE__ */ React.createElement(calendarPart.Part, { key: opens, value, defaultMonth: (typed && allowed(typed) ? typed : null) || value || void 0, min, max, isDateDisabled, locale, calendar, weekStartsOn, weekNumbers, presets, autoFocus: focusIn, onValueChange: (d_3) => {
    commit(d_3);
    close(true, "select");
  } }) : null;
  let t23;
  if ($[22] !== id || $[23] !== t15 || $[24] !== t16 || $[25] !== t17 || $[26] !== t18 || $[27] !== t19 || $[28] !== t21 || $[29] !== t22) {
    t23 = /* @__PURE__ */ React.createElement("div", { ref: panel, id, role: t14, "aria-label": t15, ...t16, hidden: t17, inert: t18, "data-instant": t19, className: t20, onKeyDown: t21 }, t22);
    $[22] = id;
    $[23] = t15;
    $[24] = t16;
    $[25] = t17;
    $[26] = t18;
    $[27] = t19;
    $[28] = t21;
    $[29] = t22;
    $[30] = t23;
  } else {
    t23 = $[30];
  }
  let t24;
  if ($[31] !== id || $[32] !== rejected) {
    t24 = rejected && /* @__PURE__ */ React.createElement("span", { id: id + "-rejected", className: "srp-input-rejected" }, rejected);
    $[31] = id;
    $[32] = rejected;
    $[33] = t24;
  } else {
    t24 = $[33];
  }
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { ref: box, className: t8, "data-invalid": invalid ? "" : void 0, "data-disabled": disabled ? "" : void 0, "data-readonly": readOnly && !disabled ? "" : void 0, style, "data-component": "date-picker", "data-state": open ? "open" : "closed", "data-size": size, onMouseDown: t9, onPointerEnter: calendarPart.warm, onFocus: calendarPart.warm }, /* @__PURE__ */ React.createElement("input", { ...rest, ref: mergedRef, lang: rest.lang ?? lang, type: "text", inputMode: "numeric", autoComplete: rest.autoComplete || "off", className: "srp-input__field", value: text, disabled, readOnly, placeholder: placeholder != null ? placeholder : datePattern(locale), "aria-invalid": invalid || void 0, "aria-describedby": cn(rest["aria-describedby"], id + "-format", rejected && id + "-rejected"), onChange: t10, onBlur: (e_1) => {
    if (!windowBlur(e_1)) {
      read();
    }
    if (onBlur) {
      onBlur(e_1);
    }
  }, onKeyDown: (e_2) => {
    if (onKeyDown) {
      onKeyDown(e_2);
    }
    if (e_2.defaultPrevented || isComposing(e_2)) {
      return;
    }
    if (e_2.key === "Enter") {
      read();
    } else {
      if (e_2.key === "ArrowDown" && e_2.altKey && !off) {
        e_2.preventDefault();
        read();
        openByHand();
      }
    }
  } }), /* @__PURE__ */ React.createElement("span", { className: "srp-input__actions" }, /* @__PURE__ */ React.createElement(InputAction, { ref: button, className: "srp-date-picker__button", icon: icons.CalendarToday, label: buttonLabel || sds.labels.chooseDate, "aria-haspopup": "dialog", "aria-expanded": open, "aria-controls": open ? id : void 0, disabled: off, onClick: () => {
    if (open) {
      close(false, "trigger");
    } else {
      read();
      openByHand();
    }
  } })), t13, name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name, form: rest.form, value: value ? isoDate(value) : "", disabled }) : null, t23), t24);
}
function _temp(n) {
  return n + 1;
}
var DatePicker = /* @__PURE__ */ named("DatePicker", DatePickerRender);
export {
  DatePicker
};
//# sourceMappingURL=DatePicker.js.map
