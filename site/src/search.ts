// The docs search: the palette's own matching first (the label, then a word in it, then a keyword or summary), and
// when that finds nothing, a match word by word, in any order, that forgives a slip of the keys. Someone who types
// "pick a date", "brand color" or "buton" is looking for DatePicker, Themes and Button.
import type { Command } from '../../src/components/CommandPalette/CommandPalette';

// Arabic writes "the" (ال) and "and the" (وال) onto the word: التاريخ is تاريخ. People also type ه for ة and ي for ى.
const fold = (s: string) => s.replace(/(?<!\p{L})و?ال(?=\p{sc=Arabic}{3})/gu, '').normalize('NFKD').replace(/\p{M}/gu, '').replaceAll('ة', 'ه').replaceAll('ى', 'ي').toLowerCase();
// Words that say nothing about what is looked for.
const SKIP = new Set(['a', 'an', 'the', 'to', 'of', 'for', 'in', 'on', 'my', 'how', 'do', 'i', 'can', 'with', 'and', 'or', 'في', 'من', 'علي', 'الي', 'عن']);
// A label's words: "DatePicker" is "date" and "picker", and "datepicker" too.
const wordsOf = (s: string) => {
  const split = fold(s.replace(/([a-z])([A-Z])/g, '$1 $2')).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return split.length > 1 ? [...split, split.join('')] : split;
};

// Japanese is written without spaces: "日付を選ぶ" is 日付, を and 選ぶ. The browser splits it, and the short kana between
// the words (を, の, から) say nothing about what is looked for.
const CJK = /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}]/u;
const particle = (w: string) => /^\p{sc=Hiragana}{1,2}$/u.test(w);
function typedWords(q: string): string[] {
  const list = q.split(' ').filter((w) => !SKIP.has(w));
  if (!CJK.test(q) || typeof Intl.Segmenter !== 'function') return list;
  const words = new Intl.Segmenter('ja', { granularity: 'word' });
  return list.flatMap((w) => (CJK.test(w) ? [...words.segment(w)].filter((s) => s.isWordLike && !particle(s.segment)).map((s) => s.segment) : [w]));
}

/** Edits between a and b (a letter added, dropped, changed, or two swapped), stopping past `most`. */
export function edits(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
    }
  }
  return d[a.length]![b.length]!;
}

// How well one typed word matches a word: 3 the same, 2 the start of it, 1 a slip away from it or from its start (one
// for a word of 4 to 7 letters, two from 8), 0 not at all. Short words must match as typed.
function wordScore(typed: string, word: string): number {
  if (word === typed) return 3;
  if (word.startsWith(typed)) return 2;
  // A Japanese word has no space before it to start after: 選択 is in 日付選択.
  if (CJK.test(typed)) return word.includes(typed) ? 1 : 0;
  if (typed.length < 4) return 0;
  const most = typed.length >= 8 ? 2 : 1;
  return [0, most].some((more) => edits(typed, word.slice(0, typed.length + more), most) <= most) || edits(typed, word, most) <= most ? 1 : 0;
}

// As CommandPalette scores the whole query: 5 the label, 4 its start, 3 a word in it, 2.5 a keyword said whole (a page's
// other names: "vite" is Getting started's, before "Accept invite", which only holds the letters), 2 inside the label,
// 1.5 inside a keyword, 1 its summary (which only mentions it).
function whole(c: Command, q: string): number {
  // "empty state" is the name of EmptyState as much as "emptystate" is: a component's name, said as words.
  const label = fold(q.includes(' ') ? c.label.replace(/([a-z])([A-Z])/g, '$1 $2') : c.label);
  if (label === q) return 5;
  if (label.startsWith(q)) return 4;
  const at = label.indexOf(q);
  if (at > 0 && /[\s\-_/.:]/.test(label.charAt(at - 1))) return 3;
  const keys = (c.keywords || []).map((k) => fold(k));
  if (keys.includes(q)) return 2.5;
  if (at > 0) return 2;
  if (keys.some((k) => k.includes(q))) return 1.5;
  return c.description && fold(c.description).includes(q) ? 1 : 0;
}

/** The commands that match what's typed, best first. Every word typed has to match (in the label, a keyword or the summary). */
export function searchPages(commands: readonly Command[], query: string, limit = 50): Command[] {
  const q = fold(query).trim().replace(/\s+/g, ' ');
  if (!q) return [...commands];
  const typed = typedWords(q);
  const scored = commands.map((c, i) => {
    const s = whole(c, q);
    if (s) return { c, i, s: 10 + s };
    if (!typed.length) return { c, i, s: 0 };
    const label = wordsOf(c.label), rest = [...(c.keywords || []), c.description || ''].flatMap(wordsOf);
    let sum = 0;
    for (const t of typed) {
      const inLabel = Math.max(0, ...label.map((w) => wordScore(t, w))), inRest = Math.max(0, ...rest.map((w) => wordScore(t, w)));
      if (!inLabel && !inRest) return { c, i, s: 0 };
      sum += Math.max(inLabel * 2, inRest);
    }
    return { c, i, s: sum / typed.length };
  }).filter((r) => r.s > 0);
  scored.sort((a, b) => b.s - a.s || a.c.label.length - b.c.label.length || a.i - b.i);
  return scored.slice(0, limit).map((r) => r.c);
}
