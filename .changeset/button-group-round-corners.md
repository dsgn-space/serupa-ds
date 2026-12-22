---
"@diki-stwn/serupa-ds": patch
---

ButtonGroup, ToggleGroup and SplitButton: the rounded corners of attached outline and disabled buttons keep an even border all the way round the curve again, rather than looking cut off, and neither a faint shadow nor a hairline of the page shows beside the line between two of them, at any pixel density. In Firefox, which can't yet clip a background to a border's shape, a hovered or held button's own lines darken a little, as a lone outline button's do.
