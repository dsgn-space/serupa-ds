"use client";

// src/components/SegmentedControl/SegmentedControl.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useControlSize } from "../../internal/controlSize.js";
import { cn, isInvalid, omit, useMergedRef, useIsoLayoutEffect } from "../../internal/cn.js";
import { asIcon } from "../Icon/asIcon.js";
import { named } from "../../internal/component.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { lastInputKeyboard, listenForInput } from "../../internal/lastInput.js";
import { useFieldLabel } from "../../internal/fieldLabel.js";
import { FieldContext, useFieldControl } from "../../internal/field.js";
import { delegateFocus, useAutoFocus } from "../../internal/focus.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { reflow } from "../../internal/reflow.js";
import { isRtl } from "../../internal/position.js";
var OWN = {
  options: 1,
  value: 1,
  defaultValue: 1,
  onValueChange: 1,
  size: 1,
  fullWidth: 1,
  disabled: 1,
  name: 1,
  form: 1,
  invalid: 1,
  required: 1,
  readOnly: 1,
  "aria-invalid": 1,
  "aria-required": 1,
  "aria-readonly": 1,
  autoFocus: 1,
  className: 1
};
function SegmentedControlRender(t0) {
  const $ = _c(61);
  const {
    ref,
    ...t1
  } = t0;
  let props = t1;
  const nameRef = useNameCheck("SegmentedControl", NAME_HOW.group);
  const field = React.useContext(FieldContext);
  const marked = !!props.invalid && !(field && field.invalid);
  props = useFieldControl(props);
  const rest = omit(props, OWN);
  const options = props.options || [];
  const disabled = !!props.disabled;
  const invalid = isInvalid(props.invalid, props["aria-invalid"]);
  const truthy = _temp;
  const readOnly = !disabled && (!!props.readOnly || truthy(props["aria-readonly"]));
  const required = !!props.required || truthy(props["aria-required"]);
  let t2;
  if ($[0] !== disabled) {
    t2 = (o) => !o.disabled && !disabled;
    $[0] = disabled;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const usable = options.filter(t2);
  const [value, setOwn, controlled] = useControllable(props.value, props.defaultValue ?? (options.find(_temp2) || {}).value, "SegmentedControl", "value");
  const live = React.useRef(value);
  let t3;
  let t4;
  if ($[2] !== value) {
    t3 = () => {
      live.current = value;
    };
    t4 = [value];
    $[2] = value;
    $[3] = t3;
    $[4] = t4;
  } else {
    t3 = $[3];
    t4 = $[4];
  }
  useIsoLayoutEffect(t3, t4);
  const root = React.useRef(null);
  useFormReset(root, () => {
    if (!controlled) {
      setOwn(props.defaultValue ?? (options.find(_temp3) || {}).value);
    }
  }, props.form);
  let t5;
  if ($[5] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t5 = /* @__PURE__ */ Object.create(null);
    $[5] = t5;
  } else {
    t5 = $[5];
  }
  const buttons = React.useRef(t5);
  const [box, setBox] = React.useState(null);
  const sized = useControlSize(props.size);
  const size = sized === "sm" || sized === "lg" ? sized : "md";
  const fieldLabel = useFieldLabel(props.id);
  let t6;
  if ($[6] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t6 = () => root.current && root.current.querySelector('[role=radio][tabindex="0"]');
    $[6] = t6;
  } else {
    t6 = $[6];
  }
  const tabStop = t6;
  useAutoFocus(props.autoFocus, tabStop);
  const choose = (v, focus) => {
    if (focus) {
      const b = buttons.current[v];
      if (b) {
        b.focus();
      }
    }
    if (v === live.current || readOnly) {
      return;
    }
    if (!controlled) {
      live.current = v;
      setOwn(v);
    }
    if (props.onValueChange) {
      props.onValueChange(v);
    }
  };
  const [cut, setCut] = React.useState("");
  const [tight, setTight] = React.useState(false);
  const fullWidth = !!props.fullWidth;
  let t7;
  if ($[7] !== fullWidth || $[8] !== value) {
    t7 = () => {
      const r = root.current;
      const b_0 = value != null ? buttons.current[value] : null;
      let c = "";
      let total = 0;
      let n = 0;
      let most = 0;
      for (const k in buttons.current) {
        const btn = buttons.current[k];
        const l = btn?.querySelector(".srp-segmented__label");
        if (!btn) {
          continue;
        }
        total = total + btn.offsetWidth;
        n++;
        if (fullWidth) {
          const cs = getComputedStyle(btn);
          const kids = [...btn.children];
          let need = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + (parseFloat(cs.columnGap) || 0) * Math.max(0, kids.length - 1);
          for (const kid of kids) {
            need = need + (kid === l ? l.scrollWidth : kid.offsetWidth);
          }
          most = Math.max(most, need);
        }
        if (l && l.scrollWidth > l.clientWidth) {
          c = c + (k + "\n");
        }
      }
      setCut(c);
      setTight(!!fullWidth && n > 0 && most > total / n + 0.5);
      if (!r || !b_0) {
        setBox(null);
        return;
      }
      const rb = r.getBoundingClientRect();
      const bb = b_0.getBoundingClientRect();
      const k_0 = !rb.width || Math.abs(r.offsetWidth - rb.width) < 1 ? 1 : (parseFloat(getComputedStyle(r).width) || r.offsetWidth) / rb.width;
      const own = parseFloat(getComputedStyle(b_0).scale) || 1;
      const mid = bb.left + bb.width / 2;
      const w = bb.width * k_0 / own;
      const x = (isRtl(r) ? rb.right - mid : mid - rb.left) * k_0 - w / 2 - r.clientLeft;
      setBox((p) => p && p.x === x && p.w === w ? p : {
        x,
        w
      });
    };
    $[7] = fullWidth;
    $[8] = value;
    $[9] = t7;
  } else {
    t7 = $[9];
  }
  const measure = t7;
  let t8;
  if ($[10] !== measure || $[11] !== options || $[12] !== size || $[13] !== tight) {
    t8 = [measure, options.length, size, tight];
    $[10] = measure;
    $[11] = options;
    $[12] = size;
    $[13] = tight;
    $[14] = t8;
  } else {
    t8 = $[14];
  }
  useIsoLayoutEffect(measure, t8);
  const indicator = React.useRef(null);
  const last = React.useRef(null);
  const sliding = React.useRef(void 0);
  const to = React.useRef(0);
  let t9;
  if ($[15] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t9 = (el) => {
      const cs_0 = getComputedStyle(el);
      return {
        x: to.current + (parseFloat(cs_0.translate) || 0) * (isRtl(el) ? -1 : 1),
        w: parseFloat(cs_0.width)
      };
    };
    $[15] = t9;
  } else {
    t9 = $[15];
  }
  const drawnAt = t9;
  const settle = _temp4;
  let t10;
  if ($[16] !== box || $[17] !== value) {
    t10 = () => {
      const el_1 = indicator.current;
      let was = last.current;
      last.current = box ? {
        ...box,
        v: value
      } : null;
      clearTimeout(sliding.current);
      if (el_1 && box && el_1.hasAttribute("data-slide")) {
        if (was) {
          was = {
            ...was,
            ...drawnAt(el_1)
          };
        }
        settle(el_1, box);
      }
      if (!el_1 || !box || !was || was.v === value || !box.w || was.x === box.x && was.w === box.w || lastInputKeyboard()) {
        return;
      }
      el_1.setAttribute("data-flip", "");
      el_1.setAttribute("data-slide", "");
      to.current = box.x;
      el_1.style.insetInlineStart = box.x + "px";
      el_1.style.translate = (was.x - box.x) * (isRtl(el_1) ? -1 : 1) + "px";
      el_1.style.width = was.w + "px";
      reflow(el_1);
      el_1.removeAttribute("data-flip");
      const t = getComputedStyle(el_1);
      const ms = (Math.max(...t.transitionDuration.split(",").map(parseFloat)) + parseFloat(t.transitionDelay)) * 1e3 || 0;
      el_1.style.translate = "0px";
      el_1.style.width = box.w + "px";
      if (ms > 0) {
        sliding.current = setTimeout(() => settle(el_1, box), ms);
      } else {
        settle(el_1, box);
      }
    };
    $[16] = box;
    $[17] = value;
    $[18] = t10;
  } else {
    t10 = $[18];
  }
  let t11;
  if ($[19] !== box) {
    t11 = [box];
    $[19] = box;
    $[20] = t11;
  } else {
    t11 = $[20];
  }
  useIsoLayoutEffect(t10, t11);
  let t12;
  let t13;
  if ($[21] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t12 = () => () => clearTimeout(sliding.current);
    t13 = [];
    $[21] = t12;
    $[22] = t13;
  } else {
    t12 = $[21];
    t13 = $[22];
  }
  React.useEffect(t12, t13);
  let t14;
  if ($[23] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t14 = [];
    $[23] = t14;
  } else {
    t14 = $[23];
  }
  useIsoLayoutEffect(listenForInput, t14);
  let t15;
  if ($[24] !== measure) {
    t15 = () => {
      const r_0 = root.current;
      if (!r_0 || typeof ResizeObserver === "undefined") {
        return;
      }
      const ro = new ResizeObserver(() => measure());
      ro.observe(r_0);
      for (const k_1 in buttons.current) {
        const b_1 = buttons.current[k_1];
        if (b_1) {
          ro.observe(b_1);
        }
      }
      return () => ro.disconnect();
    };
    $[24] = measure;
    $[25] = t15;
  } else {
    t15 = $[25];
  }
  let t16;
  if ($[26] !== measure || $[27] !== options) {
    t16 = [measure, options.length];
    $[26] = measure;
    $[27] = options;
    $[28] = t16;
  } else {
    t16 = $[28];
  }
  React.useEffect(t15, t16);
  const onKeyDownCapture = (e) => {
    if (rest.onKeyDownCapture) {
      rest.onKeyDownCapture(e);
    }
    if (rest.onKeyDown) {
      rest.onKeyDown(e);
    }
  };
  const onKeyDown = (e_0) => {
    if (!usable.length || e_0.defaultPrevented || e_0.altKey || e_0.ctrlKey || e_0.metaKey) {
      return;
    }
    const rtl = isRtl(e_0.currentTarget);
    const now = live.current;
    const from = readOnly || !usable.some((o_2) => o_2.value === now) ? e_0.currentTarget.dataset.value : now;
    const i = usable.findIndex((o_3) => o_3.value === from);
    let n_0;
    bb309: switch (e_0.key) {
      case "ArrowRight": {
        n_0 = i + (rtl ? -1 : 1);
        break bb309;
      }
      case "ArrowDown": {
        n_0 = i + 1;
        break bb309;
      }
      case "ArrowLeft": {
        n_0 = i + (rtl ? 1 : -1);
        break bb309;
      }
      case "ArrowUp": {
        n_0 = i - 1;
        break bb309;
      }
      case "Home": {
        n_0 = 0;
        break bb309;
      }
      case "End": {
        n_0 = usable.length - 1;
        break bb309;
      }
      default: {
        return;
      }
    }
    e_0.preventDefault();
    const o_4 = usable[(n_0 + usable.length) % usable.length];
    if (o_4) {
      choose(o_4.value, true);
    }
  };
  const crossing = _temp5;
  const onFocus = (e_2) => {
    if (rest.onFocus && crossing(e_2)) {
      rest.onFocus(e_2);
    }
  };
  const onBlur = (e_3) => {
    if (rest.onBlur && crossing(e_3)) {
      rest.onBlur(e_3);
    }
  };
  let t17;
  if ($[29] !== value) {
    t17 = (o_5) => o_5.value === value;
    $[29] = value;
    $[30] = t17;
  } else {
    t17 = $[30];
  }
  const checkedUsable = usable.some(t17);
  let t18;
  if ($[31] !== nameRef) {
    t18 = (n_1) => {
      root.current = n_1;
      nameRef(n_1);
      delegateFocus(n_1, tabStop);
    };
    $[31] = nameRef;
    $[32] = t18;
  } else {
    t18 = $[32];
  }
  const mergedRef = useMergedRef(ref, t18);
  const t19 = "radiogroup";
  const t20 = disabled || void 0;
  const t21 = invalid || void 0;
  const t22 = required || void 0;
  const t23 = readOnly || void 0;
  const t24 = props["aria-labelledby"] ?? (props["aria-label"] ? void 0 : fieldLabel);
  const t25 = cn("srp-segmented", "srp-segmented--size-" + size, props.fullWidth && "srp-segmented--full", props.fullWidth && tight && "srp-segmented--fit", disabled && "srp-segmented--disabled", marked && "srp-segmented--invalid", readOnly && "srp-segmented--readonly", props.className);
  const t26 = disabled ? "" : void 0;
  const t27 = marked ? "" : void 0;
  const t28 = readOnly ? "" : void 0;
  const t29 = "segmented-control";
  const t30 = void 0;
  let t31;
  if ($[33] !== box) {
    t31 = box ? /* @__PURE__ */ React.createElement("span", { ref: indicator, className: "srp-segmented__indicator", "aria-hidden": true, style: {
      insetInlineStart: box.x,
      width: box.w
    } }) : null;
    $[33] = box;
    $[34] = t31;
  } else {
    t31 = $[34];
  }
  const t32 = options.map((o_6) => {
    const on = o_6.value === value;
    const off = disabled || !!o_6.disabled;
    const icon = asIcon(o_6.icon);
    const hasLabel = o_6.label != null && o_6.label !== false && o_6.label !== "";
    const tab = off ? -1 : on || !checkedUsable && usable[0] && usable[0].value === o_6.value ? 0 : -1;
    return /* @__PURE__ */ React.createElement("button", { key: o_6.value, ref: (n_2) => {
      buttons.current[o_6.value] = n_2;
    }, type: "button", role: "radio", "aria-checked": on, "aria-label": o_6["aria-label"], title: typeof o_6.label === "string" && !o_6["aria-label"] && cut.split("\n").includes(o_6.value) ? o_6.label : void 0, disabled: off, tabIndex: tab, "data-value": o_6.value, className: cn("srp-segmented__item", on && "srp-segmented__item--selected", !hasLabel && "srp-segmented__item--icon-only"), "data-selected": on ? "" : void 0, onClick: () => choose(o_6.value), onKeyDown }, icon != null && icon !== false ? /* @__PURE__ */ React.createElement("span", { className: "srp-segmented__icon", "aria-hidden": true }, icon) : null, hasLabel ? /* @__PURE__ */ React.createElement("span", { className: "srp-segmented__label" }, o_6.label) : null);
  });
  let t33;
  if ($[35] !== disabled || $[36] !== options || $[37] !== props.form || $[38] !== props.name || $[39] !== value) {
    t33 = props.name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name: props.name, form: props.form, value: value != null && options.some((o_7) => o_7.value === value) ? value : "", disabled }) : null;
    $[35] = disabled;
    $[36] = options;
    $[37] = props.form;
    $[38] = props.name;
    $[39] = value;
    $[40] = t33;
  } else {
    t33 = $[40];
  }
  let t34;
  if ($[41] !== mergedRef || $[42] !== onBlur || $[43] !== onFocus || $[44] !== onKeyDownCapture || $[45] !== rest || $[46] !== size || $[47] !== t20 || $[48] !== t21 || $[49] !== t22 || $[50] !== t23 || $[51] !== t24 || $[52] !== t25 || $[53] !== t26 || $[54] !== t27 || $[55] !== t28 || $[56] !== t30 || $[57] !== t31 || $[58] !== t32 || $[59] !== t33) {
    t34 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: mergedRef, role: t19, "aria-disabled": t20, "aria-invalid": t21, "aria-required": t22, "aria-readonly": t23, "aria-labelledby": t24, className: t25, "data-disabled": t26, "data-invalid": t27, "data-readonly": t28, "data-component": t29, "data-size": size, onKeyDown: t30, onKeyDownCapture, onFocus, onBlur }, t31, t32, t33);
    $[41] = mergedRef;
    $[42] = onBlur;
    $[43] = onFocus;
    $[44] = onKeyDownCapture;
    $[45] = rest;
    $[46] = size;
    $[47] = t20;
    $[48] = t21;
    $[49] = t22;
    $[50] = t23;
    $[51] = t24;
    $[52] = t25;
    $[53] = t26;
    $[54] = t27;
    $[55] = t28;
    $[56] = t30;
    $[57] = t31;
    $[58] = t32;
    $[59] = t33;
    $[60] = t34;
  } else {
    t34 = $[60];
  }
  return t34;
}
function _temp5(e_1) {
  return !(e_1.relatedTarget instanceof Node && e_1.currentTarget.contains(e_1.relatedTarget));
}
function _temp4(el_0, at) {
  el_0.removeAttribute("data-slide");
  el_0.style.translate = "";
  el_0.style.insetInlineStart = at.x + "px";
  el_0.style.width = at.w + "px";
}
function _temp3(o_1) {
  return !o_1.disabled;
}
function _temp2(o_0) {
  return !o_0.disabled;
}
function _temp(a) {
  return a === true || a === "true";
}
var SegmentedControl = /* @__PURE__ */ named("SegmentedControl", SegmentedControlRender);
export {
  SegmentedControl
};
//# sourceMappingURL=SegmentedControl.js.map
