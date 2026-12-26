"use client";

// src/components/TransferList/TransferList.tsx
import { c as _c } from "../../internal/memoCache.js";
import { listFormat } from "../../internal/intl.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useMergedRef, cn, domId, omit } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { displayNumber } from "../../internal/numbers.js";
import { announce } from "../../internal/announce.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { useFieldsetDisabled } from "../../internal/useFieldsetDisabled.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { useRequired } from "../../internal/required.js";
import { FieldContext, useFieldControl } from "../../internal/field.js";
import { delegateFocus, useAutoFocus } from "../../internal/focus.js";
import { Checkbox, CheckboxGroup } from "../Checkbox/Checkbox.js";
import { Button } from "../Button/Button.js";
import { en as words } from "./labels.js";
function boxFor(boxes, o) {
  let box = boxes.get(o);
  if (!box) {
    box = /* @__PURE__ */ React.createElement(Checkbox, { key: o.value, value: o.value, disabled: o.disabled, description: o.description, form: "" }, o.label);
    boxes.set(o, box);
  }
  return box;
}
function TransferListRender(t0) {
  const $ = _c(66);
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
  let t1;
  if ($[3] !== props) {
    t1 = omit(props, {
      options: 1,
      value: 1,
      defaultValue: 1,
      onValueChange: 1,
      name: 1,
      form: 1,
      disabled: 1,
      readOnly: 1,
      invalid: 1,
      required: 1,
      "aria-required": 1,
      "aria-errormessage": 1,
      availableLabel: 1,
      chosenLabel: 1,
      className: 1,
      autoFocus: 1
    });
    $[3] = props;
    $[4] = t1;
  } else {
    t1 = $[4];
  }
  const rest = t1;
  const {
    options,
    value: valueIn,
    defaultValue,
    onValueChange,
    name,
    form,
    disabled,
    invalid,
    availableLabel,
    chosenLabel,
    className,
    autoFocus
  } = props;
  const nameRef = useNameCheck("TransferList", NAME_HOW.group);
  const sds = useSettings(words);
  const locale = useLocale();
  const byValue = new Map(options.map(_temp));
  const known = (vs) => [...new Set(vs)].filter((v) => byValue.has(v));
  let t2;
  if ($[5] !== defaultValue || $[6] !== known) {
    t2 = known(defaultValue);
    $[5] = defaultValue;
    $[6] = known;
    $[7] = t2;
  } else {
    t2 = $[7];
  }
  const [held, setOwn, controlled] = useControllable(valueIn, t2, "TransferList", "value");
  const chosen = known(held);
  let t3;
  if ($[8] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t3 = [];
    $[8] = t3;
  } else {
    t3 = $[8];
  }
  const [checkedLeft, setCheckedLeft] = React.useState(t3);
  let t4;
  if ($[9] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t4 = [];
    $[9] = t4;
  } else {
    t4 = $[9];
  }
  const [checkedRight, setCheckedRight] = React.useState(t4);
  const root = React.useRef(null);
  const id = domId("srp-transfer", React.useId());
  let t5;
  if ($[10] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t5 = () => root.current?.querySelector("input:enabled")?.focus();
    $[10] = t5;
  } else {
    t5 = $[10];
  }
  const {
    missing,
    onInvalid,
    reset: unmark
  } = useRequired(chosen.length > 0, t5);
  let t6;
  if ($[11] !== controlled || $[12] !== defaultValue || $[13] !== known || $[14] !== setCheckedRight || $[15] !== setOwn || $[16] !== unmark) {
    t6 = () => {
      if (!controlled) {
        setOwn(known(defaultValue));
      }
      setCheckedLeft([]);
      setCheckedRight([]);
      unmark();
    };
    $[11] = controlled;
    $[12] = defaultValue;
    $[13] = known;
    $[14] = setCheckedRight;
    $[15] = setOwn;
    $[16] = unmark;
    $[17] = t6;
  } else {
    t6 = $[17];
  }
  useFormReset(root, t6, form);
  const inDisabledFieldset = useFieldsetDisabled(root);
  const off = !!disabled || inDisabledFieldset;
  const readOnly = !!props.readOnly && !off;
  const required = !!props.required;
  const marked = !!invalid || missing;
  const isChosen = new Set(chosen);
  const left = options.filter((o_0) => !isChosen.has(o_0.value));
  const right = chosen.map((v_0) => byValue.get(v_0));
  const names = {
    left: availableLabel || sds.labels.transferAvailable,
    right: chosenLabel || sds.labels.transferChosen
  };
  const keep = _temp3;
  if (keep(left, checkedLeft).length !== checkedLeft.length) {
    setCheckedLeft(keep(left, checkedLeft));
  }
  if (keep(right, checkedRight).length !== checkedRight.length) {
    setCheckedRight(keep(right, checkedRight));
  }
  const moveable = _temp4;
  const spent = React.useRef(null);
  const move = (to) => {
    const from = to === "right" ? checkedLeft : checkedRight;
    const moving = to === "right" ? moveable(left, checkedLeft) : moveable(right, checkedRight);
    if (!moving.length || off || readOnly || spent.current === from) {
      return;
    }
    spent.current = from;
    const vs_0 = moving.map(_temp5);
    const gone = new Set(vs_0);
    const next = to === "right" ? [...chosen, ...vs_0] : chosen.filter((v_2) => !gone.has(v_2));
    if (!controlled) {
      setOwn(next);
    }
    if (onValueChange) {
      onValueChange(next);
    }
    (to === "right" ? setCheckedLeft : setCheckedRight)([]);
    const list_1 = listFormat(locale, {
      type: "conjunction"
    }).format(moving.map(_temp6));
    announce(sds.labels.transferMoved(list_1, to === "right" ? names.right : names.left));
  };
  let t7;
  if ($[18] !== nameRef) {
    t7 = (n) => {
      root.current = n;
      delegateFocus(n, () => n && n.querySelector("input:enabled"));
      nameRef(n);
    };
    $[18] = nameRef;
    $[19] = t7;
  } else {
    t7 = $[19];
  }
  const ref2 = useMergedRef(ref, t7);
  let t8;
  if ($[20] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t8 = () => root.current;
    $[20] = t8;
  } else {
    t8 = $[20];
  }
  useAutoFocus(autoFocus, t8);
  const [boxes] = React.useState(_temp7);
  let t9;
  if ($[21] !== boxes) {
    t9 = (o_5) => boxFor(boxes, o_5);
    $[21] = boxes;
    $[22] = t9;
  } else {
    t9 = $[22];
  }
  const boxOf = t9;
  const side = (which, list_2, checked_1, setChecked) => {
    const titleId = id + "-" + which;
    return /* @__PURE__ */ React.createElement("div", { className: "srp-transfer-list__side" }, /* @__PURE__ */ React.createElement("p", { id: titleId, className: "srp-transfer-list__title" }, names[which], " ", /* @__PURE__ */ React.createElement("span", { className: "srp-transfer-list__count" }, "(", displayNumber(list_2.length, locale), ")")), list_2.length ? /* @__PURE__ */ React.createElement(CheckboxGroup, { className: "srp-transfer-list__options", "aria-labelledby": titleId, size: "sm", value: keep(list_2, checked_1), onValueChange: (v_3) => setChecked(v_3.map(String)), invalid: marked, "aria-errormessage": marked ? props["aria-errormessage"] : void 0, disabled: off, readOnly }, list_2.length > 1 ? /* @__PURE__ */ React.createElement(Checkbox, { selectAll: true }, sds.labels.transferAll) : null, list_2.map(boxOf)) : /* @__PURE__ */ React.createElement("p", { className: "srp-transfer-list__empty" }, sds.labels.transferEmpty));
  };
  const canAdd = moveable(left, checkedLeft).length > 0;
  const canRemove = moveable(right, checkedRight).length > 0;
  const t10 = "group";
  const t11 = rest["aria-labelledby"] || (rest["aria-label"] ? void 0 : fieldLabel);
  const t12 = off || void 0;
  const t13 = off && "srp-transfer-list--disabled";
  let t14;
  if ($[23] !== className || $[24] !== t13) {
    t14 = cn("srp-transfer-list", t13, className);
    $[23] = className;
    $[24] = t13;
    $[25] = t14;
  } else {
    t14 = $[25];
  }
  const t15 = "transfer-list";
  const t16 = side("left", left, checkedLeft, setCheckedLeft);
  let t17;
  if ($[26] !== canAdd || $[27] !== canRemove || $[28] !== move || $[29] !== off || $[30] !== readOnly || $[31] !== sds) {
    t17 = readOnly ? null : /* @__PURE__ */ React.createElement("div", { className: "srp-transfer-list__moves" }, /* @__PURE__ */ React.createElement(Button, { variant: "secondary", size: "sm", endIcon: "arrow_forward", disabled: off || !canAdd, disabledReason: off ? void 0 : sds.labels.transferAddReason, onClick: () => move("right") }, sds.labels.transferAdd), /* @__PURE__ */ React.createElement(Button, { variant: "secondary", size: "sm", startIcon: "arrow_back", disabled: off || !canRemove, disabledReason: off ? void 0 : sds.labels.transferRemoveReason, onClick: () => move("left") }, sds.labels.transferRemove));
    $[26] = canAdd;
    $[27] = canRemove;
    $[28] = move;
    $[29] = off;
    $[30] = readOnly;
    $[31] = sds;
    $[32] = t17;
  } else {
    t17 = $[32];
  }
  let t18;
  if ($[33] !== checkedRight || $[34] !== right || $[35] !== setCheckedRight || $[36] !== side) {
    t18 = side("right", right, checkedRight, setCheckedRight);
    $[33] = checkedRight;
    $[34] = right;
    $[35] = setCheckedRight;
    $[36] = side;
    $[37] = t18;
  } else {
    t18 = $[37];
  }
  let t19;
  if ($[38] !== chosen || $[39] !== form || $[40] !== name || $[41] !== off) {
    t19 = name ? chosen.map((v_4) => /* @__PURE__ */ React.createElement("input", { key: v_4, type: "hidden", name, form, value: v_4, disabled: off })) : null;
    $[38] = chosen;
    $[39] = form;
    $[40] = name;
    $[41] = off;
    $[42] = t19;
  } else {
    t19 = $[42];
  }
  let t20;
  if ($[43] !== form || $[44] !== name || $[45] !== off) {
    t20 = name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", "data-srp-list": name, form, disabled: off }) : null;
    $[43] = form;
    $[44] = name;
    $[45] = off;
    $[46] = t20;
  } else {
    t20 = $[46];
  }
  let t21;
  if ($[47] !== chosen || $[48] !== form || $[49] !== off || $[50] !== onInvalid || $[51] !== readOnly || $[52] !== required) {
    t21 = required ? /* @__PURE__ */ React.createElement("input", { key: chosen.length ? "filled" : "empty", className: "srp-transfer-list__validity", tabIndex: -1, "aria-hidden": true, required: true, defaultValue: chosen.length ? "filled" : "", disabled: off || readOnly, form, onInvalid }) : null;
    $[47] = chosen;
    $[48] = form;
    $[49] = off;
    $[50] = onInvalid;
    $[51] = readOnly;
    $[52] = required;
    $[53] = t21;
  } else {
    t21 = $[53];
  }
  let t22;
  if ($[54] !== ref2 || $[55] !== rest || $[56] !== t11 || $[57] !== t12 || $[58] !== t14 || $[59] !== t16 || $[60] !== t17 || $[61] !== t18 || $[62] !== t19 || $[63] !== t20 || $[64] !== t21) {
    t22 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: ref2, role: t10, "aria-labelledby": t11, "aria-disabled": t12, className: t14, "data-component": t15 }, t16, t17, t18, t19, t20, t21);
    $[54] = ref2;
    $[55] = rest;
    $[56] = t11;
    $[57] = t12;
    $[58] = t14;
    $[59] = t16;
    $[60] = t17;
    $[61] = t18;
    $[62] = t19;
    $[63] = t20;
    $[64] = t21;
    $[65] = t22;
  } else {
    t22 = $[65];
  }
  return t22;
}
function _temp7() {
  return /* @__PURE__ */ new WeakMap();
}
function _temp6(o_4) {
  return o_4.label;
}
function _temp5(o_3) {
  return o_3.value;
}
function _temp4(list_0, checked_0) {
  const on = new Set(checked_0);
  return list_0.filter((o_2) => !o_2.disabled && on.has(o_2.value));
}
function _temp3(list, checked) {
  const there = new Set(list.map(_temp2));
  return checked.filter((v_1) => there.has(v_1));
}
function _temp2(o_1) {
  return o_1.value;
}
function _temp(o) {
  return [o.value, o];
}
var TransferList = /* @__PURE__ */ named("TransferList", TransferListRender);
export {
  TransferList
};
//# sourceMappingURL=TransferList.js.map
