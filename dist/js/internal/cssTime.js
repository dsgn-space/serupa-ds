// src/internal/cssTime.ts
var toMs = (t) => {
  const f = (t.split(",")[0] ?? "").trim().toLowerCase();
  return (parseFloat(f) || 0) * (f.endsWith("ms") ? 1 : 1e3);
};
export {
  toMs
};
//# sourceMappingURL=cssTime.js.map
