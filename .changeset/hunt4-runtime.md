---
"@diki-stwn/serupa-ds": patch
---

Fixes from the fourth bug hunt, in component runtime:

- `List` with `ListVirtualItems` and `selectionMode`: End and Home go to the last and first of all the rows, not of the ones drawn.
- `Tabs`: values in other scripts ("東京", "大阪") get ids of their own, so each tab names its own panel; a disabled tab given as `defaultValue` leaves the Tab stop on the first enabled tab, so the tab list can still be reached.
- `Splitter` with `min={0}` and no `collapsible`: a pane moved to 0 can be moved out again with the arrows.
- A controlled `Select` keeps showing, and sending, its value after its form resets.
- A read-only or disabled `MentionInput` doesn't call `onSearch` as the caret moves through a mention.
- `EventCalendar`: a press on a day's "+N more" list doesn't call `onSlotSelect`.
- `CheckboxGroup`: a box turned disabled and back keeps its place, so the values still come out in the boxes' order.
- `Form`: editing away the last server error takes the summary and the title's "Error:" away; an `onSubmit` that calls `form.setErrors` keeps the edits and the draft; `validate(names)` takes away the old message of a field that now passes; a reset stops the checks that were waiting or running.
- `FormattedNumber` with `animate` marks a changed digit outside the BMP (Adlam) whole.
- `InlineEdit`: a check still running when the `editing` prop closes and reopens it no longer saves the old text or closes the new edit.
- `LoadMore` with `infinite` turned off and back on once scrolled away doesn't load at once.
- `ImageCropper` turned `disabled` in the middle of a drag stops the picture where it is.
- `NumberInput` with `compactDisplay: 'long'` reads every plural form at its own size: "15 тысяч" is 15,000 and "2 Millionen" 2,000,000, not ten times more.
- `TagGroup`: Space or Enter on a tag's × removes it, rather than picking the tag.
- A controlled `Slider` whose parent clamps the value moves from the value it kept on the next key.
- The browser script (`serupa.iife.js`) loaded from a `data:` or `blob:` URL no longer throws as it runs.
- Blocks: `CartSummary` checks a coupon once when Enter is pressed twice; `CommentThread` shows a comment again when the app keeps it after `onDelete`, and a save running for one comment leaves another's Save free; `AuthCard` ignores a code check still running after Back or "Send a new code".
