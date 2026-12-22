---
"@diki-stwn/serupa-ds": patch
---

SplitButton: two solid halves (primary, destructive) now stand 1px apart, a see-through cut that shows the page behind, instead of a 2px gap. `--split-button-gap` sets its width (now 1px), and `--split-button-divider` draws a line in the halves' text color there if you want one (none by default). Disabled, the halves join with one border line the same color as their edge. ButtonGroup and ToggleGroup: outline and disabled buttons side by side share one line, the edge's color all the way to the corners, at rest, hovered and held, in every theme; the corners where the line meets the top and bottom edges no longer look darker.
