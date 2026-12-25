---
"@diki-stwn/serupa-ds": patch
---

Fixes from Gemini's reports of 25 December 2026:

- `useShortcut`: a lone Space or Enter shortcut leaves the key to a focused button, link, checkbox, tab or menu item.
- AddressBook and SavedItems: an item removed for good comes back if a reload still has it.
- Breadcrumb, Pagination, TabNav, Sidebar, Stepper, Navbar and Footer: their lists keep `role="list"` in Safari.
- AccountSecurity: closing setup while its code is checked keeps it closed.
- Fab: `size="sm"` with `extended="auto"` shrinks to a 40px circle.
- Navbar: links taken away unfold it and close its small-screen menu; NavbarMenuLink keeps the name and description you give it.
- Tooltip and Tour keep an `aria-label`, `aria-labelledby` or `aria-describedby` you give them.
- Onboarding: repeated or removed steps no longer count, another `saveKey` shows that workspace, and no steps shows no progress.
- SaveStatus: a new reason is said while failing, an empty `errorText` shows "Couldn’t save", focus stays when Try again goes, and a `tabIndex` you give stays.
- Sidebar: a badge shows in the rail's menu, an item keeps its `aria-label`, and an empty badge draws nothing.
- Toast: Ctrl+Z keeps a toast `onUndo` shows under the same id, the older Toaster takes over with its own words, the back/forward cache closes only the old undo toast, `toast.promise` keeps its tone, and an empty description draws nothing.
- EmptyState, List, NotificationCenter, ErrorSummary and MentionInput: an empty description draws nothing.
