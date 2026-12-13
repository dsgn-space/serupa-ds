---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** The system colors are brighter, the same palette step in light and dark (Diki, 13 December 2026): `red` and `danger` are `red-600`, `orange` and `warning` `orange-600`, `amber` `amber-500`, `yellow` `yellow-400`, `lime` `lime-500`, `green` and `success` `green-600`, `emerald` `emerald-500`, `teal` `teal-500`, `cyan` `cyan-500`, `sky` `sky-500`, `fuchsia` `fuchsia-600`, `pink` `pink-500` and `rose` `rose-600`. `warning` is now orange, not amber. `info`, `blue`, `indigo`, `violet` and `purple` are unchanged.
- **Breaking.** Each of those 13 brands fills with its new system color in light and dark (`accent`). Where white text is under 4.5:1 on it, the text is black (`fg-on-accent`: orange, amber, lime, green, emerald, teal, cyan, sky and pink). A solid success or warning Badge has black text too, and a white state layer.
- **Breaking.** In light mode the amber, lime, emerald, teal, cyan and sky brand fills are under 3:1 on white, as Yellow Light's already was (WCAG 1.4.11). A checked box or a Switch that is on still shows its state by its mark or its thumb.
- **Breaking.** Chart's series are now blue, red, fuchsia, green, indigo, orange, violet and pink, the ten system colors that are 3:1 on white in the order that keeps neighbors furthest apart. The diverging heatmap goes from orange to blue.
- **Migration:** nothing to rename. Check any custom text you set on `--accent`, `--success` or `--warning` against the brighter fills, and any chart you colored by series number.
