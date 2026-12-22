---
'@diki-stwn/serupa-ds': patch
---

CommandPalette: a × after the search ("Clear search", in every language pack) empties it once something is typed and puts focus back in the field. And when it opens on a search the app keeps (its `query` prop, such as the last search), the whole search is now selected, as Spotlight does: typing replaces it at once, while Enter and the arrow keys still use it and → puts the caret after it. Before, the caret sat after the search, so a new search meant deleting the old one first.
