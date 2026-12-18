---
"@diki-stwn/serupa-ds": patch
---

- Fixed (CascadeSelect, PeriodPicker): Ctrl or Meta with Arrow Down or Arrow Up is left to the browser (Alt+Arrow Down still opens, as a combobox's), and inside a disabled fieldset the button looks disabled.
- Fixed (CascadeSelect): a form reset takes away the required marking; closing a controlled one puts focus back on its button; reopening focuses the column that holds the value; keys with Alt, Ctrl or Meta are left to the browser; Arrow Up from the top wraps to the last enabled option; Escape on the Back button closes the panel; the panel takes its name from `aria-labelledby` when given; a disabled button looks disabled.
- Fixed (CommandPalette): typing a new search starts again from the first command; keys with a modifier are left to the browser; a search with only disabled matches says "0 commands" instead of nothing; long descriptions wrap instead of being cut off.
- Fixed (MentionInput): names with accents, digits, `_` or `-` are matched while typing; Shift, Alt, Ctrl or Meta with the arrows, Enter or Tab no longer picks a suggestion; a click inside the field no longer closes the list.
- Fixed (Menubar): a disabled item is never opened on arrival or kept open; Shift+Tab from an open menu goes back to its bar item.
- Fixed (PeriodPicker): opening focuses the selected period (or the current one); a form reset takes away the required marking, and after the unit changes it goes back to the default in the new unit; closing a controlled one puts focus back on its button.
- Fixed (TransferList, SignaturePad): a form reset takes away the required marking.
- Fixed (Menu, MentionInput): an open list is never wider than a narrow screen.
- Fixed (FilterBar): at 320px with text at 200%, a filter's editor fits inside its popover.
- Fixed (ImageCropper): a new `aspect` on a loaded picture calls `onCropChange` with the reshaped crop; with `maxZoom` 1 the zoom slider is off, as both buttons are; a picture that can't be loaded is said in a status.
- Fixed (SignaturePad): a stroke still drawing as the pad turns disabled or read-only is dropped, not signed; a typed name too long for the box is set smaller, on the pad and in the signature's SVG, so all of it shows.
- Fixed (SplitButton): disabled, its menu stays closed, whatever `open` or `defaultOpen` say, and one open as it turns disabled closes.
