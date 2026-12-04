---
"@diki-stwn/serupa-ds": patch
---

- Fixed (DatePicker, DateRangePicker): the popup no longer opens empty and fills in a moment later the first time. The calendar is still a chunk of its own, but it's fetched as soon as the pointer is over the field or focus is in it, and a press opens the popup once the calendar is there.
