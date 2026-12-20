---
"@diki-stwn/serupa-ds": minor
---

- Fixed (Button): a secondary button held down no longer turns gray after its tinted hover. Its held fill now lays `accent-subtle` over the hover tint again, a deeper step of the same color; destructive secondary, outline and ghost do the same with `danger-subtle`. The `--button-…-bg-pressed` tokens keep their names; only their defaults change, from `fill-secondary` to the tint.
- Changed (Button): an outline button's edge now reads `border-subtle`, the token for a quiet edge at rest, instead of `separator`. Both have the same value, so nothing looks different. `--button-outline-border` is still the way to override it; in the design-tool tokens its entry is renamed from `button.color.outline-separator` to `button.color.outline-border-subtle` to match.
