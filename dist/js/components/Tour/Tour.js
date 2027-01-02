"use client";

// src/components/Tour/Tour.tsx
import { c as _c } from "../../internal/memoCache.js";
import { numberFormat } from "../../internal/intl.js";
import * as React from "react";
import { cn, domId, omit, useMergedRef, useIsoLayoutEffect, useLatest } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { hideLayer, showLayer } from "../../internal/position.js";
import { deepActive, rootOf } from "../../internal/root.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { useAnchoredLayer } from "../../internal/useAnchoredLayer.js";
import { useCloseWatcher } from "../../internal/closeWatcher.js";
import { useExit } from "../../internal/useExit.js";
import * as icons from "../../material/builtin.js";
import { Button } from "../Button/Button.js";
import { IconButton } from "../IconButton/IconButton.js";
import { en as stepper } from "../Stepper/labels.js";
import { en as tour } from "./labels.js";
import { useControllable } from "../../internal/controllable.js";
var words = /* @__PURE__ */ Object.assign({}, stepper, tour);
var OWN = {
  steps: 1,
  open: 1,
  defaultOpen: 1,
  onOpenChange: 1,
  step: 1,
  defaultStep: 1,
  onStepChange: 1,
  onFinish: 1,
  headingLevel: 1,
  className: 1,
  id: 1
};
function find(t, near) {
  const el = typeof t === "string" ? rootOf(near).querySelector(t) : t && "current" in t ? t.current : t;
  return el instanceof Element ? el : null;
}
var TABBABLE = 'a[href], button:not(:disabled), input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), [tabindex], [contenteditable="true"]';
function TourRender(t0) {
  const $ = _c(38);
  const {
    ref,
    ...props
  } = t0;
  const sds = useSettings(words);
  const locale = useLocale();
  const t1 = React.useId();
  let t2;
  if ($[0] !== t1) {
    t2 = domId("srp-tour", t1);
    $[0] = t1;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const own = t2;
  const id = props.id || own;
  const steps = props.steps || [];
  const [isOpen, setOwnOpen] = useControllable(props.open, !!props.defaultOpen, "Tour", "open");
  const open = steps.length > 0 && !!isOpen;
  const [stepAt, setOwnStep] = useControllable(props.step, props.defaultStep || 0, "Tour", "step");
  const at = Math.max(0, Math.min(steps.length - 1, stepAt));
  const step = steps[at];
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open && props.step === void 0) {
      setOwnStep(props.defaultStep || 0);
    }
  }
  const panel = React.useRef(null);
  const anchor = React.useRef(null);
  const opener = React.useRef(null);
  const [target, setTarget] = React.useState(null);
  const close = (reason) => {
    if (props.open === void 0) {
      setOwnOpen(false);
    }
    if (props.onOpenChange) {
      props.onOpenChange(false, {
        reason
      });
    }
  };
  const go = (to) => {
    if (props.step === void 0) {
      setOwnStep(to);
    }
    if (props.onStepChange) {
      props.onStepChange(to);
    }
  };
  const last = at === steps.length - 1;
  const next = () => {
    if (!last) {
      go(at + 1);
      return;
    }
    if (props.onFinish) {
      props.onFinish();
    }
    close("close");
  };
  const stepTarget = open && step ? step.target : void 0;
  useIsoLayoutEffect(() => {
    const el = stepTarget ? find(stepTarget, panel.current) : null;
    anchor.current = el;
    setTarget(el);
    if (!el) {
      return;
    }
    el.scrollIntoView({
      block: "nearest",
      inline: "nearest"
    });
    el.setAttribute("data-tour-target", "");
    return () => el.removeAttribute("data-tour-target");
  }, [stepTarget, at]);
  const exit = useExit(open, panel);
  useAnchoredLayer(open && !!target, panel, anchor, {
    placement: step && step.placement,
    offsetVar: "--srp-tour-offset",
    watch: target
  });
  useCloseWatcher(open && !target, () => close("escape"));
  let t3;
  if ($[2] !== open || $[3] !== target) {
    t3 = [open, target];
    $[2] = open;
    $[3] = target;
    $[4] = t3;
  } else {
    t3 = $[4];
  }
  useIsoLayoutEffect(() => {
    const p = panel.current;
    if (target || !p) {
      return;
    }
    if (!open) {
      hideLayer(p);
      return;
    }
    p.style.top = p.style.left = "";
    for (const k of ["visibility", "position-anchor", "max-height", "max-width", "overflow-y", "--srp-layer-origin"]) {
      p.style.removeProperty(k);
    }
    showLayer(p);
  }, t3);
  let t4;
  if ($[5] !== at || $[6] !== open) {
    t4 = [open, at];
    $[5] = at;
    $[6] = open;
    $[7] = t4;
  } else {
    t4 = $[7];
  }
  useIsoLayoutEffect(() => {
    const p_0 = panel.current;
    if (!open || !p_0) {
      return;
    }
    if (!opener.current) {
      opener.current = deepActive();
    }
    p_0.focus({
      preventScroll: true
    });
  }, t4);
  const giveBack = () => {
    const back = opener.current;
    const p_1 = panel.current;
    const now = deepActive();
    opener.current = null;
    if (back && back.isConnected && typeof back.focus === "function" && (!now || now === document.body || !!p_1 && p_1.contains(now))) {
      back.focus({
        preventScroll: true
      });
    }
  };
  let t5;
  if ($[8] !== giveBack || $[9] !== open) {
    t5 = () => {
      if (!open) {
        giveBack();
      }
    };
    $[8] = giveBack;
    $[9] = open;
    $[10] = t5;
  } else {
    t5 = $[10];
  }
  let t6;
  if ($[11] !== open) {
    t6 = [open];
    $[11] = open;
    $[12] = t6;
  } else {
    t6 = $[12];
  }
  useIsoLayoutEffect(t5, t6);
  const giveBackLatest = useLatest(giveBack);
  let t7;
  let t8;
  if ($[13] !== giveBackLatest) {
    t7 = () => () => giveBackLatest.current();
    t8 = [giveBackLatest];
    $[13] = giveBackLatest;
    $[14] = t7;
    $[15] = t8;
  } else {
    t7 = $[14];
    t8 = $[15];
  }
  useIsoLayoutEffect(t7, t8);
  let t9;
  if ($[16] !== close || $[17] !== open) {
    t9 = [open, close];
    $[16] = close;
    $[17] = open;
    $[18] = t9;
  } else {
    t9 = $[18];
  }
  useIsoLayoutEffect(() => {
    const p_2 = panel.current;
    if (!open || !p_2) {
      return;
    }
    const esc = (e) => {
      if (e.defaultPrevented || e.isComposing) {
        return;
      }
      if (e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const stops = Array.prototype.filter.call(p_2.querySelectorAll(TABBABLE), _temp);
        if (!stops.length) {
          return;
        }
        const now_0 = deepActive();
        const first = stops[0];
        const end = stops[stops.length - 1];
        const to_0 = e.shiftKey ? now_0 === first || now_0 === p_2 ? end : null : now_0 === end ? first : null;
        if (to_0) {
          e.preventDefault();
          to_0.focus();
        }
        return;
      }
      if (e.key !== "Escape") {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      close("escape");
    };
    p_2.addEventListener("keydown", esc);
    return () => p_2.removeEventListener("keydown", esc);
  }, t9);
  const mergedRef = useMergedRef(ref, (n_0) => {
    panel.current = n_0;
  });
  if (!step) {
    return null;
  }
  const text = step.content != null && step.content !== "" && step.content !== false;
  const H = "h" + ([2, 3, 4, 5, 6].indexOf(props.headingLevel) >= 0 ? props.headingLevel : 2);
  let t10;
  if ($[19] !== props) {
    t10 = omit(props, OWN);
    $[19] = props;
    $[20] = t10;
  } else {
    t10 = $[20];
  }
  const t11 = "dialog";
  const t12 = -1;
  let t13;
  if ($[21] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t13 = {
      popover: "manual"
    };
    $[21] = t13;
  } else {
    t13 = $[21];
  }
  const t14 = !open || void 0;
  const t15 = !open || void 0;
  const t16 = props["aria-labelledby"] ?? (props["aria-label"] == null ? id + "-title" : void 0);
  const t17 = cn(props["aria-describedby"], text && id + "-text") || void 0;
  const t18 = !target && "srp-tour--center";
  let t19;
  if ($[22] !== props || $[23] !== t18) {
    t19 = cn("srp-tour", t18, props.className);
    $[22] = props;
    $[23] = t18;
    $[24] = t19;
  } else {
    t19 = $[24];
  }
  const t20 = "tour";
  const t21 = open ? "open" : "closed";
  const t22 = exit.instant ? "" : void 0;
  const t23 = open || exit.leaving ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "srp-tour__head" }, /* @__PURE__ */ React.createElement(H, { id: id + "-title", className: "srp-tour__title" }, step.title), /* @__PURE__ */ React.createElement(IconButton, { className: "srp-tour__close", icon: icons.Close, label: sds.labels.close, size: "sm", hideTitle: true, onClick: () => close("close") })), text ? /* @__PURE__ */ React.createElement("div", { id: id + "-text", className: "srp-tour__text" }, step.content) : null, /* @__PURE__ */ React.createElement("div", { className: "srp-tour__foot" }, steps.length > 1 ? /* @__PURE__ */ React.createElement("span", { className: "srp-tour__count" }, sds.labels.stepOf(at + 1, steps.length, numberFormat(locale).format(at + 1), numberFormat(locale).format(steps.length))) : null, /* @__PURE__ */ React.createElement("span", { className: "srp-tour__actions" }, at > 0 ? /* @__PURE__ */ React.createElement(Button, { size: "sm", variant: "secondary", onClick: () => go(at - 1) }, sds.labels.tourBack) : null, /* @__PURE__ */ React.createElement(Button, { size: "sm", onClick: next }, last ? sds.labels.tourDone : sds.labels.tourNext)))) : null;
  let t24;
  if ($[25] !== id || $[26] !== mergedRef || $[27] !== t10 || $[28] !== t13 || $[29] !== t14 || $[30] !== t15 || $[31] !== t16 || $[32] !== t17 || $[33] !== t19 || $[34] !== t21 || $[35] !== t22 || $[36] !== t23) {
    t24 = /* @__PURE__ */ React.createElement("div", { ...t10, ref: mergedRef, id, role: t11, tabIndex: t12, ...t13, hidden: t14, inert: t15, "aria-labelledby": t16, "aria-describedby": t17, className: t19, "data-component": t20, "data-state": t21, "data-instant": t22 }, t23);
    $[25] = id;
    $[26] = mergedRef;
    $[27] = t10;
    $[28] = t13;
    $[29] = t14;
    $[30] = t15;
    $[31] = t16;
    $[32] = t17;
    $[33] = t19;
    $[34] = t21;
    $[35] = t22;
    $[36] = t23;
    $[37] = t24;
  } else {
    t24 = $[37];
  }
  return t24;
}
function _temp(n) {
  return n.tabIndex >= 0 && n.getClientRects().length > 0;
}
var Tour = /* @__PURE__ */ named("Tour", TourRender);
export {
  Tour
};
//# sourceMappingURL=Tour.js.map
