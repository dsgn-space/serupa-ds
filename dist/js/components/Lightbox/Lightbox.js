"use client";

// src/components/Lightbox/Lightbox.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, hasContent, useIsoLayoutEffect } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { displayNumber } from "../../internal/numbers.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { announce } from "../../internal/announce.js";
import { useFocusHandover } from "../../internal/focus.js";
import { useServerStyles } from "../../internal/serverStyles.js";
import { quickArrival } from "../../internal/timing.js";
import { Dialog } from "../Dialog/Dialog.js";
import { Icon } from "../Icon/Icon.js";
import { IconButton } from "../IconButton/IconButton.js";
import * as icons from "../../material/builtin.js";
import { en as words } from "./labels.js";
import { isRtl } from "../../internal/position.js";
var SWIPE = 48;
function Stage(t0) {
  const $ = _c(19);
  const {
    item
  } = t0;
  const [state, setState] = React.useState("loading");
  const [own, setOwn] = React.useState(null);
  const since = React.useRef(0);
  let t1;
  let t2;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t1 = () => {
      since.current = performance.now();
    };
    t2 = [];
    $[0] = t1;
    $[1] = t2;
  } else {
    t1 = $[0];
    t2 = $[1];
  }
  React.useEffect(t1, t2);
  const [fades, setFades] = React.useState(false);
  let t3;
  if ($[2] !== item.height || $[3] !== item.width) {
    t3 = item.width && item.height ? [item.width, item.height] : null;
    $[2] = item.height;
    $[3] = item.width;
    $[4] = t3;
  } else {
    t3 = $[4];
  }
  const given = t3;
  let t4;
  if ($[5] !== given || $[6] !== own) {
    t4 = own || given || [4, 3];
    $[5] = given;
    $[6] = own;
    $[7] = t4;
  } else {
    t4 = $[7];
  }
  const [w, h] = t4;
  const t5 = fades || void 0;
  const t6 = w + " / " + h;
  const t7 = own || given ? w + "px" : "100%";
  let t8;
  if ($[8] !== t6 || $[9] !== t7) {
    t8 = {
      "--srp-lightbox-ratio": t6,
      "--srp-lightbox-w": t7
    };
    $[8] = t6;
    $[9] = t7;
    $[10] = t8;
  } else {
    t8 = $[10];
  }
  const t9 = t8;
  let t10;
  if ($[11] !== item.src || $[12] !== state) {
    t10 = state === "error" ? /* @__PURE__ */ React.createElement("span", { className: "srp-lightbox__fallback", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.BrokenImage })) : /* @__PURE__ */ React.createElement("img", { src: item.src, alt: "", className: "srp-lightbox__img", decoding: "async", onLoad: (e) => {
      const i = e.currentTarget;
      if (i.naturalWidth > 0) {
        setOwn([i.naturalWidth, i.naturalHeight]);
      }
      setFades(performance.now() - since.current > quickArrival);
      setState("loaded");
    }, onError: () => setState("error") });
    $[11] = item.src;
    $[12] = state;
    $[13] = t10;
  } else {
    t10 = $[13];
  }
  let t11;
  if ($[14] !== state || $[15] !== t10 || $[16] !== t5 || $[17] !== t9) {
    t11 = /* @__PURE__ */ React.createElement("span", { className: "srp-lightbox__stage", "data-state": state, "data-fades": t5, style: t9 }, t10);
    $[14] = state;
    $[15] = t10;
    $[16] = t5;
    $[17] = t9;
    $[18] = t11;
  } else {
    t11 = $[18];
  }
  return t11;
}
function LightboxRender(t0) {
  const $ = _c(37);
  const {
    ref,
    ...props
  } = t0;
  const {
    items,
    open: openProp,
    defaultOpen,
    onOpenChange,
    index: indexProp,
    defaultIndex,
    onIndexChange,
    loop,
    className,
    ...rest
  } = props;
  const sds = useSettings(words);
  const locale = useLocale();
  const [ownOpen, setOwnOpen] = React.useState(!!defaultOpen);
  const [ownIndex, setOwnIndex] = React.useState(defaultIndex || 0);
  const open = openProp ?? ownOpen;
  const count = items.length;
  const index = Math.min(Math.max(0, indexProp ?? ownIndex), Math.max(0, count - 1));
  const item = items[index];
  const root = React.useRef(null);
  const restyle = useServerStyles(root);
  const setOpen = (o, d) => {
    if (openProp === void 0) {
      setOwnOpen(o);
    }
    if (onOpenChange) {
      onOpenChange(o, d);
    }
  };
  const live = React.useRef(index);
  let t1;
  let t2;
  if ($[0] !== index) {
    t1 = () => {
      live.current = index;
    };
    t2 = [index];
    $[0] = index;
    $[1] = t1;
    $[2] = t2;
  } else {
    t1 = $[1];
    t2 = $[2];
  }
  useIsoLayoutEffect(t1, t2);
  const go = (to) => {
    const next = loop ? (to % count + count) % count : Math.min(Math.max(0, to), count - 1);
    if (next === live.current || !count) {
      return;
    }
    if (indexProp === void 0) {
      live.current = next;
      setOwnIndex(next);
    }
    if (onIndexChange) {
      onIndexChange(next);
    }
  };
  let t3;
  if ($[3] !== locale) {
    t3 = (n) => displayNumber(Number(n), locale, {
      useGrouping: false
    });
    $[3] = locale;
    $[4] = t3;
  } else {
    t3 = $[4];
  }
  const place = sds.labels.imageOf(index + 1, count).replace(/\d+/g, t3);
  const said = React.useRef(null);
  React.useEffect(() => {
    if (!open || !item) {
      said.current = null;
      return;
    }
    if (said.current != null && said.current !== index) {
      announce(item.alt + ", " + place);
    }
    said.current = index;
  }, [open, index, item, place]);
  React.useEffect(() => {
    if (!open || count < 2) {
      return;
    }
    for (const i of [index + 1, index - 1]) {
      const near = items[loop ? (i + count) % count : i];
      if (near && near !== item) {
        const img = new window.Image();
        img.decoding = "async";
        img.src = near.src;
      }
    }
  }, [open, index, items, item, count, loop]);
  const rtl = () => !!root.current && isRtl(root.current);
  const handover = useFocusHandover();
  const prevNav = React.useRef(null);
  const nextNav = React.useRef(null);
  const onKeyDown = (e) => {
    if (rest.onKeyDown) {
      rest.onKeyDown(e);
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || e.target.closest('input, textarea, select, [contenteditable="true"]')) {
      return;
    }
    const back = rtl() ? "ArrowRight" : "ArrowLeft";
    const fwd = rtl() ? "ArrowLeft" : "ArrowRight";
    const on = e.target;
    if ([back, fwd, "Home", "End"].includes(e.key) && (on === prevNav.current || on === nextNav.current)) {
      handover(on, () => on === prevNav.current ? nextNav.current : prevNav.current);
    }
    if (e.key === back) {
      go(live.current - 1);
    } else {
      if (e.key === fwd) {
        go(live.current + 1);
      } else {
        if (e.key === "Home") {
          go(0);
        } else {
          if (e.key === "End") {
            go(count - 1);
          } else {
            return;
          }
        }
      }
    }
    e.preventDefault();
  };
  const start = React.useRef(null);
  let t4;
  if ($[5] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t4 = (e_0) => {
      start.current = e_0.pointerType === "mouse" || !e_0.isPrimary ? null : {
        x: e_0.clientX,
        y: e_0.clientY
      };
    };
    $[5] = t4;
  } else {
    t4 = $[5];
  }
  const onPointerDown = t4;
  const onPointerUp = (e_1) => {
    const s = start.current;
    start.current = null;
    if (!s) {
      return;
    }
    const dx = e_1.clientX - s.x;
    const dy = e_1.clientY - s.y;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 2) {
      return;
    }
    const forward = dx < 0 !== rtl();
    go(live.current + (forward ? 1 : -1));
  };
  const keepFocus = _temp;
  const first = !loop && index === 0;
  const last = !loop && index === count - 1;
  const countId = React.useId();
  const prevIcon = icons.ChevronLeft;
  const nextIcon = icons.ChevronRight;
  const T0 = Dialog;
  const t5 = open && !!item;
  const t6 = "lg";
  const t7 = item ? item.alt : void 0;
  const t8 = cn(rest["aria-describedby"], count > 1 && countId) || void 0;
  const t9 = cn("srp-lightbox", className);
  let t10;
  if ($[6] !== count || $[7] !== countId || $[8] !== first || $[9] !== go || $[10] !== handover || $[11] !== index || $[12] !== item || $[13] !== keepFocus || $[14] !== last || $[15] !== nextIcon || $[16] !== nextNav || $[17] !== onPointerDown || $[18] !== onPointerUp || $[19] !== place || $[20] !== prevIcon || $[21] !== prevNav || $[22] !== restyle || $[23] !== sds.labels.nextImage || $[24] !== sds.labels.previousImage) {
    t10 = item ? /* @__PURE__ */ React.createElement("div", { ref: restyle, className: "srp-lightbox__body", "data-index": index, onPointerDown, onPointerUp, onPointerCancel: () => {
      start.current = null;
    } }, /* @__PURE__ */ React.createElement("figure", { className: "srp-lightbox__figure" }, /* @__PURE__ */ React.createElement(Stage, { key: item.src, item }), hasContent(item.caption) ? /* @__PURE__ */ React.createElement("figcaption", { className: "srp-lightbox__caption" }, item.caption) : null), count > 1 ? /* @__PURE__ */ React.createElement("div", { className: "srp-lightbox__nav", ref: keepFocus }, /* @__PURE__ */ React.createElement(IconButton, { icon: prevIcon, label: sds.labels.previousImage, variant: "outline", shape: "circle", ref: prevNav, disabled: first, onClick: (e_2) => {
      handover(e_2.currentTarget, () => nextNav.current);
      go(live.current - 1);
    } }), /* @__PURE__ */ React.createElement("span", { className: "srp-lightbox__count", id: countId }, place), /* @__PURE__ */ React.createElement(IconButton, { icon: nextIcon, label: sds.labels.nextImage, variant: "outline", shape: "circle", ref: nextNav, disabled: last, onClick: (e_3) => {
      handover(e_3.currentTarget, () => prevNav.current);
      go(live.current + 1);
    } })) : null) : null;
    $[6] = count;
    $[7] = countId;
    $[8] = first;
    $[9] = go;
    $[10] = handover;
    $[11] = index;
    $[12] = item;
    $[13] = keepFocus;
    $[14] = last;
    $[15] = nextIcon;
    $[16] = nextNav;
    $[17] = onPointerDown;
    $[18] = onPointerUp;
    $[19] = place;
    $[20] = prevIcon;
    $[21] = prevNav;
    $[22] = restyle;
    $[23] = sds.labels.nextImage;
    $[24] = sds.labels.previousImage;
    $[25] = t10;
  } else {
    t10 = $[25];
  }
  let t11;
  if ($[26] !== T0 || $[27] !== onKeyDown || $[28] !== ref || $[29] !== rest || $[30] !== setOpen || $[31] !== t10 || $[32] !== t5 || $[33] !== t7 || $[34] !== t8 || $[35] !== t9) {
    t11 = /* @__PURE__ */ React.createElement(T0, { ...rest, ref, onKeyDown, open: t5, onOpenChange: setOpen, size: t6, title: t7, "aria-describedby": t8, className: t9, "data-component": "lightbox" }, t10);
    $[26] = T0;
    $[27] = onKeyDown;
    $[28] = ref;
    $[29] = rest;
    $[30] = setOpen;
    $[31] = t10;
    $[32] = t5;
    $[33] = t7;
    $[34] = t8;
    $[35] = t9;
    $[36] = t11;
  } else {
    t11 = $[36];
  }
  return t11;
}
function _temp(nav) {
  if (!nav) {
    return;
  }
  return () => {
    if (!nav.contains(nav.ownerDocument.activeElement)) {
      return;
    }
    const close = nav.closest("dialog")?.querySelector(".srp-dialog__close");
    queueMicrotask(() => {
      if (close && close.isConnected) {
        close.focus();
      }
    });
  };
}
var Lightbox = /* @__PURE__ */ named("Lightbox", LightboxRender);
export {
  Lightbox
};
//# sourceMappingURL=Lightbox.js.map
