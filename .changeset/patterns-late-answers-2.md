---
'@diki-stwn/serupa-ds': patch
---

Patterns cope better with answers that arrive late. SignUp no longer says a new code went to the next address when it answers after Change email, and PasswordReset's email step is no longer left busy by a link sent again before "Use a different email". Referral, ShareDialog, StatusPage and StoreLocator keep what was typed while the last request was on its way, instead of clearing it. SavedItems and OrderHistory show every item that is on its way to the cart as busy, not only the last one pressed.
