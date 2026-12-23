---
"@diki-stwn/serupa-ds": patch
---

SplitButton: rendered again by its parent with nothing changed, it no longer renders its whole menu again, so a page's re-render costs it about a tenth of what it did. The onOpenChange it was given last is still the one called.
