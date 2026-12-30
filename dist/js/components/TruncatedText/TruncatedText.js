"use client";

// src/components/TruncatedText/TruncatedText.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, useIsoLayoutEffect, useLatest, useMergedRef } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { onFontsLoaded } from "../../internal/fontsLoaded.js";
import { clampedOver } from "../../internal/clamped.js";
import { graphemes } from "../../internal/graphemes.js";
import { middleCutAt } from "../../internal/middleCut.js";
import { Tooltip } from "../Tooltip/Tooltip.js";
var CONTROL = 'a[href], button, summary, [role="button"], [role="link"], [role="tab"], [role="option"], [role="menuitem"], [role="treeitem"], [tabindex="0"]';
function TruncatedTextRender(t0) {
  const $ = _c(38);
  const {
    ref,
    ...props
  } = t0;
  const {
    children,
    lines,
    as,
    placement,
    mode,
    className,
    onPointerDown,
    onClick,
    ...rest
  } = props;
  const clamp = lines != null && lines >= 2 ? Math.min(6, Math.floor(lines)) : 0;
  const middle = mode === "middle" && !clamp;
  const el = React.useRef(null);
  const [cut, setCut] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [inside, setInside] = React.useState(false);
  const isCut = useLatest(cut);
  let t1;
  if ($[0] !== clamp || $[1] !== setOpen) {
    t1 = () => {
      const e = el.current;
      if (!e) {
        return;
      }
      const measure = () => {
        let over = clamp ? clampedOver(e) : e.scrollHeight > e.clientHeight;
        if (!over && !clamp) {
          const r = document.createRange();
          r.selectNodeContents(e);
          over = r.getBoundingClientRect().width > e.getBoundingClientRect().width + 0.5;
        }
        setCut(over);
        if (!over) {
          setOpen(false);
        }
      };
      measure();
      const stop = onFontsLoaded(measure);
      const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
      if (ro) {
        ro.observe(e);
      }
      return () => {
        if (ro) {
          ro.disconnect();
        }
        stop();
      };
    };
    $[0] = clamp;
    $[1] = setOpen;
    $[2] = t1;
  } else {
    t1 = $[2];
  }
  useIsoLayoutEffect(t1, [children, clamp, middle, as]);
  let t2;
  if ($[3] !== isCut || $[4] !== setOpen) {
    t2 = () => {
      const e_0 = el.current;
      const control = e_0 && e_0.parentElement ? e_0.parentElement.closest(CONTROL) : null;
      setInside(!!control);
      if (!control) {
        return;
      }
      const focus = () => {
        if (isCut.current && control.matches(":focus-visible")) {
          setOpen(true);
        }
      };
      const blur = () => setOpen(false);
      control.addEventListener("focus", focus);
      control.addEventListener("blur", blur);
      return () => {
        control.removeEventListener("focus", focus);
        control.removeEventListener("blur", blur);
      };
    };
    $[3] = isCut;
    $[4] = setOpen;
    $[5] = t2;
  } else {
    t2 = $[5];
  }
  useIsoLayoutEffect(t2, [as]);
  let t3;
  if ($[6] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t3 = {
      touch: false,
      open: false
    };
    $[6] = t3;
  } else {
    t3 = $[6];
  }
  const press = React.useRef(t3);
  let t4;
  if ($[7] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t4 = (n) => {
      el.current = n;
    };
    $[7] = t4;
  } else {
    t4 = $[7];
  }
  const refs = useMergedRef(ref, t4);
  const chars = middle && cut ? graphemes(children) : [];
  const at = chars.length ? middleCutAt(children, chars) : 0;
  const content = at > 0 ? /* @__PURE__ */ React.createElement("span", { className: "srp-truncated-text__start" }, children) : children;
  const Tag = as === "p" || as === "div" ? as : "span";
  const t5 = "truncated-text";
  const t6 = cut ? "" : void 0;
  const t7 = clamp || void 0;
  const t8 = at > 0 ? chars.slice(at).join("") : void 0;
  const t9 = middle ? rest.dir || "auto" : rest.dir;
  const t10 = cut && !inside ? 0 : rest.tabIndex;
  const t11 = cn("srp-truncated-text", clamp && "srp-truncated-text--clamp", at > 0 && "srp-truncated-text--middle", className);
  let t12;
  if ($[8] !== onPointerDown || $[9] !== open) {
    t12 = (e_1) => {
      press.current = {
        touch: e_1.pointerType !== "mouse",
        open
      };
      if (onPointerDown) {
        onPointerDown(e_1);
      }
    };
    $[8] = onPointerDown;
    $[9] = open;
    $[10] = t12;
  } else {
    t12 = $[10];
  }
  let t13;
  if ($[11] !== cut || $[12] !== inside || $[13] !== onClick || $[14] !== setOpen) {
    t13 = (e_2) => {
      if (onClick) {
        onClick(e_2);
      }
      if (cut && !inside && press.current.touch && !press.current.open) {
        setOpen(true);
      }
    };
    $[11] = cut;
    $[12] = inside;
    $[13] = onClick;
    $[14] = setOpen;
    $[15] = t13;
  } else {
    t13 = $[15];
  }
  let t14;
  if ($[16] !== rest || $[17] !== t10 || $[18] !== t11 || $[19] !== t12 || $[20] !== t13 || $[21] !== t6 || $[22] !== t7 || $[23] !== t8 || $[24] !== t9) {
    t14 = {
      ...rest,
      "data-component": t5,
      "data-truncated": t6,
      "data-lines": t7,
      "data-end": t8,
      dir: t9,
      tabIndex: t10,
      className: t11,
      onPointerDown: t12,
      onClick: t13
    };
    $[16] = rest;
    $[17] = t10;
    $[18] = t11;
    $[19] = t12;
    $[20] = t13;
    $[21] = t6;
    $[22] = t7;
    $[23] = t8;
    $[24] = t9;
    $[25] = t14;
  } else {
    t14 = $[25];
  }
  const attrs = t14;
  let t15;
  if ($[26] !== Tag || $[27] !== attrs || $[28] !== content || $[29] !== refs) {
    t15 = /* @__PURE__ */ React.createElement(Tag, { ...attrs, ref: refs }, content);
    $[26] = Tag;
    $[27] = attrs;
    $[28] = content;
    $[29] = refs;
    $[30] = t15;
  } else {
    t15 = $[30];
  }
  const text = t15;
  const t16 = !cut;
  let t17;
  if ($[31] !== children || $[32] !== open || $[33] !== placement || $[34] !== setOpen || $[35] !== t16 || $[36] !== text) {
    t17 = /* @__PURE__ */ React.createElement(Tooltip, { visual: true, content: children, open, onOpenChange: setOpen, disabled: t16, placement }, text);
    $[31] = children;
    $[32] = open;
    $[33] = placement;
    $[34] = setOpen;
    $[35] = t16;
    $[36] = text;
    $[37] = t17;
  } else {
    t17 = $[37];
  }
  return t17;
}
var TruncatedText = /* @__PURE__ */ named("TruncatedText", TruncatedTextRender);
export {
  TruncatedText
};
//# sourceMappingURL=TruncatedText.js.map
