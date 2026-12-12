---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** Components no longer use `--fg-muted`. Text a person reads (descriptions, hints, captions, times, counts, headers, the Select, CascadeSelect, PeriodPicker and InlineEdit placeholders, the + of a key combination, breadcrumb separators) takes `--fg-secondary`, which is see-through and keeps 4.5:1 on every surface, a hovered, selected or pressed row included. Native input and textarea placeholders, chevrons, field icons, grips, handles and other marks that aren't text take `--fg-tertiary` (3:1 or more). 151 component tokens in 90 components; the patterns' `text-fg-muted` classes are now `text-fg-secondary`. In your own CSS, use `--fg-secondary` for text and `--fg-tertiary` for placeholders and icons.
- **Breaking.** Removed five component tokens that made gray text darker on a shaded row, since `--fg-secondary` adapts on its own: `--list-text-muted-shaded`, `--table-text-muted-shaded`, `--card-text-muted-pressed`, `--stepper-indicator-text-shaded` and `--inline-edit-text-muted-shaded`. Delete any override of them.

**Migration:** if you set `--fg-muted` in a scope to recolor a component's gray text, set `--fg-secondary` (text) or `--fg-tertiary` (icons and placeholders) instead, and delete overrides of the five removed tokens. In your own markup, use `text-fg-secondary` for text and `text-fg-tertiary` for icons.
