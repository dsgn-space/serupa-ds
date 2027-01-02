"use client";

// src/components/StatusTracker/StatusTracker.tsx
import { c as _c } from "../../internal/memoCache.js";
import { numberFormat, dateFormat } from "../../internal/intl.js";
import * as React from "react";
import { cn, omit, setRef, useLatest } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { en as words } from "./labels.js";
import { isRtl } from "../../internal/position.js";
import { modified } from "../../internal/roving.js";
import { isComposing } from "../../internal/ime.js";
import { useHandleDrag } from "../../internal/handleDrag.js";
var STATES = ["up", "degraded", "down", "none"];
var toDate = (d) => {
  if (d instanceof Date) return d;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(d);
};
var wordOf = (L, s) => s === "up" ? L.statusUp : s === "degraded" ? L.statusDegraded : s === "down" ? L.statusDown : L.statusNone;
var Bar = /* @__PURE__ */ React.memo(function Bar2(p) {
  const $ = _c(15);
  const t0 = p.day.state;
  const t1 = p.shown ? "" : void 0;
  let t2;
  if ($[0] !== p.day || $[1] !== p.say) {
    t2 = p.say(p.day);
    $[0] = p.day;
    $[1] = p.say;
    $[2] = t2;
  } else {
    t2 = $[2];
  }
  let t3;
  if ($[3] !== p.tab) {
    t3 = {
      tabIndex: p.tab
    };
    $[3] = p.tab;
    $[4] = t3;
  } else {
    t3 = $[4];
  }
  let t4;
  let t5;
  if ($[5] !== p) {
    t4 = () => p.on(p.i, true);
    t5 = () => p.on(p.i, false);
    $[5] = p;
    $[6] = t4;
    $[7] = t5;
  } else {
    t4 = $[6];
    t5 = $[7];
  }
  let t6;
  if ($[8] !== p.day.state || $[9] !== t1 || $[10] !== t2 || $[11] !== t3 || $[12] !== t4 || $[13] !== t5) {
    t6 = /* @__PURE__ */ React.createElement("li", { className: "srp-status-tracker__day", "data-state": t0, "data-shown": t1, "aria-label": t2, ...t3, onFocus: t4, onMouseEnter: t5 });
    $[8] = p.day.state;
    $[9] = t1;
    $[10] = t2;
    $[11] = t3;
    $[12] = t4;
    $[13] = t5;
    $[14] = t6;
  } else {
    t6 = $[14];
  }
  return t6;
});
var Bars = /* @__PURE__ */ React.memo(function Bars2(p) {
  return p.days.map((d, i) => /* @__PURE__ */ React.createElement(Bar, { key: i, i, day: d, say: p.say, tab: i === p.current ? 0 : -1, shown: i === p.shown, on: p.on }));
});
function StatusTrackerRender(t0) {
  const $ = _c(23);
  const {
    ref,
    ...props
  } = t0;
  const sds = useSettings(words);
  const L = sds.labels;
  const locale = useLocale();
  const rest = omit(props, {
    days: 1,
    label: 1,
    summary: 1,
    legend: 1,
    className: 1,
    "aria-describedby": 1
  });
  const days = props.days || [];
  const [at, setAtIndex] = React.useState(null);
  const setAt = (i) => setAtIndex(i === days.length - 1 ? null : i);
  const [focused, setFocused] = React.useState(null);
  const [hovered, setHovered] = React.useState(null);
  const shown = hovered ?? focused;
  const list = React.useRef(null);
  let t1;
  if ($[0] !== locale) {
    t1 = dateFormat(locale, {
      dateStyle: "medium"
    });
    $[0] = locale;
    $[1] = t1;
  } else {
    t1 = $[1];
  }
  const dateFmt = t1;
  let t2;
  if ($[2] !== L || $[3] !== dateFmt) {
    t2 = (d) => L.statusDay(((t) => isNaN(t.getTime()) ? "" : dateFmt.format(t))(toDate(d.date)), wordOf(L, d.state)) + (d.note ? ". " + d.note : "");
    $[2] = L;
    $[3] = dateFmt;
    $[4] = t2;
  } else {
    t2 = $[4];
  }
  const say = t2;
  const known = days.filter(_temp);
  const upShare = known.length ? known.filter(_temp2).length / known.length : 1;
  const incidents = known.filter(_temp3).length;
  const percent = numberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1
  }).format(upShare < 1 ? Math.min(upShare, 0.999) : 1);
  const summary = props.summary === void 0 ? days.length ? L.statusSummary(percent, days.length, incidents) : null : props.summary;
  const current = Math.min(Math.max(at ?? days.length - 1, 0), days.length - 1);
  const move = (i_0, t3) => {
    const still = t3 === void 0 ? false : t3;
    const n = Math.min(Math.max(i_0, 0), days.length - 1);
    setAt(n);
    setFocused(n);
    const el = list.current && list.current.children[n];
    if (el instanceof HTMLElement) {
      el.focus({
        preventScroll: still
      });
    }
  };
  const onKeyDown = (e) => {
    if (e.defaultPrevented || isComposing(e) || modified(e)) {
      return;
    }
    const rtl = isRtl(e.currentTarget);
    const k = e.key;
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    const on = list.current ? Array.prototype.indexOf.call(list.current.children, e.target) : -1;
    const from = on >= 0 ? on : current;
    if (k === next) {
      move(from + 1);
    } else {
      if (k === prev) {
        move(from - 1);
      } else {
        if (k === "Home") {
          move(0);
        } else {
          if (k === "End") {
            move(days.length - 1);
          } else {
            if (k === "Escape") {
              if (shown == null) {
                return;
              }
              setHovered(null);
              setFocused(null);
              e.stopPropagation();
            } else {
              return;
            }
          }
        }
      }
    }
    e.preventDefault();
  };
  let t4;
  let t5;
  if ($[5] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t4 = () => setHovered(null);
    t5 = (e_1) => {
      if (!e_1.currentTarget.contains(e_1.relatedTarget)) {
        setFocused(null);
      }
    };
    $[5] = t4;
    $[6] = t5;
  } else {
    t4 = $[5];
    t5 = $[6];
  }
  const listEvents = {
    onKeyDown,
    onPointerDown: (e_0) => slide(e_0),
    onMouseLeave: t4,
    onBlur: t5
  };
  const [scrolls, setScrolls] = React.useState(false);
  let t6;
  if ($[7] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t6 = () => {
      const el_0 = list.current;
      if (!el_0) {
        return;
      }
      const wide = () => el_0.scrollWidth - el_0.clientWidth > 1;
      if (wide()) {
        el_0.scrollLeft = isRtl(el_0) ? -el_0.scrollWidth : el_0.scrollWidth;
      }
      const look = () => setScrolls(wide());
      look();
      const ro = new ResizeObserver(look);
      ro.observe(el_0);
      return () => ro.disconnect();
    };
    $[7] = t6;
  } else {
    t6 = $[7];
  }
  React.useEffect(t6, [days.length]);
  const {
    begin,
    hold,
    keepStill
  } = useHandleDrag();
  let t7;
  if ($[8] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t7 = (p) => {
      const el_1 = list.current;
      const bars = el_1 ? [...el_1.children] : [];
      let near = 0;
      let best = Infinity;
      bars.forEach((bar, i_1) => {
        const b = bar.getBoundingClientRect();
        const d_3 = Math.abs(p.x - (b.left + b.width / 2));
        if (d_3 < best) {
          best = d_3;
          near = i_1;
        }
      });
      return near;
    };
    $[8] = t7;
  } else {
    t7 = $[8];
  }
  const under = t7;
  const slide = (e_2) => {
    const el_2 = list.current;
    if (!el_2 || e_2.pointerType === "mouse" || e_2.button !== 0 || !e_2.isPrimary || !days.length) {
      return;
    }
    const go = (from_0, held) => begin("day", from_0, el_2, {
      axis: "x",
      scroll: _temp4,
      place: (p_0) => setHovered(under(p_0)),
      end: (p_1, cancel) => {
        setHovered(null);
        if (!cancel) {
          move(under(p_1), true);
        }
      }
    }, held);
    if (scrolls) {
      hold(e_2.nativeEvent, (from_1) => go(from_1, true));
    } else {
      go(e_2, false);
    }
  };
  let t8;
  let t9;
  if ($[9] !== keepStill) {
    t8 = () => {
      const el_3 = list.current;
      if (!el_3) {
        return;
      }
      el_3.addEventListener("touchmove", keepStill, {
        passive: false
      });
      return () => el_3.removeEventListener("touchmove", keepStill);
    };
    t9 = [keepStill];
    $[9] = keepStill;
    $[10] = t8;
    $[11] = t9;
  } else {
    t8 = $[10];
    t9 = $[11];
  }
  React.useEffect(t8, t9);
  const live = useLatest(setAt);
  let t10;
  if ($[12] !== live) {
    t10 = (i_2, focus) => {
      if (focus) {
        live.current(i_2);
        setFocused(i_2);
      } else {
        setHovered(i_2);
      }
    };
    $[12] = live;
    $[13] = t10;
  } else {
    t10 = $[13];
  }
  const on_0 = t10;
  const day = shown != null ? days[shown] : void 0;
  let t11;
  if ($[14] !== ref) {
    t11 = (n_0) => setRef(ref, n_0);
    $[14] = ref;
    $[15] = t11;
  } else {
    t11 = $[15];
  }
  const t12 = "srp-status-tracker__caption";
  const t13 = true;
  const t14 = day && say(day) || "\xA0";
  let t15;
  if ($[16] !== t14) {
    t15 = /* @__PURE__ */ React.createElement("div", { className: t12, "aria-hidden": t13 }, t14);
    $[16] = t14;
    $[17] = t15;
  } else {
    t15 = $[17];
  }
  let t16;
  if ($[18] !== summary) {
    t16 = summary != null && summary !== false && summary !== "" ? /* @__PURE__ */ React.createElement("p", { className: "srp-status-tracker__summary" }, summary) : null;
    $[18] = summary;
    $[19] = t16;
  } else {
    t16 = $[19];
  }
  let t17;
  if ($[20] !== L || $[21] !== props.legend) {
    t17 = props.legend !== false ? /* @__PURE__ */ React.createElement("ul", { className: "srp-status-tracker__legend", role: "list" }, STATES.map((s) => /* @__PURE__ */ React.createElement("li", { key: s, className: "srp-status-tracker__key", "data-state": s }, /* @__PURE__ */ React.createElement("span", { className: "srp-status-tracker__swatch", "aria-hidden": true }), wordOf(L, s)))) : null;
    $[20] = L;
    $[21] = props.legend;
    $[22] = t17;
  } else {
    t17 = $[22];
  }
  return /* @__PURE__ */ React.createElement("div", { ...rest, ref: t11, className: cn("srp-status-tracker", props.className), "data-component": "status-tracker" }, /* @__PURE__ */ React.createElement("ol", { className: "srp-status-tracker__days", role: "list", ref: list, "aria-label": props.label, "aria-describedby": props["aria-describedby"], "data-fade": day ? "" : void 0, "data-scrolls": scrolls ? "" : void 0, ...listEvents }, /* @__PURE__ */ React.createElement(Bars, { days, current, shown, say, on: on_0 })), t15, t16, t17);
}
function _temp4() {
  return false;
}
function _temp3(d_2) {
  return d_2.state !== "up";
}
function _temp2(d_1) {
  return d_1.state === "up";
}
function _temp(d_0) {
  return d_0.state !== "none";
}
var StatusTracker = /* @__PURE__ */ named("StatusTracker", StatusTrackerRender);
export {
  StatusTracker
};
//# sourceMappingURL=StatusTracker.js.map
