"use client";

// src/components/RangeCalendar/RangeCalendar.tsx
import { c as _c } from "../../internal/memoCache.js";
import { dateFormat } from "../../internal/intl.js";
import * as React from "react";
import { RangePickContext } from "./pickContext.js";
import { cn, domId, omit, useMergedRef, useIsoLayoutEffect } from "../../internal/cn.js";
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
  const $ = _c(174);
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
  let t8;
  if ($[18] !== ownMonth || $[19] !== props.month || $[20] !== system) {
    t8 = props.month ? system.start(props.month) : ownMonth;
    $[18] = ownMonth;
    $[19] = props.month;
    $[20] = system;
    $[21] = t8;
  } else {
    t8 = $[21];
  }
  const base = t8;
  let t9;
  if ($[22] !== props || $[23] !== system) {
    t9 = (m) => {
      const s = system.start(m);
      if (!props.month) {
        setOwnMonth(s);
      }
      if (props.onMonthChange) {
        props.onMonthChange(s);
      }
    };
    $[22] = props;
    $[23] = system;
    $[24] = t9;
  } else {
    t9 = $[24];
  }
  const showMonth = t9;
  let t10;
  if ($[25] !== first.fromServer || $[26] !== home || $[27] !== ownMonth || $[28] !== props.month || $[29] !== showMonth || $[30] !== system) {
    t10 = () => {
      if (!first.fromServer || movedRef.current) {
        return;
      }
      movedRef.current = true;
      const h = home();
      if (!props.month && !system.same(ownMonth, h)) {
        showMonth(h);
      }
    };
    $[25] = first.fromServer;
    $[26] = home;
    $[27] = ownMonth;
    $[28] = props.month;
    $[29] = showMonth;
    $[30] = system;
    $[31] = t10;
  } else {
    t10 = $[31];
  }
  React.useEffect(t10);
  let t11;
  if ($[32] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t11 = {
      serverValue: true
    };
    $[32] = t11;
  } else {
    t11 = $[32];
  }
  const wide = useBreakpoint("sm", t11);
  const two = props.months === 2 && wide;
  const focused = React.useRef(null);
  const regain = React.useRef(null);
  let t12;
  let t13;
  if ($[33] !== two) {
    t12 = () => {
      const a = document.activeElement;
      if (!two && focused.current && (!a || a === document.body)) {
        regain.current = focused.current;
      }
    };
    t13 = [two];
    $[33] = two;
    $[34] = t12;
    $[35] = t13;
  } else {
    t12 = $[34];
    t13 = $[35];
  }
  useIsoLayoutEffect(t12, t13);
  let t14;
  if ($[36] !== base || $[37] !== showMonth || $[38] !== system) {
    t14 = () => {
      const iso = regain.current;
      const day = iso ? toDay(iso) : null;
      if (!iso || !day || !root.current) {
        return;
      }
      if (!system.same(day, base)) {
        showMonth(day);
        return;
      }
      regain.current = null;
      const b = root.current.querySelector(`[data-date="${iso}"]`);
      if (b) {
        b.focus();
      }
    };
    $[36] = base;
    $[37] = showMonth;
    $[38] = system;
    $[39] = t14;
  } else {
    t14 = $[39];
  }
  let t15;
  if ($[40] !== base || $[41] !== two) {
    t15 = [two, base];
    $[40] = base;
    $[41] = two;
    $[42] = t15;
  } else {
    t15 = $[42];
  }
  useIsoLayoutEffect(t14, t15);
  const fieldLabel = React.useContext(FieldContext)?.labelId;
  const labelledBy = rest["aria-labelledby"] ?? (rest["aria-label"] ? void 0 : fieldLabel);
  const inPicker = React.useContext(RangePickContext);
  const waiting = anchor || (value.start && !value.end ? value.start : null);
  let t16;
  if ($[43] !== max || $[44] !== min || $[45] !== props || $[46] !== waiting) {
    t16 = waiting && (!min || compare(waiting, min) >= 0) && (!max || compare(waiting, max) <= 0) && !props.isDateDisabled?.(waiting) ? waiting : null;
    $[43] = max;
    $[44] = min;
    $[45] = props;
    $[46] = waiting;
    $[47] = t16;
  } else {
    t16 = $[47];
  }
  const open = t16;
  let t17;
  if ($[48] !== controlled || $[49] !== inPicker || $[50] !== open || $[51] !== props || $[52] !== setOwn) {
    t17 = (d) => {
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
    $[48] = controlled;
    $[49] = inPicker;
    $[50] = open;
    $[51] = props;
    $[52] = setOwn;
    $[53] = t17;
  } else {
    t17 = $[53];
  }
  const pick = t17;
  let t18;
  if ($[54] !== hover || $[55] !== open || $[56] !== value) {
    t18 = open ? {
      start: open,
      end: hover && compare(hover, open) > 0 ? hover : null
    } : value;
    $[54] = hover;
    $[55] = open;
    $[56] = value;
    $[57] = t18;
  } else {
    t18 = $[57];
  }
  const shown_0 = t18;
  let t19;
  if ($[58] !== shown_0.start) {
    t19 = shown_0.start ? shown_0.start.getTime() : null;
    $[58] = shown_0.start;
    $[59] = t19;
  } else {
    t19 = $[59];
  }
  const from = t19;
  let t20;
  if ($[60] !== shown_0.end) {
    t20 = shown_0.end ? shown_0.end.getTime() : null;
    $[60] = shown_0.end;
    $[61] = t20;
  } else {
    t20 = $[61];
  }
  const to = t20;
  let t21;
  if ($[62] !== from) {
    t21 = from === null ? null : new Date(from);
    $[62] = from;
    $[63] = t21;
  } else {
    t21 = $[63];
  }
  const s_0 = t21;
  let t22;
  if ($[64] !== to) {
    t22 = to === null ? null : new Date(to);
    $[64] = to;
    $[65] = t22;
  } else {
    t22 = $[65];
  }
  const e = t22;
  let t23;
  if ($[66] !== e || $[67] !== s_0) {
    t23 = (d_0) => !!s_0 && !!e && between(d_0, s_0, e);
    $[66] = e;
    $[67] = s_0;
    $[68] = t23;
  } else {
    t23 = $[68];
  }
  const inside = t23;
  let t24;
  if ($[69] !== e || $[70] !== s_0) {
    t24 = (d_1) => sameDay(d_1, s_0) || sameDay(d_1, e);
    $[69] = e;
    $[70] = s_0;
    $[71] = t24;
  } else {
    t24 = $[71];
  }
  let t25;
  if ($[72] !== e || $[73] !== inside || $[74] !== s_0) {
    t25 = (d_2) => inside(d_2) ? "srp-calendar__day--in-range" : s_0 && e && s_0 < e ? sameDay(d_2, s_0) ? "srp-calendar__day--range-start" : sameDay(d_2, e) ? "srp-calendar__day--range-end" : void 0 : void 0;
    $[72] = e;
    $[73] = inside;
    $[74] = s_0;
    $[75] = t25;
  } else {
    t25 = $[75];
  }
  let t26;
  if ($[76] !== L.endDate || $[77] !== L.inRange || $[78] !== L.startDate || $[79] !== e || $[80] !== inside || $[81] !== s_0) {
    t26 = (d_3, name) => {
      if (sameDay(d_3, s_0)) {
        return name + ", " + (sameDay(d_3, e) ? L.startDate + ", " + L.endDate : L.startDate);
      }
      if (sameDay(d_3, e)) {
        return name + ", " + L.endDate;
      }
      return inside(d_3) ? name + ", " + L.inRange : name;
    };
    $[76] = L.endDate;
    $[77] = L.inRange;
    $[78] = L.startDate;
    $[79] = e;
    $[80] = inside;
    $[81] = s_0;
    $[82] = t26;
  } else {
    t26 = $[82];
  }
  let t27;
  if ($[83] !== t24 || $[84] !== t25 || $[85] !== t26) {
    t27 = {
      isEnd: t24,
      dayClass: t25,
      dayLabel: t26
    };
    $[83] = t24;
    $[84] = t25;
    $[85] = t26;
    $[86] = t27;
  } else {
    t27 = $[86];
  }
  const marks = t27;
  let t28;
  if ($[87] !== locale || $[88] !== system.id) {
    t28 = (r_0) => r_0.start && r_0.end ? dateFormat(locale, {
      dateStyle: "medium",
      calendar: system.id,
      numberingSystem: "latn"
    }).formatRange(r_0.start, r_0.end).replace(/[\u2009\u202f]/g, " ") : "";
    $[87] = locale;
    $[88] = system.id;
    $[89] = t28;
  } else {
    t28 = $[89];
  }
  const range = t28;
  let t29;
  if ($[90] !== L || $[91] !== open || $[92] !== range || $[93] !== value) {
    t29 = open ? L.chooseEndDate : value.start && value.end ? L.rangeSelected(range(value)) : L.chooseStartDate;
    $[90] = L;
    $[91] = open;
    $[92] = range;
    $[93] = value;
    $[94] = t29;
  } else {
    t29 = $[94];
  }
  const status = t29;
  let t30;
  let t31;
  let t32;
  let t33;
  let t34;
  let t35;
  let t36;
  let t37;
  let t38;
  let t39;
  let t40;
  let t41;
  let t42;
  let t43;
  let t44;
  let t45;
  let t46;
  if ($[95] !== L.chooseDates || $[96] !== anchor || $[97] !== base || $[98] !== inPicker || $[99] !== labelledBy || $[100] !== locale || $[101] !== marks.dayClass || $[102] !== marks.dayLabel || $[103] !== marks.isEnd || $[104] !== max || $[105] !== merged || $[106] !== min || $[107] !== monthsId || $[108] !== open || $[109] !== pick || $[110] !== props.className || $[111] !== props.headingLevel || $[112] !== props.isDateDisabled || $[113] !== props.weekNumbers || $[114] !== props.weekStartsOn || $[115] !== rest || $[116] !== showMonth || $[117] !== system || $[118] !== two || $[119] !== value.end || $[120] !== value.start) {
    const leave = (first_0) => (d_4) => {
      if (!two || !system.same(d_4, first_0 ? system.add(base, 1) : base)) {
        return false;
      }
      const grid = root.current && root.current.querySelectorAll('[role="grid"]')[first_0 ? 1 : 0];
      const b_0 = grid && grid.querySelector(`[data-date="${isoDate(d_4)}"]`);
      if (!b_0) {
        return false;
      }
      b_0.focus();
      return b_0.matches(":focus");
    };
    const cal = (m_0, first_1) => /* @__PURE__ */ React.createElement(Calendar, { month: m_0, onMonthChange: (n_0) => showMonth(first_1 ? n_0 : system.add(n_0, -1)), value: first_1 ? value.start : value.end, min, max, isDateDisabled: props.isDateDisabled, locale, calendar: system.id, weekStartsOn: props.weekStartsOn, weekNumbers: props.weekNumbers, headingLevel: props.headingLevel, hideOutside: two, pairedNav: two ? first_1 ? "next" : "previous" : void 0, isDateSelected: marks.isEnd, dayClassName: marks.dayClass, dayLabel: marks.dayLabel, onDayHover: setHover, onValueChange: pick, onLeaveMonth: leave(first_1) });
    t40 = rest;
    t41 = merged;
    t42 = "group";
    t43 = labelledBy;
    t44 = labelledBy ? void 0 : rest["aria-label"] || L.chooseDates;
    const t472 = two && "srp-range-calendar--two";
    if ($[138] !== props.className || $[139] !== t472) {
      t45 = cn("srp-range-calendar", t472, props.className);
      $[138] = props.className;
      $[139] = t472;
      $[140] = t45;
    } else {
      t45 = $[140];
    }
    t46 = "range-calendar";
    t30 = "srp-range-calendar__months";
    t31 = "presentation";
    t32 = monthsId;
    if ($[141] !== base) {
      t33 = isoDate(base);
      $[141] = base;
      $[142] = t33;
    } else {
      t33 = $[142];
    }
    if ($[143] !== anchor || $[144] !== inPicker) {
      t34 = (e_0) => {
        if (e_0.key === "Escape" && anchor && !inPicker) {
          e_0.preventDefault();
          e_0.stopPropagation();
          setAnchor(null);
          setHover(null);
        }
      };
      $[143] = anchor;
      $[144] = inPicker;
      $[145] = t34;
    } else {
      t34 = $[145];
    }
    if ($[146] !== open) {
      t35 = () => {
        if (open) {
          setHover(null);
        }
      };
      $[146] = open;
      $[147] = t35;
    } else {
      t35 = $[147];
    }
    if ($[148] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
      t36 = (e_1) => {
        focused.current = e_1.target.dataset.date || null;
      };
      $[148] = t36;
    } else {
      t36 = $[148];
    }
    if ($[149] !== open) {
      t37 = (e_2) => {
        if (e_2.target.checkVisibility()) {
          focused.current = null;
        }
        if (open && !e_2.currentTarget.contains(e_2.relatedTarget)) {
          setHover(null);
        }
      };
      $[149] = open;
      $[150] = t37;
    } else {
      t37 = $[150];
    }
    t38 = cal(base, true);
    t39 = two ? cal(system.add(base, 1), false) : null;
    $[95] = L.chooseDates;
    $[96] = anchor;
    $[97] = base;
    $[98] = inPicker;
    $[99] = labelledBy;
    $[100] = locale;
    $[101] = marks.dayClass;
    $[102] = marks.dayLabel;
    $[103] = marks.isEnd;
    $[104] = max;
    $[105] = merged;
    $[106] = min;
    $[107] = monthsId;
    $[108] = open;
    $[109] = pick;
    $[110] = props.className;
    $[111] = props.headingLevel;
    $[112] = props.isDateDisabled;
    $[113] = props.weekNumbers;
    $[114] = props.weekStartsOn;
    $[115] = rest;
    $[116] = showMonth;
    $[117] = system;
    $[118] = two;
    $[119] = value.end;
    $[120] = value.start;
    $[121] = t30;
    $[122] = t31;
    $[123] = t32;
    $[124] = t33;
    $[125] = t34;
    $[126] = t35;
    $[127] = t36;
    $[128] = t37;
    $[129] = t38;
    $[130] = t39;
    $[131] = t40;
    $[132] = t41;
    $[133] = t42;
    $[134] = t43;
    $[135] = t44;
    $[136] = t45;
    $[137] = t46;
  } else {
    t30 = $[121];
    t31 = $[122];
    t32 = $[123];
    t33 = $[124];
    t34 = $[125];
    t35 = $[126];
    t36 = $[127];
    t37 = $[128];
    t38 = $[129];
    t39 = $[130];
    t40 = $[131];
    t41 = $[132];
    t42 = $[133];
    t43 = $[134];
    t44 = $[135];
    t45 = $[136];
    t46 = $[137];
  }
  let t47;
  if ($[151] !== t30 || $[152] !== t31 || $[153] !== t32 || $[154] !== t33 || $[155] !== t34 || $[156] !== t35 || $[157] !== t36 || $[158] !== t37 || $[159] !== t38 || $[160] !== t39) {
    t47 = /* @__PURE__ */ React.createElement("div", { className: t30, role: t31, id: t32, "data-month": t33, onKeyDown: t34, onMouseLeave: t35, onFocus: t36, onBlur: t37 }, t38, t39);
    $[151] = t30;
    $[152] = t31;
    $[153] = t32;
    $[154] = t33;
    $[155] = t34;
    $[156] = t35;
    $[157] = t36;
    $[158] = t37;
    $[159] = t38;
    $[160] = t39;
    $[161] = t47;
  } else {
    t47 = $[161];
  }
  let t48;
  if ($[162] !== status) {
    t48 = /* @__PURE__ */ React.createElement("p", { className: "srp-range-calendar__status", "aria-live": "polite" }, status);
    $[162] = status;
    $[163] = t48;
  } else {
    t48 = $[163];
  }
  let t49;
  if ($[164] !== t40 || $[165] !== t41 || $[166] !== t42 || $[167] !== t43 || $[168] !== t44 || $[169] !== t45 || $[170] !== t46 || $[171] !== t47 || $[172] !== t48) {
    t49 = /* @__PURE__ */ React.createElement("div", { ...t40, ref: t41, role: t42, "aria-labelledby": t43, "aria-label": t44, className: t45, "data-component": t46 }, t47, t48);
    $[164] = t40;
    $[165] = t41;
    $[166] = t42;
    $[167] = t43;
    $[168] = t44;
    $[169] = t45;
    $[170] = t46;
    $[171] = t47;
    $[172] = t48;
    $[173] = t49;
  } else {
    t49 = $[173];
  }
  return t49;
}
var RangeCalendar = /* @__PURE__ */ named("RangeCalendar", RangeCalendarRender);
export {
  RangeCalendar
};
//# sourceMappingURL=RangeCalendar.js.map
