---
"@diki-stwn/serupa-ds": patch
---

Fixes from the bug hunt in the styles:

- Loader's ring and Switch's pending spinner turn with `components.css` loaded alone: they used the `spin` keyframes from `utilities.css`. They now have keyframes of their own (`srp-loader-spin`, `srp-switch-spin`), which an app's own `spin` can't replace.
- In Windows High Contrast, disabled items show in GrayText, as the system shows them, in Menu, Menubar, Combobox, CascadeSelect, CommandPalette, MentionInput, Calendar's presets, TagGroup, List and TreeView. They looked the same as enabled ones.
- In Windows High Contrast, keyboard focus on TableOfContents' current link shows: it looked the same as without focus.
