---
"@diki-stwn/serupa-ds": minor
---

ButtonGroup and SplitButton: the lines between attached buttons stay steady.

- ButtonGroup: the line between attached outline buttons no longer darkens when one is hovered or held, and in dark themes it's no longer brighter than the group's outer edge. A hovered or held button's fill stays inside its border, and two neighbours draw their shared line once instead of twice. ToggleGroup and Toolbar groups get the same fix; an on toggle and a destructive button keep their colored edge all round.
- ButtonGroup: a hovered primary button no longer comes in front of its neighbour, so the edge between two attached primary buttons stays in sight.
- SplitButton: two primary halves now stand a 2px gap apart that shows the page behind (new token `--split-button-gap`), instead of a line drawn in their text color. `--split-button-divider` now defaults to 0; set it to draw the line again.
