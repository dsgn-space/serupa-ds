"use client";

// src/components/NumberInput/NumberInput.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useControlSize } from "../../internal/controlSize.js";
import { useIsoLayoutEffect, useLatest, useMergedRef, cn, domId, isInvalid, omit, oneOf, SIZES } from "../../internal/cn.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { pressFocuses, useAffixes } from "../../internal/affix.js";
import { Icon } from "../Icon/Icon.js";
import { asIcon } from "../Icon/asIcon.js";
import { named } from "../../internal/component.js";
import { useFieldControl } from "../../internal/field.js";
import { isComposing } from "../../internal/ime.js";
import { formatNumber, parseNumber } from "../../internal/numbers.js";
import { gridPlaces, roundTo } from "../../internal/step.js";
import { useLocale, useOwnLang, useSettings } from "../../internal/provider.js";
import { minorDigits, pinCurrencyDigits } from "../../internal/currency.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { reject } from "../../internal/rejectInput.js";
import * as icons from "../../material/builtin.js";
import { en as NumberInputWords } from "./labels.js";
import { en as DatePickerWords } from "../DatePicker/labels.js";
import { windowBlur } from "../../internal/focus.js";
import { warnOnce } from "../../internal/warn.js";
import { holdDelay, holdRepeat } from "../../internal/timing.js";
import { ownDigits } from "../../internal/digits.js";
import { ClearButton } from "../../internal/clearButton.js";
var words = /* @__PURE__ */ Object.assign({}, NumberInputWords, DatePickerWords);
var keyed = (key) => key ? JSON.parse(key) : void 0;
function NumberInputRender(t0) {
  const $ = _c(105);
  const {
    ref,
    ...t1
  } = t0;
  let props = t1;
  const nameRef = useNameCheck("NumberInput", NAME_HOW.field);
  props = useFieldControl(props);
  const sds = useSettings(words);
  const {
    onValueChange,
    onInvalidInput
  } = props;
  const rest = omit(props, {
    size: 1,
    invalid: 1,
    startIcon: 1,
    prefix: 1,
    suffix: 1,
    className: 1,
    style: 1,
    value: 1,
    defaultValue: 1,
    onValueChange: 1,
    onInvalidInput: 1,
    min: 1,
    max: 1,
    step: 1,
    largeStep: 1,
    steppers: 1,
    clearable: 1,
    decrementLabel: 1,
    incrementLabel: 1,
    locale: 1,
    formatOptions: 1,
    numberingSystem: 1,
    currency: 1,
    minorUnits: 1
  });
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  const locale = useLocale(props.locale);
  const lang = useOwnLang(props.locale);
  const given = props.currency ? {
    style: "currency",
    currency: props.currency,
    ...props.formatOptions
  } : props.formatOptions;
  const formatOptions = given && pinCurrencyDigits(given);
  const minor = !!(props.minorUnits && formatOptions?.style === "currency" && formatOptions.currency);
  const factor = minor ? 10 ** minorDigits(formatOptions.currency) : 1;
  let t2;
  if ($[0] !== factor || $[1] !== minor) {
    t2 = (n) => minor ? Math.round(n * factor) : n;
    $[0] = factor;
    $[1] = minor;
    $[2] = t2;
  } else {
    t2 = $[2];
  }
  const out = t2;
  let t3;
  if ($[3] !== factor) {
    t3 = (v) => {
      const n_0 = typeof v === "string" && v.trim() ? Number(v) : v;
      return typeof n_0 !== "number" || !Number.isFinite(n_0) ? null : factor === 1 ? n_0 : n_0 / factor;
    };
    $[3] = factor;
    $[4] = t3;
  } else {
    t3 = $[4];
  }
  const major = t3;
  const rawStep = Number(props.step);
  const rawLarge = Number(props.largeStep);
  const step = Number.isFinite(rawStep) && rawStep > 0 ? rawStep / factor : formatOptions?.style === "percent" ? 0.01 : 1;
  let t4;
  if ($[5] !== rawLarge) {
    t4 = Number.isFinite(rawLarge) && rawLarge > 0 ? rawLarge : 10;
    $[5] = rawLarge;
    $[6] = t4;
  } else {
    t4 = $[6];
  }
  const large = t4;
  const min = props.min != null && isFinite(props.min) ? major(props.min) : void 0;
  const max = props.max != null && isFinite(props.max) ? major(props.max) : void 0;
  if (process.env.NODE_ENV !== "production" && min != null && max != null && min > max) {
    warnOnce("number-range", `NumberInput: min (${props.min}) is above max (${props.max}), so no value fits. Swap them, or check where they come from.`);
  }
  const optionsKey = String(formatOptions ? JSON.stringify(formatOptions) : "");
  let o;
  let t5;
  if ($[7] !== locale || $[8] !== optionsKey) {
    o = keyed(optionsKey);
    t5 = o?.style === "currency" || o?.style === "percent" ? new Intl.NumberFormat(locale, o).resolvedOptions().maximumFractionDigits ?? 0 : 0;
    $[7] = locale;
    $[8] = optionsKey;
    $[9] = o;
    $[10] = t5;
  } else {
    o = $[9];
    t5 = $[10];
  }
  const shown = t5;
  const shownPlaces = o?.style === "percent" ? shown + 2 : shown;
  const places = Math.max(gridPlaces(min, step), shownPlaces);
  let t6;
  if ($[11] !== locale || $[12] !== optionsKey) {
    const o_0 = keyed(optionsKey);
    t6 = o_0 ? parseNumber(formatNumber(1, locale, o_0), locale) || 1 : 1;
    $[11] = locale;
    $[12] = optionsKey;
    $[13] = t6;
  } else {
    t6 = $[13];
  }
  const scale = t6;
  const digits = String(props.numberingSystem || formatOptions?.numberingSystem || "");
  let t7;
  if ($[14] !== optionsKey) {
    t7 = keyed(optionsKey) || {
      useGrouping: false,
      maximumFractionDigits: 20
    };
    $[14] = optionsKey;
    $[15] = t7;
  } else {
    t7 = $[15];
  }
  let t8;
  if ($[16] !== digits || $[17] !== locale) {
    t8 = digits || ownDigits(locale) || new Intl.NumberFormat(locale).resolvedOptions().numberingSystem;
    $[16] = digits;
    $[17] = locale;
    $[18] = t8;
  } else {
    t8 = $[18];
  }
  let t9;
  if ($[19] !== t7 || $[20] !== t8) {
    t9 = {
      ...t7,
      numberingSystem: t8
    };
    $[19] = t7;
    $[20] = t8;
    $[21] = t9;
  } else {
    t9 = $[21];
  }
  const shownOptions = t9;
  let t10;
  if ($[22] !== locale || $[23] !== shownOptions) {
    t10 = (v_0) => v_0 == null ? "" : formatNumber(v_0, locale, shownOptions);
    $[22] = locale;
    $[23] = shownOptions;
    $[24] = t10;
  } else {
    t10 = $[24];
  }
  const show = t10;
  let t11;
  if ($[25] !== locale || $[26] !== optionsKey) {
    bb0: {
      const o_1 = keyed(optionsKey);
      if (o_1?.notation !== "compact") {
        t11 = null;
        break bb0;
      }
      const f = new Intl.NumberFormat(locale, {
        notation: "compact",
        compactDisplay: o_1.compactDisplay,
        numberingSystem: "latn"
      });
      const words$0 = [];
      for (let e = 3; e <= 15; e++) {
        for (const m of [1, 2, 3, 5, 10, 11, 21, 100]) {
          const parts = f.formatToParts(m * 10 ** e);
          const w = parts.find(_temp)?.value.trim().toLowerCase();
          const shown_0 = Number(parts.filter(_temp2).map(_temp3).join(".") || "1");
          const times = 10 ** Math.round(Math.log10(m * 10 ** e / shown_0));
          if (w && times > 1 && !words$0.some((t122) => {
            const [x] = t122;
            return x === w;
          })) {
            words$0.push([w, times]);
          }
        }
      }
      const own = new Intl.NumberFormat(locale, o_1);
      const affixes = [...new Set([1, 2, 1e3].flatMap((n_1) => own.formatToParts(n_1).filter(_temp4).map(_temp5)))].filter(Boolean).sort(_temp6);
      t11 = {
        words: words$0.sort(_temp7),
        affixes
      };
    }
    $[25] = locale;
    $[26] = optionsKey;
    $[27] = t11;
  } else {
    t11 = $[27];
  }
  const compact = t11;
  let t12;
  if ($[28] !== compact || $[29] !== locale || $[30] !== scale) {
    t12 = (s) => {
      let t = s;
      let times_0 = 1;
      if (compact) {
        for (const a_1 of compact.affixes) {
          t = t.split(a_1).join(" ");
        }
      }
      const hit = compact?.words.find((t132) => {
        const [w_0] = t132;
        return t.toLowerCase().includes(w_0);
      });
      if (hit) {
        const at = t.toLowerCase().indexOf(hit[0]);
        t = t.slice(0, at) + t.slice(at + hit[0].length);
        times_0 = hit[1];
      }
      const n_2 = parseNumber(t, locale);
      if (n_2 == null) {
        return n_2;
      }
      const m_0 = times_0 === 1 ? n_2 : Number((n_2 * times_0).toPrecision(15));
      return scale !== 1 ? m_0 / scale : m_0;
    };
    $[28] = compact;
    $[29] = locale;
    $[30] = scale;
    $[31] = t12;
  } else {
    t12 = $[31];
  }
  const parse = t12;
  const asShown = (v_1) => {
    if (v_1 == null || !formatOptions) {
      return v_1 ?? null;
    }
    const n_3 = parse(show(v_1));
    return typeof n_3 === "number" ? n_3 : v_1;
  };
  const [held, setOwnValue, controlled] = useControllable(props.value, asShown(major(props.defaultValue)), "NumberInput", "value");
  let t13;
  if ($[32] !== asShown || $[33] !== controlled || $[34] !== held || $[35] !== major) {
    t13 = controlled ? asShown(major(held)) : held;
    $[32] = asShown;
    $[33] = controlled;
    $[34] = held;
    $[35] = major;
    $[36] = t13;
  } else {
    t13 = $[36];
  }
  const value = t13;
  let t14;
  if ($[37] !== show || $[38] !== value) {
    t14 = show(value);
    $[37] = show;
    $[38] = value;
    $[39] = t14;
  } else {
    t14 = $[39];
  }
  const shown_1 = t14;
  const [text, setShownText] = React.useState(shown_1);
  const live = React.useRef(shown_1);
  const setText = (t_0) => {
    live.current = t_0;
    setShownText(t_0);
  };
  const typing = React.useRef(false);
  const [seen, setSeen] = React.useState(value);
  if (value !== seen) {
    setSeen(value);
  }
  const [synced, resync] = React.useState(0);
  let t15;
  if ($[40] !== shown_1 || $[41] !== synced) {
    t15 = [shown_1, synced];
    $[40] = shown_1;
    $[41] = synced;
    $[42] = t15;
  } else {
    t15 = $[42];
  }
  React.useEffect(() => {
    if (!typing.current) {
      live.current = shown_1;
      setShownText(shown_1);
    }
  }, t15);
  const el = React.useRef(null);
  const name = rest.name;
  delete rest.name;
  const raw = React.useRef(null);
  const [, rerender] = React.useState(0);
  useFormReset(name ? raw : el, () => {
    typing.current = false;
    const v_2 = controlled ? value : asShown(major(props.defaultValue));
    if (!controlled) {
      setOwnValue(v_2);
    }
    setText(show(v_2));
    rerender(_temp8);
  });
  const locked = !!rest.disabled || !!rest.readOnly;
  const readOnly = !!rest.readOnly && !rest.disabled;
  const fit = (v_3) => {
    let n_5 = roundTo(v_3, places);
    if (min !== void 0 && n_5 < min) {
      n_5 = min;
    }
    if (max !== void 0 && n_5 > max) {
      n_5 = max;
    }
    return n_5;
  };
  let t16;
  if ($[43] !== parse) {
    t16 = (s_0) => {
      const n_6 = parse(s_0);
      const t_1 = s_0.trim();
      return n_6 === void 0 && /[.,\u066b]$/.test(t_1) ? parse(t_1.slice(0, -1)) : n_6;
    };
    $[43] = parse;
    $[44] = t16;
  } else {
    t16 = $[44];
  }
  const finished = t16;
  const commit = (v_4) => {
    if (!controlled) {
      setOwnValue(v_4);
    }
    if (v_4 !== (controlled ? major(held) : value) && onValueChange) {
      onValueChange(v_4 == null ? v_4 : out(v_4));
    }
  };
  const put = (v_5) => {
    typing.current = false;
    setText(show(v_5));
    commit(v_5);
    resync(_temp9);
  };
  const nudge = (by) => {
    if (locked) {
      return;
    }
    const base = parse(live.current);
    const from = typeof base === "number" ? base : value ?? (min !== void 0 && min > 0 ? min - step : max !== void 0 && max < 0 ? max + step : 0);
    const origin = min ?? 0;
    const k = roundTo((from - origin) / step, 9);
    const onGrid = Number.isInteger(k) || places > gridPlaces(min, step);
    const to = onGrid ? k + by : by > 0 ? Math.floor(k) + by : Math.ceil(k) + by;
    put(fit(origin + to * step));
  };
  const onChange = (e_0) => {
    setText(e_0.target.value);
    typing.current = true;
    const n_8 = parse(e_0.target.value);
    if (n_8 === null || n_8 !== void 0 && (min === void 0 || n_8 >= min) && (max === void 0 || n_8 <= max)) {
      commit(n_8);
    }
    if (rest.onChange) {
      rest.onChange(e_0);
    }
  };
  const outside = (n_9) => min !== void 0 && n_9 < min || max !== void 0 && n_9 > max;
  const onBlur = (e_1) => {
    if (windowBlur(e_1)) {
      if (rest.onBlur) {
        rest.onBlur(e_1);
      }
      return;
    }
    if (!typing.current) {
      if (rest.onBlur) {
        rest.onBlur(e_1);
      }
      return;
    }
    const n_10 = finished(text);
    const v_6 = n_10 == null ? null : fit(n_10 === void 0 ? value ?? 0 : n_10);
    const out_0 = n_10 === void 0 ? value : v_6;
    put(out_0);
    if (n_10 === void 0) {
      reject(text, "unreadable", onInvalidInput, sds.labels.inputNotAccepted);
    } else {
      if (n_10 != null && outside(n_10) && onInvalidInput) {
        onInvalidInput(text.trim(), "range");
      }
    }
    if (rest.onBlur) {
      rest.onBlur(e_1);
    }
  };
  const onKeyDown = (e_2) => {
    if (rest.onKeyDown) {
      rest.onKeyDown(e_2);
    }
    if (e_2.defaultPrevented || isComposing(e_2)) {
      return;
    }
    const k_0 = e_2.key;
    const big = e_2.shiftKey ? large : 1;
    if ((e_2.altKey || e_2.ctrlKey || e_2.metaKey) && k_0 !== "Enter") {
      return;
    }
    if (k_0 === "ArrowUp") {
      nudge(big);
    } else {
      if (k_0 === "ArrowDown") {
        nudge(-big);
      } else {
        if (k_0 === "PageUp") {
          nudge(large);
        } else {
          if (k_0 === "PageDown") {
            nudge(-large);
          } else {
            if (k_0 === "Home" && min !== void 0 && !locked) {
              put(min);
            } else {
              if (k_0 === "End" && max !== void 0 && !locked) {
                put(max);
              } else {
                if (k_0 === "Enter") {
                  if (!typing.current) {
                    return;
                  }
                  const n_11 = finished(text);
                  if (n_11 != null) {
                    put(fit(n_11));
                    if (outside(n_11) && onInvalidInput) {
                      onInvalidInput(text.trim(), "range");
                    }
                    return;
                  }
                  if (n_11 === void 0) {
                    put(value);
                    reject(text, "unreadable", onInvalidInput, sds.labels.inputNotAccepted);
                    e_2.preventDefault();
                  }
                  return;
                } else {
                  return;
                }
              }
            }
          }
        }
      }
    }
    e_2.preventDefault();
  };
  const current = parse(text);
  let t17;
  if ($[45] !== finished || $[46] !== sds || $[47] !== text) {
    t17 = text.trim() !== "" && finished(text) === void 0 ? sds.labels.inputNotAccepted(text.trim()) : "";
    $[45] = finished;
    $[46] = sds;
    $[47] = text;
    $[48] = t17;
  } else {
    t17 = $[48];
  }
  const unread = t17;
  let t18;
  let t19;
  if ($[49] !== unread) {
    t18 = () => {
      if (el.current) {
        el.current.setCustomValidity(unread);
      }
    };
    t19 = [unread];
    $[49] = unread;
    $[50] = t18;
    $[51] = t19;
  } else {
    t18 = $[50];
    t19 = $[51];
  }
  useIsoLayoutEffect(t18, t19);
  const now = typeof current === "number" ? current : value;
  const t20 = props;
  let t21;
  if ($[52] !== t20.startIcon) {
    t21 = asIcon(t20.startIcon);
    $[52] = t20.startIcon;
    $[53] = t21;
  } else {
    t21 = $[53];
  }
  const left = t21;
  const t22 = React.useId();
  let t23;
  if ($[54] !== t22) {
    t23 = domId("srp-ni", t22);
    $[54] = t22;
    $[55] = t23;
  } else {
    t23 = $[55];
  }
  const niId = t23;
  const affix = useAffixes(props.prefix, props.suffix, niId, el);
  const press = (by_0) => {
    nudge(by_0);
    if (el.current && document.activeElement !== el.current) {
      el.current.focus({
        preventScroll: true
      });
    }
  };
  const nudgeRef = useLatest(nudge);
  const hold = React.useRef(null);
  let t24;
  if ($[56] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t24 = () => {
      const h = hold.current;
      if (h) {
        window.clearTimeout(h.timer);
        window.clearInterval(h.timer);
        h.timer = 0;
      }
    };
    $[56] = t24;
  } else {
    t24 = $[56];
  }
  const stop = t24;
  const unlisten = React.useRef(null);
  let t25;
  let t26;
  if ($[57] !== stop) {
    t25 = () => () => {
      stop();
      unlisten.current?.();
    };
    t26 = [stop];
    $[57] = stop;
    $[58] = t25;
    $[59] = t26;
  } else {
    t25 = $[58];
    t26 = $[59];
  }
  React.useEffect(t25, t26);
  const atEnd = (by_1) => locked || (by_1 < 0 ? min !== void 0 && now != null && now <= min : max !== void 0 && now != null && now >= max);
  let t27;
  if ($[60] !== atEnd || $[61] !== stop) {
    t27 = () => {
      const h_0 = hold.current;
      if (h_0 && h_0.timer && atEnd(h_0.by)) {
        stop();
      }
    };
    $[60] = atEnd;
    $[61] = stop;
    $[62] = t27;
  } else {
    t27 = $[62];
  }
  React.useEffect(t27);
  const holdDown = (e_3, by_2) => {
    e_3.preventDefault();
    if (e_3.button !== 0) {
      return;
    }
    stop();
    press(by_2);
    if (!unlisten.current) {
      const onKey = (k_1) => {
        if (k_1.key === "Escape") {
          stop();
        }
      };
      const up = () => {
        stop();
        off();
        window.setTimeout(() => {
          hold.current = null;
        }, 0);
      };
      const off = () => {
        unlisten.current = null;
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", stop);
        window.removeEventListener("blur", stop);
        window.removeEventListener("keydown", onKey);
      };
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", stop);
      window.addEventListener("blur", stop);
      window.addEventListener("keydown", onKey);
      unlisten.current = off;
    }
    const h_1 = {
      by: by_2,
      timer: 0
    };
    h_1.timer = window.setTimeout(() => {
      if (hold.current === h_1) {
        h_1.timer = window.setInterval(() => nudgeRef.current(by_2), holdRepeat);
      }
    }, holdDelay);
    hold.current = h_1;
  };
  let t28;
  if ($[63] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t28 = (e_4) => {
      if (hold.current && hold.current.timer) {
        e_4.preventDefault();
      }
    };
    $[63] = t28;
  } else {
    t28 = $[63];
  }
  const longTouch = t28;
  const clickStep = (by_3) => {
    if (hold.current) {
      hold.current = null;
    } else {
      press(by_3);
    }
  };
  const mergedRef = useMergedRef(ref, nameRef, el);
  const split = props.steppers === "split";
  const clear = props.clearable && !locked && text !== "" ? /* @__PURE__ */ React.createElement(ClearButton, { field: el, onClear: () => {
    put(null);
    el.current?.focus();
  } }) : null;
  let t29;
  if ($[64] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t29 = /* @__PURE__ */ React.createElement(Icon, { icon: icons.Remove });
    $[64] = t29;
  } else {
    t29 = $[64];
  }
  const minus = /* @__PURE__ */ React.createElement("button", { type: "button", tabIndex: -1, className: "srp-number-input__step", "aria-label": props.decrementLabel || sds.labels.decrease, "aria-controls": rest.id, disabled: atEnd(-1), onPointerDown: (e_5) => holdDown(e_5, -1), onPointerLeave: stop, onContextMenu: longTouch, onClick: () => clickStep(-1) }, t29);
  const t30 = cn("srp-input srp-number-input", "srp-input--size-" + size, invalid && "srp-input--invalid", rest.disabled && "srp-input--disabled", readOnly && "srp-input--readonly", props.steppers !== false && "srp-number-input--steppers", split && "srp-number-input--split", props.className);
  const t31 = invalid ? "" : void 0;
  const t32 = rest.disabled ? "" : void 0;
  const t33 = readOnly ? "" : void 0;
  const t34 = props;
  const t35 = "number-input";
  let t36;
  if ($[65] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t36 = (e_6) => pressFocuses(el)(e_6);
    $[65] = t36;
  } else {
    t36 = $[65];
  }
  const t37 = split ? /* @__PURE__ */ React.createElement("span", { className: "srp-number-input__steppers" }, minus) : null;
  let t38;
  if ($[66] !== left) {
    t38 = left != null && left !== false ? /* @__PURE__ */ React.createElement("span", { className: "srp-input__icon srp-input__icon--start", "aria-hidden": true }, left) : null;
    $[66] = left;
    $[67] = t38;
  } else {
    t38 = $[67];
  }
  const t39 = invalid || rest["aria-invalid"];
  const t40 = rest.lang ?? lang;
  const t41 = "text";
  const t42 = rest.inputMode || (places > 0 || min !== void 0 && min < 0 || min === void 0 ? "decimal" : "numeric");
  const t43 = "spinbutton";
  const t44 = now ?? void 0;
  const t45 = formatOptions && now != null ? show(now) : void 0;
  const t46 = rest.autoComplete || "off";
  const t47 = "srp-input__field";
  const t48 = cn(rest["aria-describedby"], affix.ids) || void 0;
  let t49;
  if ($[68] !== max || $[69] !== mergedRef || $[70] !== min || $[71] !== onBlur || $[72] !== onChange || $[73] !== onKeyDown || $[74] !== rest || $[75] !== t39 || $[76] !== t40 || $[77] !== t42 || $[78] !== t44 || $[79] !== t45 || $[80] !== t46 || $[81] !== t48 || $[82] !== text) {
    t49 = /* @__PURE__ */ React.createElement("input", { ...rest, "aria-invalid": t39, ref: mergedRef, lang: t40, type: t41, inputMode: t42, role: t43, "aria-valuenow": t44, "aria-valuetext": t45, "aria-valuemin": min, "aria-valuemax": max, autoComplete: t46, className: t47, value: text, "aria-describedby": t48, onChange, onBlur, onKeyDown, onFocus: rest.onFocus });
    $[68] = max;
    $[69] = mergedRef;
    $[70] = min;
    $[71] = onBlur;
    $[72] = onChange;
    $[73] = onKeyDown;
    $[74] = rest;
    $[75] = t39;
    $[76] = t40;
    $[77] = t42;
    $[78] = t44;
    $[79] = t45;
    $[80] = t46;
    $[81] = t48;
    $[82] = text;
    $[83] = t49;
  } else {
    t49 = $[83];
  }
  let t50;
  if ($[84] !== name || $[85] !== out || $[86] !== rest.disabled || $[87] !== rest.form || $[88] !== value) {
    t50 = name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", ref: raw, name, form: rest.form, disabled: rest.disabled, value: value == null ? "" : String(out(value)) }) : null;
    $[84] = name;
    $[85] = out;
    $[86] = rest.disabled;
    $[87] = rest.form;
    $[88] = value;
    $[89] = t50;
  } else {
    t50 = $[89];
  }
  const t51 = props.steppers !== false ? /* @__PURE__ */ React.createElement("span", { className: "srp-number-input__steppers" }, clear, split ? null : minus, /* @__PURE__ */ React.createElement("button", { type: "button", tabIndex: -1, className: "srp-number-input__step", "aria-label": props.incrementLabel || sds.labels.increase, "aria-controls": rest.id, disabled: atEnd(1), onPointerDown: (e_7) => holdDown(e_7, 1), onPointerLeave: stop, onContextMenu: longTouch, onClick: () => clickStep(1) }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.Add }))) : clear ? /* @__PURE__ */ React.createElement("span", { className: "srp-input__actions" }, clear) : null;
  let t52;
  if ($[90] !== affix.prefix || $[91] !== affix.suffix || $[92] !== size || $[93] !== t30 || $[94] !== t31 || $[95] !== t32 || $[96] !== t33 || $[97] !== t34.style || $[98] !== t36 || $[99] !== t37 || $[100] !== t38 || $[101] !== t49 || $[102] !== t50 || $[103] !== t51) {
    t52 = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: t30, "data-invalid": t31, "data-disabled": t32, "data-readonly": t33, style: t34.style, "data-component": t35, "data-size": size, onMouseDown: t36 }, t37, t38, affix.prefix, t49, affix.suffix, t50, t51));
    $[90] = affix.prefix;
    $[91] = affix.suffix;
    $[92] = size;
    $[93] = t30;
    $[94] = t31;
    $[95] = t32;
    $[96] = t33;
    $[97] = t34.style;
    $[98] = t36;
    $[99] = t37;
    $[100] = t38;
    $[101] = t49;
    $[102] = t50;
    $[103] = t51;
    $[104] = t52;
  } else {
    t52 = $[104];
  }
  return t52;
}
function _temp9(n_7) {
  return n_7 + 1;
}
function _temp8(n_4) {
  return n_4 + 1;
}
function _temp7(a_0, b_0) {
  return b_0[0].length - a_0[0].length;
}
function _temp6(a, b) {
  return b.length - a.length;
}
function _temp5(p_3) {
  return p_3.value.trim();
}
function _temp4(p_2) {
  return p_2.type === "currency" || p_2.type === "unit";
}
function _temp3(p_1) {
  return p_1.value;
}
function _temp2(p_0) {
  return p_0.type === "integer" || p_0.type === "fraction";
}
function _temp(p) {
  return p.type === "compact";
}
var NumberInput = /* @__PURE__ */ named("NumberInput", NumberInputRender);
export {
  NumberInput
};
//# sourceMappingURL=NumberInput.js.map
