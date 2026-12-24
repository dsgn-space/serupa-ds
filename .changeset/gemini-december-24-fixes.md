---
"@diki-stwn/serupa-ds": minor
---

Fixes from the 23 and 24 December bug hunts and audits.

- **A second press no longer sends twice.** In 32 patterns (SupportTicket, SettingsForm, TeamMembers, Donation, ContactForm, ApiKeys and the rest), a second click or Enter before the button shows it's busy used to call the handler again. Now it sends once.
- **TreeView** takes `invalid`, which sets `aria-invalid` on the tree. A Field with an error passes it, as it does to every other control. Before, the Field's `invalid` reached the tree as an unknown attribute.
- **Combobox:**
  - A required single Combobox with typed text that picked nothing (its options still loading) no longer passes the form's check.
  - A form reset keeps the default option's label after a later search.
  - An `onCreate` that returns a value already picked keeps it picked instead of removing it.
  - With `limit`, it says that more match even when every option shown is unavailable.
- **StatusTracker:**
  - A day down never reads as 100% up.
  - With no days there's no summary.
  - `summary=""` or `{false}` leaves the line out.
  - Escape that hides a caption stops there.
  - The day pointed at wins over the focused one only while the pointer is on it.
- **OfflineBanner:** a top and a bottom bar at once each keep their own room (`--srp-offline-banner-space-top` and `-bottom` replace `--srp-offline-banner-space`, which was internal).
- **TruncatedText:**
  - It keeps measuring after `as` changes.
  - `mode="middle"` stays one line when the text has a line break.
- **Other components:**
  - TimePicker: rejected text stops the form until it's fixed, and Enter on it keeps the list open.
  - Popover: controlled, it returns focus once it's closed.
  - Select: `readOnly` with `disabled` is just disabled.
  - Tabs: a panel with a hidden focusable child is still a tab stop.
  - TransferList: a double move moves once.
  - SortableList: a held item that's removed or disabled is let go.
  - TreeView: fixes to Shift+Arrow and quick double clicks.
  - Menu: unmounting mid-press removes its page listeners.
  - FormattedDate: only time parts on a day show the day in the medium style.
- **Patterns:**
  - DataImport keeps the matched columns when the same file is read again.
  - Lists without bullets keep `role="list"`.
- **Testing:** `menu().choose()` opens submenus in right-to-left pages.
