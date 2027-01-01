"use client";

// src/components/DateField/DateField.tsx
import { c as _c } from "../../internal/memoCache.js";
import { dateFormat } from "../../internal/intl.js";
import * as React from "react";
import { useControlledSwitch } from "../../internal/controllable.js";
import { cn, domId, isInvalid, omit, setRef } from "../../internal/cn.js";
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
  monthInput: 1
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
  const $ = _c(194);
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
  if ($[52] !== box || $[53] !== order || $[54] !== parts) {
    t16 = (k_1) => (e) => {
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
    $[52] = box;
    $[53] = order;
    $[54] = parts;
    $[55] = t16;
  } else {
    t16 = $[55];
  }
  const onKeyDown = t16;
  let t17;
  if ($[56] !== box || $[57] !== change || $[58] !== locale || $[59] !== order || $[60] !== props.readOnly) {
    t17 = (e_0) => {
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
    $[56] = box;
    $[57] = change;
    $[58] = locale;
    $[59] = order;
    $[60] = props.readOnly;
    $[61] = t17;
  } else {
    t17 = $[61];
  }
  const onPaste = t17;
  let t18;
  if ($[62] !== due || $[63] !== invalid || $[64] !== missing || $[65] !== now.at || $[66] !== now.parts || $[67] !== order) {
    t18 = invalid || missing || due ? now.at ?? (now.parts.length ? now.parts : order) : [];
    $[62] = due;
    $[63] = invalid;
    $[64] = missing;
    $[65] = now.at;
    $[66] = now.parts;
    $[67] = order;
    $[68] = t18;
  } else {
    t18 = $[68];
  }
  const marked = t18;
  const digits = _temp2;
  let t19;
  if ($[69] !== parts || $[70] !== props.readOnly) {
    t19 = (k_3) => {
      if (k_3 !== "year" && !props.readOnly && /^[1-9]$/.test(parts[k_3])) {
        setParts({
          ...parts,
          [k_3]: "0" + parts[k_3]
        });
      }
    };
    $[69] = parts;
    $[70] = props.readOnly;
    $[71] = t19;
  } else {
    t19 = $[71];
  }
  const pad = t19;
  const firstWrong = now.at && now.at[0] || null;
  const validity = React.useRef(null);
  let t20;
  if ($[72] !== message) {
    t20 = () => {
      validity.current?.setCustomValidity(message);
    };
    $[72] = message;
    $[73] = t20;
  } else {
    t20 = $[73];
  }
  React.useEffect(t20);
  const waiting = React.useRef(null);
  let check;
  let stopWaiting;
  if ($[74] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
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
    $[74] = check;
    $[75] = stopWaiting;
  } else {
    check = $[74];
    stopWaiting = $[75];
  }
  const pressed = React.useRef(false);
  let t21;
  let t22;
  if ($[76] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t21 = () => {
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
    t22 = [];
    $[76] = t21;
    $[77] = t22;
  } else {
    t21 = $[76];
    t22 = $[77];
  }
  React.useEffect(t21, t22);
  let t23;
  if ($[78] !== box || $[79] !== firstBox || $[80] !== firstWrong || $[81] !== now.problem) {
    t23 = (e_1) => {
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
    $[78] = box;
    $[79] = firstBox;
    $[80] = firstWrong;
    $[81] = now.problem;
    $[82] = t23;
  } else {
    t23 = $[82];
  }
  const onInvalid = t23;
  const errorId = base + "-error";
  const pointAt = said ? errorId : outer ? props["aria-errormessage"] : void 0;
  let t24;
  if ($[83] !== locale) {
    const f_0 = dateFormat(locale, {
      calendar: "gregory",
      month: "long"
    });
    t24 = Array.from({
      length: 12
    }, (_, i_0) => ({
      value: String(i_0 + 1),
      label: f_0.format(new Date(2e3, i_0, 1))
    }));
    $[83] = locale;
    $[84] = t24;
  } else {
    t24 = $[84];
  }
  const months = t24;
  const labelledBy = props["aria-labelledby"] || (props["aria-label"] ? void 0 : fieldLabel);
  let hintId;
  let label;
  let placeholder;
  let select;
  let t25;
  if ($[85] !== L || $[86] !== base || $[87] !== locale || $[88] !== months || $[89] !== order || $[90] !== props.monthInput) {
    label = {
      day: L.dateFieldDay,
      month: L.dateFieldMonth,
      year: L.dateFieldYear
    };
    let t262;
    if ($[96] !== L.dateFieldPlaceholders) {
      t262 = L.dateFieldPlaceholders.split(" ");
      $[96] = L.dateFieldPlaceholders;
      $[97] = t262;
    } else {
      t262 = $[97];
    }
    const [t272, t282, t292] = t262;
    const day = t272 === void 0 ? "" : t272;
    const month = t282 === void 0 ? "" : t282;
    const year = t292 === void 0 ? "" : t292;
    let t302;
    if ($[98] !== day || $[99] !== month || $[100] !== year) {
      t302 = {
        day,
        month,
        year
      };
      $[98] = day;
      $[99] = month;
      $[100] = year;
      $[101] = t302;
    } else {
      t302 = $[101];
    }
    placeholder = t302;
    hintId = base + "-hint";
    select = props.monthInput === "select";
    const sample = {
      day: "27",
      month: select ? months[2]?.label : "03",
      year: "2007"
    };
    t25 = L.dateFieldHint(order.map((k_4, i_1) => i_1 ? label[k_4].toLocaleLowerCase(locale) : label[k_4]).join(", "), order.map((k_5) => sample[k_5]).join("\xA0"));
    $[85] = L;
    $[86] = base;
    $[87] = locale;
    $[88] = months;
    $[89] = order;
    $[90] = props.monthInput;
    $[91] = hintId;
    $[92] = label;
    $[93] = placeholder;
    $[94] = select;
    $[95] = t25;
  } else {
    hintId = $[91];
    label = $[92];
    placeholder = $[93];
    select = $[94];
    t25 = $[95];
  }
  const hint = t25;
  const replaced = !!field?.hinted || !!said || outer && !!props["aria-errormessage"];
  let t26;
  if ($[102] !== firstBox || $[103] !== nameRef || $[104] !== ref) {
    t26 = (n) => {
      root.current = n;
      delegateFocus(n, firstBox);
      setRef(ref, n);
      nameRef(n);
    };
    $[102] = firstBox;
    $[103] = nameRef;
    $[104] = ref;
    $[105] = t26;
  } else {
    t26 = $[105];
  }
  const t27 = !replaced && hintId;
  const t28 = props["aria-describedby"];
  const t29 = said && errorId;
  let t30;
  if ($[106] !== t27 || $[107] !== t28 || $[108] !== t29) {
    t30 = cn(t27, t28, t29);
    $[106] = t27;
    $[107] = t28;
    $[108] = t29;
    $[109] = t30;
  } else {
    t30 = $[109];
  }
  let t31;
  if ($[110] !== parts.day || $[111] !== parts.month || $[112] !== parts.year || $[113] !== props) {
    t31 = (e_2) => {
      props.onBlur?.(e_2);
      if (!(e_2.relatedTarget instanceof Node && e_2.currentTarget.contains(e_2.relatedTarget)) && (parts.day || parts.month || parts.year)) {
        check();
      }
    };
    $[110] = parts.day;
    $[111] = parts.month;
    $[112] = parts.year;
    $[113] = props;
    $[114] = t31;
  } else {
    t31 = $[114];
  }
  const t32 = disabled && "srp-date-field--disabled";
  let t33;
  if ($[115] !== props.className || $[116] !== t32) {
    t33 = cn("srp-date-field", t32, props.className);
    $[115] = props.className;
    $[116] = t32;
    $[117] = t33;
  } else {
    t33 = $[117];
  }
  const t34 = disabled ? "" : void 0;
  let t35;
  if ($[118] !== L.dateFieldMonth || $[119] !== ariaRequired || $[120] !== base || $[121] !== change || $[122] !== disabled || $[123] !== label || $[124] !== marked || $[125] !== months || $[126] !== onInvalid || $[127] !== onKeyDown || $[128] !== onPaste || $[129] !== order || $[130] !== pad || $[131] !== parts || $[132] !== placeholder || $[133] !== pointAt || $[134] !== props.autoComplete || $[135] !== props.readOnly || $[136] !== props.size || $[137] !== required || $[138] !== select) {
    let t362;
    if ($[140] !== L.dateFieldMonth || $[141] !== ariaRequired || $[142] !== base || $[143] !== change || $[144] !== disabled || $[145] !== label || $[146] !== marked || $[147] !== months || $[148] !== onInvalid || $[149] !== onKeyDown || $[150] !== onPaste || $[151] !== order[0] || $[152] !== pad || $[153] !== parts || $[154] !== placeholder || $[155] !== pointAt || $[156] !== props.autoComplete || $[157] !== props.readOnly || $[158] !== props.size || $[159] !== required || $[160] !== select) {
      t362 = (k_6) => /* @__PURE__ */ React.createElement("div", { key: k_6, className: cn("srp-date-field__part", "srp-date-field__part--" + k_6) }, k_6 === "month" && select ? /* @__PURE__ */ React.createElement(Select, { id: `${base}-${k_6}`, "aria-label": label[k_6], className: "srp-date-field__input srp-date-field__input--select", size: props.size, options: months, placeholder: L.dateFieldMonth, autoComplete: props.autoComplete === "bday" ? "bday-month" : "off", value: parts.month.replace(/^0/, ""), disabled, readOnly: props.readOnly, required: k_6 === order[0] && required, onInvalid: k_6 === order[0] ? onInvalid : void 0, invalid: marked.includes(k_6) || void 0, "aria-required": ariaRequired, "aria-describedby": marked.includes(k_6) ? pointAt : void 0, "aria-errormessage": marked.includes(k_6) ? pointAt : void 0, onChange: (e_3) => change({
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
      $[140] = L.dateFieldMonth;
      $[141] = ariaRequired;
      $[142] = base;
      $[143] = change;
      $[144] = disabled;
      $[145] = label;
      $[146] = marked;
      $[147] = months;
      $[148] = onInvalid;
      $[149] = onKeyDown;
      $[150] = onPaste;
      $[151] = order[0];
      $[152] = pad;
      $[153] = parts;
      $[154] = placeholder;
      $[155] = pointAt;
      $[156] = props.autoComplete;
      $[157] = props.readOnly;
      $[158] = props.size;
      $[159] = required;
      $[160] = select;
      $[161] = t362;
    } else {
      t362 = $[161];
    }
    t35 = order.map(t362);
    $[118] = L.dateFieldMonth;
    $[119] = ariaRequired;
    $[120] = base;
    $[121] = change;
    $[122] = disabled;
    $[123] = label;
    $[124] = marked;
    $[125] = months;
    $[126] = onInvalid;
    $[127] = onKeyDown;
    $[128] = onPaste;
    $[129] = order;
    $[130] = pad;
    $[131] = parts;
    $[132] = placeholder;
    $[133] = pointAt;
    $[134] = props.autoComplete;
    $[135] = props.readOnly;
    $[136] = props.size;
    $[137] = required;
    $[138] = select;
    $[139] = t35;
  } else {
    t35 = $[139];
  }
  let t36;
  if ($[162] !== t35) {
    t36 = /* @__PURE__ */ React.createElement(FieldContext.Provider, { value: null }, t35);
    $[162] = t35;
    $[163] = t36;
  } else {
    t36 = $[163];
  }
  let t37;
  if ($[164] !== hint || $[165] !== hintId || $[166] !== replaced) {
    t37 = replaced ? null : /* @__PURE__ */ React.createElement("div", { className: "srp-date-field__hint", id: hintId }, hint);
    $[164] = hint;
    $[165] = hintId;
    $[166] = replaced;
    $[167] = t37;
  } else {
    t37 = $[167];
  }
  let t38;
  if ($[168] !== errorId || $[169] !== said) {
    t38 = said ? /* @__PURE__ */ React.createElement("div", { className: "srp-date-field__error" }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.Error, className: "srp-date-field__error-icon" }), /* @__PURE__ */ React.createElement("span", { id: errorId }, said)) : null;
    $[168] = errorId;
    $[169] = said;
    $[170] = t38;
  } else {
    t38 = $[170];
  }
  let t39;
  if ($[171] !== disabled || $[172] !== onInvalid || $[173] !== props.form || $[174] !== props.readOnly) {
    t39 = /* @__PURE__ */ React.createElement("input", { ref: validity, className: "srp-date-field__validity", tabIndex: -1, "aria-hidden": true, defaultValue: "", disabled, readOnly: props.readOnly, form: props.form, onInvalid });
    $[171] = disabled;
    $[172] = onInvalid;
    $[173] = props.form;
    $[174] = props.readOnly;
    $[175] = t39;
  } else {
    t39 = $[175];
  }
  let t40;
  if ($[176] !== disabled || $[177] !== now.value || $[178] !== props.form || $[179] !== props.name) {
    t40 = props.name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name: props.name, form: props.form, value: now.value, disabled }) : null;
    $[176] = disabled;
    $[177] = now.value;
    $[178] = props.form;
    $[179] = props.name;
    $[180] = t40;
  } else {
    t40 = $[180];
  }
  let t41;
  if ($[181] !== labelledBy || $[182] !== rest || $[183] !== t26 || $[184] !== t30 || $[185] !== t31 || $[186] !== t33 || $[187] !== t34 || $[188] !== t36 || $[189] !== t37 || $[190] !== t38 || $[191] !== t39 || $[192] !== t40) {
    t41 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: t26, role: "group", "aria-labelledby": labelledBy, "aria-describedby": t30, onBlur: t31, className: t33, "data-disabled": t34, "data-component": "date-field" }, t36, t37, t38, t39, t40);
    $[181] = labelledBy;
    $[182] = rest;
    $[183] = t26;
    $[184] = t30;
    $[185] = t31;
    $[186] = t33;
    $[187] = t34;
    $[188] = t36;
    $[189] = t37;
    $[190] = t38;
    $[191] = t39;
    $[192] = t40;
    $[193] = t41;
  } else {
    t41 = $[193];
  }
  return t41;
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
