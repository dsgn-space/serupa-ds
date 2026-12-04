// Input's mask: a pattern such as "9999 9999 9999 9999 ?999" (a 12–19 digit card), "99/99/9999" (a date) or
// "AA99 **** **** **** ?**** **** **** **** **" (an IBAN). 9 takes a digit, a a letter, A a letter in capitals,
// * a letter or digit; ? marks the following slots optional (for variable-length identifiers); \ makes the next
// character plain; anything else is shown as it is, between what's typed.

import { latinDigits } from './digits';

type Slot = { take: RegExp; upper: boolean } | string;

const SLOTS: Record<string, { take: RegExp; upper: boolean }> = {
  '9': { take: /\p{Nd}/u, upper: false },
  a: { take: /\p{L}/u, upper: false },
  A: { take: /\p{L}/u, upper: true },
  '*': { take: /[\p{L}\p{Nd}]/u, upper: false },
};

export function parseMask(mask: string): Slot[] {
  const out: Slot[] = [];
  const chars = Array.from(mask);   // by character: an emoji is one slot, as unmask counts it
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i]!;
    if (c === '\\' && i + 1 < chars.length) out.push(chars[++i]!);
    else if (c === '?') continue;
    else out.push(SLOTS[c] || c);
  }
  return out;
}

// The plain text the mask starts with ("+62 " in "+62 999"), which isn't typed.
const lead = (slots: Slot[]): string => {
  let s = '';
  for (const x of slots) { if (typeof x !== 'string') break; s += x; }
  return s;
};

// Spaces and the marks numbers are written with, which the lead may be written with or without.
const LOOSE = /[\s\-./()]/;

// text after the mask's leading plain text, however that's spaced or punctuated: autofill and a pasted number give
// "+6281…" or "+62-812…" for "+62 ", and those 6 and 2 aren't typed digits (L8E7). text as it is when it doesn't start
// with the lead.
function afterLead(start: string, text: string): string {
  const want = Array.from(start).filter((c) => !LOOSE.test(c));
  if (!want.length) return text;
  let i = 0;
  for (const c of want) {   // c may be an emoji, two UTF-16 units
    while (i < text.length && LOOSE.test(text.charAt(i)) && !text.startsWith(c, i)) i++;
    if (!text.startsWith(c, i)) return text;
    i += c.length;
  }
  return text.slice(i);
}

/** What was typed, without the mask's plain text: the letters and digits of text, after its leading plain text.
    Plain text inside the mask is left out where it stands ("0" in "99-0-99"), so it isn't read as typed.
    Digits come back as 0-9 whatever keyboard typed them (full-width, Arabic-Indic…), so the value is one a server reads. */
export function unmask(slots: Slot[], text: string): string {
  const t = latinDigits(text.normalize('NFKC'));
  const start = lead(slots), rest = slots.slice(Array.from(start).length);
  let k = 0, out = '';
  for (const c of Array.from(afterLead(start, t))) {
    // The plain text it is goes past it; any other mark (a stray space) is no character typed, and moves nothing.
    if (typeof rest[k] === 'string' && rest[k] === c) { k++; continue; }
    if (!/[\p{L}\p{Nd}]/u.test(c)) continue;
    // Plain text the character isn't: it was left out (or deleted), so the character goes to the slot after it.
    while (typeof rest[k] === 'string' && rest[k] !== c) k++;
    const slot = rest[k];
    if (typeof slot === 'string') { k++; continue; }
    if (!/[\p{L}\p{Nd}]/u.test(c)) continue;
    out += c;
    if (slot && slot.take.test(c)) k++;
  }
  return out;
}

/** typed (letters and digits) laid into the mask: each character goes in the next slot it fits (others are dropped),
    plain text shows between them, and the text stops after the last character placed. Returns the text and where each
    placed character ends in it, for putting the caret back. */
export function applyMask(slots: Slot[], typed: string): { text: string; ends: number[]; starts: number[] } {
  const chars = Array.from(typed);
  let text = '', pending = '', i = 0;
  const ends: number[] = [], starts: number[] = [];
  for (const slot of slots) {
    if (typeof slot === 'string') { pending += slot; continue; }
    while (i < chars.length && !slot.take.test(chars[i] ?? '')) i++;
    const c = chars[i];
    if (c === undefined) break;
    text += pending;
    starts.push(text.length);
    text += slot.upper ? c.toUpperCase() : c;   // may be two units: an astral letter, or ß as SS
    pending = '';
    ends.push(text.length);
    i++;
  }
  return { text, ends, starts };
}

/** Whether the mask takes only digits, for a number keyboard on phones. */
export const digitsOnly = (slots: Slot[]): boolean => slots.every((x) => typeof x === 'string' || x === SLOTS['9']);

/** Whether the character at index i of masked text is the mask's plain text (not something typed). */
export function isPlain(slots: Slot[], text: string, i: number): boolean {
  const { ends, starts } = applyMask(slots, unmask(slots, text));
  return i >= 0 && i < text.length && !starts.some((s, k) => i >= s && i < (ends[k] ?? s));
}
