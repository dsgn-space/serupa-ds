---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** Changed (CopyButton): `variant` takes `'outline'` (the default) or `'ghost'`, and `destructive` is gone. Copying is never a page's main action or a link, and on the primary fill the green "Copied" check was hard to see. A `primary`, `secondary` or `link` passed anyway is drawn as `outline`.
- Changed (CopyButton): it hugs the label it shows, so "Copied" no longer sits in a button as wide as a longer "Copy the API key". The width changes when the label does.
- Changed (ShareDialog): its Copy link button is outline, not secondary.

**Migration:** change a CopyButton's `variant="primary"` or `"secondary"` to `"outline"` (or leave `variant` out), and `variant="link"` to `"ghost"`. Remove `destructive`.
