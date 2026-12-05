---
"@diki-stwn/serupa-ds": patch
---

Surfaces in dark, and docs that had drifted from the code.

- Every pattern's top bar is `bg-raised`, as Navbar draws it. 41 patterns left it unfilled, so in dark the bar came and went from one page to the next. A new check renders every pattern and holds the bar to it.
- EventCalendar fills its days and its hours box with `bg-raised`; the toolbar, the weekday names and the agenda sit on the page. Filled whole, it was a slab a step above the page in dark with the toolbar flush to its edge. `--event-calendar-bg` now sets the days and the hours box. Its README and CSS notes say today's date is marked by color and an underline, as it is, not by weight.
- Foundations no longer describes serupa-brand's `--corners` and `--motion`, removed in 19.0.0. A check now fails when a doc describes a flag a bin refuses as removed.
- Foundations and the conformance report give the resting field border's floor the tokens give since the backgrounds were restacked: 1.40:1 in light and 1.38:1 in dark. A check keeps the two in step with the tokens.
