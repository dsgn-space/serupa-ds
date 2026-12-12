---
"@diki-stwn/serupa-ds": minor
---

- Changed (components): every component edge and divider reads the translucent lines. Dividers, card, menu and panel hairlines and the picture edge (`--border`, `--border-raised`, `--picture-edge`) are `--separator`, zinc-500 at 20% in light and 28% in dark. Field and control edges, outline Badges and tags, Kbd and blockquote bars (`--border-control`, `--border-strong`) are `--separator-strong`, 32% and 52%. One line now shows the same on the page, a card or a menu, where a solid zinc line vanished inside a dark menu. 132 component tokens in 77 components; a field's hover edge is unchanged until 21.0.0.
- Changed (tokens): `--separator-strong` with more contrast is 76% in light and 88% in dark, 3:1 on the page, as `--border-control` was.
