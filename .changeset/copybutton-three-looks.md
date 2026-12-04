---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** Changed (CopyButton): `variant` takes `'outline'` (the default), `'secondary'` or `'ghost'`, and `destructive` is gone. Copying is never a page's main action or a link, and on the primary fill the green "Copied" check was hard to see. A `primary` or `link` passed anyway is drawn as `outline`.

**Migration:** change a CopyButton's `variant="primary"` to `"secondary"`, and `variant="link"` to `"ghost"`. Remove `destructive`.
