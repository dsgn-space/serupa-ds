---
"@diki-stwn/serupa-ds": patch
---

Three fixes for Safari and Firefox:

- ShowMore and TruncatedText with `lines`: text cut after its lines gets its Show more button, and TruncatedText its tooltip and tab stop, in Safari's newer line-clamp too. That WebKit leaves the lines past the clamp out of `scrollHeight`, so cut text read as fitting: the text is now read once without the clamp when `scrollHeight` says it fits.
- Combobox with `multiple`: a pick that empties the search text draws every option in the same render. The list had drawn only the rows that filled its old, shorter height until the next frame's resize report.
- Kanban: a click on another card's handle that comes after focus left a card moved by keyboard, before that drop is drawn, no longer drops the card a second time, so `onMove` is called once.
