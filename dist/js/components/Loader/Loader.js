"use client";

// src/components/Loader/Loader.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, oneOf, omit, SIZES } from "../../internal/cn.js";
import { announce, ensureAnnouncer } from "../../internal/announce.js";
import { loadingName } from "../../internal/ariaOn.js";
import { named } from "../../internal/component.js";
import { useSettings } from "../../internal/provider.js";
import { useShowAfter } from "../../internal/showAfter.js";
import { RingArt } from "../../internal/loaderRing.js";
import { spinnerDelay } from "../../internal/timing.js";
var VARIANTS = ["ring", "dots", "text"];
var TONES = ["neutral", "primary", "muted", "inverse"];
var OWN = {
  variant: 1,
  size: 1,
  tone: 1,
  label: 1,
  delay: 1,
  loading: 1,
  className: 1,
  shape: 1,
  lines: 1,
  pattern: 1,
  glow: 1
};
function LoaderRender(t0) {
  const $ = _c(12);
  const {
    ref,
    ...props
  } = t0;
  const sds = useSettings();
  const rest = omit(props, OWN);
  const variant = oneOf(VARIANTS, props.variant, "ring");
  const size = oneOf(SIZES, props.size, "md");
  const tone = oneOf(TONES, props.tone, "neutral");
  const {
    label,
    by
  } = loadingName(rest["aria-label"], props.label, rest["aria-labelledby"], sds.labels.loading);
  if (!by) {
    delete rest["aria-labelledby"];
  }
  const isText = variant === "text";
  const words = label || sds.labels.loading;
  const delay = props.delay == null ? spinnerDelay : Math.max(0, Number(props.delay) || 0);
  const [wait] = React.useState(delay);
  const loading = props.loading !== false;
  const shown = useShowAfter(loading, wait);
  let t1;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t1 = [];
    $[0] = t1;
  } else {
    t1 = $[0];
  }
  React.useEffect(_temp, t1);
  const latestLabel = React.useRef(label);
  React.useEffect(function() {
    latestLabel.current = label;
  });
  let t2;
  if ($[1] !== shown) {
    t2 = [shown];
    $[1] = shown;
    $[2] = t2;
  } else {
    t2 = $[2];
  }
  React.useEffect(function() {
    if (shown && latestLabel.current) {
      announce(latestLabel.current);
    }
  }, t2);
  rest["data-component"] = "loader";
  rest["data-variant"] = variant;
  rest["data-size"] = size;
  if (shown && (label || by)) {
    rest.role = "progressbar";
    rest["aria-label"] = label || void 0;
  } else {
    rest["aria-hidden"] = true;
    delete rest["aria-label"];
  }
  const drawing = !shown || isText ? null : variant === "dots" ? /* @__PURE__ */ React.createElement("svg", { width: "1em", height: "1em", viewBox: "0 0 24 24", "aria-hidden": true, focusable: "false" }, /* @__PURE__ */ React.createElement("circle", { className: "srp-loader__dot", cx: 4, cy: 12, r: 2.5 }), /* @__PURE__ */ React.createElement("circle", { className: "srp-loader__dot", cx: 12, cy: 12, r: 2.5 }), /* @__PURE__ */ React.createElement("circle", { className: "srp-loader__dot", cx: 20, cy: 12, r: 2.5 })) : /* @__PURE__ */ React.createElement(RingArt, null);
  const text = isText ? /* @__PURE__ */ React.createElement("span", { className: "srp-loader__label", "aria-hidden": true, key: "label" }, words, /* @__PURE__ */ React.createElement("span", { className: "srp-loader__glint", "data-words": words })) : null;
  const cls = cn("srp-loader", "srp-loader--" + variant, "srp-loader--size-" + size, tone !== "neutral" && "srp-loader--" + tone, !shown && "srp-loader--waiting", props.className);
  if (!loading && !shown) {
    return null;
  }
  let t3;
  if ($[3] !== drawing || $[4] !== isText) {
    t3 = isText ? null : /* @__PURE__ */ React.createElement("span", { className: "srp-loader__art", key: "art" }, drawing);
    $[3] = drawing;
    $[4] = isText;
    $[5] = t3;
  } else {
    t3 = $[5];
  }
  let t4;
  if ($[6] !== cls || $[7] !== ref || $[8] !== rest || $[9] !== t3 || $[10] !== text) {
    t4 = /* @__PURE__ */ React.createElement("span", { ...rest, ref, className: cls }, t3, text);
    $[6] = cls;
    $[7] = ref;
    $[8] = rest;
    $[9] = t3;
    $[10] = text;
    $[11] = t4;
  } else {
    t4 = $[11];
  }
  return t4;
}
function _temp() {
  ensureAnnouncer();
}
var Loader = /* @__PURE__ */ named("Loader", LoaderRender);
export {
  Loader
};
//# sourceMappingURL=Loader.js.map
