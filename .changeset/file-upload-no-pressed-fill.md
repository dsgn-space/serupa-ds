---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** FileUpload's drop area keeps its fill while held down (Diki, 19 December 2026): no `--fill` layer is laid over it, so `--file-upload-zone-bg-pressed` is removed. Under the pointer, its edge still darkens to `--border-strong`.

**Migration:** remove any `--file-upload-zone-bg-pressed` you set.
