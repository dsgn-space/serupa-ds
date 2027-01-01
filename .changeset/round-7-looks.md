---
"@diki-stwn/serupa-ds": minor
---

Design feedback, round 7: looks.

- **Menu:** the check of a `MenuCheckboxItem` or `MenuRadioItem` is at the end of the row in the brand color, as Select's and Combobox's are, and labels no longer leave room for it at the start. New token: `--menu-check`.
- **PhoneInput:** the country list's search field has a "Search" placeholder (`labels.search`), the line under it runs from edge to edge, and the chosen country's check is in the brand color (`--phone-input-check`).
- **CommandPalette:** the line under the search field runs to the dialog's edges.
- **PhoneInput, Combobox, MentionInput and CommandPalette:** the muted text in a row (a calling code, a description) keeps its color when the row is highlighted.
- **PinInput:** the caret line blinks on and off as the browser's own caret does, in the brand color, instead of fading. New token: `--pin-input-caret`.
- **Stepper:** the number, title and description of a step not reached yet are `fg-tertiary`, a step fainter. New token: `--stepper-text-upcoming`. For 4.5:1 text, set it and `--stepper-indicator-text` to `var(--fg-secondary)`.
- **TableOfContents:** the current section's part of the line is 2px wide.
- **ToggleButton and ToggleGroup:** a toggle that's on looks the same under the pointer, so one just clicked no longer looks held down.
