---
"@diki-stwn/serupa-ds": patch
---

Fixes from the third bug hunt:

- Checkout: a promo code whose check answers while the order is being placed is no longer said to apply; it says why, and keeps the code typed.
- Checkout: after "Choose another way to pay", a promo code applies to the new order again.
- Form: without a schema, a required TimePicker, DateField, PhoneInput, NumberInput or other picker left empty stops the submit and is listed in the summary, as a required Input is.
- NumberInput and Rating: a Form's draft brings their answers back (a number given as text, such as "9", is that number).
- Form: Reset puts the saved draft back to the one the form came with (or none), so the answers reset away don't come back next visit.
- Form: a field that mounts after the form (a tab or an item drawn only while open) starts from defaultValues and is sent with it.
- SignUp: a password holding the email's name part is turned down when the email has a space before it.
- DataGrid: when rows above the active cell are added or taken away, the active cell, the range's anchor and an edit in progress stay on their row.
- TableActionBar: an action that empties the results moves focus to the first control of what took the table's place (Clear filters), not to the page.
- Transactions: Clear filters moves focus to the search field as it goes.
- MultiStepForm: an answer a later one made moot (a registration number for a sole trader, a card address when the cards go to the business) is sent empty, as the review shows.
- Drawer: a touch drag that starts on a control that drags along the same axis (a Kanban or SortableList handle, a Slider) no longer swipes a side drawer closed.
- Kanban: a card held from the keyboard stays over the same column when columns are added or taken away, and goes back to its place when that column is gone.
- TaskBoard: a failed save of a card's move no longer undoes a later move of the same card.
- CommentThread: words typed in the reply box while a reply posts are kept.
- CommentThread: a save that fails after another comment's edit has opened says so in a toast.
- SessionTimeout: what is typed while a message sends is kept, on the screen and in the saved draft.
