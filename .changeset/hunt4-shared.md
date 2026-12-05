---
"@diki-stwn/serupa-ds": patch
---

Fixes from the bug hunt in the shared code:

- Form reads a Combobox `multiple` or a TransferList as a list whether none, one or more are chosen: one choice was a string and none left the key out, so a schema asking for an array failed.
- A press on a field's box (its padding, icon or count) focuses the field inside a focusable panel too, such as a tab panel or a popover, instead of the panel.
- A cut file name in Attachment or FileUpload takes its own tab stop inside a focusable panel, so its full name can be reached from the keyboard.
- Right-to-left labels isolate names in any left-to-right script (Cyrillic, Greek, Chinese and the rest), not only Latin, and left-to-right labels isolate right-to-left scripts beyond the first Unicode plane.
- When DatePicker's or DateRangePicker's calendar can't load (offline, or an old chunk after a deploy), the popup opens without it instead of crashing the app, and the next open tries again.
