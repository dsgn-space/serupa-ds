---
"@diki-stwn/serupa-ds": patch
---

`serupa-migrate`'s 19.0.0 steps: a skeleton `<Loader>` with another `<Loader>` inside renames its own closing tag to `</Skeleton>`, not the inner one's; and a `// comment` between a `VirtualList`'s props no longer swallows the rest of the tag when they're put on one line.
