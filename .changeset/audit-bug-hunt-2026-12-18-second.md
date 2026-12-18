---
"@diki-stwn/serupa-ds": patch
---

- Fixed (CascadeSelect): a form reset takes away the required marking; closing a controlled one puts focus back on its button; reopening focuses the column that holds the value; keys with Alt, Ctrl or Meta are left to the browser; Arrow Up from the top wraps to the last enabled option; Escape on the Back button closes the panel; the panel takes its name from `aria-labelledby` when given; a disabled button looks disabled.
- Fixed (CommandPalette): typing a new search starts again from the first command; keys with a modifier are left to the browser; a search with only disabled matches says "0 commands" instead of nothing; long descriptions wrap instead of being cut off.
- Fixed (MentionInput): names with accents, digits, `_` or `-` are matched while typing; Shift, Alt, Ctrl or Meta with the arrows, Enter or Tab no longer picks a suggestion; a click inside the field no longer closes the list.
- Fixed (Menubar): a disabled item is never opened on arrival or kept open; Shift+Tab from an open menu goes back to its bar item.
- Fixed (PeriodPicker): opening focuses the selected period (or the current one); a form reset takes away the required marking; closing a controlled one puts focus back on its button.
- Fixed (TransferList, SignaturePad): a form reset takes away the required marking.
- Fixed (Menu, MentionInput): an open list is never wider than a narrow screen.
