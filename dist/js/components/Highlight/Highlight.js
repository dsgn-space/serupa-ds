// src/components/Highlight/Highlight.tsx
import * as React from "react";
import { cn, omit } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { fold } from "../../internal/fold.js";
var UNIT = /.\p{M}*/suy;
function graphemes(text) {
  if (typeof Intl.Segmenter !== "function") return null;
  const out = /* @__PURE__ */ new Map();
  for (const g of new Intl.Segmenter(void 0, { granularity: "grapheme" }).segment(text)) out.set(g.index, g.segment);
  return out;
}
function highlightRanges(text, query, words) {
  const terms = (typeof query === "string" ? [query] : query).flatMap((q) => words ? q.split(/\s+/) : [q.trim()]).map(fold).filter(Boolean);
  if (!terms.length || !text) return [];
  const whole = fold(text);
  if (!terms.some((t) => whole.includes(t))) return [];
  let folded = "";
  const from = [], to = [];
  const edge = /* @__PURE__ */ new Set([0]);
  const units = graphemes(text);
  for (let i = 0; i < text.length; ) {
    let ch;
    if (units) ch = units.get(i);
    else {
      UNIT.lastIndex = i;
      ch = UNIT.exec(text)[0];
    }
    const f = fold(ch);
    const letters = f.length > 1 && /^\p{L}+$/u.test(f);
    for (let k = 0; k < f.length; k++) {
      from.push(i);
      to.push(i + ch.length);
      if (letters) edge.add(folded.length + k);
    }
    folded += f;
    edge.add(folded.length);
    i += ch.length;
  }
  const hits = [];
  for (const t of terms) {
    for (let at = folded.indexOf(t); at >= 0; at = folded.indexOf(t, at + t.length)) {
      if (!edge.has(at) || !edge.has(at + t.length)) {
        at -= t.length - 1;
        continue;
      }
      let end = to[at + t.length - 1] ?? text.length;
      while (end < text.length && /\p{M}/u.test(text.charAt(end))) end++;
      hits.push([from[at] ?? 0, end]);
    }
  }
  hits.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const out = [];
  for (const h of hits) {
    const last = out[out.length - 1];
    if (last && h[0] <= last[1]) last[1] = Math.max(last[1], h[1]);
    else out.push([h[0], h[1]]);
  }
  return out;
}
function HighlightRender({ ref, ...props }) {
  const rest = omit(props, { children: 1, query: 1, words: 1, className: 1 });
  const text = typeof props.children === "string" ? props.children : String(props.children ?? "");
  const ranges = highlightRanges(text, props.query ?? "", props.words);
  const parts = [];
  let at = 0;
  ranges.forEach(([s, e], i) => {
    if (s > at) parts.push(text.slice(at, s));
    parts.push(/* @__PURE__ */ React.createElement("mark", { key: i, className: "srp-highlight__mark" }, text.slice(s, e)));
    at = e;
  });
  if (at < text.length) parts.push(text.slice(at));
  return /* @__PURE__ */ React.createElement("span", { ...rest, ref, className: cn("srp-highlight", props.className), "data-component": "highlight" }, parts);
}
var Highlight = /* @__PURE__ */ named("Highlight", HighlightRender);
export {
  Highlight,
  highlightRanges
};
//# sourceMappingURL=Highlight.js.map
