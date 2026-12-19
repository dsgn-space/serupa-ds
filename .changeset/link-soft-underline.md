---
"@diki-stwn/serupa-ds": minor
---

Link: the underline is softer at rest, 40% of the link's color, and on hover it takes the full color instead of thickening to 2px (Diki, 19 December 2026). It stays 1px throughout and fades with the text's color over `motion-hover`. A bare `<a href>` (base.css), TagGroup's "Show more", a linked Attachment name and ErrorSummary's links follow it.

- Added (tokens): `--link-underline-soft` (0.4), how much of the link's color the resting underline takes; 1 keeps it the text's color.
- Changed (tokens): `--link-thickness-hover` defaults to `decoration-1` (it was `decoration-2`). Set it to `var(--decoration-2)` to bring back the thicker hover.
