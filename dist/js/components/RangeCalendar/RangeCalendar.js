"use client";

// src/components/RangeCalendar/RangeCalendar.tsx
import { c as _c } from "../../internal/memoCache.js";
import { dateFormat } from "../../internal/intl.js";
import * as React from "react";
import { RangePickContext } from "./pickContext.js";
import { cn, domId, omit, useMergedRef } from "../../internal/cn.js";
import { useAutoFocus } from "../../internal/focus.js";
import { compare, isoDate, sameDay, toDay } from "../../internal/dates.js";
import { calendarOf } from "../../internal/calendars.js";
import { named } from "../../internal/component.js";
import { FieldContext } from "../../internal/field.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { Calendar } from "../Calendar/Calendar.js";
import { en as rangeWords } from "./labels.js";
import { en as pickerWords } from "../DateRangePicker/labels.js";
import { useControllable } from "../../internal/controllable.js";
import { useBreakpoint } from "../../internal/media.js";
var words = /* @__PURE__ */ Object.assign({}, rangeWords, pickerWords);
var norm = (r) => ({
  start: r ? toDay(r.start, "RangeCalendar") : null,
  end: r ? toDay(r.end, "RangeCalendar") : null
});
var between = (d, s, e) => compare(d, s) > 0 && compare(d, e) < 0;
function RangeCalendarRender(t0) {
  const $ = _c(108);
  const {
    ref,
    ...props
  } = t0;
  const L = useSettings(words).labels;
  const rest = omit(props, {
    headingLevel: 1,
    weekNumbers: 1,
    value: 1,
    defaultValue: 1,
    onValueChange: 1,
    months: 1,
    month: 1,
    defaultMonth: 1,
    onMonthChange: 1,
    min: 1,
    max: 1,
    isDateDisabled: 1,
    locale: 1,
    calendar: 1,
    weekStartsOn: 1,
    autoFocus: 1,
    className: 1
  });
  const root = React.useRef(null);
  let t1;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t1 = (n) => {
      root.current = n;
    };
    $[0] = t1;
  } else {
    t1 = $[0];
  }
  const merged = useMergedRef(ref, t1);
  let t2;
  if ($[1] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t2 = () => root.current && root.current.querySelector('.srp-calendar__day[tabindex="0"]');
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  useAutoFocus(props.autoFocus, t2);
  const locale = useLocale(props.locale);
  const system = calendarOf(props.calendar, "RangeCalendar");
  const [held, setOwn, controlled] = useControllable(props.value, norm(props.defaultValue), "RangeCalendar", "value");
  let t3;
  if ($[2] !== controlled || $[3] !== held) {
    t3 = controlled ? norm(held) : held;
    $[2] = controlled;
    $[3] = held;
    $[4] = t3;
  } else {
    t3 = $[4];
  }
  const value = t3;
  const min = toDay(props.min, "RangeCalendar") || void 0;
  const max = toDay(props.max, "RangeCalendar") || void 0;
  const [anchor, setAnchor] = React.useState(null);
  const [hover, setHover] = React.useState(null);
  let t4;
  if ($[5] !== value.start) {
    t4 = value.start ? isoDate(value.start) : "";
    $[5] = value.start;
    $[6] = t4;
  } else {
    t4 = $[6];
  }
  let t5;
  if ($[7] !== value.end) {
    t5 = value.end ? isoDate(value.end) : "";
    $[7] = value.end;
    $[8] = t5;
  } else {
    t5 = $[8];
  }
  const valueKey = t4 + "/" + t5;
  const [seenValue, setSeenValue] = React.useState(valueKey);
  if (seenValue !== valueKey) {
    setSeenValue(valueKey);
    if (anchor) {
      setAnchor(null);
    }
  }
  let t6;
  if ($[9] !== max || $[10] !== min) {
    t6 = () => {
      const t = /* @__PURE__ */ new Date();
      return min && compare(t, min) < 0 ? min : max && compare(t, max) > 0 ? max : t;
    };
    $[9] = max;
    $[10] = min;
    $[11] = t6;
  } else {
    t6 = $[11];
  }
  const home = t6;
  const monthsId = domId("srp-range-calendar", React.useId()) + "-months";
  let t7;
  if ($[12] !== home || $[13] !== monthsId || $[14] !== props.defaultMonth || $[15] !== system || $[16] !== value.start) {
    t7 = () => {
      if (props.defaultMonth || value.start) {
        return {
          month: system.start(props.defaultMonth || value.start),
          fromServer: false
        };
      }
      const shown = typeof document === "undefined" ? null : toDay(document.getElementById(monthsId)?.dataset.month, "RangeCalendar");
      return {
        month: system.start(shown || home()),
        fromServer: !!shown
      };
    };
    $[12] = home;
    $[13] = monthsId;
    $[14] = props.defaultMonth;
    $[15] = system;
    $[16] = value.start;
    $[17] = t7;
  } else {
    t7 = $[17];
  }
  const [first] = React.useState(t7);
  const [ownMonth, setOwnMonth] = React.useState(first.month);
  const movedRef = React.useRef(false);
  const base = props.month ? system.start(props.month) : ownMonth;
  let t8;
  if ($[18] !== props || $[19] !== system) {
    t8 = (m) => {
      const s = system.start(m);
      if (!props.month) {
        setOwnMonth(s);
      }
      if (props.onMonthChange) {
        props.onMonthChange(s);
      }
    };
    $[18] = props;
    $[19] = system;
    $[20] = t8;
  } else {
    t8 = $[20];
  }
  const showMonth = t8;
  let t9;
  if ($[21] !== first.fromServer || $[22] !== home || $[23] !== ownMonth || $[24] !== props.month || $[25] !== showMonth || $[26] !== system) {
    t9 = () => {
      if (!first.fromServer || movedRef.current) {
        return;
      }
      movedRef.current = true;
      const h = home();
      if (!props.month && !system.same(ownMonth, h)) {
        showMonth(h);
      }
    };
    $[21] = first.fromServer;
    $[22] = home;
    $[23] = ownMonth;
    $[24] = props.month;
    $[25] = showMonth;
    $[26] = system;
    $[27] = t9;
  } else {
    t9 = $[27];
  }
  React.useEffect(t9);
  let t10;
  if ($[28] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t10 = {
      serverValue: true
    };
    $[28] = t10;
  } else {
    t10 = $[28];
  }
  const wide = useBreakpoint("sm", t10);
  const two = props.months === 2 && wide;
  const fieldLabel = React.useContext(FieldContext)?.labelId;
  const labelledBy = rest["aria-labelledby"] ?? (rest["aria-label"] ? void 0 : fieldLabel);
  const inPicker = React.useContext(RangePickContext);
  const waiting = anchor || (value.start && !value.end ? value.start : null);
  let t11;
  if ($[29] !== max || $[30] !== min || $[31] !== props || $[32] !== waiting) {
    t11 = waiting && (!min || compare(waiting, min) >= 0) && (!max || compare(waiting, max) <= 0) && !props.isDateDisabled?.(waiting) ? waiting : null;
    $[29] = max;
    $[30] = min;
    $[31] = props;
    $[32] = waiting;
    $[33] = t11;
  } else {
    t11 = $[33];
  }
  const open = t11;
  let t12;
  if ($[34] !== controlled || $[35] !== inPicker || $[36] !== open || $[37] !== props || $[38] !== setOwn) {
    t12 = (d) => {
      if (!open || compare(d, open) < 0) {
        setAnchor(d);
        setHover(null);
        if (inPicker) {
          inPicker.onStart(d);
        }
        return;
      }
      const r = {
        start: open,
        end: d
      };
      setAnchor(null);
      if (!controlled) {
        setOwn(r);
      }
      if (props.onValueChange) {
        props.onValueChange(r, {
          iso: {
            start: isoDate(r.start),
            end: isoDate(r.end)
          }
        });
      }
    };
    $[34] = controlled;
    $[35] = inPicker;
    $[36] = open;
    $[37] = props;
    $[38] = setOwn;
    $[39] = t12;
  } else {
    t12 = $[39];
  }
  const pick = t12;
  let t13;
  if ($[40] !== hover || $[41] !== open || $[42] !== value) {
    t13 = open ? {
      start: open,
      end: hover && compare(hover, open) > 0 ? hover : null
    } : value;
    $[40] = hover;
    $[41] = open;
    $[42] = value;
    $[43] = t13;
  } else {
    t13 = $[43];
  }
  const shown_0 = t13;
  let t14;
  if ($[44] !== shown_0.start) {
    t14 = shown_0.start ? shown_0.start.getTime() : null;
    $[44] = shown_0.start;
    $[45] = t14;
  } else {
    t14 = $[45];
  }
  const from = t14;
  let t15;
  if ($[46] !== shown_0.end) {
    t15 = shown_0.end ? shown_0.end.getTime() : null;
    $[46] = shown_0.end;
    $[47] = t15;
  } else {
    t15 = $[47];
  }
  const to = t15;
  let t16;
  if ($[48] !== from) {
    t16 = from === null ? null : new Date(from);
    $[48] = from;
    $[49] = t16;
  } else {
    t16 = $[49];
  }
  const s_0 = t16;
  let t17;
  if ($[50] !== to) {
    t17 = to === null ? null : new Date(to);
    $[50] = to;
    $[51] = t17;
  } else {
    t17 = $[51];
  }
  const e = t17;
  let t18;
  if ($[52] !== e || $[53] !== s_0) {
    t18 = (d_0) => !!s_0 && !!e && between(d_0, s_0, e);
    $[52] = e;
    $[53] = s_0;
    $[54] = t18;
  } else {
    t18 = $[54];
  }
  const inside = t18;
  let t19;
  if ($[55] !== e || $[56] !== s_0) {
    t19 = (d_1) => sameDay(d_1, s_0) || sameDay(d_1, e);
    $[55] = e;
    $[56] = s_0;
    $[57] = t19;
  } else {
    t19 = $[57];
  }
  let t20;
  if ($[58] !== e || $[59] !== inside || $[60] !== s_0) {
    t20 = (d_2) => inside(d_2) ? "srp-calendar__day--in-range" : s_0 && e && s_0 < e ? sameDay(d_2, s_0) ? "srp-calendar__day--range-start" : sameDay(d_2, e) ? "srp-calendar__day--range-end" : void 0 : void 0;
    $[58] = e;
    $[59] = inside;
    $[60] = s_0;
    $[61] = t20;
  } else {
    t20 = $[61];
  }
  let t21;
  if ($[62] !== L.endDate || $[63] !== L.inRange || $[64] !== L.startDate || $[65] !== e || $[66] !== inside || $[67] !== s_0) {
    t21 = (d_3, name) => {
      if (sameDay(d_3, s_0)) {
        return name + ", " + (sameDay(d_3, e) ? L.startDate + ", " + L.endDate : L.startDate);
      }
      if (sameDay(d_3, e)) {
        return name + ", " + L.endDate;
      }
      return inside(d_3) ? name + ", " + L.inRange : name;
    };
    $[62] = L.endDate;
    $[63] = L.inRange;
    $[64] = L.startDate;
    $[65] = e;
    $[66] = inside;
    $[67] = s_0;
    $[68] = t21;
  } else {
    t21 = $[68];
  }
  let t22;
  if ($[69] !== t19 || $[70] !== t20 || $[71] !== t21) {
    t22 = {
      isEnd: t19,
      dayClass: t20,
      dayLabel: t21
    };
    $[69] = t19;
    $[70] = t20;
    $[71] = t21;
    $[72] = t22;
  } else {
    t22 = $[72];
  }
  const marks = t22;
  let t23;
  if ($[73] !== locale || $[74] !== system.id) {
    t23 = (r_0) => r_0.start && r_0.end ? dateFormat(locale, {
      dateStyle: "medium",
      calendar: system.id,
      numberingSystem: "latn"
    }).formatRange(r_0.start, r_0.end).replace(/[\u2009\u202f]/g, " ") : "";
    $[73] = locale;
    $[74] = system.id;
    $[75] = t23;
  } else {
    t23 = $[75];
  }
  const range = t23;
  let t24;
  if ($[76] !== L || $[77] !== open || $[78] !== range || $[79] !== value) {
    t24 = open ? L.chooseEndDate : value.start && value.end ? L.rangeSelected(range(value)) : L.chooseStartDate;
    $[76] = L;
    $[77] = open;
    $[78] = range;
    $[79] = value;
    $[80] = t24;
  } else {
    t24 = $[80];
  }
  const status = t24;
  const leave = (first_0) => (d_4) => {
    if (!two || !system.same(d_4, first_0 ? system.add(base, 1) : base)) {
      return false;
    }
    const grid = root.current && root.current.querySelectorAll('[role="grid"]')[first_0 ? 1 : 0];
    const b = grid && grid.querySelector(`[data-date="${isoDate(d_4)}"]`);
    if (!b) {
      return false;
    }
    b.focus();
    return b.matches(":focus");
  };
  const cal = (m_0, first_1) => /* @__PURE__ */ React.createElement(Calendar, { month: m_0, onMonthChange: (n_0) => showMonth(first_1 ? n_0 : system.add(n_0, -1)), value: first_1 ? value.start : value.end, min, max, isDateDisabled: props.isDateDisabled, locale, calendar: system.id, weekStartsOn: props.weekStartsOn, weekNumbers: props.weekNumbers, headingLevel: props.headingLevel, hideOutside: two, pairedNav: two ? first_1 ? "next" : "previous" : void 0, isDateSelected: marks.isEnd, dayClassName: marks.dayClass, dayLabel: marks.dayLabel, onDayHover: setHover, onValueChange: pick, onLeaveMonth: leave(first_1) });
  const t25 = "group";
  const t26 = labelledBy ? void 0 : rest["aria-label"] || L.chooseDates;
  const t27 = two && "srp-range-calendar--two";
  let t28;
  if ($[81] !== props.className || $[82] !== t27) {
    t28 = cn("srp-range-calendar", t27, props.className);
    $[81] = props.className;
    $[82] = t27;
    $[83] = t28;
  } else {
    t28 = $[83];
  }
  const t29 = "range-calendar";
  const t30 = "srp-range-calendar__months";
  const t31 = "presentation";
  const t32 = isoDate(base);
  let t33;
  if ($[84] !== anchor || $[85] !== inPicker) {
    t33 = (e_0) => {
      if (e_0.key === "Escape" && anchor && !inPicker) {
        e_0.preventDefault();
        e_0.stopPropagation();
        setAnchor(null);
        setHover(null);
      }
    };
    $[84] = anchor;
    $[85] = inPicker;
    $[86] = t33;
  } else {
    t33 = $[86];
  }
  let t34;
  let t35;
  if ($[87] !== open) {
    t34 = () => {
      if (open) {
        setHover(null);
      }
    };
    t35 = (e_1) => {
      if (open && !e_1.currentTarget.contains(e_1.relatedTarget)) {
        setHover(null);
      }
    };
    $[87] = open;
    $[88] = t34;
    $[89] = t35;
  } else {
    t34 = $[88];
    t35 = $[89];
  }
  const t36 = cal(base, true);
  const t37 = two ? cal(system.add(base, 1), false) : null;
  let t38;
  if ($[90] !== monthsId || $[91] !== t32 || $[92] !== t33 || $[93] !== t34 || $[94] !== t35 || $[95] !== t36 || $[96] !== t37) {
    t38 = /* @__PURE__ */ React.createElement("div", { className: t30, role: t31, id: monthsId, "data-month": t32, onKeyDown: t33, onMouseLeave: t34, onBlur: t35 }, t36, t37);
    $[90] = monthsId;
    $[91] = t32;
    $[92] = t33;
    $[93] = t34;
    $[94] = t35;
    $[95] = t36;
    $[96] = t37;
    $[97] = t38;
  } else {
    t38 = $[97];
  }
  let t39;
  if ($[98] !== status) {
    t39 = /* @__PURE__ */ React.createElement("p", { className: "srp-range-calendar__status", "aria-live": "polite" }, status);
    $[98] = status;
    $[99] = t39;
  } else {
    t39 = $[99];
  }
  let t40;
  if ($[100] !== labelledBy || $[101] !== merged || $[102] !== rest || $[103] !== t26 || $[104] !== t28 || $[105] !== t38 || $[106] !== t39) {
    t40 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: merged, role: t25, "aria-labelledby": labelledBy, "aria-label": t26, className: t28, "data-component": t29 }, t38, t39);
    $[100] = labelledBy;
    $[101] = merged;
    $[102] = rest;
    $[103] = t26;
    $[104] = t28;
    $[105] = t38;
    $[106] = t39;
    $[107] = t40;
  } else {
    t40 = $[107];
  }
  return t40;
}
var RangeCalendar = /* @__PURE__ */ named("RangeCalendar", RangeCalendarRender);
export {
  RangeCalendar
};
//# sourceMappingURL=RangeCalendar.js.map
