---
"@diki-stwn/serupa-ds": patch
---

`serupa-usage` no longer counts TypeScript type arguments (`useRef<Alert | null>`, `Array<Tag>`) as uses of a component.

`serupa-purge` reads an escaped quote in a selector (`.it\'s`) as part of the class, so the rules after it are still purged instead of kept whole.
