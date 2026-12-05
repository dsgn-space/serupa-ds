---
"@diki-stwn/serupa-ds": patch
---

Fixes from the fourth bug hunt, third round:

- Kanban: Escape after moving a picked-up card to another column puts it back with focus still on it, instead of on the page.
- Field: when an `error` you passed goes away, the browser's own message is read again, so a value fixed meanwhile shows no stale message.
