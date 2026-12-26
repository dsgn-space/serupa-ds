// src/internal/position.ts
var OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" };
function parsePlacement(p, fallback) {
  const m = /^(top|bottom|left|right)(?:-(start|end))?$/.exec(p || "") || /^(top|bottom|left|right)(?:-(start|end))?$/.exec(fallback);
  return [m[1], m[2] || "center"];
}
var isRtl = (el = document.documentElement) => getComputedStyle(el).direction === "rtl";
function place(anchor, floating, placement, offset, fallback = "top", margin = 8, rtl = isRtl()) {
  const vv = typeof window !== "undefined" ? window.visualViewport : null;
  const L = vv ? vv.offsetLeft : 0, T = vv ? vv.offsetTop : 0;
  const R = vv ? L + vv.width : document.documentElement.clientWidth, B = vv ? T + vv.height : document.documentElement.clientHeight;
  const parsed = parsePlacement(placement, fallback), align = parsed[1];
  let side = parsed[0];
  const space = (s) => s === "top" ? anchor.top - offset - margin - T : s === "bottom" ? B - margin - anchor.bottom - offset : s === "left" ? anchor.left - offset - margin - L : R - margin - anchor.right - offset;
  const need = (s) => s === "top" || s === "bottom" ? floating.height : floating.width;
  const other = OPPOSITE[side];
  if (space(side) < need(side) && (space(other) >= need(other) || space(other) > space(side))) side = other;
  let x, y, height = floating.height, maxHeight, maxWidth;
  if (side === "top" || side === "bottom") {
    if (height > space(side)) height = maxHeight = Math.max(0, Math.floor(space(side)));
    y = side === "top" ? anchor.top - offset - height : anchor.bottom + offset;
    const start = rtl ? anchor.right - floating.width : anchor.left, end = rtl ? anchor.left : anchor.right - floating.width;
    x = align === "start" ? start : align === "end" ? end : anchor.left + (anchor.width - floating.width) / 2;
    x = Math.min(Math.max(x, L + margin), Math.max(L + margin, R - margin - floating.width));
  } else {
    if (height > B - T - 2 * margin) height = maxHeight = Math.max(0, Math.floor(B - T - 2 * margin));
    let width = floating.width;
    if (width > space(side)) width = maxWidth = Math.max(0, Math.floor(space(side)));
    x = side === "left" ? anchor.left - offset - width : anchor.right + offset;
    x = Math.min(Math.max(x, L + margin), Math.max(L + margin, R - margin - width));
    y = align === "start" ? anchor.top : align === "end" ? anchor.bottom - height : anchor.top + (anchor.height - height) / 2;
    y = Math.min(Math.max(y, T + margin), Math.max(T + margin, B - margin - height));
  }
  const out = { x: Math.round(x), y: Math.round(y), side };
  if (maxHeight !== void 0) out.maxHeight = maxHeight;
  if (maxWidth !== void 0) out.maxWidth = maxWidth;
  return out;
}
var ownMaxWidth = /* @__PURE__ */ new WeakMap();
function placeLayer(layer, anchor, placement, offset, fallback, rtl, name, page) {
  const scroll = layer.scrollTop;
  const inner = [...layer.querySelectorAll("*")].filter((e) => e.scrollTop > 0).map((e) => [e, e.scrollTop]);
  if (!ownMaxWidth.has(layer)) ownMaxWidth.set(layer, layer.style.maxWidth);
  const own = ownMaxWidth.get(layer);
  layer.style.maxHeight = "";
  layer.style.overflowY = "";
  layer.style.maxWidth = own;
  const a = restingRect(anchor);
  const from = page ? new DOMRect(Math.round(a.left), Math.round(a.top), a.width, a.height) : a;
  const r = place(from, { width: layer.offsetWidth, height: layer.offsetHeight }, placement, offset, fallback, void 0, rtl);
  if (page) {
    layer.style.position = "absolute";
    layer.style.removeProperty("position-anchor");
    name = void 0;
  } else {
    if (page === false) layer.style.removeProperty("position");
    if (name) layer.style.setProperty("position-anchor", name);
  }
  let sx = page ? Math.round(a.left + window.scrollX) - from.left : 0, sy = page ? Math.round(a.top + window.scrollY) - from.top : 0;
  const cx = from.left + a.width / 2, cy = from.top + a.height / 2;
  const at = (x, y) => {
    layer.style.left = name ? `calc(anchor(${name} center, ${cx}px) + ${x - cx}px)` : x + sx + "px";
    layer.style.top = name ? `calc(anchor(${name} center, ${cy}px) + ${y - cy}px)` : y + sy + "px";
  };
  at(r.x, r.y);
  layer.dataset.side = r.side;
  if (r.maxHeight !== void 0) {
    layer.style.maxHeight = r.maxHeight + "px";
    layer.style.overflowY = "auto";
  }
  if (r.maxWidth !== void 0) {
    layer.style.maxWidth = own ? "min(" + own + ", " + r.maxWidth + "px)" : r.maxWidth + "px";
    if (layer.offsetWidth > r.maxWidth) {
      const vv = window.visualViewport, L = vv ? vv.offsetLeft : 0, R = vv ? L + vv.width : document.documentElement.clientWidth;
      r.x = Math.round(Math.max(L + 8, Math.min(r.x, R - 8 - layer.offsetWidth)));
      at(r.x, r.y);
    }
  }
  if (page && (r.x < 0 || r.x + layer.offsetWidth > document.documentElement.clientWidth)) {
    layer.style.removeProperty("position");
    sx = 0;
    sy = 0;
    at(r.x, r.y);
  }
  layer.scrollTop = scroll;
  for (const [e, top] of inner) e.scrollTop = top;
  const w = layer.offsetWidth, h = layer.offsetHeight, clamp = (v, max) => Math.round(Math.min(Math.max(v, 0), max));
  const ox = r.side === "left" ? w : r.side === "right" ? 0 : clamp(a.left + a.width / 2 - r.x, w);
  const oy = r.side === "top" ? h : r.side === "bottom" ? 0 : clamp(a.top + a.height / 2 - r.y, h);
  layer.style.setProperty("--srp-layer-origin", ox + "px " + oy + "px");
}
var anchors = 0;
function anchorName(el) {
  const name = "--srp-anchor-" + ++anchors;
  const list = () => el.style.getPropertyValue("anchor-name").split(",").map((x) => x.trim()).filter((x) => x && x !== "none");
  el.style.setProperty("anchor-name", [...list(), name].join(", "));
  return [name, () => {
    const rest = list().filter((x) => x !== name);
    if (rest.length) el.style.setProperty("anchor-name", rest.join(", "));
    else el.style.removeProperty("anchor-name");
  }];
}
function restingRect(el) {
  const r = el.getBoundingClientRect(), s = parseFloat(getComputedStyle(el).scale);
  if (!(s > 0) || s === 1) return r;
  const w = r.width / s, h = r.height / s;
  return new DOMRect(r.left - (w - r.width) / 2, r.top - (h - r.height) / 2, w, h);
}
function firstSide(el, side) {
  if (!el.dataset.side) el.dataset.side = side;
}
function showLayer(el) {
  if (!el) return;
  if (typeof el.showPopover === "function" && el.hasAttribute("popover")) {
    try {
      if (!el.matches(":popover-open")) el.showPopover();
    } catch {
    }
  }
}
function hideLayer(el) {
  if (!el) return;
  if (typeof el.hidePopover === "function" && el.hasAttribute("popover")) {
    try {
      if (el.matches(":popover-open")) el.hidePopover();
    } catch {
    }
  }
}
function cssLength(el, prop) {
  const v = getComputedStyle(el).getPropertyValue(prop).trim(), n = parseFloat(v);
  if (isNaN(n)) return 0;
  if (/rem$/.test(v)) return n * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
  if (/em$/.test(v)) return n * (parseFloat(getComputedStyle(el).fontSize) || 16);
  return n;
}
export {
  anchorName,
  cssLength,
  firstSide,
  hideLayer,
  isRtl,
  parsePlacement,
  place,
  placeLayer,
  showLayer
};
//# sourceMappingURL=position.js.map
