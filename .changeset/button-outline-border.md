---
"@diki-stwn/serupa-ds": minor
---

- Changed (Button): an outline button's edge is now `border`, the edge a field beside it has (zinc-500 at 32% in light and 52% in dark), instead of the fainter `separator` (20% and 28%), so it reads as a control rather than a hairline. `--button-outline-border` is unchanged as the way to override it; in the design-tool tokens its entry is renamed from `button.color.outline-separator` to `button.color.outline-border` to match its value. A disabled outline button keeps its `separator` edge.
