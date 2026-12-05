---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** Changed (Field): an error takes the hint's place instead of showing under it, so an invalid field has one message under the control, not the hint and then the error. The control's `aria-describedby` names the error alone while it shows, and the hint comes back once the error is gone. This reaches every control in a Field (Input, PasswordInput, Textarea, Select, Combobox, the pickers, RadioGroup and the rest), the browser's own constraint messages and FormErrors messages included. "Checking…" takes the hint's place too, while it shows; a warning still shows under the hint.
- **Breaking.** Changed (FieldList): the list's `error` takes its `hint`'s place the same way.

**Migration:** nothing to rename. Read each error your forms pass next to its field's hint, and make the error say again what the hint asked for, since the hint is hidden while it shows: with the hint "12 characters or more", write "Use 12 characters or more", not "Too short". For a control with `pattern`, give it a `title` with the format, which the browser adds to its message.
