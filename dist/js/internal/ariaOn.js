// src/internal/ariaOn.ts
var ariaOn = (v) => v === true || v === "true";
var ariaName = (v) => typeof v === "string" && v.trim() ? v : void 0;
function loadingName(ariaLabel, label, labelledBy, fallback) {
  const by = ariaName(labelledBy) != null;
  const own = ariaName(ariaLabel);
  return { by, label: own != null ? own.trim() : label == null ? by ? "" : fallback : label.trim() };
}
export {
  ariaName,
  ariaOn,
  loadingName
};
//# sourceMappingURL=ariaOn.js.map
