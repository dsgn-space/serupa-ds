---
"@diki-stwn/serupa-ds": patch
---

Fixes to the command-line tools:

- `serupa-purge` keeps an `:is()` or `:where()` rule when any one of its selectors is used (it dropped the rule when any one wasn't), and reads `:not(.x)` as needing nothing. `--keep -m-2` takes a negative utility class, and `--components` ends a `--keep` list.
- `serupa-purge --components` no longer keeps 96 components' styles because a source imports `SerupaProvider`: `components.json` lists each component's own exports only.
- `serupa-migrate --from 14` (or older) renames the package before the 15.0.0-and-later changes, so 19.0.0's VirtualList change finds its import. A type argument named like a component (`useRef<Accordion>(null)`) is left alone, and a prop removed after a line ending in a `//` comment no longer pulls the next prop into the comment.
- `serupa-usage` reads a quote inside a prop's braces (`onClick={() => log("}")}`) and comments in a tag or an import list correctly.
- The icon builder lets an inline `style="fill: …"` win over the `fill` attribute, as browsers do, and no longer reads `--my-fill:` as a fill.
- The reduced-motion build step leaves `@keyframes` inside a `prefers-reduced-motion` block intact, and copies `@media (prefers-reduced-motion: reduce), print` correctly instead of writing `@media , print`.
