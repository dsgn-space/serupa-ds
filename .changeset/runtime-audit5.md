---
"@diki-stwn/serupa-ds": patch
---

Fixes from the fifth audit and the bug hunt, in component runtime:

- Popovers, menus and other anchored layers inside a shadow root stay open when you click or focus inside them, and close when focus leaves.
- `SerupaProvider` no longer remounts its children when `size` is set or unset, and an unknown inner `locale` keeps the outer one.
- `SignaturePad` no longer loops on an empty drawing or a blank name, and a cancelled pointer drops the stroke.
- A drag started while another is running stops the first one; edge scrolling with no edge does nothing.
- `Form`: a pending recheck is cleared before a new one, reset handlers you pass still run, and discarding a draft clears its issues.
- `Field` no longer puts the control's id on its fieldset too.
- `DateField` says the day is missing when only the year is typed, calls your `onBlur`, and shows its message after a press that is let go outside it.
- `FileUpload` with an empty `accept`, `*` or `*/*` accepts every file.
- `Chart` axes handle infinite, NaN and very small ranges; byte formatting keeps `minimumFractionDigits`.
- Dates: years before 100 stay as given, and Buddhist, ROC and Persian calendar years are read in their own calendar.
- Masks count emoji as one character and skip literals while unmasking.
- `Combobox` with `freeText` marks the option whose label matches; a `Menu` link item whose click is prevented keeps the menu open; `Slider` calls your `onPointerUp`; `TimeZonePicker` with `zones={[]}` offers none; `Calendar` ignores an invalid `defaultMonth`.
