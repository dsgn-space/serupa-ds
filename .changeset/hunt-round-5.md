---
'@diki-stwn/serupa-ds': patch
---

Fixes from the fifth bug hunt:
- Alert, Chat, FileUpload and AIChat: a press the app answered without a change works again the next time. The × on an Alert that stays to show the next notice, "Load earlier messages" after a load that brought nothing, and "Try again" while still offline each ask again. Two presses at once still ask once.
- ContextMenu: after a long press opened it, a right-click with a mouse or trackpad opens it again.
- Kanban and SortableList: a board or list disabled while a card or row is carried, by a finger or a mouse, puts it back and calls no `onMove` or `onReorder`. A finger resting on a card when the board is disabled no longer lifts it.
- Calendar, DatePicker and DateRangePicker: on a screen under 640px, `presets` sit above the days, so Tab and a screen reader go through the popup in the order it shows.
- RangeCalendar and DateRangePicker: a screen turned narrow with focus on a day of the second month keeps focus on that day, in its month, instead of dropping it to the page.
- Chart: on a narrow screen the value axis says each amount whole ("Rp 1.500.000.000,00"), never cut short with an ellipsis. Only a heatmap's long row names are cut.
- Messages: a send that fails after the person has left the screen says nothing.
- Notifications: Mark as read moves focus to the next unread notification even when it is far down a long list, scrolling to it, instead of dropping focus to the page.
- ProductCompare: a product removed and then back in the list the app loads again can be removed again.
- Recipe: another recipe in the same place starts with no ingredient or step ticked and its own number of people.
- A count of one is in the page's digits, as other counts are ("١ shop" on an Arabic page), in StoreLocator, ListSearch, ProductCompare, Recipe, Approvals, Timesheet, FileBrowser, TaskBoard, SavedItems, Invoice, RolePermissions, Poll, Reviews, ExpenseReport, Leaderboard, ActivityLog, Integrations, EventRegistration, PriceEstimate, WhatsNew, Agenda, ShareDialog, AccountSecurity, StockCount and Appointment. Recipe's servings hint and EventRegistration's ticket message use them too.
