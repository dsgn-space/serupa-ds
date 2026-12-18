---
"@diki-stwn/serupa-ds": patch
---

- Fixed (Menu): a trigger that is `aria-disabled` (a loading Button, or one disabled with a reason, so also a loading FabMenu) no longer opens its menu with a click or the arrow keys.
- Fixed (Menu): with `open` controlled, Escape and a pick move focus back to the button only once the menu has closed, so an app that keeps it open keeps focus in it.
- Fixed (Kanban): a card picked up by keyboard and then removed by the app no longer leaves the board stuck mid-move, with no other card able to drag.
- Fixed (Kanban): Tab after moving a picked-up card to another column puts it back and moves on from its own column, not from where it was shown.
- Fixed (DataGrid): an edit whose cell goes away (a filter leaves no rows, editing turned off) ends, instead of freezing the grid and coming back with the old text.
- Fixed (DataGrid): Ctrl+A moves focus to the active cell, so the focused cell is the Tab stop.
- Fixed (Combobox): clearing with × while the list is open loads the options for an empty search again, with `loadOptions`.
- Fixed (Combobox): emptying a controlled field and leaving it shows the value's label again when the app keeps its value.
- Fixed (DateRangePicker): with two months, Next or Previous reaching `max` or `min` hands focus to the arrow the other month shows, not to the page.
- Fixed (DatePicker, DateRangePicker): opening again while the popup is still fading out moves focus into the calendar; a form reset takes away the note about text that wasn't accepted.
- Fixed (DatePicker, DateRangePicker, Calendar): a year before 1000 is written with four digits (03/31/0050), so it reads back as the same year, and the arrows move between such days.
- Fixed (PhoneInput): in the country search, Alt, Ctrl or ⌘ with an arrow key is left to the browser.
- Fixed (Form): with `summary={false}`, a failed submit whose first problem is in a closed accordion item or tab opens it and focuses the field.
- Fixed (Watermark): the mark shows on a server-rendered page whose Content Security Policy blocks style attributes.
- Fixed (FieldList): a `reorderable` list with no rows draws no empty list and no extra gap.
- Fixed (Skeleton): the `label` prop's documented default is 'Loading…', as it is.
