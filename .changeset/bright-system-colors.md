---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** The system colors are brighter, the same palette step in light and dark (Diki, 13 December 2026): `red` and `danger` are `red-600`, `orange` `orange-600`, `amber` and `warning` `amber-500`, `yellow` `yellow-400`, `lime` `lime-500`, `green` and `success` `green-600`, `emerald` `emerald-500`, `teal` `teal-500`, `cyan` `cyan-500`, `sky` and `info` `sky-500`, `fuchsia` `fuchsia-600`, `pink` `pink-500` and `rose` `rose-600`. `blue`, `indigo`, `violet` and `purple` are unchanged.
- **Breaking.** Each of those 13 brands fills with its new system color in light and dark (`accent`). The text on it stays white (`fg-on-accent`; `yellow-950` on yellow). On orange, amber, lime, green, emerald, teal, cyan, sky and pink, and on the solid success, warning and info fills, white is under 4.5:1 (2:1 to 3.6:1), an accepted exception like Apple's filled buttons. With more contrast the brand fills are darker and white passes; success and warning stay the same.
- **Breaking.** In light mode the amber, lime, emerald, teal, cyan and sky brand fills, and the amber `warning` and sky `info` fills (a Meter or Progress in warning, an info icon), are under 3:1 on white, as Yellow Light's already was (WCAG 1.4.11). A checked box or a Switch that is on still shows its state by its mark or its thumb.
- **Breaking.** Chart's series are now blue, red, fuchsia, green, indigo, orange, violet and pink, the ten system colors that are 3:1 on white in the order that keeps neighbors furthest apart. The diverging heatmap goes from orange to blue.
- **Migration:** nothing to rename. Check any custom text you set on `--accent`, `--success` or `--warning` against the brighter fills, and any chart you colored by series number.
