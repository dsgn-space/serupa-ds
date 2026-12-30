// Digits people type in other scripts, read as ASCII so Number() and the date and time parsers understand them.

// Chinese numerals (zh-u-nu-hanidec) aren't Unicode decimal digits, so they're mapped one by one.
const HANIDEC = '〇一二三四五六七八九';

/** Any decimal digits (Arabic-Indic ٢٢, Persian ۲۲, Bengali ২২, Thai ๒๒, full-width ２２, Chinese 二二) as ASCII. */
export function latinDigits(text: string): string {
  return text.replace(/[〇一二三四五六七八九]/g, (c) => String(HANIDEC.indexOf(c))).replace(/\p{Nd}/gu, (c) => {
    const cp = c.codePointAt(0)!;
    if (cp < 128) return c;
    let zero = cp;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero--;
    return String((cp - zero) % 10);
  });
}

/* Each locale's own digits, as CLDR 48 gives them, so a number is written the same on the server and in every browser.
   The engines ship different CLDR versions and disagree where it changed: plain "ar" writes Latin digits in Node and
   Chromium but Arabic-Indic ones in WebKit, and Chromium has no data for ckb or sd, which it then writes in Latin.
   A server render in one and a hydration in another then differ ("68%" against "٦٨٪"). Every locale not listed is
   Latin; a region is looked up before its script and its language. */
// module state: a fixed table, filled on first use (not as the module loads, so a bundler can drop it unused); no request writes it.
let OWN: Record<string, string> | undefined;
const ownTable = (): Record<string, string> => OWN ??= Object.fromEntries(Object.entries({
  arab: 'ar-BH ar-DJ ar-EG ar-ER ar-IL ar-IQ ar-JO ar-KM ar-KW ar-LB ar-MR ar-OM ar-PS ar-QA ar-SA ar-SD ar-SO ar-SS ar-SY ar-TD ar-YE ars ckb sd',
  arabext: 'fa ks lrc mzn pa-Arab pa-PK ps ur-IN uz-Arab uz-AF', beng: 'as bn mni', deva: 'bgc bho mr ne raj sa',
  adlm: 'ff-Adlm', cakm: 'ccp', mymr: 'my', nkoo: 'nqo', olck: 'sat', tibt: 'dz', latn: 'ks-Deva sd-Deva sd-IN',
}).flatMap(([nu, list]) => list.split(' ').map((l) => [l, nu])));
// module state: each locale string's digits, kept; it holds no request's data.
const own = new Map<string, string | undefined>();

/** The digits a locale writes numbers in ("arab" for ar-EG, "latn" for ar and en), the same in every engine, or
 *  undefined when the locale names its own (ar-u-nu-arab) or isn't one, which leaves it to Intl. */
export function ownDigits(locale: string | undefined): string | undefined {
  if (!locale) return undefined;
  if (own.has(locale)) return own.get(locale);
  let nu: string | undefined;
  try {
    const l = new Intl.Locale(locale.trim().replace(/_/g, '-'));
    if (!l.numberingSystem) { const t = ownTable(); nu = t[l.language + '-' + l.region] ?? t[l.language + '-' + l.script] ?? t[l.language] ?? 'latn'; }
  } catch { nu = undefined; }
  if (own.size > 100) own.clear();
  own.set(locale, nu);
  return nu;
}

/** Intl options with the locale's own digits (ownDigits) pinned, unless they set a numberingSystem themselves. */
export function withDigits<O extends object>(locale: string | undefined, options?: O): O | undefined {
  const nu = (options as { numberingSystem?: string } | undefined)?.numberingSystem ? undefined : ownDigits(locale);
  return nu ? { ...options, numberingSystem: nu } as O : options;
}
