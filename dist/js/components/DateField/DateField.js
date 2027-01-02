"use client";

// src/components/DateField/DateField.tsx
import { c as _c } from "../../internal/memoCache.js";
import { dateFormat } from "../../internal/intl.js";
import * as React from "react";
import { useControlledSwitch } from "../../internal/controllable.js";
import { cn, domId, isInvalid, omit, oneOf, setRef, SIZES } from "../../internal/cn.js";
import { useControlSize } from "../../internal/controlSize.js";
import { named } from "../../internal/component.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { useFieldsetDisabled } from "../../internal/useFieldsetDisabled.js";
import { FieldContext, useFieldControl } from "../../internal/field.js";
import { useFieldLabel } from "../../internal/fieldLabel.js";
import { delegateFocus, useAutoFocus } from "../../internal/focus.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { dateOrder, parseDate, isoDate, toDay } from "../../internal/dates.js";
import { latinDigits } from "../../internal/digits.js";
import { isComposing } from "../../internal/ime.js";
import { Input } from "../Input/Input.js";
import { Select } from "../Select/Select.js";
import { Icon } from "../Icon/Icon.js";
import * as icons from "../../material/builtin.js";
import { ClearButton } from "../../internal/clearButton.js";
import { en as words } from "./labels.js";
var OWN = {
  value: 1,
  defaultValue: 1,
  onValueChange: 1,
  min: 1,
  max: 1,
  order: 1,
  autoComplete: 1,
  name: 1,
  form: 1,
  required: 1,
  disabled: 1,
  readOnly: 1,
  invalid: 1,
  size: 1,
  "aria-invalid": 1,
  "aria-required": 1,
  "aria-errormessage": 1,
  autoFocus: 1,
  className: 1,
  monthInput: 1,
  clearable: 1
};
var NONE = {
  day: "",
  month: "",
  year: ""
};
var ORDERS = {
  dmy: ["day", "month", "year"],
  mdy: ["month", "day", "year"],
  ymd: ["year", "month", "day"]
};
var ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
var SEPARATOR = /^[/.\-\s]$/;
var partsOf = (iso) => {
  const m = ISO.exec(iso || "");
  return m ? {
    day: m[3] ?? "",
    month: m[2] ?? "",
    year: m[1] ?? ""
  } : NONE;
};
function read(p, min, max) {
  const t = {
    day: latinDigits(p.day).trim(),
    month: latinDigits(p.month).trim(),
    year: latinDigits(p.year).trim()
  };
  if (!t.day && !t.month && !t.year) return {
    value: "",
    problem: "empty",
    parts: ["day", "month", "year"]
  };
  const wrong = (k) => {
    const v = t[k], n = +v;
    return !v ? `missing-${k}` : !/^\d+$/.test(v) || k === "day" && (n < 1 || n > 31) || k === "month" && (n < 1 || n > 12) || k === "year" && v.length < 4 ? k : void 0;
  };
  const bad = ["day", "month", "year"].filter(wrong), first = bad[0];
  if (first) return {
    value: "",
    problem: !t[first] || first === "year" && /^\d+$/.test(t.year) ? `missing-${first}` : "not-a-date",
    parts: bad,
    why: wrong(first),
    at: [first]
  };
  const d = new Date(2e3, 0, 1);
  d.setFullYear(+t.year, +t.month - 1, +t.day);
  if (d.getMonth() !== +t.month - 1) return {
    value: "",
    problem: "not-a-date",
    parts: ["day"],
    why: "not-real",
    at: ["day"]
  };
  const value = isoDate(d);
  if (min && ISO.test(min) && value < min) return {
    value,
    problem: "before-min",
    parts: ["day", "month", "year"],
    why: "before-min",
    at: ["day", "month", "year"]
  };
  if (max && ISO.test(max) && value > max) return {
    value,
    problem: "after-max",
    parts: ["day", "month", "year"],
    why: "after-max",
    at: ["day", "month", "year"]
  };
  return {
    value,
    problem: null,
    parts: []
  };
}
function DateFieldRender(t0) {
  const $ = _c(202);
  let given;
  let ref;
  if ($[0] !== t0) {
    ({
      ref,
      ...given
    } = t0);
    $[0] = t0;
    $[1] = given;
    $[2] = ref;
  } else {
    given = $[1];
    ref = $[2];
  }
  const props = useFieldControl(given);
  const nameRef = useNameCheck("DateField", NAME_HOW.group);
  const fieldLabel = useFieldLabel(props.id);
  let t1;
  if ($[3] !== props) {
    t1 = omit(props, OWN);
    $[3] = props;
    $[4] = t1;
  } else {
    t1 = $[4];
  }
  const rest = t1;
  const sds = useSettings(words);
  const L = sds.labels;
  const locale = useLocale();
  const base = domId("srp-df", React.useId());
  const root = React.useRef(null);
  const inDisabledFieldset = useFieldsetDisabled(root);
  const disabled = !!props.disabled || inDisabledFieldset;
  const t2 = props["aria-invalid"];
  let t3;
  if ($[5] !== props.invalid || $[6] !== t2) {
    t3 = isInvalid(props.invalid, t2);
    $[5] = props.invalid;
    $[6] = t2;
    $[7] = t3;
  } else {
    t3 = $[7];
  }
  const invalid = t3;
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  let t4;
  if ($[8] !== locale) {
    t4 = dateOrder(locale).filter(_temp);
    $[8] = locale;
    $[9] = t4;
  } else {
    t4 = $[9];
  }
  const own = t4;
  const order = props.order && ORDERS[props.order] ? ORDERS[props.order] : own.length === 3 ? own : ORDERS.dmy;
  const controlled = props.value !== void 0;
  useControlledSwitch(controlled, "DateField", "value");
  let t5;
  if ($[10] !== controlled || $[11] !== props.defaultValue || $[12] !== props.value) {
    t5 = () => partsOf(controlled ? props.value : props.defaultValue);
    $[10] = controlled;
    $[11] = props.defaultValue;
    $[12] = props.value;
    $[13] = t5;
  } else {
    t5 = $[13];
  }
  const [parts, setParts] = React.useState(t5);
  let t6;
  if ($[14] !== parts || $[15] !== props.max || $[16] !== props.min) {
    t6 = read(parts, props.min, props.max);
    $[14] = parts;
    $[15] = props.max;
    $[16] = props.min;
    $[17] = t6;
  } else {
    t6 = $[17];
  }
  const now = t6;
  const required = !!props.required;
  const [missing, setMissing] = React.useState(false);
  if (missing && now.problem !== "empty") {
    setMissing(false);
  }
  const ariaRequired = props["aria-required"] ?? (required || void 0);
  const [checked, setChecked] = React.useState(false);
  const outer = invalid;
  const field = React.useContext(FieldContext);
  const say = field?.say;
  let t7;
  if ($[18] !== L || $[19] !== locale || $[20] !== now.why || $[21] !== parts.month || $[22] !== parts.year || $[23] !== props.max || $[24] !== props.min) {
    bb0: {
      const why = now.why;
      if (!why) {
        t7 = "";
        break bb0;
      }
      const g = {
        calendar: "gregory",
        numberingSystem: "latn"
      };
      if (why === "not-real") {
        const m = new Date(2e3, 0, 1);
        let t83;
        if ($[26] !== parts.year) {
          t83 = latinDigits(parts.year);
          $[26] = parts.year;
          $[27] = t83;
        } else {
          t83 = $[27];
        }
        let t92;
        if ($[28] !== parts.month) {
          t92 = latinDigits(parts.month);
          $[28] = parts.month;
          $[29] = t92;
        } else {
          t92 = $[29];
        }
        m.setFullYear(+t83, +t92 - 1, 1);
        t7 = L.dateFieldError(why, dateFormat(locale, {
          ...g,
          month: "long",
          year: "numeric"
        }).format(m), new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate());
        break bb0;
      }
      if (why === "before-min" || why === "after-max") {
        const at = toDay(why === "before-min" ? props.min : props.max);
        t7 = L.dateFieldError(why, at ? dateFormat(locale, {
          ...g,
          day: "numeric",
          month: "long",
          year: "numeric"
        }).format(at) : void 0);
        break bb0;
      }
      let t82;
      if ($[30] !== L || $[31] !== why) {
        t82 = L.dateFieldError(why);
        $[30] = L;
        $[31] = why;
        $[32] = t82;
      } else {
        t82 = $[32];
      }
      t7 = t82;
    }
    $[18] = L;
    $[19] = locale;
    $[20] = now.why;
    $[21] = parts.month;
    $[22] = parts.year;
    $[23] = props.max;
    $[24] = props.min;
    $[25] = t7;
  } else {
    t7 = $[25];
  }
  const message = t7;
  const due = checked ? message : "";
  const said = !outer && !say ? due : "";
  let t8;
  let t9;
  if ($[33] !== due || $[34] !== say) {
    t8 = () => {
      if (!say) {
        return;
      }
      say(due);
      return () => say("");
    };
    t9 = [say, due];
    $[33] = due;
    $[34] = say;
    $[35] = t8;
    $[36] = t9;
  } else {
    t8 = $[35];
    t9 = $[36];
  }
  React.useEffect(t8, t9);
  const want = props.value;
  let t10;
  let t11;
  if ($[37] !== now.value || $[38] !== want) {
    t10 = () => {
      if (want === void 0 || want === now.value) {
        return;
      }
      if (want === "" && !now.value) {
        return;
      }
      setParts(partsOf(want));
    };
    t11 = [want, now.value];
    $[37] = now.value;
    $[38] = want;
    $[39] = t10;
    $[40] = t11;
  } else {
    t10 = $[39];
    t11 = $[40];
  }
  React.useLayoutEffect(t10, t11);
  let t12;
  if ($[41] !== props) {
    const tell = (p, reason) => {
      if (!props.onValueChange) {
        return;
      }
      const r = read(p, props.min, props.max);
      props.onValueChange(r.value, {
        day: p.day,
        month: p.month,
        year: p.year,
        problem: r.problem,
        parts: r.parts,
        reason
      });
    };
    t12 = (p_0, reason_0) => {
      setParts(p_0);
      tell(p_0, reason_0);
    };
    $[41] = props;
    $[42] = t12;
  } else {
    t12 = $[42];
  }
  const change = t12;
  let t13;
  if ($[43] !== change || $[44] !== controlled || $[45] !== props.defaultValue) {
    t13 = () => {
      setMissing(false);
      setChecked(false);
      if (controlled) {
        return;
      }
      change(partsOf(props.defaultValue), "reset");
    };
    $[43] = change;
    $[44] = controlled;
    $[45] = props.defaultValue;
    $[46] = t13;
  } else {
    t13 = $[46];
  }
  useFormReset(root, t13, props.form);
  let t14;
  if ($[47] !== base) {
    t14 = (k_0) => root.current && root.current.querySelector(`#${base}-${k_0}`);
    $[47] = base;
    $[48] = t14;
  } else {
    t14 = $[48];
  }
  const box = t14;
  let t15;
  if ($[49] !== box || $[50] !== order[0]) {
    t15 = () => box(order[0] ?? "day");
    $[49] = box;
    $[50] = order[0];
    $[51] = t15;
  } else {
    t15 = $[51];
  }
  const firstBox = t15;
  useAutoFocus(props.autoFocus, firstBox);
  let t16;
  if ($[52] !== change || $[53] !== firstBox) {
    t16 = () => {
      change(NONE, "clear");
      setChecked(false);
      firstBox()?.focus();
    };
    $[52] = change;
    $[53] = firstBox;
    $[54] = t16;
  } else {
    t16 = $[54];
  }
  const clear = t16;
  const showClear = !!props.clearable && !disabled && !props.readOnly && !!(parts.day || parts.month || parts.year);
  let t17;
  if ($[55] !== box || $[56] !== order || $[57] !== parts) {
    t17 = (k_1) => (e) => {
      if (e.defaultPrevented || isComposing(e) || e.ctrlKey || e.metaKey || e.altKey || !SEPARATOR.test(e.key)) {
        return;
      }
      const i = order.indexOf(k_1);
      const next = order[i + 1];
      e.preventDefault();
      if (next && parts[k_1].trim()) {
        box(next)?.focus();
      }
    };
    $[55] = box;
    $[56] = order;
    $[57] = parts;
    $[58] = t17;
  } else {
    t17 = $[58];
  }
  const onKeyDown = t17;
  let t18;
  if ($[59] !== box || $[60] !== change || $[61] !== locale || $[62] !== order || $[63] !== props.readOnly) {
    t18 = (e_0) => {
      if (props.readOnly) {
        return;
      }
      const text = e_0.clipboardData.getData("text");
      if (!/\d\D+\d|^\s*\d{8}\s*$|\p{L}{3}/u.test(text)) {
        return;
      }
      const d = parseDate(text, locale);
      if (!d) {
        return;
      }
      e_0.preventDefault();
      change(partsOf(isoDate(d)), "paste");
      box(order[order.length - 1] ?? "year")?.focus();
    };
    $[59] = box;
    $[60] = change;
    $[61] = locale;
    $[62] = order;
    $[63] = props.readOnly;
    $[64] = t18;
  } else {
    t18 = $[64];
  }
  const onPaste = t18;
  let t19;
  if ($[65] !== due || $[66] !== invalid || $[67] !== missing || $[68] !== now.at || $[69] !== now.parts || $[70] !== order) {
    t19 = invalid || missing || due ? now.at ?? (now.parts.length ? now.parts : order) : [];
    $[65] = due;
    $[66] = invalid;
    $[67] = missing;
    $[68] = now.at;
    $[69] = now.parts;
    $[70] = order;
    $[71] = t19;
  } else {
    t19 = $[71];
  }
  const marked = t19;
  const digits = _temp2;
  let t20;
  if ($[72] !== parts || $[73] !== props.readOnly) {
    t20 = (k_3) => {
      if (k_3 !== "year" && !props.readOnly && /^[1-9]$/.test(parts[k_3])) {
        setParts({
          ...parts,
          [k_3]: "0" + parts[k_3]
        });
      }
    };
    $[72] = parts;
    $[73] = props.readOnly;
    $[74] = t20;
  } else {
    t20 = $[74];
  }
  const pad = t20;
  const firstWrong = now.at && now.at[0] || null;
  const validity = React.useRef(null);
  let t21;
  if ($[75] !== message) {
    t21 = () => {
      validity.current?.setCustomValidity(message);
    };
    $[75] = message;
    $[76] = t21;
  } else {
    t21 = $[76];
  }
  React.useEffect(t21);
  const waiting = React.useRef(null);
  let check;
  let stopWaiting;
  if ($[77] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    check = () => {
      if (!pressed.current) {
        setChecked(true);
        return;
      }
      if (waiting.current) {
        return;
      }
      const later = () => {
        stopWaiting();
        setTimeout(() => setChecked(true));
      };
      waiting.current = later;
      for (const t of ["pointerup", "pointercancel"]) {
        window.addEventListener(t, later, true);
      }
    };
    stopWaiting = () => {
      const f = waiting.current;
      if (f) {
        for (const t_0 of ["pointerup", "pointercancel"]) {
          window.removeEventListener(t_0, f, true);
        }
      }
      waiting.current = null;
    };
    $[77] = check;
    $[78] = stopWaiting;
  } else {
    check = $[77];
    stopWaiting = $[78];
  }
  const pressed = React.useRef(false);
  let t22;
  let t23;
  if ($[79] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t22 = () => {
      const down = () => {
        pressed.current = true;
      };
      const up = () => {
        pressed.current = false;
      };
      window.addEventListener("pointerdown", down, true);
      window.addEventListener("pointerup", up, true);
      window.addEventListener("pointercancel", up, true);
      return () => {
        stopWaiting();
        window.removeEventListener("pointerdown", down, true);
        window.removeEventListener("pointerup", up, true);
        window.removeEventListener("pointercancel", up, true);
      };
    };
    t23 = [];
    $[79] = t22;
    $[80] = t23;
  } else {
    t22 = $[79];
    t23 = $[80];
  }
  React.useEffect(t22, t23);
  let t24;
  if ($[81] !== box || $[82] !== firstBox || $[83] !== firstWrong || $[84] !== now.problem) {
    t24 = (e_1) => {
      e_1.preventDefault();
      setChecked(true);
      if (now.problem === "empty") {
        setMissing(true);
        firstBox()?.focus();
      } else {
        if (firstWrong) {
          box(firstWrong)?.focus();
        }
      }
    };
    $[81] = box;
    $[82] = firstBox;
    $[83] = firstWrong;
    $[84] = now.problem;
    $[85] = t24;
  } else {
    t24 = $[85];
  }
  const onInvalid = t24;
  const errorId = base + "-error";
  const pointAt = said ? errorId : outer ? props["aria-errormessage"] : void 0;
  let t25;
  if ($[86] !== locale) {
    const f_0 = dateFormat(locale, {
      calendar: "gregory",
      month: "long"
    });
    t25 = Array.from({
      length: 12
    }, (_, i_0) => ({
      value: String(i_0 + 1),
      label: f_0.format(new Date(2e3, i_0, 1))
    }));
    $[86] = locale;
    $[87] = t25;
  } else {
    t25 = $[87];
  }
  const months = t25;
  const labelledBy = props["aria-labelledby"] || (props["aria-label"] ? void 0 : fieldLabel);
  let hintId;
  let label;
  let placeholder;
  let select;
  let t26;
  if ($[88] !== L || $[89] !== base || $[90] !== locale || $[91] !== months || $[92] !== order || $[93] !== props.monthInput) {
    label = {
      day: L.dateFieldDay,
      month: L.dateFieldMonth,
      year: L.dateFieldYear
    };
    let t272;
    if ($[99] !== L.dateFieldPlaceholders) {
      t272 = L.dateFieldPlaceholders.split(" ");
      $[99] = L.dateFieldPlaceholders;
      $[100] = t272;
    } else {
      t272 = $[100];
    }
    const [t282, t292, t302] = t272;
    const day = t282 === void 0 ? "" : t282;
    const month = t292 === void 0 ? "" : t292;
    const year = t302 === void 0 ? "" : t302;
    let t312;
    if ($[101] !== day || $[102] !== month || $[103] !== year) {
      t312 = {
        day,
        month,
        year
      };
      $[101] = day;
      $[102] = month;
      $[103] = year;
      $[104] = t312;
    } else {
      t312 = $[104];
    }
    placeholder = t312;
    hintId = base + "-hint";
    select = props.monthInput === "select";
    const sample = {
      day: "27",
      month: select ? months[2]?.label : "03",
      year: "2007"
    };
    t26 = L.dateFieldHint(order.map((k_4, i_1) => i_1 ? label[k_4].toLocaleLowerCase(locale) : label[k_4]).join(", "), order.map((k_5) => sample[k_5]).join("\xA0"));
    $[88] = L;
    $[89] = base;
    $[90] = locale;
    $[91] = months;
    $[92] = order;
    $[93] = props.monthInput;
    $[94] = hintId;
    $[95] = label;
    $[96] = placeholder;
    $[97] = select;
    $[98] = t26;
  } else {
    hintId = $[94];
    label = $[95];
    placeholder = $[96];
    select = $[97];
    t26 = $[98];
  }
  const hint = t26;
  const replaced = !!field?.hinted || !!said || outer && !!props["aria-errormessage"];
  let t27;
  if ($[105] !== firstBox || $[106] !== nameRef || $[107] !== ref) {
    t27 = (n) => {
      root.current = n;
      delegateFocus(n, firstBox);
      setRef(ref, n);
      nameRef(n);
    };
    $[105] = firstBox;
    $[106] = nameRef;
    $[107] = ref;
    $[108] = t27;
  } else {
    t27 = $[108];
  }
  const t28 = !replaced && hintId;
  const t29 = props["aria-describedby"];
  const t30 = said && errorId;
  let t31;
  if ($[109] !== t28 || $[110] !== t29 || $[111] !== t30) {
    t31 = cn(t28, t29, t30);
    $[109] = t28;
    $[110] = t29;
    $[111] = t30;
    $[112] = t31;
  } else {
    t31 = $[112];
  }
  let t32;
  if ($[113] !== parts.day || $[114] !== parts.month || $[115] !== parts.year || $[116] !== props) {
    t32 = (e_2) => {
      props.onBlur?.(e_2);
      if (!(e_2.relatedTarget instanceof Node && e_2.currentTarget.contains(e_2.relatedTarget)) && (parts.day || parts.month || parts.year)) {
        check();
      }
    };
    $[113] = parts.day;
    $[114] = parts.month;
    $[115] = parts.year;
    $[116] = props;
    $[117] = t32;
  } else {
    t32 = $[117];
  }
  const t33 = disabled && "srp-date-field--disabled";
  let t34;
  if ($[118] !== props.className || $[119] !== t33) {
    t34 = cn("srp-date-field", t33, props.className);
    $[118] = props.className;
    $[119] = t33;
    $[120] = t34;
  } else {
    t34 = $[120];
  }
  const t35 = disabled ? "" : void 0;
  let t36;
  if ($[121] !== L.dateFieldMonth || $[122] !== ariaRequired || $[123] !== base || $[124] !== change || $[125] !== disabled || $[126] !== label || $[127] !== marked || $[128] !== months || $[129] !== onInvalid || $[130] !== onKeyDown || $[131] !== onPaste || $[132] !== order || $[133] !== pad || $[134] !== parts || $[135] !== placeholder || $[136] !== pointAt || $[137] !== props.autoComplete || $[138] !== props.readOnly || $[139] !== props.size || $[140] !== required || $[141] !== select) {
    let t372;
    if ($[143] !== L.dateFieldMonth || $[144] !== ariaRequired || $[145] !== base || $[146] !== change || $[147] !== disabled || $[148] !== label || $[149] !== marked || $[150] !== months || $[151] !== onInvalid || $[152] !== onKeyDown || $[153] !== onPaste || $[154] !== order[0] || $[155] !== pad || $[156] !== parts || $[157] !== placeholder || $[158] !== pointAt || $[159] !== props.autoComplete || $[160] !== props.readOnly || $[161] !== props.size || $[162] !== required || $[163] !== select) {
      t372 = (k_6) => /* @__PURE__ */ React.createElement("div", { key: k_6, className: cn("srp-date-field__part", "srp-date-field__part--" + k_6) }, k_6 === "month" && select ? /* @__PURE__ */ React.createElement(Select, { id: `${base}-${k_6}`, "aria-label": label[k_6], className: "srp-date-field__input srp-date-field__input--select", size: props.size, options: months, placeholder: L.dateFieldMonth, autoComplete: props.autoComplete === "bday" ? "bday-month" : "off", value: parts.month.replace(/^0/, ""), disabled, readOnly: props.readOnly, required: k_6 === order[0] && required, onInvalid: k_6 === order[0] ? onInvalid : void 0, invalid: marked.includes(k_6) || void 0, "aria-required": ariaRequired, "aria-describedby": marked.includes(k_6) ? pointAt : void 0, "aria-errormessage": marked.includes(k_6) ? pointAt : void 0, onChange: (e_3) => change({
        ...parts,
        month: e_3.target.value
      }, "type") }) : /* @__PURE__ */ React.createElement(Input, { id: `${base}-${k_6}`, "aria-label": label[k_6], placeholder: placeholder[k_6], className: "srp-date-field__input", size: props.size, inputMode: "numeric", spellCheck: false, autoComplete: props.autoComplete === "bday" ? `bday-${k_6}` : "off", maxLength: k_6 === "year" ? 4 : 2, value: parts[k_6], disabled, readOnly: props.readOnly, invalid: marked.includes(k_6) || void 0, "aria-required": ariaRequired, "aria-describedby": marked.includes(k_6) ? pointAt : void 0, "aria-errormessage": marked.includes(k_6) ? pointAt : void 0, required: k_6 === order[0] && required, onInvalid: k_6 === order[0] ? onInvalid : void 0, onChange: (e_4) => {
        const next_0 = digits(k_6, e_4.target.value);
        if (next_0 !== parts[k_6]) {
          change({
            ...parts,
            [k_6]: next_0
          }, "type");
        }
      }, onKeyDown: onKeyDown(k_6), onPaste, onBlur: () => pad(k_6) }));
      $[143] = L.dateFieldMonth;
      $[144] = ariaRequired;
      $[145] = base;
      $[146] = change;
      $[147] = disabled;
      $[148] = label;
      $[149] = marked;
      $[150] = months;
      $[151] = onInvalid;
      $[152] = onKeyDown;
      $[153] = onPaste;
      $[154] = order[0];
      $[155] = pad;
      $[156] = parts;
      $[157] = placeholder;
      $[158] = pointAt;
      $[159] = props.autoComplete;
      $[160] = props.readOnly;
      $[161] = props.size;
      $[162] = required;
      $[163] = select;
      $[164] = t372;
    } else {
      t372 = $[164];
    }
    t36 = order.map(t372);
    $[121] = L.dateFieldMonth;
    $[122] = ariaRequired;
    $[123] = base;
    $[124] = change;
    $[125] = disabled;
    $[126] = label;
    $[127] = marked;
    $[128] = months;
    $[129] = onInvalid;
    $[130] = onKeyDown;
    $[131] = onPaste;
    $[132] = order;
    $[133] = pad;
    $[134] = parts;
    $[135] = placeholder;
    $[136] = pointAt;
    $[137] = props.autoComplete;
    $[138] = props.readOnly;
    $[139] = props.size;
    $[140] = required;
    $[141] = select;
    $[142] = t36;
  } else {
    t36 = $[142];
  }
  let t37;
  if ($[165] !== clear || $[166] !== showClear || $[167] !== size) {
    t37 = showClear ? /* @__PURE__ */ React.createElement("div", { className: cn("srp-date-field__clear", "srp-date-field__clear--" + size) }, /* @__PURE__ */ React.createElement(ClearButton, { field: root, onClear: clear })) : null;
    $[165] = clear;
    $[166] = showClear;
    $[167] = size;
    $[168] = t37;
  } else {
    t37 = $[168];
  }
  let t38;
  if ($[169] !== t36 || $[170] !== t37) {
    t38 = /* @__PURE__ */ React.createElement(FieldContext.Provider, { value: null }, t36, t37);
    $[169] = t36;
    $[170] = t37;
    $[171] = t38;
  } else {
    t38 = $[171];
  }
  let t39;
  if ($[172] !== hint || $[173] !== hintId || $[174] !== replaced) {
    t39 = replaced ? null : /* @__PURE__ */ React.createElement("div", { className: "srp-date-field__hint", id: hintId }, hint);
    $[172] = hint;
    $[173] = hintId;
    $[174] = replaced;
    $[175] = t39;
  } else {
    t39 = $[175];
  }
  let t40;
  if ($[176] !== errorId || $[177] !== said) {
    t40 = said ? /* @__PURE__ */ React.createElement("div", { className: "srp-date-field__error" }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.Error, className: "srp-date-field__error-icon" }), /* @__PURE__ */ React.createElement("span", { id: errorId }, said)) : null;
    $[176] = errorId;
    $[177] = said;
    $[178] = t40;
  } else {
    t40 = $[178];
  }
  let t41;
  if ($[179] !== disabled || $[180] !== onInvalid || $[181] !== props.form || $[182] !== props.readOnly) {
    t41 = /* @__PURE__ */ React.createElement("input", { ref: validity, className: "srp-date-field__validity", tabIndex: -1, "aria-hidden": true, defaultValue: "", disabled, readOnly: props.readOnly, form: props.form, onInvalid });
    $[179] = disabled;
    $[180] = onInvalid;
    $[181] = props.form;
    $[182] = props.readOnly;
    $[183] = t41;
  } else {
    t41 = $[183];
  }
  let t42;
  if ($[184] !== disabled || $[185] !== now.value || $[186] !== props.form || $[187] !== props.name) {
    t42 = props.name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name: props.name, form: props.form, value: now.value, disabled }) : null;
    $[184] = disabled;
    $[185] = now.value;
    $[186] = props.form;
    $[187] = props.name;
    $[188] = t42;
  } else {
    t42 = $[188];
  }
  let t43;
  if ($[189] !== labelledBy || $[190] !== rest || $[191] !== t27 || $[192] !== t31 || $[193] !== t32 || $[194] !== t34 || $[195] !== t35 || $[196] !== t38 || $[197] !== t39 || $[198] !== t40 || $[199] !== t41 || $[200] !== t42) {
    t43 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: t27, role: "group", "aria-labelledby": labelledBy, "aria-describedby": t31, onBlur: t32, className: t34, "data-disabled": t35, "data-component": "date-field" }, t38, t39, t40, t41, t42);
    $[189] = labelledBy;
    $[190] = rest;
    $[191] = t27;
    $[192] = t31;
    $[193] = t32;
    $[194] = t34;
    $[195] = t35;
    $[196] = t38;
    $[197] = t39;
    $[198] = t40;
    $[199] = t41;
    $[200] = t42;
    $[201] = t43;
  } else {
    t43 = $[201];
  }
  return t43;
}
function _temp2(k_2, v) {
  return latinDigits(v).replace(/\D/g, "").slice(0, k_2 === "year" ? 4 : 2);
}
function _temp(k) {
  return k === "day" || k === "month" || k === "year";
}
var DateField = /* @__PURE__ */ named("DateField", DateFieldRender);
export {
  DateField
};
//# sourceMappingURL=DateField.js.map
