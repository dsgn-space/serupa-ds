---
"@diki-stwn/serupa-ds": major
---

- **Breaking (Slider).** `size="lg"` is a thick track, 24px with a 28px thumb (was 8px and 24px). The thumb is white with a hairline edge and a small shadow, in place of a ring in the brand color. `--slider-thumb-under` and `--slider-text-disabled` are removed.
- Changed (Slider): the track is as wide as the slider, and at either end the thumb's edge meets the track's, so the label, the track and the hint line up. Marks are dots, at both ends too (`--slider-mark-size`). A disabled slider is one light gray, thumb and all.
- **Breaking (Calendar).** `monthYearPicker` is removed, with `--calendar-menu-border`, `--calendar-menu-bg` and the `month` and `year` labels. The heading already opens the year's months, and from there twelve years.
- **Breaking (ToggleButton, ToggleGroup, Switch, SegmentedControl).** Held down, they keep their color: no third color flashes between off and on. Switch's thumb still stretches, and a held segment's text still darkens. `--toggle-button-bg-pressed-held`, `--toggle-button-text-pressed-held`, `--switch-track-pressed`, `--switch-fill-pressed`, `--switch-fill-layer-pressed`, `--segmented-control-wash-pressed` and `--segmented-control-layer-pressed` are removed.
- Changed: the grays are lighter in light themes. `--fill` is `zinc-500` at 16% and `--fill-secondary` at 8%. Dark themes are as before.
- Changed (Select, Combobox, CascadeSelect, TimePicker, TimeZonePicker, PhoneInput, MentionInput): option rows are 4px apart, so a chosen row and the one under the pointer don't run together. MentionInput's list is up to 288px tall (was 240px), so five people still show at once.
- Changed (DateField): leaving the Day or Month box with one digit in it writes it in two, 1 as 01. The value is the same.
- Changed (DateField): the message takes the place of the line with the order and example. In a Field it's the Field's error, in the hint's place too. `details.problem` is about the first box that's wrong, as the message is, and `details.parts` lists every wrong box: for 12, 31 and no year, `"not-a-date"` with `["month", "year"]` (was `"missing-year"` with `["year"]`).
- Changed (CascadeSelect): the line between columns is `--border-subtle`.
- Changed (SignaturePad): the line to sign on is a divider's, `--separator`.
- Fixed (DateField): only the box the message is about is marked. A right day turned red when the month was wrong, and the month didn't.

**Migration:** a `size="lg"` Slider that should stay thin sets `--slider-track-height-lg: 8px` and `--slider-thumb-size-lg: 24px`. Drop `monthYearPicker` from a Calendar, and `month` and `year` from your labels. Delete the removed tokens where you set them. To put the brand ring back on a Slider's thumb, set `--slider-thumb-border: var(--accent)` and `--slider-thumb-border-width: 2px`. A Slider's track no longer has room beside it: take away a margin you added to line it up.
