"use client";

// src/components/Button/Button.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { FormSubmittingContext } from "../../internal/formErrors.js";
import * as ReactDOM from "react-dom";
import { cn, domId, omit, oneOf, useMergedRef, SIZES } from "../../internal/cn.js";
import { useCut } from "../../internal/useCut.js";
import { config } from "../../internal/config.js";
import { useShowAfter } from "../../internal/showAfter.js";
import { useSettings } from "../../internal/provider.js";
import { announce, ensureAnnouncer } from "../../internal/announce.js";
import { block, both, chain, pressKey, releaseKey } from "../../internal/interactions.js";
import { warnOnce } from "../../internal/warn.js";
import { asIcon } from "../Icon/asIcon.js";
import { named } from "../../internal/component.js";
import { ControlSize } from "../../internal/controlSize.js";
import { BUTTON_VARIANTS, buttonClass } from "./buttonClass.js";
import { LoaderRing } from "../../internal/loaderRing.js";
import { feedbackHold, spinnerDelay } from "../../internal/timing.js";
var formStatus = ReactDOM.useFormStatus;
function useFormPending() {
  return formStatus ? formStatus().pending : false;
}
var OWN = {
  variant: 1,
  size: 1,
  destructive: 1,
  surface: 1,
  className: 1,
  children: 1,
  startIcon: 1,
  endIcon: 1,
  icon: 1,
  loading: 1,
  loadingLabel: 1,
  disabledReason: 1,
  successText: 1,
  wrap: 1
};
var isThenable = (v) => v != null && typeof v.then === "function";
function slot(source, side) {
  const node = asIcon(source);
  return node == null || node === false ? null : /* @__PURE__ */ React.createElement("span", { className: "srp-btn__icon srp-btn__icon--" + side, "aria-hidden": true, key: side }, node);
}
function ButtonBaseRender(t0) {
  const $ = _c(25);
  const {
    ref,
    ...props
  } = t0;
  const sds = useSettings();
  const rest = omit(props, OWN);
  const isLink = rest.href != null;
  const iconOnly = props.icon != null;
  const pos = props.startIcon != null && props.endIcon == null ? "start" : props.endIcon != null && props.startIcon == null ? "end" : void 0;
  const variant = oneOf(BUTTON_VARIANTS, props.variant, "primary");
  const groupSize = React.useContext(ControlSize);
  const size = oneOf(SIZES, props.size ?? groupSize, "md");
  let classes = buttonClass({
    variant,
    size,
    destructive: props.destructive,
    iconOnly,
    iconPosition: pos,
    wrap: props.wrap,
    className: props.className
  });
  const surface = props.surface;
  if (surface === "dark" || surface === "light") {
    classes = classes + (" srp-btn--on-" + surface);
  }
  if (process.env.NODE_ENV !== "production" && iconOnly && !rest["aria-label"] && !rest["aria-labelledby"] && !rest.title) {
    warnOnce("button-icon-label", "Button: an icon-only button needs an aria-label.");
  }
  const [working, setWorking] = React.useState(false);
  const busy = useShowAfter(working, spinnerDelay);
  const [success, setSuccess] = React.useState(false);
  const pending = React.useRef(false);
  const won = React.useRef("");
  const alive = React.useRef(true);
  let t1;
  let t2;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t1 = function() {
      alive.current = true;
      return () => {
        alive.current = false;
      };
    };
    t2 = [];
    $[0] = t1;
    $[1] = t2;
  } else {
    t1 = $[0];
    t2 = $[1];
  }
  React.useEffect(t1, t2);
  let t3;
  let t4;
  if ($[2] !== success) {
    t3 = function() {
      if (!success) {
        return;
      }
      const t = setTimeout(() => setSuccess(false), feedbackHold);
      return () => clearTimeout(t);
    };
    t4 = [success];
    $[2] = success;
    $[3] = t3;
    $[4] = t4;
  } else {
    t3 = $[3];
    t4 = $[4];
  }
  React.useEffect(t3, t4);
  let t5;
  let t6;
  if ($[5] !== busy || $[6] !== working) {
    t5 = function() {
      if (working || busy || !won.current) {
        return;
      }
      const text = won.current;
      won.current = "";
      setSuccess(true);
      announce(text);
    };
    t6 = [working, busy];
    $[5] = busy;
    $[6] = working;
    $[7] = t5;
    $[8] = t6;
  } else {
    t5 = $[7];
    t6 = $[8];
  }
  React.useEffect(t5, t6);
  const successText = props.successText;
  const own = rest.onClick;
  let onClick = own;
  if (own) {
    onClick = function(e) {
      if (pending.current) {
        block(e);
        return;
      }
      const r = own(e);
      if (!isThenable(r)) {
        return;
      }
      pending.current = true;
      won.current = "";
      setSuccess(false);
      setWorking(true);
      const settle = function(ok) {
        pending.current = false;
        if (!alive.current) {
          return;
        }
        if (ok && successText) {
          won.current = successText;
        }
        setWorking(false);
      };
      r.then(function() {
        settle(true);
      }, function(err) {
        settle(false);
        throw err;
      });
    };
  }
  const formSending = React.useContext(FormSubmittingContext);
  const formPending = useFormPending() || formSending;
  const loading = (props.loading != null ? !!props.loading : !isLink && rest.type === "submit" && formPending) || busy;
  const disabled = !!rest.disabled;
  const t7 = React.useId();
  let t8;
  if ($[9] !== t7) {
    t8 = domId("srp-btn-why", t7);
    $[9] = t7;
    $[10] = t8;
  } else {
    t8 = $[10];
  }
  const reasonId = t8;
  const reason = disabled && props.disabledReason ? props.disabledReason : "";
  const loadingText = props.loadingLabel ?? sds.labels.loading;
  let t9;
  if ($[11] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t9 = [];
    $[11] = t9;
  } else {
    t9 = $[11];
  }
  React.useEffect(_temp, t9);
  const wasLoading = React.useRef(false);
  const latestText = React.useRef(loadingText);
  React.useEffect(function() {
    latestText.current = loadingText;
  });
  let t10;
  if ($[12] !== loading) {
    t10 = [loading];
    $[12] = loading;
    $[13] = t10;
  } else {
    t10 = $[13];
  }
  React.useEffect(function() {
    if (loading && !wasLoading.current && latestText.current) {
      announce(latestText.current);
    }
    wasLoading.current = loading;
  }, t10);
  let t11;
  if ($[14] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t11 = /* @__PURE__ */ React.createElement(LoaderRing, { className: "srp-btn__spinner" });
    $[14] = t11;
  } else {
    t11 = $[14];
  }
  const spin = t11;
  let content = iconOnly ? [slot(props.icon, "only")] : [slot(props.startIcon, "start"), props.children == null || props.children === false ? null : /* @__PURE__ */ React.createElement("span", { className: "srp-btn__label", key: "label" }, props.children), slot(props.endIcon, "end")];
  if (loading) {
    let t122;
    if ($[15] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
      t122 = /* @__PURE__ */ React.createElement("span", { className: "srp-btn__loader", "aria-hidden": true, key: "loader" }, spin);
      $[15] = t122;
    } else {
      t122 = $[15];
    }
    content = content.concat([t122]);
  } else {
    if (success) {
      let t122;
      if ($[16] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
        t122 = /* @__PURE__ */ React.createElement("span", { className: "srp-btn__loader srp-btn__success", "aria-hidden": true, key: "success" }, /* @__PURE__ */ React.createElement("span", { className: "srp-btn__check" }));
        $[16] = t122;
      } else {
        t122 = $[16];
      }
      content = content.concat([t122]);
    }
  }
  if (reason && !rest["aria-describedby"]) {
    content.push(/* @__PURE__ */ React.createElement("span", { hidden: true, id: reasonId, key: "reason" }, reason));
    rest["aria-describedby"] = reasonId;
  }
  const text_0 = typeof props.children === "string" || typeof props.children === "number" ? String(props.children) : "";
  const tipOk = !!text_0 && !iconOnly && !props.wrap && rest.title == null && !rest["aria-label"] && !rest["aria-labelledby"] && !rest["aria-describedby"];
  const node = React.useRef(null);
  let t12;
  if ($[17] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t12 = () => node.current && node.current.querySelector(".srp-btn__label");
    $[17] = t12;
  } else {
    t12 = $[17];
  }
  const cut = useCut(tipOk, text_0, t12);
  if (cut && tipOk) {
    rest.title = text_0;
  }
  let t13;
  if ($[18] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t13 = (n) => {
      node.current = n;
    };
    $[18] = t13;
  } else {
    t13 = $[18];
  }
  const setNode = useMergedRef(ref, t13);
  rest.onKeyDown = chain(rest.onKeyDown, pressKey);
  rest.onKeyUp = both(rest.onKeyUp, releaseKey);
  rest.onBlur = both(rest.onBlur, releaseKey);
  rest["data-component"] = "button";
  rest["data-variant"] = variant;
  rest["data-size"] = size;
  if (props.destructive) {
    rest["data-destructive"] = "";
  }
  if (iconOnly) {
    rest["data-icon-only"] = "";
  }
  if (disabled) {
    rest["data-disabled"] = "";
  }
  if (success && !loading) {
    classes = cn(classes, "srp-btn--loading-cover", "srp-btn--success");
    rest["data-success"] = "";
  }
  if (reason) {
    delete rest.disabled;
    rest["aria-disabled"] = true;
    onClick = block;
  }
  if (loading) {
    classes = cn(classes, "srp-btn--loading", "srp-btn--loading-cover");
    rest["aria-busy"] = true;
    rest["aria-disabled"] = true;
    rest["data-loading"] = "";
    onClick = block;
  }
  if (isLink) {
    if (rest.target === "_blank" && rest.rel == null) {
      rest.rel = "noopener noreferrer";
    }
    if (disabled) {
      if (reason) {
        rest.tabIndex = rest.tabIndex ?? 0;
      }
      delete rest.href;
      delete rest.disabled;
      rest.role = "link";
      rest["aria-disabled"] = true;
      onClick = block;
    }
    delete rest.type;
    const Anchor = disabled ? "a" : config.link;
    return /* @__PURE__ */ React.createElement(Anchor, { ...rest, onClick, ref: setNode, className: classes }, content);
  }
  if (rest.type === void 0) {
    rest.type = "button";
  }
  const t14 = rest;
  let t15;
  if ($[19] !== classes || $[20] !== content || $[21] !== onClick || $[22] !== setNode || $[23] !== t14) {
    t15 = /* @__PURE__ */ React.createElement("button", { ...t14, onClick, ref: setNode, className: classes }, content);
    $[19] = classes;
    $[20] = content;
    $[21] = onClick;
    $[22] = setNode;
    $[23] = t14;
    $[24] = t15;
  } else {
    t15 = $[24];
  }
  return t15;
}
function _temp() {
  ensureAnnouncer();
}
var ButtonBase = /* @__PURE__ */ named("Button", ButtonBaseRender);
function ButtonRender({
  ref,
  ...props
}) {
  const {
    icon: _icon,
    ...forwarded
  } = props;
  return React.createElement(ButtonBase, Object.assign({}, forwarded, {
    ref
  }));
}
var Button = /* @__PURE__ */ named("Button", ButtonRender);
export {
  Button,
  ButtonBase,
  buttonClass
};
//# sourceMappingURL=Button.js.map
