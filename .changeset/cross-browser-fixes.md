---
"@diki-stwn/serupa-ds": patch
---

Three fixes for browsers other than the newest Chrome:

- In Chrome 129 (the oldest Chrome supported), a menu, popover, dialog, slider, splitter or image cropper you click no longer shows the keyboard focus ring on what it moves focus to, and an icon button a menu gives focus back to no longer shows its tooltip. That Chrome ignores `focus({ focusVisible: false })`, so the element is marked `data-srp-quiet` until the next key or until it loses focus, and the ring styles leave it out. The next key brings the ring back, as in other browsers.
- ButtonGroup: a disabled second button in a pair of primary buttons no longer draws the divider line beside the first one's edge where the browser lacks `background-clip: border-area`, as Chrome 129 does.
- Field with `group`: the label sits 12px above the first control in Safari too, not 6px. The legend's whole space is now its own margin, so it no longer depends on whether the browser lays the legend out with the rest of the group.
