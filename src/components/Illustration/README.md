# Illustration

A small pixel drawing for an empty state, an error page or a finished flow. It's drawn in tones of the theme's accent, so it fits every theme and follows a brand's overrides without new artwork. The style is described in [Illustration](?path=/docs/foundations-illustration--docs) under Foundations.

**Also called:** spot illustration, artwork.

```tsx
import { EmptyState, Illustration } from "@diki-stwn/serupa-ds";

<EmptyState icon={<Illustration name="search" />} title="No results for “mars”" description="Check the spelling or try a broader search." />
```

## When to use

- A page or a large panel that's empty, failed or done, where a picture helps the moment read at a glance: a first-run list, no search results, offline, no access, a finished sign-up.

## When not to use

- Inside a card, a table or a menu: there's no room. Use EmptyState's `icon` with an icon name ([EmptyState](../EmptyState/README.md)).
- As the only way to say what happened. The title beside it says that; the picture only supports it.
- For a brand's own artwork: pass that as an element to EmptyState's `icon` instead.

## Anatomy

Drawn from the `Search` story.

1. **Accent** (`.srp-illustration__main`): the drawing itself, in `--illustration-accent` and four tones mixed from it, from outline (`__ink`) to highlight (`__light`).
2. **Paper** (`.srp-illustration__paper`): the white parts, such as the page and its lens.
3. **Touches** (`.srp-illustration__yellow`): the small bright details, in yellow, red and green.
4. **Shadow** (`.srp-illustration__shadow`): the checkerboard on the floor.

## Usage

- Pick the picture that matches the title: `empty` for nothing yet, `search` for no results, `error` for a failure, `offline` for no connection, `no-access` for a missing permission, `success` for done.
- One per view. `md` (160px) suits a page, `sm` (80px) a side panel or a dialog, `lg` (240px) a full error page. The drawing is 80 dots wide, so another width stays sharp when it's a multiple of 80px.
- Recolor it with the tokens below: `--illustration-accent` set to `var(--danger)` makes the error picture red, with its shadows and lights to match.

### Do and don't

- **Do:** Pick the picture that matches the title: `search` for no results, `error` for a failure. (`DoMatchTitle`)
- **Don't:** Pick a picture that says something else, such as `success` over "No results". (`DontMismatch`)

## Accessibility

- **Role and name:** hidden from screen readers by default (`aria-hidden`), because the text beside it says the same thing. With `label`, it's `role="img"` with that name: use it only when the picture adds something the text doesn't.
- **Keyboard:** not focusable (`focusable="false"`, also in old Edge).
- **Contrast:** its outline or its light parts read 3:1 on the surface in every theme (`Illustration.test.tsx`), as WCAG 1.4.11 asks of a graphic. In forced colors it takes the system colors.
- **What's still yours:** the title and description that say what happened, and the action that gets the person out.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `name` | `'empty' \| 'search' \| 'error' \| 'offline' \| 'no-access' \| 'success'` | `'empty'` | Which picture. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 80, 160 or 240px wide, at 4:3. |
| `label` | `string` | | Makes it an image with this name. Without it, it's hidden from screen readers. |
| `id` | string | none | Goes to the `<svg>`. |

`className`, `ref` and other props go to the `<svg>`.

## Component tokens

Each is an optional override: set it on the page, a container or one Illustration. The list lives in `src/components/Illustration/illustration.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from illustration.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--illustration-accent` | `accent` | The color most of the drawing is made of: its outline, shadows and lights are mixed from it. |
| `--illustration-paper` | `white` | The white parts: a page, a cloud, the check. |
| `--illustration-shadow` | `border-strong` | The shadow on the floor. |
| `--illustration-red` | `red-600` | The red touches; their darker edge is mixed from it. |
| `--illustration-yellow` | `yellow-400` | The yellow touches; their darker edge is mixed from it. |
| `--illustration-green` | `emerald-500` | The green touches; their darker edge is mixed from it. |
| `--illustration-size-sm` | `spacing-20` | size="sm" (80px wide, one pixel a dot). |
| `--illustration-size-md` | `spacing-40` | size="md" (160px wide, two pixels a dot). |
| `--illustration-size-lg` | `spacing-60` | size="lg" (240px wide, three pixels a dot). |
<!-- token-table:end -->
