---
"@diki-stwn/serupa-ds": major
---

- Changed (components): every component's brand fill, brand text and text on the brand fill now reads `--accent`, `--fg-accent` and `--fg-on-accent`, and the info fills read `--info`. These hold the same values as `--bg-brand`, `--fg-brand`, `--fg-on-brand` and `--bg-info`, so nothing looks different. A component token you set still wins.
- Fixed (tokens): in more contrast, `--accent` now takes `--bg-brand`'s deeper shade, so `--fg-on-accent` keeps 7:1 on it (it was 3:1 in dark).
- Changed (tokens): `tint`, `fg-tint` and `fg-on-tint`, added earlier in 21.0.0, are now `accent`, `fg-accent` and `fg-on-accent`, as CSS's `accent-color` and SwiftUI's `accentColor` name it. "Tint" also means a lighter mix of a color, which the docs use for subtle fills. **Migration:** read `--accent`, `--fg-accent` and `--fg-on-accent` (and the `bg-accent`, `text-fg-accent` and other utility classes) where you used the `tint` names; `serupa-migrate` does not need to, since 20.x never had them.
