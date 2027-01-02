---
'@diki-stwn/serupa-ds': minor
---

Four numbers now use the locale's own digits, like the rest of their page. Before, they were always written in Latin digits, for example in Arabic, where the page around them read ٣:

- **Pricing:** the yearly saving ("save ١٧%"). The `yearly` label gets the formatted saving as a third argument.
- **CommentThread:** the reply box's "Up to … characters". The `replyHint` label gets the formatted limit as a second argument.
- **Leaderboard:** each player's place ("١st").
- **SavedItems:** "Only … left". `savedChange` still returns what it did before.
