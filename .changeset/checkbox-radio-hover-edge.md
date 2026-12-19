---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** An unchecked Checkbox or Radio shows hover as a field does (Diki, 19 December 2026): its edge darkens to `--border-strong` (`--checkbox-border-hover`, `--radio-border-hover`) and no gray fill is laid over it, on hover or held down. An invalid one keeps its `--danger` edge. A checked one is unchanged: its fill at 88% on hover and 76% held down. Held down it keeps that edge, so `--checkbox-bg-pressed`, `--checkbox-border-pressed`, `--radio-bg-pressed` and `--radio-border-pressed` are removed.

**Migration:** remove any `--checkbox-bg-pressed`, `--checkbox-border-pressed`, `--radio-bg-pressed` or `--radio-border-pressed` you set. `--checkbox-border-hover` and `--radio-border-hover` set the hover edge, as in 20.x.
