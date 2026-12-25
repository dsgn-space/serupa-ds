---
"@diki-stwn/serupa-ds": patch
---

- Fixed (serupa-migrate): `npx serupa-migrate --from 20` renames the token names that 20.0.0 kept as aliases and 21.0.0 removes, such as `--on-primary`, `--danger-text` and the class `bg-primary`. It skipped about 50 of them. `--focus-ring` and `--border-brand` are renamed too, to `--fg-accent` and `--accent`.
