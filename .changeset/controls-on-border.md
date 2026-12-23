---
"@diki-stwn/serupa-ds": minor
---

- Changed: the controls that still had the faint `border-subtle` edge at rest now have `border` (zinc-500 at 32% in light and 52% in dark, up from 20% and 28%), the edge every other control and field has. That covers outline Button and outline ToggleGroup, card-style Checkbox and Radio, and the selected segment of a SegmentedControl. Their component tokens keep their names (`--button-outline-border`, `--checkbox-card-border`, `--radio-card-border`, `--segmented-control-indicator-border`); only the defaults change. In the design-tool tokens, Button's `outline-border-subtle` entry is now `outline-border`. Disabled outline buttons and a disabled SegmentedControl keep `border-subtle`, so turning a control off still makes its edge fainter.
