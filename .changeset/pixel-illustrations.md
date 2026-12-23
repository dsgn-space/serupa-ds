---
"@diki-stwn/serupa-ds": major
---

- **Breaking (Illustration).** The six pictures are redrawn as shaded pixel drawings, in tones of the theme's accent: an open box, a page under a lens, a computer that broke, a cloud and an unplugged cable, a padlock with its key, and a rosette. `sm` is 80px wide (was 96) and `lg` 240px (was 224), so a dot is always whole pixels. The new Illustration page under Foundations says how the style works and how to add a picture.
- **Breaking (Illustration tokens).** `--illustration-accent` now colors the whole drawing, and its outline, shadows and lights are mixed from it. `--illustration-line` and `--illustration-fill` are removed. New: `--illustration-paper`, `--illustration-shadow`, `--illustration-red`, `--illustration-yellow` and `--illustration-green`.
- Changed (patterns and blocks): the demo pictures of ProductPage, SavedItems, WriteReview, Recipe, ProductCompare and GiftCard are pixel drawings too. `serupa-add` writes them in a file next to the pattern, such as `productPagePictures.ts`; delete it once you pass your own.
- Fixed (Lightbox): the count, "2 of 5", is in the language's own digits, as other numbers are.

**Migration:** delete `--illustration-line` and `--illustration-fill` where you set them, and set `--illustration-accent` for the drawing's color. Where a layout counts on 96 or 224px, set `--illustration-size-sm` or `--illustration-size-lg`.
