---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** Edges have a three-step ramp, all `zinc-500`, beside `--separator` for dividers (Diki, 19 December 2026): `--border-subtle` (20% in light, 28% in dark) for a quiet edge at rest, `--border` (32% · 52%) for a field's or control's edge at rest, and `--border-strong` (48% · 72%) for an edge under the pointer. More contrast steps each one up, so `--border` is 3:1 on the page.
- **Breaking.** A field shows hover in its edge, not a fill: Input, Select, Textarea, CascadeSelect, PeriodPicker, PinInput and the fields built on Input (PhoneInput, SearchInput, NumberInput, PasswordInput, DatePicker, DateRangePicker, TimePicker, Combobox) darken from `--border` to `--border-strong` and lay no `--fill-secondary` over themselves. An invalid field keeps its `--danger` edge on hover. `--input-bg-hover`, `--select-bg-hover`, `--textarea-bg-hover`, `--cascade-select-bg-hover`, `--period-picker-bg-hover` and `--pin-input-bg-hover` are removed; `--input-border-hover` and the same for the others set the hover edge.
- Changed (components): a card-style Checkbox or Radio rests on `--border-subtle` and darkens to `--border-strong` under the pointer. A Checkbox or Radio box held down darkens its edge to `--border-strong`, not `--fg-tertiary`. A ColorPicker swatch's hover ring is `--border-strong`.
- Added (utilities): the `border-subtle` and `border-strong` color classes (`border-border-strong`, `ring-border-subtle`…). `placeholder-border` reads `--border` and `placeholder-border-strong` `--border-strong`.

**Migration:** nothing to rename from 20.x: a field's `-border-hover` token is still there, now `--border-strong`. A hover fill you laid over a field of your own: darken its edge to `--border-strong` instead.
