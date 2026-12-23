---
"@diki-stwn/serupa-ds": major
---

- **Breaking (Kanban).** The column a card would land in has no edge of its own while you drag: the dashed slot already shows the place. `--kanban-target-border` is removed.
- **Breaking (StatusTracker).** Point at a day, or reach it with the keyboard, and the other bars fade (`--status-tracker-fade`, 0.3); a day with no data darkens instead, or lightens in dark mode (`--status-tracker-none-shown`). The dark outline on hover is gone, and `--status-tracker-ring-hover` with it. The focus ring is 1px and tight against the bar.
- **Breaking (Table).** The shade beside a pinned column reads clearly: a 1px line and a 12px fade, over every row without a break (`--table-pin-line`, `--table-pin-shade`, `--table-pin-shade-dark` in dark themes, `--table-pin-shade-color`). They replace `--table-pin-shadow-scrolled`.
- Changed (Timeline): an icon marker is filled in its color with a white icon, in place of a tint.
- Changed (Checkbox, Radio): a checked card has a 1px `--fg-accent` border and an `--accent-subtle` fill (`--checkbox-card-bg-checked`, `--radio-card-bg-checked`), in place of a 2px border. A disabled card has a fainter edge, and a neutral fill when checked.
- Changed (Calendar, DatePicker, DateRangePicker): shortcuts look like outline toggles, and the one the value matches has brand text and edge (`--calendar-preset-*`). Only the first of two shortcuts for the same days lights up. Days of another month are `--fg-tertiary`.
- Changed (DataGrid, EventCalendar): the lines between cells and between days are `--border-subtle`, as Table's.
- Changed (Carousel, Lightbox): the previous and next buttons are outline Buttons.
- Changed (ShowMore, TagGroup, Reviews, WhatsNew): "Show more" under text is as big as the text and starts where it does. TagGroup's is a link Button, underlined on hover. Under a list of reviews or releases it's an outline Button.

**Migration:** delete `--kanban-target-border` and `--status-tracker-ring-hover` where you set them. Where you set `--table-pin-shadow-scrolled`, set `--table-pin-shade` and `--table-pin-shade-dark` (numbers from 0 to 1) for a darker or lighter shade, and `--table-pin-line` for the line. A `--calendar-range-bg` you set no longer colors a pressed shortcut: set `--calendar-preset-bg-active`.
