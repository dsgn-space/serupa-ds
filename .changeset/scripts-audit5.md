---
"@diki-stwn/serupa-ds": patch
---

Fixes from the fifth audit and the bug hunt, in the page scripts and the testing helpers:

- `theme.js`: `set()` with nothing new no longer calls `onChange`; `set({ brand: '' })` or `set({ mode: '' })` puts back the page's own; it runs where `matchMedia` is missing.
- `debug.js`: picking the empty brand or mode in its Theme panel puts back the page's own, and it measures colors before `<body>` exists.
- `@diki-stwn/serupa-ds/testing`: `calendar()` reads every month a RangeCalendar shows, so `days()`, `selected()` and `pick()` reach the second month of `months={2}`.

The patterns (Account security, Approvals, Checkout, Password reset, Product compare, Profile, Sign agreement, Timesheet) send each request once: a second press before the first answers does nothing. Profile keeps what you type while it saves, and Product compare's Add to cart shows it's busy.
