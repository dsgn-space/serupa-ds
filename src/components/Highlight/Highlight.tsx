import * as React from 'react';
import { cn, omit } from '../../internal/cn';
import { named } from '../../internal/component';
import { fold } from '../../internal/fold';

export interface HighlightProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The text to show. */
  children: string;
  /** What to mark in it: a search ("lod"), or several terms. Matched ignoring case, accents and width, as
      Combobox matches: "lodz" marks "Łódź". Empty: nothing is marked. */
  query: string | ReadonlyArray<string>;
  /** Marks every word of a query on its own ("new york" marks "New" and "York" wherever they are). Default: false,
      the query as one phrase. */
  words?: boolean | undefined;
}

// module state: a sticky pattern; its lastIndex is set before each use.
const UNIT = /.\p{M}*/suy;

// Each grapheme by where it starts, or null where the browser has no Intl.Segmenter.
function graphemes(text: string): Map<number, string> | null {
  if (typeof Intl.Segmenter !== 'function') return null;
  const out = new Map<number, string>();
  for (const g of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)) out.set(g.index, g.segment);
  return out;
}

/** Where query matches text, as [start, end) offsets into text (UTF-16), in order and not overlapping. Matched as
    fold() matches: case, accents and width ignored. */
export function highlightRanges(text: string, query: string | ReadonlyArray<string>, words?: boolean): Array<[number, number]> {
  const terms = (typeof query === 'string' ? [query] : query).flatMap((q) => (words ? q.split(/\s+/) : [q.trim()])).map(fold).filter(Boolean);
  if (!terms.length || !text) return [];
  // Nothing to mark: the text folded whole has none of the terms, and the walk below, a letter at a time, is skipped.
  const whole = fold(text);
  if (!terms.some((t) => whole.includes(t))) return [];
  // The folded text, and for each folded character the offset of the original character it came from, so a match
  // in the folded text ("ss") maps back to the text people see ("ß").
  let folded = '';
  const from: number[] = [], to: number[] = [];
  // Where a match may start or end in the folded text: at a character's edge, or inside a letter that folds to
  // letters (ß to ss), never inside a flag, an emoji or kana with its voicing mark (Gemini, 1 Jan).
  const edge = new Set<number>([0]);
  const units = graphemes(text);
  for (let i = 0; i < text.length;) {
    // A letter with the marks after it, folded together: decomposed "и" + "̆" (as macOS writes file names) is й,
    // not и (L8E14). A whole grapheme where the browser can say: ｶ with its ﾞ is ガ.
    let ch: string;
    if (units) ch = units.get(i)!;
    else { UNIT.lastIndex = i; ch = UNIT.exec(text)![0]; }
    const f = fold(ch);
    const letters = f.length > 1 && /^\p{L}+$/u.test(f);
    for (let k = 0; k < f.length; k++) { from.push(i); to.push(i + ch.length); if (letters) edge.add(folded.length + k); }
    folded += f;
    edge.add(folded.length);
    i += ch.length;
  }
  const hits: Array<[number, number]> = [];
  for (const t of terms) {
    for (let at = folded.indexOf(t); at >= 0; at = folded.indexOf(t, at + t.length)) {
      if (!edge.has(at) || !edge.has(at + t.length)) { at -= t.length - 1; continue; }   // half a flag, or か inside が: look on from the next character
      let end = to[at + t.length - 1] ?? text.length;
      // A combining accent after the last matched letter belongs to it: "e" + "́" is marked whole.
      while (end < text.length && /\p{M}/u.test(text.charAt(end))) end++;
      hits.push([from[at] ?? 0, end]);
    }
  }
  hits.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const out: Array<[number, number]> = [];
  for (const h of hits) {
    const last = out[out.length - 1];
    if (last && h[0] <= last[1]) last[1] = Math.max(last[1], h[1]);
    else out.push([h[0], h[1]]);
  }
  return out;
}

function HighlightRender({ ref, ...props }: HighlightProps & React.RefAttributes<HTMLSpanElement>) {
  const rest = omit(props, { children: 1, query: 1, words: 1, className: 1 } as const);
  const text = typeof props.children === 'string' ? props.children : String(props.children ?? '');
  const ranges = highlightRanges(text, props.query ?? '', props.words);
  const parts: React.ReactNode[] = [];
  let at = 0;
  ranges.forEach(([s, e], i) => {
    if (s > at) parts.push(text.slice(at, s));
    parts.push(<mark key={i} className="srp-highlight__mark">{text.slice(s, e)}</mark>);
    at = e;
  });
  if (at < text.length) parts.push(text.slice(at));
  return <span {...rest} ref={ref} className={cn('srp-highlight', props.className)} data-component="highlight">{parts}</span>;
}

/* Highlight: text with the parts that match a query in <mark>, for search results, Combobox options and a
   command palette. Matching ignores case, accents and width (internal/fold.ts), and maps back to the text as
   written, so "strasse" marks "Straße". The marks are <mark> (a highlight to assistive tech that announces it),
   in --highlight-* colors, and Mark/MarkText in forced-colors mode. className and other props go to the <span>. */
/** Text with the parts that match a search marked, ignoring case and accents. */
export const Highlight = /* @__PURE__ */ named('Highlight', HighlightRender);
