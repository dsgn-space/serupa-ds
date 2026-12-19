---
"@diki-stwn/serupa-ds": minor
---

- Changed (Button): an outline button's edge is now `border`, the edge a field beside it has (zinc-500 at 32% in light and 52% in dark), instead of the fainter `separator` (20% and 28%), so it reads as a control rather than a hairline. `--button-outline-border` is unchanged as the way to override it; in the design-tool tokens its entry is renamed from `button.color.outline-separator` to `button.color.outline-border` to match its value. A disabled outline button keeps its `separator` edge.
- Fixed (Button): a secondary button held down no longer turns gray after its tinted hover. Its held fill now lays `accent-subtle` over the hover tint again, a deeper step of the same color; destructive secondary, outline and ghost do the same with `danger-subtle`. The `--button-…-bg-pressed` tokens keep their names; only their defaults change, from `fill-secondary` to the tint.
