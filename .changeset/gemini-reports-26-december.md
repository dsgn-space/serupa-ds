---
"@diki-stwn/serupa-ds": patch
---

Fixes from Gemini's audits, bug hunt and site reviews of 25 and 26 December.

- TransferList takes `aria-invalid` as `invalid`. CascadeSelect and PeriodPicker are read-only with `aria-readonly`, and CascadeSelect closes with the reason `'blur'` when focus leaves it and doesn't call `onValueChange` for the value it already has. Select's read-only trigger lets Alt+key shortcuts through.
- IconTile, Illustration, Loader and Avatar take a name from `aria-label` or `aria-labelledby`, and an empty or blank one hides them as decoration. Meter passes `aria-describedby` to its meter.
- TreeView leaves Ctrl and ⌘ shortcuts to the browser (only Ctrl+A selects all, in a multi-select tree). Splitter and SortableList leave a key another handler already took.
- VisuallyHidden no longer widens a right-to-left page at 320px.
- Card's action, PageSection's content and DescriptionList stay inside a 320px screen at 200% zoom.
- `theme.js`: after a crossfade that was slow to start (a slow phone, a long page), the next theme switch is made at once.
- Guides say which props each component leaves out of the element or component it builds on.
