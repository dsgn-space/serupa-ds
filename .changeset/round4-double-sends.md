---
'@diki-stwn/serupa-ds': patch
---

DataImport no longer imports the rows twice, and CartSummary no longer checks out twice, when the button is pressed twice before it shows it's busy. Integrations shows every app on its way in or out as busy, not only the last one pressed. In development, the check that warns about a control with no accessible name now reads the page's labels once per render instead of once per control, so a page of 4,000 checkboxes mounts in 2.2s instead of 5.4s.
