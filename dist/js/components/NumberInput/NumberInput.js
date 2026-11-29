"use client";

// src/components/NumberInput/NumberInput.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useControlSize } from "../../internal/controlSize.js";
import { useLatest, useMergedRef, cn, domId, isInvalid, omit, oneOf, SIZES } from "../../internal/cn.js";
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
var words = /* @__PURE__ */ Object.assign({}, NumberInputWords, DatePickerWords);
var keyed = (key) => key ? JSON.parse(key) : void 0;
function NumberInputRender(t0) {
  const $ = _c(103);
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
    t3 = (n_0) => n_0 == null || !Number.isFinite(n_0) ? null : factor === 1 ? n_0 : n_0 / factor;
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
    t8 = digits || new Intl.NumberFormat(locale).resolvedOptions().numberingSystem;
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
    t10 = (v) => v == null ? "" : formatNumber(v, locale, shownOptions);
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
        const w = f.formatToParts(10 ** e).find(_temp)?.value.trim().toLowerCase();
        if (w && !words$0.some((t122) => {
          const [x] = t122;
          return x === w;
        })) {
          words$0.push([w, 10 ** e]);
        }
      }
      t11 = words$0.sort(_temp2);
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
      let times = 1;
      const hit = compact?.find((t132) => {
        const [w_0] = t132;
        return t.toLowerCase().includes(w_0);
      });
      if (hit) {
        const at = t.toLowerCase().indexOf(hit[0]);
        t = t.slice(0, at) + t.slice(at + hit[0].length);
        times = hit[1];
      }
      const n_1 = parseNumber(t, locale);
      if (n_1 == null) {
        return n_1;
      }
      const m = times === 1 ? n_1 : Number((n_1 * times).toPrecision(15));
      return scale !== 1 ? m / scale : m;
    };
    $[28] = compact;
    $[29] = locale;
    $[30] = scale;
    $[31] = t12;
  } else {
    t12 = $[31];
  }
  const parse = t12;
  const asShown = (v_0) => {
    if (v_0 == null || !formatOptions) {
      return v_0 ?? null;
    }
    const n_2 = parse(show(v_0));
    return typeof n_2 === "number" ? n_2 : v_0;
  };
  const [held, setOwnValue, controlled] = useControllable(props.value, asShown(major(props.defaultValue)), "NumberInput", "value");
  const value = controlled ? asShown(major(held)) : held;
  const shown_0 = show(value);
  const [text, setText] = React.useState(shown_0);
  const typing = React.useRef(false);
  const [synced, resync] = React.useState(0);
  let t13;
  if ($[32] !== shown_0 || $[33] !== synced) {
    t13 = [shown_0, synced];
    $[32] = shown_0;
    $[33] = synced;
    $[34] = t13;
  } else {
    t13 = $[34];
  }
  React.useEffect(() => {
    if (!typing.current) {
      setText(shown_0);
    }
  }, t13);
  const el = React.useRef(null);
  const name = rest.name;
  delete rest.name;
  const raw = React.useRef(null);
  const [, rerender] = React.useState(0);
  useFormReset(name ? raw : el, () => {
    typing.current = false;
    const v_1 = controlled ? value : asShown(major(props.defaultValue));
    if (!controlled) {
      setOwnValue(v_1);
    }
    setText(show(v_1));
    rerender(_temp3);
  });
  const locked = !!rest.disabled || !!rest.readOnly;
  const fit = (v_2) => {
    let n_4 = roundTo(v_2, places);
    if (min !== void 0 && n_4 < min) {
      n_4 = min;
    }
    if (max !== void 0 && n_4 > max) {
      n_4 = max;
    }
    return n_4;
  };
  let t14;
  if ($[35] !== parse) {
    t14 = (s_0) => {
      const n_5 = parse(s_0);
      const t_0 = s_0.trim();
      return n_5 === void 0 && /[.,\u066b]$/.test(t_0) ? parse(t_0.slice(0, -1)) : n_5;
    };
    $[35] = parse;
    $[36] = t14;
  } else {
    t14 = $[36];
  }
  const finished = t14;
  const commit = (v_3) => {
    if (!controlled) {
      setOwnValue(v_3);
    }
    if (v_3 !== (controlled ? major(held) : value) && onValueChange) {
      onValueChange(v_3 == null ? v_3 : out(v_3));
    }
  };
  const put = (v_4) => {
    typing.current = false;
    setText(show(v_4));
    commit(v_4);
    resync(_temp4);
  };
  const nudge = (by) => {
    if (locked) {
      return;
    }
    const base = parse(text);
    const from = typeof base === "number" ? base : value ?? (min !== void 0 && min > 0 ? min - step : max !== void 0 && max < 0 ? max + step : 0);
    const origin = min ?? 0;
    const k = roundTo((from - origin) / step, 9);
    const onGrid = Number.isInteger(k) || places > gridPlaces(min, step);
    const to = onGrid ? k + by : by > 0 ? Math.floor(k) + by : Math.ceil(k) + by;
    put(fit(origin + to * step));
  };
  const [rejected, setRejected] = React.useState("");
  const onChange = (e_0) => {
    setRejected("");
    setText(e_0.target.value);
    typing.current = true;
    const n_7 = parse(e_0.target.value);
    if (n_7 === null || n_7 !== void 0 && (min === void 0 || n_7 >= min) && (max === void 0 || n_7 <= max)) {
      commit(n_7);
    }
    if (rest.onChange) {
      rest.onChange(e_0);
    }
  };
  const outside = (n_8) => min !== void 0 && n_8 < min || max !== void 0 && n_8 > max;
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
    const n_9 = finished(text);
    const v_5 = n_9 == null ? null : fit(n_9 === void 0 ? value ?? 0 : n_9);
    const out_0 = n_9 === void 0 ? value : v_5;
    put(out_0);
    if (n_9 === void 0) {
      reject(text, "unreadable", onInvalidInput, sds.labels.inputNotAccepted, setRejected);
    } else {
      if (n_9 != null && outside(n_9) && onInvalidInput) {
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
                  const n_10 = finished(text);
                  if (n_10 != null) {
                    put(fit(n_10));
                    if (outside(n_10) && onInvalidInput) {
                      onInvalidInput(text.trim(), "range");
                    }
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
  const now = typeof current === "number" ? current : value;
  const t15 = props;
  let t16;
  if ($[37] !== t15.startIcon) {
    t16 = asIcon(t15.startIcon);
    $[37] = t15.startIcon;
    $[38] = t16;
  } else {
    t16 = $[38];
  }
  const left = t16;
  const niId = domId("srp-ni", React.useId());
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
  let t17;
  if ($[39] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t17 = () => {
      const h = hold.current;
      if (h) {
        window.clearTimeout(h.timer);
        window.clearInterval(h.timer);
        h.timer = 0;
      }
    };
    $[39] = t17;
  } else {
    t17 = $[39];
  }
  const stop = t17;
  let t18;
  let t19;
  if ($[40] !== stop) {
    t18 = () => {
      const onKey = (e_3) => {
        if (e_3.key === "Escape") {
          stop();
        }
      };
      const up = () => {
        stop();
        window.setTimeout(() => {
          hold.current = null;
        }, 0);
      };
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", stop);
      window.addEventListener("blur", stop);
      window.addEventListener("keydown", onKey);
      return () => {
        stop();
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", stop);
        window.removeEventListener("blur", stop);
        window.removeEventListener("keydown", onKey);
      };
    };
    t19 = [stop];
    $[40] = stop;
    $[41] = t18;
    $[42] = t19;
  } else {
    t18 = $[41];
    t19 = $[42];
  }
  React.useEffect(t18, t19);
  const atEnd = (by_1) => locked || (by_1 < 0 ? min !== void 0 && now != null && now <= min : max !== void 0 && now != null && now >= max);
  let t20;
  if ($[43] !== atEnd || $[44] !== stop) {
    t20 = () => {
      const h_0 = hold.current;
      if (h_0 && h_0.timer && atEnd(h_0.by)) {
        stop();
      }
    };
    $[43] = atEnd;
    $[44] = stop;
    $[45] = t20;
  } else {
    t20 = $[45];
  }
  React.useEffect(t20);
  const holdDown = (e_4, by_2) => {
    e_4.preventDefault();
    if (e_4.button !== 0) {
      return;
    }
    stop();
    press(by_2);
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
  let t21;
  if ($[46] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t21 = (e_5) => {
      if (hold.current && hold.current.timer) {
        e_5.preventDefault();
      }
    };
    $[46] = t21;
  } else {
    t21 = $[46];
  }
  const longTouch = t21;
  const clickStep = (by_3) => {
    if (hold.current) {
      hold.current = null;
    } else {
      press(by_3);
    }
  };
  const mergedRef = useMergedRef(ref, nameRef, el);
  const t22 = cn("srp-input srp-number-input", "srp-input--size-" + size, invalid && "srp-input--invalid", rest.disabled && "srp-input--disabled", rest.readOnly && "srp-input--readonly", props.steppers !== false && "srp-number-input--steppers", props.className);
  const t23 = invalid ? "" : void 0;
  const t24 = rest.disabled ? "" : void 0;
  const t25 = rest.readOnly ? "" : void 0;
  const t26 = props;
  const t27 = "number-input";
  let t28;
  if ($[47] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t28 = (e_6) => pressFocuses(el)(e_6);
    $[47] = t28;
  } else {
    t28 = $[47];
  }
  let t29;
  if ($[48] !== left) {
    t29 = left != null && left !== false ? /* @__PURE__ */ React.createElement("span", { className: "srp-input__icon srp-input__icon--start", "aria-hidden": true }, left) : null;
    $[48] = left;
    $[49] = t29;
  } else {
    t29 = $[49];
  }
  const t30 = invalid || rest["aria-invalid"];
  const t31 = rest.lang ?? lang;
  const t32 = "text";
  const t33 = rest.inputMode || (places > 0 || min !== void 0 && min < 0 || min === void 0 ? "decimal" : "numeric");
  const t34 = "spinbutton";
  const t35 = now ?? void 0;
  const t36 = formatOptions && now != null ? show(now) : void 0;
  const t37 = rest.autoComplete || "off";
  const t38 = "srp-input__field";
  const t39 = cn(rest["aria-describedby"], affix.ids, rejected && niId + "-rejected") || void 0;
  let t40;
  if ($[50] !== max || $[51] !== mergedRef || $[52] !== min || $[53] !== onBlur || $[54] !== onChange || $[55] !== onKeyDown || $[56] !== rest || $[57] !== t30 || $[58] !== t31 || $[59] !== t33 || $[60] !== t35 || $[61] !== t36 || $[62] !== t37 || $[63] !== t39 || $[64] !== text) {
    t40 = /* @__PURE__ */ React.createElement("input", { ...rest, "aria-invalid": t30, ref: mergedRef, lang: t31, type: t32, inputMode: t33, role: t34, "aria-valuenow": t35, "aria-valuetext": t36, "aria-valuemin": min, "aria-valuemax": max, autoComplete: t37, className: t38, value: text, "aria-describedby": t39, onChange, onBlur, onKeyDown, onFocus: rest.onFocus });
    $[50] = max;
    $[51] = mergedRef;
    $[52] = min;
    $[53] = onBlur;
    $[54] = onChange;
    $[55] = onKeyDown;
    $[56] = rest;
    $[57] = t30;
    $[58] = t31;
    $[59] = t33;
    $[60] = t35;
    $[61] = t36;
    $[62] = t37;
    $[63] = t39;
    $[64] = text;
    $[65] = t40;
  } else {
    t40 = $[65];
  }
  let t41;
  if ($[66] !== name || $[67] !== out || $[68] !== rest.disabled || $[69] !== rest.form || $[70] !== value) {
    t41 = name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", ref: raw, name, form: rest.form, disabled: rest.disabled, value: value == null ? "" : String(out(value)) }) : null;
    $[66] = name;
    $[67] = out;
    $[68] = rest.disabled;
    $[69] = rest.form;
    $[70] = value;
    $[71] = t41;
  } else {
    t41 = $[71];
  }
  let t42;
  if ($[72] !== atEnd || $[73] !== clickStep || $[74] !== holdDown || $[75] !== longTouch || $[76] !== props.decrementLabel || $[77] !== props.incrementLabel || $[78] !== props.steppers || $[79] !== rest.id || $[80] !== sds || $[81] !== stop) {
    t42 = props.steppers !== false ? /* @__PURE__ */ React.createElement("span", { className: "srp-number-input__steppers" }, /* @__PURE__ */ React.createElement("button", { type: "button", tabIndex: -1, className: "srp-number-input__step", "aria-label": props.decrementLabel || sds.labels.decrease, "aria-controls": rest.id, disabled: atEnd(-1), onPointerDown: (e_7) => holdDown(e_7, -1), onPointerLeave: stop, onContextMenu: longTouch, onClick: () => clickStep(-1) }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.Remove })), /* @__PURE__ */ React.createElement("button", { type: "button", tabIndex: -1, className: "srp-number-input__step", "aria-label": props.incrementLabel || sds.labels.increase, "aria-controls": rest.id, disabled: atEnd(1), onPointerDown: (e_8) => holdDown(e_8, 1), onPointerLeave: stop, onContextMenu: longTouch, onClick: () => clickStep(1) }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.Add }))) : null;
    $[72] = atEnd;
    $[73] = clickStep;
    $[74] = holdDown;
    $[75] = longTouch;
    $[76] = props.decrementLabel;
    $[77] = props.incrementLabel;
    $[78] = props.steppers;
    $[79] = rest.id;
    $[80] = sds;
    $[81] = stop;
    $[82] = t42;
  } else {
    t42 = $[82];
  }
  let t43;
  if ($[83] !== affix.prefix || $[84] !== affix.suffix || $[85] !== size || $[86] !== t22 || $[87] !== t23 || $[88] !== t24 || $[89] !== t25 || $[90] !== t26.style || $[91] !== t28 || $[92] !== t29 || $[93] !== t40 || $[94] !== t41 || $[95] !== t42) {
    t43 = /* @__PURE__ */ React.createElement("span", { className: t22, "data-invalid": t23, "data-disabled": t24, "data-readonly": t25, style: t26.style, "data-component": t27, "data-size": size, onMouseDown: t28 }, t29, affix.prefix, t40, affix.suffix, t41, t42);
    $[83] = affix.prefix;
    $[84] = affix.suffix;
    $[85] = size;
    $[86] = t22;
    $[87] = t23;
    $[88] = t24;
    $[89] = t25;
    $[90] = t26.style;
    $[91] = t28;
    $[92] = t29;
    $[93] = t40;
    $[94] = t41;
    $[95] = t42;
    $[96] = t43;
  } else {
    t43 = $[96];
  }
  let t44;
  if ($[97] !== niId || $[98] !== rejected) {
    t44 = rejected && /* @__PURE__ */ React.createElement("span", { id: niId + "-rejected", className: "srp-input-rejected" }, rejected);
    $[97] = niId;
    $[98] = rejected;
    $[99] = t44;
  } else {
    t44 = $[99];
  }
  let t45;
  if ($[100] !== t43 || $[101] !== t44) {
    t45 = /* @__PURE__ */ React.createElement(React.Fragment, null, t43, t44);
    $[100] = t43;
    $[101] = t44;
    $[102] = t45;
  } else {
    t45 = $[102];
  }
  return t45;
}
function _temp4(n_6) {
  return n_6 + 1;
}
function _temp3(n_3) {
  return n_3 + 1;
}
function _temp2(a, b) {
  return b[0].length - a[0].length;
}
function _temp(p) {
  return p.type === "compact";
}
var NumberInput = /* @__PURE__ */ named("NumberInput", NumberInputRender);
export {
  NumberInput
};
//# sourceMappingURL=NumberInput.js.map
