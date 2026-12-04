---
"@diki-stwn/serupa-ds": major
---

- Fixed (CopyButton): on a primary button, destructive or not, the "Copied" check and the "Couldn't copy" icon take the button's text color. They were success green and danger red on the brand or danger fill, under 3:1 (about 1:1 in Blue Light).
- **Breaking.** Changed (CopyButton): it hugs the label it shows, so "Copied" no longer sits in a button as wide as a longer label such as "Copy the API key". Its width changes when the label does, so leave room beside it rather than counting on one width.

**Migration:** nothing to change in code. In a tight row, leave room beside a CopyButton rather than counting on one width.
