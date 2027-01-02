"use client";

// src/components/DataGrid/DataGrid.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, domId, oneOf, omit, setRef, useLatest } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { displayNumber } from "../../internal/numbers.js";
import { announce } from "../../internal/announce.js";
import { isComposing } from "../../internal/ime.js";
import { SkeletonArt, useSkeletonShown } from "../../internal/skeletonArt.js";
import { en as words } from "./labels.js";
import { useStickyHead } from "../../internal/stickyHead.js";
import { useClipboardHandOn } from "../../internal/clipboardHandOn.js";
import { isRtl } from "../../internal/position.js";
var OWN = {
  columns: 1,
  rows: 1,
  rowKey: 1,
  onRowsChange: 1,
  size: 1,
  stickyHeader: 1,
  containerProps: 1,
  loading: 1,
  loadingRows: 1,
  loadingLabel: 1,
  message: 1,
  className: 1,
  onKeyDown: 1,
  onCopy: 1,
  onPaste: 1
};
var textOf = (col, row) => col.format ? col.format(row) : row[col.key] == null ? "" : String(row[col.key]);
var parseTsv = (text) => text.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n").map((l) => l.split("	"));
function DataGridRender(t0) {
  const $ = _c(57);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, OWN);
  const L = useSettings(words).labels;
  const locale = useLocale();
  const base = domId("srp-dg", React.useId());
  const {
    columns,
    rows
  } = props;
  const key = props.rowKey || "id";
  const size = oneOf(["sm", "md", "lg"], props.size, "md");
  const canEdit = !!props.onRowsChange;
  const lastRow = rows.length;
  const lastCol = columns.length - 1;
  const t1 = rows.length ? 1 : 0;
  let t2;
  if ($[0] !== t1) {
    t2 = {
      r: t1,
      c: 0
    };
    $[0] = t1;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const [at, setAt] = React.useState(t2);
  const [anchor, setAnchor] = React.useState(null);
  const [edit, setEdit] = React.useState(null);
  const table = React.useRef(null);
  const focusCell = React.useRef(false);
  const [seen, setSeen] = React.useState(rows);
  let here = at;
  let start = anchor;
  if (seen !== rows) {
    const keep = (p) => {
      const was = seen[p.r - 1];
      const i = was ? rows.findIndex((row) => String(row[key]) === String(was[key])) : -1;
      return i < 0 || i + 1 === p.r ? p : {
        r: i + 1,
        c: p.c
      };
    };
    let t34;
    if ($[2] !== at || $[3] !== keep) {
      t34 = keep(at);
      $[2] = at;
      $[3] = keep;
      $[4] = t34;
    } else {
      t34 = $[4];
    }
    here = t34;
    let t4;
    if ($[5] !== anchor || $[6] !== keep) {
      t4 = anchor && keep(anchor);
      $[5] = anchor;
      $[6] = keep;
      $[7] = t4;
    } else {
      t4 = $[7];
    }
    start = t4;
    setSeen(rows);
    if (here !== at) {
      setAt(here);
    }
    if (start !== anchor) {
      setAnchor(start);
    }
  }
  const cur = {
    r: Math.min(here.r, lastRow),
    c: Math.min(here.c, Math.max(lastCol, 0))
  };
  const from = start && {
    r: Math.min(start.r, lastRow),
    c: Math.min(start.c, Math.max(lastCol, 0))
  };
  const range = from ? {
    r1: Math.max(1, Math.min(from.r, cur.r)),
    r2: Math.max(from.r, cur.r),
    c1: Math.min(from.c, cur.c),
    c2: Math.max(from.c, cur.c)
  } : cur.r > 0 ? {
    r1: cur.r,
    r2: cur.r,
    c1: cur.c,
    c2: cur.c
  } : null;
  const cellEl = (p_0) => table.current && table.current.querySelector(`[data-cell="${p_0.r}-${p_0.c}"]`);
  React.useEffect(() => {
    if (!focusCell.current || edit) {
      return;
    }
    focusCell.current = false;
    cellEl(cur)?.focus();
  });
  const move = (p_1, extend) => {
    const next = {
      r: Math.max(0, Math.min(lastRow, p_1.r)),
      c: Math.max(0, Math.min(lastCol, p_1.c))
    };
    setAnchor(extend ? anchor || cur : null);
    setAt(next);
    focusCell.current = true;
  };
  const editable = (p_2) => canEdit && p_2.r > 0 && !!columns[p_2.c]?.editable;
  const cellId = (p_3) => {
    const row_0 = rows[p_3.r - 1];
    const col = columns[p_3.c];
    return row_0 && col ? String(row_0[key]) + "\n" + col.key : "";
  };
  let t3;
  if ($[8] !== cellId || $[9] !== editable) {
    t3 = (p_4, text) => {
      if (editable(p_4)) {
        setEdit({
          text,
          cell: cellId(p_4)
        });
      }
    };
    $[8] = cellId;
    $[9] = editable;
    $[10] = t3;
  } else {
    t3 = $[10];
  }
  const startEdit = t3;
  if (edit && (!editable(cur) || cellId(cur) !== edit.cell)) {
    setEdit(null);
  }
  const cellAt = (r, c) => {
    const row_1 = rows[r - 1];
    const col_0 = columns[c];
    return row_1 && col_0 ? {
      row: row_1,
      col: col_0
    } : null;
  };
  const cellText = (r_0, c_0) => {
    const at_0 = cellAt(r_0, c_0);
    return at_0 ? textOf(at_0.col, at_0.row) : "";
  };
  const change = (changes) => {
    if (!changes.length || !props.onRowsChange) {
      return;
    }
    const byRow = /* @__PURE__ */ new Map();
    for (const x of changes) {
      const list = byRow.get(x.rowId);
      if (list) {
        list.push(x);
      } else {
        byRow.set(x.rowId, [x]);
      }
    }
    const next_0 = rows.map((row_2) => {
      const mine = byRow.get(String(row_2[key]));
      if (!mine) {
        return row_2;
      }
      const copy = {
        ...row_2
      };
      for (const x_0 of mine) {
        copy[x_0.column] = x_0.value;
      }
      return copy;
    });
    props.onRowsChange(next_0, {
      changes
    });
  };
  const save = (text_0, then, t4) => {
    const refocus = t4 === void 0 ? true : t4;
    const row_3 = rows[cur.r - 1];
    const col_1 = columns[cur.c];
    if (row_3 && col_1 && text_0 !== textOf(col_1, row_3)) {
      change([{
        rowId: String(row_3[key]),
        column: col_1.key,
        value: text_0
      }]);
    }
    setEdit(null);
    focusCell.current = refocus;
    if (then) {
      move(then, false);
    }
  };
  const rtl = () => !!table.current && isRtl(table.current);
  const onKeyDown = (e) => {
    props.onKeyDown?.(e);
    if (e.defaultPrevented || edit || isComposing(e)) {
      return;
    }
    if (e.target.closest?.(".srp-data-grid__message")) {
      return;
    }
    const ctrl = e.ctrlKey || e.metaKey;
    const shift = e.shiftKey;
    const back = () => rtl() ? 1 : -1;
    const go = (p_5) => {
      e.preventDefault();
      move(p_5, shift);
    };
    if (e.altKey && !e.getModifierState?.("AltGraph")) {
      return;
    }
    switch (e.key) {
      case "ArrowDown": {
        return go({
          r: cur.r + 1,
          c: cur.c
        });
      }
      case "ArrowUp": {
        return go({
          r: cur.r - 1,
          c: cur.c
        });
      }
      case "ArrowRight": {
        const b_0 = back();
        return go({
          r: cur.r,
          c: ctrl ? b_0 < 0 ? lastCol : 0 : cur.c - b_0
        });
      }
      case "ArrowLeft": {
        const b = back();
        return go({
          r: cur.r,
          c: ctrl ? b < 0 ? 0 : lastCol : cur.c + b
        });
      }
      case "Home": {
        return go(ctrl ? {
          r: 1,
          c: 0
        } : {
          r: cur.r,
          c: 0
        });
      }
      case "End": {
        return go(ctrl ? {
          r: lastRow,
          c: lastCol
        } : {
          r: cur.r,
          c: lastCol
        });
      }
      case "PageDown": {
        if (ctrl) {
          return;
        }
        return go({
          r: cur.r + 10,
          c: cur.c
        });
      }
      case "PageUp": {
        if (ctrl) {
          return;
        }
        return go({
          r: cur.r === 0 ? 0 : Math.max(1, cur.r - 10),
          c: cur.c
        });
      }
    }
    if (ctrl && e.key.toLowerCase() === "a") {
      e.preventDefault();
      setAnchor({
        r: 1,
        c: 0
      });
      setAt({
        r: lastRow,
        c: lastCol
      });
      focusCell.current = true;
      return;
    }
    if ((ctrl || e.altKey) && !e.getModifierState?.("AltGraph")) {
      return;
    }
    if ((e.key === "Enter" || e.key === "F2") && editable(cur)) {
      e.preventDefault();
      startEdit(cur, cellText(cur.r, cur.c));
      return;
    }
    if ((e.key === "Delete" || e.key === "Backspace") && range) {
      e.preventDefault();
      const list_0 = [];
      for (let r_1 = range.r1; r_1 <= range.r2; r_1++) {
        for (let c_1 = range.c1; c_1 <= range.c2; c_1++) {
          const at_1 = cellAt(r_1, c_1);
          if (at_1 && editable({
            r: r_1,
            c: c_1
          }) && textOf(at_1.col, at_1.row)) {
            list_0.push({
              rowId: String(at_1.row[key]),
              column: at_1.col.key,
              value: ""
            });
          }
        }
      }
      change(list_0);
      return;
    }
    if (e.key.length === 1 && e.key !== " " && editable(cur)) {
      e.preventDefault();
      startEdit(cur, e.key);
    }
  };
  const onCopy = (e_0) => {
    props.onCopy?.(e_0);
    if (edit || !range || e_0.defaultPrevented) {
      return;
    }
    const lines = [];
    for (let r_2 = range.r1; r_2 <= range.r2; r_2++) {
      const row_4 = rows[r_2 - 1];
      if (row_4) {
        lines.push(columns.slice(range.c1, range.c2 + 1).map((col_2) => textOf(col_2, row_4)).join("	"));
      }
    }
    e_0.preventDefault();
    e_0.clipboardData.setData("text/plain", lines.join("\n"));
    const cells = (range.r2 - range.r1 + 1) * (range.c2 - range.c1 + 1);
    announce(L.dataGridCopied(cells, displayNumber(cells, locale)));
  };
  const onPaste = (e_1) => {
    props.onPaste?.(e_1);
    const text_1 = e_1.clipboardData.getData("text/plain");
    if (edit || e_1.defaultPrevented || cur.r < 1 || !text_1) {
      return;
    }
    e_1.preventDefault();
    const block = parseTsv(text_1);
    const lone = block.length === 1 && block[0]?.length === 1 ? block[0][0] : void 0;
    const one = lone !== void 0 && range;
    const list_1 = [];
    const put = (r_3, c_2, v) => {
      const at_2 = cellAt(r_3, c_2);
      if (at_2 && editable({
        r: r_3,
        c: c_2
      })) {
        list_1.push({
          rowId: String(at_2.row[key]),
          column: at_2.col.key,
          value: v
        });
      }
    };
    if (one) {
      for (let r_4 = range.r1; r_4 <= range.r2; r_4++) {
        for (let c_3 = range.c1; c_3 <= range.c2; c_3++) {
          put(r_4, c_3, lone);
        }
      }
    } else {
      const r0 = range ? range.r1 : cur.r;
      const c0 = range ? range.c1 : cur.c;
      block.forEach((line, i_0) => line.forEach((v_0, j) => put(r0 + i_0, c0 + j, v_0)));
    }
    change(list_1);
    if (list_1.length) {
      announce(L.dataGridPasted(list_1.length, displayNumber(list_1.length, locale)));
    }
  };
  useClipboardHandOn(table);
  const pick = (p_6, e_2) => {
    if (edit) {
      return;
    }
    move(p_6, e_2.shiftKey && p_6.r > 0);
  };
  const tabStop = (r_5, c_4) => r_5 === cur.r && c_4 === cur.c ? 0 : -1;
  const frame = React.useRef(null);
  useStickyHead(frame, !!props.stickyHeader, "thead", "--srp-data-grid-head");
  const loading = !!props.loading;
  const placeholders = !rows.length && loading ? Math.min(50, Math.max(1, Math.floor(Number(props.loadingRows)) || 3)) : 0;
  const message = !rows.length && !placeholders && props.message != null && props.message !== false ? props.message : null;
  const latest = useLatest({
    pick,
    save,
    startEdit,
    lastRow,
    edit,
    cur,
    end: columns.length - 1
  });
  let t5;
  let t6;
  let t7;
  let t8;
  if ($[11] !== latest) {
    t5 = (p_7, e_3) => latest.current.pick(p_7, e_3);
    t6 = (p_8, text_2) => latest.current.startEdit(p_8, text_2);
    t7 = (text_3, then_0) => {
      const l = latest.current;
      const past = !!then_0 && then_0.r > l.lastRow;
      const wrapped = past && then_0.c === 0 && l.cur.c === l.end;
      l.save(text_3, then_0 && {
        r: Math.min(then_0.r, l.lastRow),
        c: wrapped ? l.end : Math.max(0, then_0.c)
      });
    };
    t8 = (text_4) => {
      if (latest.current.edit) {
        latest.current.save(text_4, null, false);
      }
    };
    $[11] = latest;
    $[12] = t5;
    $[13] = t6;
    $[14] = t7;
    $[15] = t8;
  } else {
    t5 = $[12];
    t6 = $[13];
    t7 = $[14];
    t8 = $[15];
  }
  let t9;
  if ($[16] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t9 = () => {
      setEdit(null);
      focusCell.current = true;
    };
    $[16] = t9;
  } else {
    t9 = $[16];
  }
  let t10;
  if ($[17] !== t5 || $[18] !== t6 || $[19] !== t7 || $[20] !== t8) {
    t10 = {
      pick: t5,
      begin: t6,
      save: t7,
      blur: t8,
      cancel: t9
    };
    $[17] = t5;
    $[18] = t6;
    $[19] = t7;
    $[20] = t8;
    $[21] = t10;
  } else {
    t10 = $[21];
  }
  const api = t10;
  const cp = props.containerProps || {};
  const t11 = cn("srp-data-grid", size !== "md" && "srp-data-grid--" + size, props.stickyHeader && "srp-data-grid--sticky", props.className, cp.className);
  const t12 = "data-grid";
  const t13 = range && range.r1 === range.r2 && range.c1 === range.c2 ? "cell" : void 0;
  const t14 = (n) => {
    table.current = n;
    setRef(ref, n);
  };
  const t15 = "grid";
  const t16 = loading || void 0;
  const t17 = placeholders ? -1 : rows.length + 1 + (message != null ? 1 : 0);
  const t18 = columns.length;
  const t19 = "true";
  const t20 = cn(base + "-hint", props["aria-describedby"]) || void 0;
  const t21 = "srp-data-grid__table";
  const t22 = "row";
  const t23 = 1;
  const t24 = columns.map((col_3, c_5) => /* @__PURE__ */ React.createElement("th", { key: col_3.key, role: "columnheader", scope: "col", "aria-colindex": c_5 + 1, tabIndex: tabStop(0, c_5), "data-cell": `0-${c_5}`, className: cn("srp-data-grid__header", col_3.align && col_3.align !== "start" && "srp-data-grid__cell--" + col_3.align), style: col_3.width != null ? {
    width: col_3.width
  } : void 0, onClick: (e_4) => pick({
    r: 0,
    c: c_5
  }, e_4) }, col_3.header));
  let t25;
  if ($[22] !== t24) {
    t25 = /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", { role: t22, "aria-rowindex": t23 }, t24));
    $[22] = t24;
    $[23] = t25;
  } else {
    t25 = $[23];
  }
  const t26 = rows.map((row_5, i_1) => {
    const r_6 = i_1 + 1;
    const inside = !!range && r_6 >= range.r1 && r_6 <= range.r2;
    return /* @__PURE__ */ React.createElement(GridRow, { key: String(row_5[key]), row: row_5, r: r_6, columns, api, active: r_6 === cur.r ? cur.c : -1, c1: inside ? range.c1 : -1, c2: inside ? range.c2 : -1, edit: r_6 === cur.r ? edit : null, canEdit, editLabel: L.dataGridEdit });
  });
  let t27;
  if ($[24] !== L.loading || $[25] !== columns || $[26] !== placeholders || $[27] !== props) {
    t27 = placeholders ? /* @__PURE__ */ React.createElement(LoadingRows, { rows: placeholders, columns, label: props.loadingLabel == null ? L.loading : props.loadingLabel }) : null;
    $[24] = L.loading;
    $[25] = columns;
    $[26] = placeholders;
    $[27] = props;
    $[28] = t27;
  } else {
    t27 = $[28];
  }
  let t28;
  if ($[29] !== columns || $[30] !== message) {
    t28 = message != null && /* @__PURE__ */ React.createElement("tr", { role: "row", "aria-rowindex": 2 }, /* @__PURE__ */ React.createElement("td", { role: "gridcell", colSpan: columns.length, "aria-colspan": columns.length, className: "srp-data-grid__cell srp-data-grid__message" }, message));
    $[29] = columns;
    $[30] = message;
    $[31] = t28;
  } else {
    t28 = $[31];
  }
  let t29;
  if ($[32] !== t26 || $[33] !== t27 || $[34] !== t28) {
    t29 = /* @__PURE__ */ React.createElement("tbody", null, t26, t27, t28);
    $[32] = t26;
    $[33] = t27;
    $[34] = t28;
    $[35] = t29;
  } else {
    t29 = $[35];
  }
  let t30;
  if ($[36] !== columns || $[37] !== onCopy || $[38] !== onKeyDown || $[39] !== onPaste || $[40] !== rest || $[41] !== t14 || $[42] !== t16 || $[43] !== t17 || $[44] !== t20 || $[45] !== t25 || $[46] !== t29) {
    t30 = /* @__PURE__ */ React.createElement("table", { ...rest, ref: t14, role: t15, "aria-busy": t16, "aria-rowcount": t17, "aria-colcount": t18, "aria-multiselectable": t19, "aria-describedby": t20, className: t21, onKeyDown, onCopy, onPaste }, t25, t29);
    $[36] = columns;
    $[37] = onCopy;
    $[38] = onKeyDown;
    $[39] = onPaste;
    $[40] = rest;
    $[41] = t14;
    $[42] = t16;
    $[43] = t17;
    $[44] = t20;
    $[45] = t25;
    $[46] = t29;
    $[47] = t30;
  } else {
    t30 = $[47];
  }
  const t31 = base + "-hint";
  let t32;
  if ($[48] !== L.dataGridHint || $[49] !== t31) {
    t32 = /* @__PURE__ */ React.createElement("p", { hidden: true, id: t31 }, L.dataGridHint);
    $[48] = L.dataGridHint;
    $[49] = t31;
    $[50] = t32;
  } else {
    t32 = $[50];
  }
  let t33;
  if ($[51] !== cp || $[52] !== t11 || $[53] !== t13 || $[54] !== t30 || $[55] !== t32) {
    t33 = /* @__PURE__ */ React.createElement("div", { ...cp, ref: frame, className: t11, "data-component": t12, "data-range": t13 }, t30, t32);
    $[51] = cp;
    $[52] = t11;
    $[53] = t13;
    $[54] = t30;
    $[55] = t32;
    $[56] = t33;
  } else {
    t33 = $[56];
  }
  return t33;
}
var DataGrid = /* @__PURE__ */ named("DataGrid", DataGridRender);
var GridRow = /* @__PURE__ */ React.memo(function GridRow2(p) {
  const $ = _c(8);
  const {
    row,
    r,
    api
  } = p;
  const t0 = r + 1;
  let t1;
  if ($[0] !== api || $[1] !== p || $[2] !== r || $[3] !== row) {
    t1 = p.columns.map((col, c) => {
      const active = c === p.active;
      const sel = c >= p.c1 && c <= p.c2 && p.c1 >= 0;
      const editing = active && p.edit;
      return /* @__PURE__ */ React.createElement("td", { key: col.key, role: "gridcell", "aria-colindex": c + 1, tabIndex: active && !editing ? 0 : -1, "data-cell": `${r}-${c}`, "aria-selected": sel, "aria-readonly": p.canEdit && !col.editable ? true : void 0, className: cn("srp-data-grid__cell", col.align && col.align !== "start" && "srp-data-grid__cell--" + col.align, sel && "srp-data-grid__cell--selected", editing && "srp-data-grid__cell--editing"), "data-selected": sel ? "" : void 0, onClick: (e) => api.pick({
        r,
        c
      }, e), onDoubleClick: () => api.begin({
        r,
        c
      }, textOf(col, row)) }, editing ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "srp-data-grid__sizer", "aria-hidden": "true" }, textOf(col, row)), /* @__PURE__ */ React.createElement("input", { className: "srp-data-grid__input", "aria-label": p.editLabel(col.header), ref: _temp, defaultValue: editing.text, onFocus: _temp2, onBlur: (e_1) => api.blur(e_1.currentTarget.value), onKeyDown: (e_2) => {
        if (isComposing(e_2)) {
          return;
        }
        if (e_2.key === "Escape") {
          e_2.preventDefault();
          e_2.stopPropagation();
          api.cancel();
        } else {
          if (e_2.key === "Enter") {
            e_2.preventDefault();
            api.save(e_2.currentTarget.value, {
              r: r + 1,
              c
            });
          } else {
            if (e_2.key === "Tab") {
              e_2.preventDefault();
              const to = c + (e_2.shiftKey ? -1 : 1);
              const end = p.columns.length - 1;
              api.save(e_2.currentTarget.value, to < 0 ? {
                r: r - 1,
                c: end
              } : to > end ? {
                r: r + 1,
                c: 0
              } : {
                r,
                c: to
              });
            }
          }
        }
      } })) : textOf(col, row));
    });
    $[0] = api;
    $[1] = p;
    $[2] = r;
    $[3] = row;
    $[4] = t1;
  } else {
    t1 = $[4];
  }
  let t2;
  if ($[5] !== t0 || $[6] !== t1) {
    t2 = /* @__PURE__ */ React.createElement("tr", { role: "row", "aria-rowindex": t0 }, t1);
    $[5] = t0;
    $[6] = t1;
    $[7] = t2;
  } else {
    t2 = $[7];
  }
  return t2;
});
function LoadingRows(props) {
  const $ = _c(7);
  const waiting = !useSkeletonShown(props.label);
  let t0;
  if ($[0] !== props.columns || $[1] !== props.rows || $[2] !== waiting) {
    let t1;
    if ($[4] !== props.columns || $[5] !== waiting) {
      t1 = (_, r) => /* @__PURE__ */ React.createElement("tr", { key: "loading-" + r, role: "row", className: "srp-data-grid__loading" }, props.columns.map((col) => /* @__PURE__ */ React.createElement("td", { key: col.key, role: "gridcell", className: "srp-data-grid__cell" }, /* @__PURE__ */ React.createElement(SkeletonArt, { waiting }))));
      $[4] = props.columns;
      $[5] = waiting;
      $[6] = t1;
    } else {
      t1 = $[6];
    }
    t0 = Array.from({
      length: props.rows
    }, t1);
    $[0] = props.columns;
    $[1] = props.rows;
    $[2] = waiting;
    $[3] = t0;
  } else {
    t0 = $[3];
  }
  return t0;
}
function _temp(n) {
  if (n && document.activeElement !== n) {
    n.focus();
  }
}
function _temp2(e_0) {
  const n_0 = e_0.currentTarget.value.length;
  e_0.currentTarget.setSelectionRange(n_0, n_0);
}
export {
  DataGrid
};
//# sourceMappingURL=DataGrid.js.map
