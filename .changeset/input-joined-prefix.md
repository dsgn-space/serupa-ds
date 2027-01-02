---
"@diki-stwn/serupa-ds": patch
---

Input and NumberInput: a prefix that ends in a sign, such as "atlas.app/", "@" or "$", now touches what people type after it. One that ends in a letter, such as "Rp", keeps its gap. The prefix and suffix also sit on the same baseline as the text; they were a pixel off.
