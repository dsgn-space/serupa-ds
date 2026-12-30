"use client";

// src/components/TransferList/TransferList.tsx
import { c as _c } from "../../internal/memoCache.js";
import { listFormat } from "../../internal/intl.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useMergedRef, cn, domId, isInvalid, omit } from "../../internal/cn.js";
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
  const $ = _c(70);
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
      "aria-invalid": 1,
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
  let t7;
  if ($[18] !== invalid || $[19] !== missing || $[20] !== props) {
    t7 = isInvalid(invalid, props["aria-invalid"]) || missing;
    $[18] = invalid;
    $[19] = missing;
    $[20] = props;
    $[21] = t7;
  } else {
    t7 = $[21];
  }
  const marked = t7;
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
  let t8;
  if ($[22] !== nameRef) {
    t8 = (n) => {
      root.current = n;
      delegateFocus(n, () => n && n.querySelector("input:enabled"));
      nameRef(n);
    };
    $[22] = nameRef;
    $[23] = t8;
  } else {
    t8 = $[23];
  }
  const ref2 = useMergedRef(ref, t8);
  let t9;
  if ($[24] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t9 = () => root.current;
    $[24] = t9;
  } else {
    t9 = $[24];
  }
  useAutoFocus(autoFocus, t9);
  const [boxes] = React.useState(_temp7);
  let t10;
  if ($[25] !== boxes) {
    t10 = (o_5) => boxFor(boxes, o_5);
    $[25] = boxes;
    $[26] = t10;
  } else {
    t10 = $[26];
  }
  const boxOf = t10;
  const side = (which, list_2, checked_1, setChecked) => {
    const titleId = id + "-" + which;
    return /* @__PURE__ */ React.createElement("div", { className: "srp-transfer-list__side" }, /* @__PURE__ */ React.createElement("p", { id: titleId, className: "srp-transfer-list__title" }, names[which], " ", /* @__PURE__ */ React.createElement("span", { className: "srp-transfer-list__count" }, "(", displayNumber(list_2.length, locale), ")")), list_2.length ? /* @__PURE__ */ React.createElement(CheckboxGroup, { className: "srp-transfer-list__options", "aria-labelledby": titleId, size: "sm", value: keep(list_2, checked_1), onValueChange: (v_3) => setChecked(v_3.map(String)), invalid: marked, "aria-errormessage": marked ? props["aria-errormessage"] : void 0, disabled: off, readOnly }, list_2.length > 1 ? /* @__PURE__ */ React.createElement(Checkbox, { selectAll: true }, sds.labels.transferAll) : null, list_2.map(boxOf)) : /* @__PURE__ */ React.createElement("p", { className: "srp-transfer-list__empty" }, sds.labels.transferEmpty));
  };
  const canAdd = moveable(left, checkedLeft).length > 0;
  const canRemove = moveable(right, checkedRight).length > 0;
  const t11 = "group";
  const t12 = rest["aria-labelledby"] || (rest["aria-label"] ? void 0 : fieldLabel);
  const t13 = off || void 0;
  const t14 = off && "srp-transfer-list--disabled";
  let t15;
  if ($[27] !== className || $[28] !== t14) {
    t15 = cn("srp-transfer-list", t14, className);
    $[27] = className;
    $[28] = t14;
    $[29] = t15;
  } else {
    t15 = $[29];
  }
  const t16 = "transfer-list";
  const t17 = side("left", left, checkedLeft, setCheckedLeft);
  let t18;
  if ($[30] !== canAdd || $[31] !== canRemove || $[32] !== move || $[33] !== off || $[34] !== readOnly || $[35] !== sds) {
    t18 = readOnly ? null : /* @__PURE__ */ React.createElement("div", { className: "srp-transfer-list__moves" }, /* @__PURE__ */ React.createElement(Button, { variant: "secondary", size: "sm", endIcon: "arrow_forward", disabled: off || !canAdd, disabledReason: off ? void 0 : sds.labels.transferAddReason, onClick: () => move("right") }, sds.labels.transferAdd), /* @__PURE__ */ React.createElement(Button, { variant: "secondary", size: "sm", startIcon: "arrow_back", disabled: off || !canRemove, disabledReason: off ? void 0 : sds.labels.transferRemoveReason, onClick: () => move("left") }, sds.labels.transferRemove));
    $[30] = canAdd;
    $[31] = canRemove;
    $[32] = move;
    $[33] = off;
    $[34] = readOnly;
    $[35] = sds;
    $[36] = t18;
  } else {
    t18 = $[36];
  }
  let t19;
  if ($[37] !== checkedRight || $[38] !== right || $[39] !== setCheckedRight || $[40] !== side) {
    t19 = side("right", right, checkedRight, setCheckedRight);
    $[37] = checkedRight;
    $[38] = right;
    $[39] = setCheckedRight;
    $[40] = side;
    $[41] = t19;
  } else {
    t19 = $[41];
  }
  let t20;
  if ($[42] !== chosen || $[43] !== form || $[44] !== name || $[45] !== off) {
    t20 = name ? chosen.map((v_4) => /* @__PURE__ */ React.createElement("input", { key: v_4, type: "hidden", name, form, value: v_4, disabled: off })) : null;
    $[42] = chosen;
    $[43] = form;
    $[44] = name;
    $[45] = off;
    $[46] = t20;
  } else {
    t20 = $[46];
  }
  let t21;
  if ($[47] !== form || $[48] !== name || $[49] !== off) {
    t21 = name ? /* @__PURE__ */ React.createElement("input", { type: "hidden", "data-srp-list": name, form, disabled: off }) : null;
    $[47] = form;
    $[48] = name;
    $[49] = off;
    $[50] = t21;
  } else {
    t21 = $[50];
  }
  let t22;
  if ($[51] !== chosen || $[52] !== form || $[53] !== off || $[54] !== onInvalid || $[55] !== readOnly || $[56] !== required) {
    t22 = required ? /* @__PURE__ */ React.createElement("input", { key: chosen.length ? "filled" : "empty", className: "srp-transfer-list__validity", tabIndex: -1, "aria-hidden": true, required: true, defaultValue: chosen.length ? "filled" : "", disabled: off || readOnly, form, onInvalid }) : null;
    $[51] = chosen;
    $[52] = form;
    $[53] = off;
    $[54] = onInvalid;
    $[55] = readOnly;
    $[56] = required;
    $[57] = t22;
  } else {
    t22 = $[57];
  }
  let t23;
  if ($[58] !== ref2 || $[59] !== rest || $[60] !== t12 || $[61] !== t13 || $[62] !== t15 || $[63] !== t17 || $[64] !== t18 || $[65] !== t19 || $[66] !== t20 || $[67] !== t21 || $[68] !== t22) {
    t23 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: ref2, role: t11, "aria-labelledby": t12, "aria-disabled": t13, className: t15, "data-component": t16 }, t17, t18, t19, t20, t21, t22);
    $[58] = ref2;
    $[59] = rest;
    $[60] = t12;
    $[61] = t13;
    $[62] = t15;
    $[63] = t17;
    $[64] = t18;
    $[65] = t19;
    $[66] = t20;
    $[67] = t21;
    $[68] = t22;
    $[69] = t23;
  } else {
    t23 = $[69];
  }
  return t23;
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
