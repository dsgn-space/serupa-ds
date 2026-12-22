---
"@diki-stwn/serupa-ds": patch
---

- Fixed: on phones, a Combobox's list, Menu, Popover, Tooltip or picker opened from something in a card that clips, or in a box that scrolls sideways, now moves with it in the same frame as the page scrolls. It still wobbled against its field there on iPhone.
- Fixed: a list or other layer hides while a sticky header or bottom bar covers the field or button it belongs to, and comes back with it. It stayed on screen with nothing above it. A layer with focus inside, such as a Popover being typed in, stays.
