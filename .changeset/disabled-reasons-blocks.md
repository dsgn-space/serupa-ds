---
'@diki-stwn/serupa-ds': minor
---

Two more blocks can say why a button is off, as Button's guide asks:

- **AIChat:** while a reply streams, Copy and Regenerate stay reachable by keyboard and say "The reply is still being written". The text comes from a new `labels.writing`. Before, the Tab key skipped them.
- **PageHeader:** an action takes a new `disabledReason`, which goes with `disabled`. The button stays reachable and says why. On a phone, the same action in the More actions menu stays off.
