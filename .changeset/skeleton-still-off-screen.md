---
"@diki-stwn/serupa-ds": patch
---

- Fixed (Skeleton): its shine stops while it's off screen, and so does that of the placeholder rows of DataGrid, Table and every other component that draws them. Twenty placeholders below the fold made a phone redo the page on every frame it scrolled.
- Fixed (DataGrid): a plain cell is no longer positioned, so a long grid gives the browser far fewer layers to go through as the page scrolls.
