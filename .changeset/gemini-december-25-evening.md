---
"@diki-stwn/serupa-ds": patch
---

Fixes from Gemini's twelve reports of the evening of 25 December 2026:

- NotificationCenter: confirming Clear all keeps focus in the drawer when the app empties the list later.
- Pagination: Ctrl, ⌘ or Shift on a `getHref` link opens it elsewhere and leaves the current page as it is.
- ApiKeys, Billing and ShareDialog: an answer that comes after its dialog closed no longer closes, or shows an error in, the dialog open now.
- NumberInput: an idle field adds no listeners to the page; a held stepper adds them until its pointerup.
- PhoneInput: Tab in the open country list goes on to the number, and Shift+Tab back to the country.
- Approvals: its closed decline dialog has a name, so nothing warns.
- ProductPage: an option with every choice sold out shows Sold out, a new `cartCount` shows, two on a page share no id, no "0% off" badge, the saving in the locale's digits, and no View full size without pictures.
- ProductGrid: no "0% off" badge, and the saving in the locale's digits (`labels.off` gets it formatted too).
- Progress: a bar's `aria-describedby` is on its progressbar, a ring at 0 paints no dot, and a `label` of 0 is said.
- QRCode: Get a new code leaves focus on the code, and a code that can't be scanned now is hidden from screen readers.
- RelativeTime: a clock set back is read again, and a year and a day across a new year is "last year".
- HoverCard: Escape inside a shadow root sends focus back to the trigger.
- InlineEdit: a second Enter during a check asks `validate` once, and closing it later through `editing` leaves focus where it went.
- Lightbox: your `aria-describedby` is added to the count, focus stays in the dialog when the arrows go, an empty caption draws nothing, and Shift+→ is left to the page.
- List: Ctrl+A leaves out disabled rows from `values`, and Ctrl+Shift+A isn't Select all.
- Watermark: control characters in `text` no longer break the mark.
- WhatsNew: `months` of 0 or less shows one month, a new `months` shows at once, no changes says so, and a change from the last visit's day isn't new.
- The Persian labels: a Persian comma in a meter's zone, and no double space in a date's error.
- Docs: guides and token descriptions corrected across about 50 components (props each one leaves out, default sizes from a SerupaProvider, old token names, contrast wording that now matches the tests).
