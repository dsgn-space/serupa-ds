---
"@diki-stwn/serupa-ds": patch
---

Layout fixes in blocks and patterns where a class was quietly overridden, plus a check for it.

- Cart summary: the item rows now line up as columns. A long item name wraps in its own space instead of pushing that row's quantity across and its total onto a line of its own. The name's `basis-40` had been overridden by `flex-auto`. It is now `grow basis-24`.
- Activity log and Transactions: on a phone the search field now wraps onto its own line, at full width, instead of squeezing to 170px beside the filter. `flex-1` had overridden its `basis-60` and `basis-64`.
- Email preferences and Accept invite: the page starts 32px under the top bar, as the other app pages do. It had been 40px and 48px.
- New check: `tools/test/class-names.mjs` fails when an element has a flex shorthand (`flex-1`, `flex-auto`, `flex-initial`, `flex-none`) beside a `basis-*` class. The shorthand comes later in the stylesheet and overrides the basis.
