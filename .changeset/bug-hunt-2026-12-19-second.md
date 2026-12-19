---
"@diki-stwn/serupa-ds": patch
---

Fixes from the second bug hunt of 19 December:

- Form: a draft never keeps a card field whose `autoComplete` has a section or billing prefix (`section-billing cc-number`). A reset stops the draft about to be saved, and `onSubmit` that resets the form leaves it clean. The summary stays while the schema's messages show, whatever `setErrors` or `message` say. With two failed forms, the title keeps "Error:" until both are fixed. A new `draft` key loads that key's draft.
- FieldList: quick clicks never pass `max` or `min`; Add skips a disabled field; controlled, a change the app turns down leaves each row its own fields.
- Chat: a reply with `own`, `author` and `hideAuthor` names the author; `thinking` with `false` or `[]` says "Thinking…"; the "new messages" button goes once they're gone; a quick second send sends nothing; a failed "Load earlier messages", a version the app didn't switch to and an approval left pending move or say nothing later.
- Table: `aria-rowcount` counts a foot row added later; a column at its limit reports no width change; a row link finds its cell inside a fragment; "Select all" moves focus only from the bar.
- Patterns: JobApplication sends once on a double click and its summary drops a fixed link; Messages sends a retry once and clears the message box for another person.
