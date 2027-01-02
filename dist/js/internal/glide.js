// src/internal/glide.ts
import { reflow } from "./reflow.js";
var places = /* @__PURE__ */ new WeakMap();
var rowsOf = (list) => [...list.children].filter((r) => r.dataset.key !== void 0);
var at = (r, across) => across ? r.offsetLeft : r.offsetTop;
function notePlaces(list, across = false) {
  places.set(list, new Map(rowsOf(list).map((r) => [r.dataset.key, at(r, across)])));
}
function glide(list, held, across = false) {
  const rows = rowsOf(list), was = places.get(list), next = /* @__PURE__ */ new Map(), moved = [];
  const first = rows[0], d = first ? first.getBoundingClientRect()[across ? "left" : "top"] - at(first, across) : 0;
  const lo = -d, hi = (across ? window.innerWidth : window.innerHeight) - d;
  for (const r of rows) {
    if (r.dataset.lifted !== void 0) continue;
    const key = r.dataset.key, to = at(r, across), from = was?.get(key);
    next.set(key, to);
    if (from === void 0 || key === held || from === to && !r.style.transform) continue;
    const size = across ? r.offsetWidth : r.offsetHeight, out = (p) => p + size < lo || p > hi;
    if (out(from) && out(to)) continue;
    const cs = getComputedStyle(r), t = cs.transform === "none" ? null : new DOMMatrix(cs.transform);
    const shift = (t ? across ? t.m41 : t.m42 : 0) + (parseFloat(cs.translate.split(" ")[across ? 0 : 1] ?? "") || 0);
    const by = Math.round(from + shift - to);
    if (by) moved.push([r, by]);
  }
  places.set(list, next);
  if (!moved.length) return;
  for (const [r, by] of moved) {
    r.dataset.flip = "";
    r.style.translate = across ? by + "px 0" : "0 " + by + "px";
  }
  reflow(list);
  for (const [r] of moved) {
    delete r.dataset.flip;
    r.style.translate = "";
  }
}
export {
  glide,
  notePlaces
};
//# sourceMappingURL=glide.js.map
