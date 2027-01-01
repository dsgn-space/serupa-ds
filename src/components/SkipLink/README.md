# SkipLink

The "Skip to content" link that keyboard and screen reader users need first on every page (WCAG 2.4.1 Bypass Blocks). It's out of sight until Tab reaches it, then shows at the top of the page; following it moves focus to the main content, past the header and navigation.

**Also called:** skip to content link.

```tsx
import { SkipLink } from "@diki-stwn/serupa-ds";

<SkipLink />
<Navbar sticky>…</Navbar>
<main id="main">…</main>
```

## When to use

- Once on every page with a header or navigation before its main content: put it first in the `<body>`, before the [Navbar](../Navbar/README.md).

## When not to use

- For links within a page's content (a table of contents, "Back to top"): use a [Link](../Link/README.md) to the section's `#id`.
- For something only screen readers should read: use [VisuallyHidden](../VisuallyHidden/README.md).

## How to use

- Give the main content `id="main"`, or pass its id as `target`. With no element of that id on the page, following it warns in development and does nothing more than a plain `#` link.
- Its text is "Skip to content" (`labels.skipToContent`, "Langsung ke konten" in Indonesian). Pass children for other words, such as "Skip to results" with `target="results"`.
- It's a real link to `#main`, so it works before the script loads, and the address shows `#main` after it's followed.

### Do and don't

- **Do:** Say where it goes: "Skip to content", or "Skip to results" with `target="results"`. (`DoSayWhere`)
- **Don't:** Write "Click here": it says nothing about where it goes. (`DontClickHere`)

## Accessibility

- **Role and name:** a link, named by its text.
- **Keyboard:** the first Tab on the page shows it at the top start of the viewport, above a sticky Navbar, with the focus ring. Enter moves focus to the target, even when that isn't focusable, such as a `<main>`: it gets `tabindex="-1"` until focus leaves it, so it isn't left as a stray tab stop. The next Tab goes on from inside the main content.
- **Not covered:** a sticky [Navbar](../Navbar/README.md) keeps the page's `scroll-padding-top` at its height, so the target scrolls into view below the bar, not under it (WCAG 2.4.11).
- **Contrast:** its text reads 4.5:1 on its background in every theme (`SkipLink.test.tsx`). In forced colors its border is CanvasText. It isn't printed.
- **What's still yours:** one SkipLink, first on the page, and a target that holds the main content.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `target` | `string` | `"main"` | The id of the element it skips to. |
| `children` | `ReactNode` | "Skip to content" | The link's text. |
| `id` | `string` | | Goes to the `<a>`. |
| `onClick` | `(e) => void` | | Called first; call `e.preventDefault()` to stop it moving focus. |

It leaves out `href` of the `<a>` it renders.

`className`, `ref` and other props go to the `<a>`.

## Component tokens

Each is an optional override: set it on the page, a container or one SkipLink. The list lives in `src/components/SkipLink/skip-link.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from skip-link.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--skip-link-bg` | `bg-raised` | The shown link's background. |
| `--skip-link-text` | `fg-accent` | The link's text (4.5:1 on its background). |
| `--skip-link-border` | `separator` | The shown link's border. |
| `--skip-link-focus-ring` | `fg-accent` | The focus ring around it while it's shown. |
| `--skip-link-shadow` | `elevation-overlay` | Lifts it above the page and a sticky Navbar. |
| `--skip-link-radius` | `radius-control` | Its corners. |
| `--skip-link-border-width` | `border-width-1` | Its border's width. |
| `--skip-link-offset` | `spacing-3` | How far it sits from the viewport's top and start edges. |
| `--skip-link-padding-x` | `spacing-4` | Space at its start and end. |
| `--skip-link-padding-y` | `spacing-2` | Space above and below its text. |
<!-- token-table:end -->
