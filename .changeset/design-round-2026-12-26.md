---
"@diki-stwn/serupa-ds": minor
---

- Added (SortableList, Kanban): with `dragFrom="item"`, a finger can drag a row or a card from anywhere on it. Held for a moment, it lifts and follows the finger. A swipe scrolls as before, and the handle still drags at once.
- Changed (DateRangePicker, RangeCalendar): two months show as one on a screen under 640px, with its own arrows, where they were stacked with a pair of arrows each. The start's month shows first, and the heading opens the months and years.
- Changed (StatusTracker): every bar is a plain color as tall as the strip. Degraded is striped and down half as tall only in forced colors or when more contrast is asked for. The bars fade at once as the pointer moves along them.
- Changed (Carousel): the previous and next buttons are the medium size.
- Changed (Lightbox): on the first picture the previous arrow is gone, and on the last the next one, as in Carousel. They were shown disabled.
- Changed (Calendar, DatePicker, DateRangePicker, RangeCalendar, PeriodPicker): a day, month, shortcut or period keeps its fill while held down.
- Deprecated: `--calendar-day-bg-pressed` and `--period-picker-period-bg-pressed` go in 22.0.0. Set, they still color what's held until then. Delete them where you set them.
- Fixed (Alert, ErrorBoundary): an outline button is solid, so the status color no longer shows through it in dark themes. `--alert-action-bg` sets it.
- Fixed (Kanban): dragging a card into another column with a finger drops it there. The card was drawn again in the new column, and the browser stopped following the finger.
