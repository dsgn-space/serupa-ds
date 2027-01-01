---
"@diki-stwn/serupa-ds": minor
---

Design feedback, round 7: two new options.

- **`clearable`** (off by default) on Input, NumberInput, Select, CascadeSelect, PhoneInput, DatePicker, DateRangePicker, TimePicker, PeriodPicker and DateField, as Combobox and TimeZonePicker have: a × that empties the field once it has a value, named after the field ("Clear Due date"), and puts focus back in it. Not while the field is disabled or read-only. Select and PeriodPicker give `""`, CascadeSelect `[]`, the others what they give when they're emptied by hand.
- **NumberInput:** `steppers="split"` puts − at the start and + at the end, with the number centered between them, for a quantity.
- **PeriodPicker (beta):** `onValueChange`'s `range` can be `null`, when a `clearable` one is cleared.
- **DateField (beta):** `onValueChange`'s `reason` can be `"clear"`.
