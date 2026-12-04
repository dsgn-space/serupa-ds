---
"@diki-stwn/serupa-ds": patch
---

More fixes from the fifth audit and the bug hunt, in component runtime:

- A linked `Card` calls its `onClick`, and any ancestor's, once per click, not twice.
- `HoverCard` with `disabled` doesn't call `onOpenChange` on hover, and doesn't pop open when it's turned back on.
- A controlled `CheckboxGroup` keeps showing its value after its form resets.
- `Lightbox` arrows point the right way in right-to-left text: the icon mirrors them once.
- A controlled `ColorPicker` that its parent puts back calls `onValueCommit` again for the next pick.
- `TabNav` with router links (`to`) scrolls a new current link into view.
- A `Tour` that ends on a step with no target takes its panel out of the top layer.
- `NotificationCenter` passes `snapPoints`, `snap`, `defaultSnap` and `onSnapChange` to its drawer.
- `Toast`: a toast replaced by its id fades out with what it last said; a plain toast that replaces an undo toast takes its Undo away; turning `autoDismiss` on gives open toasts their whole time; a toast shown again while it fades out is back in place.
- `NumberInput` in compact notation no longer reads the m or k in a currency or unit ("MX$", "km") as millions or thousands.
- A `Sidebar` group whose `onClick` prevents the default stays as it was.
- `Table`'s Fit to content shrinks a wide column, and counts cells that span columns.
- `CascadeSelect`: Enter on a parent goes into its column on its first item, as → does.
- The session time-out pattern stays signed out after Sign out, recovers from an `onExtend` that throws, asks a failing one at most once every `activityEvery` seconds, and starts a new session without the old failure message.
