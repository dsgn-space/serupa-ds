---
"@diki-stwn/serupa-ds": patch
---

Fixes from the fifth audit and the bug hunt, in the page scripts and the testing helpers:

- `theme.js`: `set()` with nothing new no longer calls `onChange`; `set({ brand: '' })` or `set({ mode: '' })` puts back the page's own; it runs where `matchMedia` is missing.
- `debug.js`: picking the empty brand or mode in its Theme panel puts back the page's own, and it measures colors before `<body>` exists.
- `@diki-stwn/serupa-ds/testing`: `calendar()` reads every month a RangeCalendar shows, so `days()`, `selected()` and `pick()` reach the second month of `months={2}`.
