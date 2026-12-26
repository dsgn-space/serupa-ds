// src/internal/dots.tsx
import * as React from "react";
var TONES = ["ink", "deep", "main", "soft", "light", "paper", "shadow", "red", "red-edge", "yellow", "yellow-edge", "green", "green-edge"];
var seen = /* @__PURE__ */ new Map();
function lines(rows) {
  let got = seen.get(rows);
  if (got) return got;
  const solid = [], dashed = [];
  rows.split("/").forEach((row, y) => {
    let x = 0;
    for (const [, a, b, count] of row.matchAll(/([a-z.])([A-Z_]?)(\d*)/g)) {
      const n = Number(count || 1), one = a.charCodeAt(0) - 97, two = b ? b.charCodeAt(0) - 65 : 0;
      if (a === ".") {
        if (b) dashed[two] = (dashed[two] ?? "") + `M${x + 1} ${y}h${n - 1}`;
      } else if (b === "_") dashed[one] = (dashed[one] ?? "") + `M${x} ${y}h${n}`;
      else {
        solid[one] = (solid[one] ?? "") + `M${x} ${y}h${n}`;
        if (b) dashed[two] = (dashed[two] ?? "") + `M${x + 1} ${y}h${n - 1}`;
      }
      x += n;
    }
  });
  got = [solid, dashed];
  seen.set(rows, got);
  return got;
}
var Dots = /* @__PURE__ */ React.memo(function Dots2({ rows, colors }) {
  const [solid, dashed] = lines(rows);
  const path = (dash) => (d, i) => /* @__PURE__ */ React.createElement("path", { key: i, className: colors ? void 0 : "srp-illustration__" + TONES[i], stroke: colors?.[i], d, strokeDasharray: dash });
  return /* @__PURE__ */ React.createElement("g", { transform: "translate(0 .5)" }, solid.map(path()), /* @__PURE__ */ React.createElement("g", null, dashed.map(path("1"))));
}, (a, b) => a.rows === b.rows && String(a.colors) === String(b.colors));
export {
  Dots
};
//# sourceMappingURL=dots.js.map
