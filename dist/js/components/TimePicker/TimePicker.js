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
  const $ = _c(108);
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
  const [rejected, setRejected] = React.useState("");
  if (value !== shown.value || shown.as !== locale + "|" + h12) {
    if (value !== shown.value && rejected) {
      setRejected("");
    }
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
    setRejected("");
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
    reject(text, n_4 != null ? "unavailable" : "unreadable", onInvalidInput, sds.labels.inputNotAccepted, setRejected);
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
    bb234: switch (e.key) {
      case "ArrowDown": {
        move(Math.min(last, active + 1));
        break bb234;
      }
      case "ArrowUp": {
        move(Math.max(0, active - 1));
        break bb234;
      }
      case "PageDown": {
        move(Math.min(last, active + 4));
        break bb234;
      }
      case "PageUp": {
        move(Math.max(0, active - 4));
        break bb234;
      }
      case "Home": {
        if (e.altKey || e.ctrlKey) {
          move(0);
        }
        break bb234;
      }
      case "End": {
        if (e.altKey || e.ctrlKey) {
          move(last);
        }
        break bb234;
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
        break bb234;
      }
      case "Escape": {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false, "escape");
        break bb234;
      }
      case "Tab": {
        setOpen(false, "blur");
      }
    }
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
  const t29 = cn(rest["aria-describedby"], id + "-format", rejected && id + "-rejected");
  const t30 = open ? `${id}-${active}` : void 0;
  let t31;
  if ($[15] !== locale || $[16] !== nearest || $[17] !== open || $[18] !== setActive || $[19] !== setRejected || $[20] !== setText) {
    t31 = (e_1) => {
      setText(e_1.target.value);
      setRejected("");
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
    $[19] = setRejected;
    $[20] = setText;
    $[21] = t31;
  } else {
    t31 = $[21];
  }
  let t32;
  if ($[22] !== onBlur || $[23] !== read) {
    t32 = (e_2) => {
      if (!windowBlur(e_2)) {
        read();
      }
      if (onBlur) {
        onBlur(e_2);
      }
    };
    $[22] = onBlur;
    $[23] = read;
    $[24] = t32;
  } else {
    t32 = $[24];
  }
  let t33;
  if ($[25] !== disabled || $[26] !== id || $[27] !== keys || $[28] !== mergedRef || $[29] !== open || $[30] !== readOnly || $[31] !== rest || $[32] !== t18 || $[33] !== t19 || $[34] !== t22 || $[35] !== t23 || $[36] !== t24 || $[37] !== t25 || $[38] !== t27 || $[39] !== t28 || $[40] !== t29 || $[41] !== t30 || $[42] !== t31 || $[43] !== t32 || $[44] !== text) {
    t33 = /* @__PURE__ */ React.createElement("input", { ...rest, ref: mergedRef, lang: t18, dir: t19, type: t20, role: t21, autoComplete: t22, spellCheck: t23, autoCorrect: t24, autoCapitalize: t25, className: t26, value: text, disabled, readOnly, placeholder: t27, "aria-invalid": t28, "aria-describedby": t29, "aria-expanded": open, "aria-controls": id, "aria-autocomplete": "none", "aria-haspopup": "listbox", "aria-activedescendant": t30, onChange: t31, onBlur: t32, onKeyDown: keys });
    $[25] = disabled;
    $[26] = id;
    $[27] = keys;
    $[28] = mergedRef;
    $[29] = open;
    $[30] = readOnly;
    $[31] = rest;
    $[32] = t18;
    $[33] = t19;
    $[34] = t22;
    $[35] = t23;
    $[36] = t24;
    $[37] = t25;
    $[38] = t27;
    $[39] = t28;
    $[40] = t29;
    $[41] = t30;
    $[42] = t31;
    $[43] = t32;
    $[44] = text;
    $[45] = t33;
  } else {
    t33 = $[45];
  }
  const t34 = !!disabled || !!readOnly;
  let t35;
  if ($[46] !== open || $[47] !== setOpen || $[48] !== show) {
    t35 = () => {
      if (open) {
        setOpen(false, "trigger");
      } else {
        show();
      }
      if (field.current) {
        field.current.focus();
      }
    };
    $[46] = open;
    $[47] = setOpen;
    $[48] = show;
    $[49] = t35;
  } else {
    t35 = $[49];
  }
  let t36;
  if ($[50] !== id || $[51] !== label || $[52] !== open || $[53] !== t34 || $[54] !== t35) {
    t36 = /* @__PURE__ */ React.createElement("span", { className: "srp-input__actions" }, /* @__PURE__ */ React.createElement(InputAction, { tabIndex: -1, className: "srp-time-picker__button", icon: CLOCK, label, "aria-controls": id, "aria-expanded": open, disabled: t34, onMouseDown: _temp, onClick: t35 }));
    $[50] = id;
    $[51] = label;
    $[52] = open;
    $[53] = t34;
    $[54] = t35;
    $[55] = t36;
  } else {
    t36 = $[55];
  }
  const t37 = id + "-format";
  let t38;
  if ($[56] !== h12 || $[57] !== locale || $[58] !== sds.labels) {
    t38 = sds.labels.formatHint(timePattern(locale, h12));
    $[56] = h12;
    $[57] = locale;
    $[58] = sds.labels;
    $[59] = t38;
  } else {
    t38 = $[59];
  }
  let t39;
  if ($[60] !== t37 || $[61] !== t38) {
    t39 = /* @__PURE__ */ React.createElement("span", { id: t37, hidden: true }, t38);
    $[60] = t37;
    $[61] = t38;
    $[62] = t39;
  } else {
    t39 = $[62];
  }
  let t40;
  if ($[63] !== disabled || $[64] !== name || $[65] !== rest || $[66] !== value) {
    t40 = name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name, form: rest.form, value: value == null ? "" : toHHmm(value), disabled }) : null;
    $[63] = disabled;
    $[64] = name;
    $[65] = rest;
    $[66] = value;
    $[67] = t40;
  } else {
    t40 = $[67];
  }
  let t41;
  if ($[68] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t41 = {
      popover: "manual"
    };
    $[68] = t41;
  } else {
    t41 = $[68];
  }
  const t42 = !open || void 0;
  const t43 = !open || void 0;
  const t44 = exit.instant ? "" : void 0;
  let t45;
  if ($[69] !== active || $[70] !== dir || $[71] !== exit.leaving || $[72] !== fmt || $[73] !== id || $[74] !== lang || $[75] !== open || $[76] !== pick || $[77] !== setActive || $[78] !== times || $[79] !== value) {
    t45 = open || exit.leaving ? times.map((n_10, i_1) => /* @__PURE__ */ React.createElement("li", { key: n_10, id: `${id}-${i_1}`, lang, role: "option", "aria-selected": n_10 === value, "data-value": toHHmm(n_10), className: cn("srp-time-picker__option", i_1 === active && "srp-time-picker__option--active", n_10 === value && "srp-time-picker__option--selected"), "data-active": i_1 === active ? "" : void 0, onMouseDown: _temp2, onMouseMove: () => {
      if (i_1 !== active) {
        typed.current = false;
        setActive(i_1);
      }
    }, onClick: () => pick(n_10) }, /* @__PURE__ */ React.createElement("span", { className: "srp-time-picker__time" }, dir ? /* @__PURE__ */ React.createElement("span", { dir }, fmt(n_10)) : fmt(n_10)), n_10 === value ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.Check, className: "srp-time-picker__check" }) : null)) : null;
    $[69] = active;
    $[70] = dir;
    $[71] = exit.leaving;
    $[72] = fmt;
    $[73] = id;
    $[74] = lang;
    $[75] = open;
    $[76] = pick;
    $[77] = setActive;
    $[78] = times;
    $[79] = value;
    $[80] = t45;
  } else {
    t45 = $[80];
  }
  let t46;
  if ($[81] !== id || $[82] !== label || $[83] !== t42 || $[84] !== t43 || $[85] !== t44 || $[86] !== t45) {
    t46 = /* @__PURE__ */ React.createElement("ul", { ref: list, id, role: "listbox", "aria-label": label, ...t41, hidden: t42, inert: t43, "data-instant": t44, className: "srp-time-picker__list" }, t45);
    $[81] = id;
    $[82] = label;
    $[83] = t42;
    $[84] = t43;
    $[85] = t44;
    $[86] = t45;
    $[87] = t46;
  } else {
    t46 = $[87];
  }
  let t47;
  if ($[88] !== size || $[89] !== style || $[90] !== t11 || $[91] !== t12 || $[92] !== t13 || $[93] !== t14 || $[94] !== t16 || $[95] !== t17 || $[96] !== t33 || $[97] !== t36 || $[98] !== t39 || $[99] !== t40 || $[100] !== t46) {
    t47 = /* @__PURE__ */ React.createElement("span", { ref: box, className: t11, "data-invalid": t12, "data-disabled": t13, "data-readonly": t14, style, "data-component": t15, "data-state": t16, "data-size": size, onMouseDown: t17 }, t33, t36, t39, t40, t46);
    $[88] = size;
    $[89] = style;
    $[90] = t11;
    $[91] = t12;
    $[92] = t13;
    $[93] = t14;
    $[94] = t16;
    $[95] = t17;
    $[96] = t33;
    $[97] = t36;
    $[98] = t39;
    $[99] = t40;
    $[100] = t46;
    $[101] = t47;
  } else {
    t47 = $[101];
  }
  let t48;
  if ($[102] !== id || $[103] !== rejected) {
    t48 = rejected && /* @__PURE__ */ React.createElement("span", { id: id + "-rejected", className: "srp-input-rejected" }, rejected);
    $[102] = id;
    $[103] = rejected;
    $[104] = t48;
  } else {
    t48 = $[104];
  }
  let t49;
  if ($[105] !== t47 || $[106] !== t48) {
    t49 = /* @__PURE__ */ React.createElement(React.Fragment, null, t47, t48);
    $[105] = t47;
    $[106] = t48;
    $[107] = t49;
  } else {
    t49 = $[107];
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
