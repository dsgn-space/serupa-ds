// src/internal/mask.ts
import { latinDigits } from "./digits.js";
var SLOTS = {
  "9": { take: /\p{Nd}/u, upper: false },
  a: { take: /\p{L}/u, upper: false },
  A: { take: /\p{L}/u, upper: true },
  "*": { take: /[\p{L}\p{Nd}]/u, upper: false }
};
function parseMask(mask) {
  const out = [];
  const chars = Array.from(mask);
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c === "\\" && i + 1 < chars.length) out.push(chars[++i]);
    else if (c === "?") continue;
    else out.push(SLOTS[c] || c);
  }
  return out;
}
var lead = (slots) => {
  let s = "";
  for (const x of slots) {
    if (typeof x !== "string") break;
    s += x;
  }
  return s;
};
var LOOSE = /[\s\-./()]/;
function afterLead(start, text) {
  const want = Array.from(start).filter((c) => !LOOSE.test(c));
  if (!want.length) return text;
  let i = 0;
  for (const c of want) {
    while (i < text.length && LOOSE.test(text.charAt(i)) && !text.startsWith(c, i)) i++;
    if (!text.startsWith(c, i)) return text;
    i += c.length;
  }
  return text.slice(i);
}
function unmask(slots, text) {
  const t = latinDigits(text.normalize("NFKC"));
  const start = lead(slots), rest = slots.slice(Array.from(start).length);
  let k = 0, out = "";
  for (const c of Array.from(afterLead(start, t))) {
    if (typeof rest[k] === "string" && rest[k] === c) {
      k++;
      continue;
    }
    if (!/[\p{L}\p{Nd}]/u.test(c)) continue;
    while (typeof rest[k] === "string" && rest[k] !== c) k++;
    const slot = rest[k];
    if (typeof slot === "string") {
      k++;
      continue;
    }
    if (!/[\p{L}\p{Nd}]/u.test(c)) continue;
    out += c;
    if (slot && slot.take.test(c)) k++;
  }
  return out;
}
function applyMask(slots, typed) {
  const chars = Array.from(typed);
  let text = "", pending = "", i = 0;
  const ends = [], starts = [];
  for (const slot of slots) {
    if (typeof slot === "string") {
      pending += slot;
      continue;
    }
    while (i < chars.length && !slot.take.test(chars[i] ?? "")) i++;
    const c = chars[i];
    if (c === void 0) break;
    text += pending;
    starts.push(text.length);
    text += slot.upper ? c.toUpperCase() : c;
    pending = "";
    ends.push(text.length);
    i++;
  }
  return { text, ends, starts };
}
var digitsOnly = (slots) => slots.every((x) => typeof x === "string" || x === SLOTS["9"]);
function isPlain(slots, text, i) {
  const { ends, starts } = applyMask(slots, unmask(slots, text));
  return i >= 0 && i < text.length && !starts.some((s, k) => i >= s && i < (ends[k] ?? s));
}
export {
  applyMask,
  digitsOnly,
  isPlain,
  parseMask,
  unmask
};
//# sourceMappingURL=mask.js.map
