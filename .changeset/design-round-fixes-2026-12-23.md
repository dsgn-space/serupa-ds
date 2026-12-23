---
"@diki-stwn/serupa-ds": patch
---

- Fixed (Calendar, RangeCalendar): in a box narrower than seven full days, such as a card on a phone, the days shrink to fit rather than running past its edge. With shortcuts on a phone, the header is as wide as the days again.
- Fixed (ButtonGroup): joined toggles keep the group's size as they turn on and off.
- Fixed (Card): on a phone, a `between` footer stays on one row, with Back at the start and the next step at the end.
- Fixed (DataGrid, EventCalendar, Prose): each line of a table is drawn once. Safari drew the shared ones twice, so they looked darker.
- Fixed (Attachment, FileUpload): Try again and Remove stand together, with the gap before the pair.
- Fixed (CascadeSelect): the Back chevron is 16px, as the options' own.
- Fixed (Prose): a table column marked `align="right"` or `align="center"` keeps it, so amounts line up.
- Fixed (Button): a `link` Button is underlined while it's held, so a press shows on a touch screen, ShowMore's toggle included.
