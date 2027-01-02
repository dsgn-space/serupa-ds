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
import { useHandleDrag } from "../../internal/handleDrag.js";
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
  const $ = _c(106);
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
  let onPointerDown;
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
      onPointerDown,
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
    $[15] = onPointerDown;
    $[16] = onPointerLeave;
    $[17] = onValueChange;
    $[18] = readOnly;
    $[19] = required;
    $[20] = rest;
    $[21] = sizeIn;
    $[22] = valueIn;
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
    onPointerDown = $[15];
    onPointerLeave = $[16];
    onValueChange = $[17];
    readOnly = $[18];
    required = $[19];
    rest = $[20];
    sizeIn = $[21];
    valueIn = $[22];
  }
  const nameRef = useNameCheck("Rating", NAME_HOW.group);
  const sds = useSettings(words);
  const locale = useLocale();
  const size = oneOf(SIZES, sizeIn, "md");
  let t1;
  if ($[23] !== maxIn) {
    t1 = typeof maxIn === "number" && maxIn >= 1 && Number.isFinite(maxIn) ? Math.min(20, Math.floor(maxIn)) : 5;
    $[23] = maxIn;
    $[24] = t1;
  } else {
    t1 = $[24];
  }
  const max = t1;
  const step = allowHalf ? 0.5 : 1;
  let t2;
  if ($[25] !== max) {
    t2 = (v) => {
      const n = typeof v === "string" && v.trim() ? Number(v) : v;
      return typeof n === "number" && isFinite(n) && n > 0 ? Math.min(max, n) : null;
    };
    $[25] = max;
    $[26] = t2;
  } else {
    t2 = $[26];
  }
  const fit = t2;
  const [chosen, setOwn, controlled] = useControllable(valueIn, fit(defaultValue), "Rating", "value");
  const value = fit(chosen);
  const [hover, setHover] = React.useState(null);
  const root = React.useRef(null);
  const auto = domId("srp-rating", React.useId());
  let t3;
  if ($[27] !== controlled || $[28] !== defaultValue || $[29] !== fit || $[30] !== setOwn) {
    t3 = () => {
      if (!controlled) {
        setOwn(fit(defaultValue));
      }
    };
    $[27] = controlled;
    $[28] = defaultValue;
    $[29] = fit;
    $[30] = setOwn;
    $[31] = t3;
  } else {
    t3 = $[31];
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
  if ($[32] !== value) {
    t4 = () => {
      live.current = value;
    };
    t5 = [value];
    $[32] = value;
    $[33] = t4;
    $[34] = t5;
  } else {
    t4 = $[33];
    t5 = $[34];
  }
  useIsoLayoutEffect(t4, t5);
  let t6;
  if ($[35] !== controlled || $[36] !== onValueChange || $[37] !== setOwn) {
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
    $[35] = controlled;
    $[36] = onValueChange;
    $[37] = setOwn;
    $[38] = t6;
  } else {
    t6 = $[38];
  }
  const set = t6;
  const {
    begin,
    pointerRef,
    cancel
  } = useHandleDrag();
  let t7;
  let t8;
  if ($[39] !== cancel || $[40] !== off) {
    t7 = () => {
      if (off) {
        cancel();
      }
    };
    t8 = [off, cancel];
    $[39] = cancel;
    $[40] = off;
    $[41] = t7;
    $[42] = t8;
  } else {
    t7 = $[41];
    t8 = $[42];
  }
  React.useEffect(t7, t8);
  let t9;
  if ($[43] !== allowHalf || $[44] !== step) {
    t9 = (p) => {
      const el = root.current;
      const all = el ? [...el.querySelectorAll(".srp-rating__star")].map(_temp) : [];
      const flip = !!el && isRtl(el);
      let n_1 = step;
      all.forEach((b, i) => {
        const along = flip ? b.right - p.x : p.x - b.left;
        if (along >= 0) {
          n_1 = i + (allowHalf && along < b.width / 2 ? 0.5 : 1);
        }
      });
      return n_1;
    };
    $[43] = allowHalf;
    $[44] = step;
    $[45] = t9;
  } else {
    t9 = $[45];
  }
  const under = t9;
  let t10;
  if ($[46] !== begin || $[47] !== off || $[48] !== set || $[49] !== under) {
    t10 = (e) => {
      const el_0 = root.current;
      if (!el_0 || off || e.button !== 0 || !e.isPrimary) {
        return;
      }
      begin("star", e, el_0, {
        axis: "x",
        scroll: _temp2,
        place: (p_0) => setHover(under(p_0)),
        end: (p_1, dropped) => {
          setHover(null);
          if (dropped) {
            return;
          }
          const n_2 = under(p_1);
          set(n_2);
          const input = el_0.querySelector(`input[value="${n_2}"]`);
          if (input) {
            input.focus({
              preventScroll: true
            });
          }
        }
      });
    };
    $[46] = begin;
    $[47] = off;
    $[48] = set;
    $[49] = under;
    $[50] = t10;
  } else {
    t10 = $[50];
  }
  const slide = t10;
  const picked = value == null ? null : round(value, step);
  const shown = readOnlyNow || off ? value : hover ?? picked;
  const stars = Array.from({
    length: max
  }, (_, i_0) => {
    const share = shown == null ? 0 : Math.min(1, Math.max(0, shown - i_0));
    return {
      i: i_0,
      fill: Math.round(share * 100) + "%"
    };
  });
  const box = _temp3;
  const styled = useServerStyles();
  let t11;
  if ($[51] !== nameRef || $[52] !== styled) {
    t11 = (n_3) => {
      root.current = n_3;
      delegateFocus(n_3, () => n_3 && (n_3.querySelector("input:checked:enabled") || n_3.querySelector("input:enabled")));
      nameRef(n_3);
      styled(n_3);
    };
    $[51] = nameRef;
    $[52] = styled;
    $[53] = t11;
  } else {
    t11 = $[53];
  }
  const ref2 = useMergedRef(ref, t11);
  let t12;
  if ($[54] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t12 = () => root.current;
    $[54] = t12;
  } else {
    t12 = $[54];
  }
  useAutoFocus(autoFocus, t12);
  const t13 = "srp-rating--size-" + size;
  const t14 = readOnlyNow && "srp-rating--readonly";
  const t15 = off && "srp-rating--disabled";
  let t16;
  if ($[55] !== className || $[56] !== t13 || $[57] !== t14 || $[58] !== t15) {
    t16 = cn("srp-rating", t13, t14, t15, className);
    $[55] = className;
    $[56] = t13;
    $[57] = t14;
    $[58] = t15;
    $[59] = t16;
  } else {
    t16 = $[59];
  }
  const classes = t16;
  if (readOnlyNow) {
    const said = value == null ? 0 : Math.round(value * 10) / 10;
    let t172;
    if ($[60] !== locale || $[61] !== max || $[62] !== rest || $[63] !== said || $[64] !== sds.labels) {
      t172 = rest["aria-label"] ? rest["aria-label"] + ", " + sds.labels.ratingValue(said, max, displayNumber(said, locale), displayNumber(max, locale)) : sds.labels.ratingValue(said, max, displayNumber(said, locale), displayNumber(max, locale));
      $[60] = locale;
      $[61] = max;
      $[62] = rest;
      $[63] = said;
      $[64] = sds.labels;
      $[65] = t172;
    } else {
      t172 = $[65];
    }
    let t182;
    if ($[66] !== form || $[67] !== name || $[68] !== value) {
      t182 = name && value != null ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name, form, value }) : null;
      $[66] = form;
      $[67] = name;
      $[68] = value;
      $[69] = t182;
    } else {
      t182 = $[69];
    }
    return /* @__PURE__ */ React.createElement("div", { ...rest, ref: ref2, role: "img", "aria-label": t172, className: classes, "data-readonly": "", "data-disabled": off ? "" : void 0, "data-component": "rating", "data-size": size }, stars.map((s_0) => box(null, s_0.i, s_0.fill)), t182);
  }
  const startHalf = _temp4;
  const radios = (i_2) => {
    const choices = allowHalf ? [i_2 + 0.5, i_2 + 1] : [i_2 + 1];
    return choices.map((v_0) => {
      const whole = v_0 === i_2 + 1;
      const split = allowHalf && whole;
      return /* @__PURE__ */ React.createElement("input", { key: v_0, type: "radio", className: cn("srp-rating__choice", allowHalf && !whole && "srp-rating__choice--half"), name: name || auto, form, value: v_0, checked: picked === v_0, disabled, required, "aria-label": sds.labels.ratingStars(v_0, displayNumber(v_0, locale)), onChange: held, "data-star": i_2, onPointerMove: split ? (e_0) => {
        if (!off && e_0.pointerType !== "touch") {
          setHover(e_0.clientX && startHalf(e_0.currentTarget, e_0.clientX) ? i_2 + 0.5 : v_0);
        }
      } : void 0, onPointerEnter: split ? void 0 : (e_1) => {
        if (!off && e_1.pointerType !== "touch") {
          setHover(v_0);
        }
      } });
    });
  };
  const held = _temp5;
  const t17 = "radiogroup";
  const t18 = rest["aria-labelledby"] || (rest["aria-label"] ? void 0 : fieldLabel);
  const t19 = invalid || void 0;
  const t20 = off || void 0;
  const t21 = required || rest["aria-required"] === true || rest["aria-required"] === "true" || void 0;
  const t22 = off ? "" : void 0;
  const t23 = "rating";
  let t24;
  if ($[70] !== onPointerDown || $[71] !== slide) {
    t24 = (e_2) => {
      if (onPointerDown) {
        onPointerDown(e_2);
      }
      if (!e_2.defaultPrevented) {
        slide(e_2);
      }
    };
    $[70] = onPointerDown;
    $[71] = slide;
    $[72] = t24;
  } else {
    t24 = $[72];
  }
  let t25;
  if ($[73] !== onPointerLeave || $[74] !== pointerRef) {
    t25 = (e_3) => {
      if (onPointerLeave) {
        onPointerLeave(e_3);
      }
      if (!pointerRef.current?.moved) {
        setHover(null);
      }
    };
    $[73] = onPointerLeave;
    $[74] = pointerRef;
    $[75] = t25;
  } else {
    t25 = $[75];
  }
  let t26;
  if ($[76] !== allowHalf || $[77] !== set) {
    t26 = (e_4) => {
      const t_0 = e_4.target;
      const i_3 = Number(t_0.dataset.star);
      if (t_0.type !== "radio" || !Number.isFinite(i_3)) {
        return;
      }
      const v_1 = Number(t_0.value);
      const split_0 = allowHalf && v_1 === i_3 + 1;
      if (!split_0 || !(e_4.nativeEvent.detail > 0)) {
        set(v_1);
      }
    };
    $[76] = allowHalf;
    $[77] = set;
    $[78] = t26;
  } else {
    t26 = $[78];
  }
  let t27;
  if ($[79] !== allowHalf || $[80] !== clearable || $[81] !== rest || $[82] !== set || $[83] !== step) {
    t27 = (e_5) => {
      if (rest.onClick) {
        rest.onClick(e_5);
      }
      const t_1 = e_5.target;
      const i_4 = Number(t_1.dataset.star);
      if (t_1.type !== "radio" || !Number.isFinite(i_4)) {
        return;
      }
      const v_2 = Number(t_1.value);
      const whole_0 = v_2 === i_4 + 1;
      const split_1 = allowHalf && whole_0;
      const pointer = e_5.detail > 0;
      const want = split_1 && pointer && startHalf(t_1, e_5.clientX) ? i_4 + 0.5 : v_2;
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
    $[79] = allowHalf;
    $[80] = clearable;
    $[81] = rest;
    $[82] = set;
    $[83] = step;
    $[84] = t27;
  } else {
    t27 = $[84];
  }
  let t28;
  if ($[85] !== clearable || $[86] !== off || $[87] !== onKeyDown || $[88] !== set) {
    t28 = (e_6) => {
      if (onKeyDown) {
        onKeyDown(e_6);
      }
      if (!e_6.defaultPrevented && clearable && !off && (e_6.key === "Backspace" || e_6.key === "Delete" || e_6.key === " " && e_6.target.checked)) {
        e_6.preventDefault();
        set(null);
      }
    };
    $[85] = clearable;
    $[86] = off;
    $[87] = onKeyDown;
    $[88] = set;
    $[89] = t28;
  } else {
    t28 = $[89];
  }
  const t29 = stars.map((s_1) => box(radios(s_1.i), s_1.i, s_1.fill));
  let t30;
  if ($[90] !== classes || $[91] !== ref2 || $[92] !== rest || $[93] !== size || $[94] !== t18 || $[95] !== t19 || $[96] !== t20 || $[97] !== t21 || $[98] !== t22 || $[99] !== t24 || $[100] !== t25 || $[101] !== t26 || $[102] !== t27 || $[103] !== t28 || $[104] !== t29) {
    t30 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: ref2, role: t17, "aria-labelledby": t18, "aria-invalid": t19, "aria-disabled": t20, "aria-required": t21, className: classes, "data-disabled": t22, "data-component": t23, "data-size": size, onPointerDown: t24, onPointerLeave: t25, onChange: t26, onClick: t27, onKeyDown: t28 }, t29);
    $[90] = classes;
    $[91] = ref2;
    $[92] = rest;
    $[93] = size;
    $[94] = t18;
    $[95] = t19;
    $[96] = t20;
    $[97] = t21;
    $[98] = t22;
    $[99] = t24;
    $[100] = t25;
    $[101] = t26;
    $[102] = t27;
    $[103] = t28;
    $[104] = t29;
    $[105] = t30;
  } else {
    t30 = $[105];
  }
  return t30;
}
function _temp5() {
}
function _temp4(t, clientX) {
  const r = (t.parentElement || t).getBoundingClientRect();
  const x = clientX - r.left;
  return isRtl(t) ? x > r.width / 2 : x < r.width / 2;
}
function _temp3(children, i_1, fill) {
  return /* @__PURE__ */ React.createElement("span", { key: i_1, className: "srp-rating__star", style: {
    "--srp-rating-share": fill
  } }, /* @__PURE__ */ React.createElement("span", { className: "srp-rating__empty" }, /* @__PURE__ */ React.createElement(Star, null)), /* @__PURE__ */ React.createElement("span", { className: "srp-rating__fill" }, /* @__PURE__ */ React.createElement(Star, null)), children);
}
function _temp2() {
  return false;
}
function _temp(s) {
  return s.getBoundingClientRect();
}
var Rating = /* @__PURE__ */ named("Rating", RatingRender);
export {
  Rating
};
//# sourceMappingURL=Rating.js.map
