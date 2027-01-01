// src/internal/digits.ts
var HANIDEC = "\u3007\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D";
function latinDigits(text) {
  return text.replace(/[〇一二三四五六七八九]/g, (c) => String(HANIDEC.indexOf(c))).replace(/\p{Nd}/gu, (c) => {
    const cp = c.codePointAt(0);
    if (cp < 128) return c;
    let zero = cp;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero--;
    return String((cp - zero) % 10);
  });
}
var OWN;
var ownTable = () => OWN ??= Object.fromEntries(Object.entries({
  arab: "ar-BH ar-DJ ar-EG ar-ER ar-IL ar-IQ ar-JO ar-KM ar-KW ar-LB ar-MR ar-OM ar-PS ar-QA ar-SA ar-SD ar-SO ar-SS ar-SY ar-TD ar-YE ars ckb sd",
  arabext: "fa ks lrc mzn pa-Arab pa-PK ps ur-IN uz-Arab uz-AF",
  beng: "as bn mni",
  deva: "bgc bho mr ne raj sa",
  adlm: "ff-Adlm",
  cakm: "ccp",
  mymr: "my",
  nkoo: "nqo",
  olck: "sat",
  tibt: "dz",
  latn: "ks-Deva sd-Deva sd-IN"
}).flatMap(([nu, list]) => list.split(" ").map((l) => [l, nu])));
var own = /* @__PURE__ */ new Map();
function ownDigits(locale) {
  if (!locale) return void 0;
  if (own.has(locale)) return own.get(locale);
  let nu;
  try {
    const l = new Intl.Locale(locale.trim().replace(/_/g, "-"));
    if (!l.numberingSystem) {
      const t = ownTable();
      nu = t[l.language + "-" + l.region] ?? t[l.language + "-" + l.script] ?? t[l.language] ?? "latn";
    }
  } catch {
    nu = void 0;
  }
  if (own.size > 100) own.clear();
  own.set(locale, nu);
  return nu;
}
function withDigits(locale, options) {
  const nu = options?.numberingSystem ? void 0 : ownDigits(locale);
  return nu ? { ...options, numberingSystem: nu } : options;
}
export {
  latinDigits,
  ownDigits,
  withDigits
};
//# sourceMappingURL=digits.js.map
