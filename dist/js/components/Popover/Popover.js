"use client";

// src/components/Popover/Popover.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, domId, elementRef, omit, useLatest, useMergedRef, useIsoLayoutEffect } from "../../internal/cn.js";
import { mediaList } from "../../internal/mediaList.js";
import { oneElement, useTriggerRef } from "../../internal/trigger.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { useAnchoredLayer } from "../../internal/useAnchoredLayer.js";
import { useExit } from "../../internal/useExit.js";
import { lastInputKeyboard, moveFocus } from "../../internal/lastInput.js";
import { named } from "../../internal/component.js";
import { isComposing } from "../../internal/ime.js";
import { warnOnce } from "../../internal/warn.js";
import { activeIn } from "../../internal/root.js";
import { useControllable } from "../../internal/controllable.js";
var Panel = "span";
var OWN = {
  trigger: 1,
  children: 1,
  title: 1,
  "aria-label": 1,
  "aria-labelledby": 1,
  headingLevel: 1,
  placement: 1,
  open: 1,
  defaultOpen: 1,
  onOpenChange: 1,
  sheet: 1,
  initialFocus: 1,
  finalFocus: 1,
  className: 1,
  style: 1,
  onKeyDown: 1,
  onFocus: 1,
  onBlur: 1
};
var NARROW = "(max-width: 639.98px)";
var noSubscribe = () => () => {
};
var narrowMedia = () => mediaList(NARROW);
var subscribeNarrow = (on) => {
  const m = narrowMedia();
  m.addEventListener("change", on);
  return () => m.removeEventListener("change", on);
};
var isNarrow = () => narrowMedia().matches;
var notNarrow = () => false;
var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function PopoverRender(t0) {
  const $ = _c(56);
  const {
    ref,
    ...props
  } = t0;
  const nameRef = useNameCheck("Popover", NAME_HOW.title);
  const t1 = React.useId();
  let t2;
  if ($[0] !== t1) {
    t2 = domId("srp-pop", t1);
    $[0] = t1;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const own = t2;
  const id = props.id || own;
  const [isOpen, setInner, controlled] = useControllable(props.open, !!props.defaultOpen, "Popover", "open");
  const open = !!isOpen;
  const panelRef = React.useRef(null);
  const triggerRef = React.useRef(null);
  const askRef = useLatest(props.onOpenChange);
  const shownRef = useLatest(open);
  let t3;
  if ($[2] !== askRef || $[3] !== controlled || $[4] !== setInner || $[5] !== shownRef) {
    t3 = (v, reason) => {
      if (v === shownRef.current) {
        return;
      }
      if (!controlled) {
        shownRef.current = v;
        setInner(v);
      }
      if (askRef.current) {
        askRef.current(v, {
          reason
        });
      }
    };
    $[2] = askRef;
    $[3] = controlled;
    $[4] = setInner;
    $[5] = shownRef;
    $[6] = t3;
  } else {
    t3 = $[6];
  }
  const set = t3;
  const finalRef = useLatest(props.finalFocus);
  let t4;
  if ($[7] !== finalRef) {
    t4 = () => {
      const back = finalRef.current && finalRef.current.current;
      const to = back && back.isConnected ? back : triggerRef.current;
      if (to) {
        moveFocus(to);
      }
    };
    $[7] = finalRef;
    $[8] = t4;
  } else {
    t4 = $[8];
  }
  const goBack = t4;
  const backWhenClosed = React.useRef(false);
  let t5;
  if ($[9] !== goBack || $[10] !== set || $[11] !== shownRef) {
    t5 = (reason_0, focusTrigger) => {
      set(false, reason_0);
      if (!focusTrigger) {
        return;
      }
      if (shownRef.current) {
        backWhenClosed.current = true;
        return;
      }
      goBack();
    };
    $[9] = goBack;
    $[10] = set;
    $[11] = shownRef;
    $[12] = t5;
  } else {
    t5 = $[12];
  }
  const close = t5;
  const wasOpen = React.useRef(open);
  const focusIn = React.useRef(false);
  let t6;
  let t7;
  if ($[13] !== goBack || $[14] !== open) {
    t6 = () => {
      const was = wasOpen.current;
      const asked = backWhenClosed.current;
      const wasIn = focusIn.current;
      wasOpen.current = open;
      if (open || !was) {
        return;
      }
      backWhenClosed.current = false;
      focusIn.current = false;
      const active = document.activeElement;
      if (panelRef.current && active && panelRef.current.contains(active) || (asked || wasIn) && (!active || active === document.body || !active.isConnected)) {
        goBack();
      }
    };
    t7 = [open, goBack];
    $[13] = goBack;
    $[14] = open;
    $[15] = t6;
    $[16] = t7;
  } else {
    t6 = $[15];
    t7 = $[16];
  }
  useIsoLayoutEffect(t6, t7);
  let t8;
  if ($[17] !== close) {
    t8 = () => close("close", true);
    $[17] = close;
    $[18] = t8;
  } else {
    t8 = $[18];
  }
  const closeFromContent = t8;
  const focusFirst = props.initialFocus !== "panel";
  const initialRef = useLatest(typeof props.initialFocus === "object" ? props.initialFocus : void 0);
  const exit = useExit(open, panelRef);
  const mobile = props.sheet === "mobile";
  const narrow = React.useSyncExternalStore(mobile ? subscribeNarrow : noSubscribe, mobile ? isNarrow : notNarrow, notNarrow);
  const sheet = props.sheet === true || narrow;
  let t9;
  if ($[19] !== close) {
    t9 = () => close("outside", false);
    $[19] = close;
    $[20] = t9;
  } else {
    t9 = $[20];
  }
  useAnchoredLayer(open, panelRef, triggerRef, {
    placement: props.placement,
    offsetVar: "--srp-popover-offset",
    onOutside: t9,
    inside: triggerRef,
    docked: sheet
  });
  let t10;
  if ($[21] !== focusFirst || $[22] !== initialRef || $[23] !== open) {
    t10 = () => {
      const panel = panelRef.current;
      if (!open || !panel) {
        return;
      }
      if (process.env.NODE_ENV !== "production" && panel.parentElement?.closest("form") && panel.querySelector("form, textarea, input:not([type=checkbox], [type=radio], [type=hidden])")) {
        warnOnce("overlay-in-form", "Popover: it's inside a <form> and holds a form or a field, so Enter there submits the page's form, or reloads the page. Place the Popover after the form.");
      }
      const how = lastInputKeyboard() ? {
        focusVisible: true
      } : void 0;
      const pick = initialRef.current && initialRef.current.current;
      if (pick && panel.contains(pick)) {
        moveFocus(pick, how);
        if (activeIn(pick) === pick) {
          return;
        }
      }
      const passed = (el) => el instanceof HTMLInputElement && el.type === "radio" && !el.checked && !!el.name && !!panel.querySelector('input[type="radio"][name="' + CSS.escape(el.name) + '"]:checked');
      const took = focusFirst && Array.from(panel.querySelectorAll(FOCUSABLE)).some((el_0) => el_0.tabIndex >= 0 && !passed(el_0) && (moveFocus(el_0, how), activeIn(el_0) === el_0));
      if (!took) {
        moveFocus(panel, how);
      }
    };
    $[21] = focusFirst;
    $[22] = initialRef;
    $[23] = open;
    $[24] = t10;
  } else {
    t10 = $[24];
  }
  let t11;
  if ($[25] !== open) {
    t11 = [open];
    $[25] = open;
    $[26] = t11;
  } else {
    t11 = $[26];
  }
  useIsoLayoutEffect(t10, t11);
  const onKeyDown = (e) => {
    if (props.onKeyDown) {
      props.onKeyDown(e);
    }
    if (e.defaultPrevented) {
      return;
    }
    if (e.key === "Escape" && !isComposing(e)) {
      e.preventDefault();
      e.stopPropagation();
      close("escape", true);
    }
  };
  const onBlur = (e_0) => {
    if (props.onBlur) {
      props.onBlur(e_0);
    }
    const to_0 = e_0.relatedTarget;
    if (!to_0) {
      return;
    }
    if (panelRef.current && panelRef.current.contains(to_0)) {
      return;
    }
    focusIn.current = false;
    if (triggerRef.current && triggerRef.current.contains(to_0)) {
      return;
    }
    close("blur", false);
  };
  const child = oneElement(props.trigger, "Popover", "trigger");
  useTriggerRef(triggerRef, "Popover");
  const cp = child.props;
  const childRef = elementRef(child);
  const triggerRefs = useMergedRef(childRef, void 0, triggerRef);
  const Trigger = child.type;
  const trigger = /* @__PURE__ */ React.createElement(Trigger, { ...cp, key: child.key, ref: triggerRefs, "aria-haspopup": "dialog", "aria-expanded": open, "aria-controls": open ? id : void 0, onClick: (e_1) => {
    if (cp.onClick) {
      cp.onClick(e_1);
    }
    if (e_1.defaultPrevented) {
      return;
    }
    set(!open, "trigger");
  } });
  const titled = props.title != null && props.title !== false && props.title !== "";
  const H = "h" + ([2, 3, 4, 5, 6].indexOf(props.headingLevel) >= 0 ? props.headingLevel : 2);
  const content = typeof props.children === "function" ? /* @__PURE__ */ React.createElement(WithClose, { render: props.children, close: closeFromContent }) : props.children;
  const mergedRef = useMergedRef(ref, titled ? void 0 : nameRef, panelRef);
  const T0 = Panel;
  const t12 = omit(props, OWN);
  const t13 = "dialog";
  const t14 = -1;
  let t15;
  if ($[27] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t15 = {
      popover: "manual"
    };
    $[27] = t15;
  } else {
    t15 = $[27];
  }
  const t16 = !open || void 0;
  const t17 = titled ? open || exit.leaving ? id + "-title" : void 0 : props["aria-labelledby"];
  const t18 = titled ? void 0 : props["aria-label"];
  const t19 = cn("srp-popover", sheet && "srp-popover--sheet", props.className);
  const t20 = open ? "open" : "closed";
  const t21 = exit.instant ? "" : void 0;
  const t22 = !open || void 0;
  let t23;
  if ($[28] !== props) {
    t23 = (e_2) => {
      focusIn.current = true;
      if (props.onFocus) {
        props.onFocus(e_2);
      }
    };
    $[28] = props;
    $[29] = t23;
  } else {
    t23 = $[29];
  }
  let t24;
  if ($[30] !== H || $[31] !== content || $[32] !== exit.leaving || $[33] !== id || $[34] !== open || $[35] !== props.title || $[36] !== titled) {
    t24 = open || exit.leaving ? /* @__PURE__ */ React.createElement(React.Fragment, null, titled ? /* @__PURE__ */ React.createElement(H, { id: id + "-title", className: "srp-popover__title" }, props.title) : null, /* @__PURE__ */ React.createElement("span", { className: "srp-popover__body" }, content)) : null;
    $[30] = H;
    $[31] = content;
    $[32] = exit.leaving;
    $[33] = id;
    $[34] = open;
    $[35] = props.title;
    $[36] = titled;
    $[37] = t24;
  } else {
    t24 = $[37];
  }
  let t25;
  if ($[38] !== T0 || $[39] !== id || $[40] !== mergedRef || $[41] !== onBlur || $[42] !== onKeyDown || $[43] !== props.style || $[44] !== t12 || $[45] !== t15 || $[46] !== t16 || $[47] !== t17 || $[48] !== t18 || $[49] !== t19 || $[50] !== t20 || $[51] !== t21 || $[52] !== t22 || $[53] !== t23 || $[54] !== t24) {
    t25 = /* @__PURE__ */ React.createElement(T0, { ...t12, ref: mergedRef, id, role: t13, tabIndex: t14, ...t15, hidden: t16, "aria-labelledby": t17, "aria-label": t18, className: t19, style: props.style, "data-component": "popover", "data-state": t20, "data-instant": t21, inert: t22, onKeyDown, onFocus: t23, onBlur }, t24);
    $[38] = T0;
    $[39] = id;
    $[40] = mergedRef;
    $[41] = onBlur;
    $[42] = onKeyDown;
    $[43] = props.style;
    $[44] = t12;
    $[45] = t15;
    $[46] = t16;
    $[47] = t17;
    $[48] = t18;
    $[49] = t19;
    $[50] = t20;
    $[51] = t21;
    $[52] = t22;
    $[53] = t23;
    $[54] = t24;
    $[55] = t25;
  } else {
    t25 = $[55];
  }
  return /* @__PURE__ */ React.createElement(React.Fragment, null, trigger, t25);
}
function WithClose({
  render,
  close
}) {
  return render(close);
}
var Popover = /* @__PURE__ */ named("Popover", PopoverRender);
export {
  Popover
};
//# sourceMappingURL=Popover.js.map
