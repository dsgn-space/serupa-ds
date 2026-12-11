---
"@diki-stwn/serupa-ds": minor
---

- Changed (components): disabled looks the same everywhere. A disabled control sits on `--fill-secondary` (was `--bg-disabled`, `--bg-control-disabled` or `--bg-sunken`) and its text and icons are `--fg-tertiary` (was `--fg-muted`), with no fade. Being translucent, one disabled fill reads on the page, a card or a menu. 47 component tokens in 33 components. A ToggleButton that is on and disabled sits on the stronger `--fill`, so it still reads as on next to an off one. A few components that fade with opacity (ColorPicker, ImageCropper, SignaturePad, Select options) follow in 21.0.0.
