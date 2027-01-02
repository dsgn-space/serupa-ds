---
"@diki-stwn/serupa-ds": minor
---

- **RadioGroup, Radio, CheckboxGroup and Checkbox:** `variant="tile"` is a small centered card with no circle or box, for short answers such as a size, an amount, a day or a face. New tokens: `--radio-tile-min-width`, `--radio-tile-group-gap`, `--radio-tile-padding-block`, `--radio-tile-padding-inline`, and the same for `--checkbox-tile-*`.
- **Radio and Checkbox cards:** the label fills the card, so a price, a picture or a check put at its end sits at the card's far edge.
- **Calendar, RangeCalendar and Kanban:** a `style` such as `--calendar-day-size` or `--kanban-column-width` also holds on a server-rendered page whose Content Security Policy blocks style attributes.
