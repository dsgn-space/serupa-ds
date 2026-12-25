---
"@diki-stwn/serupa-ds": patch
---

Fixes from Gemini's 24 December audits, bug hunts and site review, each kind fixed everywhere it occurs:

- TypeToConfirm: a phrase of only spaces no longer unlocks the button with nothing typed, and resetting a form inside a dialog clears what was typed.
- Quick presses count each time: Rating (clearable), ToggleGroup, Splitter's arrows and Enter, List and TagGroup selection.
- Rating: disabled under the pointer drops the hover preview; a value above a shrinking `max` reads as the max; disabled and read-only together is a disabled rating.
- ToggleGroup: pressing the one that's on in a required single group no longer tells that button it turned off; a disabled group has `aria-disabled`.
- Splitter: collapsing the first pane after focus left it for the page no longer pulls focus to the handle.
- Tooltip: empty `content` shows nothing and points at nothing.
- CopyButton: an icon-only button keeps the `aria-label` it's given.
- Field: a group keeps its own `aria-describedby`, and an error no longer puts `aria-invalid` on a plain wrapper around the choices.
- ErrorSummary: one in a hidden step takes focus when the step opens (MultiStepForm's later step that fails its check).
- FormErrors: fields mounting no longer draw every field again (a thousand fields took seconds), and Form no longer copies its list of fields as each one mounts.
- AuthCard, Poll, Quiz, SessionTimeout, WriteReview, EventRegistration: an answer that comes after Back, Keep my vote or Sign out changes nothing; Quiz and Sign out act once on a double press; a poll that closes shows its results; a waiting list follows the event filling up.
- Docs: Checkbox's props table, imports in Field, Menu, Textarea and Badge examples, Menu's Space and children, Table's loading label, and hint sizes in Foundations.
