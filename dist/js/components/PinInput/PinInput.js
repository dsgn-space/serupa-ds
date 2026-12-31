"use client";

// src/components/PinInput/PinInput.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useControlSize } from "../../internal/controlSize.js";
import { cn, isInvalid, omit, oneOf, useMergedRef, SIZES } from "../../internal/cn.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { named } from "../../internal/component.js";
import { useFieldControl } from "../../internal/field.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { latinDigits } from "../../internal/digits.js";
import { isComposing } from "../../internal/ime.js";
var KEEP = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^0-9A-Za-z]/g
};
function PinInputRender(t0) {
  const $ = _c(32);
  const {
    ref,
    ...t1
  } = t0;
  let props = t1;
  const nameRef = useNameCheck("PinInput", NAME_HOW.field);
  props = useFieldControl(props);
  const rest = omit(props, {
    length: 1,
    value: 1,
    defaultValue: 1,
    onValueChange: 1,
    onComplete: 1,
    type: 1,
    mask: 1,
    size: 1,
    invalid: 1,
    className: 1,
    style: 1
  });
  const length = Math.min(32, Math.max(1, Math.floor(props.length && Number.isFinite(props.length) ? props.length : 6)));
  const type = oneOf(["numeric", "alphanumeric"], props.type, "numeric");
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const clean = (s) => latinDigits((s || "").normalize("NFKC")).replace(KEEP[type], "").slice(0, length);
  const [held, setOwn, controlled] = useControllable(props.value, clean(props.defaultValue), "PinInput", "value");
  const code = clean(held);
  const readOnly = !!rest.readOnly && !rest.disabled;
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  if (invalid) {
    rest["aria-invalid"] = true;
  }
  const input = React.useRef(null);
  const [focused, setFocused] = React.useState(false);
  useFormReset(input, function() {
    if (!controlled) {
      setOwn(clean(props.defaultValue));
    }
  });
  const toEnd = _temp;
  const onChange = function(e_0) {
    const next = clean(e_0.currentTarget.value);
    if (next === code) {
      e_0.currentTarget.value = code;
      return;
    }
    if (!controlled) {
      setOwn(next);
    }
    if (props.onValueChange) {
      props.onValueChange(next);
    }
    if (next.length === length && props.onComplete) {
      props.onComplete(next);
    }
  };
  const active = Math.min(code.length, length - 1);
  const boxes = [];
  for (let i = 0; i < length; i++) {
    const ch = code.charAt(i);
    boxes.push(/* @__PURE__ */ React.createElement("span", { key: i, className: cn("srp-pin-input__box", ch && "srp-pin-input__box--filled", focused && i === active && "srp-pin-input__box--active", focused && i === active && !ch && "srp-pin-input__box--caret"), "data-active": focused && i === active ? "" : void 0 }, ch ? props.mask ? "\u2022" : ch : null));
  }
  let t2;
  if ($[0] !== nameRef) {
    t2 = (n_0) => {
      input.current = n_0;
      nameRef(n_0);
    };
    $[0] = nameRef;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const mergedRef = useMergedRef(ref, t2);
  const t3 = type === "numeric" ? "[0-9]{" + length + "}" : "[0-9A-Za-z]{" + length + "}";
  const t4 = type === "numeric" ? "numeric" : "text";
  const t5 = props.mask ? "password" : "text";
  let t6;
  if ($[2] !== rest || $[3] !== setFocused) {
    t6 = function(e_1) {
      setFocused(true);
      if (rest.onFocus) {
        rest.onFocus(e_1);
      }
    };
    $[2] = rest;
    $[3] = setFocused;
    $[4] = t6;
  } else {
    t6 = $[4];
  }
  let t7;
  if ($[5] !== rest) {
    t7 = function(e_2) {
      if (rest.onKeyUp) {
        rest.onKeyUp(e_2);
      }
      const n_1 = e_2.currentTarget.value.length;
      if (e_2.key === "Tab" && !e_2.defaultPrevented) {
        e_2.currentTarget.setSelectionRange(n_1, n_1);
      }
    };
    $[5] = rest;
    $[6] = t7;
  } else {
    t7 = $[6];
  }
  let t8;
  if ($[7] !== rest || $[8] !== setFocused) {
    t8 = function(e_3) {
      setFocused(false);
      if (rest.onBlur) {
        rest.onBlur(e_3);
      }
    };
    $[7] = rest;
    $[8] = setFocused;
    $[9] = t8;
  } else {
    t8 = $[9];
  }
  let t10;
  let t9;
  if ($[10] !== rest || $[11] !== toEnd) {
    t9 = function(e_4) {
      if (rest.onKeyDown) {
        rest.onKeyDown(e_4);
      }
      if (e_4.defaultPrevented || isComposing(e_4)) {
        return;
      }
      if (!(e_4.altKey || e_4.ctrlKey || e_4.metaKey) && /^(Arrow(Left|Right|Up|Down)|Home|End|PageUp|PageDown)$/.test(e_4.key)) {
        e_4.preventDefault();
      } else {
        toEnd(e_4);
      }
    };
    t10 = function(e_5) {
      toEnd(e_5);
      if (rest.onSelect) {
        rest.onSelect(e_5);
      }
    };
    $[10] = rest;
    $[11] = toEnd;
    $[12] = t10;
    $[13] = t9;
  } else {
    t10 = $[12];
    t9 = $[13];
  }
  let t11;
  if ($[14] !== clean || $[15] !== length || $[16] !== rest) {
    t11 = function(e_6) {
      if (rest.onPaste) {
        rest.onPaste(e_6);
      }
      const el_0 = e_6.currentTarget;
      if (!e_6.defaultPrevented && clean(e_6.clipboardData.getData("text")).length === length) {
        el_0.setSelectionRange(0, el_0.value.length);
      }
    };
    $[14] = clean;
    $[15] = length;
    $[16] = rest;
    $[17] = t11;
  } else {
    t11 = $[17];
  }
  let t12;
  if ($[18] !== code || $[19] !== mergedRef || $[20] !== onChange || $[21] !== rest || $[22] !== t10 || $[23] !== t11 || $[24] !== t3 || $[25] !== t4 || $[26] !== t5 || $[27] !== t6 || $[28] !== t7 || $[29] !== t8 || $[30] !== t9) {
    t12 = /* @__PURE__ */ React.createElement("input", { autoComplete: "one-time-code", pattern: t3, inputMode: t4, autoCapitalize: "off", autoCorrect: "off", spellCheck: false, ...rest, type: t5, value: code, onChange, onFocus: t6, onKeyUp: t7, onBlur: t8, onKeyDown: t9, onSelect: t10, onPaste: t11, ref: mergedRef, className: "srp-pin-input__field" });
    $[18] = code;
    $[19] = mergedRef;
    $[20] = onChange;
    $[21] = rest;
    $[22] = t10;
    $[23] = t11;
    $[24] = t3;
    $[25] = t4;
    $[26] = t5;
    $[27] = t6;
    $[28] = t7;
    $[29] = t8;
    $[30] = t9;
    $[31] = t12;
  } else {
    t12 = $[31];
  }
  return /* @__PURE__ */ React.createElement("span", { className: cn("srp-pin-input", "srp-pin-input--size-" + size, invalid && "srp-pin-input--invalid", rest.disabled && "srp-pin-input--disabled", readOnly && "srp-pin-input--readonly", props.className), "data-invalid": invalid ? "" : void 0, "data-disabled": rest.disabled ? "" : void 0, "data-readonly": readOnly ? "" : void 0, style: props.style, "data-component": "pin-input", "data-size": size }, /* @__PURE__ */ React.createElement("span", { className: "srp-pin-input__boxes", "aria-hidden": true }, boxes), t12);
}
function _temp(e) {
  const el = e.currentTarget;
  const n = el.value.length;
  const s_0 = el.selectionStart;
  const end = el.selectionEnd;
  if ((s_0 !== n || end !== n) && !(s_0 === 0 && end === n)) {
    try {
      el.setSelectionRange(n, n);
    } catch {
    }
  }
}
var PinInput = /* @__PURE__ */ named("PinInput", PinInputRender);
export {
  PinInput
};
//# sourceMappingURL=PinInput.js.map
