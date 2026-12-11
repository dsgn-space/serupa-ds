---
"@diki-stwn/serupa-ds": minor
---

- Added (tokens): the Apple-style colors that 21.0.0 moves every component onto, beside the names they replace.
  - Fills, all zinc-500 see-through so they suit any surface: `fill` (20% light, 52% dark: tracks and the pressed layer), `fill-secondary` (8%, 28%: the hover layer and quiet fills) `fill-tertiary` (4%, 16%: large quiet areas such as table headers) and `fill-quaternary` (white, 16%: fields and boxes).
  - Lines: `separator` (20%, 28%) and `separator-strong` (32%, 52%).
  - Text: `fg-tertiary` (zinc-900 at 52%, zinc-50 at 44%) for placeholders, hints and icons.
  - Brand: `accent`, `fg-accent` and `fg-on-accent`, each brand's own color as a fill, as text and edges, and the text on it.
  - Status fills: `danger`, `success`, `warning` and `info`.
  - 17 system colors, one per brand hue (`red` to `rose`), each a fill that white text (dark text on `yellow`) passes 4.5:1 on in both modes. Chart and the colored Badges will pick from them.
  - Every one has a "more contrast" value: lines, fills and secondary text a step stronger, colors a shade darker in light.
- Changed (tokens): `fg-secondary` is zinc-900 at 76% in light and zinc-50 at 72% in dark (about zinc-600 and zinc-400 over the page; dark was zinc-300), so it holds 4.5:1 on the control fills too, and `fg-inverse` is zinc-50 in light (was white).
