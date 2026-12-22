---
"@diki-stwn/serupa-ds": patch
---

- Fixed: a Menu, Popover, Tooltip, HoverCard, Tour step or picker opened from something in the page now scrolls with it in the same frame on phones. Safari on iPhone (and every iPhone browser) moved it a frame late, so it wobbled against its button while the page scrolled. On a touch screen it is placed in the page now; with a mouse, and in a box that scrolls up and down, a fixed bar or another layer, it is still placed against the screen.
