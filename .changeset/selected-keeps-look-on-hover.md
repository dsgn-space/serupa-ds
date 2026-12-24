---
"@diki-stwn/serupa-ds": patch
---

- Fixed: a selected, current or open item keeps its own color under the pointer, in place of turning gray.
  - Sidebar and Navbar: the current page keeps its accent text (it turned to the plain text color under the pointer) and its tint, which gets stronger. A Sidebar group that holds the current page keeps its accent text too.
  - Menubar: an open menu's name has the hover fill, and keeps it under the pointer.
  - List and Table: a selected row keeps its accent tint, which gets stronger (the hover fill replaced it).
