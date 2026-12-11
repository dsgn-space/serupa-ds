---
"@diki-stwn/serupa-ds": major
---

- Changed (type roles): the roles now follow one ladder of 12, 14, 16, 18, 24, 30 and 36px, and are named the way Apple names its text styles. Migration: rename the classes and the `--text-type-*` tokens as below.

  | Before | After | Change |
  | --- | --- | --- |
  | `type-display` | `type-display` | 36px on 40px, bold (was 48px on 52px, 600) |
  | `type-heading-1` | `type-title-1` | same values |
  | `type-heading-2` | `type-title-2` | same values |
  | `type-heading-3` | `type-title-3` | 18px on 28px (was 20px) |
  | `type-heading-4` | `type-title-3` | same values |
  | `type-title` | `type-title-4` | same values |
  | `type-body` | `type-body-large` | 16px on 26px (was 24px) |
  | `type-body-sm` | `type-body` | same values |
  | `type-caption` | `type-footnote` | same values |
  | new | `type-headline` | 14px on 20px, 600: a row title or a label that leads |
  | new | `type-caption` | 12px on 16px, 500: Badges, tags, small labels |

  `type-label`, `type-overline` and `type-code` are unchanged.
- Changed (Heading): levels 3 to 6 step down to match the roles. Level 3 is 18px (was 20px), level 4 is 16px (was 18px), level 5 is 14px (was 16px) and level 6 is 12px (was 14px). Levels 1 and 2 are unchanged. To keep the old size on one heading, pass `size`, for example `<Heading level={3} size="xl">`.
