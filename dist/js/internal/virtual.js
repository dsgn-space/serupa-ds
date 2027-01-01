"use client";

// src/internal/virtual.ts
import * as React from "react";
import { useIsoLayoutEffect } from "./cn.js";
var CAP = 15e6;
var at = (o, i) => o[i] ?? 0;
function find(o, y) {
  let lo = 0, hi = o.length - 2;
  while (lo < hi) {
    const mid = lo + hi + 1 >> 1;
    if (at(o, mid) <= y) lo = mid;
    else hi = mid - 1;
  }
  return Math.max(0, lo);
}
var clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
function topAt(L, p, height) {
  const total = at(L.offsets, L.offsets.length - 1);
  if (total <= CAP) return p;
  if (L.pending && Math.abs(L.pending.p - p) < 1) return at(L.offsets, L.pending.i) - L.pending.at;
  L.pending = null;
  const room = Math.max(0, CAP - height);
  return room ? Math.min(1, p / room) * Math.max(0, total - height) : 0;
}
function viewAt(L, el) {
  const p = el.scrollTop, height = el.clientHeight, v = topAt(L, Math.max(0, p - L.origin), height), i = find(L.offsets, v);
  if (Math.abs(p - L.seen) >= 1) L.pin = null;
  L.seen = p;
  return { i, at: at(L.offsets, i) - v, height, p };
}
function go(L, el, v) {
  const h = el.clientHeight, span = Math.max(0, at(L.offsets, L.offsets.length - 1) - h), room = Math.max(0, CAP - h);
  v = clamp(v, 0, span);
  const i = find(L.offsets, v);
  L.pending = { i, at: at(L.offsets, i) - v, p: span ? v / span * room : 0 };
  L.top = v;
  el.scrollTop = L.pending.p + L.origin;
}
var STEP = {
  ArrowDown: () => 40,
  ArrowUp: () => -40,
  PageDown: (h) => Math.max(40, h * 0.875),
  PageUp: (h) => -Math.max(40, h * 0.875)
};
var EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";
function useVirtual(options) {
  const { count, estimate } = options;
  const overscan = options.overscan ?? 4, initial = options.initial ?? 20;
  const node = React.useRef(null);
  const [scroller, setScroller] = React.useState(null);
  const ref = React.useCallback((n) => {
    node.current = n;
    setScroller(n);
  }, []);
  const [store, remeasured] = React.useReducer((s) => ({ sizes: s.sizes }), null, () => ({ sizes: /* @__PURE__ */ new Map() }));
  const sizes = store.sizes;
  const [view, setView] = React.useState(null);
  const toEdge = React.useRef((_last) => {
  });
  const wheel = React.useRef(null);
  const live = React.useRef({ offsets: new Float64Array(1), top: 0, pending: null, seen: 0, origin: 0, pin: null });
  const offsets = React.useMemo(() => {
    let sum = 0, n = 0;
    for (const [i, h] of store.sizes) if (i < count) {
      sum += h;
      n++;
    }
    const g = n ? sum / n : estimate;
    const o = new Float64Array(count + 1);
    for (let i = 0; i < count; i++) o[i + 1] = at(o, i) + (store.sizes.get(i) ?? g);
    return o;
  }, [count, estimate, store]);
  const total = at(offsets, count), scaled = total > CAP;
  const kept = view ? at(offsets, Math.min(view.i, count)) - view.at : 0;
  const top = view ? clamp(kept, 0, Math.max(0, total - view.height)) : 0;
  const shift = scaled && view ? view.p - top : 0;
  let start, end;
  if (!view || !count || !view.height) {
    start = 0;
    end = Math.min(count, initial);
  } else {
    start = Math.max(0, find(offsets, top) - overscan);
    end = Math.min(count, find(offsets, top + view.height) + 1 + overscan);
    while (start < end - 1 && at(offsets, start + 1) + shift <= 0) start++;
  }
  React.useEffect(() => {
    if (!scroller) return;
    const L = live.current;
    const read = () => {
      const v = viewAt(L, scroller);
      setView((w) => w && w.i === v.i && w.at === v.at && w.height === v.height && w.p === v.p ? w : v);
    };
    const step = (d) => {
      go(L, scroller, L.top + d);
      read();
    };
    const onKey = (e) => {
      const t = e.target, by = STEP[e.key];
      if ((e.key === "End" || e.key === "Home") && !e.defaultPrevented && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !(t !== scroller && t.closest(EDITABLE))) {
        e.preventDefault();
        toEdge.current(e.key === "End");
        return;
      }
      if ((e.key === "PageUp" || e.key === "PageDown") && !(at(L.offsets, L.offsets.length - 1) > CAP) && !e.defaultPrevented && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !(t !== scroller && t.closest(EDITABLE))) {
        e.preventDefault();
        scroller.scrollTop += by?.(scroller.clientHeight) ?? 0;
        read();
        return;
      }
      if (!by || !(at(L.offsets, L.offsets.length - 1) > CAP) || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || t !== scroller && t.closest(EDITABLE)) return;
      e.preventDefault();
      step(by(scroller.clientHeight));
    };
    const onWheel = (e) => {
      if (!(at(L.offsets, L.offsets.length - 1) > CAP) || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const d = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? scroller.clientHeight : 1), v = L.top;
      if (d < 0 ? v <= 0 : v >= at(L.offsets, L.offsets.length - 1) - scroller.clientHeight) return;
      e.preventDefault();
      step(d);
    };
    scroller.addEventListener("scroll", read, { passive: true });
    scroller.addEventListener("keydown", onKey);
    wheel.current = onWheel;
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
      read();
      remeasured();
    }) : null;
    if (ro) ro.observe(scroller);
    return () => {
      scroller.removeEventListener("scroll", read);
      scroller.removeEventListener("keydown", onKey);
      if (ro) ro.disconnect();
    };
  }, [scroller]);
  React.useEffect(() => {
    if (!scroller || !scaled) return;
    const on = (e) => wheel.current?.(e);
    scroller.addEventListener("wheel", on, { passive: false });
    return () => scroller.removeEventListener("wheel", on);
  }, [scroller, scaled]);
  React.useEffect(() => {
    for (const i of sizes.keys()) if (i >= count) sizes.delete(i);
    live.current.pin = null;
  }, [count, sizes]);
  useIsoLayoutEffect(() => {
    const el = node.current, L = live.current;
    L.offsets = offsets;
    L.top = top;
    if (!el) return void 0;
    if (view && Math.abs(el.clientHeight - view.height) >= 0.5) {
      const h = el.clientHeight;
      setView((w) => w ? { ...w, height: h } : w);
    }
    const o = options.origin ? options.origin() : 0;
    L.origin = o > 0 ? o : 0;
    const pin = L.pin && L.pin.i < count ? L.pin : null;
    const max = el.scrollHeight - el.clientHeight;
    if (el.scrollTop - max < 1 && view && !scaled && (pin || Math.abs(el.scrollTop - L.seen) < 1 && el.scrollTop >= L.origin)) {
      const want = pin ? pin.end ? pin.i === count - 1 ? max - L.origin : at(offsets, pin.i + 1) - el.clientHeight : pin.i === 0 ? 0 : at(offsets, pin.i) : kept;
      const to = clamp(want + L.origin, 0, max);
      if (Math.abs(to - el.scrollTop) >= 1) {
        el.scrollTop = to;
        L.seen = el.scrollTop;
      } else if (pin) L.seen = el.scrollTop;
    }
    const box = el.getBoundingClientRect();
    if (Math.abs(box.width - el.offsetWidth) > 0.5 || Math.abs(box.height - el.offsetHeight) > 0.5) {
      const f = requestAnimationFrame(() => remeasured());
      return () => cancelAnimationFrame(f);
    }
    let changed = false;
    const holder = options.rows && options.rows() || el;
    for (const r of holder.querySelectorAll(":scope > [data-index], :scope > [role=group] > [data-index]")) {
      const i = Number(r.dataset.index), box2 = r.getBoundingClientRect().height;
      if (!(i < count) || !box2) continue;
      const h = box2 + (parseFloat(getComputedStyle(r).marginBlockEnd) || 0);
      if (sizes.has(i) && Math.abs((sizes.get(i) ?? 0) - h) < 0.5) continue;
      sizes.set(i, h);
      changed = true;
    }
    if (changed) remeasured();
    return void 0;
  });
  const scrollToIndex = (index) => {
    const el = node.current;
    live.current.pin = null;
    if (!el || index < 0 || index >= count) return;
    const o = scaled ? 0 : live.current.origin, a = at(offsets, index) + o, b = at(offsets, index + 1) + o, h = el.clientHeight;
    const now = scaled ? top : el.scrollTop;
    const want = a < now ? a : b > now + h ? b - h : now;
    if (want === now) return;
    if (scaled) {
      go(live.current, el, want);
      return;
    }
    el.scrollTop = want;
    live.current.seen = el.scrollTop;
    live.current.pin = { i: index, end: want !== a };
  };
  useIsoLayoutEffect(() => {
    toEdge.current = (last) => {
      if (count) scrollToIndex(last ? count - 1 : 0);
    };
  });
  const drawn = at(offsets, end) - at(offsets, start);
  const before = scaled ? Math.max(0, at(offsets, start) + shift) : at(offsets, start);
  const after = scaled ? Math.max(0, CAP - before - drawn) : total - at(offsets, end);
  return { ref, start, end, before, after, offsetOf: (i) => at(offsets, clamp(i, 0, count)) + shift, scrollToIndex };
}
export {
  useVirtual
};
//# sourceMappingURL=virtual.js.map
