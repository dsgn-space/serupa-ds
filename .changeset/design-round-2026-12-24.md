---
"@diki-stwn/serupa-ds": major
---

- **Breaking (DateField).** The words Day, Month and Year over the boxes are gone. Each box shows what it takes (DD, MM, YYYY) and a line under them says the order and gives an example, "Day, month, year. For example, 27 3 2007", in all the languages. Screen readers still hear Day, Month and Year. The boxes are 8px apart (were 16px). `--date-field-label`, `--date-field-label-size` and `--date-field-label-gap` are removed.
- **Breaking (SortableList, Kanban).** Clicking elsewhere or pressing Tab drops a row or card you're moving with the keyboard where it stands. It used to go back. Escape still puts it back.
- **Breaking (List, Table).** An Avatar keeps its color on a selected, hovered or striped row. `--list-avatar-bg-shaded` and `--table-avatar-bg-shaded` are removed.
- **Breaking (Button).** An outline or secondary Button stays solid under the pointer and when held: its hover and pressed colors (`--button-outline-bg-hover`, `--button-secondary-bg-hover` and the others) are laid over its background, so nothing behind it shows through. The arrows of Carousel, Image's × and QRCode's Refresh are solid too (`--carousel-arrow-bg`, `--image-remove-bg`, `--qr-code-refresh-bg`).
- **Breaking (FieldList).** The list's error shows under its legend, not under the rows. Errors, the hint and the limit are 12px, as a Field's.
- New (FieldList): an `errors` entry can name the field, `{ number: "Enter a number with its area code" }`. `errorFor("number")` gives it to that Field, so it shows under it. Words alone are still about the whole row.
- New (SortableList, Kanban): `dragFrom="item"` lets a mouse drag the whole row or card. The default, `"handle"`, is as before. On touch the handle is always what moves it.
- Changed: a tinted item's tint gets stronger under the pointer and again when held. It never turns gray. This covers Sidebar, Navbar, BottomNav, TreeView, List, Table, TagGroup, Calendar, CascadeSelect, ToggleButton, and Checkbox and Radio cards.
- Changed (Select, Combobox, TimePicker, TimeZonePicker, PhoneInput): the chosen option is tinted, as well as checked (`--<name>-option-bg-selected`).
- Changed (CascadeSelect): the tint shows the chosen path until you pick another, and gray shows where you are. The columns have Combobox's padding. Options have no focus outline.
- Changed: `--fill-secondary` is 10% in light, and an open Menubar item and FilterBar chip have it. A disabled ToggleButton has it when on, and only its outline when off.
- Changed: every placeholder is `--fg-tertiary`: Select, CascadeSelect, PeriodPicker, InlineEdit and CommandPalette now match Input.
- Changed (Table): every row of a striped table answers the pointer. The name of a row that's a link is in the brand color, underlined under the pointer (`--table-link`, `--table-link-on-tint`). The action bar's count is regular weight. The line you drag to resize a column is 1px and as tall as the text (`--table-resize-height`), and turns blue at 2px in focus.
- Changed (ShowMore): the button sits at the end of the last line, in the text's size and weight.
- Changed (ErrorSummary): 14px text in an Alert's soft border, with a bullet for each error when there are several (`--error-summary-border-strength`).
- Changed (ErrorBoundary, Toast): the button is an `outline` one, in a neutral color that doesn't clash with the tint.
- Changed (Calendar, DatePicker, DateRangePicker, RangeCalendar): the line beside the shortcuts is as tall as the calendar, a line stands above "Selected range" (`--range-calendar-status-border`), and the focus ring stands off the day.
- Changed (EventCalendar): day names are 12px, and days of other months are `--fg-tertiary` (`--event-calendar-outside`).
- Fixed (DataGrid): a column keeps its width while you edit a cell, and fits the new text once it's saved.
- Fixed (Table): in a fixed layout, the button that opens a row's details is square again.

**Migration:** delete `--date-field-label`, `--date-field-label-size`, `--date-field-label-gap`, `--list-avatar-bg-shaded` and `--table-avatar-bg-shaded` where you set them, and take the order and the example out of a DateField's hint. If a see-through `--button-outline-bg-hover` or `--button-secondary-bg-hover` of yours now looks too strong, lower its opacity: it's laid over the button's background. In tests, find a DateField's boxes by role and name ("Day"), not by a `<label>`.
