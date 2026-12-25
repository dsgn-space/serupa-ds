---
"@diki-stwn/serupa-ds": patch
---

- **Field**: clicking the label of a CascadeSelect, PeriodPicker or Combobox now focuses the control and keeps its popup shut, as a Select's label does. Before, the click opened the popup.
- **TransferList**: a form around the list now gets only the chosen values under the list's `name`. Before, it also got each box ticked to move, under a made-up name.
