"use client";

// src/components/CommandPalette/CommandPalette.tsx
import { c as _c } from "../../internal/memoCache.js";
import { numberFormat } from "../../internal/intl.js";
import { ariaName } from "../../internal/ariaOn.js";
import * as React from "react";
import { useControllable } from "../../internal/controllable.js";
import { cn, domId, omit, useLatest } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { announce } from "../../internal/announce.js";
import { isComposing } from "../../internal/ime.js";
import { fold } from "../../internal/fold.js";
import { announcePause } from "../../internal/timing.js";
import { LoaderRing } from "../../internal/loaderRing.js";
import { asIcon } from "../Icon/asIcon.js";
import { Dialog } from "../Dialog/Dialog.js";
import { Highlight } from "../Highlight/Highlight.js";
import { Kbd } from "../Kbd/Kbd.js";
import { useShortcut } from "../../internal/shortcuts.js";
import { en as own } from "./labels.js";
import { en as searchWords } from "../SearchInput/labels.js";
import { IconButton } from "../IconButton/IconButton.js";
import * as icons from "../../material/builtin.js";
import { warnOnce } from "../../internal/warn.js";
import { leave } from "../../internal/leave.js";
function go(href) {
  if (!leave(href) && process.env.NODE_ENV !== "production") warnOnce("command-palette-href", "CommandPalette: a command's href " + JSON.stringify(href) + " isn't a web page, mailto: or tel: link, so choosing it does nothing. Use onSelect to run code.");
}
var words = /* @__PURE__ */ Object.assign({}, own, searchWords);
function score(c, q) {
  if (!q) return 1;
  const label = fold(c.label);
  if (label === q) return 5;
  if (label.startsWith(q)) return 4;
  let at = label.indexOf(q);
  const inside = at > 0;
  for (; at > 0; at = label.indexOf(q, at + 1)) if (/[\s\-_/.:]/.test(label.charAt(at - 1))) return 3;
  if (inside) return 2;
  return (c.keywords || []).concat(c.description || []).some((k) => fold(k).includes(q)) ? 1 : 0;
}
function CommandPaletteRender(t0) {
  const $ = _c(129);
  const {
    ref,
    onOpenChange,
    commands,
    limit,
    ...props
  } = t0;
  const sds = useSettings(words);
  const labels = sds.labels;
  const locale = useLocale();
  const rest = omit(props, {
    commands: 1,
    onSelect: 1,
    hotkey: 1,
    placeholder: 1,
    emptyText: 1,
    limit: 1,
    query: 1,
    onQueryChange: 1,
    filter: 1,
    loading: 1,
    loadingText: 1,
    open: 1,
    defaultOpen: 1,
    onOpenChange: 1,
    className: 1,
    closeOnBackdrop: 1,
    finalFocus: 1
  });
  const [openIn, setOwn, controlled] = useControllable(props.open == null ? void 0 : props.open, !!props.defaultOpen, "CommandPalette", "open");
  const open = !!openIn;
  let t1;
  if ($[0] !== controlled || $[1] !== onOpenChange || $[2] !== setOwn) {
    t1 = (next, details) => {
      if (!controlled) {
        setOwn(next);
      }
      if (onOpenChange) {
        onOpenChange(next, details);
      }
    };
    $[0] = controlled;
    $[1] = onOpenChange;
    $[2] = setOwn;
    $[3] = t1;
  } else {
    t1 = $[3];
  }
  const change = t1;
  const keys = props.hotkey === false ? null : props.hotkey && props.hotkey.length ? props.hotkey : ["mod", "K"];
  let t2;
  if ($[4] !== change) {
    t2 = () => change(true, {
      reason: "trigger"
    });
    $[4] = change;
    $[5] = t2;
  } else {
    t2 = $[5];
  }
  const t3 = !!keys && !open;
  let t4;
  if ($[6] !== labels.commandPalette || $[7] !== t3) {
    t4 = {
      description: labels.commandPalette,
      enabled: t3
    };
    $[6] = labels.commandPalette;
    $[7] = t3;
    $[8] = t4;
  } else {
    t4 = $[8];
  }
  useShortcut(keys || [], t2, t4);
  const [query, setOwnQuery, queryControlled] = useControllable(props.query ?? void 0, "", "CommandPalette", "query");
  const [active, setActive] = React.useState(0);
  const [was, setWas] = React.useState(open);
  const [drawn, setDrawn] = React.useState(open);
  if (was !== open) {
    setWas(open);
    if (open) {
      setDrawn(true);
      if (!queryControlled) {
        setOwnQuery("");
      }
      setActive(0);
    }
  }
  const [seenQuery, setSeenQuery] = React.useState(query);
  if (seenQuery !== query) {
    setSeenQuery(query);
    setActive(0);
  }
  const told = React.useRef(query);
  const onQuery = useLatest(props.onQueryChange);
  let t5;
  let t6;
  if ($[9] !== onQuery || $[10] !== query || $[11] !== queryControlled) {
    t5 = () => {
      if (told.current === query) {
        return;
      }
      told.current = query;
      if (!queryControlled && onQuery.current) {
        onQuery.current(query);
      }
    };
    t6 = [query, queryControlled, onQuery];
    $[9] = onQuery;
    $[10] = query;
    $[11] = queryControlled;
    $[12] = t5;
    $[13] = t6;
  } else {
    t5 = $[12];
    t6 = $[13];
  }
  React.useEffect(t5, t6);
  let t7;
  if ($[14] !== onQuery || $[15] !== queryControlled || $[16] !== setOwnQuery) {
    t7 = (v) => {
      if (!queryControlled) {
        setOwnQuery(v);
        return;
      }
      told.current = v;
      if (onQuery.current) {
        onQuery.current(v);
      }
    };
    $[14] = onQuery;
    $[15] = queryControlled;
    $[16] = setOwnQuery;
    $[17] = t7;
  } else {
    t7 = $[17];
  }
  const setQuery = t7;
  let t8;
  if ($[18] !== query) {
    t8 = fold(query.trim());
    $[18] = query;
    $[19] = t8;
  } else {
    t8 = $[19];
  }
  const q = t8;
  const own2 = props.filter !== false;
  const loading = !!props.loading;
  let t9;
  if ($[20] !== commands || $[21] !== limit || $[22] !== own2 || $[23] !== q) {
    bb0: {
      if (!own2) {
        let t103;
        if ($[25] !== commands) {
          t103 = commands.map(_temp);
          $[25] = commands;
          $[26] = t103;
        } else {
          t103 = $[26];
        }
        t9 = t103;
        break bb0;
      }
      let t102;
      if ($[27] !== q) {
        t102 = (c_0, i_0) => ({
          c: c_0,
          i: i_0,
          s: score(c_0, q)
        });
        $[27] = q;
        $[28] = t102;
      } else {
        t102 = $[28];
      }
      const all = commands.map(t102).filter(_temp2);
      if (!q) {
        t9 = all;
        break bb0;
      }
      const near = _temp3;
      let t112;
      if ($[29] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
        t112 = (a, b) => b.s - a.s || near(a) - near(b) || a.i - b.i;
        $[29] = t112;
      } else {
        t112 = $[29];
      }
      t9 = all.sort(t112).slice(0, limit && limit > 0 ? limit : 50);
    }
    $[20] = commands;
    $[21] = limit;
    $[22] = own2;
    $[23] = q;
    $[24] = t9;
  } else {
    t9 = $[24];
  }
  const rows = t9;
  let m;
  if ($[30] !== labels.otherCommands || $[31] !== rows) {
    m = /* @__PURE__ */ new Map();
    for (const r_1 of rows) {
      const g = r_1.c.group || labels.otherCommands;
      const list = m.get(g);
      if (list) {
        list.push(r_1);
      } else {
        m.set(g, [r_1]);
      }
    }
    $[30] = labels.otherCommands;
    $[31] = rows;
    $[32] = m;
  } else {
    m = $[32];
  }
  let t10;
  if ($[33] !== m) {
    t10 = [...m];
    $[33] = m;
    $[34] = t10;
  } else {
    t10 = $[34];
  }
  const groups = t10;
  const usable = groups.flatMap(_temp4).filter(_temp5);
  const current = usable[Math.min(active, usable.length - 1)] ?? null;
  const base = domId("srp-cmdk", React.useId());
  let t11;
  if ($[35] !== base) {
    t11 = (r_3) => base + "-opt-" + r_3.i;
    $[35] = base;
    $[36] = t11;
  } else {
    t11 = $[36];
  }
  const optId = t11;
  const list_0 = React.useRef(null);
  const field = React.useRef(null);
  const currentId = drawn && current ? optId(current) : null;
  let t12;
  let t13;
  if ($[37] !== currentId || $[38] !== open) {
    t12 = () => {
      if (!open || !currentId || !list_0.current) {
        return;
      }
      const el = list_0.current.querySelector("#" + currentId);
      if (el && typeof el.scrollIntoView === "function") {
        el.scrollIntoView({
          block: "nearest"
        });
      }
    };
    t13 = [open, currentId];
    $[37] = currentId;
    $[38] = open;
    $[39] = t12;
    $[40] = t13;
  } else {
    t12 = $[39];
    t13 = $[40];
  }
  React.useEffect(t12, t13);
  const empty = typeof props.emptyText === "string" ? props.emptyText : labels.noCommands;
  let t14;
  if ($[41] !== labels || $[42] !== locale) {
    t14 = (n) => labels.commandsCount(n, numberFormat(locale).format(n));
    $[41] = labels;
    $[42] = locale;
    $[43] = t14;
  } else {
    t14 = $[43];
  }
  const count = t14;
  const said = !query.trim() || loading ? "" : usable.length ? count(usable.length) : rows.length ? count(0) : empty;
  React.useEffect(() => {
    if (!open || !said) {
      return;
    }
    const t = setTimeout(() => announce(said), announcePause);
    return () => clearTimeout(t);
  }, [open, said, query]);
  const [chosen, setChosen] = React.useState(null);
  const done = useLatest(props.onSelect);
  let t15;
  let t16;
  if ($[44] !== chosen || $[45] !== done) {
    t15 = () => {
      if (!chosen) {
        return;
      }
      setChosen(null);
      const c_1 = chosen.c;
      if (c_1.onSelect) {
        c_1.onSelect();
      } else {
        if (c_1.href && typeof window !== "undefined") {
          go(c_1.href);
        }
      }
      if (done.current) {
        done.current(c_1);
      }
    };
    t16 = [chosen, done];
    $[44] = chosen;
    $[45] = done;
    $[46] = t15;
    $[47] = t16;
  } else {
    t15 = $[46];
    t16 = $[47];
  }
  React.useEffect(t15, t16);
  let t17;
  if ($[48] !== change) {
    t17 = (r_4) => {
      if (!r_4 || r_4.c.disabled) {
        return;
      }
      change(false, {
        reason: "select"
      });
      setChosen({
        c: r_4.c
      });
    };
    $[48] = change;
    $[49] = t17;
  } else {
    t17 = $[49];
  }
  const choose = t17;
  let t18;
  if ($[50] !== setActive || $[51] !== usable.length) {
    t18 = (to) => {
      if (usable.length) {
        setActive((to + usable.length) % usable.length);
      }
    };
    $[50] = setActive;
    $[51] = usable.length;
    $[52] = t18;
  } else {
    t18 = $[52];
  }
  const move = t18;
  let t19;
  if ($[53] !== current || $[54] !== setActive || $[55] !== usable) {
    t19 = (r_5) => {
      if (!r_5.c.disabled && current !== r_5) {
        setActive(usable.indexOf(r_5));
      }
    };
    $[53] = current;
    $[54] = setActive;
    $[55] = usable;
    $[56] = t19;
  } else {
    t19 = $[56];
  }
  let t20;
  if ($[57] !== choose || $[58] !== t19) {
    t20 = {
      choose,
      hover: t19
    };
    $[57] = choose;
    $[58] = t19;
    $[59] = t20;
  } else {
    t20 = $[59];
  }
  const handlers = t20;
  const live = useLatest(handlers);
  let t21;
  if ($[60] !== live) {
    t21 = {
      choose: (r_6) => live.current.choose(r_6),
      hover: (r_7) => live.current.hover(r_7)
    };
    $[60] = live;
    $[61] = t21;
  } else {
    t21 = $[61];
  }
  const act = t21;
  const at = current ? usable.indexOf(current) : 0;
  const selectAll = _temp6;
  let t22;
  if ($[62] !== setActive || $[63] !== setQuery) {
    t22 = () => {
      setQuery("");
      setActive(0);
      if (field.current) {
        field.current.focus();
      }
    };
    $[62] = setActive;
    $[63] = setQuery;
    $[64] = t22;
  } else {
    t22 = $[64];
  }
  const clear = t22;
  let t23;
  if ($[65] !== at || $[66] !== choose || $[67] !== current || $[68] !== move || $[69] !== usable.length) {
    t23 = (e_0) => {
      if (e_0.defaultPrevented || isComposing(e_0) || e_0.altKey || e_0.ctrlKey || e_0.metaKey) {
        return;
      }
      if (e_0.key === "ArrowDown") {
        e_0.preventDefault();
        move(at + 1);
      } else {
        if (e_0.key === "ArrowUp") {
          e_0.preventDefault();
          move(at - 1);
        } else {
          if (e_0.key === "PageDown") {
            e_0.preventDefault();
            move(usable.length - 1);
          } else {
            if (e_0.key === "PageUp") {
              e_0.preventDefault();
              move(0);
            } else {
              if (e_0.key === "Enter") {
                e_0.preventDefault();
                choose(current);
              }
            }
          }
        }
      }
    };
    $[65] = at;
    $[66] = choose;
    $[67] = current;
    $[68] = move;
    $[69] = usable.length;
    $[70] = t23;
  } else {
    t23 = $[70];
  }
  const onKeyDown = t23;
  const T0 = Dialog;
  const t24 = cn("srp-command-palette", props.className);
  const t25 = ariaName(rest["aria-label"]) || (rest["aria-labelledby"] ? void 0 : labels.commandPalette);
  const t26 = base + "-field";
  const t27 = base + "-list";
  const t28 = currentId || void 0;
  const t29 = props.placeholder || labels.searchCommands;
  const t30 = props.placeholder || labels.searchCommands;
  let t31;
  if ($[71] !== setActive || $[72] !== setQuery) {
    t31 = (e_1) => {
      setQuery(e_1.currentTarget.value);
      setActive(0);
    };
    $[71] = setActive;
    $[72] = setQuery;
    $[73] = t31;
  } else {
    t31 = $[73];
  }
  let t32;
  if ($[74] !== onKeyDown || $[75] !== query || $[76] !== selectAll || $[77] !== t26 || $[78] !== t27 || $[79] !== t28 || $[80] !== t29 || $[81] !== t30 || $[82] !== t31) {
    t32 = /* @__PURE__ */ React.createElement("input", { ref: field, id: t26, className: "srp-command-palette__field", type: "text", role: "combobox", "aria-expanded": "true", "aria-controls": t27, "aria-autocomplete": "list", "aria-activedescendant": t28, "aria-label": t29, placeholder: t30, autoComplete: "off", autoCorrect: "off", autoCapitalize: "off", spellCheck: false, value: query, onChange: t31, onKeyDown, onFocus: selectAll });
    $[74] = onKeyDown;
    $[75] = query;
    $[76] = selectAll;
    $[77] = t26;
    $[78] = t27;
    $[79] = t28;
    $[80] = t29;
    $[81] = t30;
    $[82] = t31;
    $[83] = t32;
  } else {
    t32 = $[83];
  }
  let t33;
  if ($[84] !== base || $[85] !== clear || $[86] !== labels.clearSearch || $[87] !== query) {
    t33 = query ? /* @__PURE__ */ React.createElement(IconButton, { className: "srp-command-palette__clear", icon: icons.Close, label: labels.clearSearch, size: "sm", hideTitle: true, "aria-controls": base + "-field", onMouseDown: _temp7, onClick: clear }) : null;
    $[84] = base;
    $[85] = clear;
    $[86] = labels.clearSearch;
    $[87] = query;
    $[88] = t33;
  } else {
    t33 = $[88];
  }
  let t34;
  if ($[89] !== t32 || $[90] !== t33) {
    t34 = /* @__PURE__ */ React.createElement("div", { className: "srp-command-palette__search" }, t32, t33);
    $[89] = t32;
    $[90] = t33;
    $[91] = t34;
  } else {
    t34 = $[91];
  }
  const t35 = base + "-list";
  const t36 = loading || void 0;
  let t37;
  if ($[92] !== act || $[93] !== base || $[94] !== current || $[95] !== drawn || $[96] !== groups || $[97] !== optId || $[98] !== query) {
    t37 = drawn && groups.map((t382, g_0) => {
      const [name, rs_0] = t382;
      return /* @__PURE__ */ React.createElement("div", { key: name, role: "group", "aria-labelledby": base + "-g" + g_0, className: "srp-command-palette__group" }, /* @__PURE__ */ React.createElement("div", { id: base + "-g" + g_0, role: "presentation", className: "srp-command-palette__heading" }, name), rs_0.map((r_8) => /* @__PURE__ */ React.createElement(Option, { key: r_8.c.id, r: r_8, id: optId(r_8), on: current === r_8, query, act })));
    });
    $[92] = act;
    $[93] = base;
    $[94] = current;
    $[95] = drawn;
    $[96] = groups;
    $[97] = optId;
    $[98] = query;
    $[99] = t37;
  } else {
    t37 = $[99];
  }
  let t38;
  if ($[100] !== labels.commandPalette || $[101] !== t35 || $[102] !== t36 || $[103] !== t37) {
    t38 = /* @__PURE__ */ React.createElement("div", { ref: list_0, id: t35, role: "listbox", "aria-label": labels.commandPalette, "aria-busy": t36, className: "srp-command-palette__list" }, t37);
    $[100] = labels.commandPalette;
    $[101] = t35;
    $[102] = t36;
    $[103] = t37;
    $[104] = t38;
  } else {
    t38 = $[104];
  }
  let t39;
  if ($[105] !== labels.loading || $[106] !== loading || $[107] !== props.loadingText) {
    t39 = loading ? /* @__PURE__ */ React.createElement("p", { className: "srp-command-palette__empty srp-command-palette__loading", role: "status" }, /* @__PURE__ */ React.createElement(LoaderRing, { size: "sm" }), props.loadingText || labels.loading) : null;
    $[105] = labels.loading;
    $[106] = loading;
    $[107] = props.loadingText;
    $[108] = t39;
  } else {
    t39 = $[108];
  }
  let t40;
  if ($[109] !== labels.noCommands || $[110] !== loading || $[111] !== props.emptyText || $[112] !== query || $[113] !== rows.length) {
    t40 = !rows.length && query.trim() && !loading ? /* @__PURE__ */ React.createElement("p", { className: "srp-command-palette__empty" }, props.emptyText != null ? props.emptyText : labels.noCommands) : null;
    $[109] = labels.noCommands;
    $[110] = loading;
    $[111] = props.emptyText;
    $[112] = query;
    $[113] = rows.length;
    $[114] = t40;
  } else {
    t40 = $[114];
  }
  let t41;
  if ($[115] !== T0 || $[116] !== change || $[117] !== open || $[118] !== props.closeOnBackdrop || $[119] !== props.finalFocus || $[120] !== ref || $[121] !== rest || $[122] !== t24 || $[123] !== t25 || $[124] !== t34 || $[125] !== t38 || $[126] !== t39 || $[127] !== t40) {
    t41 = /* @__PURE__ */ React.createElement(T0, { ...rest, ref, className: t24, "aria-label": t25, open, onOpenChange: change, closeButton: false, initialFocus: field, closeOnBackdrop: props.closeOnBackdrop, finalFocus: props.finalFocus }, t34, t38, t39, t40);
    $[115] = T0;
    $[116] = change;
    $[117] = open;
    $[118] = props.closeOnBackdrop;
    $[119] = props.finalFocus;
    $[120] = ref;
    $[121] = rest;
    $[122] = t24;
    $[123] = t25;
    $[124] = t34;
    $[125] = t38;
    $[126] = t39;
    $[127] = t40;
    $[128] = t41;
  } else {
    t41 = $[128];
  }
  return t41;
}
function _temp7(e_2) {
  return e_2.preventDefault();
}
function _temp6(e) {
  return e.currentTarget.setSelectionRange(0, e.currentTarget.value.length);
}
function _temp5(r_2) {
  return !r_2.c.disabled;
}
function _temp4(t0) {
  const [, rs] = t0;
  return rs;
}
function _temp3(r_0) {
  return r_0.s > 1 ? r_0.c.label.length : 0;
}
function _temp2(r) {
  return r.s > 0;
}
function _temp(c, i) {
  return {
    c,
    i,
    s: 1
  };
}
var CommandPalette = /* @__PURE__ */ named("CommandPalette", CommandPaletteRender);
var Option = /* @__PURE__ */ React.memo(function Option2(t0) {
  const $ = _c(31);
  const {
    r,
    id,
    on,
    query,
    act
  } = t0;
  const t1 = r.c.disabled || void 0;
  const t2 = r.c.description ? `${id}-d` : void 0;
  const t3 = on && "srp-command-palette__option--active";
  const t4 = r.c.disabled && "srp-command-palette__option--disabled";
  let t5;
  if ($[0] !== t3 || $[1] !== t4) {
    t5 = cn("srp-command-palette__option", t3, t4);
    $[0] = t3;
    $[1] = t4;
    $[2] = t5;
  } else {
    t5 = $[2];
  }
  const t6 = on ? "" : void 0;
  const t7 = r.c.disabled ? "" : void 0;
  let t10;
  let t8;
  let t9;
  if ($[3] !== act || $[4] !== r) {
    t8 = () => act.hover(r);
    t9 = () => act.choose(r);
    t10 = (e_0) => {
      if ((e_0.key === "Enter" || e_0.key === " ") && !e_0.defaultPrevented && !isComposing(e_0) && !e_0.altKey && !e_0.ctrlKey && !e_0.metaKey) {
        e_0.preventDefault();
        act.choose(r);
      }
    };
    $[3] = act;
    $[4] = r;
    $[5] = t10;
    $[6] = t8;
    $[7] = t9;
  } else {
    t10 = $[5];
    t8 = $[6];
    t9 = $[7];
  }
  let t11;
  if ($[8] !== r.c.icon) {
    t11 = r.c.icon != null ? /* @__PURE__ */ React.createElement("span", { className: "srp-command-palette__icon", "aria-hidden": true }, asIcon(r.c.icon)) : null;
    $[8] = r.c.icon;
    $[9] = t11;
  } else {
    t11 = $[9];
  }
  let t12;
  if ($[10] !== id || $[11] !== query || $[12] !== r.c.description || $[13] !== r.c.label) {
    t12 = r.c.description ? /* @__PURE__ */ React.createElement("span", { className: "srp-command-palette__text" }, /* @__PURE__ */ React.createElement(Highlight, { className: "srp-command-palette__label", query }, r.c.label), /* @__PURE__ */ React.createElement("span", { id: `${id}-d`, className: "srp-command-palette__description" }, r.c.description)) : /* @__PURE__ */ React.createElement(Highlight, { className: "srp-command-palette__label", query }, r.c.label);
    $[10] = id;
    $[11] = query;
    $[12] = r.c.description;
    $[13] = r.c.label;
    $[14] = t12;
  } else {
    t12 = $[14];
  }
  let t13;
  if ($[15] !== r.c.shortcut) {
    t13 = r.c.shortcut && r.c.shortcut.length ? /* @__PURE__ */ React.createElement(Kbd, { className: "srp-command-palette__keys", keys: r.c.shortcut }) : null;
    $[15] = r.c.shortcut;
    $[16] = t13;
  } else {
    t13 = $[16];
  }
  let t14;
  if ($[17] !== id || $[18] !== on || $[19] !== t1 || $[20] !== t10 || $[21] !== t11 || $[22] !== t12 || $[23] !== t13 || $[24] !== t2 || $[25] !== t5 || $[26] !== t6 || $[27] !== t7 || $[28] !== t8 || $[29] !== t9) {
    t14 = /* @__PURE__ */ React.createElement("div", { id, role: "option", tabIndex: -1, "aria-selected": on, "aria-disabled": t1, "aria-describedby": t2, className: t5, "data-active": t6, "data-disabled": t7, onMouseDown: _temp8, onMouseMove: t8, onClick: t9, onKeyDown: t10 }, t11, t12, t13);
    $[17] = id;
    $[18] = on;
    $[19] = t1;
    $[20] = t10;
    $[21] = t11;
    $[22] = t12;
    $[23] = t13;
    $[24] = t2;
    $[25] = t5;
    $[26] = t6;
    $[27] = t7;
    $[28] = t8;
    $[29] = t9;
    $[30] = t14;
  } else {
    t14 = $[30];
  }
  return t14;
});
function _temp8(e) {
  return e.preventDefault();
}
export {
  CommandPalette
};
//# sourceMappingURL=CommandPalette.js.map
