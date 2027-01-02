"use client";

// src/components/Switch/Switch.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControlSize } from "../../internal/controlSize.js";
import { cn, domId, hasContent, isInvalid, oneOf, omit, SIZES } from "../../internal/cn.js";
import { ariaName } from "../../internal/ariaOn.js";
import { named } from "../../internal/component.js";
import { useFieldControl } from "../../internal/field.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { warnOnce } from "../../internal/warn.js";
import { Check } from "../../material/builtin.js";
var OWN = {
  size: 1,
  icon: 1,
  invalid: 1,
  loading: 1,
  onCheckedChange: 1,
  description: 1,
  labelPlacement: 1,
  children: 1,
  className: 1,
  style: 1,
  type: 1,
  role: 1
};
var NATIVE_SWITCH = {
  switch: ""
};
function SwitchRender(t0) {
  const $ = _c(34);
  let props;
  let ref;
  if ($[0] !== t0) {
    ({
      ref,
      ...props
    } = t0);
    $[0] = t0;
    $[1] = props;
    $[2] = ref;
  } else {
    props = $[1];
    ref = $[2];
  }
  const nameRef = useNameCheck("Switch", NAME_HOW.label, ref);
  if (process.env.NODE_ENV !== "production" && props.label != null) {
    warnOnce("label-prop", "Switch: label isn't one of its props, so it lands on the <input> as an attribute and names nothing. Put the text in children.", "label-prop:Switch");
  }
  props = useFieldControl(props);
  const rest = omit(props, OWN);
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  if (invalid) {
    rest["aria-invalid"] = true;
  }
  const checkedChange = props.onCheckedChange;
  if (checkedChange) {
    const before = rest.onChange;
    rest.onChange = function(e) {
      if (before) {
        before(e);
      }
      checkedChange(e.currentTarget.checked, {
        event: e
      });
    };
  }
  const readOnly = !!rest.readOnly && !rest.disabled;
  const pending = !!props.loading;
  if (pending) {
    rest["aria-busy"] = true;
  }
  if (readOnly || pending) {
    if (readOnly) {
      rest["aria-readonly"] = true;
    }
    rest.onChange = _temp;
    const onClick = rest.onClick;
    rest.onClick = (e_1) => {
      if (onClick) {
        onClick(e_1);
      }
      e_1.preventDefault();
    };
  }
  const base = domId("srp-sw", React.useId());
  const labelId = base + "-label";
  const descId = base + "-desc";
  let t1;
  if ($[3] !== props.children) {
    t1 = hasContent(props.children);
    $[3] = props.children;
    $[4] = t1;
  } else {
    t1 = $[4];
  }
  const hasLabel = t1;
  let t2;
  if ($[5] !== props.description) {
    t2 = hasContent(props.description);
    $[5] = props.description;
    $[6] = t2;
  } else {
    t2 = $[6];
  }
  const hasDesc = t2;
  if (hasDesc) {
    rest["aria-describedby"] = cn(rest["aria-describedby"], descId);
  }
  if (hasDesc && hasLabel && !ariaName(rest["aria-label"]) && !ariaName(rest["aria-labelledby"])) {
    rest["aria-labelledby"] = labelId;
  }
  const t3 = cn("srp-switch", "srp-switch--size-" + size, props.labelPlacement === "start" && "srp-switch--label-start", invalid && "srp-switch--invalid", rest.disabled && "srp-switch--disabled", readOnly && "srp-switch--readonly", pending && "srp-switch--pending", !hasLabel && !hasDesc && "srp-switch--bare", props.className);
  const t4 = invalid ? "" : void 0;
  const t5 = readOnly ? "" : void 0;
  const t6 = pending ? "" : void 0;
  let t7;
  if ($[7] !== nameRef || $[8] !== rest) {
    t7 = /* @__PURE__ */ React.createElement("input", { ...rest, ...NATIVE_SWITCH, ref: nameRef, type: "checkbox", role: "switch", className: "srp-switch__input", key: "input" });
    $[7] = nameRef;
    $[8] = rest;
    $[9] = t7;
  } else {
    t7 = $[9];
  }
  let t8;
  if ($[10] !== pending || $[11] !== props.icon) {
    t8 = pending ? /* @__PURE__ */ React.createElement("span", { className: "srp-switch__spinner", key: "spin" }) : props.icon ? /* @__PURE__ */ React.createElement("svg", { className: "srp-switch__check", key: "check", width: "1em", height: "1em", viewBox: "0 -960 960 960", fill: "currentColor", focusable: "false" }, /* @__PURE__ */ React.createElement("path", { d: Check.d })) : null;
    $[10] = pending;
    $[11] = props.icon;
    $[12] = t8;
  } else {
    t8 = $[12];
  }
  let t9;
  if ($[13] !== t8) {
    t9 = /* @__PURE__ */ React.createElement("span", { className: "srp-switch__thumb", "aria-hidden": true, key: "thumb" }, t8);
    $[13] = t8;
    $[14] = t9;
  } else {
    t9 = $[14];
  }
  let t10;
  if ($[15] !== t7 || $[16] !== t9) {
    t10 = /* @__PURE__ */ React.createElement("span", { className: "srp-switch__control", key: "control" }, t7, t9);
    $[15] = t7;
    $[16] = t9;
    $[17] = t10;
  } else {
    t10 = $[17];
  }
  let t11;
  if ($[18] !== descId || $[19] !== hasDesc || $[20] !== hasLabel || $[21] !== labelId || $[22] !== props.children || $[23] !== props.description) {
    t11 = hasLabel || hasDesc ? /* @__PURE__ */ React.createElement("span", { className: "srp-switch__text", key: "text" }, hasLabel ? /* @__PURE__ */ React.createElement("span", { className: "srp-switch__label", id: labelId, key: "label" }, props.children) : null, hasDesc ? /* @__PURE__ */ React.createElement("span", { className: "srp-switch__description", id: descId, key: "desc" }, props.description) : null) : null;
    $[18] = descId;
    $[19] = hasDesc;
    $[20] = hasLabel;
    $[21] = labelId;
    $[22] = props.children;
    $[23] = props.description;
    $[24] = t11;
  } else {
    t11 = $[24];
  }
  let t12;
  if ($[25] !== props.style || $[26] !== size || $[27] !== t10 || $[28] !== t11 || $[29] !== t3 || $[30] !== t4 || $[31] !== t5 || $[32] !== t6) {
    t12 = /* @__PURE__ */ React.createElement("label", { className: t3, "data-invalid": t4, "data-readonly": t5, style: props.style, "data-component": "switch", "data-size": size, "data-pending": t6 }, t10, t11);
    $[25] = props.style;
    $[26] = size;
    $[27] = t10;
    $[28] = t11;
    $[29] = t3;
    $[30] = t4;
    $[31] = t5;
    $[32] = t6;
    $[33] = t12;
  } else {
    t12 = $[33];
  }
  return t12;
}
function _temp(e_0) {
  e_0.stopPropagation();
}
var Switch = /* @__PURE__ */ named("Switch", SwitchRender);
export {
  Switch
};
//# sourceMappingURL=Switch.js.map
