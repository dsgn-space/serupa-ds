---
"@diki-stwn/serupa-ds": minor
---

Design feedback, round 6: looks and fixes.

- **Colors that flip are instant.** ToggleButton, ToggleGroup, TagGroup, Checkbox, Radio, List and Table rows take their new colors in the same frame, also when clicked with the pointer on them. The pointer's own tint still fades. Switch and its track color glide together, with no jump to another color at the start.
- **One underline.** A link-style Button, EmptyState's link, titles in Accordion, Breadcrumb, Chat and Table use Link's underline: 1px, 2px under the text. A link-style Button is now underlined at rest, softly, and in full on hover.
- **Stepper:** steps not done yet are a soft gray circle and line, with no edge; the current step has no ring around it; a warning step is filled, with a white mark.
- **Rating:** filled stars are yellow and empty ones a soft gray (`fill`).
- **Tabs:** the selected tab's 2px line replaces the gray line under it, and no text moves. **TableOfContents:** the line is 1px all along. **PeriodPicker:** the current period has the same weight as the others.
- **Date presets** (Calendar, DatePicker, DateRangePicker) look like a Select's options, scroll sideways on a phone, and picking one in DateRangePicker closes the popup. The month heading darkens while it's held.
- **Lightbox:** the arrows stand over the picture's sides, and the count under it. **FilterBar:** a date range filter's field keeps both dates on one line. **DataGrid:** a cell being edited has its whole ring, and its text doesn't drop. **Navbar:** the menu button stands 8px from the last action. **StatusTracker:** a day without data fades the others too. **Tooltip:** a Kbd in it is a soft flat fill.
- **SegmentedControl:** `invalid` and `--segmented-control-invalid` are deprecated and go in 22.0.0: one segment is always on, so there's nothing left to answer. Use a RadioGroup for a question people can leave unanswered. In a Field with an error, the control no longer draws a red edge; the message says it.
