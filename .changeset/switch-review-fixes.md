---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** Removed (Switch): the on track's edge and its token, `--switch-track-edge-checked`. The track is its fill alone, on or off, at rest, on hover and held, so a hovered or held on track no longer shows a lighter ring. In Yellow Light the on fill is under 3:1 on the page, as the light gray off track is in every theme: the thumb's place says on or off.
- **Breaking.** Changed (Switch): invalid draws its 2px danger edge around the outside of the track instead of inside it, so the track keeps its whole fill.
- Fixed (Switch): the thumb stretches on a press as one pill with one shadow, instead of two overlapping circles with a seam where they met, and the `icon` check hides while it is stretched.
- Changed: `--bg-track-pressed` is one step past `--bg-track-hover`, as the on track's held color is: zinc-400 in light (was zinc-500) and zinc-500 in dark (was zinc-400).

**Migration:** if you set `--switch-track-edge-checked`, remove it; nothing reads it now.
