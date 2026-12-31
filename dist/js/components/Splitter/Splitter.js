"use client";

// src/components/Splitter/Splitter.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { announce } from "../../internal/announce.js";
import { useMergedRef, cn, domId, useIsoLayoutEffect } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { listenForInput, moveFocus } from "../../internal/lastInput.js";
import { useSettings } from "../../internal/provider.js";
import { useServerStyles } from "../../internal/serverStyles.js";
import { useScrolls } from "../../internal/useScrolls.js";
import { warnOnce } from "../../internal/warn.js";
import { en as words } from "./labels.js";
import { clickAfterDrag } from "../../internal/timing.js";
import { activeIn } from "../../internal/root.js";
import { isRtl } from "../../internal/position.js";
var clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
var read = (key) => {
  if (!key) return null;
  try {
    const n = parseFloat(window.localStorage.getItem(key) || "");
    return isFinite(n) ? n : null;
  } catch {
    return null;
  }
};
var never = () => () => {
};
var noSaved = () => null;
var save = (key, n) => {
  if (!key) return;
  try {
    window.localStorage.setItem(key, String(n));
  } catch {
  }
};
function SplitterRender(t0) {
  const $ = _c(65);
  const {
    ref,
    ...props
  } = t0;
  const {
    children,
    orientation: oriIn,
    size: sizeIn,
    defaultSize,
    onSizeChange,
    min: minIn,
    max: maxIn,
    step: stepIn,
    collapsible,
    storageKey,
    separatorLabel,
    className,
    ...rest
  } = props;
  const sds = useSettings(words);
  const styled = useServerStyles();
  const direction = oriIn === "vertical" ? "vertical" : "horizontal";
  const min = clamp(typeof minIn === "number" && isFinite(minIn) ? minIn : 10, 0, 100);
  const max = clamp(typeof maxIn === "number" && isFinite(maxIn) ? maxIn : 90, min, 100);
  const step = typeof stepIn === "number" && stepIn > 0 ? stepIn : 5;
  const fit = (n) => clamp(n, min, max);
  const controlled = sizeIn !== void 0;
  const [own, setOwn] = React.useState(() => defaultSize === 0 && collapsible ? 0 : fit(typeof defaultSize === "number" && isFinite(defaultSize) ? defaultSize : 50));
  const saved = React.useSyncExternalStore(never, () => read(storageKey), noSaved);
  const [movedUnder, setMovedUnder] = React.useState(null);
  const kept = saved != null && movedUnder !== storageKey ? saved === 0 && collapsible ? 0 : fit(saved) : own;
  const size = controlled ? sizeIn === 0 && collapsible ? 0 : fit(sizeIn) : kept;
  const [restore, setRestore] = React.useState(() => size || fit(50));
  if (size > 0 && size !== restore) {
    setRestore(size);
  }
  const root = React.useRef(null);
  const base = domId("srp-splitter", React.useId());
  let t1;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t1 = [];
    $[0] = t1;
  } else {
    t1 = $[0];
  }
  useIsoLayoutEffect(listenForInput, t1);
  const panes = React.Children.toArray(children);
  if (process.env.NODE_ENV !== "production" && panes.length !== 2) {
    warnOnce("splitter-two", "Splitter: give it exactly two children, the two panes (it got " + panes.length + ").");
  }
  const live = React.useRef(size);
  useIsoLayoutEffect(() => {
    live.current = size;
  }, [size]);
  const change = (n_0) => {
    setSlide(null);
    const next = Math.round(n_0 * 100) / 100;
    if (next === live.current) {
      return;
    }
    if (!controlled) {
      live.current = next;
      setOwn(next);
      setMovedUnder(storageKey);
      save(storageKey, next);
    }
    if (onSizeChange) {
      onSizeChange(next);
    }
  };
  const collapsed = !!collapsible && size === 0;
  const rtl = _temp;
  const [slide, t2] = React.useState(null);
  const setSlide = t2;
  let t3;
  if ($[1] !== direction) {
    t3 = (n_1) => direction === "horizontal" ? n_1.offsetWidth : n_1.offsetHeight;
    $[1] = direction;
    $[2] = t3;
  } else {
    t3 = $[2];
  }
  const extent = t3;
  const offset = () => {
    const h = handle.current;
    const t = h ? getComputedStyle(h).translate : "none";
    if (!h || !t || t === "none") {
      return 0;
    }
    const v = parseFloat(t.split(" ")[direction === "horizontal" ? 0 : 1] || "0") || 0;
    return direction === "horizontal" && rtl(h) ? -v : v;
  };
  const toggle = () => {
    if (!collapsible) {
      return;
    }
    const closing = live.current > 0;
    const at = slide ? offset() : 0;
    change(closing ? 0 : restore);
    const moves = paneB && parseFloat(getComputedStyle(paneB).transitionDuration) > 0;
    setSlide(moves ? {
      to: closing ? "closed" : "open",
      px: closing && paneA ? extent(paneA) : 0,
      at,
      run: false,
      back: direction === "horizontal" && root.current && rtl(root.current) ? -1 : 1
    } : null);
  };
  const onKeyDown = (e_0) => {
    if (e_0.defaultPrevented || e_0.altKey || e_0.ctrlKey || e_0.metaKey) {
      return;
    }
    const horizontal = direction === "horizontal";
    const back = horizontal ? rtl(e_0.currentTarget) ? "ArrowRight" : "ArrowLeft" : "ArrowUp";
    const on = horizontal ? rtl(e_0.currentTarget) ? "ArrowLeft" : "ArrowRight" : "ArrowDown";
    let to = null;
    const now = live.current;
    const shut = !!collapsible && now === 0;
    if (e_0.key === back) {
      to = shut ? 0 : fit(now - step);
    } else {
      if (e_0.key === on) {
        to = shut ? Math.max(min, Math.min(step, max)) : fit(now + step);
      } else {
        if (e_0.key === "Home") {
          to = min;
        } else {
          if (e_0.key === "End") {
            to = max;
          } else {
            if (e_0.key === "Enter" && collapsible) {
              e_0.preventDefault();
              toggle();
              return;
            } else {
              if (e_0.key === "Escape" && placing) {
                e_0.preventDefault();
                e_0.stopPropagation();
                setPlacing(false);
                return;
              }
            }
          }
        }
      }
    }
    if (to == null) {
      return;
    }
    e_0.preventDefault();
    change(to);
  };
  const drag = React.useRef(null);
  const [t4, t5] = React.useState(false);
  const placing = t4;
  const setPlacing = t5;
  const handle = React.useRef(null);
  const reach = (e_1, r) => direction === "horizontal" ? rtl(root.current) ? r.right - e_1.clientX : e_1.clientX - r.left : e_1.clientY - r.top;
  const at_0 = (e_2, t6) => {
    const off = t6 === void 0 ? 0 : t6;
    const r_0 = root.current.getBoundingClientRect();
    return fit((reach(e_2, r_0) - off) / ((direction === "horizontal" ? r_0.width : r_0.height) || 1) * 100);
  };
  const onPointerDown = (e_3) => {
    if (e_3.button !== 0) {
      return;
    }
    e_3.preventDefault();
    moveFocus(e_3.currentTarget);
    drag.current = {
      id: e_3.pointerId,
      x: e_3.clientX,
      y: e_3.clientY,
      moved: false,
      off: reach(e_3, e_3.currentTarget.getBoundingClientRect())
    };
    try {
      e_3.currentTarget.setPointerCapture(e_3.pointerId);
    } catch {
    }
  };
  const onPointerMove = (e_4) => {
    const d = drag.current;
    if (!d || d.id !== e_4.pointerId) {
      return;
    }
    if (!d.moved && Math.abs(e_4.clientX - d.x) + Math.abs(e_4.clientY - d.y) < 4) {
      return;
    }
    d.moved = true;
    setPlacing(false);
    change(at_0(e_4, d.off));
  };
  const onPointerUp = (e_5) => {
    const d_0 = drag.current;
    if (!d_0 || d_0.id !== e_5.pointerId) {
      return;
    }
    drag.current = null;
    if (d_0.moved || e_5.type === "pointercancel") {
      return;
    }
    if (!placing) {
      announce(sds.labels.splitterPlace);
    }
    setPlacing(!placing);
  };
  const onPlace = (e_6) => {
    if (rest.onPointerDownCapture) {
      rest.onPointerDownCapture(e_6);
    }
    if (!placing || e_6.button !== 0 || handle.current && handle.current.contains(e_6.target)) {
      return;
    }
    e_6.preventDefault();
    e_6.stopPropagation();
    const swallow = _temp2;
    window.addEventListener("click", swallow, {
      capture: true,
      once: true
    });
    setTimeout(() => window.removeEventListener("click", swallow, {
      capture: true
    }), clickAfterDrag);
    setPlacing(false);
    change(at_0(e_6));
    if (handle.current) {
      moveFocus(handle.current);
    }
  };
  const first = base + "-first";
  const [t7, setPaneA] = React.useState(null);
  const paneA = t7;
  const [t8, setPaneB] = React.useState(null);
  const paneB = t8;
  const scrollsA = useScrolls(paneA);
  const scrollsB = useScrolls(paneB);
  const focusedIn = React.useRef(false);
  useIsoLayoutEffect(() => {
    if (!collapsed || !paneA || !handle.current) {
      return;
    }
    const active = activeIn(paneA);
    if (paneA.contains(active) || (!active || active === document.body) && focusedIn.current) {
      handle.current.focus();
    }
    focusedIn.current = false;
  }, [collapsed, paneA]);
  useIsoLayoutEffect(() => {
    if (!slide || slide.run) {
      return;
    }
    if (slide.to === "closed" !== collapsed) {
      setSlide(null);
      return;
    }
    if (!slide.px) {
      if (paneA && extent(paneA)) {
        setSlide({
          ...slide,
          px: extent(paneA)
        });
      } else {
        setSlide(null);
      }
      return;
    }
    let f = requestAnimationFrame(() => {
      f = requestAnimationFrame(() => setSlide({
        ...slide,
        run: true
      }));
    });
    return () => cancelAnimationFrame(f);
  });
  React.useEffect(() => {
    if (!slide || !slide.run || !paneB) {
      return;
    }
    const t_0 = window.setTimeout(() => setSlide(null), Math.max(...getComputedStyle(paneB).transitionDuration.split(",").map(_temp3)) + 100);
    return () => window.clearTimeout(t_0);
  }, [slide, paneB]);
  const sliding = slide && slide.px ? slide : null;
  let t9;
  if ($[3] !== direction) {
    t9 = (v_0) => direction === "horizontal" ? v_0 + "px 0" : "0 " + v_0 + "px";
    $[3] = direction;
    $[4] = t9;
  } else {
    t9 = $[4];
  }
  const along = t9;
  const back_0 = sliding ? sliding.back : 1;
  let t10;
  if ($[5] !== back_0 || $[6] !== direction) {
    t10 = (x) => direction === "vertical" ? "inset(0 0 " + x + " 0)" : back_0 < 0 ? "inset(0 0 0 " + x + ")" : "inset(0 " + x + " 0 0)";
    $[5] = back_0;
    $[6] = direction;
    $[7] = t10;
  } else {
    t10 = $[7];
  }
  const clip = t10;
  const left = sliding ? Math.max(0, Math.min(2 * sliding.px, sliding.to === "open" ? sliding.px - sliding.at : sliding.px + sliding.at)) : 0;
  const slideStyle = sliding ? {
    "--srp-splitter-from": along((sliding.to === "open" ? -left : left) * back_0),
    "--srp-splitter-px": sliding.px + "px",
    "--srp-splitter-shut": clip("100%"),
    "--srp-splitter-clip-from": clip(Math.max(0, sliding.to === "open" ? left : sliding.px - left) + "px")
  } : null;
  const mergedRef = useMergedRef(ref, (n_2) => {
    root.current = n_2;
    styled(n_2);
  });
  const t11 = slideStyle ? {
    ...rest.style,
    ...slideStyle
  } : rest.style;
  const t12 = cn("srp-splitter", "srp-splitter--" + direction, className);
  const t13 = placing || void 0;
  const t14 = sliding ? sliding.run ? "run" : "start" : void 0;
  const t15 = sliding ? sliding.to : void 0;
  const t16 = scrollsA ? 0 : void 0;
  const t17 = size + "%";
  let t18;
  if ($[8] !== t17) {
    t18 = {
      flexBasis: t17
    };
    $[8] = t17;
    $[9] = t18;
  } else {
    t18 = $[9];
  }
  const t19 = collapsed && !(sliding && sliding.to === "closed") || void 0;
  const t20 = collapsed && !!sliding || void 0;
  let t21;
  let t22;
  if ($[10] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t21 = () => {
      focusedIn.current = true;
    };
    t22 = (e_7) => {
      const p = e_7.currentTarget;
      if (!p.contains(e_7.relatedTarget) && (e_7.relatedTarget || !(p.hidden || p.inert))) {
        focusedIn.current = false;
      }
    };
    $[10] = t21;
    $[11] = t22;
  } else {
    t21 = $[10];
    t22 = $[11];
  }
  let t23;
  if ($[12] !== first || $[13] !== panes[0] || $[14] !== setPaneA || $[15] !== t16 || $[16] !== t18 || $[17] !== t19 || $[18] !== t20) {
    t23 = /* @__PURE__ */ React.createElement("div", { ref: setPaneA, id: first, tabIndex: t16, className: "srp-splitter__pane srp-splitter__pane--first", style: t18, hidden: t19, inert: t20, onFocus: t21, onBlur: t22 }, panes[0]);
    $[12] = first;
    $[13] = panes[0];
    $[14] = setPaneA;
    $[15] = t16;
    $[16] = t18;
    $[17] = t19;
    $[18] = t20;
    $[19] = t23;
  } else {
    t23 = $[19];
  }
  const t24 = direction === "horizontal" ? "vertical" : "horizontal";
  let t25;
  if ($[20] !== size) {
    t25 = Math.round(size);
    $[20] = size;
    $[21] = t25;
  } else {
    t25 = $[21];
  }
  let t26;
  if ($[22] !== collapsible || $[23] !== min) {
    t26 = collapsible ? 0 : Math.round(min);
    $[22] = collapsible;
    $[23] = min;
    $[24] = t26;
  } else {
    t26 = $[24];
  }
  let t27;
  if ($[25] !== max) {
    t27 = Math.round(max);
    $[25] = max;
    $[26] = t27;
  } else {
    t27 = $[26];
  }
  const t28 = separatorLabel || sds.labels.resizePanes;
  const t29 = collapsed ? "collapsed" : void 0;
  let t30;
  if ($[27] !== setPlacing) {
    t30 = () => setPlacing(false);
    $[27] = setPlacing;
    $[28] = t30;
  } else {
    t30 = $[28];
  }
  let t31;
  if ($[29] !== first || $[30] !== handle || $[31] !== onKeyDown || $[32] !== onPointerDown || $[33] !== onPointerMove || $[34] !== onPointerUp || $[35] !== t24 || $[36] !== t25 || $[37] !== t26 || $[38] !== t27 || $[39] !== t28 || $[40] !== t29 || $[41] !== t30 || $[42] !== toggle) {
    t31 = /* @__PURE__ */ React.createElement("div", { ref: handle, role: "separator", tabIndex: 0, className: "srp-splitter__handle", "aria-orientation": t24, "aria-valuenow": t25, "aria-valuemin": t26, "aria-valuemax": t27, "aria-controls": first, "aria-label": t28, "data-state": t29, onKeyDown, onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onDoubleClick: toggle, onBlur: t30 });
    $[29] = first;
    $[30] = handle;
    $[31] = onKeyDown;
    $[32] = onPointerDown;
    $[33] = onPointerMove;
    $[34] = onPointerUp;
    $[35] = t24;
    $[36] = t25;
    $[37] = t26;
    $[38] = t27;
    $[39] = t28;
    $[40] = t29;
    $[41] = t30;
    $[42] = toggle;
    $[43] = t31;
  } else {
    t31 = $[43];
  }
  const t32 = scrollsB ? 0 : void 0;
  let t33;
  if ($[44] !== setSlide || $[45] !== slide) {
    t33 = (e_8) => {
      if (e_8.target === e_8.currentTarget && e_8.propertyName === "translate" && slide && slide.run) {
        setSlide(null);
      }
    };
    $[44] = setSlide;
    $[45] = slide;
    $[46] = t33;
  } else {
    t33 = $[46];
  }
  let t34;
  if ($[47] !== panes[1] || $[48] !== setPaneB || $[49] !== t32 || $[50] !== t33) {
    t34 = /* @__PURE__ */ React.createElement("div", { ref: setPaneB, tabIndex: t32, className: "srp-splitter__pane srp-splitter__pane--second", onTransitionEnd: t33 }, panes[1]);
    $[47] = panes[1];
    $[48] = setPaneB;
    $[49] = t32;
    $[50] = t33;
    $[51] = t34;
  } else {
    t34 = $[51];
  }
  let t35;
  if ($[52] !== direction || $[53] !== mergedRef || $[54] !== onPlace || $[55] !== rest || $[56] !== t11 || $[57] !== t12 || $[58] !== t13 || $[59] !== t14 || $[60] !== t15 || $[61] !== t23 || $[62] !== t31 || $[63] !== t34) {
    t35 = /* @__PURE__ */ React.createElement("div", { ...rest, style: t11, ref: mergedRef, className: t12, "data-component": "splitter", "data-direction": direction, "data-placing": t13, "data-slide": t14, "data-slide-to": t15, onPointerDownCapture: onPlace }, t23, t31, t34);
    $[52] = direction;
    $[53] = mergedRef;
    $[54] = onPlace;
    $[55] = rest;
    $[56] = t11;
    $[57] = t12;
    $[58] = t13;
    $[59] = t14;
    $[60] = t15;
    $[61] = t23;
    $[62] = t31;
    $[63] = t34;
    $[64] = t35;
  } else {
    t35 = $[64];
  }
  return t35;
}
function _temp3(d_1) {
  return parseFloat(d_1) * (d_1.trim().endsWith("ms") ? 1 : 1e3);
}
function _temp2(c) {
  c.preventDefault();
  c.stopPropagation();
}
function _temp(e) {
  return isRtl(e);
}
var Splitter = /* @__PURE__ */ named("Splitter", SplitterRender);
export {
  Splitter
};
//# sourceMappingURL=Splitter.js.map
