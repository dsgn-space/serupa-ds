# Prose

Styles for content nobody wrote in components: HTML from Markdown, a CMS or a rich-text editor, such as a help article, a changelog or a blog post. base.css takes the browser's spacing off headings and paragraphs so that app screens line up, which leaves such content as one wall of text; inside Prose it reads as a document again.

**Also called:** rich text, article content.

```tsx
import { Prose } from "@diki-stwn/serupa-ds";

<Prose as="article" dangerouslySetInnerHTML={{ __html: html }} />
```

## When to use

- Around HTML you don't control element by element: rendered Markdown, CMS fields, rich-text editor output, or a long page of plain elements such as terms of service.

## When not to use

- Around your app's own screens and components: they space themselves with [Stack](../Stack/README.md) and the spacing utilities, and Prose would add space between them.
- For one line or paragraph of text: use [Text](../Text/README.md), and [Heading](../Heading/README.md) for a heading.

## How to use

- Sanitize HTML from users or a CMS before you pass it to `dangerouslySetInnerHTML` (through your Trusted Types policy, if the page has one), or render the Markdown to elements: Prose only styles what's inside it.
- Each block is spaced from the one before it, with more space before a heading and none before the first block, so nothing needs a margin of its own. Lists, quotes, details, cells and definitions are spaced the same way inside.
- The column is capped at about 65 characters a line (`container-prose`), the comfortable reading width. Give it a `className` such as `max-w-none` to fill its container.
- Lists get their bullets and numbers back (disc, then circle and square when nested), indented with logical properties, so they sit on the right in RTL.
- Links are base.css's bare links: [Link](../Link/README.md)'s colors, underline and focus ring, and a long URL wraps. A visited link keeps the same color unless you set `--prose-link-visited`, for an article where readers want to see what they've already read.
- A wide table or code block scrolls in its own box instead of widening the page. Images and videos never overflow the column, and an image that fails to load shows its alt text in muted italics.

### Do and don't

- **Do:** Keep the default column, capped at about 65 characters a line, for anything people read. (`DoReadingWidth`)
- **Don't:** Stretch reading text across a wide screen: lines get too long to follow back to the next. (`DontFullWidth`)

## Accessibility

- **Role and name:** none of its own. It's a `<div>` by default; use `as="article"` for content that stands on its own, such as a post. The headings inside keep their levels, so start them below the page's own.
- **Keyboard:** none of its own. Links inside take the base focus ring, and in Chrome and Firefox a table or code block that scrolls is a Tab stop, so the arrow keys scroll it. Safari doesn't do this: give a wide one `tabindex="0"` in your HTML.
- **Contrast:** body text, headings, quotes and list markers keep 4.5:1 on the page, and a visited link reads 4.5:1 on `bg-raised` and `bg-sunken` in every theme (`Prose.test.tsx`). Browsers allow only a color change on a visited link, so it's a reading aid, never the only way to tell something.
- **What's still yours:** sanitized HTML, sensible heading levels, and alt text on the images.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `as` | `'div'` \| `'article'` \| `'section'` | `'div'` | The element. |
| `children` | `ReactNode` | | The content, or pass HTML with `dangerouslySetInnerHTML`. |
| `id` | `string` | | Goes to the element. |

`className`, `ref` and other props go to the element.

## Component tokens

Each is an optional override: set it on the page, a container or one Prose. The list lives in `src/components/Prose/prose.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from prose.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--prose-text` | `fg` | The body text (4.5:1 on the page). |
| `--prose-heading` | `fg` | Headings. |
| `--prose-link-visited` | `fg-accent` | A visited link: the link color unless you set it, 4.5:1 on the page in every theme. |
| `--prose-marker` | `fg-secondary` | List bullets and numbers. |
| `--prose-quote-text` | `fg-secondary` | A blockquote's text. |
| `--prose-quote-border` | `border` | The bar at a blockquote's start. |
| `--prose-code-bg` | `fill-tertiary` | Behind inline code and code blocks. |
| `--prose-table-border` | `separator` | The line under each table row. |
| `--prose-caption` | `fg-secondary` | Figure captions, and the alt text of an image that failed to load. |
| `--prose-quote-border-width` | `border-width-4` | The width of a blockquote's bar (4px). |
| `--prose-code-radius` | `radius-inner` | Inline code's corners. |
| `--prose-pre-radius` | `radius-control` | A code block's corners (6px). |
| `--prose-flow` | `spacing-4` | Space before each block after the first (16px). |
| `--prose-flow-heading` | `spacing-8` | Space before a heading, and around a rule (32px). |
| `--prose-flow-after-heading` | `spacing-3` | Space between a heading and what follows it (12px). |
| `--prose-flow-list` | `spacing-2` | Space between list items (8px). |
| `--prose-list-indent` | `spacing-6` | The indent of lists and definitions (24px). |
| `--prose-quote-indent` | `spacing-4` | Space between a blockquote's bar and its text (16px). |
| `--prose-pre-padding` | `spacing-4` | Space inside a code block (16px). |
<!-- token-table:end -->
