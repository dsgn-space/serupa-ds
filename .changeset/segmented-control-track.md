---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** Changed (SegmentedControl): the track is `--bg-control-recessed`, the same translucent recessed fill as Switch's and Slider's (black at 10% in light, white at 20% in dark; it was `--bg-sunken`). In a dark theme the selected segment is the new `--segmented-control-indicator-dark` (`--bg-neutral-pressed`, solid zinc-500), since the control fill barely showed on the darker track; in light it stays white.
- Changed (SegmentedControl): the other segments' labels are `--fg-secondary` (were `--fg-muted`), so they keep 4.5:1 on the recessed track on any surface.
- Fixed (SegmentedControl): the selected segment shows no pressed state. A press on it changes nothing, so it no longer takes the held wash.

**Migration:** to keep the old track, set `--segmented-control-bg: var(--bg-sunken)`, and `--segmented-control-indicator-dark: var(--bg-control)` for the old dark selection.
