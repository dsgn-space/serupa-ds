// src/components/Avatar/initials.ts
var segmenter;
function graphemes(s) {
  if (segmenter === void 0) segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(void 0, { granularity: "grapheme" }) : null;
  if (!segmenter) return s;
  const all = segmenter.segment(s);
  return { *[Symbol.iterator]() {
    for (const g of all) yield g.segment;
  } };
}
var INITIAL = /^[\p{L}\p{N}\p{Extended_Pictographic}]/u;
function firstSeen(word) {
  for (const c of graphemes(word)) if (INITIAL.test(c)) return c;
  return "";
}
function upper(g, locale) {
  const up = g.toLocaleUpperCase(locale);
  if (up === g || up.length === 1) return up;
  for (const c of graphemes(up)) return c;
  return "";
}
var HONORIFIC = /^(?:mr|mrs|ms|miss|mx|dr|prof|rev|sir|madam|lady|lord|capt|col|gen|lt|sgt)\.?$/i;
var SUFFIX = /^(?:jr|sr|ii|iii|iv|v|phd|md|dds|esq)\.?$/i;
function initials(name, locale) {
  const words = [], firsts = [];
  for (const w of (name || "").trim().split(/\s+/)) {
    const c = firstSeen(w);
    if (c) {
      words.push(w);
      firsts.push(c);
    }
  }
  if (!words.length) return "";
  let start = 0, end = words.length;
  while (end - start > 1 && HONORIFIC.test(words[start])) start++;
  while (end - start > 1 && SUFFIX.test(words[end - 1])) end--;
  const first = upper(firsts[start], locale), last = upper(firsts[end - 1], locale);
  if (end - start === 1) return first;
  return first + (JOINING.test(first) && JOINING.test(last) ? "\u200C" : "") + last;
}
var JOINING = /^[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Nko}\p{Script=Mongolian}\p{Script=Mandaic}\p{Script=Adlam}\p{Script=Manichaean}\p{Script=Psalter_Pahlavi}\p{Script=Hanifi_Rohingya}\p{Script=Sogdian}]/u;
export {
  initials
};
//# sourceMappingURL=initials.js.map
