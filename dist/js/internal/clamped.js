// src/internal/clamped.ts
function clampedOver(el, slack = 0) {
  const shown = el.clientHeight;
  if (el.scrollHeight > shown + slack) return true;
  const st = el.style, had = el.hasAttribute("style");
  const keep = ["display", "-webkit-line-clamp", "line-clamp"].map((p) => [p, st.getPropertyValue(p), st.getPropertyPriority(p)]);
  st.setProperty("display", "block", "important");
  st.setProperty("-webkit-line-clamp", "none", "important");
  st.setProperty("line-clamp", "none", "important");
  const full = el.scrollHeight;
  for (const [p, v, prio] of keep) {
    if (v) st.setProperty(p, v, prio);
    else st.removeProperty(p);
  }
  if (!had && !st.length) el.removeAttribute("style");
  return full > shown + slack;
}
export {
  clampedOver
};
//# sourceMappingURL=clamped.js.map
