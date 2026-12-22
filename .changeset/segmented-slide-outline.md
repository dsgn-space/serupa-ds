---
"@diki-stwn/serupa-ds": patch
---

SegmentedControl: the selection looks the same while it slides as at rest, in every browser. It used to be redrawn for the slide from separate layers with a drop-shadow, so its outline turned into a darker gray ring and its shadow changed until it landed, most visibly in Safari on a phone. It now slides as itself, moving by `translate` (and `width` between segments of different widths), so its border, fill and shadow never change.
