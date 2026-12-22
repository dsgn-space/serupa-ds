---
"@diki-stwn/serupa-ds": patch
---

- Fixed: a selected, current or open item keeps its look under the pointer, as BottomNav's current item already did. Hover only changes the items that aren't selected.
  - Sidebar and Navbar: the current page keeps its accent text (it turned to the plain text color under the pointer) and its tint, with no gray layer over it. A Sidebar group that holds the current page keeps its accent text too.
  - Menubar: an open menu's name keeps its open fill (it lightened to the hover fill under the pointer).
  - List and Table: a selected row keeps its accent tint (the hover fill replaced it).
- Deprecated: `--sidebar-item-bg-active-hover` and `--navbar-link-bg-active-hover` no longer have an effect, since nothing is laid over the current page under the pointer. They are removed in 22.0.0. Drop them from your overrides.
