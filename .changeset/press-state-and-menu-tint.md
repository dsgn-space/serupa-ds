---
"@diki-stwn/serupa-ds": minor
---

Clearer pressed and checked states.

- **ToggleButton and ToggleGroup:** a toggle fills while it's held down again: one that's off takes `fill`, as a Button does, and one that's on gets a stronger brand tint. One that's on gets a stronger tint under the pointer too. Alone and in a group they look the same.
- **Calendar, DatePicker, DateRangePicker, RangeCalendar and PeriodPicker:** a day, month, year or period takes `fill` while it's held down, and a day inside a range or the chosen shortcut a stronger brand tint. `--calendar-day-bg-pressed` and `--period-picker-period-bg-pressed` are no longer deprecated: they stay in 22.0.0.
- **Menu:** a checked `MenuCheckboxItem` or `MenuRadioItem` has the brand tint, as Select's and Combobox's chosen option does. New token: `--menu-item-bg-checked`.
- **Radio and Checkbox:** a checked tile's edge is 1px, as a card's is, and the `icon` is `fg-secondary`, so it's quieter than the label. New tokens: `--radio-lead-color` and `--checkbox-lead-color`.
