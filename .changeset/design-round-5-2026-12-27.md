---
"@diki-stwn/serupa-ds": minor
---

- Changed (Calendar, DatePicker, DateRangePicker): `presets` sit at the start of the days, on the left in English, where they were after them. On a narrow screen they stay under the days.
- Changed (DateRangePicker, RangeCalendar): the line that says the selected range takes less height.
- Changed (DateField): one hint under the boxes. A Field's `hint` takes the place of the order and example, where both showed. Without a hint, the order and example show as before.
- Changed (DatePicker, DateRangePicker, TimePicker, NumberInput): typed text that can't be used goes back to the last value with no line under the field. Screen readers still hear it, and `onInvalidInput` still says why.
- Deprecated: `--input-rejected-color` goes in 22.0.0 and nothing uses it now. Delete it where you set it.
