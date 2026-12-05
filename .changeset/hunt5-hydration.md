---
"@diki-stwn/serupa-ds": patch
---

Server-rendered patterns hydrate without a mismatch:

- Consent banner and Onboarding read the answer or progress saved under `saveKey` once the page is in the browser, before it's painted, instead of while rendering, which drew other HTML than the server's.
- Store locator reads the visitor's clock in the browser (and keeps it up to the minute) instead of the time it renders, so a server in another time zone no longer draws other open or closed badges. Without `now`, a server renders the shops without them.
