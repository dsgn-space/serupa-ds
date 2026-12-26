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
var words = /* @__PURE__ */ Object.assign({}, rangeWords, pickerWords);
var norm = (r) => ({
  start: r ? toDay(r.start, "RangeCalendar") : null,
  end: r ? toDay(r.end, "RangeCalendar") : null
});
var between = (d, s, e) => compare(d, s) > 0 && compare(d, e) < 0;
function RangeCalendarRender(t0) {
  const $ = _c(107);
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
  const two = props.months === 2;
  const fieldLabel = React.useContext(FieldContext)?.labelId;
  const labelledBy = rest["aria-labelledby"] ?? (rest["aria-label"] ? void 0 : fieldLabel);
  const inPicker = React.useContext(RangePickContext);
  const waiting = anchor || (value.start && !value.end ? value.start : null);
  let t10;
  if ($[28] !== max || $[29] !== min || $[30] !== props || $[31] !== waiting) {
    t10 = waiting && (!min || compare(waiting, min) >= 0) && (!max || compare(waiting, max) <= 0) && !props.isDateDisabled?.(waiting) ? waiting : null;
    $[28] = max;
    $[29] = min;
    $[30] = props;
    $[31] = waiting;
    $[32] = t10;
  } else {
    t10 = $[32];
  }
  const open = t10;
  let t11;
  if ($[33] !== controlled || $[34] !== inPicker || $[35] !== open || $[36] !== props || $[37] !== setOwn) {
    t11 = (d) => {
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
    $[33] = controlled;
    $[34] = inPicker;
    $[35] = open;
    $[36] = props;
    $[37] = setOwn;
    $[38] = t11;
  } else {
    t11 = $[38];
  }
  const pick = t11;
  let t12;
  if ($[39] !== hover || $[40] !== open || $[41] !== value) {
    t12 = open ? {
      start: open,
      end: hover && compare(hover, open) > 0 ? hover : null
    } : value;
    $[39] = hover;
    $[40] = open;
    $[41] = value;
    $[42] = t12;
  } else {
    t12 = $[42];
  }
  const shown_0 = t12;
  let t13;
  if ($[43] !== shown_0.start) {
    t13 = shown_0.start ? shown_0.start.getTime() : null;
    $[43] = shown_0.start;
    $[44] = t13;
  } else {
    t13 = $[44];
  }
  const from = t13;
  let t14;
  if ($[45] !== shown_0.end) {
    t14 = shown_0.end ? shown_0.end.getTime() : null;
    $[45] = shown_0.end;
    $[46] = t14;
  } else {
    t14 = $[46];
  }
  const to = t14;
  let t15;
  if ($[47] !== from) {
    t15 = from === null ? null : new Date(from);
    $[47] = from;
    $[48] = t15;
  } else {
    t15 = $[48];
  }
  const s_0 = t15;
  let t16;
  if ($[49] !== to) {
    t16 = to === null ? null : new Date(to);
    $[49] = to;
    $[50] = t16;
  } else {
    t16 = $[50];
  }
  const e = t16;
  let t17;
  if ($[51] !== e || $[52] !== s_0) {
    t17 = (d_0) => !!s_0 && !!e && between(d_0, s_0, e);
    $[51] = e;
    $[52] = s_0;
    $[53] = t17;
  } else {
    t17 = $[53];
  }
  const inside = t17;
  let t18;
  if ($[54] !== e || $[55] !== s_0) {
    t18 = (d_1) => sameDay(d_1, s_0) || sameDay(d_1, e);
    $[54] = e;
    $[55] = s_0;
    $[56] = t18;
  } else {
    t18 = $[56];
  }
  let t19;
  if ($[57] !== e || $[58] !== inside || $[59] !== s_0) {
    t19 = (d_2) => inside(d_2) ? "srp-calendar__day--in-range" : s_0 && e && s_0 < e ? sameDay(d_2, s_0) ? "srp-calendar__day--range-start" : sameDay(d_2, e) ? "srp-calendar__day--range-end" : void 0 : void 0;
    $[57] = e;
    $[58] = inside;
    $[59] = s_0;
    $[60] = t19;
  } else {
    t19 = $[60];
  }
  let t20;
  if ($[61] !== L.endDate || $[62] !== L.inRange || $[63] !== L.startDate || $[64] !== e || $[65] !== inside || $[66] !== s_0) {
    t20 = (d_3, name) => {
      if (sameDay(d_3, s_0)) {
        return name + ", " + (sameDay(d_3, e) ? L.startDate + ", " + L.endDate : L.startDate);
      }
      if (sameDay(d_3, e)) {
        return name + ", " + L.endDate;
      }
      return inside(d_3) ? name + ", " + L.inRange : name;
    };
    $[61] = L.endDate;
    $[62] = L.inRange;
    $[63] = L.startDate;
    $[64] = e;
    $[65] = inside;
    $[66] = s_0;
    $[67] = t20;
  } else {
    t20 = $[67];
  }
  let t21;
  if ($[68] !== t18 || $[69] !== t19 || $[70] !== t20) {
    t21 = {
      isEnd: t18,
      dayClass: t19,
      dayLabel: t20
    };
    $[68] = t18;
    $[69] = t19;
    $[70] = t20;
    $[71] = t21;
  } else {
    t21 = $[71];
  }
  const marks = t21;
  let t22;
  if ($[72] !== locale || $[73] !== system.id) {
    t22 = (r_0) => r_0.start && r_0.end ? dateFormat(locale, {
      dateStyle: "medium",
      calendar: system.id,
      numberingSystem: "latn"
    }).formatRange(r_0.start, r_0.end).replace(/[\u2009\u202f]/g, " ") : "";
    $[72] = locale;
    $[73] = system.id;
    $[74] = t22;
  } else {
    t22 = $[74];
  }
  const range = t22;
  let t23;
  if ($[75] !== L || $[76] !== open || $[77] !== range || $[78] !== value) {
    t23 = open ? L.chooseEndDate : value.start && value.end ? L.rangeSelected(range(value)) : L.chooseStartDate;
    $[75] = L;
    $[76] = open;
    $[77] = range;
    $[78] = value;
    $[79] = t23;
  } else {
    t23 = $[79];
  }
  const status = t23;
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
  const t24 = "group";
  const t25 = labelledBy ? void 0 : rest["aria-label"] || L.chooseDates;
  const t26 = two && "srp-range-calendar--two";
  let t27;
  if ($[80] !== props.className || $[81] !== t26) {
    t27 = cn("srp-range-calendar", t26, props.className);
    $[80] = props.className;
    $[81] = t26;
    $[82] = t27;
  } else {
    t27 = $[82];
  }
  const t28 = "range-calendar";
  const t29 = "srp-range-calendar__months";
  const t30 = "presentation";
  const t31 = isoDate(base);
  let t32;
  if ($[83] !== anchor || $[84] !== inPicker) {
    t32 = (e_0) => {
      if (e_0.key === "Escape" && anchor && !inPicker) {
        e_0.preventDefault();
        e_0.stopPropagation();
        setAnchor(null);
        setHover(null);
      }
    };
    $[83] = anchor;
    $[84] = inPicker;
    $[85] = t32;
  } else {
    t32 = $[85];
  }
  let t33;
  let t34;
  if ($[86] !== open) {
    t33 = () => {
      if (open) {
        setHover(null);
      }
    };
    t34 = (e_1) => {
      if (open && !e_1.currentTarget.contains(e_1.relatedTarget)) {
        setHover(null);
      }
    };
    $[86] = open;
    $[87] = t33;
    $[88] = t34;
  } else {
    t33 = $[87];
    t34 = $[88];
  }
  const t35 = cal(base, true);
  const t36 = two ? cal(system.add(base, 1), false) : null;
  let t37;
  if ($[89] !== monthsId || $[90] !== t31 || $[91] !== t32 || $[92] !== t33 || $[93] !== t34 || $[94] !== t35 || $[95] !== t36) {
    t37 = /* @__PURE__ */ React.createElement("div", { className: t29, role: t30, id: monthsId, "data-month": t31, onKeyDown: t32, onMouseLeave: t33, onBlur: t34 }, t35, t36);
    $[89] = monthsId;
    $[90] = t31;
    $[91] = t32;
    $[92] = t33;
    $[93] = t34;
    $[94] = t35;
    $[95] = t36;
    $[96] = t37;
  } else {
    t37 = $[96];
  }
  let t38;
  if ($[97] !== status) {
    t38 = /* @__PURE__ */ React.createElement("p", { className: "srp-range-calendar__status", "aria-live": "polite" }, status);
    $[97] = status;
    $[98] = t38;
  } else {
    t38 = $[98];
  }
  let t39;
  if ($[99] !== labelledBy || $[100] !== merged || $[101] !== rest || $[102] !== t25 || $[103] !== t27 || $[104] !== t37 || $[105] !== t38) {
    t39 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: merged, role: t24, "aria-labelledby": labelledBy, "aria-label": t25, className: t27, "data-component": t28 }, t37, t38);
    $[99] = labelledBy;
    $[100] = merged;
    $[101] = rest;
    $[102] = t25;
    $[103] = t27;
    $[104] = t37;
    $[105] = t38;
    $[106] = t39;
  } else {
    t39 = $[106];
  }
  return t39;
}
var RangeCalendar = /* @__PURE__ */ named("RangeCalendar", RangeCalendarRender);
export {
  RangeCalendar
};
//# sourceMappingURL=RangeCalendar.js.map
