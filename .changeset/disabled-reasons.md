---
'@diki-stwn/serupa-ds': patch
---

Twelve pattern buttons that turn off now say why and stay reachable by keyboard and screen reader (`disabledReason`), as Button's guide asks. They are in AcceptInvite, AddressBook, Checkout, DataImport, EmailPreferences, MultiStepForm, PermissionRequest, SendMoney, SupportTicket and Timesheet; examples are "Your money is being sent" and "Choose a project first". Before, they dropped out of the Tab order without a word. PermissionRequest's Join button, once pressed, now keeps focus instead of dropping it to the page.
