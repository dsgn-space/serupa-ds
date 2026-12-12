---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** `--bg-overlay`, `--bg-overlay-hover` and `--bg-overlay-pressed` are removed, with their utility classes (`bg-bg-overlay` and the rest). Menus, popovers, listboxes, dialogs, drawers and toasts sit on `--bg-raised`, the surface cards use: white in light, `zinc-900` in dark (was `zinc-800` for what floats). What floats is told apart by its `border-raised` edge and its shadow. With more contrast, `--bg-raised` is `zinc-800` in dark, hover `zinc-700` and pressed `zinc-600`. An elevated Card and a scrolled sticky Navbar lift by their shadow alone in dark.
- Changed (components): text selection reads `--accent-subtle` (was `--bg-selected`).

**Migration:** run `npx serupa-migrate src --write`: it now renames `--surface-raised` and its states to `--bg-raised` and its states. Where you read `--bg-overlay` (added earlier in 21.0.0), read `--bg-raised`, and use `bg-bg-raised` for `bg-bg-overlay`. A surface of your own that relied on floating surfaces being lighter in dark needs a `border-raised` edge or a shadow.
