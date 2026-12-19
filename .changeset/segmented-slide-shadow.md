---
"@diki-stwn/serupa-ds": patch
---

SegmentedControl: the selection keeps its shadow while it slides. It used to slide with a much fainter shadow and get its real one only once it landed, so the shadow seemed to pop in after the move. Brand-tinted shadows (`data-shadow="brand"`) and a custom `--segmented-control-indicator-shadow` carry through the slide too.
