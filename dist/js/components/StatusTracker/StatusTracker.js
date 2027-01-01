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
  const $ = _c(21);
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
  const move = (i_0) => {
    const n = Math.min(Math.max(i_0, 0), days.length - 1);
    setAt(n);
    setFocused(n);
    const el = list.current && list.current.children[n];
    if (el instanceof HTMLElement) {
      el.focus();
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
  let t3;
  let t4;
  if ($[5] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t3 = () => setHovered(null);
    t4 = (e_0) => {
      if (!e_0.currentTarget.contains(e_0.relatedTarget)) {
        setFocused(null);
      }
    };
    $[5] = t3;
    $[6] = t4;
  } else {
    t3 = $[5];
    t4 = $[6];
  }
  let t5;
  if ($[7] !== onKeyDown) {
    t5 = {
      onKeyDown,
      onMouseLeave: t3,
      onBlur: t4
    };
    $[7] = onKeyDown;
    $[8] = t5;
  } else {
    t5 = $[8];
  }
  const listEvents = t5;
  let t6;
  if ($[9] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t6 = () => {
      const el_0 = list.current;
      if (el_0 && el_0.scrollWidth - el_0.clientWidth > 1) {
        el_0.scrollLeft = isRtl(el_0) ? -el_0.scrollWidth : el_0.scrollWidth;
      }
    };
    $[9] = t6;
  } else {
    t6 = $[9];
  }
  React.useEffect(t6, [days.length]);
  const live = useLatest(setAt);
  let t7;
  if ($[10] !== live) {
    t7 = (i_1, focus) => {
      if (focus) {
        live.current(i_1);
        setFocused(i_1);
      } else {
        setHovered(i_1);
      }
    };
    $[10] = live;
    $[11] = t7;
  } else {
    t7 = $[11];
  }
  const on_0 = t7;
  const day = shown != null ? days[shown] : void 0;
  let t8;
  if ($[12] !== ref) {
    t8 = (n_0) => setRef(ref, n_0);
    $[12] = ref;
    $[13] = t8;
  } else {
    t8 = $[13];
  }
  const t9 = "srp-status-tracker__caption";
  const t10 = true;
  const t11 = day && say(day) || "\xA0";
  let t12;
  if ($[14] !== t11) {
    t12 = /* @__PURE__ */ React.createElement("div", { className: t9, "aria-hidden": t10 }, t11);
    $[14] = t11;
    $[15] = t12;
  } else {
    t12 = $[15];
  }
  let t13;
  if ($[16] !== summary) {
    t13 = summary != null && summary !== false && summary !== "" ? /* @__PURE__ */ React.createElement("p", { className: "srp-status-tracker__summary" }, summary) : null;
    $[16] = summary;
    $[17] = t13;
  } else {
    t13 = $[17];
  }
  let t14;
  if ($[18] !== L || $[19] !== props.legend) {
    t14 = props.legend !== false ? /* @__PURE__ */ React.createElement("ul", { className: "srp-status-tracker__legend", role: "list" }, STATES.map((s) => /* @__PURE__ */ React.createElement("li", { key: s, className: "srp-status-tracker__key", "data-state": s }, /* @__PURE__ */ React.createElement("span", { className: "srp-status-tracker__swatch", "aria-hidden": true }), wordOf(L, s)))) : null;
    $[18] = L;
    $[19] = props.legend;
    $[20] = t14;
  } else {
    t14 = $[20];
  }
  return /* @__PURE__ */ React.createElement("div", { ...rest, ref: t8, className: cn("srp-status-tracker", props.className), "data-component": "status-tracker" }, /* @__PURE__ */ React.createElement("ol", { className: "srp-status-tracker__days", role: "list", ref: list, "aria-label": props.label, "aria-describedby": props["aria-describedby"], "data-fade": day ? "" : void 0, ...listEvents }, /* @__PURE__ */ React.createElement(Bars, { days, current, shown, say, on: on_0 })), t12, t13, t14);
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
