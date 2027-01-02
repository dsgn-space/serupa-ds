"use client";

// src/components/ShowMore/ShowMore.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, domId, omit, useIsoLayoutEffect } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { onFontsLoaded } from "../../internal/fontsLoaded.js";
import { clampedOver } from "../../internal/clamped.js";
import { isRtl } from "../../internal/position.js";
import { useSettings } from "../../internal/provider.js";
import { Button } from "../Button/Button.js";
import { en as words } from "./labels.js";
import { useControllable } from "../../internal/controllable.js";
var OWN = {
  lines: 1,
  expanded: 1,
  defaultExpanded: 1,
  onExpandedChange: 1,
  className: 1,
  children: 1
};
function lineRects(n) {
  const out = [], walk = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), range = document.createRange();
  if (!range.getClientRects) return out;
  while (walk.nextNode()) {
    range.selectNodeContents(walk.currentNode);
    out.push(...Array.from(range.getClientRects()).filter((r) => r.width > 0));
  }
  return out;
}
var ellipsisWidth = (n) => {
  const s = getComputedStyle(n), c = document.createElement("canvas").getContext("2d");
  if (!c) return 0;
  c.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  return c.measureText("\u2026").width;
};
function place(n, b, cut) {
  const box = n.getBoundingClientRect(), scale = box.width / n.offsetWidth || 1, rtl = isRtl(n);
  b.setAttribute("data-inline", "");
  const gap = parseFloat(getComputedStyle(b).marginInlineStart) || 0, own = b.offsetWidth, width = n.offsetWidth;
  const end = (r) => (rtl ? box.right - r.left : r.right - box.left) / scale;
  const lines = () => lineRects(n).filter((r) => (r.top + r.bottom) / 2 < box.bottom);
  const height = n.offsetHeight;
  let all = lines(), last = all[all.length - 1], at = 0;
  if (last && cut) {
    n.style.setProperty("--srp-sm-height", height + "px");
    n.style.setProperty("--srp-sm-line", height - ((last.top + last.bottom) / 2 - box.top) / scale + "px");
    n.style.setProperty("--srp-sm-room", own + gap + "px");
    n.setAttribute("data-room", "");
    all = lines();
    last = all[all.length - 1];
    if (n.offsetHeight !== height) last = void 0;
  }
  if (last) {
    const on = last, mid = (on.top + on.bottom) / 2;
    at = Math.max(...all.filter((r) => r.top < mid && r.bottom > mid).map(end));
    if (cut) at = Math.min(at + ellipsisWidth(n), width - own - gap);
    if (at + gap + own > width + 1 || box.bottom - on.bottom > on.height) last = void 0;
    else {
      b.style.setProperty("--srp-sm-at", at + "px");
      b.style.setProperty("--srp-sm-middle", (mid - box.top) / scale + "px");
    }
  }
  if (!last) {
    b.removeAttribute("data-inline");
    n.removeAttribute("data-room");
  }
}
function ShowMoreRender(t0) {
  const $ = _c(27);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, OWN);
  const L = useSettings(words).labels;
  const base = domId("srp-sm", React.useId());
  const lines = Math.min(6, Math.max(1, Math.floor(Number(props.lines)) || 3));
  const [expanded, setOwn, controlled] = useControllable(props.expanded, !!props.defaultExpanded, "ShowMore", "expanded");
  const open = !!expanded;
  const content = React.useRef(null);
  const button = React.useRef(null);
  const [cut, setCut] = React.useState(open);
  const [opened, setOpened] = React.useState(false);
  const shown = cut || open && opened;
  const refocus = React.useRef(false);
  let t1;
  if ($[0] !== lines || $[1] !== open) {
    t1 = () => {
      const n = content.current;
      if (!n) {
        return;
      }
      const measure = () => {
        if (window.matchMedia?.("print").matches) {
          return;
        }
        if (open) {
          n.classList.add("srp-show-more__text--cut");
          n.setAttribute("data-lines", String(lines));
        }
        n.removeAttribute("data-room");
        const over = clampedOver(n, 1);
        if (open) {
          n.classList.remove("srp-show-more__text--cut");
          n.removeAttribute("data-lines");
        }
        setCut(over);
        if (button.current) {
          place(n, button.current, !open);
        }
        if (!open && !over && refocus.current) {
          if (!n.hasAttribute("tabindex")) {
            n.tabIndex = -1;
            n.addEventListener("blur", () => n.removeAttribute("tabindex"), {
              once: true
            });
          }
          n.focus({
            preventScroll: true
          });
        }
        refocus.current = false;
      };
      measure();
      const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
      if (ro) {
        ro.observe(n);
      }
      const stop = onFontsLoaded(measure);
      return () => {
        if (ro) {
          ro.disconnect();
        }
        stop();
      };
    };
    $[0] = lines;
    $[1] = open;
    $[2] = t1;
  } else {
    t1 = $[2];
  }
  useIsoLayoutEffect(t1, [open, lines, props.children, shown, L]);
  const now = React.useRef(open);
  let t2;
  if ($[3] !== open) {
    t2 = () => {
      now.current = open;
    };
    $[3] = open;
    $[4] = t2;
  } else {
    t2 = $[4];
  }
  useIsoLayoutEffect(t2);
  const toggle = (e) => {
    const next = !now.current;
    now.current = next;
    setOpened(next);
    refocus.current = !next && e.currentTarget === document.activeElement;
    if (!controlled) {
      setOwn(next);
    }
    if (props.onExpandedChange) {
      props.onExpandedChange(next);
    }
  };
  const t3 = cn("srp-show-more", props.className);
  const t4 = open ? "" : void 0;
  const t5 = base + "-text";
  const t6 = !open && "srp-show-more__text--cut";
  let t7;
  if ($[5] !== t6) {
    t7 = cn("srp-show-more__text", t6);
    $[5] = t6;
    $[6] = t7;
  } else {
    t7 = $[6];
  }
  const t8 = open ? void 0 : lines;
  let t9;
  if ($[7] !== props.children) {
    t9 = /* @__PURE__ */ React.createElement("div", { className: "srp-show-more__body" }, props.children);
    $[7] = props.children;
    $[8] = t9;
  } else {
    t9 = $[8];
  }
  let t10;
  if ($[9] !== t5 || $[10] !== t7 || $[11] !== t8 || $[12] !== t9) {
    t10 = /* @__PURE__ */ React.createElement("div", { id: t5, ref: content, className: t7, "data-lines": t8 }, t9);
    $[9] = t5;
    $[10] = t7;
    $[11] = t8;
    $[12] = t9;
    $[13] = t10;
  } else {
    t10 = $[13];
  }
  let t11;
  if ($[14] !== L || $[15] !== base || $[16] !== open || $[17] !== shown || $[18] !== toggle) {
    t11 = shown ? /* @__PURE__ */ React.createElement(Button, { ref: button, variant: "link", size: "sm", className: "srp-show-more__toggle", "aria-expanded": open, "aria-controls": base + "-text", onClick: toggle }, open ? L.showLess : L.showMore) : null;
    $[14] = L;
    $[15] = base;
    $[16] = open;
    $[17] = shown;
    $[18] = toggle;
    $[19] = t11;
  } else {
    t11 = $[19];
  }
  let t12;
  if ($[20] !== ref || $[21] !== rest || $[22] !== t10 || $[23] !== t11 || $[24] !== t3 || $[25] !== t4) {
    t12 = /* @__PURE__ */ React.createElement("div", { ...rest, ref, className: t3, "data-component": "show-more", "data-expanded": t4 }, t10, t11);
    $[20] = ref;
    $[21] = rest;
    $[22] = t10;
    $[23] = t11;
    $[24] = t3;
    $[25] = t4;
    $[26] = t12;
  } else {
    t12 = $[26];
  }
  return t12;
}
var ShowMore = /* @__PURE__ */ named("ShowMore", ShowMoreRender);
export {
  ShowMore
};
//# sourceMappingURL=ShowMore.js.map
