// src/internal/bidi.ts
var FSI = "\u2068";
var PDI = "\u2069";
var RTL = "\\u0590-\\u08FF\\uFB1D-\\uFEFC\\u{10800}-\\u{10FFF}\\u{1E800}-\\u{1EFFF}";
var HAS_RTL = new RegExp(`[${RTL}]`, "u");
var HAS_LTR = new RegExp(`(?![${RTL}])\\p{L}`, "u");
var isolate = (text, dir) => dir ? (dir === "rtl" ? "\u2067" : "\u2066") + text + PDI : text;
var bidi = (text, ui = "ltr") => text && (ui === "rtl" ? HAS_LTR.test(text) : HAS_RTL.test(text)) && !text.startsWith(FSI) ? FSI + text + PDI : text;
export {
  bidi,
  isolate
};
//# sourceMappingURL=bidi.js.map
