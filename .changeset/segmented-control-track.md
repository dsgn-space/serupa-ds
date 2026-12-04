---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** Changed (SegmentedControl): the track is `--bg-track`, the same color as Switch's and Slider's (zinc-200 in light, zinc-700 in dark; it was `--bg-sunken`). In a dark theme the selected segment is the new `--segmented-control-indicator-dark` (`--bg-track-pressed`, zinc-500), since the control fill barely showed on the darker track; in light it stays white.
- Fixed (SegmentedControl): the selected segment shows no pressed state. A press on it changes nothing, so it no longer takes the held wash.

**Migration:** to keep the old track, set `--segmented-control-bg: var(--bg-sunken)`, and `--segmented-control-indicator-dark: var(--bg-control)` for the old dark selection.
