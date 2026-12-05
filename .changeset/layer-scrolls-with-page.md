---
"@diki-stwn/serupa-ds": patch
---

- Fixed: a Menu, Popover, Tooltip, HoverCard, Tour step or picker opened from something in the page now scrolls with it in the same frame on phones. Safari on iPhone (and every iPhone browser) moved it a frame late, so it wobbled against its button while the page scrolled. It is placed in the page now; one in a scrolling box, a fixed bar or another layer is still placed against the screen and follows that box.
