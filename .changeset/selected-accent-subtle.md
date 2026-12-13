---
"@diki-stwn/serupa-ds": minor
---

Selected and current items now sit on the accent tint (`accent-subtle`), as BottomNav's current item, a selected tag and the calendar's picks already did: a selected Table row, List item and TreeView row, and the current page in Sidebar and Navbar. Sidebar's and Navbar's current page also takes `fg-accent` text, as BottomNav's does; under the pointer it lays the hover fill over its tint. List has a new `--list-bg-selected` token (selected items used `--list-bg-hover` before); `--sidebar-item-bg-active-hover` and `--navbar-link-bg-active-hover` are now that hover layer (`fill-secondary`), not a solid `fill`.
