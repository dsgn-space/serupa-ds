"use client";

// src/components/Timeline/Timeline.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, hasContent, oneOf } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { asIcon } from "../Icon/asIcon.js";
import { useSettings } from "../../internal/provider.js";
import { useScrolls } from "../../internal/useScrolls.js";
import { en as words } from "./labels.js";
var ALIGNS = ["start", "alternate"];
var ORIENTATIONS = ["vertical", "horizontal"];
var TONES = ["neutral", "primary", "success", "warning", "danger", "info"];
function TimelineRender(t0) {
  const $ = _c(11);
  const {
    ref,
    ...props
  } = t0;
  const {
    className,
    align,
    orientation,
    stackWhenNarrow,
    style,
    ...rest
  } = props;
  const a = oneOf(ALIGNS, align, "start");
  const horizontal = oneOf(ORIENTATIONS, orientation, "vertical") === "horizontal";
  const L = useSettings(words).labels;
  const [box, setBox] = React.useState(null);
  const scrolls = useScrolls(horizontal ? box : null);
  if (!horizontal) {
    return /* @__PURE__ */ React.createElement("ol", { role: "list", ...rest, style, ref, className: cn("srp-timeline", a === "alternate" && "srp-timeline--alternate", className), "data-component": "timeline" });
  }
  const {
    "aria-label": label,
    "aria-labelledby": labelledBy,
    ...list
  } = rest;
  const region = scrolls ? {
    tabIndex: 0,
    role: "region",
    "aria-labelledby": labelledBy,
    "aria-label": labelledBy ? void 0 : label || L.timeline
  } : {};
  const t1 = cn("srp-timeline-scroll", stackWhenNarrow && "srp-timeline-scroll--stack", className);
  const t2 = scrolls ? void 0 : label;
  const t3 = scrolls ? void 0 : labelledBy;
  let t4;
  if ($[0] !== list || $[1] !== ref || $[2] !== t2 || $[3] !== t3) {
    t4 = /* @__PURE__ */ React.createElement("ol", { role: "list", ...list, "aria-label": t2, "aria-labelledby": t3, ref, className: "srp-timeline srp-timeline--horizontal" });
    $[0] = list;
    $[1] = ref;
    $[2] = t2;
    $[3] = t3;
    $[4] = t4;
  } else {
    t4 = $[4];
  }
  let t5;
  if ($[5] !== region || $[6] !== setBox || $[7] !== style || $[8] !== t1 || $[9] !== t4) {
    t5 = /* @__PURE__ */ React.createElement("div", { ref: setBox, className: t1, style, ...region, "data-component": "timeline", "data-orientation": "horizontal" }, t4);
    $[5] = region;
    $[6] = setBox;
    $[7] = style;
    $[8] = t1;
    $[9] = t4;
    $[10] = t5;
  } else {
    t5 = $[10];
  }
  return t5;
}
var Timeline = /* @__PURE__ */ named("Timeline", TimelineRender);
function TimelineItemRender(t0) {
  const $ = _c(28);
  let children;
  let dateTime;
  let t1;
  let t2;
  let t3;
  let t4;
  let t5;
  let t6;
  let time;
  if ($[0] !== t0) {
    const {
      ref,
      ...props
    } = t0;
    const {
      className,
      title,
      time: t72,
      dateTime: t82,
      icon,
      tone,
      children: t92,
      ...rest
    } = props;
    time = t72;
    dateTime = t82;
    children = t92;
    const s = oneOf(TONES, tone, "neutral");
    t3 = rest;
    t4 = ref;
    t5 = cn("srp-timeline__item", "srp-timeline__item--" + s, className);
    const t102 = icon != null && "srp-timeline__marker--icon";
    let t11;
    if ($[10] !== t102) {
      t11 = cn("srp-timeline__marker", t102);
      $[10] = t102;
      $[11] = t11;
    } else {
      t11 = $[11];
    }
    t6 = /* @__PURE__ */ React.createElement("span", { className: "srp-timeline__rail", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("span", { className: t11 }, icon != null ? asIcon(icon) : null));
    t1 = "srp-timeline__body";
    t2 = hasContent(title) ? /* @__PURE__ */ React.createElement("div", { className: "srp-timeline__title" }, title) : null;
    $[0] = t0;
    $[1] = children;
    $[2] = dateTime;
    $[3] = t1;
    $[4] = t2;
    $[5] = t3;
    $[6] = t4;
    $[7] = t5;
    $[8] = t6;
    $[9] = time;
  } else {
    children = $[1];
    dateTime = $[2];
    t1 = $[3];
    t2 = $[4];
    t3 = $[5];
    t4 = $[6];
    t5 = $[7];
    t6 = $[8];
    time = $[9];
  }
  let t7;
  if ($[12] !== dateTime || $[13] !== time) {
    t7 = time != null ? dateTime ? /* @__PURE__ */ React.createElement("time", { className: "srp-timeline__time", dateTime }, time) : /* @__PURE__ */ React.createElement("span", { className: "srp-timeline__time" }, time) : null;
    $[12] = dateTime;
    $[13] = time;
    $[14] = t7;
  } else {
    t7 = $[14];
  }
  let t8;
  if ($[15] !== children) {
    t8 = children != null ? /* @__PURE__ */ React.createElement("div", { className: "srp-timeline__content" }, children) : null;
    $[15] = children;
    $[16] = t8;
  } else {
    t8 = $[16];
  }
  let t9;
  if ($[17] !== t1 || $[18] !== t2 || $[19] !== t7 || $[20] !== t8) {
    t9 = /* @__PURE__ */ React.createElement("div", { className: t1 }, t2, t7, t8);
    $[17] = t1;
    $[18] = t2;
    $[19] = t7;
    $[20] = t8;
    $[21] = t9;
  } else {
    t9 = $[21];
  }
  let t10;
  if ($[22] !== t3 || $[23] !== t4 || $[24] !== t5 || $[25] !== t6 || $[26] !== t9) {
    t10 = /* @__PURE__ */ React.createElement("li", { ...t3, ref: t4, className: t5 }, t6, t9);
    $[22] = t3;
    $[23] = t4;
    $[24] = t5;
    $[25] = t6;
    $[26] = t9;
    $[27] = t10;
  } else {
    t10 = $[27];
  }
  return t10;
}
var TimelineItem = /* @__PURE__ */ named("TimelineItem", TimelineItemRender);
export {
  Timeline,
  TimelineItem
};
//# sourceMappingURL=Timeline.js.map
