// A part that fills on hover shows it's held down too (GR385): rows, tabs, days, page buttons, the small buttons in
// fields and lists. Hover is only for a pointer that hovers, so on a touch screen the held fill is the only sign a
// press landed. The same goes for what answers a pointer with its text, underline or outline (links, swatches): the page
// turns the phone's own tap highlight off (base.css). This fails a component stylesheet where a selector's :hover sets
// one of those and no rule for the same selector has :active.
//   node tools/test/held-states.mjs
// EXEMPT holds the ones that show a press another way, or aren't pressed at all, each with why. GAPS holds the
// ones still to do, and only shrinks.
import fs from 'node:fs';
import path from 'node:path';
import { PROJECT, done, report } from './lib.mjs';

const EXEMPT = {
  'Calendar .srp-calendar__day:where([data-outside])': 'keeps its own text color under the pointer; a held day keeps its fill',
  'Calendar .srp-calendar__day:where([data-today])': 'keeps its own text color under the pointer; a held day keeps its fill',
  'Calendar .srp-calendar__period:where([data-today])': 'keeps its own text color under the pointer; a held one keeps its fill',
  'Link .srp-link--neutral': 'keeps the color of the text around it under the pointer; every Link has the held underline',
  'SegmentedControl .srp-segmented__item:where([data-selected])': 'the selected segment keeps its own text color; the plain one has the held text color',
  'TableOfContents .srp-toc--rail': 'the rail opens its panel under the pointer and is not pressed itself; its links have a held color',
  'Calendar .srp-calendar__day:where([data-selected])': 'the chosen day keeps its primary fill; a held day keeps its fill',
  'Calendar .srp-calendar__period:where([data-selected])': 'the chosen month or year keeps its primary fill, as the chosen day does; a held one keeps its fill',
  // Diki, 2026-12-26: a fill that is already there under the pointer doesn't change again when it's held.
  'Calendar button.srp-calendar__heading': 'keeps the fill it has under the pointer, as a held day does',
  'Calendar .srp-calendar__period': 'keeps the fill it has under the pointer, as a held day does',
  'Calendar .srp-calendar__day--in-range': 'keeps the fill it has under the pointer, as a held day does',
  'Calendar .srp-calendar__preset': 'keeps the fill it has under the pointer, as a held day does',
};
const GAPS = {};

const DIR = path.join(PROJECT, 'src', 'components');
// A part is its classes and any state attributes on it (.srp-calendar__day:where([data-selected]), ADR-0025: wrapped in :where() so the state adds no weight, as the old modifier class did).
const HOVER = /(?:^|[\s,{(>])((?:[a-z]+)?(?:\.srp-[a-z0-9_-]+)+(?:\[data-[a-z-]+\]|:where\(\[data-[a-z-]+\]\))*):hover[^{]*\{([^{}]*)\}/gm;
const SHOWS = /(?:^|[\s;{])(?:background(?:-color)?|color|text-decoration(?:-color|-line)?|outline|opacity)\s*:/;
const missing = new Set();
for (const name of fs.readdirSync(DIR).sort()) {
  const file = path.join(DIR, name, `${name}.css`);
  if (!fs.existsSync(file)) continue;
  const css = fs.readFileSync(file, 'utf8');
  for (const m of css.matchAll(HOVER)) {
    if (!SHOWS.test(m[2])) continue;
    const sel = m[1], esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const held = new RegExp(`${esc}(?:[^\\s{,]*:active|:is\\([^)]*:active)`).test(css);
    if (!held) missing.add(`${name} ${sel}`);
  }
  // A list's option that the pointer highlights with data-active (Combobox, TimePicker, MentionInput…) fills on hover
  // the same way, without :hover in the selector: it needs the held fill too. Combobox and CascadeSelect had it;
  // TimePicker, PhoneInput and MentionInput options didn't.
  for (const m of css.matchAll(/(?:^|[\s,{(>])((?:\.srp-[a-z0-9_-]+)+):where\(\[data-active\]\)\s*\{([^{}]*)\}/gm)) {
    if (!/background(?:-color)?\s*:/.test(m[2])) continue;
    const sel = m[1], esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!new RegExp(`${esc}(?:[^\\s{,]*:active|:is\\([^)]*:active)`).test(css)) missing.add(`${name} ${sel}`);
  }
}
const left = [...missing].filter((k) => !EXEMPT[k] && !GAPS[k]);

done(report('Held states', [
  { name: 'every part that answers a pointer shows it\'s held down too (:active)', ok: left.length === 0,
    detail: `${left.join(', ')}: give it an :active fill one step past its hover (a …-bg-pressed component token), or the look its text or outline has on hover, or, if it shows a press another way, list it in EXEMPT in tools/test/held-states.mjs with why` },
  ...Object.keys(EXEMPT).filter((k) => !missing.has(k)).map((k) => ({ name: `${k} is still exempt`, ok: false, detail: 'it has a held state now, or is gone: take it out of EXEMPT in tools/test/held-states.mjs' })),
  ...Object.keys(GAPS).filter((k) => !missing.has(k)).map((k) => ({ name: `${k} still has no held state`, ok: false, detail: 'it has one now: take it out of GAPS in tools/test/held-states.mjs' })),
]));
