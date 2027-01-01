"use client";

// src/components/TreeView/TreeView.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { ariaOn } from "../../internal/ariaOn.js";
import { cn, isInvalid, omit, useMergedRef, useIsoLayoutEffect, useLatest } from "../../internal/cn.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { named } from "../../internal/component.js";
import { isComposing } from "../../internal/ime.js";
import { lastInputKeyboard, listenForInput } from "../../internal/lastInput.js";
import { typeahead, typing } from "../../internal/typeahead.js";
import { Icon } from "../Icon/Icon.js";
import { useServerStyles } from "../../internal/serverStyles.js";
import { asIcon } from "../Icon/asIcon.js";
import * as icons from "../../material/builtin.js";
import { useControllable } from "../../internal/controllable.js";
import { isRtl } from "../../internal/position.js";
function publish(st, next) {
  const before = {
    open: st.open,
    value: st.value,
    mixed: st.mixed,
    tab: st.tab,
    mode: st.mode
  };
  st.open = next.open;
  st.value = next.value;
  st.mixed = next.mixed;
  st.tab = next.tab;
  st.mode = next.mode;
  const tell = (id) => {
    const l = id == null ? void 0 : st.listeners.get(id);
    if (l) l();
  };
  if (before.mode !== next.mode) {
    st.listeners.forEach((l) => l());
    return;
  }
  const diff = (a, b) => {
    if (a !== b) {
      a.forEach((id) => {
        if (!b.has(id)) tell(id);
      });
      b.forEach((id) => {
        if (!a.has(id)) tell(id);
      });
    }
  };
  diff(before.open, next.open);
  diff(before.value, next.value);
  diff(before.mixed, next.mixed);
  if (before.tab !== next.tab) {
    tell(before.tab);
    tell(next.tab);
  }
}
var TreeContext = /* @__PURE__ */ React.createContext(null);
var textOf = (it) => it.textValue ?? (typeof it.label === "string" || typeof it.label === "number" ? String(it.label) : "");
var opens = (it) => it.children !== void 0;
var within = (item, id) => !!item.children && item.children.some((c) => c.id === id || within(c, id));
var NO_MIXED = /* @__PURE__ */ new Set();
function leavesOf(items) {
  const all = /* @__PURE__ */ new Map(), usable = /* @__PURE__ */ new Map(), order = [];
  const walk = (it, off) => {
    order.push(it);
    const dead = off || !!it.disabled;
    let a = [], u = [];
    if (it.children && it.children.length) for (const c of it.children) {
      const [ca, cu] = walk(c, dead);
      a = a.concat(ca);
      u = u.concat(cu);
    }
    else {
      a = [it.id];
      u = dead ? [] : [it.id];
    }
    all.set(it.id, a);
    usable.set(it.id, u);
    return [a, u];
  };
  for (const it of items) walk(it, false);
  return {
    all,
    usable,
    order
  };
}
function TreeViewRender(t0) {
  const $ = _c(149);
  const {
    ref,
    ...props
  } = t0;
  const nameRef = useNameCheck("TreeView", NAME_HOW.label);
  const rest = omit(props, {
    cascade: 1,
    cascadeValue: 1,
    items: 1,
    selectionMode: 1,
    value: 1,
    defaultValue: 1,
    onValueChange: 1,
    expanded: 1,
    defaultExpanded: 1,
    onExpandedChange: 1,
    className: 1,
    onKeyDown: 1,
    invalid: 1
  });
  const invalid = isInvalid(props.invalid, props["aria-invalid"]);
  const mode = props.selectionMode || "single";
  const multi = mode === "multiple";
  const cascade = multi && !!props.cascade;
  let t1;
  if ($[0] !== props.defaultValue) {
    t1 = props.defaultValue || [];
    $[0] = props.defaultValue;
    $[1] = t1;
  } else {
    t1 = $[1];
  }
  const [value, setOwnValue, valueControlled] = useControllable(props.value, t1, "TreeView", "value");
  let t2;
  if ($[2] !== props.defaultExpanded) {
    t2 = props.defaultExpanded || [];
    $[2] = props.defaultExpanded;
    $[3] = t2;
  } else {
    t2 = $[3];
  }
  const [open, setOwnOpen, openControlled] = useControllable(props.expanded, t2, "TreeView", "expanded");
  const valueNow = React.useRef(value);
  const openNow = React.useRef(open);
  let t3;
  if ($[4] !== open || $[5] !== value) {
    t3 = () => {
      valueNow.current = value;
      openNow.current = open;
    };
    $[4] = open;
    $[5] = value;
    $[6] = t3;
  } else {
    t3 = $[6];
  }
  useIsoLayoutEffect(t3);
  const root = React.useRef(null);
  const styled = useServerStyles();
  let t4;
  if ($[7] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t4 = {
      text: "",
      at: 0
    };
    $[7] = t4;
  } else {
    t4 = $[7];
  }
  const typed = React.useRef(t4);
  const anchor = React.useRef(null);
  const [focusId, setFocusId] = React.useState(null);
  const moveFocus = React.useRef(false);
  let out;
  if ($[8] !== open || $[9] !== props.items) {
    out = [];
    let t52;
    if ($[11] !== open) {
      t52 = new Set(open);
      $[11] = open;
      $[12] = t52;
    } else {
      t52 = $[12];
    }
    const isOpen = t52;
    const walk = (list, level, parent) => list.forEach((item) => {
      out.push({
        item,
        level,
        parent
      });
      if (item.children && isOpen.has(item.id)) {
        walk(item.children, level + 1, item.id);
      }
    });
    walk(props.items, 1, null);
    $[8] = open;
    $[9] = props.items;
    $[10] = out;
  } else {
    out = $[10];
  }
  const rows = out;
  let t5;
  if ($[13] !== rows) {
    t5 = new Map(rows.map(_temp));
    $[13] = rows;
    $[14] = t5;
  } else {
    t5 = $[14];
  }
  const at = t5;
  let t6;
  if ($[15] !== at) {
    t6 = (id) => {
      const n_0 = id == null ? void 0 : at.get(id);
      return n_0 === void 0 ? -1 : n_0;
    };
    $[15] = at;
    $[16] = t6;
  } else {
    t6 = $[16];
  }
  const index = t6;
  let t7;
  if ($[17] !== open) {
    t7 = new Set(open);
    $[17] = open;
    $[18] = t7;
  } else {
    t7 = $[18];
  }
  const openSet = t7;
  let t8;
  if ($[19] !== cascade || $[20] !== props.items) {
    t8 = cascade ? leavesOf(props.items) : null;
    $[19] = cascade;
    $[20] = props.items;
    $[21] = t8;
  } else {
    t8 = $[21];
  }
  const leaves = t8;
  let out_0;
  if ($[22] !== leaves || $[23] !== value) {
    out_0 = /* @__PURE__ */ new Set();
    if (leaves) {
      for (const id_0 of value) {
        for (const l of leaves.all.get(id_0) || []) {
          out_0.add(l);
        }
      }
    }
    $[22] = leaves;
    $[23] = value;
    $[24] = out_0;
  } else {
    out_0 = $[24];
  }
  const leafSet = out_0;
  let t9;
  bb0: {
    if (!leaves) {
      let t103;
      if ($[25] !== value) {
        t103 = new Set(value);
        $[25] = value;
        $[26] = t103;
      } else {
        t103 = $[26];
      }
      let t112;
      if ($[27] !== t103) {
        t112 = [t103, NO_MIXED];
        $[27] = t103;
        $[28] = t112;
      } else {
        t112 = $[28];
      }
      t9 = t112;
      break bb0;
    }
    let on;
    let some;
    if ($[29] !== leafSet || $[30] !== leaves.all) {
      on = /* @__PURE__ */ new Set();
      some = /* @__PURE__ */ new Set();
      leaves.all.forEach((ls, id_1) => {
        const n_1 = ls.filter((l_0) => leafSet.has(l_0)).length;
        if (n_1 && n_1 === ls.length) {
          on.add(id_1);
        } else {
          if (n_1) {
            some.add(id_1);
          }
        }
      });
      $[29] = leafSet;
      $[30] = leaves.all;
      $[31] = on;
      $[32] = some;
    } else {
      on = $[31];
      some = $[32];
    }
    let t102;
    if ($[33] !== on || $[34] !== some) {
      t102 = [on, some];
      $[33] = on;
      $[34] = some;
      $[35] = t102;
    } else {
      t102 = $[35];
    }
    t9 = t102;
  }
  const [valueSet, mixedSet] = t9;
  let t10;
  if ($[36] !== leaves || $[37] !== props.cascadeValue) {
    t10 = (set) => {
      if (!leaves) {
        return [];
      }
      const kids = props.cascadeValue === "leaves";
      return leaves.order.filter((it) => {
        const ls_0 = leaves.all.get(it.id) || [];
        return (!kids || ls_0.length === 1 && ls_0[0] === it.id) && ls_0.every((l_1) => set.has(l_1));
      }).map(_temp2);
    };
    $[36] = leaves;
    $[37] = props.cascadeValue;
    $[38] = t10;
  } else {
    t10 = $[38];
  }
  const report = t10;
  const flip = (items, on_0) => {
    if (!leaves) {
      return;
    }
    const use = items.flatMap((it_1) => leaves.usable.get(it_1.id) || []);
    if (!use.length) {
      return;
    }
    const add = on_0 ?? !use.every((l_2) => leafSet.has(l_2));
    const next = new Set(leafSet);
    for (const l_3 of use) {
      if (add) {
        next.add(l_3);
      } else {
        next.delete(l_3);
      }
    }
    pick(report(next));
  };
  let t11;
  if ($[39] !== focusId || $[40] !== index || $[41] !== rows || $[42] !== value || $[43] !== valueSet) {
    t11 = index(focusId) >= 0 ? focusId : (value.length && rows.find((r_0) => valueSet.has(r_0.item.id)) || rows[0])?.item.id ?? null;
    $[39] = focusId;
    $[40] = index;
    $[41] = rows;
    $[42] = value;
    $[43] = valueSet;
    $[44] = t11;
  } else {
    t11 = $[44];
  }
  const tabStop = t11;
  let t12;
  if ($[45] !== focusId) {
    t12 = function() {
      if (!moveFocus.current || !root.current) {
        return;
      }
      moveFocus.current = false;
      const el = focusId == null ? null : root.current.querySelector('[role=treeitem][data-id="' + CSS.escape(focusId) + '"]');
      if (el) {
        el.focus();
      }
    };
    $[45] = focusId;
    $[46] = t12;
  } else {
    t12 = $[46];
  }
  let t13;
  if ($[47] !== focusId || $[48] !== rows) {
    t13 = [focusId, rows];
    $[47] = focusId;
    $[48] = rows;
    $[49] = t13;
  } else {
    t13 = $[49];
  }
  useIsoLayoutEffect(t12, t13);
  let t14;
  if ($[50] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t14 = (id_2) => {
      moveFocus.current = true;
      setFocusId(id_2);
    };
    $[50] = t14;
  } else {
    t14 = $[50];
  }
  const go = t14;
  const focusedIn = React.useRef(false);
  const lastAt = React.useRef(-1);
  let t15;
  if ($[51] !== focusId || $[52] !== go || $[53] !== index || $[54] !== props.items || $[55] !== rows) {
    t15 = function() {
      const at_0 = index(focusId);
      if (at_0 >= 0) {
        lastAt.current = at_0;
        return;
      }
      const active = document.activeElement;
      const r_1 = root.current;
      if (focusId == null || !rows.length || !r_1 || !focusedIn.current || active && active !== document.body && active.isConnected && !r_1.contains(active)) {
        return;
      }
      const up = (list_0) => {
        for (const x of list_0) {
          if (x.id === focusId) {
            return [];
          }
          const p = x.children ? up(x.children) : null;
          if (p) {
            return [x.id].concat(p);
          }
        }
        return null;
      };
      const parents = up(props.items) || [];
      const parent_0 = parents.reverse().find((p_0) => index(p_0) >= 0);
      const near = rows[Math.min(Math.max(lastAt.current, 0), rows.length - 1)];
      if (parent_0 != null) {
        go(parent_0);
      } else {
        if (near) {
          go(near.item.id);
        }
      }
    };
    $[51] = focusId;
    $[52] = go;
    $[53] = index;
    $[54] = props.items;
    $[55] = rows;
    $[56] = t15;
  } else {
    t15 = $[56];
  }
  let t16;
  if ($[57] !== focusId || $[58] !== rows) {
    t16 = [rows, focusId];
    $[57] = focusId;
    $[58] = rows;
    $[59] = t16;
  } else {
    t16 = $[59];
  }
  useIsoLayoutEffect(t15, t16);
  const t17 = props["aria-disabled"];
  let t18;
  if ($[60] !== t17) {
    t18 = ariaOn(t17);
    $[60] = t17;
    $[61] = t18;
  } else {
    t18 = $[61];
  }
  const off = t18;
  const pick = (next_0) => {
    if (off) {
      return;
    }
    const cur = valueNow.current;
    if (next_0.length === cur.length && next_0.every((v, n_2) => cascade ? cur[n_2] === v : cur.includes(v))) {
      return;
    }
    if (!valueControlled) {
      valueNow.current = next_0;
      setOwnValue(next_0);
    }
    if (props.onValueChange) {
      props.onValueChange(next_0);
    }
  };
  const [keyed, setKeyed] = React.useState(false);
  let t19;
  if ($[62] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t19 = [];
    $[62] = t19;
  } else {
    t19 = $[62];
  }
  useIsoLayoutEffect(listenForInput, t19);
  let t20;
  if ($[63] !== openControlled || $[64] !== props || $[65] !== setOwnOpen) {
    t20 = (next_1) => {
      setKeyed(lastInputKeyboard());
      if (!openControlled) {
        openNow.current = next_1;
        setOwnOpen(next_1);
      }
      if (props.onExpandedChange) {
        props.onExpandedChange(next_1);
      }
    };
    $[63] = openControlled;
    $[64] = props;
    $[65] = setOwnOpen;
    $[66] = t20;
  } else {
    t20 = $[66];
  }
  const setOpen = t20;
  let t21;
  if ($[67] !== focusId || $[68] !== go || $[69] !== off || $[70] !== setOpen) {
    t21 = (item_0) => {
      if (item_0.disabled || off || !opens(item_0)) {
        return;
      }
      const now = openNow.current;
      const was = now.includes(item_0.id);
      setOpen(was ? now.filter((x_0) => x_0 !== item_0.id) : now.concat(item_0.id));
      if (was && focusId && within(item_0, focusId)) {
        go(item_0.id);
      }
    };
    $[67] = focusId;
    $[68] = go;
    $[69] = off;
    $[70] = setOpen;
    $[71] = t21;
  } else {
    t21 = $[71];
  }
  const toggleOpen = t21;
  let t22;
  if ($[72] !== cascade || $[73] !== flip || $[74] !== index || $[75] !== mode || $[76] !== multi || $[77] !== pick || $[78] !== rows) {
    t22 = (item_1, t232) => {
      const range = t232 === void 0 ? false : t232;
      if (item_1.disabled || mode === "none") {
        return;
      }
      const id_3 = item_1.id;
      const cur_0 = valueNow.current;
      if (!multi) {
        if (cur_0.length !== 1 || cur_0[0] !== id_3) {
          pick([id_3]);
        }
        anchor.current = id_3;
        return;
      }
      const a = index(anchor.current);
      if (cascade && range && a >= 0) {
        flip(rows.slice(Math.min(a, index(id_3)), Math.max(a, index(id_3)) + 1).map(_temp3), true);
        return;
      }
      if (cascade) {
        flip([item_1]);
        anchor.current = id_3;
        return;
      }
      if (range && a >= 0) {
        const b = index(id_3);
        const span = rows.slice(Math.min(a, b), Math.max(a, b) + 1).filter(_temp4).map(_temp5);
        const inSpan = new Set(span);
        pick(cur_0.filter((v_0) => !inSpan.has(v_0)).concat(span));
        return;
      }
      pick(cur_0.includes(id_3) ? cur_0.filter((v_1) => v_1 !== id_3) : cur_0.concat(id_3));
      anchor.current = id_3;
    };
    $[72] = cascade;
    $[73] = flip;
    $[74] = index;
    $[75] = mode;
    $[76] = multi;
    $[77] = pick;
    $[78] = rows;
    $[79] = t22;
  } else {
    t22 = $[79];
  }
  const choose = t22;
  let t23;
  if ($[80] !== cascade || $[81] !== choose || $[82] !== flip || $[83] !== go || $[84] !== index || $[85] !== mode || $[86] !== multi || $[87] !== open || $[88] !== openSet || $[89] !== pick || $[90] !== props || $[91] !== rows || $[92] !== setOpen || $[93] !== toggleOpen) {
    t23 = function(e) {
      if (props.onKeyDown) {
        props.onKeyDown(e);
      }
      const t = e.target instanceof HTMLElement ? e.target.closest("[role=treeitem]") : null;
      if (e.defaultPrevented || !t || !root.current || e.altKey || isComposing(e)) {
        return;
      }
      const i = index(t.dataset.id || null);
      const r_2 = rows[i];
      if (!r_2) {
        return;
      }
      const item_2 = r_2.item;
      const rtl = (e.key === "ArrowLeft" || e.key === "ArrowRight") && isRtl(root.current);
      const isOpen_0 = openSet.has(item_2.id);
      const ctrlA = (e.ctrlKey || e.metaKey) && (/^[\x20-\x7e]$/.test(e.key) ? e.key.toLowerCase() === "a" : e.code === "KeyA");
      if ((e.ctrlKey || e.metaKey) && !(multi && ctrlA)) {
        return;
      }
      let to = -1;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        to = Math.min(rows.length - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)));
        const row = rows[to];
        if (multi && e.shiftKey && to !== i && row && !row.item.disabled) {
          if (cascade) {
            flip([row.item], true);
          } else {
            if (!valueNow.current.includes(row.item.id)) {
              choose(row.item);
            } else {
              anchor.current = row.item.id;
            }
          }
        }
      } else {
        if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
          if (opens(item_2) && !isOpen_0) {
            toggleOpen(item_2);
          } else {
            if (isOpen_0 && item_2.children && item_2.children.length) {
              to = i + 1;
            }
          }
        } else {
          if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
            if (isOpen_0 && !item_2.disabled) {
              toggleOpen(item_2);
            } else {
              if (r_2.parent != null) {
                to = index(r_2.parent);
              }
            }
          } else {
            if (e.key === "Home") {
              to = 0;
            } else {
              if (e.key === "End") {
                to = rows.length - 1;
              } else {
                if (e.key === "Enter" || e.key === " " && !typing(typed.current)) {
                  if (mode === "none") {
                    toggleOpen(item_2);
                  } else {
                    choose(item_2, multi && e.shiftKey);
                  }
                } else {
                  if (e.key === "*") {
                    const shut = rows.filter((x_4) => x_4.parent === r_2.parent && opens(x_4.item) && !x_4.item.disabled && !openSet.has(x_4.item.id));
                    if (shut.length) {
                      setOpen(open.concat(shut.map(_temp6)));
                    }
                  } else {
                    if (multi && ctrlA) {
                      if (cascade) {
                        flip(props.items, true);
                      } else {
                        pick(rows.filter(_temp7).map(_temp8));
                      }
                    } else {
                      if (e.key.length === 1) {
                        to = typeahead(typed.current, e.key, rows.map(_temp9), i);
                      } else {
                        return;
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      e.preventDefault();
      const dest = rows[to];
      if (dest && to !== i) {
        go(dest.item.id);
      }
    };
    $[80] = cascade;
    $[81] = choose;
    $[82] = flip;
    $[83] = go;
    $[84] = index;
    $[85] = mode;
    $[86] = multi;
    $[87] = open;
    $[88] = openSet;
    $[89] = pick;
    $[90] = props;
    $[91] = rows;
    $[92] = setOpen;
    $[93] = toggleOpen;
    $[94] = t23;
  } else {
    t23 = $[94];
  }
  const onKeyDown = t23;
  const shown = cascade ? "cascade" : mode;
  let t24;
  if ($[95] !== mixedSet || $[96] !== openSet || $[97] !== shown || $[98] !== tabStop || $[99] !== valueSet) {
    t24 = () => ({
      open: openSet,
      value: valueSet,
      mixed: mixedSet,
      tab: tabStop,
      mode: shown,
      listeners: /* @__PURE__ */ new Map()
    });
    $[95] = mixedSet;
    $[96] = openSet;
    $[97] = shown;
    $[98] = tabStop;
    $[99] = valueSet;
    $[100] = t24;
  } else {
    t24 = $[100];
  }
  const [st] = React.useState(t24);
  let t25;
  let t26;
  if ($[101] !== mixedSet || $[102] !== openSet || $[103] !== shown || $[104] !== st || $[105] !== tabStop || $[106] !== valueSet) {
    t25 = function() {
      publish(st, {
        open: openSet,
        value: valueSet,
        mixed: mixedSet,
        tab: tabStop,
        mode: shown
      });
    };
    t26 = [st, openSet, valueSet, mixedSet, tabStop, shown];
    $[101] = mixedSet;
    $[102] = openSet;
    $[103] = shown;
    $[104] = st;
    $[105] = tabStop;
    $[106] = valueSet;
    $[107] = t25;
    $[108] = t26;
  } else {
    t25 = $[107];
    t26 = $[108];
  }
  useIsoLayoutEffect(t25, t26);
  let t27;
  if ($[109] !== focusId) {
    t27 = (id_4) => {
      if (focusId !== id_4) {
        setFocusId(id_4);
      }
    };
    $[109] = focusId;
    $[110] = t27;
  } else {
    t27 = $[110];
  }
  let t28;
  if ($[111] !== choose || $[112] !== mode || $[113] !== multi || $[114] !== toggleOpen) {
    t28 = (item_3, e_0) => {
      setFocusId(item_3.id);
      if (mode === "none") {
        toggleOpen(item_3);
      } else {
        choose(item_3, multi && e_0.shiftKey);
      }
    };
    $[111] = choose;
    $[112] = mode;
    $[113] = multi;
    $[114] = toggleOpen;
    $[115] = t28;
  } else {
    t28 = $[115];
  }
  let t29;
  if ($[116] !== toggleOpen) {
    t29 = (item_4) => {
      setFocusId(item_4.id);
      toggleOpen(item_4);
    };
    $[116] = toggleOpen;
    $[117] = t29;
  } else {
    t29 = $[117];
  }
  let t30;
  if ($[118] !== t27 || $[119] !== t28 || $[120] !== t29) {
    t30 = {
      focus: t27,
      press: t28,
      toggle: t29
    };
    $[118] = t27;
    $[119] = t28;
    $[120] = t29;
    $[121] = t30;
  } else {
    t30 = $[121];
  }
  const api = useLatest(t30);
  let t31;
  if ($[122] !== api || $[123] !== st) {
    t31 = {
      store: st,
      api
    };
    $[122] = api;
    $[123] = st;
    $[124] = t31;
  } else {
    t31 = $[124];
  }
  const ctx = t31;
  let t32;
  if ($[125] !== nameRef || $[126] !== styled) {
    t32 = (n_3) => {
      root.current = n_3;
      nameRef(n_3);
      styled(n_3);
    };
    $[125] = nameRef;
    $[126] = styled;
    $[127] = t32;
  } else {
    t32 = $[127];
  }
  const mergedRef = useMergedRef(ref, t32);
  const t33 = multi && !cascade || void 0;
  const t34 = invalid || void 0;
  let t35;
  if ($[128] !== props.className) {
    t35 = cn("srp-tree-view", props.className);
    $[128] = props.className;
    $[129] = t35;
  } else {
    t35 = $[129];
  }
  const t36 = keyed ? "" : void 0;
  let t37;
  let t38;
  if ($[130] !== rest) {
    t37 = (e_1) => {
      focusedIn.current = true;
      if (rest.onFocus) {
        rest.onFocus(e_1);
      }
    };
    t38 = (e_2) => {
      if (e_2.relatedTarget ? !e_2.currentTarget.contains(e_2.relatedTarget) : e_2.target.isConnected) {
        focusedIn.current = false;
      }
      if (rest.onBlur) {
        rest.onBlur(e_2);
      }
    };
    $[130] = rest;
    $[131] = t37;
    $[132] = t38;
  } else {
    t37 = $[131];
    t38 = $[132];
  }
  let t39;
  if ($[133] !== props.items) {
    t39 = /* @__PURE__ */ React.createElement(Rows, { list: props.items, level: 1 });
    $[133] = props.items;
    $[134] = t39;
  } else {
    t39 = $[134];
  }
  let t40;
  if ($[135] !== ctx || $[136] !== t39) {
    t40 = /* @__PURE__ */ React.createElement(TreeContext.Provider, { value: ctx }, t39);
    $[135] = ctx;
    $[136] = t39;
    $[137] = t40;
  } else {
    t40 = $[137];
  }
  let t41;
  if ($[138] !== mergedRef || $[139] !== onKeyDown || $[140] !== rest || $[141] !== t33 || $[142] !== t34 || $[143] !== t35 || $[144] !== t36 || $[145] !== t37 || $[146] !== t38 || $[147] !== t40) {
    t41 = /* @__PURE__ */ React.createElement("ul", { ...rest, ref: mergedRef, role: "tree", "aria-multiselectable": t33, "aria-invalid": t34, className: t35, "data-component": "tree-view", "data-instant": t36, onKeyDown, onFocus: t37, onBlur: t38 }, t40);
    $[138] = mergedRef;
    $[139] = onKeyDown;
    $[140] = rest;
    $[141] = t33;
    $[142] = t34;
    $[143] = t35;
    $[144] = t36;
    $[145] = t37;
    $[146] = t38;
    $[147] = t40;
    $[148] = t41;
  } else {
    t41 = $[148];
  }
  return t41;
}
function _temp9(x_8) {
  return textOf(x_8.item);
}
function _temp8(x_7) {
  return x_7.item.id;
}
function _temp7(x_6) {
  return !x_6.item.disabled;
}
function _temp6(x_5) {
  return x_5.item.id;
}
function _temp5(x_3) {
  return x_3.item.id;
}
function _temp4(x_2) {
  return !x_2.item.disabled;
}
function _temp3(x_1) {
  return x_1.item;
}
function _temp2(it_0) {
  return it_0.id;
}
function _temp(r, n) {
  return [r.item.id, n];
}
var TreeView = /* @__PURE__ */ named("TreeView", TreeViewRender);
var Rows = /* @__PURE__ */ React.memo(function Rows2(props) {
  const $ = _c(8);
  let t0;
  if ($[0] !== props.level || $[1] !== props.list) {
    let t12;
    if ($[3] !== props.level || $[4] !== props.list.length) {
      t12 = (item, n) => /* @__PURE__ */ React.createElement(TreeRow, { key: item.id, item, level: props.level, pos: n + 1, size: props.list.length });
      $[3] = props.level;
      $[4] = props.list.length;
      $[5] = t12;
    } else {
      t12 = $[5];
    }
    t0 = props.list.map(t12);
    $[0] = props.level;
    $[1] = props.list;
    $[2] = t0;
  } else {
    t0 = $[2];
  }
  let t1;
  if ($[6] !== t0) {
    t1 = /* @__PURE__ */ React.createElement(React.Fragment, null, t0);
    $[6] = t0;
    $[7] = t1;
  } else {
    t1 = $[7];
  }
  return t1;
});
var TreeRow = /* @__PURE__ */ React.memo(function TreeRow2(props) {
  const $ = _c(67);
  const {
    store,
    api
  } = React.useContext(TreeContext);
  const {
    item,
    level
  } = props;
  const id = item.id;
  let t0;
  if ($[0] !== id || $[1] !== store) {
    t0 = (l) => {
      store.listeners.set(id, l);
      return () => {
        if (store.listeners.get(id) === l) {
          store.listeners.delete(id);
        }
      };
    };
    $[0] = id;
    $[1] = store;
    $[2] = t0;
  } else {
    t0 = $[2];
  }
  const subscribe = t0;
  let t1;
  if ($[3] !== id || $[4] !== store) {
    t1 = () => (store.open.has(id) ? "o" : "-") + (store.value.has(id) ? "p" : store.mixed.has(id) ? "m" : "-") + (store.tab === id ? "t" : "-") + store.mode;
    $[3] = id;
    $[4] = store;
    $[5] = t1;
  } else {
    t1 = $[5];
  }
  const snap = t1;
  const key = React.useSyncExternalStore(subscribe, snap, snap);
  let t2;
  if ($[6] !== item) {
    t2 = opens(item);
    $[6] = item;
    $[7] = t2;
  } else {
    t2 = $[7];
  }
  const canOpen = t2;
  const isOpen = canOpen && key[0] === "o";
  const picked = key[1] === "p";
  let t3;
  if ($[8] !== key) {
    t3 = key.slice(3);
    $[8] = key;
    $[9] = t3;
  } else {
    t3 = $[9];
  }
  const mode = t3;
  const checks = mode === "cascade";
  const checked = picked ? true : key[1] === "m" ? "mixed" : false;
  let t4;
  if ($[10] !== item.icon) {
    t4 = item.icon != null ? asIcon(item.icon) : null;
    $[10] = item.icon;
    $[11] = t4;
  } else {
    t4 = $[11];
  }
  const icon = t4;
  const t5 = key[2] === "t" ? 0 : -1;
  const t6 = props.pos;
  const t7 = props.size;
  const t8 = canOpen ? isOpen : void 0;
  const t9 = canOpen ? isOpen ? "open" : "closed" : void 0;
  const t10 = mode === "none" || checks ? void 0 : mode === "multiple" ? picked : picked || void 0;
  const t11 = checks ? checked : void 0;
  const t12 = item.disabled || void 0;
  const t13 = picked && !checks && "srp-tree-view__item--selected";
  const t14 = item.disabled && "srp-tree-view__item--disabled";
  let t15;
  if ($[12] !== t13 || $[13] !== t14) {
    t15 = cn("srp-tree-view__item", t13, t14);
    $[12] = t13;
    $[13] = t14;
    $[14] = t15;
  } else {
    t15 = $[14];
  }
  const t16 = picked && !checks ? "" : void 0;
  const t17 = item.disabled ? "" : void 0;
  let t18;
  if ($[15] !== api.current || $[16] !== id) {
    t18 = (e) => {
      if (e.target === e.currentTarget) {
        api.current.focus(id);
      }
    };
    $[15] = api.current;
    $[16] = id;
    $[17] = t18;
  } else {
    t18 = $[17];
  }
  const t19 = level - 1;
  let t20;
  if ($[18] !== t19) {
    t20 = {
      "--srp-tree-level": t19
    };
    $[18] = t19;
    $[19] = t20;
  } else {
    t20 = $[19];
  }
  const t21 = t20;
  let t22;
  if ($[20] !== api.current || $[21] !== item) {
    t22 = (e_0) => api.current.press(item, e_0);
    $[20] = api.current;
    $[21] = item;
    $[22] = t22;
  } else {
    t22 = $[22];
  }
  let t23;
  if ($[23] !== api.current || $[24] !== canOpen || $[25] !== item) {
    t23 = canOpen ? (e_1) => {
      e_1.stopPropagation();
      api.current.toggle(item);
    } : void 0;
    $[23] = api.current;
    $[24] = canOpen;
    $[25] = item;
    $[26] = t23;
  } else {
    t23 = $[26];
  }
  let t24;
  if ($[27] !== canOpen) {
    t24 = canOpen ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.ChevronRight, mirror: false }) : null;
    $[27] = canOpen;
    $[28] = t24;
  } else {
    t24 = $[28];
  }
  let t25;
  if ($[29] !== t23 || $[30] !== t24) {
    t25 = /* @__PURE__ */ React.createElement("span", { className: "srp-tree-view__toggle", "aria-hidden": "true", onClick: t23 }, t24);
    $[29] = t23;
    $[30] = t24;
    $[31] = t25;
  } else {
    t25 = $[31];
  }
  let t26;
  if ($[32] !== checked || $[33] !== checks) {
    t26 = checks ? /* @__PURE__ */ React.createElement("span", { className: "srp-tree-view__check", "aria-hidden": "true", "data-state": checked === true ? "checked" : checked === "mixed" ? "mixed" : "unchecked" }, checked === true ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.Check }) : checked === "mixed" ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.Remove }) : null) : null;
    $[32] = checked;
    $[33] = checks;
    $[34] = t26;
  } else {
    t26 = $[34];
  }
  let t27;
  if ($[35] !== icon) {
    t27 = icon != null ? /* @__PURE__ */ React.createElement("span", { className: "srp-tree-view__icon", "aria-hidden": "true" }, icon) : null;
    $[35] = icon;
    $[36] = t27;
  } else {
    t27 = $[36];
  }
  let t28;
  if ($[37] !== item.label) {
    t28 = /* @__PURE__ */ React.createElement("span", { className: "srp-tree-view__label" }, item.label);
    $[37] = item.label;
    $[38] = t28;
  } else {
    t28 = $[38];
  }
  let t29;
  if ($[39] !== t21 || $[40] !== t22 || $[41] !== t25 || $[42] !== t26 || $[43] !== t27 || $[44] !== t28) {
    t29 = /* @__PURE__ */ React.createElement("div", { className: "srp-tree-view__row", style: t21, onClick: t22 }, t25, t26, t27, t28);
    $[39] = t21;
    $[40] = t22;
    $[41] = t25;
    $[42] = t26;
    $[43] = t27;
    $[44] = t28;
    $[45] = t29;
  } else {
    t29 = $[45];
  }
  let t30;
  if ($[46] !== isOpen || $[47] !== item.children || $[48] !== level) {
    t30 = isOpen && item.children && item.children.length ? /* @__PURE__ */ React.createElement("ul", { role: "group", className: "srp-tree-view__group" }, /* @__PURE__ */ React.createElement(Rows, { list: item.children, level: level + 1 })) : null;
    $[46] = isOpen;
    $[47] = item.children;
    $[48] = level;
    $[49] = t30;
  } else {
    t30 = $[49];
  }
  let t31;
  if ($[50] !== id || $[51] !== level || $[52] !== props.pos || $[53] !== props.size || $[54] !== t10 || $[55] !== t11 || $[56] !== t12 || $[57] !== t15 || $[58] !== t16 || $[59] !== t17 || $[60] !== t18 || $[61] !== t29 || $[62] !== t30 || $[63] !== t5 || $[64] !== t8 || $[65] !== t9) {
    t31 = /* @__PURE__ */ React.createElement("li", { role: "treeitem", "data-id": id, tabIndex: t5, "aria-level": level, "aria-posinset": t6, "aria-setsize": t7, "aria-expanded": t8, "data-state": t9, "aria-selected": t10, "aria-checked": t11, "aria-disabled": t12, className: t15, "data-selected": t16, "data-disabled": t17, onFocus: t18 }, t29, t30);
    $[50] = id;
    $[51] = level;
    $[52] = props.pos;
    $[53] = props.size;
    $[54] = t10;
    $[55] = t11;
    $[56] = t12;
    $[57] = t15;
    $[58] = t16;
    $[59] = t17;
    $[60] = t18;
    $[61] = t29;
    $[62] = t30;
    $[63] = t5;
    $[64] = t8;
    $[65] = t9;
    $[66] = t31;
  } else {
    t31 = $[66];
  }
  return t31;
});
export {
  TreeView
};
//# sourceMappingURL=TreeView.js.map
