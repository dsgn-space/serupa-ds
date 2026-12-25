---
"@diki-stwn/serupa-ds": minor
---

Fix 18 bugs found by a bug hunt across components A to M:

- AppShell: a `sidebar`, `footer` or `bottomNav` given as `false` or `''` (left out on a condition) draws no empty wrapper or footer landmark.
- BottomNav: links inside a Fragment each get their own list item and column.
- Card: with `href`, a CardHeader inside a Fragment still makes its title the link.
- Avatar: initials follow the locale's capitals (Turkish "ilkay" is "İ"); `initials(name, locale)` takes the locale as an optional second argument.
- Checkbox: a controlled indeterminate box keeps its dash when the parent turns a click down.
- CommandPalette: a label with a word that starts with the query ranks above one that only has it inside a word, even when it also appears inside a word earlier.
- ChatDivider: a date-only string ("2026-01-05") names that day west of UTC too.
- DataGrid: keys in the no-rows `message` stay its own; Page Up on a header stays on the header; characters typed with AltGr start an edit.
- FormattedDate: a range from a moment to a "yyyy-mm-dd" day ends on that day in any time zone; a range of days that ends at a moment ends on that moment's day in the `timeZone` given.
- FormattedNumber: with `animate`, a currency symbol before the number isn't marked as changed when the number grows a digit.
- HoverCard: a card disabled while open doesn't come back by itself when it's enabled again.
- ImageCropper: pressing Zoom in or Zoom out to its limit moves focus to the other button instead of dropping it.
- InlineEdit: disabled or made read-only mid-edit, the edit ends and doesn't reopen; with `editing` controlled, leaving the field saves again after an earlier save.
- Menu: a `shortcut` given as keys gives aria-keyshortcuts the keys' real names ("Backspace", "Space").
