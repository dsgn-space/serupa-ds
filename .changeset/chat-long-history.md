---
"@diki-stwn/serupa-ds": patch
---

- Fixed (Chat): a long conversation stays quick. Messages and dividers out of view are no longer styled or laid out until they scroll near (`content-visibility: auto`), so adding a message to 1,000 takes about 50 ms instead of 150 ms, and the log opens in half the time. Every message stays in the page, for find in page and screen readers.
