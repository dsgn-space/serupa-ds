---
"@diki-stwn/serupa-ds": patch
---

Fixed: in Safari, a CommandPalette opened on a search (`query`) put the caret before the search, so typing went in front of it and Backspace did nothing; the caret now goes after it in every browser. Menubar's names lose the browser's own padding above and below, so they are 24px high in Safari as elsewhere, not 25px.
