---
"@diki-stwn/serupa-ds": minor
---

- Fixed (SegmentedControl): a disabled control's selected segment keeps the faint `border-subtle` outline it has at rest. It took the stronger `border`, so turning the control off made its edge darker. `--segmented-control-border-disabled` still sets it.
- Changed (EventCalendar): the dashed outline round the hours a drag is choosing has its own token, `--event-calendar-slot-border` (`fg-accent`). It read `--event-calendar-focus-ring`, so recoloring the focus ring recolored it too; set both to keep them matched.
- Changed (StatusTracker): the ring round the day under the pointer has its own token, `--status-tracker-ring-hover` (`fg`). It read `--status-tracker-text`, the caption's color.
- Changed (Button): a disabled button's edge reads `border-subtle`, the token for a quiet edge, instead of `separator`, the one for dividers. Both have the same value, so nothing looks different.
- Fixed (docs): Prose no longer says a visited link has its own color by default, and the rich text editor recipe's focus ring shows (it read `--focus-ring`, which 21.0.0 removes).
