---
"@diki-stwn/serupa-ds": patch
---

A Field's label and error now reach every part of the controls drawn as a group:

- **DateRangePicker**: the Field's label now names the range's group ("Stay"). Before, the start field's own name ("Start date") hid the label, so no one heard it. Its own `aria-label` or `aria-labelledby` still wins.
- **DateField**, **SignaturePad**, **TransferList** and **CheckboxGroup**: each part marked invalid now points at the message that says why (`aria-errormessage`). Before, only the group knew the message, and a group can't carry it.
