---
"@diki-stwn/serupa-ds": patch
---

- Fixed (DescriptionList): in a box that takes its content's width (centered in a grid, a floating panel), the list no longer collapses and breaks its words a letter a line. `split` and `stacked` are as wide as their words, and `inline` asks for 192px.
- Fixed (Timeline): a horizontal timeline with `stackWhenNarrow` in such a box no longer collapses to nothing.
- Fixed (ChatComposer): beside wide `actions` on a phone, the field keeps at least 160px to type in, and the actions go under it.
- Fixed (Landing): on a phone, "Sign in" moves into the menu, so the "Start free trial" button is no longer cut off at the edge of the bar.
