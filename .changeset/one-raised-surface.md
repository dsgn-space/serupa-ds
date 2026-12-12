---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** One raised surface. Cards, panels and bars now sit on the same surface as menus, popovers, dialogs, drawers and toasts: `--bg-raised` is `zinc-800` in dark (was `zinc-900`), with `--bg-raised-hover` at `zinc-700` and `--bg-raised-pressed` at `zinc-600`. Light is unchanged (white). With more contrast, dark keeps the darker `zinc-900` so text stays at its stronger ratios. Components read `--bg-raised` where they read `--bg-overlay`; what floats is told apart by its `border-raised` edge and its shadow, as on Apple's platforms. An elevated Card and a sticky Navbar that has scrolled lift by their shadow, not a lighter fill. `--bg-overlay` and its states stay for now, with the same values as `--bg-raised`.
- Changed (components): a primary subtle Badge and text selection read `--accent-subtle` (was `--bg-brand-subtle` and `--bg-selected`), so they pick up whatever is behind them.

**Migration:** read `--bg-raised`, `--bg-raised-hover` and `--bg-raised-pressed` (and the `bg-bg-raised` class) where you read the `bg-overlay` names. In dark, a card of your own on `bg-raised` is a step lighter; if it sat on a `bg-raised` panel and relied on the difference, give it a `border` edge or a shadow.
