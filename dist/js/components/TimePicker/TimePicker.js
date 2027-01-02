"use client";

// src/components/TimePicker/TimePicker.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControlSize } from "../../internal/controlSize.js";
import { pressFocuses } from "../../internal/affix.js";
import { cn, domId, isInvalid, oneOf, useMergedRef, SIZES, useIsoLayoutEffect } from "../../internal/cn.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { formatTime, parseTime, timePattern, toHHmm, toMinutes, uses12h } from "../../internal/times.js";
import { reject } from "../../internal/rejectInput.js";
import { useAnchoredLayer } from "../../internal/useAnchoredLayer.js";
import { useExit } from "../../internal/useExit.js";
import { Icon } from "../Icon/Icon.js";
import { InputAction } from "../Input/Input.js";
import { named } from "../../internal/component.js";
import { useFieldControl } from "../../internal/field.js";
import { useLocale, useOwnLang, useSettings } from "../../internal/provider.js";
import { localeDir } from "../../internal/locale.js";
import { useFormReset } from "../../internal/useFormReset.js";
import * as icons from "../../material/builtin.js";
import { isComposing } from "../../internal/ime.js";
import { en as TimePickerWords } from "./labels.js";
import { en as DatePickerWords } from "../DatePicker/labels.js";
import { windowBlur } from "../../internal/focus.js";
import { useControllable } from "../../internal/controllable.js";
import { useOpenState } from "../../internal/openChange.js";
import { ClearButton } from "../../internal/clearButton.js";
var words = /* @__PURE__ */ Object.assign({}, TimePickerWords, DatePickerWords);
var CLOCK = {
  name: "schedule:outlined",
  d: "m520-496v-144q0-17-11.5-28.5t-28.5-11.5-28.5 11.5-11.5 28.5v159q0 8 3 15.5t9 13.5l132 132q11 11 28 11t28-11 11-28-11-28zm-40 416q-83 0-156-31.5t-127-85.5-85.5-127-31.5-156 31.5-156 85.5-127 127-85.5 156-31.5 156 31.5 127 85.5 85.5 127 31.5 156-31.5 156-85.5 127-127 85.5-156 31.5zm0-80q133 0 226.5-93.5t93.5-226.5-93.5-226.5-226.5-93.5-226.5 93.5-93.5 226.5 93.5 226.5 226.5 93.5z"
};
function timesFrom(lo, hi, step) {
  const out = [];
  for (let n = lo; n <= hi; n += step) out.push(n);
  return out;
}
function TimePickerRender(t0) {
  const $ = _c(110);
  const {
    ref,
    ...t1
  } = t0;
  let props = t1;
  const nameRef = useNameCheck("TimePicker", NAME_HOW.field);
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
    min,
    max,
    step: _st,
    locale: localeProp,
    hour12: _h,
    size: _s,
    invalid: _i,
    clearable,
    listLabel,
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
  const dir = localeProp ? localeDir(localeProp) : void 0;
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  const h12 = props.hour12 ?? uses12h(locale);
  const step = props.step && Math.round(props.step) >= 1 ? Math.round(props.step) : 30;
  const lo = toMinutes(min) ?? 0;
  const hi = toMinutes(max) ?? 1439;
  const [chosen, setOwn, controlled] = useControllable(props.value, toMinutes(props.defaultValue), "TimePicker", "value");
  const value = controlled ? toMinutes(chosen) : chosen;
  const fmt = (n) => n == null ? "" : formatTime(n, locale, h12);
  const [text, setText] = React.useState(fmt(value));
  const [shown, setShown] = React.useState({
    value,
    as: locale + "|" + h12
  });
  if (value !== shown.value || shown.as !== locale + "|" + h12) {
    setShown({
      value,
      as: locale + "|" + h12
    });
    if (fmt(value) !== text) {
      setText(fmt(value));
    }
  }
  const showAs = (n_0) => setShown((s) => s.value === n_0 && s.as === locale + "|" + h12 ? s : {
    value: n_0,
    as: locale + "|" + h12
  });
  const [open, setOpen] = useOpenState(props.open, props.defaultOpen, onOpenChange, "TimePicker", !!disabled || !!readOnly);
  const [held, setActive] = React.useState(0);
  const id = domId("srp-tp", React.useId());
  const box = React.useRef(null);
  const field = React.useRef(null);
  useFormReset(field, () => {
    if (controlled) {
      return;
    }
    const n_1 = toMinutes(props.defaultValue);
    showAs(n_1);
    setOwn(n_1);
    setText(fmt(n_1));
    setOpen(false, "api");
  });
  const list = React.useRef(null);
  const typed = React.useRef(false);
  const times = timesFrom(lo, hi, step);
  const active = Math.max(0, Math.min(held, times.length - 1));
  const nearest = (n_2) => {
    if (n_2 == null || !times.length) {
      return 0;
    }
    let best = 0;
    times.forEach((x, i) => {
      if (Math.abs(x - n_2) < Math.abs((times[best] ?? x) - n_2)) {
        best = i;
      }
    });
    return best;
  };
  const commit = (n_3) => {
    showAs(n_3);
    setText(fmt(n_3));
    if (n_3 === value) {
      return;
    }
    if (!controlled) {
      setOwn(n_3);
    }
    if (onValueChange) {
      onValueChange(n_3 == null ? null : toHHmm(n_3));
    }
  };
  const read = () => {
    if (text.trim() === "") {
      commit(null);
      return true;
    }
    const n_4 = parseTime(text, locale);
    if (n_4 != null && n_4 >= lo && n_4 <= hi) {
      commit(n_4);
      return true;
    }
    reject(text, n_4 != null ? "unavailable" : "unreadable", onInvalidInput, sds.labels.inputNotAccepted);
    commit(value);
    return false;
  };
  let t2;
  bb0: {
    if (text.trim() === "" || text === fmt(value)) {
      t2 = "";
      break bb0;
    }
    const n_5 = parseTime(text, locale);
    t2 = n_5 != null && n_5 >= lo && n_5 <= hi ? "" : sds.labels.inputNotAccepted(text.trim());
  }
  const unread = t2;
  let t3;
  let t4;
  if ($[0] !== unread) {
    t3 = () => {
      if (field.current) {
        field.current.setCustomValidity(unread);
      }
    };
    t4 = [unread];
    $[0] = unread;
    $[1] = t3;
    $[2] = t4;
  } else {
    t3 = $[1];
    t4 = $[2];
  }
  useIsoLayoutEffect(t3, t4);
  const [seenOpen, setSeenOpen] = React.useState(false);
  if (open !== seenOpen) {
    setSeenOpen(open);
    if (open) {
      setActive(nearest(value));
    }
  }
  const show = () => {
    if (disabled || readOnly || !times.length) {
      return;
    }
    const n_6 = parseTime(text, locale);
    setActive(nearest(n_6 != null ? n_6 : value));
    typed.current = false;
    setSeenOpen(true);
    setOpen(true, "trigger");
  };
  let t5;
  let t6;
  if ($[3] !== open) {
    t5 = () => {
      if (open && list.current && box.current) {
        list.current.style.minWidth = box.current.offsetWidth + "px";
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
  const exit = useExit(open, list);
  let t7;
  if ($[6] !== setOpen) {
    t7 = {
      placement: "bottom-start",
      offsetVar: "--srp-tp-offset",
      onOutside: () => setOpen(false, "outside"),
      inside: box
    };
    $[6] = setOpen;
    $[7] = t7;
  } else {
    t7 = $[7];
  }
  useAnchoredLayer(open, list, box, t7);
  const wasOpen = React.useRef(false);
  let t8;
  let t9;
  if ($[8] !== active || $[9] !== open) {
    t8 = () => {
      if (!open) {
        wasOpen.current = false;
        return;
      }
      const opening = !wasOpen.current;
      wasOpen.current = true;
      const l = list.current;
      const o = l ? l.children[active] : void 0;
      if (!l || !o) {
        return;
      }
      if (opening) {
        l.scrollTop = Math.max(0, o.offsetTop - o.offsetHeight);
      } else {
        if (o.offsetTop < l.scrollTop) {
          l.scrollTop = o.offsetTop;
        } else {
          if (o.offsetTop + o.offsetHeight > l.scrollTop + l.clientHeight) {
            l.scrollTop = o.offsetTop + o.offsetHeight - l.clientHeight;
          }
        }
      }
    };
    t9 = [open, active];
    $[8] = active;
    $[9] = open;
    $[10] = t8;
    $[11] = t9;
  } else {
    t8 = $[10];
    t9 = $[11];
  }
  React.useEffect(t8, t9);
  const pick = (n_7) => {
    commit(n_7);
    setOpen(false, "select");
    if (field.current) {
      field.current.focus();
    }
  };
  const keys = (e) => {
    if (onKeyDown) {
      onKeyDown(e);
    }
    if (e.defaultPrevented || isComposing(e)) {
      return;
    }
    if ((e.ctrlKey || e.metaKey) && /^(Arrow|Page)/.test(e.key)) {
      return;
    }
    const last = times.length - 1;
    const move = (i_0) => {
      e.preventDefault();
      typed.current = false;
      setActive(i_0);
    };
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        show();
      } else {
        if (e.key === "Enter") {
          read();
        }
      }
      return;
    }
    bb228: switch (e.key) {
      case "ArrowDown": {
        move(Math.min(last, active + 1));
        break bb228;
      }
      case "ArrowUp": {
        move(Math.max(0, active - 1));
        break bb228;
      }
      case "PageDown": {
        move(Math.min(last, active + 4));
        break bb228;
      }
      case "PageUp": {
        move(Math.max(0, active - 4));
        break bb228;
      }
      case "Home": {
        if (e.altKey || e.ctrlKey) {
          move(0);
        }
        break bb228;
      }
      case "End": {
        if (e.altKey || e.ctrlKey) {
          move(last);
        }
        break bb228;
      }
      case "Enter": {
        e.preventDefault();
        if (typed.current) {
          if (read()) {
            setOpen(false, "select");
          }
        } else {
          const t = times[active];
          if (t !== void 0) {
            pick(t);
          }
        }
        break bb228;
      }
      case "Escape": {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false, "escape");
        break bb228;
      }
      case "Tab": {
        setOpen(false, "blur");
      }
    }
  };
  const clear = () => {
    commit(null);
    field.current?.focus();
  };
  const label = listLabel || sds.labels.chooseTime;
  let t10;
  if ($[12] !== nameRef) {
    t10 = (n_8) => {
      field.current = n_8;
      nameRef(n_8);
    };
    $[12] = nameRef;
    $[13] = t10;
  } else {
    t10 = $[13];
  }
  const mergedRef = useMergedRef(ref, t10);
  const t11 = cn("srp-input", "srp-input--size-" + size, "srp-time-picker", invalid && "srp-input--invalid", disabled && "srp-input--disabled", readOnly && !disabled && "srp-input--readonly", className);
  const t12 = invalid ? "" : void 0;
  const t13 = disabled ? "" : void 0;
  const t14 = readOnly && !disabled ? "" : void 0;
  const t15 = "time-picker";
  const t16 = open ? "open" : "closed";
  let t17;
  if ($[14] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t17 = (e_0) => pressFocuses(field)(e_0);
    $[14] = t17;
  } else {
    t17 = $[14];
  }
  const t18 = rest.lang ?? lang;
  const t19 = rest.dir ?? dir;
  const t20 = "text";
  const t21 = "combobox";
  const t22 = rest.autoComplete || "off";
  const t23 = rest.spellCheck ?? false;
  const t24 = rest.autoCorrect ?? "off";
  const t25 = rest.autoCapitalize ?? "off";
  const t26 = "srp-input__field";
  const t27 = placeholder != null ? placeholder : timePattern(locale, h12);
  const t28 = invalid || void 0;
  const t29 = cn(rest["aria-describedby"], id + "-format");
  const t30 = open ? `${id}-${active}` : void 0;
  let t31;
  if ($[15] !== locale || $[16] !== nearest || $[17] !== open || $[18] !== setActive || $[19] !== setText) {
    t31 = (e_1) => {
      setText(e_1.target.value);
      if (open) {
        typed.current = true;
        const n_9 = parseTime(e_1.target.value, locale);
        if (n_9 != null) {
          setActive(nearest(n_9));
        }
      }
    };
    $[15] = locale;
    $[16] = nearest;
    $[17] = open;
    $[18] = setActive;
    $[19] = setText;
    $[20] = t31;
  } else {
    t31 = $[20];
  }
  let t32;
  if ($[21] !== onBlur || $[22] !== read) {
    t32 = (e_2) => {
      if (!windowBlur(e_2)) {
        read();
      }
      if (onBlur) {
        onBlur(e_2);
      }
    };
    $[21] = onBlur;
    $[22] = read;
    $[23] = t32;
  } else {
    t32 = $[23];
  }
  let t33;
  if ($[24] !== disabled || $[25] !== id || $[26] !== keys || $[27] !== mergedRef || $[28] !== open || $[29] !== readOnly || $[30] !== rest || $[31] !== t18 || $[32] !== t19 || $[33] !== t22 || $[34] !== t23 || $[35] !== t24 || $[36] !== t25 || $[37] !== t27 || $[38] !== t28 || $[39] !== t29 || $[40] !== t30 || $[41] !== t31 || $[42] !== t32 || $[43] !== text) {
    t33 = /* @__PURE__ */ React.createElement("input", { ...rest, ref: mergedRef, lang: t18, dir: t19, type: t20, role: t21, autoComplete: t22, spellCheck: t23, autoCorrect: t24, autoCapitalize: t25, className: t26, value: text, disabled, readOnly, placeholder: t27, "aria-invalid": t28, "aria-describedby": t29, "aria-expanded": open, "aria-controls": id, "aria-autocomplete": "none", "aria-haspopup": "listbox", "aria-activedescendant": t30, onChange: t31, onBlur: t32, onKeyDown: keys });
    $[24] = disabled;
    $[25] = id;
    $[26] = keys;
    $[27] = mergedRef;
    $[28] = open;
    $[29] = readOnly;
    $[30] = rest;
    $[31] = t18;
    $[32] = t19;
    $[33] = t22;
    $[34] = t23;
    $[35] = t24;
    $[36] = t25;
    $[37] = t27;
    $[38] = t28;
    $[39] = t29;
    $[40] = t30;
    $[41] = t31;
    $[42] = t32;
    $[43] = text;
    $[44] = t33;
  } else {
    t33 = $[44];
  }
  let t34;
  if ($[45] !== clear || $[46] !== clearable || $[47] !== disabled || $[48] !== readOnly || $[49] !== text) {
    t34 = clearable && !disabled && !readOnly && text !== "" ? /* @__PURE__ */ React.createElement(ClearButton, { field, onClear: clear }) : null;
    $[45] = clear;
    $[46] = clearable;
    $[47] = disabled;
    $[48] = readOnly;
    $[49] = text;
    $[50] = t34;
  } else {
    t34 = $[50];
  }
  const t35 = !!disabled || !!readOnly;
  let t36;
  if ($[51] !== open || $[52] !== setOpen || $[53] !== show) {
    t36 = () => {
      if (open) {
        setOpen(false, "trigger");
      } else {
        show();
      }
      if (field.current) {
        field.current.focus();
      }
    };
    $[51] = open;
    $[52] = setOpen;
    $[53] = show;
    $[54] = t36;
  } else {
    t36 = $[54];
  }
  let t37;
  if ($[55] !== id || $[56] !== label || $[57] !== open || $[58] !== t35 || $[59] !== t36) {
    t37 = /* @__PURE__ */ React.createElement(InputAction, { tabIndex: -1, className: "srp-time-picker__button", icon: CLOCK, label, "aria-controls": id, "aria-expanded": open, disabled: t35, onMouseDown: _temp, onClick: t36 });
    $[55] = id;
    $[56] = label;
    $[57] = open;
    $[58] = t35;
    $[59] = t36;
    $[60] = t37;
  } else {
    t37 = $[60];
  }
  let t38;
  if ($[61] !== t34 || $[62] !== t37) {
    t38 = /* @__PURE__ */ React.createElement("span", { className: "srp-input__actions" }, t34, t37);
    $[61] = t34;
    $[62] = t37;
    $[63] = t38;
  } else {
    t38 = $[63];
  }
  const t39 = id + "-format";
  let t40;
  if ($[64] !== h12 || $[65] !== locale || $[66] !== sds.labels) {
    t40 = sds.labels.formatHint(timePattern(locale, h12));
    $[64] = h12;
    $[65] = locale;
    $[66] = sds.labels;
    $[67] = t40;
  } else {
    t40 = $[67];
  }
  let t41;
  if ($[68] !== t39 || $[69] !== t40) {
    t41 = /* @__PURE__ */ React.createElement("span", { id: t39, hidden: true }, t40);
    $[68] = t39;
    $[69] = t40;
    $[70] = t41;
  } else {
    t41 = $[70];
  }
  let t42;
  if ($[71] !== disabled || $[72] !== name || $[73] !== rest || $[74] !== value) {
    t42 = name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name, form: rest.form, value: value == null ? "" : toHHmm(value), disabled }) : null;
    $[71] = disabled;
    $[72] = name;
    $[73] = rest;
    $[74] = value;
    $[75] = t42;
  } else {
    t42 = $[75];
  }
  let t43;
  if ($[76] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t43 = {
      popover: "manual"
    };
    $[76] = t43;
  } else {
    t43 = $[76];
  }
  const t44 = !open || void 0;
  const t45 = !open || void 0;
  const t46 = exit.instant ? "" : void 0;
  let t47;
  if ($[77] !== active || $[78] !== dir || $[79] !== exit.leaving || $[80] !== fmt || $[81] !== id || $[82] !== lang || $[83] !== open || $[84] !== pick || $[85] !== setActive || $[86] !== times || $[87] !== value) {
    t47 = open || exit.leaving ? times.map((n_10, i_1) => /* @__PURE__ */ React.createElement("li", { key: n_10, id: `${id}-${i_1}`, lang, role: "option", "aria-selected": n_10 === value, "data-value": toHHmm(n_10), className: cn("srp-time-picker__option", i_1 === active && "srp-time-picker__option--active", n_10 === value && "srp-time-picker__option--selected"), "data-active": i_1 === active ? "" : void 0, onMouseDown: _temp2, onMouseMove: () => {
      if (i_1 !== active) {
        typed.current = false;
        setActive(i_1);
      }
    }, onClick: () => pick(n_10) }, /* @__PURE__ */ React.createElement("span", { className: "srp-time-picker__time" }, dir ? /* @__PURE__ */ React.createElement("span", { dir }, fmt(n_10)) : fmt(n_10)), n_10 === value ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.Check, className: "srp-time-picker__check" }) : null)) : null;
    $[77] = active;
    $[78] = dir;
    $[79] = exit.leaving;
    $[80] = fmt;
    $[81] = id;
    $[82] = lang;
    $[83] = open;
    $[84] = pick;
    $[85] = setActive;
    $[86] = times;
    $[87] = value;
    $[88] = t47;
  } else {
    t47 = $[88];
  }
  let t48;
  if ($[89] !== id || $[90] !== label || $[91] !== t44 || $[92] !== t45 || $[93] !== t46 || $[94] !== t47) {
    t48 = /* @__PURE__ */ React.createElement("ul", { ref: list, id, role: "listbox", "aria-label": label, ...t43, hidden: t44, inert: t45, "data-instant": t46, className: "srp-time-picker__list" }, t47);
    $[89] = id;
    $[90] = label;
    $[91] = t44;
    $[92] = t45;
    $[93] = t46;
    $[94] = t47;
    $[95] = t48;
  } else {
    t48 = $[95];
  }
  let t49;
  if ($[96] !== size || $[97] !== style || $[98] !== t11 || $[99] !== t12 || $[100] !== t13 || $[101] !== t14 || $[102] !== t16 || $[103] !== t17 || $[104] !== t33 || $[105] !== t38 || $[106] !== t41 || $[107] !== t42 || $[108] !== t48) {
    t49 = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { ref: box, className: t11, "data-invalid": t12, "data-disabled": t13, "data-readonly": t14, style, "data-component": t15, "data-state": t16, "data-size": size, onMouseDown: t17 }, t33, t38, t41, t42, t48));
    $[96] = size;
    $[97] = style;
    $[98] = t11;
    $[99] = t12;
    $[100] = t13;
    $[101] = t14;
    $[102] = t16;
    $[103] = t17;
    $[104] = t33;
    $[105] = t38;
    $[106] = t41;
    $[107] = t42;
    $[108] = t48;
    $[109] = t49;
  } else {
    t49 = $[109];
  }
  return t49;
}
function _temp2(e_4) {
  return e_4.preventDefault();
}
function _temp(e_3) {
  return e_3.preventDefault();
}
var TimePicker = /* @__PURE__ */ named("TimePicker", TimePickerRender);
export {
  TimePicker
};
//# sourceMappingURL=TimePicker.js.map
