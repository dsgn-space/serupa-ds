---
"@diki-stwn/serupa-ds": patch
---

Fixes from the second bug hunt:

- ToggleGroup: ToggleButtons inside a Fragment (shown on a condition) share the group's value, so turning one on turns the others off.
- Splitter: with `collapsible` and `min={0}`, the arrow key brings a collapsed pane back, one step open.
- Popover: opening on a group of radios focuses the checked one, as Tab would, not the first.
- Popover: a controlled one that the app closes while focus is inside (a Save button that sets `open` to false) returns focus to the trigger instead of dropping it to the page.
- TableCell: a number is written with every digit it's given (0.00045, 3.14159), no longer rounded to three decimals.
- Progress: the percentage rounds down, so a bar that isn't done (99.6 of 100) says 99%, and only a full one says 100%.
- Tooltip: one shown by keyboard focus stays while the pointer passes over the element and leaves it.
- TimeZonePicker: typing "UTC" finds UTC instead of leaving every zone in the list.
- TableOfContents: clicking a link to a heading with a non-Latin or accented id again adds no second history entry.
- CascadeSelect: on narrow screens each column's list is named by its level alone, not "Back" and the level.
- PeriodPicker: in fa-IR, ar-SA, th-TH and other locales whose own calendar isn't Gregorian, months, quarters and years are named in the Gregorian calendar the value is in.
- DateField: with `monthInput="select"`, the month menu names the Gregorian months in those locales too.
- PhoneInput: a number whose own digits start with a trunk prefix that isn't 0 (a Russian +7 812 number) keeps them when it's edited.
- ScrollArea: one that has keyboard focus keeps it when its content shrinks to fit, instead of dropping focus to the page.
- PinInput: Tab back into a part-typed code puts the caret after it, so the next character is added instead of replacing the code.
- OfflineBanner: a server-rendered page opened offline shows the bar at once and doesn't call `onOnlineChange` as if the connection had dropped.
