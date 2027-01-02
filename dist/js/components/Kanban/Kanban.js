"use client";

// src/components/Kanban/Kanban.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { flushSync } from "react-dom";
import { cn, domId, omit, useMergedRef, useIsoLayoutEffect, useLatest } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { announce } from "../../internal/announce.js";
import { isComposing } from "../../internal/ime.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { displayNumber } from "../../internal/numbers.js";
import { SkeletonArt, useSkeletonShown } from "../../internal/skeletonArt.js";
import { Icon } from "../Icon/Icon.js";
import { IconButton } from "../IconButton/IconButton.js";
import { Menu, MenuItem } from "../Menu/Menu.js";
import * as icons from "../../material/builtin.js";
import { en as words } from "./labels.js";
import { isRtl } from "../../internal/position.js";
import { modified } from "../../internal/roving.js";
import { glide, notePlaces } from "../../internal/glide.js";
import { reflow } from "../../internal/reflow.js";
import { prefersReducedMotion } from "../../internal/media.js";
import { edgeScroll, onControl, useHandleDrag } from "../../internal/handleDrag.js";
function KanbanLoadingCards(props) {
  const $ = _c(3);
  const waiting = !useSkeletonShown(props.label);
  let t0;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t0 = [0, 1];
    $[0] = t0;
  } else {
    t0 = $[0];
  }
  let t1;
  if ($[1] !== waiting) {
    t1 = /* @__PURE__ */ React.createElement(React.Fragment, null, t0.map((i) => /* @__PURE__ */ React.createElement("li", { key: i, className: "srp-kanban__card srp-kanban__loading" }, /* @__PURE__ */ React.createElement(SkeletonArt, { lines: 2, waiting }))));
    $[1] = waiting;
    $[2] = t1;
  } else {
    t1 = $[2];
  }
  return t1;
}
function moveCard(columns, from, to) {
  const out = columns.map((c) => ({
    ...c,
    items: c.items.slice()
  }));
  const src = out[from.column], dst = out[to.column];
  if (!src || !dst) return out;
  const [it] = src.items.splice(from.index, 1);
  if (it !== void 0) dst.items.splice(Math.min(to.index, dst.items.length), 0, it);
  return out;
}
var KanbanCard = /* @__PURE__ */ React.memo(function KanbanCard2(props) {
  const $ = _c(34);
  const {
    itemKey: key,
    name,
    api,
    labels: L
  } = props;
  const t0 = String(key);
  const t1 = props.dragging && "srp-kanban__card--dragging";
  let t2;
  if ($[0] !== t1) {
    t2 = cn("srp-kanban__card", t1);
    $[0] = t1;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const t3 = props.dragging ? "" : void 0;
  const t4 = props.dragging ? "dragging" : void 0;
  let t5;
  if ($[2] !== L || $[3] !== api || $[4] !== key || $[5] !== name || $[6] !== props.disabled || $[7] !== props.hint || $[8] !== props.pressed) {
    t5 = props.disabled ? null : /* @__PURE__ */ React.createElement("button", { type: "button", className: "srp-kanban__handle", "aria-label": L.kanbanMove + " " + name, "aria-describedby": props.hint, "aria-pressed": props.pressed, ref: (n) => api.current.handle(key, n), onClick: () => api.current.click(key), onKeyDown: (e) => api.current.keyDown(e), onBlur: () => api.current.blur(), onPointerDown: (e_0) => api.current.pointerDown(key, e_0, e_0.currentTarget.closest("li")) }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.DragIndicator }));
    $[2] = L;
    $[3] = api;
    $[4] = key;
    $[5] = name;
    $[6] = props.disabled;
    $[7] = props.hint;
    $[8] = props.pressed;
    $[9] = t5;
  } else {
    t5 = $[9];
  }
  let t6;
  if ($[10] !== props.column || $[11] !== props.dragging || $[12] !== props.index || $[13] !== props.item || $[14] !== props.renderCard) {
    t6 = props.renderCard(props.item, {
      column: props.column,
      index: props.index,
      dragging: props.dragging
    });
    $[10] = props.column;
    $[11] = props.dragging;
    $[12] = props.index;
    $[13] = props.item;
    $[14] = props.renderCard;
    $[15] = t6;
  } else {
    t6 = $[15];
  }
  let t7;
  if ($[16] !== t6) {
    t7 = /* @__PURE__ */ React.createElement("div", { className: "srp-kanban__content" }, t6);
    $[16] = t6;
    $[17] = t7;
  } else {
    t7 = $[17];
  }
  let t8;
  if ($[18] !== L || $[19] !== api || $[20] !== key || $[21] !== name || $[22] !== props.c || $[23] !== props.disabled || $[24] !== props.targets) {
    t8 = props.disabled || props.targets.length < 2 ? null : /* @__PURE__ */ React.createElement(Menu, { placement: "bottom-end", trigger: /* @__PURE__ */ React.createElement(IconButton, { className: "srp-kanban__menu", icon: icons.MoreVert, label: L.kanbanMoveTo(name), size: "sm", variant: "ghost" }) }, props.targets.map((target, t) => t === props.c ? null : /* @__PURE__ */ React.createElement(MenuItem, { key: target.id, onSelect: () => api.current.moveTo(key, t) }, target.title)));
    $[18] = L;
    $[19] = api;
    $[20] = key;
    $[21] = name;
    $[22] = props.c;
    $[23] = props.disabled;
    $[24] = props.targets;
    $[25] = t8;
  } else {
    t8 = $[25];
  }
  let t9;
  if ($[26] !== t0 || $[27] !== t2 || $[28] !== t3 || $[29] !== t4 || $[30] !== t5 || $[31] !== t7 || $[32] !== t8) {
    t9 = /* @__PURE__ */ React.createElement("li", { "data-key": t0, className: t2, "data-dragging": t3, "data-state": t4 }, t5, t7, t8);
    $[26] = t0;
    $[27] = t2;
    $[28] = t3;
    $[29] = t4;
    $[30] = t5;
    $[31] = t7;
    $[32] = t8;
    $[33] = t9;
  } else {
    t9 = $[33];
  }
  return t9;
});
function KanbanRender(t0) {
  const $ = _c(30);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, {
    columns: 1,
    getKey: 1,
    getLabel: 1,
    renderCard: 1,
    onMove: 1,
    dragFrom: 1,
    headingLevel: 1,
    disabled: 1,
    loading: 1,
    loadingLabel: 1,
    className: 1
  });
  const sds = useSettings(words);
  const L = sds.labels;
  const locale = useLocale();
  const {
    getKey,
    getLabel
  } = props;
  const columns = props.columns || [];
  const base = domId("srp-kb", React.useId());
  const [drag, setDrag] = React.useState(null);
  const current = useLatest(drag);
  const board = React.useRef(null);
  const {
    pointerRef,
    draggedRef,
    begin,
    hold,
    keepStill,
    cancel
  } = useHandleDrag();
  const handles = React.useRef(/* @__PURE__ */ new Map());
  const level = [2, 3, 4, 5, 6].indexOf(props.headingLevel) < 0 ? 3 : props.headingLevel;
  const H = "h" + level;
  const rtl = () => !!board.current && isRtl(board.current);
  const find = (key) => {
    for (const [c, col] of columns.entries()) {
      const i = col.items.findIndex((it) => getKey(it) === key);
      if (i >= 0) {
        return {
          column: c,
          index: i
        };
      }
    }
    return null;
  };
  const from = drag ? find(drag.key) : null;
  const lists = () => board.current ? [...board.current.querySelectorAll(".srp-kanban__cards")] : [];
  const cardOf = (key_0) => board.current ? board.current.querySelector(`li[data-key="${CSS.escape(String(key_0))}"]`) : null;
  const [flying, setFlying] = React.useState(null);
  const flight = React.useRef(null);
  const fly = (key_1) => {
    const li = cardOf(key_1);
    if (!li || !board.current || prefersReducedMotion(li)) {
      return;
    }
    const b = li.getBoundingClientRect();
    flight.current = b;
    board.current.style.setProperty("--srp-kanban-slot", b.height + "px");
    setFlying(key_1);
  };
  const [seen, setSeen] = React.useState(props.columns);
  if (seen !== props.columns) {
    setSeen(props.columns);
    let over;
    if ($[0] !== drag || $[1] !== seen) {
      over = drag && seen?.[drag.to.column]?.id;
      $[0] = drag;
      $[1] = seen;
      $[2] = over;
    } else {
      over = $[2];
    }
    let t15;
    if ($[3] !== over) {
      t15 = (c_0) => c_0.id === over;
      $[3] = over;
      $[4] = t15;
    } else {
      t15 = $[4];
    }
    const now = columns.findIndex(t15);
    if (drag && from && now !== drag.to.column) {
      setDrag({
        ...drag,
        to: now < 0 ? from : {
          ...drag.to,
          column: now
        }
      });
    }
  }
  if (drag && (!from || props.disabled)) {
    setDrag(null);
  }
  const shown = drag && from ? moveCard(columns, from, drag.to) : columns;
  const sizeAt = (to, moving) => (columns[to.column]?.items.length ?? 0) + (moving && from && from.column !== to.column ? 1 : 0);
  const commit = (key_2, to_0) => {
    const at = find(key_2);
    const from_0 = at && columns[at.column];
    const item = at && from_0?.items[at.index];
    const col_0 = columns[to_0.column];
    if (!at || !from_0 || item === void 0 || !col_0) {
      return;
    }
    const name = getLabel(item);
    const total = col_0.items.length + (at.column === to_0.column ? 0 : 1);
    const index = Math.min(to_0.index, total - 1);
    announce(L.kanbanDropped(name, col_0.title, index + 1, total));
    if (at.column !== to_0.column || at.index !== index) {
      props.onMove(moveCard(columns, at, {
        column: to_0.column,
        index
      }), {
        item,
        from: {
          column: from_0.id,
          index: at.index
        },
        to: {
          column: col_0.id,
          index
        }
      });
    }
  };
  const ended = React.useRef(null);
  const finish = (d, drop) => {
    if (ended.current === d) {
      return;
    }
    ended.current = d;
    const back = !drop && !d.pointer && d.to.column !== d.from.column;
    if (d.pointer || back) {
      fly(d.key);
    }
    setDrag(null);
    const at_0 = find(d.key);
    const col_1 = at_0 && columns[at_0.column];
    const item_0 = at_0 && col_1?.items[at_0.index];
    if (!at_0 || !col_1 || item_0 === void 0) {
      return;
    }
    if (drop) {
      commit(d.key, d.to);
    } else {
      announce(L.kanbanCancelled(getLabel(item_0), col_1.title, at_0.index + 1, col_1.items.length));
    }
  };
  const [refocus, setRefocus] = React.useState(null);
  const onClick = (key_3) => {
    if (props.disabled) {
      return;
    }
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    if (drag && !drag.pointer) {
      finish(drag, true);
      return;
    }
    const at_1 = find(key_3);
    const col_2 = at_1 && columns[at_1.column];
    const item_1 = at_1 && col_2?.items[at_1.index];
    if (!at_1 || !col_2 || item_1 === void 0) {
      return;
    }
    lists().forEach(_temp);
    setDrag({
      key: key_3,
      from: at_1,
      to: at_1,
      pointer: false
    });
    announce(L.kanbanGrabbed(getLabel(item_1), col_2.title, at_1.index + 1, col_2.items.length));
  };
  const onKeyDown = (e) => {
    if (!drag || drag.pointer || !from || e.defaultPrevented || isComposing(e) || modified(e)) {
      return;
    }
    const k = e.key;
    const back_0 = rtl() ? "ArrowRight" : "ArrowLeft";
    const on = rtl() ? "ArrowLeft" : "ArrowRight";
    let to_1 = drag.to;
    const last = (c_1) => sizeAt({
      column: c_1,
      index: 0
    }, true) - 1;
    if (k === "ArrowUp") {
      to_1 = {
        ...to_1,
        index: Math.max(0, to_1.index - 1)
      };
    } else {
      if (k === "ArrowDown") {
        to_1 = {
          ...to_1,
          index: Math.min(last(to_1.column), to_1.index + 1)
        };
      } else {
        if (k === back_0 && to_1.column > 0) {
          to_1 = {
            column: to_1.column - 1,
            index: Math.min(to_1.index, last(to_1.column - 1))
          };
        } else {
          if (k === on && to_1.column < columns.length - 1) {
            to_1 = {
              column: to_1.column + 1,
              index: Math.min(to_1.index, last(to_1.column + 1))
            };
          } else {
            if (k === "Home") {
              to_1 = {
                ...to_1,
                index: 0
              };
            } else {
              if (k === "End") {
                to_1 = {
                  ...to_1,
                  index: last(to_1.column)
                };
              } else {
                if (k === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  finish(drag, false);
                  setRefocus(drag.key);
                  return;
                } else {
                  if (k === "Tab") {
                    flushSync(() => finish(drag, true));
                    const h = handles.current.get(drag.key);
                    if (h && document.activeElement !== h) {
                      h.focus({
                        preventScroll: true
                      });
                    }
                    return;
                  } else {
                    if (k !== back_0 && k !== on) {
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
    const item_2 = columns[from.column]?.items[from.index];
    const col_3 = columns[to_1.column];
    if ((to_1.column !== drag.to.column || to_1.index !== drag.to.index) && item_2 !== void 0 && col_3) {
      if (to_1.column !== drag.to.column || flying === drag.key) {
        fly(drag.key);
      }
      setDrag({
        ...drag,
        to: to_1
      });
      announce(L.kanbanMoved(getLabel(item_2), col_3.title, to_1.index + 1, sizeAt(to_1, true)));
    }
  };
  const onBlur = () => requestAnimationFrame(() => {
    const d_0 = current.current;
    if (d_0 && !d_0.pointer && handles.current.get(d_0.key) !== document.activeElement) {
      finish(d_0, true);
    }
  });
  useIsoLayoutEffect(() => {
    const key_4 = drag && !drag.pointer ? drag.key : refocus;
    if (key_4 == null) {
      return;
    }
    const h_0 = handles.current.get(key_4);
    if (h_0 && document.activeElement !== h_0) {
      h_0.focus({
        preventScroll: true
      });
    }
    if (h_0 && typeof h_0.scrollIntoView === "function" && (drag ? drag.to !== drag.from : true)) {
      const li_0 = h_0.closest("li");
      const slot = li_0.previousElementSibling;
      (slot && slot.classList.contains("srp-kanban__slot") ? slot : li_0).scrollIntoView({
        block: "nearest",
        inline: "nearest"
      });
    }
    if (refocus != null && !drag) {
      setRefocus(null);
    }
  });
  const moveTo = (key_5, column) => {
    lists().forEach(_temp2);
    fly(key_5);
    commit(key_5, {
      column,
      index: columns[column]?.items.length ?? 0
    });
    setRefocus(key_5);
  };
  const liftSize = React.useRef({
    width: 0,
    height: 0
  });
  const latest = useLatest({
    columns,
    find,
    finish,
    disabled: props.disabled
  });
  React.useEffect(() => {
    if (props.disabled) {
      cancel();
    }
  }, [props.disabled, cancel]);
  const onPointerDown = (key_6, e_0, row, held) => {
    draggedRef.current = false;
    if (latest.current.disabled || e_0.button !== 0) {
      return;
    }
    const box = row.getBoundingClientRect();
    liftSize.current = {
      width: box.width,
      height: box.height
    };
    if (board.current) {
      board.current.style.setProperty("--srp-kanban-slot", box.height + "px");
    }
    const placeAt = (p) => {
      const at_2 = latest.current.find(p.key);
      if (!at_2) {
        return;
      }
      const picked = current.current;
      if (picked && !picked.pointer && picked.key !== p.key) {
        latest.current.finish(picked, true);
      }
      const ls = lists();
      let column_0 = 0;
      let best = Infinity;
      ls.forEach((l_1, c_2) => {
        const b_0 = l_1.getBoundingClientRect();
        const d_1 = p.x < b_0.left ? b_0.left - p.x : p.x > b_0.right ? p.x - b_0.right : 0;
        if (d_1 < best) {
          best = d_1;
          column_0 = c_2;
        }
      });
      const self = cardOf(p.key);
      const middle = p.y - p.gy + (self ? self.getBoundingClientRect().height / 2 : 0);
      let index_0 = 0;
      const list = ls[column_0];
      if (list) {
        for (const li_1 of list.children) {
          if (li_1 === self || !li_1.dataset.key) {
            continue;
          }
          const b_1 = li_1.getBoundingClientRect();
          if (b_1.top + b_1.height / 2 < middle) {
            index_0++;
          }
        }
      }
      const d_2 = current.current;
      if (d_2 && d_2.pointer && d_2.key === p.key && d_2.to.column === column_0 && d_2.to.index === index_0 && d_2.from.column === at_2.column && d_2.from.index === at_2.index) {
        return d_2;
      }
      if (!d_2) {
        ls.forEach(_temp3);
      }
      setFlying(null);
      const next = {
        key: p.key,
        from: at_2,
        to: {
          column: column_0,
          index: index_0
        },
        pointer: true
      };
      setDrag(next);
      return next;
    };
    begin(key_6, e_0, row, {
      axis: "both",
      place: (p_0) => {
        placeAt(p_0);
        followRef.current();
      },
      scroll: (p_1) => {
        const d_3 = current.current;
        const col_4 = d_3 ? lists()[d_3.to.column] : void 0;
        let scrolled = false;
        if (board.current) {
          const b_2 = board.current.getBoundingClientRect();
          scrolled = edgeScroll(board.current, true, p_1.x, b_2.left, b_2.right);
        }
        if (col_4) {
          const b_3 = col_4.getBoundingClientRect();
          scrolled = edgeScroll(col_4, false, p_1.y, b_3.top, b_3.bottom) || scrolled;
        }
        return scrolled;
      },
      end: (p_2, cancel_0) => {
        const d_4 = placeAt(p_2) || current.current;
        if (d_4 && d_4.pointer) {
          latest.current.finish(d_4, !cancel_0);
        }
      }
    }, held);
  };
  const moved = React.useRef(null);
  const putDown = _temp4;
  const follow = () => {
    const p_3 = pointerRef.current;
    const d_5 = current.current;
    const li_3 = p_3 && p_3.moved && d_5 && d_5.pointer ? cardOf(d_5.key) : null;
    if (moved.current && moved.current !== li_3) {
      putDown(moved.current);
    }
    moved.current = li_3;
    if (li_3 && p_3) {
      li_3.dataset.lifted = "";
      li_3.style.inlineSize = liftSize.current.width + "px";
      li_3.style.transform = "";
      const b_4 = li_3.getBoundingClientRect();
      li_3.style.transform = "translate(" + Math.round(p_3.x - p_3.gx - b_4.left) + "px, " + Math.round(p_3.y - p_3.gy - b_4.top) + "px)";
    }
  };
  const followRef = useLatest(follow);
  const press = useLatest((e_1) => {
    const d_6 = current.current;
    const li_4 = e_1.target instanceof Element && !onControl(e_1.target) ? e_1.target.closest("li[data-key]") : null;
    if (!li_4 || li_4.closest(".srp-kanban") !== board.current || e_1.defaultPrevented) {
      return;
    }
    if (d_6 && !d_6.pointer && li_4.dataset.key === String(d_6.key)) {
      if (e_1.type === "mousedown") {
        e_1.preventDefault();
      } else {
        onPointerDown(d_6.key, e_1, li_4);
      }
    } else {
      if (props.dragFrom === "item" && e_1.type === "pointerdown" && !props.disabled) {
        const it_0 = columns.flatMap(_temp5).find((x) => String(getKey(x)) === li_4.dataset.key);
        const p_4 = e_1;
        if (it_0 === void 0) {
          return;
        }
        if (p_4.pointerType === "mouse") {
          onPointerDown(getKey(it_0), p_4, li_4);
        } else {
          hold(p_4, (at_3) => onPointerDown(getKey(it_0), at_3, li_4, true));
        }
      }
    }
  });
  let t1;
  if ($[5] !== keepStill || $[6] !== press || $[7] !== props) {
    t1 = [press, keepStill, props.dragFrom];
    $[5] = keepStill;
    $[6] = press;
    $[7] = props;
    $[8] = t1;
  } else {
    t1 = $[8];
  }
  React.useEffect(() => {
    const b_5 = board.current;
    if (!b_5) {
      return;
    }
    const on_0 = (e_2) => press.current(e_2);
    b_5.addEventListener("pointerdown", on_0);
    b_5.addEventListener("mousedown", on_0);
    if (props.dragFrom === "item") {
      b_5.addEventListener("touchmove", keepStill, {
        passive: false
      });
    }
    return () => {
      b_5.removeEventListener("pointerdown", on_0);
      b_5.removeEventListener("mousedown", on_0);
      b_5.removeEventListener("touchmove", keepStill);
    };
  }, t1);
  useIsoLayoutEffect(() => {
    follow();
  });
  const landed = React.useRef(null);
  useIsoLayoutEffect(() => {
    const from_1 = flight.current;
    const li_5 = flying == null ? null : cardOf(flying);
    const slot_0 = li_5 && li_5.previousElementSibling;
    if (landed.current && landed.current !== li_5) {
      putDown(landed.current);
      landed.current = null;
    }
    if (!from_1) {
      return;
    }
    flight.current = null;
    if (!li_5 || !slot_0) {
      return;
    }
    landed.current = li_5;
    putDown(li_5);
    li_5.dataset.lifted = "";
    li_5.style.inlineSize = slot_0.getBoundingClientRect().width + "px";
    const b_6 = li_5.getBoundingClientRect();
    const to_2 = slot_0.getBoundingClientRect();
    const place = (r) => {
      li_5.style.transform = "translate(" + Math.round(r.left - b_6.left) + "px, " + Math.round(r.top - b_6.top) + "px)";
    };
    place(from_1);
    reflow(li_5);
    li_5.dataset.flying = "";
    place(to_2);
    const runs = li_5.getAnimations();
    Promise.allSettled(runs.map(_temp6)).then(() => {
      if (li_5.isConnected && landed.current === li_5 && !li_5.getAnimations().some((a_0) => a_0.playState === "running" && !runs.includes(a_0))) {
        setFlying(null);
      }
    });
  });
  const gliding = React.useRef(false);
  useIsoLayoutEffect(() => {
    const on_1 = !!drag || flying != null;
    if (on_1 || gliding.current) {
      lists().forEach((l_3) => glide(l_3, drag && drag.pointer ? String(drag.key) : flying != null ? String(flying) : null));
    }
    gliding.current = on_1;
  });
  const api = useLatest({
    click: onClick,
    keyDown: onKeyDown,
    blur: onBlur,
    pointerDown: onPointerDown,
    moveTo,
    handle: (key_7, n) => {
      if (n) {
        handles.current.set(key_7, n);
      } else {
        handles.current.delete(key_7);
      }
    }
  });
  const [kept, setKept] = React.useState(() => columns.map(_temp7));
  let targets = kept;
  if (kept.length !== columns.length || columns.some((c_5, i_0) => c_5.id !== kept[i_0]?.id || c_5.title !== kept[i_0]?.title)) {
    targets = columns.map(_temp8);
    setKept(targets);
  }
  const mergedRef = useMergedRef(ref, (n_0) => {
    board.current = n_0;
  });
  const loading = props.loading && columns.every(_temp9) ? props.loadingLabel || L.loading : null;
  const off = props.disabled || loading != null;
  const stop = off || columns.every(_temp0);
  const t2 = stop ? 0 : void 0;
  const t3 = props.loading || void 0;
  const t4 = rest.role ?? "group";
  const t5 = drag && "srp-kanban--moving";
  const t6 = props.disabled && "srp-kanban--disabled";
  let t7;
  if ($[9] !== props || $[10] !== t5 || $[11] !== t6) {
    t7 = cn("srp-kanban", t5, t6, props.className);
    $[9] = props;
    $[10] = t5;
    $[11] = t6;
    $[12] = t7;
  } else {
    t7 = $[12];
  }
  const t8 = "kanban";
  const t9 = props.dragFrom === "item" && !off ? "item" : void 0;
  const t10 = drag && drag.pointer ? "" : void 0;
  const t11 = shown.map((col_6, c_8) => {
    const count = columns[c_8]?.items.length ?? 0;
    const over_0 = col_6.limit != null && count > col_6.limit;
    const titleId = base + "-col-" + c_8;
    return /* @__PURE__ */ React.createElement("section", { key: col_6.id, className: cn("srp-kanban__column", over_0 && "srp-kanban__column--over"), "aria-labelledby": titleId, "data-column": col_6.id }, /* @__PURE__ */ React.createElement("div", { className: "srp-kanban__header" }, /* @__PURE__ */ React.createElement(H, { className: "srp-kanban__title", id: titleId }, col_6.title), /* @__PURE__ */ React.createElement("span", { className: cn("srp-kanban__count", over_0 && "srp-kanban__count--over"), "data-over": over_0 ? "" : void 0 }, over_0 ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.Warning }) : null, loading != null ? null : col_6.limit == null ? displayNumber(count, locale) : L.kanbanCount(displayNumber(count, locale), displayNumber(col_6.limit, locale)), over_0 ? /* @__PURE__ */ React.createElement("span", { className: "srp-kanban__over" }, L.kanbanOverLimit) : null)), /* @__PURE__ */ React.createElement("ul", { role: "list", className: "srp-kanban__cards", "aria-labelledby": titleId }, loading != null ? /* @__PURE__ */ React.createElement(KanbanLoadingCards, { label: c_8 === 0 ? loading : "" }) : col_6.items.flatMap((it_1, index_1) => {
      const key_8 = getKey(it_1);
      const dragging = !!drag && drag.key === key_8;
      const card = /* @__PURE__ */ React.createElement(KanbanCard, { key: key_8, item: it_1, itemKey: key_8, name: getLabel(it_1), column: col_6.id, c: c_8, index: index_1, dragging, pressed: dragging && !drag.pointer, disabled: !!props.disabled, targets, renderCard: props.renderCard, labels: L, hint: base + "-hint", api });
      return dragging && drag.pointer || key_8 === flying ? [/* @__PURE__ */ React.createElement("li", { key: "srp-slot", className: "srp-kanban__slot", "data-flying": key_8 === flying ? "" : void 0, "aria-hidden": "true" }), card] : [card];
    }), loading != null || col_6.items.length ? null : /* @__PURE__ */ React.createElement("li", { className: "srp-kanban__empty" }, L.kanbanEmpty)));
  });
  let t12;
  if ($[13] !== mergedRef || $[14] !== rest || $[15] !== t10 || $[16] !== t11 || $[17] !== t2 || $[18] !== t3 || $[19] !== t4 || $[20] !== t7 || $[21] !== t9) {
    t12 = /* @__PURE__ */ React.createElement("div", { tabIndex: t2, "aria-busy": t3, ...rest, ref: mergedRef, role: t4, className: t7, "data-component": t8, "data-drag-from": t9, "data-carrying": t10 }, t11);
    $[13] = mergedRef;
    $[14] = rest;
    $[15] = t10;
    $[16] = t11;
    $[17] = t2;
    $[18] = t3;
    $[19] = t4;
    $[20] = t7;
    $[21] = t9;
    $[22] = t12;
  } else {
    t12 = $[22];
  }
  let t13;
  if ($[23] !== L || $[24] !== base || $[25] !== off) {
    t13 = off ? null : /* @__PURE__ */ React.createElement("span", { hidden: true, id: base + "-hint" }, L.kanbanInstructions);
    $[23] = L;
    $[24] = base;
    $[25] = off;
    $[26] = t13;
  } else {
    t13 = $[26];
  }
  let t14;
  if ($[27] !== t12 || $[28] !== t13) {
    t14 = /* @__PURE__ */ React.createElement(React.Fragment, null, t12, t13);
    $[27] = t12;
    $[28] = t13;
    $[29] = t14;
  } else {
    t14 = $[29];
  }
  return t14;
}
function _temp0(c_7) {
  return !c_7.items.length;
}
function _temp9(c_6) {
  return !c_6.items.length;
}
function _temp8(c_4) {
  return {
    id: c_4.id,
    title: c_4.title
  };
}
function _temp7(c_3) {
  return {
    id: c_3.id,
    title: c_3.title
  };
}
function _temp6(a) {
  return a.finished;
}
function _temp5(col_5) {
  return col_5.items;
}
function _temp4(li_2) {
  li_2.style.transform = "";
  li_2.style.inlineSize = "";
  delete li_2.dataset.lifted;
  delete li_2.dataset.flying;
}
function _temp3(l_2) {
  return notePlaces(l_2);
}
function _temp2(l_0) {
  return notePlaces(l_0);
}
function _temp(l) {
  return notePlaces(l);
}
var Kanban = /* @__PURE__ */ named("Kanban", KanbanRender);
export {
  Kanban
};
//# sourceMappingURL=Kanban.js.map
