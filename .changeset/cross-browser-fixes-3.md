---
"@diki-stwn/serupa-ds": patch
---

Numbers, percentages, dates and times are written in the same digits on the server and in every browser. The digits a locale uses come from Serupa's own table (CLDR 48) instead of each engine's data, which differ: plain `ar` writes Latin digits in Node and Chromium but Arabic-Indic ones in Safari, so a page rendered on the server failed to hydrate there (Meter, Progress, FormattedNumber, FormattedDate, Duration, LoadMore, PeriodPicker, TimeZonePicker, NumberInput and every component that counts). `ar-EG`, `fa`, `bn` and the other locales with their own digits keep them, and a locale or option that names its digits (`ar-u-nu-arab`, `numberingSystem`) still wins.
