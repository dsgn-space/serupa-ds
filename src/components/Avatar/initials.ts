// In its own module, without "use client", so a Server Component can call it (a function from a client module is
// only a reference there). Avatar.tsx re-exports it.

// module state: one locale-free segmenter, made on first use.
let segmenter: { segment(s: string): Iterable<{ segment: string }> } | null | undefined;
/** The characters a person sees: "👩🏽" or "é" written as e and an accent are one, where Intl.Segmenter exists. */
function graphemes(s: string): Iterable<string> {
  if (segmenter === undefined) segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  if (!segmenter) return s;
  const all = segmenter.segment(s);
  return { *[Symbol.iterator]() { for (const g of all) yield g.segment; } };
}
const INITIAL = /^[\p{L}\p{N}\p{Extended_Pictographic}]/u;
/** A word's first letter, digit or pictograph (a quote or bracket is skipped), read up to it and no further. */
function firstSeen(word: string): string {
  for (const c of graphemes(word)) if (INITIAL.test(c)) return c;
  return '';
}
/** An initial upper-cased and cut to one character ("ß" is "S", not "SS"). */
function upper(g: string, locale?: string): string {
  const up = g.toLocaleUpperCase(locale);
  if (up === g || up.length === 1) return up;
  for (const c of graphemes(up)) return c;
  return '';
}

const HONORIFIC = /^(?:mr|mrs|ms|miss|mx|dr|prof|rev|sir|madam|lady|lord|capt|col|gen|lt|sgt)\.?$/i;
const SUFFIX = /^(?:jr|sr|ii|iii|iv|v|phd|md|dds|esq)\.?$/i;

/** The initials of a name: the first letters of the first and last words ("Ada Lovelace" → "AL"), or one letter.
    Words with no letter, digit or pictograph ("—"), and leading titles or trailing suffixes when other words remain,
    are left out. In a joining script they're kept apart ("م‌ع"). */
export function initials(name?: string, locale?: string): string {
  // Each word read once: its first character, kept beside it.
  const words: string[] = [], firsts: string[] = [];
  for (const w of (name || '').trim().split(/\s+/)) { const c = firstSeen(w); if (c) { words.push(w); firsts.push(c); } }
  if (!words.length) return '';
  let start = 0, end = words.length;
  while (end - start > 1 && HONORIFIC.test(words[start]!)) start++;
  while (end - start > 1 && SUFFIX.test(words[end - 1]!)) end--;
  const first = upper(firsts[start]!, locale), last = upper(firsts[end - 1]!, locale);
  if (end - start === 1) return first;
  // In a script whose letters join (Arabic, Syriac, N'Ko, Mongolian…), two initials side by side join into what reads
  // as a word: "محمد عبد الله" would show "ما" ("what"). A zero-width non-joiner keeps them two letters (GR28).
  return first + (JOINING.test(first) && JOINING.test(last) ? '\u200c' : '') + last;
}
const JOINING = /^[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Nko}\p{Script=Mongolian}\p{Script=Mandaic}\p{Script=Adlam}\p{Script=Manichaean}\p{Script=Psalter_Pahlavi}\p{Script=Hanifi_Rohingya}\p{Script=Sogdian}]/u;
