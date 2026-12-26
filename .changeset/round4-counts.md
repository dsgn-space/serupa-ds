---
'@diki-stwn/serupa-ds': patch
---

Counts of one say the singular in nine patterns:
- Booking: "Stay at least 1 night"
- EventRegistration: "Choose 1 ticket"
- OrderHistory: "1 order"
- Leaderboard: "1 person", "1 point"
- Quiz: "1 question"
- Billing: "1 seat"
- CourseOverview: "0 of 1 lesson"
- StockCount: "The 1 count"
- Transactions: "1 transaction"

Billing's usage and Booking's minimum nights now use the page's digits. Checking a box in a TransferList with thousands of options no longer searches every option for each chosen value, so a check reads each option a few times instead of millions of times in all.
