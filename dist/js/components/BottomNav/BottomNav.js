"use client";

// src/components/BottomNav/BottomNav.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, omit } from "../../internal/cn.js";
import { flattenChildren } from "../../internal/children.js";
import { named } from "../../internal/component.js";
import { config } from "../../internal/config.js";
import { asIcon } from "../Icon/asIcon.js";
import { TruncatedText } from "../TruncatedText/TruncatedText.js";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden.js";
function BottomNavRender(t0) {
  const $ = _c(26);
  let t1;
  let t2;
  let t3;
  let t4;
  let t5;
  let t6;
  let t7;
  let t8;
  if ($[0] !== t0) {
    const {
      ref,
      ...props
    } = t0;
    const {
      className,
      hideFrom: _hideFrom,
      children,
      ...rest
    } = props;
    const hideFrom = props.hideFrom ?? "md";
    const hide = hideFrom ? `srp-bottom-nav--hide-${hideFrom}` : "srp-bottom-nav--always";
    let t92;
    if ($[9] !== hide) {
      t92 = cn("srp-bottom-nav__spacer", hide);
      $[9] = hide;
      $[10] = t92;
    } else {
      t92 = $[10];
    }
    if ($[11] !== t92) {
      t8 = /* @__PURE__ */ React.createElement("div", { className: t92, "aria-hidden": "true" });
      $[11] = t92;
      $[12] = t8;
    } else {
      t8 = $[12];
    }
    t4 = rest;
    t5 = ref;
    t6 = cn("srp-bottom-nav", hide, className);
    t7 = "bottom-nav";
    t1 = "srp-bottom-nav__list";
    t2 = "list";
    t3 = flattenChildren(children).map(_temp);
    $[0] = t0;
    $[1] = t1;
    $[2] = t2;
    $[3] = t3;
    $[4] = t4;
    $[5] = t5;
    $[6] = t6;
    $[7] = t7;
    $[8] = t8;
  } else {
    t1 = $[1];
    t2 = $[2];
    t3 = $[3];
    t4 = $[4];
    t5 = $[5];
    t6 = $[6];
    t7 = $[7];
    t8 = $[8];
  }
  let t9;
  if ($[13] !== t1 || $[14] !== t2 || $[15] !== t3) {
    t9 = /* @__PURE__ */ React.createElement("ul", { className: t1, role: t2 }, t3);
    $[13] = t1;
    $[14] = t2;
    $[15] = t3;
    $[16] = t9;
  } else {
    t9 = $[16];
  }
  let t10;
  if ($[17] !== t4 || $[18] !== t5 || $[19] !== t6 || $[20] !== t7 || $[21] !== t9) {
    t10 = /* @__PURE__ */ React.createElement("nav", { ...t4, ref: t5, className: t6, "data-component": t7 }, t9);
    $[17] = t4;
    $[18] = t5;
    $[19] = t6;
    $[20] = t7;
    $[21] = t9;
    $[22] = t10;
  } else {
    t10 = $[22];
  }
  let t11;
  if ($[23] !== t10 || $[24] !== t8) {
    t11 = /* @__PURE__ */ React.createElement(React.Fragment, null, t8, t10);
    $[23] = t10;
    $[24] = t8;
    $[25] = t11;
  } else {
    t11 = $[25];
  }
  return t11;
}
function _temp(c, i) {
  return /* @__PURE__ */ React.createElement("li", { key: React.isValidElement(c) && c.key != null ? c.key : i, className: "srp-bottom-nav__item" }, c);
}
var BottomNav = /* @__PURE__ */ named("BottomNav", BottomNavRender);
function BottomNavLinkBaseRender(t0) {
  const $ = _c(24);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, {
    current: 1,
    as: 1,
    className: 1,
    icon: 1,
    children: 1,
    badge: 1
  });
  const badgeId = React.useId();
  const badge = props.badge != null && props.badge !== false && props.badge !== "";
  if (badge) {
    rest["aria-describedby"] = cn(rest["aria-describedby"], badgeId);
  }
  const Tag = props.as || config.link;
  const t1 = props.current ? "page" : void 0;
  const t2 = cn("srp-bottom-nav__link", props.current && "srp-bottom-nav__link--active", props.className);
  const t3 = props.current ? "" : void 0;
  const t4 = "srp-bottom-nav__icon";
  const t5 = "true";
  const t6 = asIcon(props.icon);
  let t7;
  if ($[0] !== badge || $[1] !== props.badge) {
    t7 = badge ? /* @__PURE__ */ React.createElement("span", { className: "srp-bottom-nav__badge" }, props.badge) : null;
    $[0] = badge;
    $[1] = props.badge;
    $[2] = t7;
  } else {
    t7 = $[2];
  }
  let t8;
  if ($[3] !== t6 || $[4] !== t7) {
    t8 = /* @__PURE__ */ React.createElement("span", { className: t4, "aria-hidden": t5 }, t6, t7);
    $[3] = t6;
    $[4] = t7;
    $[5] = t8;
  } else {
    t8 = $[5];
  }
  let t9;
  if ($[6] !== props.children) {
    t9 = typeof props.children === "string" ? /* @__PURE__ */ React.createElement(TruncatedText, { className: "srp-bottom-nav__label" }, props.children) : /* @__PURE__ */ React.createElement("span", { className: "srp-bottom-nav__label" }, props.children);
    $[6] = props.children;
    $[7] = t9;
  } else {
    t9 = $[7];
  }
  let t10;
  if ($[8] !== Tag || $[9] !== ref || $[10] !== rest || $[11] !== t1 || $[12] !== t2 || $[13] !== t3 || $[14] !== t8 || $[15] !== t9) {
    t10 = /* @__PURE__ */ React.createElement(Tag, { ...rest, ref, "aria-current": t1, className: t2, "data-current": t3 }, t8, t9);
    $[8] = Tag;
    $[9] = ref;
    $[10] = rest;
    $[11] = t1;
    $[12] = t2;
    $[13] = t3;
    $[14] = t8;
    $[15] = t9;
    $[16] = t10;
  } else {
    t10 = $[16];
  }
  let t11;
  if ($[17] !== badge || $[18] !== badgeId || $[19] !== props.badge) {
    t11 = badge ? /* @__PURE__ */ React.createElement(VisuallyHidden, { id: badgeId }, props.badge) : null;
    $[17] = badge;
    $[18] = badgeId;
    $[19] = props.badge;
    $[20] = t11;
  } else {
    t11 = $[20];
  }
  let t12;
  if ($[21] !== t10 || $[22] !== t11) {
    t12 = /* @__PURE__ */ React.createElement(React.Fragment, null, t10, t11);
    $[21] = t10;
    $[22] = t11;
    $[23] = t12;
  } else {
    t12 = $[23];
  }
  return t12;
}
var BottomNavLinkBase = /* @__PURE__ */ named("BottomNavLink", BottomNavLinkBaseRender);
var BottomNavLink = BottomNavLinkBase;
export {
  BottomNav,
  BottomNavLink
};
//# sourceMappingURL=BottomNav.js.map
