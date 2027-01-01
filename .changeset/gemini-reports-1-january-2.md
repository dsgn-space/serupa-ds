---
'@diki-stwn/serupa-ds': patch
---

Fixes from Gemini's three audits, bug hunt and site review of 1 January.

- **DataImport:** a different file chosen after Back starts with "Skip rows with problems" off again, and a file removed while it's read no longer moves on to Match columns. A file that can't be read says so in the error summary, rather than failing where no one sees it. The "Couldn’t import" alert goes when you go Back or choose another file. A column with no heading is named "Column 2" in a problem, not “”.
- **Loader and Skeleton name themselves the same way:** the `aria-label` you pass wins over `label` on both, as it did on Skeleton. If you gave Loader both, it now reads your `aria-label`. A decorative Loader (`label=""`) keeps no `aria-label`, and an `aria-labelledby` of only spaces no longer leaves either nameless.
- **A label of only spaces counts as none:** Sidebar, SignaturePad, Slider, SortableList, Splitter, Switch, Quote and SaveStatus fall back to their own name, or the Field's, as they do for an empty one.
- **DetailPage:** a new `project` starts with nothing hidden, not deleted and the delete dialog closed. A delete that fails after you closed the dialog no longer shows its error when you open it again.
- **Highlight:** か doesn't match inside が, ガ or ｶﾞ, and half a flag emoji marks nothing. ß is still found by "ss".
- **Link:** an external link with `target=""` opens in this tab, so it no longer shows the new-tab icon. A `rel` you pass isn't doubled. A flag, a skin tone or a family emoji at the end stays whole beside the icon.
- **Kbd:** ß shows as SS in a word key, not squeezed into a one-letter square.
- **Image:** a viewable image that fails to load reports it once, and an open viewer shows a new `fullSrc` that loads after one that failed.
- **Slider:** a mark label with one word wider than the slider breaks inside the word, so it stays inside the slider at 320px, a single mark label too.
- **ShowMore:** after "Show less", the text is focusable only while it holds focus.
- **Narrow screens:** LeaveRequest wraps a long holiday name at 320px, and Integrations' connected card wraps its badge in a 280px column.
- **Faster re-renders:** EventRegistration, Invoice and LeaveRequest make each date formatter once.
- **Docs:** ShowMore's Do and Don't examples fit on a phone, and component guides link the first mention of another component.
