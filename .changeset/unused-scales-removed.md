---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** 102 tokens no component or utility class read are removed. Their utility classes went in 17.0.0. They are all of `--brightness-*`, `--contrast-*`, `--saturate-*`, `--hue-rotate-*`, `--drop-shadow-*`, `--perspective-*`, `--rotate-*`, `--skew-*`, `--zoom-*`, `--columns-*`, `--inset-shadow-*`, `--text-shadow-*` and `--tab-*`; `--blur-sm` to `--blur-3xl`; and `--scale-105`, `-125`, `-150` and `-200`. `--blur-xs` and the `--scale-*` steps components use stay.

**Migration:** run `npx serupa-migrate src --write` (`unused-scales-removed`): it writes the value each token held in its place, so `rotate: var(--rotate-45)` becomes `rotate: 45deg`. In a design tool or a native app that reads `design-tokens/`, write the value too.
