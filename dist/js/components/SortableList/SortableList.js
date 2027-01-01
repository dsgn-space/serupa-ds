"use client";

// src/components/SortableList/SortableList.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useMergedRef, cn, domId, omit, useIsoLayoutEffect, useLatest } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useAutoFocus } from "../../internal/focus.js";
import { announce } from "../../internal/announce.js";
import { isComposing } from "../../internal/ime.js";
import { reflow } from "../../internal/reflow.js";
import { useSettings } from "../../internal/provider.js";
import { Icon } from "../Icon/Icon.js";
import * as icons from "../../material/builtin.js";
import { en as words } from "./labels.js";
import { isRtl } from "../../internal/position.js";
import { modified } from "../../internal/roving.js";
import { edgeScroll, onControl, useHandleDrag } from "../../internal/handleDrag.js";
function SortableListRender(t0) {
  const $ = _c(35);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, {
    items: 1,
    getKey: 1,
    getLabel: 1,
    renderItem: 1,
    onReorder: 1,
    disabled: 1,
    reorderLabel: 1,
    orientation: 1,
    dragFrom: 1,
    className: 1,
    autoFocus: 1
  });
  const sds = useSettings(words);
  const {
    getKey,
    getLabel
  } = props;
  const items = props.items || [];
  const [held, setHeld] = React.useState(null);
  const lost = !!held && (!!props.disabled || !items.some((it) => getKey(it) === held.key));
  if (lost) {
    setHeld(null);
  }
  const drag = !held || lost ? null : held.to > items.length - 1 ? {
    ...held,
    to: Math.max(0, items.length - 1)
  } : held;
  const current = React.useRef(drag);
  let t1;
  if ($[0] !== drag) {
    t1 = () => {
      current.current = drag;
    };
    $[0] = drag;
    $[1] = t1;
  } else {
    t1 = $[1];
  }
  useIsoLayoutEffect(t1);
  const setDrag = (d) => {
    current.current = d;
    setHeld(d);
  };
  const hintId = domId("srp-sl", React.useId()) + "-hint";
  const list = React.useRef(null);
  const handles = React.useRef(/* @__PURE__ */ new Map());
  const {
    pointerRef,
    draggedRef,
    begin,
    hold,
    keepStill,
    cancel
  } = useHandleDrag();
  const row = props.orientation === "horizontal";
  let t2;
  if ($[2] !== row) {
    t2 = (b) => row ? b.left : b.top;
    $[2] = row;
    $[3] = t2;
  } else {
    t2 = $[3];
  }
  const lead = t2;
  let t3;
  if ($[4] !== row) {
    t3 = (b_0) => row ? b_0.width : b_0.height;
    $[4] = row;
    $[5] = t3;
  } else {
    t3 = $[5];
  }
  const span = t3;
  let t4;
  if ($[6] !== row) {
    t4 = (p) => row ? p.x : p.y;
    $[6] = row;
    $[7] = t4;
  } else {
    t4 = $[7];
  }
  const along = t4;
  let t5;
  if ($[8] !== row) {
    t5 = (p_0) => row ? p_0.gx : p_0.gy;
    $[8] = row;
    $[9] = t5;
  } else {
    t5 = $[9];
  }
  const grab = t5;
  const rtl = () => row && !!list.current && isRtl(list.current);
  useAutoFocus(props.autoFocus, () => list.current && list.current.querySelector(".srp-sortable-list__handle"));
  const total = items.length;
  const from = drag ? items.findIndex((it_0) => getKey(it_0) === drag.key) : -1;
  const shown = drag && from >= 0 ? move(items, from, drag.to) : items.slice();
  const label = (it_1) => getLabel(it_1);
  const finish = (d_0, drop) => {
    const at = items.findIndex((it_2) => getKey(it_2) === d_0.key);
    setDrag(null);
    if (at < 0) {
      return;
    }
    const name = label(items[at]);
    if (drop) {
      announce(sds.labels.reorderDropped(name, d_0.to + 1, total));
      if (d_0.to !== at) {
        props.onReorder(move(items, at, d_0.to), {
          item: items[at],
          from: at,
          to: d_0.to
        });
      }
    } else {
      announce(sds.labels.reorderCancelled(name, at + 1, total));
    }
  };
  const dropping = React.useRef(false);
  const onClick = (key, index) => () => {
    dropping.current = false;
    if (props.disabled) {
      return;
    }
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    const drag_0 = current.current;
    if (drag_0 && !drag_0.pointer) {
      finish(key === drag_0.key ? drag_0 : {
        ...drag_0,
        to: index
      }, true);
    } else {
      setDrag({
        key,
        from: index,
        to: index,
        pointer: false
      });
      announce(sds.labels.reorderGrabbed(label(items[index]), index + 1, total));
    }
  };
  const onKeyDown = (e) => {
    if (e.defaultPrevented || !drag || drag.pointer || isComposing(e) || modified(e)) {
      return;
    }
    const k = e.key;
    let to = drag.to;
    const back = rtl() ? "ArrowRight" : "ArrowLeft";
    const on = rtl() ? "ArrowLeft" : "ArrowRight";
    if (k === "ArrowUp" || k === back) {
      to = Math.max(0, to - 1);
    } else {
      if (k === "ArrowDown" || k === on) {
        to = Math.min(total - 1, to + 1);
      } else {
        if (k === "Home") {
          to = 0;
        } else {
          if (k === "End") {
            to = total - 1;
          } else {
            if (k === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              finish(drag, false);
              return;
            } else {
              if (k === "Tab") {
                finish(drag, true);
                return;
              } else {
                return;
              }
            }
          }
        }
      }
    }
    e.preventDefault();
    if (to !== drag.to) {
      setDrag({
        ...drag,
        to
      });
      announce(sds.labels.reorderMoved(label(items[from]), to + 1, total));
    }
  };
  const onBlur = () => requestAnimationFrame(() => {
    const d_1 = current.current;
    if (d_1 && !d_1.pointer && !dropping.current && handles.current.get(d_1.key) !== document.activeElement) {
      finish(d_1, true);
    }
  });
  const shownAt = React.useRef(-1);
  useIsoLayoutEffect(() => {
    if (!drag || drag.pointer) {
      shownAt.current = -1;
      return;
    }
    const h = handles.current.get(drag.key);
    if (h && document.activeElement !== h) {
      h.focus({
        preventScroll: true
      });
    }
    if (shownAt.current === -1) {
      shownAt.current = drag.to;
      return;
    }
    if (shownAt.current === drag.to) {
      return;
    }
    shownAt.current = drag.to;
    const row_0 = h && h.closest("li");
    if (row_0 && typeof row_0.scrollIntoView === "function") {
      row_0.scrollIntoView({
        block: "nearest",
        inline: "nearest"
      });
    }
  });
  const latest = useLatest({
    items,
    getKey,
    finish,
    disabled: props.disabled
  });
  React.useEffect(() => {
    if (props.disabled) {
      cancel();
    }
  }, [props.disabled, cancel]);
  const onPointerDown = (key_0) => (e_0, item, byHandle, held_0) => {
    draggedRef.current = false;
    if (byHandle && drag && !drag.pointer && e_0.button === 0 && !props.disabled) {
      dropping.current = true;
      window.addEventListener("pointerup", () => setTimeout(() => {
        if (dropping.current) {
          dropping.current = false;
          onBlur();
        }
      }), {
        once: true
      });
    }
    if (latest.current.disabled || e_0.button !== 0) {
      return;
    }
    const flip = rtl();
    const placeAt = (p_1) => {
      const {
        items: all,
        getKey: keyOf
      } = latest.current;
      const at_0 = all.findIndex((it_3) => keyOf(it_3) === p_1.key);
      if (at_0 < 0) {
        return;
      }
      const picked = current.current;
      if (picked && !picked.pointer && picked.key !== p_1.key) {
        latest.current.finish(picked, true);
      }
      const rows = list.current ? [...list.current.children] : [];
      const self = rows.find((r) => r.dataset.key === String(p_1.key));
      const middle = along(p_1) - grab(p_1) + (self ? span(self.getBoundingClientRect()) / 2 : 0);
      let to_0 = 0;
      for (const r_0 of rows) {
        const b_1 = r_0.getBoundingClientRect();
        const mid = lead(b_1) + span(b_1) / 2;
        if (r_0 !== self && (flip ? mid > middle : mid < middle)) {
          to_0++;
        }
      }
      const next = {
        key: p_1.key,
        from: at_0,
        to: to_0,
        pointer: true
      };
      setDrag(next);
      return next;
    };
    const scroller = () => {
      for (let n = list.current; n && n !== document.body; n = n.parentElement) {
        const o = row ? getComputedStyle(n).overflowX : getComputedStyle(n).overflowY;
        if ((o === "auto" || o === "scroll") && (row ? n.scrollWidth > n.clientWidth : n.scrollHeight > n.clientHeight)) {
          return n;
        }
      }
      return document.scrollingElement || document.documentElement;
    };
    begin(key_0, e_0, item, {
      axis: row ? "x" : "y",
      place: placeAt,
      scroll: (p_2) => {
        const box = scroller();
        const page = box === document.scrollingElement || box === document.documentElement;
        const b_2 = box.getBoundingClientRect();
        return edgeScroll(box, row, along(p_2), page ? 0 : lead(b_2), page ? row ? window.innerWidth : window.innerHeight : lead(b_2) + span(b_2));
      },
      end: (p_3, cancel_0) => {
        const d_2 = placeAt(p_3) || current.current;
        if (d_2 && d_2.pointer) {
          latest.current.finish(d_2, !cancel_0);
        }
      }
    }, held_0);
  };
  const press = useLatest((e_1) => {
    if (props.dragFrom !== "item" || props.disabled || e_1.defaultPrevented || onControl(e_1.target)) {
      return;
    }
    const li = e_1.target instanceof Element ? e_1.target.closest("li[data-key]") : null;
    const it_4 = items.find((x) => String(getKey(x)) === li?.dataset.key);
    if (!li || it_4 === void 0 || li.parentElement !== list.current) {
      return;
    }
    const take = onPointerDown(getKey(it_4));
    if (e_1.pointerType === "mouse") {
      take(e_1, li, false);
    } else {
      hold(e_1, (at_1) => take(at_1, li, false, true));
    }
  });
  let t6;
  if ($[10] !== keepStill || $[11] !== press || $[12] !== props.dragFrom) {
    t6 = [press, keepStill, props.dragFrom];
    $[10] = keepStill;
    $[11] = press;
    $[12] = props.dragFrom;
    $[13] = t6;
  } else {
    t6 = $[13];
  }
  React.useEffect(() => {
    const n_0 = list.current;
    if (!n_0) {
      return;
    }
    const on_0 = (e_2) => press.current(e_2);
    n_0.addEventListener("pointerdown", on_0);
    if (props.dragFrom === "item") {
      n_0.addEventListener("touchmove", keepStill, {
        passive: false
      });
    }
    return () => {
      n_0.removeEventListener("pointerdown", on_0);
      n_0.removeEventListener("touchmove", keepStill);
    };
  }, t6);
  let t7;
  if ($[14] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t7 = /* @__PURE__ */ new Map();
    $[14] = t7;
  } else {
    t7 = $[14];
  }
  const tops = React.useRef(t7);
  useIsoLayoutEffect(() => {
    const rows_0 = list.current ? [...list.current.children] : [];
    const held_1 = pointerRef.current && drag && drag.pointer ? String(drag.key) : null;
    const next_0 = /* @__PURE__ */ new Map();
    const moved = [];
    const first = rows_0[0];
    const d_3 = first ? first.getBoundingClientRect()[row ? "left" : "top"] - (row ? first.offsetLeft : first.offsetTop) : 0;
    const lo = -d_3;
    const hi = (row ? window.innerWidth : window.innerHeight) - d_3;
    for (const r_1 of rows_0) {
      const key_1 = r_1.dataset.key || "";
      const top = row ? r_1.offsetLeft : r_1.offsetTop;
      const was = tops.current.get(key_1);
      next_0.set(key_1, top);
      if (was === void 0 || was === top || key_1 === held_1) {
        continue;
      }
      const size = row ? r_1.offsetWidth : r_1.offsetHeight;
      const out = (at_2) => at_2 + size < lo || at_2 > hi;
      if (out(was) && out(top)) {
        continue;
      }
      const cs = getComputedStyle(r_1);
      const t = cs.transform === "none" ? null : new DOMMatrix(cs.transform);
      const shift = (t ? row ? t.m41 : t.m42 : 0) + (parseFloat(cs.translate.split(" ")[row ? 0 : 1] ?? "") || 0);
      const dy = Math.round(was + shift - top);
      if (dy) {
        moved.push([r_1, dy]);
      }
    }
    tops.current = next_0;
    if (!moved.length || !list.current) {
      return;
    }
    for (const [r_2, dy_0] of moved) {
      r_2.dataset.flip = "";
      r_2.style.translate = row ? dy_0 + "px 0" : "0 " + dy_0 + "px";
    }
    reflow(list.current);
    for (const [r_3] of moved) {
      delete r_3.dataset.flip;
      r_3.style.translate = "";
    }
  });
  useIsoLayoutEffect(() => {
    const p_4 = pointerRef.current;
    const rows_1 = list.current ? [...list.current.children] : [];
    for (const r_4 of rows_1) {
      if (p_4 && drag && drag.pointer && r_4.dataset.key === String(drag.key)) {
        r_4.style.transform = "";
        r_4.style.transform = (row ? "translateX(" : "translateY(") + Math.round(along(p_4) - grab(p_4) - lead(r_4.getBoundingClientRect())) + "px)";
      } else {
        if (r_4.style.transform) {
          r_4.style.transform = "";
        }
      }
    }
  });
  const name_0 = props.reorderLabel || sds.labels.reorder;
  const api = useLatest({
    click: (key_2, index_0) => onClick(key_2, index_0)(),
    keyDown: onKeyDown,
    blur: onBlur,
    pointerDown: (key_3, e_3) => onPointerDown(key_3)(e_3, e_3.currentTarget.closest("li"), true),
    handle: (key_4, n_1) => {
      if (n_1) {
        handles.current.set(key_4, n_1);
      } else {
        handles.current.delete(key_4);
      }
    }
  });
  const mergedRef = useMergedRef(ref, (n_2) => {
    list.current = n_2;
  });
  const t8 = "list";
  const t9 = drag && "srp-sortable-list--sorting";
  const t10 = props.disabled && "srp-sortable-list--disabled";
  let t11;
  if ($[15] !== props.className || $[16] !== t10 || $[17] !== t9) {
    t11 = cn("srp-sortable-list", t9, t10, props.className);
    $[15] = props.className;
    $[16] = t10;
    $[17] = t9;
    $[18] = t11;
  } else {
    t11 = $[18];
  }
  const t12 = props.disabled ? "" : void 0;
  const t13 = "sortable-list";
  const t14 = row ? "horizontal" : void 0;
  const t15 = props.dragFrom === "item" && !props.disabled ? "item" : void 0;
  const t16 = drag && drag.pointer ? "" : void 0;
  const t17 = shown.map((it_5, index_1) => {
    const key_5 = getKey(it_5);
    const dragging = !!drag && drag.key === key_5;
    return /* @__PURE__ */ React.createElement(SortableRow, { key: key_5, item: it_5, itemKey: key_5, name: name_0 + " " + label(it_5), index: index_1, dragging, pressed: dragging && !drag.pointer, disabled: !!props.disabled, hint: hintId, renderItem: props.renderItem, api });
  });
  let t18;
  if ($[19] !== mergedRef || $[20] !== rest || $[21] !== t11 || $[22] !== t12 || $[23] !== t14 || $[24] !== t15 || $[25] !== t16 || $[26] !== t17) {
    t18 = /* @__PURE__ */ React.createElement("ul", { role: t8, ...rest, ref: mergedRef, className: t11, "data-disabled": t12, "data-component": t13, "data-orientation": t14, "data-drag-from": t15, "data-carrying": t16 }, t17);
    $[19] = mergedRef;
    $[20] = rest;
    $[21] = t11;
    $[22] = t12;
    $[23] = t14;
    $[24] = t15;
    $[25] = t16;
    $[26] = t17;
    $[27] = t18;
  } else {
    t18 = $[27];
  }
  let t19;
  if ($[28] !== hintId || $[29] !== props.disabled || $[30] !== sds) {
    t19 = props.disabled ? null : /* @__PURE__ */ React.createElement("span", { hidden: true, id: hintId }, sds.labels.reorderInstructions);
    $[28] = hintId;
    $[29] = props.disabled;
    $[30] = sds;
    $[31] = t19;
  } else {
    t19 = $[31];
  }
  let t20;
  if ($[32] !== t18 || $[33] !== t19) {
    t20 = /* @__PURE__ */ React.createElement(React.Fragment, null, t18, t19);
    $[32] = t18;
    $[33] = t19;
    $[34] = t20;
  } else {
    t20 = $[34];
  }
  return t20;
}
var SortableList = /* @__PURE__ */ named("SortableList", SortableListRender);
var SortableRow = /* @__PURE__ */ React.memo(function SortableRow2(props) {
  const $ = _c(24);
  const {
    itemKey: key,
    index,
    dragging,
    api
  } = props;
  const t0 = String(key);
  const t1 = dragging && "srp-sortable-list__item--dragging";
  let t2;
  if ($[0] !== t1) {
    t2 = cn("srp-sortable-list__item", t1);
    $[0] = t1;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const t3 = dragging ? "" : void 0;
  const t4 = dragging ? "dragging" : void 0;
  let t5;
  if ($[2] !== api || $[3] !== index || $[4] !== key || $[5] !== props.disabled || $[6] !== props.hint || $[7] !== props.name || $[8] !== props.pressed) {
    t5 = props.disabled ? null : /* @__PURE__ */ React.createElement("button", { type: "button", className: "srp-sortable-list__handle", "aria-label": props.name, "aria-describedby": props.hint, "aria-pressed": props.pressed, ref: (n) => api.current.handle(key, n), onClick: () => api.current.click(key, index), onKeyDown: (e) => api.current.keyDown(e), onBlur: () => api.current.blur(), onPointerDown: (e_0) => api.current.pointerDown(key, e_0) }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.DragIndicator }));
    $[2] = api;
    $[3] = index;
    $[4] = key;
    $[5] = props.disabled;
    $[6] = props.hint;
    $[7] = props.name;
    $[8] = props.pressed;
    $[9] = t5;
  } else {
    t5 = $[9];
  }
  let t6;
  if ($[10] !== dragging || $[11] !== index || $[12] !== props.item || $[13] !== props.renderItem) {
    t6 = props.renderItem(props.item, {
      index,
      dragging
    });
    $[10] = dragging;
    $[11] = index;
    $[12] = props.item;
    $[13] = props.renderItem;
    $[14] = t6;
  } else {
    t6 = $[14];
  }
  let t7;
  if ($[15] !== t6) {
    t7 = /* @__PURE__ */ React.createElement("div", { className: "srp-sortable-list__content" }, t6);
    $[15] = t6;
    $[16] = t7;
  } else {
    t7 = $[16];
  }
  let t8;
  if ($[17] !== t0 || $[18] !== t2 || $[19] !== t3 || $[20] !== t4 || $[21] !== t5 || $[22] !== t7) {
    t8 = /* @__PURE__ */ React.createElement("li", { "data-key": t0, className: t2, "data-dragging": t3, "data-state": t4 }, t5, t7);
    $[17] = t0;
    $[18] = t2;
    $[19] = t3;
    $[20] = t4;
    $[21] = t5;
    $[22] = t7;
    $[23] = t8;
  } else {
    t8 = $[23];
  }
  return t8;
});
function move(items, from, to) {
  const out = items.slice();
  const [it] = out.splice(from, 1);
  if (it !== void 0) out.splice(to, 0, it);
  return out;
}
export {
  SortableList
};
//# sourceMappingURL=SortableList.js.map
