---
"@diki-stwn/serupa-ds": patch
---

Agenda, Dashboard, Billing and Timesheet write their times, dates, storage sizes and amounts in the same digits on the server and in every browser, as the components do. Before, Safari wrote Arabic-Indic digits for plain `ar` where the server wrote Latin ones, so the page didn't hydrate cleanly. They now format with `formatNumber` and `formatDate`.
