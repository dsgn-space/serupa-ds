"use client";

// src/components/Checkbox/Checkbox.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { useControlSize } from "../../internal/controlSize.js";
import { cn, domId, isInvalid, oneOf, omit, useMergedRef, SIZES, useIsoLayoutEffect, useLatest } from "../../internal/cn.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { Icon } from "../Icon/Icon.js";
import { asIcon } from "../Icon/asIcon.js";
import { named } from "../../internal/component.js";
import { useFieldControl } from "../../internal/field.js";
import { useSettings } from "../../internal/provider.js";
import * as icons from "../../material/builtin.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { warnOnce } from "../../internal/warn.js";
import { markKeyFocus } from "../../internal/keyFocus.js";
import { listenForInput } from "../../internal/lastInput.js";
import { delegateFocus, useAutoFocus } from "../../internal/focus.js";
import { en as words } from "./labels.js";
function boxView(g, key, all) {
  const head = [g.name, g.size, g.variant, g.labelPlacement, g.invalid, g.errorMessage, g.disabled, g.required, g.readOnly, g.resets].join("|");
  if (all) {
    let enabled = 0, on = 0;
    g.boxes.forEach((dis, k) => {
      if (!dis) {
        enabled++;
        if (g.on.has(k)) on++;
      }
    });
    return head + "|" + enabled + "/" + on;
  }
  return head + "|" + g.on.has(key) + "|" + (g.required && g.none);
}
var VARIANTS = ["plain", "card"];
var PLACEMENTS = ["end", "start"];
var noSubscribe = () => () => {
};
var GroupContext = /* @__PURE__ */ React.createContext(null);
var GROUP_OWN = {
  name: 1,
  value: 1,
  defaultValue: 1,
  onValueChange: 1,
  orientation: 1,
  size: 1,
  variant: 1,
  labelPlacement: 1,
  invalid: 1,
  disabled: 1,
  required: 1,
  readOnly: 1,
  children: 1,
  className: 1,
  autoFocus: 1
};
function childBoxes(children, disabled, out = /* @__PURE__ */ new Map()) {
  React.Children.forEach(children, (c) => {
    if (!React.isValidElement(c)) return;
    if (c.type === Checkbox) {
      if (!c.props.selectAll && c.props.value != null && String(c.props.value) !== "") out.set(String(c.props.value), disabled || !!c.props.disabled);
    } else childBoxes(c.props.children, disabled, out);
  });
  return out;
}
function groupStore(first, live) {
  let state = first;
  const listeners = /* @__PURE__ */ new Set();
  const ctx = {
    get: () => state,
    subscribe(l) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    register: (v, dis) => live.current.register(v, dis),
    setDisabled: (v, dis) => live.current.setDisabled(v, dis),
    toggle: (v, on, e) => live.current.toggle(v, on, e),
    toggleAll: (on, e) => live.current.toggleAll(on, e)
  };
  return {
    ctx,
    publish(next) {
      state = next;
      listeners.forEach((l) => l());
    }
  };
}
function CheckboxGroupRender(t0) {
  const $ = _c(16);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, GROUP_OWN);
  const autoName = domId("srp-cbg", React.useId());
  const [chosen, setOwn, controlled] = useControllable(props.value, props.defaultValue || [], "CheckboxGroup", "value");
  const raw = chosen || [];
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  delete rest["aria-invalid"];
  const errorMessage = invalid ? rest["aria-errormessage"] : void 0;
  delete rest["aria-errormessage"];
  const orientation = props.orientation === "horizontal" ? "horizontal" : "vertical";
  const root = React.useRef(null);
  const [resets, rerender] = React.useState(0);
  useFormReset(root, function() {
    if (!controlled) {
      setOwn(props.defaultValue || []);
    }
    rerender(_temp);
  });
  const [boxes, setBoxes] = React.useState(_temp2);
  const [held, setHeld] = React.useState(_temp3);
  const typed = new Map(held);
  for (const v of raw) {
    typed.set(String(v), v);
  }
  const latest = useLatest(raw);
  const emit = function(next, e) {
    const order = [...boxes.keys()].filter((k) => next.has(k)).concat([...next].filter((k_0) => !boxes.has(k_0)));
    const out = order.map((k_1) => typed.has(k_1) ? typed.get(k_1) : k_1);
    if (!controlled) {
      setOwn(out);
    }
    if (props.onValueChange) {
      props.onValueChange(out, {
        event: e
      });
    }
  };
  const known = boxes.size ? boxes : childBoxes(props.children, !!props.disabled);
  const around = useControlSize(props.size);
  const values = raw.map(String);
  const state = {
    name: props.name || autoName,
    values,
    on: new Set(values),
    none: !values.some((v_0) => known.has(v_0)),
    size: around,
    variant: props.variant,
    labelPlacement: props.labelPlacement,
    invalid,
    errorMessage,
    disabled: !!props.disabled,
    required: !!props.required,
    readOnly: !!props.readOnly && !props.disabled,
    resets,
    boxes: known
  };
  let t1;
  if ($[0] !== boxes || $[1] !== emit || $[2] !== latest) {
    t1 = {
      register(v_1, dis) {
        const k_2 = String(v_1);
        setBoxes((m) => new Map(m).set(k_2, dis));
        setHeld((m_0) => m_0.get(k_2) === v_1 ? m_0 : new Map(m_0).set(k_2, v_1));
        return () => setBoxes((m_1) => {
          const n_0 = new Map(m_1);
          n_0.delete(k_2);
          return n_0;
        });
      },
      setDisabled(v_2, dis_0) {
        const k_3 = String(v_2);
        setBoxes((m_2) => !m_2.has(k_3) || m_2.get(k_3) === dis_0 ? m_2 : new Map(m_2).set(k_3, dis_0));
      },
      toggle(v_3, on, e_0) {
        const next_0 = new Set(latest.current.map(String));
        if (on) {
          next_0.add(v_3);
        } else {
          next_0.delete(v_3);
        }
        emit(next_0, e_0);
      },
      toggleAll(on_0, e_1) {
        const next_1 = new Set(latest.current.map(String));
        boxes.forEach((dis_1, k_4) => {
          if (!dis_1) {
            if (on_0) {
              next_1.add(k_4);
            } else {
              next_1.delete(k_4);
            }
          }
        });
        emit(next_1, e_1);
      }
    };
    $[0] = boxes;
    $[1] = emit;
    $[2] = latest;
    $[3] = t1;
  } else {
    t1 = $[3];
  }
  const api = t1;
  const live = useLatest(api);
  const [st] = React.useState(() => groupStore(state, live));
  useIsoLayoutEffect(function() {
    st.publish(state);
  });
  let t2;
  if ($[4] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t2 = () => root.current;
    $[4] = t2;
  } else {
    t2 = $[4];
  }
  useAutoFocus(props.autoFocus, t2);
  let t3;
  if ($[5] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t3 = function(n_1) {
      root.current = n_1;
      delegateFocus(n_1, () => n_1 && n_1.querySelector("input:enabled"));
    };
    $[5] = t3;
  } else {
    t3 = $[5];
  }
  const groupRef = useMergedRef(ref, t3);
  const t4 = "group";
  const t5 = props.disabled || void 0;
  const t6 = cn("srp-checkbox-group", "srp-checkbox-group--" + orientation, props.variant === "card" && "srp-checkbox-group--card", props.labelPlacement === "start" && "srp-checkbox-group--label-start", invalid && "srp-checkbox-group--invalid", props.className);
  let t7;
  if ($[6] !== props.children || $[7] !== st.ctx) {
    t7 = /* @__PURE__ */ React.createElement(GroupContext.Provider, { value: st.ctx }, props.children);
    $[6] = props.children;
    $[7] = st.ctx;
    $[8] = t7;
  } else {
    t7 = $[8];
  }
  let t8;
  if ($[9] !== groupRef || $[10] !== orientation || $[11] !== rest || $[12] !== t5 || $[13] !== t6 || $[14] !== t7) {
    t8 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: groupRef, role: t4, "aria-disabled": t5, className: t6, "data-component": "checkbox-group", "data-orientation": orientation }, t7);
    $[9] = groupRef;
    $[10] = orientation;
    $[11] = rest;
    $[12] = t5;
    $[13] = t6;
    $[14] = t7;
    $[15] = t8;
  } else {
    t8 = $[15];
  }
  return t8;
}
function _temp3() {
  return /* @__PURE__ */ new Map();
}
function _temp2() {
  return /* @__PURE__ */ new Map();
}
function _temp(n) {
  return n + 1;
}
var CheckboxGroup = /* @__PURE__ */ named("CheckboxGroup", CheckboxGroupRender);
var OWN = {
  size: 1,
  icon: 1,
  variant: 1,
  labelPlacement: 1,
  invalid: 1,
  indeterminate: 1,
  selectAll: 1,
  onCheckedChange: 1,
  description: 1,
  children: 1,
  className: 1,
  style: 1,
  type: 1
};
function CheckboxRender(t0) {
  const $ = _c(52);
  const {
    ref,
    ...t1
  } = t0;
  let props = t1;
  const nameRef = useNameCheck("Checkbox", NAME_HOW.label);
  if (process.env.NODE_ENV !== "production" && props.label != null) {
    warnOnce("label-prop", "Checkbox: label isn't one of its props, so it lands on the <input> as an attribute and names nothing. Put the text in children.", "label-prop:Checkbox");
  }
  const store = React.useContext(GroupContext);
  const key = props.value == null ? "" : String(props.value);
  const all = !!(store && props.selectAll);
  let t2;
  let t3;
  if ($[0] !== all || $[1] !== key || $[2] !== store) {
    t2 = () => store ? boxView(store.get(), key, all) : "";
    t3 = () => store ? boxView(store.get(), key, all) : "";
    $[0] = all;
    $[1] = key;
    $[2] = store;
    $[3] = t2;
    $[4] = t3;
  } else {
    t2 = $[3];
    t3 = $[4];
  }
  React.useSyncExternalStore(store ? store.subscribe : noSubscribe, t2, t3);
  const group = store ? Object.assign({}, store.get(), {
    register: store.register,
    setDisabled: store.setDisabled,
    toggle: store.toggle,
    toggleAll: store.toggleAll
  }) : null;
  const fromField = useFieldControl(props);
  if (!group) {
    props = fromField;
  }
  const rest = omit(props, OWN);
  const outer = useControlSize(void 0);
  const size = oneOf(SIZES, props.size, oneOf(SIZES, group ? group.size : outer, "md"));
  const card = oneOf(VARIANTS, props.variant, oneOf(VARIANTS, group && group.variant, "plain")) === "card";
  const labelFirst = oneOf(PLACEMENTS, props.labelPlacement, oneOf(PLACEMENTS, group && group.labelPlacement, "end")) === "start";
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  if (invalid || group && group.invalid) {
    rest["aria-invalid"] = true;
  }
  if (group && group.invalid && group.errorMessage && rest["aria-errormessage"] == null) {
    rest["aria-errormessage"] = group.errorMessage;
    rest["aria-describedby"] = cn(rest["aria-describedby"], group.errorMessage);
  }
  let mixed = !!props.indeterminate;
  let need = false;
  const counted = !!group && !all && key !== "";
  const labels = useSettings(words).labels;
  const boxDisabled = !!(rest.disabled || group && group.disabled);
  const disabledNow = useLatest(boxDisabled);
  let t4;
  if ($[5] !== counted || $[6] !== key) {
    t4 = [counted, key];
    $[5] = counted;
    $[6] = key;
    $[7] = t4;
  } else {
    t4 = $[7];
  }
  useIsoLayoutEffect(function() {
    return counted && group ? group.register(props.value, disabledNow.current) : void 0;
  }, t4);
  let t5;
  if ($[8] !== boxDisabled || $[9] !== counted || $[10] !== key) {
    t5 = [counted, key, boxDisabled];
    $[8] = boxDisabled;
    $[9] = counted;
    $[10] = key;
    $[11] = t5;
  } else {
    t5 = $[11];
  }
  useIsoLayoutEffect(function() {
    if (counted && group) {
      group.setDisabled(props.value, boxDisabled);
    }
  }, t5);
  if (group) {
    const ownChange = rest.onChange;
    delete rest.defaultChecked;
    if (group.disabled) {
      rest.disabled = true;
    }
    if (group.readOnly) {
      rest.readOnly = true;
    }
    if (all) {
      const enabled = [...group.boxes].filter(_temp4).map(_temp5);
      const on = enabled.filter((k_0) => group.on.has(k_0)).length;
      rest.checked = enabled.length > 0 && on === enabled.length;
      mixed = on > 0 && on < enabled.length;
      if (!enabled.length) {
        rest.disabled = true;
      }
      delete rest.name;
      rest.onChange = function(e) {
        if (ownChange) {
          ownChange(e);
        }
        group.toggleAll(on < enabled.length, e);
      };
    } else {
      rest.name = group.name;
      rest.checked = group.on.has(key);
      rest.onChange = function(e_0) {
        if (ownChange) {
          ownChange(e_0);
        }
        group.toggle(key, e_0.currentTarget.checked, e_0);
      };
      if (group.required && group.none) {
        rest.required = true;
      }
      need = !!rest.required;
    }
  }
  const checkedChange = props.onCheckedChange;
  if (checkedChange) {
    const before = rest.onChange;
    rest.onChange = function(e_1) {
      if (before) {
        before(e_1);
      }
      checkedChange(e_1.currentTarget.checked, {
        event: e_1
      });
    };
  }
  const readOnly = !!rest.readOnly && !rest.disabled;
  if (readOnly) {
    rest["aria-readonly"] = true;
    rest.onChange = _temp6;
    const onClick = rest.onClick;
    rest.onClick = (e_3) => {
      if (onClick) {
        onClick(e_3);
      }
      e_3.preventDefault();
    };
  }
  const own = React.useRef(null);
  let t6;
  if ($[12] !== nameRef) {
    t6 = function(node) {
      own.current = node;
      nameRef(node);
    };
    $[12] = nameRef;
    $[13] = t6;
  } else {
    t6 = $[13];
  }
  const setRefs = useMergedRef(ref, t6);
  let t7;
  if ($[14] !== mixed) {
    t7 = function() {
      const i = own.current;
      if (i) {
        i.indeterminate = mixed;
        i.removeAttribute("data-indeterminate");
      }
    };
    $[14] = mixed;
    $[15] = t7;
  } else {
    t7 = $[15];
  }
  useIsoLayoutEffect(t7);
  const mixedNow = useLatest(mixed);
  let t8;
  let t9;
  if ($[16] !== mixedNow) {
    t8 = function() {
      const i_0 = own.current;
      if (!i_0) {
        return;
      }
      const put = () => {
        queueMicrotask(function() {
          i_0.indeterminate = mixedNow.current;
        });
      };
      i_0.addEventListener("change", put);
      return () => {
        i_0.removeEventListener("change", put);
      };
    };
    t9 = [mixedNow];
    $[16] = mixedNow;
    $[17] = t8;
    $[18] = t9;
  } else {
    t8 = $[17];
    t9 = $[18];
  }
  React.useEffect(t8, t9);
  const said = React.useRef(false);
  let t10;
  if ($[19] !== labels || $[20] !== need) {
    t10 = function() {
      if (!own.current || !need && !said.current) {
        return;
      }
      own.current.setCustomValidity(need ? labels.selectAtLeastOne : "");
      said.current = need;
    };
    $[19] = labels;
    $[20] = need;
    $[21] = t10;
  } else {
    t10 = $[21];
  }
  useIsoLayoutEffect(t10);
  markKeyFocus(rest);
  let t11;
  if ($[22] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t11 = [];
    $[22] = t11;
  } else {
    t11 = $[22];
  }
  useIsoLayoutEffect(listenForInput, t11);
  const base = domId("srp-cb", React.useId());
  const labelId = base + "-label";
  const descId = base + "-desc";
  const hasLabel = props.children != null && props.children !== false && props.children !== "";
  const hasDesc = props.description != null && props.description !== false && props.description !== "";
  if (hasDesc) {
    rest["aria-describedby"] = cn(rest["aria-describedby"], descId);
  }
  if (hasDesc && hasLabel && rest["aria-label"] == null && rest["aria-labelledby"] == null) {
    rest["aria-labelledby"] = labelId;
  }
  const t12 = cn("srp-checkbox", "srp-checkbox--size-" + size, card && "srp-checkbox--card", labelFirst && "srp-checkbox--label-start", (invalid || group && group.invalid) && "srp-checkbox--invalid", rest.disabled && "srp-checkbox--disabled", readOnly && "srp-checkbox--readonly", !hasLabel && !hasDesc && "srp-checkbox--bare", props.className);
  const t13 = invalid || group && group.invalid ? "" : void 0;
  const t14 = readOnly ? "" : void 0;
  const t15 = mixed ? "" : void 0;
  let t16;
  if ($[23] !== rest || $[24] !== setRefs || $[25] !== t15) {
    t16 = /* @__PURE__ */ React.createElement("input", { ...rest, ref: setRefs, type: "checkbox", className: "srp-checkbox__input", "data-indeterminate": t15, key: "input" });
    $[23] = rest;
    $[24] = setRefs;
    $[25] = t15;
    $[26] = t16;
  } else {
    t16 = $[26];
  }
  const t17 = mixed ? icons.Remove : icons.Check;
  let t18;
  if ($[27] !== t17) {
    t18 = /* @__PURE__ */ React.createElement("span", { className: "srp-checkbox__icon", "aria-hidden": true, key: "icon" }, /* @__PURE__ */ React.createElement(Icon, { icon: t17 }));
    $[27] = t17;
    $[28] = t18;
  } else {
    t18 = $[28];
  }
  let t19;
  if ($[29] !== t16 || $[30] !== t18) {
    t19 = /* @__PURE__ */ React.createElement("span", { className: "srp-checkbox__control", key: "control" }, t16, t18);
    $[29] = t16;
    $[30] = t18;
    $[31] = t19;
  } else {
    t19 = $[31];
  }
  let t20;
  if ($[32] !== hasDesc || $[33] !== hasLabel || $[34] !== props.icon) {
    t20 = props.icon != null && (hasLabel || hasDesc) ? /* @__PURE__ */ React.createElement("span", { className: "srp-checkbox__lead", "aria-hidden": true, key: "lead" }, asIcon(props.icon)) : null;
    $[32] = hasDesc;
    $[33] = hasLabel;
    $[34] = props.icon;
    $[35] = t20;
  } else {
    t20 = $[35];
  }
  let t21;
  if ($[36] !== descId || $[37] !== hasDesc || $[38] !== hasLabel || $[39] !== labelId || $[40] !== props.children || $[41] !== props.description) {
    t21 = hasLabel || hasDesc ? /* @__PURE__ */ React.createElement("span", { className: "srp-checkbox__text", key: "text" }, hasLabel ? /* @__PURE__ */ React.createElement("span", { className: "srp-checkbox__label", id: labelId, key: "label" }, props.children) : null, hasDesc ? /* @__PURE__ */ React.createElement("span", { className: "srp-checkbox__description", id: descId, key: "desc" }, props.description) : null) : null;
    $[36] = descId;
    $[37] = hasDesc;
    $[38] = hasLabel;
    $[39] = labelId;
    $[40] = props.children;
    $[41] = props.description;
    $[42] = t21;
  } else {
    t21 = $[42];
  }
  let t22;
  if ($[43] !== props.style || $[44] !== size || $[45] !== t12 || $[46] !== t13 || $[47] !== t14 || $[48] !== t19 || $[49] !== t20 || $[50] !== t21) {
    t22 = /* @__PURE__ */ React.createElement("label", { className: t12, "data-invalid": t13, "data-readonly": t14, style: props.style, "data-component": "checkbox", "data-size": size }, t19, t20, t21);
    $[43] = props.style;
    $[44] = size;
    $[45] = t12;
    $[46] = t13;
    $[47] = t14;
    $[48] = t19;
    $[49] = t20;
    $[50] = t21;
    $[51] = t22;
  } else {
    t22 = $[51];
  }
  return t22;
}
function _temp6(e_2) {
  e_2.stopPropagation();
}
function _temp5(t0) {
  const [k] = t0;
  return k;
}
function _temp4(t0) {
  const [, dis] = t0;
  return !dis;
}
var Checkbox = /* @__PURE__ */ named("Checkbox", CheckboxRender);
export {
  Checkbox,
  CheckboxGroup
};
//# sourceMappingURL=Checkbox.js.map
