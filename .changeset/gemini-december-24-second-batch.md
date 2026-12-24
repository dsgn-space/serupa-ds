---
"@diki-stwn/serupa-ds": patch
---

Fixes from Gemini's second round of 24 December reports, with each repeating kind of bug fixed in every control and pattern that had it:

- **Required fields no longer send empty.** NumberInput, DatePicker and PhoneInput now stop a form instead of sending nothing, as TimePicker already did. That covers NumberInput or DatePicker text that isn't a value, and a PhoneInput holding only a calling code being typed ("+", "+4"). In NumberInput, Enter on text that isn't a number puts the previous number back and says why, as leaving the field does. The note under the field clears on a form reset, or when the app sets a new value.
- **Disabled wins over read-only.** A control that is both disabled and read-only now shows and says only disabled, with no `data-readonly`, no read-only class and no `aria-readonly`. This applies to Checkbox, CheckboxGroup, ColorPicker, DatePicker, DateRangePicker, Input, NumberInput, PasswordInput, PeriodPicker, PhoneInput, PinInput, Radio, RadioGroup, SearchInput, SegmentedControl, SignaturePad, Slider, Switch and Textarea.
- **Quick presses count every press.** Two presses before the next render now step, page or toggle twice: NumberInput's + and −, Pagination's arrows, Lightbox's arrows and keys, StatusTracker's arrows, SegmentedControl's arrows, `useSteps().back()`, and PasswordInput's show button. ToggleButton and Sidebar groups now turn on and off again. A controlled value is still the app's until it renders it.
- **One send at a time** in the patterns. A second press before the first answer sends nothing in NotificationCenter's "Clear all", TeamCalendar's Delete, HelpCenter, Poll, SignUp (both Create account and Send a new code) and EmailPreferences. An add that finishes after the form was closed and opened again leaves the new form open (TeamCalendar, TaskBoard).
- **Retrying after a failed load** reads the new data in RolePermissions and TeamCalendar.
- NotificationCenter: closing and opening it again drops the "Clear all?" question. A row that was blurred to the page no longer takes focus back when it's removed.
- PhoneInput: turning it disabled or read-only with the country menu open closes the menu.
- PasswordInput: turning `capsLockHint` off hides a Caps Lock hint that is already showing.
- PinInput: an uncontrolled code is cut to a shorter `length`, and loses letters when `type` becomes numeric.
- SegmentedControl: a value that no option has any more isn't sent with the form.
- ScrollArea: a new `orientation` is measured again. A `role` or `tabIndex` you pass is kept while it scrolls.
- Pagination: with `aria-labelledby`, the `<nav>` has no `aria-label` of its own.
- Stepper: a step click the app turned down no longer pulls focus later. With `useSteps`, fewer steps than the one open shows the last step.
- Lightbox: the arrow keys and Home and End, pressed on an arrow button that turns off at the end, move focus to the other arrow instead of dropping it.
- HoverCard: moving the pointer off the card or its trigger leaves it open while keyboard focus is on either.
- RolePermissions: Discard while Save is on its way no longer brings the changes back. Going on to another box while it saves keeps focus there.
- TaskBoard: New task is off when there are no columns.
- Timesheet: the confirmation counts the hours that were sent, not hours changed while it was sending. With no projects, Send is off.
- Docs: Carousel's guide names `aria-label`, not a `label` prop. Accordion's guide gives the right default (several items open at once). Drawer's `onOpenChange` lists the `'swipe'` reason.
