"use client";

// src/components/HoverCard/HoverCard.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, domId, elementRef, omit, useMergedRef, useLatest } from "../../internal/cn.js";
import { oneElement, useTriggerRef } from "../../internal/trigger.js";
import { useAnchoredLayer } from "../../internal/useAnchoredLayer.js";
import { useExit } from "../../internal/useExit.js";
import { named } from "../../internal/component.js";
import { isComposing } from "../../internal/ime.js";
import { cardIntent, cardLeave } from "../../internal/timing.js";
import { useControllable } from "../../internal/controllable.js";
import { activeIn } from "../../internal/root.js";
var theirs = (f, e) => {
  if (typeof f === "function") f(e);
};
var Panel = "span";
function Trigger({
  element,
  add
}) {
  return React.cloneElement(element, add);
}
var OWN = {
  trigger: 1,
  children: 1,
  placement: 1,
  openDelay: 1,
  closeDelay: 1,
  open: 1,
  defaultOpen: 1,
  onOpenChange: 1,
  disabled: 1,
  className: 1,
  style: 1,
  onBlur: 1,
  onFocus: 1,
  onPointerEnter: 1,
  onPointerLeave: 1
};
function HoverCardRender(t0) {
  const $ = _c(106);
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
  const t1 = React.useId();
  let t2;
  if ($[3] !== t1) {
    t2 = domId("srp-hcard", t1);
    $[3] = t1;
    $[4] = t2;
  } else {
    t2 = $[4];
  }
  const own = t2;
  const id = props.id || own;
  const [shown, setInner, controlled] = useControllable(props.open, !!props.defaultOpen, "HoverCard", "open");
  const open = !props.disabled && !!shown;
  const cardRef = React.useRef(null);
  const triggerRef = React.useRef(null);
  const timer = React.useRef(void 0);
  const ask = useLatest(props.onOpenChange);
  const openRef = useLatest(open);
  const shownRef = useLatest(!!shown);
  const off = useLatest(!!props.disabled);
  let t3;
  if ($[5] !== ask || $[6] !== controlled || $[7] !== off || $[8] !== setInner || $[9] !== shownRef) {
    t3 = (v, reason) => {
      window.clearTimeout(timer.current);
      if (v === shownRef.current || v && off.current) {
        return;
      }
      if (!controlled) {
        setInner(v);
      }
      if (ask.current) {
        ask.current(v, {
          reason
        });
      }
    };
    $[5] = ask;
    $[6] = controlled;
    $[7] = off;
    $[8] = setInner;
    $[9] = shownRef;
    $[10] = t3;
  } else {
    t3 = $[10];
  }
  const set = t3;
  const muted = React.useRef(false);
  const armed = React.useRef(null);
  let t4;
  if ($[11] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t4 = () => {
      if (armed.current) {
        document.removeEventListener("keydown", armed.current, true);
      }
      armed.current = null;
    };
    $[11] = t4;
  } else {
    t4 = $[11];
  }
  const unarm = t4;
  let t5;
  if ($[12] !== off || $[13] !== openRef || $[14] !== set) {
    t5 = (v_0, ms, reason_0) => {
      window.clearTimeout(timer.current);
      unarm();
      if (v_0 && (muted.current || off.current)) {
        return;
      }
      timer.current = window.setTimeout(() => {
        unarm();
        set(v_0, reason_0);
      }, ms);
      if (!v_0 || openRef.current) {
        return;
      }
      const esc = (e) => {
        if (e.key !== "Escape" || isComposing(e)) {
          return;
        }
        window.clearTimeout(timer.current);
        unarm();
        muted.current = true;
      };
      armed.current = esc;
      document.addEventListener("keydown", esc, true);
    };
    $[12] = off;
    $[13] = openRef;
    $[14] = set;
    $[15] = t5;
  } else {
    t5 = $[15];
  }
  const later = t5;
  let t6;
  if ($[16] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t6 = () => {
      muted.current = false;
    };
    $[16] = t6;
  } else {
    t6 = $[16];
  }
  const unmute = t6;
  let t7;
  if ($[17] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t7 = () => window.clearTimeout(timer.current);
    $[17] = t7;
  } else {
    t7 = $[17];
  }
  const stay = t7;
  let t8;
  let t9;
  if ($[18] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t8 = () => () => {
      window.clearTimeout(timer.current);
      unarm();
    };
    t9 = [];
    $[18] = t8;
    $[19] = t9;
  } else {
    t8 = $[18];
    t9 = $[19];
  }
  React.useEffect(t8, t9);
  const openDelay = props.openDelay == null ? cardIntent : props.openDelay;
  const closeDelay = props.closeDelay == null ? cardLeave : props.closeDelay;
  const exit = useExit(open, cardRef);
  let t10;
  if ($[20] !== set) {
    t10 = () => set(false, "outside");
    $[20] = set;
    $[21] = t10;
  } else {
    t10 = $[21];
  }
  let t11;
  if ($[22] !== props.children || $[23] !== props.placement || $[24] !== t10) {
    t11 = {
      placement: props.placement,
      offsetVar: "--srp-hover-card-offset",
      watch: props.children,
      onOutside: t10,
      inside: triggerRef
    };
    $[22] = props.children;
    $[23] = props.placement;
    $[24] = t10;
    $[25] = t11;
  } else {
    t11 = $[25];
  }
  useAnchoredLayer(open, cardRef, triggerRef, t11);
  let t12;
  let t13;
  if ($[26] !== open || $[27] !== set) {
    t12 = () => {
      if (!open) {
        return;
      }
      const esc_0 = (e_0) => {
        if (e_0.key !== "Escape" || isComposing(e_0)) {
          return;
        }
        e_0.preventDefault();
        e_0.stopPropagation();
        const card = cardRef.current;
        const back = !!card && e_0.composedPath().includes(card);
        set(false, "escape");
        if (back && triggerRef.current) {
          triggerRef.current.focus();
        }
      };
      document.addEventListener("keydown", esc_0, true);
      return () => document.removeEventListener("keydown", esc_0, true);
    };
    t13 = [open, set];
    $[26] = open;
    $[27] = set;
    $[28] = t12;
    $[29] = t13;
  } else {
    t12 = $[28];
    t13 = $[29];
  }
  React.useEffect(t12, t13);
  let t14;
  if ($[30] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t14 = (to) => !!to && (!!cardRef.current && cardRef.current.contains(to) || !!triggerRef.current && triggerRef.current.contains(to));
    $[30] = t14;
  } else {
    t14 = $[30];
  }
  const within = t14;
  let t15;
  if ($[31] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t15 = () => {
      const a = activeIn(cardRef.current || triggerRef.current);
      return !!a && within(a) && (!a.matches || a.matches(":focus-visible"));
    };
    $[31] = t15;
  } else {
    t15 = $[31];
  }
  const keyboardIn = t15;
  let t16;
  if ($[32] !== closeDelay || $[33] !== later) {
    t16 = (e_1) => {
      if (!within(e_1.relatedTarget)) {
        unmute();
        later(false, closeDelay, "blur");
      }
    };
    $[32] = closeDelay;
    $[33] = later;
    $[34] = t16;
  } else {
    t16 = $[34];
  }
  const blurred = t16;
  const touch = _temp;
  const hovered = React.useRef(false);
  const focused = React.useRef(false);
  let t17;
  if ($[35] !== props.disabled || $[36] !== set) {
    t17 = () => {
      if (!props.disabled && !hovered.current && !focused.current) {
        set(true, "hover");
      }
    };
    $[35] = props.disabled;
    $[36] = set;
    $[37] = t17;
  } else {
    t17 = $[37];
  }
  const fromInterest = t17;
  const interest = useLatest(fromInterest);
  let t18;
  let t19;
  if ($[38] !== interest) {
    t18 = () => {
      const card_0 = cardRef.current;
      if (!card_0) {
        return;
      }
      const on = (e_3) => {
        e_3.preventDefault();
        interest.current();
      };
      const lose = _temp2;
      card_0.addEventListener("interest", on);
      card_0.addEventListener("loseinterest", lose);
      return () => {
        card_0.removeEventListener("interest", on);
        card_0.removeEventListener("loseinterest", lose);
      };
    };
    t19 = [interest];
    $[38] = interest;
    $[39] = t18;
    $[40] = t19;
  } else {
    t18 = $[39];
    t19 = $[40];
  }
  React.useEffect(t18, t19);
  const child = oneElement(props.trigger, "HoverCard", "trigger");
  useTriggerRef(triggerRef, "HoverCard");
  const cp = child.props;
  const childRef = elementRef(child);
  let t20;
  if ($[41] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t20 = (n) => {
      triggerRef.current = n;
    };
    $[41] = t20;
  } else {
    t20 = $[41];
  }
  const triggerRefs = useMergedRef(childRef, t20);
  let t21;
  if ($[42] !== id) {
    t21 = {
      interestfor: id
    };
    $[42] = id;
    $[43] = t21;
  } else {
    t21 = $[43];
  }
  const t22 = t21;
  let t23;
  if ($[44] !== cp || $[45] !== later || $[46] !== openDelay || $[47] !== openRef) {
    t23 = (e_5) => {
      theirs(cp.onPointerEnter, e_5);
      if (touch(e_5)) {
        return;
      }
      hovered.current = true;
      if (openRef.current) {
        stay();
      } else {
        later(true, openDelay, "hover");
      }
    };
    $[44] = cp;
    $[45] = later;
    $[46] = openDelay;
    $[47] = openRef;
    $[48] = t23;
  } else {
    t23 = $[48];
  }
  let t24;
  if ($[49] !== closeDelay || $[50] !== cp || $[51] !== later) {
    t24 = (e_6) => {
      theirs(cp.onPointerLeave, e_6);
      if (!touch(e_6)) {
        hovered.current = false;
        unmute();
        if (!keyboardIn()) {
          later(false, closeDelay, "hover");
        }
      }
    };
    $[49] = closeDelay;
    $[50] = cp;
    $[51] = later;
    $[52] = t24;
  } else {
    t24 = $[52];
  }
  let t25;
  if ($[53] !== cp || $[54] !== later || $[55] !== openDelay || $[56] !== openRef) {
    t25 = (e_7) => {
      theirs(cp.onFocus, e_7);
      const t = e_7.target;
      if (openRef.current) {
        stay();
      } else {
        if (!t.matches || t.matches(":focus-visible")) {
          focused.current = true;
          later(true, openDelay, "focus");
        }
      }
    };
    $[53] = cp;
    $[54] = later;
    $[55] = openDelay;
    $[56] = openRef;
    $[57] = t25;
  } else {
    t25 = $[57];
  }
  let t26;
  if ($[58] !== blurred || $[59] !== cp) {
    t26 = (e_8) => {
      theirs(cp.onBlur, e_8);
      focused.current = false;
      blurred(e_8);
    };
    $[58] = blurred;
    $[59] = cp;
    $[60] = t26;
  } else {
    t26 = $[60];
  }
  let t27;
  if ($[61] !== t22 || $[62] !== t23 || $[63] !== t24 || $[64] !== t25 || $[65] !== t26 || $[66] !== triggerRefs) {
    t27 = {
      ref: triggerRefs,
      ...t22,
      onPointerEnter: t23,
      onPointerLeave: t24,
      onFocus: t25,
      onBlur: t26
    };
    $[61] = t22;
    $[62] = t23;
    $[63] = t24;
    $[64] = t25;
    $[65] = t26;
    $[66] = triggerRefs;
    $[67] = t27;
  } else {
    t27 = $[67];
  }
  let t28;
  if ($[68] !== child || $[69] !== t27) {
    t28 = /* @__PURE__ */ React.createElement(Trigger, { element: child, add: t27 });
    $[68] = child;
    $[69] = t27;
    $[70] = t28;
  } else {
    t28 = $[70];
  }
  const trigger = t28;
  let t29;
  if ($[71] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t29 = (n_0) => {
      cardRef.current = n_0;
    };
    $[71] = t29;
  } else {
    t29 = $[71];
  }
  const mergedRef = useMergedRef(ref, t29);
  let t30;
  if ($[72] !== props) {
    t30 = omit(props, OWN);
    $[72] = props;
    $[73] = t30;
  } else {
    t30 = $[73];
  }
  let t31;
  if ($[74] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t31 = {
      popover: "manual"
    };
    $[74] = t31;
  } else {
    t31 = $[74];
  }
  const t32 = !open || void 0;
  let t33;
  if ($[75] !== props.className) {
    t33 = cn("srp-hover-card", props.className);
    $[75] = props.className;
    $[76] = t33;
  } else {
    t33 = $[76];
  }
  const t34 = open ? "open" : "closed";
  const t35 = exit.instant ? "" : void 0;
  const t36 = !open || void 0;
  let t37;
  if ($[77] !== props) {
    t37 = (e_9) => {
      if (props.onPointerEnter) {
        props.onPointerEnter(e_9);
      }
      stay();
    };
    $[77] = props;
    $[78] = t37;
  } else {
    t37 = $[78];
  }
  let t38;
  if ($[79] !== closeDelay || $[80] !== later || $[81] !== props) {
    t38 = (e_10) => {
      if (props.onPointerLeave) {
        props.onPointerLeave(e_10);
      }
      if (!touch(e_10) && !keyboardIn()) {
        later(false, closeDelay, "hover");
      }
    };
    $[79] = closeDelay;
    $[80] = later;
    $[81] = props;
    $[82] = t38;
  } else {
    t38 = $[82];
  }
  let t39;
  if ($[83] !== props) {
    t39 = (e_11) => {
      if (props.onFocus) {
        props.onFocus(e_11);
      }
      stay();
    };
    $[83] = props;
    $[84] = t39;
  } else {
    t39 = $[84];
  }
  let t40;
  if ($[85] !== blurred || $[86] !== props) {
    t40 = (e_12) => {
      if (props.onBlur) {
        props.onBlur(e_12);
      }
      blurred(e_12);
    };
    $[85] = blurred;
    $[86] = props;
    $[87] = t40;
  } else {
    t40 = $[87];
  }
  const t41 = open || exit.leaving ? props.children : null;
  let t42;
  if ($[88] !== id || $[89] !== mergedRef || $[90] !== props.style || $[91] !== t30 || $[92] !== t32 || $[93] !== t33 || $[94] !== t34 || $[95] !== t35 || $[96] !== t36 || $[97] !== t37 || $[98] !== t38 || $[99] !== t39 || $[100] !== t40 || $[101] !== t41) {
    t42 = /* @__PURE__ */ React.createElement(Panel, { ...t30, ref: mergedRef, id, ...t31, hidden: t32, className: t33, style: props.style, "data-component": "hover-card", "data-state": t34, "data-instant": t35, inert: t36, onPointerEnter: t37, onPointerLeave: t38, onFocus: t39, onBlur: t40 }, t41);
    $[88] = id;
    $[89] = mergedRef;
    $[90] = props.style;
    $[91] = t30;
    $[92] = t32;
    $[93] = t33;
    $[94] = t34;
    $[95] = t35;
    $[96] = t36;
    $[97] = t37;
    $[98] = t38;
    $[99] = t39;
    $[100] = t40;
    $[101] = t41;
    $[102] = t42;
  } else {
    t42 = $[102];
  }
  let t43;
  if ($[103] !== t42 || $[104] !== trigger) {
    t43 = /* @__PURE__ */ React.createElement(React.Fragment, null, trigger, t42);
    $[103] = t42;
    $[104] = trigger;
    $[105] = t43;
  } else {
    t43 = $[105];
  }
  return t43;
}
function _temp2(e_4) {
  e_4.preventDefault();
}
function _temp(e_2) {
  return "pointerType" in e_2 && e_2.pointerType === "touch";
}
var HoverCard = /* @__PURE__ */ named("HoverCard", HoverCardRender);
export {
  HoverCard
};
//# sourceMappingURL=HoverCard.js.map
