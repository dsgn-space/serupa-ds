"use client";

// src/components/InlineEdit/InlineEdit.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useControlSize } from "../../internal/controlSize.js";
import { announce, ensureAnnouncer } from "../../internal/announce.js";
import { cn, domId, omit, oneOf, SIZES, useLatest } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { deepActive } from "../../internal/root.js";
import { useAutoFocus } from "../../internal/focus.js";
import { isComposing } from "../../internal/ime.js";
import { useSettings } from "../../internal/provider.js";
import { Icon } from "../Icon/Icon.js";
import { Input } from "../Input/Input.js";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden.js";
import * as icons from "../../material/builtin.js";
import { en as words } from "./labels.js";
var isThenable = (v) => !!v && typeof v.then === "function";
function InlineEditRender(t0) {
  const $ = _c(103);
  let props;
  let ref;
  let t1;
  if ($[0] !== t0) {
    ({
      ref,
      ...props
    } = t0);
    t1 = omit(props, {
      label: 1,
      value: 1,
      defaultValue: 1,
      onValueChange: 1,
      onCancel: 1,
      validate: 1,
      placeholder: 1,
      size: 1,
      editing: 1,
      defaultEditing: 1,
      onEditingChange: 1,
      disabled: 1,
      readOnly: 1,
      editLabel: 1,
      inputProps: 1,
      className: 1,
      autoFocus: 1
    });
    $[0] = t0;
    $[1] = props;
    $[2] = ref;
    $[3] = t1;
  } else {
    props = $[1];
    ref = $[2];
    t1 = $[3];
  }
  const rest = t1;
  const sds = useSettings(words);
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const [value, setOwn, controlled] = useControllable(props.value, props.defaultValue ?? "", "InlineEdit", "value");
  const [editingIn, setOwnEditing, editingControlled] = useControllable(props.editing, !!props.defaultEditing, "InlineEdit", "editing");
  const locked = !!props.disabled || !!props.readOnly;
  const editing = !locked && !!editingIn;
  const [draft, setDraft] = React.useState(value);
  const [error, setError] = React.useState(null);
  const [checking, setChecking] = React.useState(false);
  const [wasEditing, setWasEditing] = React.useState(editing);
  if (wasEditing !== editing) {
    setWasEditing(editing);
    if (editing) {
      setDraft(value);
      setError(null);
    }
    setChecking(false);
  }
  const field = React.useRef(null);
  const view = React.useRef(null);
  const refocus = React.useRef(false);
  const closing = React.useRef(false);
  const errorId = domId("srp-ie", React.useId()) + "-error";
  const [tries, setTries] = React.useState(0);
  const errorText = React.useRef(null);
  let t2;
  if ($[4] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t2 = [];
    $[4] = t2;
  } else {
    t2 = $[4];
  }
  React.useEffect(_temp, t2);
  let t3;
  let t4;
  if ($[5] !== tries) {
    t3 = () => {
      const t = errorText.current && errorText.current.textContent;
      if (tries && t) {
        announce(t);
      }
    };
    t4 = [tries];
    $[5] = tries;
    $[6] = t3;
    $[7] = t4;
  } else {
    t3 = $[6];
    t4 = $[7];
  }
  React.useEffect(t3, t4);
  let t5;
  if ($[8] !== editingControlled || $[9] !== props || $[10] !== setOwnEditing) {
    t5 = (on) => {
      if (!editingControlled) {
        setOwnEditing(on);
      }
      if (props.onEditingChange) {
        props.onEditingChange(on);
      }
    };
    $[8] = editingControlled;
    $[9] = props;
    $[10] = setOwnEditing;
    $[11] = t5;
  } else {
    t5 = $[11];
  }
  const setEditing = t5;
  let t6;
  if ($[12] !== setEditing) {
    t6 = () => setEditing(false);
    $[12] = setEditing;
    $[13] = t6;
  } else {
    t6 = $[13];
  }
  const stopEditing = useLatest(t6);
  let t7;
  let t8;
  if ($[14] !== editingIn || $[15] !== locked || $[16] !== stopEditing) {
    t7 = () => {
      if (locked && editingIn) {
        stopEditing.current();
      }
    };
    t8 = [locked, editingIn, stopEditing];
    $[14] = editingIn;
    $[15] = locked;
    $[16] = stopEditing;
    $[17] = t7;
    $[18] = t8;
  } else {
    t7 = $[17];
    t8 = $[18];
  }
  React.useEffect(t7, t8);
  let t9;
  if ($[19] !== locked || $[20] !== setEditing || $[21] !== value) {
    t9 = () => {
      if (locked) {
        return;
      }
      closing.current = false;
      setDraft(value);
      setError(null);
      setEditing(true);
    };
    $[19] = locked;
    $[20] = setEditing;
    $[21] = value;
    $[22] = t9;
  } else {
    t9 = $[22];
  }
  const open = t9;
  let t10;
  let t11;
  if ($[23] !== editing) {
    t10 = () => {
      if (editing && field.current) {
        closing.current = false;
        field.current.focus();
        field.current.select();
      }
    };
    t11 = [editing];
    $[23] = editing;
    $[24] = t10;
    $[25] = t11;
  } else {
    t10 = $[24];
    t11 = $[25];
  }
  React.useEffect(t10, t11);
  let t12;
  if ($[26] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t12 = () => field.current || view.current;
    $[26] = t12;
  } else {
    t12 = $[26];
  }
  useAutoFocus(props.autoFocus, t12);
  let t13;
  let t14;
  if ($[27] !== editing) {
    t13 = () => {
      if (editing || !refocus.current) {
        return;
      }
      refocus.current = false;
      const a = deepActive();
      if (view.current && (!a || a === document.body)) {
        view.current.focus();
      }
    };
    t14 = [editing];
    $[27] = editing;
    $[28] = t13;
    $[29] = t14;
  } else {
    t13 = $[28];
    t14 = $[29];
  }
  React.useEffect(t13, t14);
  const check = React.useRef(0);
  let t15;
  let t16;
  if ($[30] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t15 = () => () => {
      check.current = check.current + 1;
    };
    t16 = [];
    $[30] = t15;
    $[31] = t16;
  } else {
    t15 = $[30];
    t16 = $[31];
  }
  React.useEffect(t15, t16);
  const firstEditing = React.useRef(true);
  let t17;
  if ($[32] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t17 = () => {
      if (firstEditing.current) {
        firstEditing.current = false;
      } else {
        check.current = check.current + 1;
      }
    };
    $[32] = t17;
  } else {
    t17 = $[32];
  }
  let t18;
  if ($[33] !== editing) {
    t18 = [editing];
    $[33] = editing;
    $[34] = t18;
  } else {
    t18 = $[34];
  }
  React.useEffect(t17, t18);
  let t19;
  if ($[35] !== controlled || $[36] !== props || $[37] !== setEditing || $[38] !== setOwn || $[39] !== value) {
    t19 = (problem, text, keyboard) => {
      if (problem != null && problem !== false && problem !== "") {
        setError(problem);
        setTries(_temp2);
        return;
      }
      refocus.current = keyboard;
      closing.current = true;
      if (text !== value) {
        if (!controlled) {
          setOwn(text);
        }
        if (props.onValueChange) {
          props.onValueChange(text);
        }
      }
      setError(null);
      setEditing(false);
    };
    $[35] = controlled;
    $[36] = props;
    $[37] = setEditing;
    $[38] = setOwn;
    $[39] = value;
    $[40] = t19;
  } else {
    t19 = $[40];
  }
  const finish = t19;
  const checkingText = React.useRef(null);
  let t20;
  if ($[41] !== checking || $[42] !== draft || $[43] !== finish || $[44] !== props) {
    t20 = (keyboard_0) => {
      if (checking && checkingText.current === draft) {
        return;
      }
      const mine = check.current = check.current + 1;
      const text_0 = draft;
      const problem_0 = props.validate ? props.validate(text_0) : null;
      if (!isThenable(problem_0)) {
        setChecking(false);
        finish(problem_0, text_0, keyboard_0);
        return;
      }
      setChecking(true);
      checkingText.current = text_0;
      const here = () => {
        const a_0 = deepActive();
        return !a_0 || a_0 === document.body || a_0 === field.current;
      };
      problem_0.then((p) => {
        if (mine === check.current) {
          setChecking(false);
          finish(p, text_0, keyboard_0 && here());
        }
      }, () => {
        if (mine === check.current) {
          setChecking(false);
        }
      });
    };
    $[41] = checking;
    $[42] = draft;
    $[43] = finish;
    $[44] = props;
    $[45] = t20;
  } else {
    t20 = $[45];
  }
  const save = t20;
  let t21;
  if ($[46] !== props || $[47] !== setEditing || $[48] !== value) {
    t21 = () => {
      check.current = check.current + 1;
      setChecking(false);
      refocus.current = true;
      closing.current = true;
      setDraft(value);
      setError(null);
      setEditing(false);
      if (props.onCancel) {
        props.onCancel();
      }
    };
    $[46] = props;
    $[47] = setEditing;
    $[48] = value;
    $[49] = t21;
  } else {
    t21 = $[49];
  }
  const cancel = t21;
  let t22;
  if ($[50] !== props.inputProps) {
    t22 = props.inputProps || {};
    $[50] = props.inputProps;
    $[51] = t22;
  } else {
    t22 = $[51];
  }
  const ip = t22;
  let t23;
  if ($[52] !== cancel || $[53] !== ip || $[54] !== save) {
    t23 = (e) => {
      if (ip.onKeyDown) {
        ip.onKeyDown(e);
      }
      if (e.defaultPrevented || isComposing(e)) {
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        save(true);
      } else {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          cancel();
        }
      }
    };
    $[52] = cancel;
    $[53] = ip;
    $[54] = save;
    $[55] = t23;
  } else {
    t23 = $[55];
  }
  const onKeyDown = t23;
  let t24;
  if ($[56] !== checking || $[57] !== editing || $[58] !== ip || $[59] !== save) {
    t24 = (e_0) => {
      if (ip.onBlur) {
        ip.onBlur(e_0);
      }
      if (editing && !closing.current && !checking && deepActive() !== e_0.currentTarget) {
        save(false);
      }
    };
    $[56] = checking;
    $[57] = editing;
    $[58] = ip;
    $[59] = save;
    $[60] = t24;
  } else {
    t24 = $[60];
  }
  const onBlur = t24;
  const empty = value === "";
  const t25 = empty && "srp-inline-edit__text--placeholder";
  let t26;
  if ($[61] !== t25) {
    t26 = cn("srp-inline-edit__text", t25);
    $[61] = t25;
    $[62] = t26;
  } else {
    t26 = $[62];
  }
  const t27 = empty ? props.placeholder : value;
  let t28;
  if ($[63] !== t26 || $[64] !== t27) {
    t28 = /* @__PURE__ */ React.createElement("span", { className: t26 }, t27);
    $[63] = t26;
    $[64] = t27;
    $[65] = t28;
  } else {
    t28 = $[65];
  }
  const text_1 = t28;
  const t29 = "srp-inline-edit--size-" + size;
  const t30 = editing && "srp-inline-edit--editing";
  const t31 = props.disabled && "srp-inline-edit--disabled";
  const t32 = error != null && "srp-inline-edit--invalid";
  let t33;
  if ($[66] !== props.className || $[67] !== t29 || $[68] !== t30 || $[69] !== t31 || $[70] !== t32) {
    t33 = cn("srp-inline-edit", t29, t30, t31, t32, props.className);
    $[66] = props.className;
    $[67] = t29;
    $[68] = t30;
    $[69] = t31;
    $[70] = t32;
    $[71] = t33;
  } else {
    t33 = $[71];
  }
  const cls = t33;
  const t34 = props.disabled ? "" : void 0;
  const t35 = editing ? "editing" : "viewing";
  let t36;
  if ($[72] !== checking || $[73] !== draft || $[74] !== editing || $[75] !== empty || $[76] !== error || $[77] !== errorId || $[78] !== ip || $[79] !== locked || $[80] !== onBlur || $[81] !== onKeyDown || $[82] !== open || $[83] !== props.editLabel || $[84] !== props.label || $[85] !== props.placeholder || $[86] !== sds || $[87] !== size || $[88] !== text_1) {
    t36 = editing ? /* @__PURE__ */ React.createElement(Input, { ...ip, ref: field, size, "aria-label": props.label, value: draft, invalid: error != null || ip.invalid, "aria-describedby": cn(ip["aria-describedby"], error != null && errorId) || void 0, "aria-busy": checking || void 0, onChange: (e_1) => {
      closing.current = false;
      setDraft(e_1.target.value);
      if (checking) {
        check.current = check.current + 1;
        setChecking(false);
      }
      if (error != null) {
        setError(null);
      }
      if (ip.onChange) {
        ip.onChange(e_1);
      }
    }, onKeyDown, onBlur }) : locked ? /* @__PURE__ */ React.createElement("span", { className: "srp-inline-edit__view srp-inline-edit__view--static" }, text_1) : /* @__PURE__ */ React.createElement("button", { type: "button", ref: view, className: cn("srp-inline-edit__view", empty && !props.placeholder && "srp-inline-edit__view--blank"), onClick: open }, /* @__PURE__ */ React.createElement(VisuallyHidden, null, props.label, ": "), text_1, /* @__PURE__ */ React.createElement(VisuallyHidden, null, ", ", props.editLabel || sds.labels.edit), /* @__PURE__ */ React.createElement(Icon, { icon: icons.Edit, className: "srp-inline-edit__icon" }));
    $[72] = checking;
    $[73] = draft;
    $[74] = editing;
    $[75] = empty;
    $[76] = error;
    $[77] = errorId;
    $[78] = ip;
    $[79] = locked;
    $[80] = onBlur;
    $[81] = onKeyDown;
    $[82] = open;
    $[83] = props.editLabel;
    $[84] = props.label;
    $[85] = props.placeholder;
    $[86] = sds;
    $[87] = size;
    $[88] = text_1;
    $[89] = t36;
  } else {
    t36 = $[89];
  }
  let t37;
  if ($[90] !== editing || $[91] !== error || $[92] !== errorId) {
    t37 = editing && error != null ? /* @__PURE__ */ React.createElement("div", { className: "srp-inline-edit__error", id: errorId }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.Error, className: "srp-inline-edit__error-icon" }), /* @__PURE__ */ React.createElement("span", { ref: errorText }, error)) : null;
    $[90] = editing;
    $[91] = error;
    $[92] = errorId;
    $[93] = t37;
  } else {
    t37 = $[93];
  }
  let t38;
  if ($[94] !== cls || $[95] !== ref || $[96] !== rest || $[97] !== size || $[98] !== t34 || $[99] !== t35 || $[100] !== t36 || $[101] !== t37) {
    t38 = /* @__PURE__ */ React.createElement("div", { ...rest, ref, className: cls, "data-disabled": t34, "data-component": "inline-edit", "data-size": size, "data-state": t35 }, t36, t37);
    $[94] = cls;
    $[95] = ref;
    $[96] = rest;
    $[97] = size;
    $[98] = t34;
    $[99] = t35;
    $[100] = t36;
    $[101] = t37;
    $[102] = t38;
  } else {
    t38 = $[102];
  }
  return t38;
}
function _temp2(n) {
  return n + 1;
}
function _temp() {
  ensureAnnouncer();
}
var InlineEdit = /* @__PURE__ */ named("InlineEdit", InlineEditRender);
export {
  InlineEdit
};
//# sourceMappingURL=InlineEdit.js.map
