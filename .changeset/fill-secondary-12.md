---
"@diki-stwn/serupa-ds": minor
---

- Changed (tokens): `fill-secondary` is zinc-500 at 12% in light (was 8%), between zinc-100 and zinc-200 on white, so quiet fills hold their shape on a white page: Avatar's fallback and AvatarGroup, the gray Badge and IconTile, SegmentedControl, Slider and Progress tracks, read-only and disabled fields, and the hover layer on every neutral item. Dark (28%) and more contrast are unchanged; pressed (`fill`, 20%) stays a clear step past hover.
- Changed (Table): a striped table shades every other row with `fill-tertiary` (new token `--table-row-bg-striped`), a step under the hover shade, so a subtle status Badge in a striped row keeps 4:1 or more on its tint. Hover is still `fill-secondary`.
