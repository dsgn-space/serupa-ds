# BarList

Counts ranked in a list, each row a pale bar behind its label with the number at the end: top pages, countries, referrers. People see at a glance which one leads and by how much, and read the exact number beside it.

**Also called:** ranked list, top list, horizontal bar list.

```tsx
import { BarList } from "@diki-stwn/serupa-ds";

<BarList
  label="Pages"
  valueLabel="Visitors"
  items={[
    { label: "/", value: 4210 },
    { label: "/pricing", value: 2380 },
    { label: "/blog", value: 640 },
  ]}
/>
```

## When to use

- The top five to ten of something, by one count.
- Labels that vary in length, such as paths and names, which wouldn't fit under upright bars.

## When not to use

- A change over time, or several series: use a [Chart](../Chart/README.md).
- More than one number a row, or rows people sort: use a [Table](../Table/README.md).
- One number against a limit: use a [Meter](../Meter/README.md).

## Anatomy

Drawn from the `Default` story.

1. **Headings** (`.srp-bar-list__head`): what the rows are, and what the numbers are.
2. **Bar** (`.srp-bar-list__bar`): the row's share of the largest one.
3. **Label** (`.srp-bar-list__label`): over the bar, cut with an ellipsis when it's long.
4. **Number** (`.srp-bar-list__value`): at the end, in tabular figures.

## How to use

- Pass the rows largest first. BarList keeps your order.
- Show five to ten, and link to the rest ("All pages").
- Give a row an `href` when it leads somewhere useful, such as the same page filtered by it.
- To show shares of a whole, pass the total as `max` and a percentage from `formatValue`.
- Add an `icon` only when it helps people find a row, such as a flag or a site's logo.

### Do and don't

- **Do:** Put the largest first, so the row that matters most is at the top. (`DoLargestFirst`)
- **Don't:** Mix the order: people have to compare every bar to find which one leads. (`DontMixedOrder`)

## Accessibility

- **Role and name:** an ordered list named by its two headings ("Pages Visitors"). A row reads as its label and its number, and one with an `href` is a link named the same way.
- **The bars are hidden** from screen readers: the numbers already say what they show.
- **Keyboard:** Tab goes through the linked rows. Rows without a link take no focus.
- **Touch:** a linked row is at least 44px tall on a touch screen.
- **What's still yours:** labels that make sense on their own, since a screen reader may read a link away from its list.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `items` | `BarListItem[]` | | `{ label, value, icon, href, id }`. Give an `id` when two rows share a label. |
| `label` | `string` | | What the rows are, over the labels |
| `valueLabel` | `string` | | What the numbers are, over the values |
| `formatValue` | `(value: number) => string` | the locale's number | Turns a value into words |
| `max` | `number` | the largest value | The value a full bar stands for |
| `id` | `string` | | Goes to the root `<div>`. |

`className`, `ref` and other props go to the root `<div>`, but `children`: the rows come from `items`.

## Component tokens

Each is an optional override: set it on the page, a container or one BarList. The list lives in `src/components/BarList/bar-list.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from bar-list.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--bar-list-bar` | `accent-subtle` | The bars: the brand's tint, laid on twice. Pale, so the label reads on them. |
| `--bar-list-bar-pressed` | `accent-subtle` | Laid over a linked row's bar while it's pressed. |
| `--bar-list-text` | `fg` | The labels and numbers (4.5:1 on a bar). |
| `--bar-list-head-text` | `fg-secondary` | The two headings and the icons. |
| `--bar-list-focus-ring` | `fg-accent` | The ring around a focused link. |
| `--bar-list-radius` | `radius-inner` | A bar's corners. |
| `--bar-list-row-height` | `spacing-8` | A row's height (32px; a linked one is at least 44px on a touch screen). |
| `--bar-list-gap` | `spacing-1` | Between two rows (4px). |
<!-- token-table:end -->
