---
"@diki-stwn/serupa-ds": minor
---

- Changed (components): hover and pressed on 30 components (Menu, Menubar, List, Select, Combobox, CascadeSelect, CommandPalette, MentionInput, PhoneInput, TimePicker, PeriodPicker, Calendar, Tabs, TagGroup, TreeView, Sidebar, Navbar, BottomNav, Pagination, Accordion, Button's outline and ghost, ToggleButton, FilterBar, InlineEdit, Kanban, SortableList, and the rows in Card, Dialog, Drawer and Popover) are now `--fill-secondary` and `--fill`: zinc-500 at 8% and 20% in light, 28% and 52% in dark. Being translucent, one hover reads the same on the page, a card, a dialog or a menu, so a row no longer needs a hover color per surface. Pressed is a clear step past hover.
- Added (tokens): `--navbar-link-surface-hover`, `--navbar-menu-link-surface-hover`, `--sidebar-item-surface-hover` and `--tree-view-item-surface-hover`, the solid color a hovered item stands for, so a badge or avatar ring cut out of it still matches.
