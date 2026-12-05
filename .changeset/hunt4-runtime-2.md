---
"@diki-stwn/serupa-ds": patch
---

Fixes from the fourth bug hunt, second round:

- PhoneInput: a letter or sign typed among the digits is dropped and the caret stays where it was, instead of jumping to the end.
- PeriodPicker: the grid stops at year 0000 when there's no `min`, so it never writes a value that can't be read back.
- RangeCalendar (and DateRangePicker's presets): a new `value` from outside ends a half-picked range, so the calendar shows it.
- Combobox with `freeText`: typing no longer highlights the first suggestion, so Enter keeps the typed text and sends the form (Down highlights the first suggestion). A form reset puts the default text back instead of clearing it.
- CascadeSelect, PeriodPicker, DatePicker, DateRangePicker and TimePicker: turning `disabled` or `readOnly` on while open closes them, and turning it off again doesn't reopen them.
- `withViewTransition` runs the update directly where `startViewTransition` exists but isn't a function.
- ErrorBoundary: when focus was in a fallback's web component (a retry button in its own shadow root), recovering moves focus to what came back instead of leaving it on the page.
