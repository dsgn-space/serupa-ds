---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** SegmentedControl's `--segmented-control-press-scale` token is removed, and a held segment never shrinks. A press shows as the held wash only (`--segmented-control-layer-pressed`), as it already did by default.
- **Migration:** remove any `--segmented-control-press-scale` you set. Nothing replaces it.
