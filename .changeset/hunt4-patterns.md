---
"@diki-stwn/serupa-ds": patch
---

Fixes from the bug hunt in the patterns:

- Messages and Stock count show the conversations or products the app passes once loading ends, not the empty list it passed while loading.
- Recipe shows each amount as written at the recipe's own number of people (1.2 litres no longer reads 1.25).
- API keys and Approvals: after one revoke or decline, closing a later dialog with Keep it or Cancel returns focus to the button that opened it.
- Roles and permissions keeps focus on the page after Save or Discard, on the line that says everything is saved.
- Booking with dates but no guests says "Enter how many guests" at the Guests field and puts focus there.
- Sign up sends the email without a space that autofill or a paste left around it.
- Return request takes an unticked item's missing reason out of the error summary.
