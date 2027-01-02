# StatTabs

Two to five key numbers in a row that are also the tabs of what's under them: choose a number, and the chart below shows it over time. A dashboard then needs one chart, not one for each number.

**Also called:** metric tabs, KPI tabs, stat selector.

```tsx
import { Chart, StatTabs } from "@diki-stwn/serupa-ds";

<StatTabs
  aria-label="Traffic this week"
  items={[
    { value: "visitors", label: "Visitors", stat: "6,847", change: { amount: "12%", direction: "up" } },
    { value: "views", label: "Page views", stat: "17,970", change: { amount: "9%", direction: "up" } },
  ]}
>
  {(value) => <Chart aria-label={names[value]} categories={days} series={[series[value]]} hideLegend unfinished />}
</StatTabs>
```

## When to use

- The top of an analytics page, where a few numbers each have a story over time.
- Numbers that share the same period and the same kind of chart.

## When not to use

- Numbers with nothing to show under them: use a row of [StatTile](../StatTile/README.md).
- Numbers people need to compare over time with each other: put them in one [Chart](../Chart/README.md) as series.
- Switching between views that aren't numbers: use [Tabs](../Tabs/README.md).

## Anatomy

Drawn from the `Default` story.

1. **Cell** (`.srp-stat-tabs__tab`): one number, and the tab that shows it. The chosen one has a line under it.
2. **Label** (`.srp-stat-tabs__label`): what the number is.
3. **Number** (`.srp-stat-tabs__stat`): large, in tabular figures, with the change beside it.
4. **Panel** (`.srp-stat-tabs__panel`): what shows for the chosen number.

## How to use

- Format `stat` and `change.amount` yourself, as the rest of the page shows numbers.
- Say whether a change is good news with `change.good`, as in [StatTile](../StatTile/README.md): a rise in bounce rate isn't green.
- Say what the numbers cover once, near the period picker ("Last 7 days"), rather than in every cell.
- Put the number people ask for first at the start: its chart is the one that shows when the page opens.
- Under it, two [BarList](../BarList/README.md) cards answer the next question: which pages, and where from.
- On a phone the row scrolls sideways and its edge fades where there's more.

### Do and don't

- **Do:** Label each number in a word or two that says what it counts. (`DoShortLabels`)
- **Don't:** Use it for one number: there's nothing to switch to, so a [StatTile](../StatTile/README.md) says it better. (`DontOneNumber`)

## Accessibility

- **Role and name:** it is [Tabs](../Tabs/README.md): a `tablist` named by your `aria-label`, a `tab` per number read as "Visitors 6,847 Up 12%", and a `tabpanel` named by the chosen tab.
- **Keyboard:** see the table. The arrow keys choose as they move.
- **Not by color alone:** a change says "Up", "Down" or "No change" in words, and the chosen cell has a line under it as well as its own surface.
- **Contrast:** labels and numbers read 4.5:1 on the card in every theme (`StatTabs.test.tsx`).
- **What's still yours:** an `aria-label` that says what the numbers cover, and a name on the chart in the panel.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To the chosen number, then into its panel |
| ← → | The number before or after, and its panel |
| Home, End | The first or last number |

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `items` | `StatTabsItem[]` | | `{ value, label, stat, change, disabled }`. `change` is StatTile's `{ amount, direction, good }`. |
| `value` | `string` | | The chosen number (controlled) |
| `defaultValue` | `string` | the first that isn't disabled | The one chosen at first (uncontrolled) |
| `onValueChange` | `(value) => void` | | Called when a number is chosen |
| `children` | `ReactNode \| (value) => ReactNode` | | What shows under the numbers, for the chosen one |
| `id` | `string` | | Goes to the root `<div>`. |

`className`, `ref` and other props go to the root `<div>`; `aria-label` and `aria-labelledby` name the row of tabs. It leaves out the `onChange` of a `<div>`: a change comes through `onValueChange`.

## Component tokens

Each is an optional override: set it on the page, a container or one StatTabs. The list lives in `src/components/StatTabs/stat-tabs.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from stat-tabs.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--stat-tabs-bg` | `bg-raised` | The card, and so the chosen number's cell and the panel. |
| `--stat-tabs-border` | `separator` | The card's edge and the line between two cells. |
| `--stat-tabs-tab-bg` | `fill-quaternary` | A cell that isn't chosen: a shade back from the card. |
| `--stat-tabs-tab-bg-hover` | `fill-secondary` | A cell under the pointer. |
| `--stat-tabs-label-text` | `fg-secondary` | The labels (4.5:1 on a cell). |
| `--stat-tabs-stat-text` | `fg` | The numbers, and the chosen cell's label. |
| `--stat-tabs-stat-weight` | `font-semibold` | The numbers' weight. |
| `--stat-tabs-stat-size` | `text-2xl` | The numbers, as StatTile's. |
| `--stat-tabs-stat-line-height` | `text-2xl--line-height` | The numbers' line height. |
| `--stat-tabs-padding` | `spacing-4` | Space inside a cell and the panel (16px). |
| `--stat-tabs-tab-width` | `spacing-32` | The narrowest a cell is before the row scrolls (128px). |
| `--stat-tabs-shadow` | `elevation-rest` | The card's shadow. |
| `--stat-tabs-radius` | `radius-container` | The card's corners. |
| `--stat-tabs-border-width` | `border-width-1` | The card's edge (1px). |
<!-- token-table:end -->
