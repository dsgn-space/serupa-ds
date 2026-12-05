---
"@diki-stwn/serupa-ds": patch
---

- Fixed (Card): holding a link card no longer zooms a phone's whole page out. While pressed, its press area reached a twelfth past each edge even at full size, so a card at the page's edge made the page wider and the phone browser shrank everything to fit. It now reaches past the edge only by as much as `--card-press-scale` shrinks the card, and not at all by default.
