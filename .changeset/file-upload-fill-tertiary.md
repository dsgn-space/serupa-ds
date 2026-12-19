---
"@diki-stwn/serupa-ds": patch
---

FileUpload: the drop area's background is `fill-tertiary` (was `fill`), a lighter, quieter fill. Under the pointer the fill no longer changes: the dashed edge darkens to `--border-strong` (`--file-upload-zone-border-hover`, as in 20.x). While files are dragged over it, the edge stays dashed (it turned solid before), in the accent color.
