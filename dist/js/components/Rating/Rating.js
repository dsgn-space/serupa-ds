"use client";

// src/components/Rating/Rating.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useMergedRef, cn, domId, oneOf, SIZES, useIsoLayoutEffect } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { displayNumber } from "../../internal/numbers.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { useFieldsetDisabled } from "../../internal/useFieldsetDisabled.js";
import { useServerStyles } from "../../internal/serverStyles.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { FieldContext, useFieldControl } from "../../internal/field.js";
import { delegateFocus, useAutoFocus } from "../../internal/focus.js";
import { en as words } from "./labels.js";
import { isRtl } from "../../internal/position.js";
var STAR = "m233-120 65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Z";
var Star = () => {
  const $ = _c(1);
  let t0;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t0 = /* @__PURE__ */ React.createElement("svg", { width: "1em", height: "1em", viewBox: "0 -960 960 960", "aria-hidden": true, focusable: "false" }, /* @__PURE__ */ React.createElement("path", { d: STAR }));
    $[0] = t0;
  } else {
    t0 = $[0];
  }
  return t0;
};
var round = (n, by) => Math.round(n / by) * by;
function RatingRender(t0) {
  const $ = _c(88);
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
  const fieldLabel = React.useContext(FieldContext)?.labelId;
  let allowHalf;
  let autoFocus;
  let className;
  let clearable;
  let defaultValue;
  let disabled;
  let form;
  let invalid;
  let maxIn;
  let name;
  let onKeyDown;
  let onPointerLeave;
  let onValueChange;
  let readOnly;
  let required;
  let rest;
  let sizeIn;
  let valueIn;
  if ($[3] !== props) {
    ({
      invalid,
      value: valueIn,
      defaultValue,
      onValueChange,
      max: maxIn,
      allowHalf,
      clearable,
      readOnly,
      disabled,
      name,
      form,
      required,
      size: sizeIn,
      className,
      onKeyDown,
      onPointerLeave,
      autoFocus,
      ...rest
    } = props);
    $[3] = props;
    $[4] = allowHalf;
    $[5] = autoFocus;
    $[6] = className;
    $[7] = clearable;
    $[8] = defaultValue;
    $[9] = disabled;
    $[10] = form;
    $[11] = invalid;
    $[12] = maxIn;
    $[13] = name;
    $[14] = onKeyDown;
    $[15] = onPointerLeave;
    $[16] = onValueChange;
    $[17] = readOnly;
    $[18] = required;
    $[19] = rest;
    $[20] = sizeIn;
    $[21] = valueIn;
  } else {
    allowHalf = $[4];
    autoFocus = $[5];
    className = $[6];
    clearable = $[7];
    defaultValue = $[8];
    disabled = $[9];
    form = $[10];
    invalid = $[11];
    maxIn = $[12];
    name = $[13];
    onKeyDown = $[14];
    onPointerLeave = $[15];
    onValueChange = $[16];
    readOnly = $[17];
    required = $[18];
    rest = $[19];
    sizeIn = $[20];
    valueIn = $[21];
  }
  const nameRef = useNameCheck("Rating", NAME_HOW.group);
  const sds = useSettings(words);
  const locale = useLocale();
  const size = oneOf(SIZES, sizeIn, "md");
  let t1;
  if ($[22] !== maxIn) {
    t1 = typeof maxIn === "number" && maxIn >= 1 && Number.isFinite(maxIn) ? Math.min(20, Math.floor(maxIn)) : 5;
    $[22] = maxIn;
    $[23] = t1;
  } else {
    t1 = $[23];
  }
  const max = t1;
  const step = allowHalf ? 0.5 : 1;
  let t2;
  if ($[24] !== max) {
    t2 = (v) => {
      const n = typeof v === "string" && v.trim() ? Number(v) : v;
      return typeof n === "number" && isFinite(n) && n > 0 ? Math.min(max, n) : null;
    };
    $[24] = max;
    $[25] = t2;
  } else {
    t2 = $[25];
  }
  const fit = t2;
  const [chosen, setOwn, controlled] = useControllable(valueIn, fit(defaultValue), "Rating", "value");
  const value = fit(chosen);
  const [hover, setHover] = React.useState(null);
  const root = React.useRef(null);
  const auto = domId("srp-rating", React.useId());
  let t3;
  if ($[26] !== controlled || $[27] !== defaultValue || $[28] !== fit || $[29] !== setOwn) {
    t3 = () => {
      if (!controlled) {
        setOwn(fit(defaultValue));
      }
    };
    $[26] = controlled;
    $[27] = defaultValue;
    $[28] = fit;
    $[29] = setOwn;
    $[30] = t3;
  } else {
    t3 = $[30];
  }
  useFormReset(root, t3, form);
  const inDisabledFieldset = useFieldsetDisabled(root);
  const off = !!disabled || inDisabledFieldset;
  const readOnlyNow = !!readOnly && !disabled;
  if (off && hover != null) {
    setHover(null);
  }
  const live = React.useRef(value);
  let t4;
  let t5;
  if ($[31] !== value) {
    t4 = () => {
      live.current = value;
    };
    t5 = [value];
    $[31] = value;
    $[32] = t4;
    $[33] = t5;
  } else {
    t4 = $[32];
    t5 = $[33];
  }
  useIsoLayoutEffect(t4, t5);
  let t6;
  if ($[34] !== controlled || $[35] !== onValueChange || $[36] !== setOwn) {
    t6 = (n_0) => {
      if (n_0 === live.current) {
        return;
      }
      if (!controlled) {
        live.current = n_0;
        setOwn(n_0);
      }
      if (onValueChange) {
        onValueChange(n_0);
      }
    };
    $[34] = controlled;
    $[35] = onValueChange;
    $[36] = setOwn;
    $[37] = t6;
  } else {
    t6 = $[37];
  }
  const set = t6;
  const picked = value == null ? null : round(value, step);
  const shown = readOnlyNow || off ? value : hover ?? picked;
  const stars = Array.from({
    length: max
  }, (_, i) => {
    const share = shown == null ? 0 : Math.min(1, Math.max(0, shown - i));
    return {
      i,
      fill: Math.round(share * 100) + "%"
    };
  });
  const box = _temp;
  const styled = useServerStyles();
  let t7;
  if ($[38] !== nameRef || $[39] !== styled) {
    t7 = (n_1) => {
      root.current = n_1;
      delegateFocus(n_1, () => n_1 && (n_1.querySelector("input:checked:enabled") || n_1.querySelector("input:enabled")));
      nameRef(n_1);
      styled(n_1);
    };
    $[38] = nameRef;
    $[39] = styled;
    $[40] = t7;
  } else {
    t7 = $[40];
  }
  const ref2 = useMergedRef(ref, t7);
  let t8;
  if ($[41] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t8 = () => root.current;
    $[41] = t8;
  } else {
    t8 = $[41];
  }
  useAutoFocus(autoFocus, t8);
  const t9 = "srp-rating--size-" + size;
  const t10 = readOnlyNow && "srp-rating--readonly";
  const t11 = off && "srp-rating--disabled";
  let t12;
  if ($[42] !== className || $[43] !== t10 || $[44] !== t11 || $[45] !== t9) {
    t12 = cn("srp-rating", t9, t10, t11, className);
    $[42] = className;
    $[43] = t10;
    $[44] = t11;
    $[45] = t9;
    $[46] = t12;
  } else {
    t12 = $[46];
  }
  const classes = t12;
  if (readOnlyNow) {
    const said = value == null ? 0 : Math.round(value * 10) / 10;
    let t132;
    if ($[47] !== locale || $[48] !== max || $[49] !== rest || $[50] !== said || $[51] !== sds.labels) {
      t132 = rest["aria-label"] ? rest["aria-label"] + ", " + sds.labels.ratingValue(said, max, displayNumber(said, locale), displayNumber(max, locale)) : sds.labels.ratingValue(said, max, displayNumber(said, locale), displayNumber(max, locale));
      $[47] = locale;
      $[48] = max;
      $[49] = rest;
      $[50] = said;
      $[51] = sds.labels;
      $[52] = t132;
    } else {
      t132 = $[52];
    }
    let t142;
    if ($[53] !== form || $[54] !== name || $[55] !== value) {
      t142 = name && value != null ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name, form, value }) : null;
      $[53] = form;
      $[54] = name;
      $[55] = value;
      $[56] = t142;
    } else {
      t142 = $[56];
    }
    return /* @__PURE__ */ React.createElement("div", { ...rest, ref: ref2, role: "img", "aria-label": t132, className: classes, "data-readonly": "", "data-disabled": off ? "" : void 0, "data-component": "rating", "data-size": size }, stars.map((s) => box(null, s.i, s.fill)), t142);
  }
  const startHalf = _temp2;
  const radios = (i_1) => {
    const choices = allowHalf ? [i_1 + 0.5, i_1 + 1] : [i_1 + 1];
    return choices.map((v_0) => {
      const whole = v_0 === i_1 + 1;
      const split = allowHalf && whole;
      return /* @__PURE__ */ React.createElement("input", { key: v_0, type: "radio", className: cn("srp-rating__choice", allowHalf && !whole && "srp-rating__choice--half"), name: name || auto, form, value: v_0, checked: picked === v_0, disabled, required, "aria-label": sds.labels.ratingStars(v_0, displayNumber(v_0, locale)), onChange: held, "data-star": i_1, onPointerMove: split ? (e) => {
        if (!off && e.pointerType !== "touch") {
          setHover(e.clientX && startHalf(e.currentTarget, e.clientX) ? i_1 + 0.5 : v_0);
        }
      } : void 0, onPointerEnter: split ? void 0 : (e_0) => {
        if (!off && e_0.pointerType !== "touch") {
          setHover(v_0);
        }
      } });
    });
  };
  const held = _temp3;
  const t13 = "radiogroup";
  const t14 = rest["aria-labelledby"] || (rest["aria-label"] ? void 0 : fieldLabel);
  const t15 = invalid || void 0;
  const t16 = off || void 0;
  const t17 = required || rest["aria-required"] === true || rest["aria-required"] === "true" || void 0;
  const t18 = off ? "" : void 0;
  const t19 = "rating";
  let t20;
  if ($[57] !== onPointerLeave) {
    t20 = (e_1) => {
      if (onPointerLeave) {
        onPointerLeave(e_1);
      }
      setHover(null);
    };
    $[57] = onPointerLeave;
    $[58] = t20;
  } else {
    t20 = $[58];
  }
  let t21;
  if ($[59] !== allowHalf || $[60] !== set) {
    t21 = (e_2) => {
      const t_0 = e_2.target;
      const i_2 = Number(t_0.dataset.star);
      if (t_0.type !== "radio" || !Number.isFinite(i_2)) {
        return;
      }
      const v_1 = Number(t_0.value);
      const split_0 = allowHalf && v_1 === i_2 + 1;
      if (!split_0 || !(e_2.nativeEvent.detail > 0)) {
        set(v_1);
      }
    };
    $[59] = allowHalf;
    $[60] = set;
    $[61] = t21;
  } else {
    t21 = $[61];
  }
  let t22;
  if ($[62] !== allowHalf || $[63] !== clearable || $[64] !== rest || $[65] !== set || $[66] !== step) {
    t22 = (e_3) => {
      if (rest.onClick) {
        rest.onClick(e_3);
      }
      const t_1 = e_3.target;
      const i_3 = Number(t_1.dataset.star);
      if (t_1.type !== "radio" || !Number.isFinite(i_3)) {
        return;
      }
      const v_2 = Number(t_1.value);
      const whole_0 = v_2 === i_3 + 1;
      const split_1 = allowHalf && whole_0;
      const pointer = e_3.detail > 0;
      const want = split_1 && pointer && startHalf(t_1, e_3.clientX) ? i_3 + 0.5 : v_2;
      const now = live.current == null ? null : round(live.current, step);
      if (clearable && now === want) {
        set(null);
      } else {
        if (split_1 && pointer) {
          set(want);
        }
      }
      if (want !== v_2) {
        const half = t_1.previousElementSibling;
        if (half) {
          half.focus();
        }
      }
    };
    $[62] = allowHalf;
    $[63] = clearable;
    $[64] = rest;
    $[65] = set;
    $[66] = step;
    $[67] = t22;
  } else {
    t22 = $[67];
  }
  let t23;
  if ($[68] !== clearable || $[69] !== off || $[70] !== onKeyDown || $[71] !== set) {
    t23 = (e_4) => {
      if (onKeyDown) {
        onKeyDown(e_4);
      }
      if (!e_4.defaultPrevented && clearable && !off && (e_4.key === "Backspace" || e_4.key === "Delete" || e_4.key === " " && e_4.target.checked)) {
        e_4.preventDefault();
        set(null);
      }
    };
    $[68] = clearable;
    $[69] = off;
    $[70] = onKeyDown;
    $[71] = set;
    $[72] = t23;
  } else {
    t23 = $[72];
  }
  const t24 = stars.map((s_0) => box(radios(s_0.i), s_0.i, s_0.fill));
  let t25;
  if ($[73] !== classes || $[74] !== ref2 || $[75] !== rest || $[76] !== size || $[77] !== t14 || $[78] !== t15 || $[79] !== t16 || $[80] !== t17 || $[81] !== t18 || $[82] !== t20 || $[83] !== t21 || $[84] !== t22 || $[85] !== t23 || $[86] !== t24) {
    t25 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: ref2, role: t13, "aria-labelledby": t14, "aria-invalid": t15, "aria-disabled": t16, "aria-required": t17, className: classes, "data-disabled": t18, "data-component": t19, "data-size": size, onPointerLeave: t20, onChange: t21, onClick: t22, onKeyDown: t23 }, t24);
    $[73] = classes;
    $[74] = ref2;
    $[75] = rest;
    $[76] = size;
    $[77] = t14;
    $[78] = t15;
    $[79] = t16;
    $[80] = t17;
    $[81] = t18;
    $[82] = t20;
    $[83] = t21;
    $[84] = t22;
    $[85] = t23;
    $[86] = t24;
    $[87] = t25;
  } else {
    t25 = $[87];
  }
  return t25;
}
function _temp3() {
}
function _temp2(t, clientX) {
  const r = (t.parentElement || t).getBoundingClientRect();
  const x = clientX - r.left;
  return isRtl(t) ? x > r.width / 2 : x < r.width / 2;
}
function _temp(children, i_0, fill) {
  return /* @__PURE__ */ React.createElement("span", { key: i_0, className: "srp-rating__star", style: {
    "--srp-rating-share": fill
  } }, /* @__PURE__ */ React.createElement("span", { className: "srp-rating__empty" }, /* @__PURE__ */ React.createElement(Star, null)), /* @__PURE__ */ React.createElement("span", { className: "srp-rating__fill" }, /* @__PURE__ */ React.createElement(Star, null)), children);
}
var Rating = /* @__PURE__ */ named("Rating", RatingRender);
export {
  Rating
};
//# sourceMappingURL=Rating.js.map
