---
'@diki-stwn/serupa-ds': patch
---

Fixes from Gemini's overnight audits, bug hunt and site reviews of 31 December and 1 January.

- **Loading says it's busy:** 28 patterns now put `aria-busy` on their main while `loading`, as the other patterns do, and Dashboard stops saying busy once `loadFailed` is set. A new check runs every pattern's Loading and LoadFailed stories, so a new pattern that leaves it out fails. `onRetry` takes a function that returns a promise in the 13 patterns that typed it narrower.
- **Nothing said after it's gone:** LoadMore says "More loaded", and ExpenseReport "Draft saved", only while they're still on the page.
- **Zero isn't full:** Dashboard's goal of 0 says "0 of 0 done", not "0 of 100", and storage at 0 of 0 isn't "almost full". DataExport's parts that arrive as loading ends start chosen.
- **Names:** Divider adds no `aria-label` beside your `aria-labelledby`, and a label of only spaces is no label. A closed Popover with a title no longer points `aria-labelledby` at a title that isn't there.
- **Long words at 320px:** a Kbd key, AccountSecurity's delete row at 200% zoom, an Agenda session title, an Article author and a CourseOverview teacher wrap rather than make the page scroll sideways.
- **Faster:** Appointment and Booking make each date and list formatter once per locale; CourseOverview counts done lessons by lookup.
- **Docs:** about 60 links to the components and patterns the guides name; File browser points at List's `ListVirtualItems`; Prose's example imports `bundle.css`; Error pages says `npx serupa-add ErrorPages`; a few words fixed.
