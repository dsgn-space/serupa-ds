"use client";

// src/components/Select/Select.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useControlSize } from "../../internal/controlSize.js";
import { cn, isInvalid, oneOf, omit, useMergedRef, useLatest, SIZES } from "../../internal/cn.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { warnOnce } from "../../internal/warn.js";
import { Icon } from "../Icon/Icon.js";
import { asIcon } from "../Icon/asIcon.js";
import { named } from "../../internal/component.js";
import { useFieldControl } from "../../internal/field.js";
import * as icons from "../../material/builtin.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { ClearButton, emptyNative } from "../../internal/clearButton.js";
var OWN = {
  size: 1,
  invalid: 1,
  startIcon: 1,
  placeholder: 1,
  options: 1,
  children: 1,
  className: 1,
  style: 1,
  multiple: 1,
  readOnly: 1,
  clearable: 1
};
function optionNodes(list) {
  return (list || []).map(function(o, i) {
    if (o != null && typeof o === "object" && "options" in o && Array.isArray(o.options)) return /* @__PURE__ */ React.createElement("optgroup", { key: "g" + i, label: o.label, disabled: o.disabled }, optionNodes(o.options));
    const v = o != null && typeof o === "object" ? o : {
      value: o,
      label: o,
      disabled: void 0
    };
    return /* @__PURE__ */ React.createElement("option", { key: String(v.value), value: v.value, disabled: v.disabled }, v.label != null ? v.label : v.value);
  });
}
function SelectRender(t0) {
  const $ = _c(40);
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
  const nameRef = useNameCheck("Select", NAME_HOW.field);
  props = useFieldControl(props);
  const rest = omit(props, OWN);
  if (process.env.NODE_ENV !== "production" && props.multiple) {
    warnOnce("select-multiple", "Serupa.Select: multiple isn't supported (a native multi-select is hard to use); use checkboxes instead. It was ignored.");
  }
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  if (invalid) {
    rest["aria-invalid"] = true;
  }
  const hasPh = props.placeholder != null && props.placeholder !== "" || !!props.clearable;
  if (hasPh && rest.value === void 0 && rest.defaultValue === void 0) {
    rest.defaultValue = "";
  }
  const [cur, setPicked, controlled] = useControllable(rest.value, rest.defaultValue, "Select", "value");
  const {
    onChange,
    onKeyDown,
    onMouseDown
  } = rest;
  const ownRef = React.useRef(null);
  const setRefs = useMergedRef(ref, nameRef, ownRef);
  const start = rest.defaultValue;
  const shownValue = useLatest(cur);
  useFormReset(ownRef, () => {
    if (!controlled) {
      setPicked(start);
      return;
    }
    window.setTimeout(() => {
      const s = ownRef.current;
      const v = shownValue.current;
      if (s && v != null) {
        s.value = String(v);
      }
    });
  });
  let t1;
  if ($[3] !== controlled || $[4] !== cur) {
    t1 = () => {
      const s_0 = ownRef.current;
      if (process.env.NODE_ENV !== "production" && controlled && cur != null && s_0 && ![...s_0.options].some((o) => o.value === String(cur))) {
        warnOnce("select-value", `Select: value "${String(cur)}" matches no option, so it shows "${s_0.value}" and a form sends that. Set value to one of the options' values, or add an option for it.`);
      }
    };
    $[3] = controlled;
    $[4] = cur;
    $[5] = t1;
  } else {
    t1 = $[5];
  }
  React.useEffect(t1);
  const shownRef = React.useRef("");
  let t2;
  if ($[6] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t2 = () => {
      if (ownRef.current) {
        shownRef.current = ownRef.current.value;
      }
    };
    $[6] = t2;
  } else {
    t2 = $[6];
  }
  React.useEffect(t2);
  const readOnly = !!props.readOnly && !props.disabled;
  if (readOnly) {
    rest["aria-readonly"] = true;
  }
  const handlers = readOnly ? {
    onKeyDown: (e) => {
      if (onKeyDown) {
        onKeyDown(e);
      }
      if (e.key !== "Tab" && e.key !== "Escape" && !e.ctrlKey && !e.metaKey && !(e.altKey && e.key !== "ArrowDown" && e.key !== "ArrowUp")) {
        e.preventDefault();
      }
    },
    onMouseDown: (e_0) => {
      if (onMouseDown) {
        onMouseDown(e_0);
      }
      e_0.preventDefault();
      e_0.currentTarget.focus();
    },
    onChange: (e_1) => {
      e_1.target.value = shownRef.current;
    }
  } : {
    onChange: (e_2) => {
      if (!controlled) {
        setPicked(e_2.target.value);
      }
      if (onChange) {
        onChange(e_2);
      }
    }
  };
  const empty = hasPh && (cur == null || cur === "");
  const showClear = !!props.clearable && !empty && !props.disabled && !readOnly;
  let t3;
  if ($[7] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t3 = () => {
      const s_1 = ownRef.current;
      if (s_1) {
        emptyNative(s_1);
        s_1.focus();
      }
    };
    $[7] = t3;
  } else {
    t3 = $[7];
  }
  const clear = t3;
  let t4;
  if ($[8] !== props.startIcon) {
    t4 = asIcon(props.startIcon);
    $[8] = props.startIcon;
    $[9] = t4;
  } else {
    t4 = $[9];
  }
  const left = t4;
  const t5 = cn("srp-select", "srp-select--size-" + size, invalid && "srp-select--invalid", props.disabled && "srp-select--disabled", readOnly && "srp-select--readonly", empty && "srp-select--empty", left != null && left !== false && "srp-select--has-icon", props.className);
  const t6 = invalid ? "" : void 0;
  const t7 = props.disabled ? "" : void 0;
  const t8 = readOnly ? "" : void 0;
  const t9 = empty ? "" : void 0;
  const t10 = showClear ? "" : void 0;
  const t11 = props.style;
  let t12;
  if ($[10] !== left) {
    t12 = left == null || left === false ? null : /* @__PURE__ */ React.createElement("span", { className: "srp-select__icon srp-select__icon--start", "aria-hidden": true, key: "left" }, left);
    $[10] = left;
    $[11] = t12;
  } else {
    t12 = $[11];
  }
  let t13;
  if ($[12] !== hasPh || $[13] !== props.placeholder) {
    t13 = hasPh ? /* @__PURE__ */ React.createElement("option", { value: "", disabled: true, key: "__placeholder", className: "srp-select__placeholder" }, props.placeholder) : null;
    $[12] = hasPh;
    $[13] = props.placeholder;
    $[14] = t13;
  } else {
    t13 = $[14];
  }
  let t14;
  if ($[15] !== props.options) {
    t14 = optionNodes(props.options);
    $[15] = props.options;
    $[16] = t14;
  } else {
    t14 = $[16];
  }
  let t15;
  if ($[17] !== handlers || $[18] !== props.children || $[19] !== rest || $[20] !== setRefs || $[21] !== t13 || $[22] !== t14) {
    t15 = /* @__PURE__ */ React.createElement("select", { ...rest, ...handlers, ref: setRefs, className: "srp-select__field", key: "field" }, t13, t14, props.children);
    $[17] = handlers;
    $[18] = props.children;
    $[19] = rest;
    $[20] = setRefs;
    $[21] = t13;
    $[22] = t14;
    $[23] = t15;
  } else {
    t15 = $[23];
  }
  let t16;
  if ($[24] !== clear || $[25] !== showClear) {
    t16 = showClear ? /* @__PURE__ */ React.createElement("span", { className: "srp-select__clear", key: "clear" }, /* @__PURE__ */ React.createElement(ClearButton, { field: ownRef, tabStop: true, onClear: clear })) : null;
    $[24] = clear;
    $[25] = showClear;
    $[26] = t16;
  } else {
    t16 = $[26];
  }
  let t17;
  if ($[27] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t17 = /* @__PURE__ */ React.createElement("span", { className: "srp-select__icon srp-select__icon--chevron", "aria-hidden": true, key: "chevron" }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.ExpandMore }));
    $[27] = t17;
  } else {
    t17 = $[27];
  }
  let t18;
  if ($[28] !== props.style || $[29] !== size || $[30] !== t10 || $[31] !== t12 || $[32] !== t15 || $[33] !== t16 || $[34] !== t5 || $[35] !== t6 || $[36] !== t7 || $[37] !== t8 || $[38] !== t9) {
    t18 = /* @__PURE__ */ React.createElement("span", { className: t5, "data-invalid": t6, "data-disabled": t7, "data-readonly": t8, "data-empty": t9, "data-clearable": t10, style: t11, "data-component": "select", "data-size": size }, t12, t15, t16, t17);
    $[28] = props.style;
    $[29] = size;
    $[30] = t10;
    $[31] = t12;
    $[32] = t15;
    $[33] = t16;
    $[34] = t5;
    $[35] = t6;
    $[36] = t7;
    $[37] = t8;
    $[38] = t9;
    $[39] = t18;
  } else {
    t18 = $[39];
  }
  return t18;
}
var Select = /* @__PURE__ */ named("Select", SelectRender);
export {
  Select
};
//# sourceMappingURL=Select.js.map
