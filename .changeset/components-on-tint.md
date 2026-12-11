---
"@diki-stwn/serupa-ds": patch
---

- Changed (components): every component's brand fill, brand text and text on the brand fill now reads `--tint`, `--fg-tint` and `--fg-on-tint`, and the info fills read `--info`. These hold the same values as `--bg-brand`, `--fg-brand`, `--fg-on-brand` and `--bg-info`, so nothing looks different. A component token you set still wins.
- Fixed (tokens): in more contrast, `--tint` now takes `--bg-brand`'s deeper shade, so `--fg-on-tint` keeps 7:1 on it (it was 3:1 in dark).
