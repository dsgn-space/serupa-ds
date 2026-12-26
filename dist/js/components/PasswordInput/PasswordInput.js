"use client";

// src/components/PasswordInput/PasswordInput.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useControlSize } from "../../internal/controlSize.js";
import { announce } from "../../internal/announce.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { cn, domId, isInvalid, omit, oneOf, useMergedRef, useIsoLayoutEffect } from "../../internal/cn.js";
import { Icon } from "../Icon/Icon.js";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden.js";
import { asIcon } from "../Icon/asIcon.js";
import { InputAction } from "../Input/Input.js";
import { named } from "../../internal/component.js";
import { useFieldControl } from "../../internal/field.js";
import { pressFocuses } from "../../internal/affix.js";
import { activeIn } from "../../internal/root.js";
import { useSettings } from "../../internal/provider.js";
import * as icons from "../../material/builtin.js";
import { en as words } from "./labels.js";
var SIZES = ["sm", "md", "lg"];
var STOP = ["keydown", "pointerdown", "input"];
var msSince = (t) => performance.now() - t;
function PasswordInputRender(t0) {
  const $ = _c(46);
  const {
    ref,
    ...t1
  } = t0;
  let props = t1;
  const nameRef = useNameCheck("PasswordInput", NAME_HOW.field);
  props = useFieldControl(props);
  const sds = useSettings(words);
  const rest = omit(props, {
    size: 1,
    invalid: 1,
    startIcon: 1,
    className: 1,
    style: 1,
    revealed: 1,
    defaultRevealed: 1,
    onRevealedChange: 1,
    toggleLabel: 1,
    capsLockHint: 1
  });
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const readOnly = !!rest.readOnly && !rest.disabled;
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  if (invalid) {
    rest["aria-invalid"] = true;
  }
  if (rest.autoComplete === void 0) {
    rest.autoComplete = "current-password";
  }
  const [revealed, setOwn, controlled] = useControllable(props.revealed, !!props.defaultRevealed, "PasswordInput", "revealed");
  const shown = !!revealed;
  const now = React.useRef(shown);
  let t2;
  let t3;
  if ($[0] !== shown) {
    t2 = () => {
      now.current = shown;
    };
    t3 = [shown];
    $[0] = shown;
    $[1] = t2;
    $[2] = t3;
  } else {
    t2 = $[1];
    t3 = $[2];
  }
  useIsoLayoutEffect(t2, t3);
  const left = asIcon(props.startIcon);
  const [caps, setCaps] = React.useState(false);
  const capsId = domId("srp-pw-caps", React.useId());
  const hint = props.capsLockHint !== false;
  let t4;
  if ($[3] !== caps || $[4] !== hint || $[5] !== sds) {
    t4 = (e) => {
      if (!hint || typeof e.getModifierState !== "function") {
        return;
      }
      const on = e.getModifierState("CapsLock");
      if (on !== caps) {
        setCaps(on);
        if (on) {
          announce(sds.labels.capsLockOn);
        }
      }
    };
    $[3] = caps;
    $[4] = hint;
    $[5] = sds;
    $[6] = t4;
  } else {
    t4 = $[6];
  }
  const sense = t4;
  const onKeyDown = rest.onKeyDown;
  const onKeyUp = rest.onKeyUp;
  const onBlur = rest.onBlur;
  rest.onKeyDown = (e_0) => {
    sense(e_0);
    if (onKeyDown) {
      onKeyDown(e_0);
    }
  };
  rest.onKeyUp = (e_1) => {
    sense(e_1);
    if (onKeyUp) {
      onKeyUp(e_1);
    }
  };
  rest.onBlur = (e_2) => {
    setCaps(false);
    if (onBlur) {
      onBlur(e_2);
    }
  };
  const capsShown = caps && hint;
  if (capsShown) {
    rest["aria-describedby"] = cn(rest["aria-describedby"], capsId);
  }
  const field = React.useRef(null);
  const caret = React.useRef(null);
  let t5;
  if ($[7] !== nameRef) {
    t5 = (n) => {
      field.current = n;
      nameRef(n);
    };
    $[7] = nameRef;
    $[8] = t5;
  } else {
    t5 = $[8];
  }
  const fieldRef = useMergedRef(ref, t5);
  let t6;
  if ($[9] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t6 = () => {
      const f = field.current;
      const c = caret.current;
      caret.current = null;
      if (!f || !c) {
        return;
      }
      const put = () => {
        if (f.selectionStart === null) {
          return;
        }
        f.setSelectionRange(c[0], c[1], c[2]);
        const at = (c[2] === "backward" ? c[0] : c[1]) / Math.max(f.value.length, 1);
        f.scrollLeft = at * f.scrollWidth - (at * c[4] - c[3]);
      };
      put();
      const frame = requestAnimationFrame(put);
      const stop = () => {
        cancelAnimationFrame(frame);
        for (const t of STOP) {
          f.removeEventListener(t, stop);
        }
      };
      for (const t_0 of STOP) {
        f.addEventListener(t_0, stop);
      }
      return stop;
    };
    $[9] = t6;
  } else {
    t6 = $[9];
  }
  let t7;
  if ($[10] !== shown) {
    t7 = [shown];
    $[10] = shown;
    $[11] = t7;
  } else {
    t7 = $[11];
  }
  useIsoLayoutEffect(t6, t7);
  const pressed = React.useRef(0);
  const seen = React.useRef(null);
  let t8;
  let t9;
  if ($[12] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t8 = () => {
      const keep = () => {
        const f_0 = field.current;
        if (f_0 && activeIn(f_0) === f_0 && f_0.selectionStart !== null && f_0.selectionEnd !== null) {
          seen.current = [f_0.selectionStart, f_0.selectionEnd, f_0.selectionDirection || "none"];
        }
      };
      const f_1 = field.current;
      document.addEventListener("selectionchange", keep, true);
      if (f_1) {
        f_1.addEventListener("selectionchange", keep);
      }
      return () => {
        document.removeEventListener("selectionchange", keep, true);
        if (f_1) {
          f_1.removeEventListener("selectionchange", keep);
        }
      };
    };
    t9 = [];
    $[12] = t8;
    $[13] = t9;
  } else {
    t8 = $[12];
    t9 = $[13];
  }
  React.useEffect(t8, t9);
  const capture = () => {
    const f_2 = field.current;
    if (!f_2 || f_2.selectionStart === null || f_2.selectionEnd === null) {
      return;
    }
    const s = seen.current && activeIn(f_2) === f_2 ? seen.current : [f_2.selectionStart, f_2.selectionEnd, f_2.selectionDirection || "none"];
    caret.current = [s[0], s[1], s[2], f_2.scrollLeft, f_2.scrollWidth];
  };
  const toggle = () => {
    if (!caret.current || msSince(pressed.current) > 1e3) {
      capture();
    }
    const next = !now.current;
    if (!controlled) {
      now.current = next;
      setOwn(next);
    }
    if (props.onRevealedChange) {
      props.onRevealedChange(next);
    }
  };
  const t10 = cn("srp-input srp-password-input", "srp-input--size-" + size, invalid && "srp-input--invalid", rest.disabled && "srp-input--disabled", readOnly && "srp-input--readonly", props.className);
  const t11 = invalid ? "" : void 0;
  const t12 = rest.disabled ? "" : void 0;
  const t13 = readOnly ? "" : void 0;
  let t14;
  if ($[14] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t14 = (e_3) => pressFocuses(field)(e_3);
    $[14] = t14;
  } else {
    t14 = $[14];
  }
  let t15;
  if ($[15] !== left) {
    t15 = left != null && left !== false ? /* @__PURE__ */ React.createElement("span", { className: "srp-input__icon srp-input__icon--start", "aria-hidden": true }, left) : null;
    $[15] = left;
    $[16] = t15;
  } else {
    t15 = $[16];
  }
  const t16 = shown ? "text" : "password";
  let t17;
  if ($[17] !== fieldRef || $[18] !== rest || $[19] !== t16) {
    t17 = /* @__PURE__ */ React.createElement("input", { ...rest, ref: fieldRef, type: t16, className: "srp-input__field", spellCheck: false, autoCapitalize: "off", autoCorrect: "off" });
    $[17] = fieldRef;
    $[18] = rest;
    $[19] = t16;
    $[20] = t17;
  } else {
    t17 = $[20];
  }
  let t18;
  if ($[21] !== capsId || $[22] !== capsShown || $[23] !== sds) {
    t18 = capsShown ? /* @__PURE__ */ React.createElement("span", { className: "srp-password-input__caps", id: capsId, title: sds.labels.capsLockOn }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.KeyboardCapslock }), /* @__PURE__ */ React.createElement(VisuallyHidden, null, sds.labels.capsLockOn)) : null;
    $[21] = capsId;
    $[22] = capsShown;
    $[23] = sds;
    $[24] = t18;
  } else {
    t18 = $[24];
  }
  const t19 = shown ? icons.VisibilityOff : icons.Visibility;
  const t20 = props.toggleLabel || sds.labels.showPassword;
  const t21 = !!rest.disabled;
  let t22;
  if ($[25] !== capture) {
    t22 = (e_4) => {
      e_4.preventDefault();
      capture();
      pressed.current = performance.now();
    };
    $[25] = capture;
    $[26] = t22;
  } else {
    t22 = $[26];
  }
  let t23;
  if ($[27] !== rest.id || $[28] !== shown || $[29] !== t19 || $[30] !== t20 || $[31] !== t21 || $[32] !== t22 || $[33] !== toggle) {
    t23 = /* @__PURE__ */ React.createElement("span", { className: "srp-input__actions" }, /* @__PURE__ */ React.createElement(InputAction, { className: "srp-password-input__toggle", icon: t19, label: t20, "aria-pressed": shown, "aria-controls": rest.id, disabled: t21, onClick: toggle, onMouseDown: t22 }));
    $[27] = rest.id;
    $[28] = shown;
    $[29] = t19;
    $[30] = t20;
    $[31] = t21;
    $[32] = t22;
    $[33] = toggle;
    $[34] = t23;
  } else {
    t23 = $[34];
  }
  let t24;
  if ($[35] !== props.style || $[36] !== size || $[37] !== t10 || $[38] !== t11 || $[39] !== t12 || $[40] !== t13 || $[41] !== t15 || $[42] !== t17 || $[43] !== t18 || $[44] !== t23) {
    t24 = /* @__PURE__ */ React.createElement("span", { className: t10, "data-invalid": t11, "data-disabled": t12, "data-readonly": t13, style: props.style, "data-component": "password-input", "data-size": size, onMouseDown: t14 }, t15, t17, t18, t23);
    $[35] = props.style;
    $[36] = size;
    $[37] = t10;
    $[38] = t11;
    $[39] = t12;
    $[40] = t13;
    $[41] = t15;
    $[42] = t17;
    $[43] = t18;
    $[44] = t23;
    $[45] = t24;
  } else {
    t24 = $[45];
  }
  return t24;
}
var PasswordInput = /* @__PURE__ */ named("PasswordInput", PasswordInputRender);
export {
  PasswordInput
};
//# sourceMappingURL=PasswordInput.js.map
