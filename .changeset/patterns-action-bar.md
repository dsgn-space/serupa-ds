---
'@diki-stwn/serupa-ds': minor
---

Patterns are fewer and closer to the best products in their field.

- Added (blocks): Flow layout, the frame for a journey with one task a page: the brand, the steps and a way out at the top, one narrow column under it (`npx serupa-add FlowLayout`). Send money, Checkout, Booking checkout and Donation use it. Action bar, the one thing to do next across a page's foot, in the flow or sticky, with a tone for what just happened (`npx serupa-add ActionBar`). Quiz, Stay page and Room picker use it.
- Added (NumberInput): `variant="display"`, a large amount on a single line, for a page that asks for one figure.
- Changed: these patterns are rebuilt, and some of their props have changed: Event registration (`about`, `host`, `schedule` and `access` on the event), Billing (`details` and `editDetailsHref`, a `seatPrice` on the plan, a `number` on each invoice), Booking checkout (`checkIn`, `checkOut` and `rating` on the stay, in place of `arrive`), Checkout (`closeHref`), Donation (`defaultAmount`), Job application (`about` and `sections`), Product page (`category`, and a `guide` and `defaultChoice` on an option), Order status, Send money, Repayment schedule, Team members and Help center.
- Changed: every pattern's words are shorter and plainer. StatusTracker's summary now reads "97.8% uptime, 2 incidents in 90 days".
- Removed: ten patterns, as another one does their job better. Patterns are source you copy, so nothing imports them and a copy already in your app keeps working.

| Gone | Use instead |
| --- | --- |
| Agenda | Class schedule or Team calendar |
| Booking | Stay page |
| Data export | A Dialog with a RadioGroup |
| List and detail | Messages |
| Page shell | The Workspace block |
| Permission request | An AlertDialog |
| Poll | Feedback survey |
| Price estimate | The Pricing block |
| Session timeout | An AlertDialog |
| Stock count | A Table with a NumberInput in each row |
