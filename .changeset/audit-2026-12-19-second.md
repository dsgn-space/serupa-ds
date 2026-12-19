---
"@diki-stwn/serupa-ds": patch
---

Fixes from the later audits of 19 December:

- Form: resetting a form inside a portal (a Dialog's) leaves the outer form's messages alone, and a reset stops a check of the old values from showing its message after it.
- Checkout: a promo code checked while the order was placed doesn't change the placed order; Apply waits while the order is placed; an applied code takes focus to its Remove button.
- ContextualHelp: an `aria-label` you give names the panel.
- Input: a disabled Input disables its actions, even one given `disabled={false}`.
- ScrollArea, and every box that uses its check: content clipped along an axis that can't scroll no longer makes the box a focusable region. With `orientation="both"`, `fade` covers the top and bottom edges (documented).
- BottomNav: a badge over its max is described by the full count ("120", not "99+ 120"), and the list keeps its list role in Safari.
- MaskedValue: `start` and `end` count characters people see, so a flag or an accented letter is never cut.
- ApiKeys: a key created after its dialog closed doesn't show its secret in the next dialog.
- Arabic: "copy code" uses the same word for code as the rest of the pack, zero is written in the digits the other numbers use, and the Kanban announcements use the Arabic comma.
- FieldList: its guide says to use a Table or DataGrid past a few dozen rows.
