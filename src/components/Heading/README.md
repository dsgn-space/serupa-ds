# Heading

A heading, `h1` to `h6`, in the system's type. `level` sets the element, which is what screen readers and the page's outline see; `size` sets the look. So a card's title can be an `h3` that looks like body text, or a page's `h1` can be small.

**Also called:** title, headline.

```jsx
import { Heading } from '@diki-stwn/serupa-ds';

<Heading level={1}>Projects</Heading>
<Heading>Recent activity</Heading>                 {/* h2 */}
<Heading level={3} size="base">Billing</Heading>  {/* an h3 at text-base */}
```

## When to use

- A page's title, and the titles of the sections on it.
- Any title people should be able to jump to with a screen reader, whatever size it looks.

## When not to use

- Text that should only look large or bold, without starting a section: use [Text](../Text/README.md) with `size` and `weight` instead.
- A card's title: use `title` on [Card](../Card/README.md)'s `CardHeader`, with `headingLevel`.
- A heading only screen reader users need, for a section that's clear by sight: use [VisuallyHidden](../VisuallyHidden/README.md) with `as="h2"` (or the level that fits).

## How to use

- Set `level` from the page's outline, then change the look with `size` if the default doesn't fit.
- It has no margins: space it with the layout, such as a [Stack](../Stack/README.md).
- Keep headings short, so they wrap less and are quick to scan.

### Do and don't

- **Do:** Keep headings short, so they're quick to scan: "Billing". (`DoShort`)
- **Don't:** Write a sentence as the heading: it wraps and is slow to scan. (`DontSentence`)

## Accessibility

- Pick the level from the page's outline, never from the look: that's what `size` is for.
- One `h1` per page, naming it.
- Headings keep 4.5:1 on `bg-raised` in every theme (`Heading.test.tsx`).
- **Keyboard:** none: it isn't focusable. Screen reader users move between headings with their own keys, so keep the levels in order.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root heading (`<h1>`–`<h6>`, by `level`). |
| `level` | `1`–`6` | `2` | The element. Keep the levels in order down the page, without skipping |
| `size` | `'sm'` \| `'base'` \| `'lg'` \| `'xl'` \| `'2xl'` \| `'3xl'` \| `'4xl'` \| `'5xl'` | the level's | A step of the type scale, with its line height. Each level's own: 1 `3xl`, 2 `2xl`, 3 `lg`, 4 `base`, 5 `sm`, 6 `xs` |

Every heading is `font-semibold` in `fg`, with no margins (space it with the layout). `2xl` and up are tracked tight (`tracking-tight`), and long headings wrap in balanced lines; one long word or URL breaks rather than widen a flex row or grid column. `className`, `style`, `ref` and everything else go to the heading, which has `data-component="heading"`.

## Component tokens

Each is an optional override: set it on the page, a container or one heading. The list lives in `src/components/Heading/heading.tokens.json` (also in `design-tokens/components/`). A `--heading-size-*` override changes the size only: set the matching `--heading-line-height-*` with it (for an h1 at `text-4xl`, `--heading-line-height-1: var(--text-4xl--line-height)`), or a large size keeps the level's shorter line height and wrapped lines crowd.

<!-- token-table:start (made from heading.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--heading-text` | `fg` | The heading's color. |
| `--heading-weight` | `font-semibold` | The weight of every level (600). |
| `--heading-size-1` | `text-3xl` | The size of a level 1 heading (text-3xl). |
| `--heading-size-2` | `text-2xl` | The size of a level 2 heading (text-2xl). |
| `--heading-size-3` | `text-lg` | The size of a level 3 heading (text-lg). |
| `--heading-size-4` | `text-base` | The size of a level 4 heading (text-base). |
| `--heading-size-5` | `text-sm` | The size of a level 5 heading (text-sm). |
| `--heading-size-6` | `text-xs` | The size of a level 6 heading (text-xs). |
| `--heading-line-height-1` | `text-3xl--line-height` | The line height of a level 1 heading (text-3xl's). Set it with --heading-size-1. |
| `--heading-line-height-2` | `text-2xl--line-height` | The line height of a level 2 heading (text-2xl's). Set it with --heading-size-2. |
| `--heading-line-height-3` | `text-lg--line-height` | The line height of a level 3 heading (text-lg's). Set it with --heading-size-3. |
| `--heading-line-height-4` | `text-base--line-height` | The line height of a level 4 heading (text-base's). Set it with --heading-size-4. |
| `--heading-line-height-5` | `text-sm--line-height` | The line height of a level 5 heading (text-sm's). Set it with --heading-size-5. |
| `--heading-line-height-6` | `text-xs--line-height` | The line height of a level 6 heading (text-xs's). Set it with --heading-size-6. |
<!-- token-table:end -->
