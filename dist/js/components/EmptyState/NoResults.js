"use client";

// src/components/EmptyState/NoResults.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { buttonClass } from "../Button/buttonClass.js";
import { asIcon } from "../Icon/asIcon.js";
import { useSettings } from "../../internal/provider.js";
import { en as words } from "./labels.js";
function Suggestions(props) {
  const $ = _c(12);
  const labels = useSettings(words).labels;
  let t0;
  if ($[0] !== labels.didYouMean) {
    t0 = /* @__PURE__ */ React.createElement("span", null, labels.didYouMean);
    $[0] = labels.didYouMean;
    $[1] = t0;
  } else {
    t0 = $[1];
  }
  let t1;
  if ($[2] !== props.items) {
    t1 = new Set(props.items);
    $[2] = props.items;
    $[3] = t1;
  } else {
    t1 = $[3];
  }
  let t2;
  if ($[4] !== t1) {
    t2 = [...t1];
    $[4] = t1;
    $[5] = t2;
  } else {
    t2 = $[5];
  }
  let t3;
  if ($[6] !== props.pick || $[7] !== t2) {
    t3 = t2.map((s) => props.pick ? /* @__PURE__ */ React.createElement("button", { key: s, type: "button", className: buttonClass({
      variant: "link",
      size: "sm",
      className: "srp-empty-state__suggestion"
    }), onClick: () => props.pick(s) }, s) : /* @__PURE__ */ React.createElement("strong", { key: s, className: "srp-empty-state__suggestion" }, s));
    $[6] = props.pick;
    $[7] = t2;
    $[8] = t3;
  } else {
    t3 = $[8];
  }
  let t4;
  if ($[9] !== t0 || $[10] !== t3) {
    t4 = /* @__PURE__ */ React.createElement("p", { className: "srp-empty-state__suggestions" }, t0, t3);
    $[9] = t0;
    $[10] = t3;
    $[11] = t4;
  } else {
    t4 = $[11];
  }
  return t4;
}
function ClearFilters(props) {
  const $ = _c(7);
  const labels = useSettings(words).labels;
  const t0 = props.small ? "sm" : "md";
  let t1;
  if ($[0] !== t0) {
    t1 = buttonClass({
      variant: "outline",
      size: t0,
      iconPosition: "start"
    });
    $[0] = t0;
    $[1] = t1;
  } else {
    t1 = $[1];
  }
  const t2 = props.action;
  let t3;
  if ($[2] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t3 = asIcon("filter_alt_off");
    $[2] = t3;
  } else {
    t3 = $[2];
  }
  let t4;
  if ($[3] !== labels.clearFilters || $[4] !== props.action || $[5] !== t1) {
    t4 = /* @__PURE__ */ React.createElement("button", { type: "button", className: t1, onClick: t2 }, t3, labels.clearFilters);
    $[3] = labels.clearFilters;
    $[4] = props.action;
    $[5] = t1;
    $[6] = t4;
  } else {
    t4 = $[6];
  }
  return t4;
}
export {
  ClearFilters,
  Suggestions
};
//# sourceMappingURL=NoResults.js.map
