# Radio and RadioGroup

Native radios for one choice from a short list: as plain rows, as cards with a sentence or a price, or as small tiles. A press anywhere on a label picks it, and the arrow keys move the choice.

**Also called:** radio button, radio group.

```jsx
import { Radio, RadioGroup, Field } from '@diki-stwn/serupa-ds';

<Field group label="Plan" hint="You can change it later." error={error}>
  <RadioGroup name="plan" value={plan} onValueChange={(value) => setPlan(value)}>
    <Radio value="free" description="Up to 3 projects.">Free</Radio>
    <Radio value="pro" description="Unlimited projects and history.">Pro</Radio>
  </RadioGroup>
</Field>

// uncontrolled, in a row
<RadioGroup aria-label="Density" defaultValue="md" orientation="horizontal">
  <Radio value="sm">Compact</Radio>
  <Radio value="md">Default</Radio>
  <Radio value="lg">Roomy</Radio>
</RadioGroup>
```

## When to use

- One choice from 2 to about 5 options people should compare, such as a plan.
- When seeing every option at once helps people choose, for example with a `description` under each.

## When not to use

- More than about 5 options: a [Select](../Select/README.md) saves space.
- Any number of choices: use [checkboxes](../Checkbox/README.md).
- On and off: use a [Checkbox](../Checkbox/README.md) or a [Switch](../Switch/README.md), not two radios.

## Anatomy

Drawn from the `Playground` story.

1. **Circle** (`.srp-radio__control`): the ring that shows chosen or not, over the native radio button.
2. **Dot** (`.srp-radio__dot`): fills the ring when it's chosen.
3. **Label** (`.srp-radio__text`): what choosing it means; clicking it chooses it too.
4. **Description** (`.srp-radio__description`): optional detail under the label.

## How to use

- `RadioGroup` names the radios, holds the value and lays them out. Each `Radio` is drawn from tokens like Checkbox and sits centered on its label's first line.
- Pick a default when one is safe, so the group never starts empty; leave it empty when the choice has to be deliberate.
- Stack options; use a row only for short labels that fit on one line.
- `variant="card"` makes each radio a bordered card, pressed as a whole: for a few choices that each need a sentence, a price or a delivery time (plans, shipping methods, onboarding questions). The radios stay native, so the arrow keys and the form value work as in a plain group. Keep cards to about two to five options; past that, a plain group or a Select scans faster.
- `variant="tile"` is a small centered card with no circle, for short answers people know at a glance: a size, an amount, a face. In a horizontal group each tile is as wide as its words; give the group a grid (`className="grid grid-cols-5"`) for tiles of one width. The radios stay native.

```tsx
<Field label="Delivery" group>
  <RadioGroup variant="card" orientation="horizontal" defaultValue="standard">
    <Radio value="standard" description="3 to 5 days, free">Standard</Radio>
    <Radio value="express" description="Next day, Rp 25.000">Express</Radio>
  </RadioGroup>
</Field>
```

- Use `unavailable="Out of stock"` for a card or tile that can't be had now: a line crosses it, a screen reader hears the words, and it can still be picked, so the page can offer a way on ("Notify me"). Use `disabled` for one that can't be picked at all.
- Pass an option's icon as `icon`, not inside the label: it gets its own column, and the description starts under the label rather than under the icon.
- `labelPlacement="start"` puts the circle at the end of each card, so the titles line up at the card's edge. Use it when the text leads, such as plans with a price, and keep one side for the whole group.

```tsx
<RadioGroup variant="card" labelPlacement="start" defaultValue="pro">
  <Radio value="free" description="Up to 3 projects">Free</Radio>
  <Radio value="pro" description="Unlimited projects">Pro</Radio>
</RadioGroup>
```

### States

| State | Look |
| --- | --- |
| Unchecked | `fill-quaternary` background, 1px `border` |
| Checked | `accent` fill and border, with a dot in `fg-on-accent` (6, 6 or 8px) |
| Hover | an unchecked circle's edge darkens to `border-strong`, with no fill laid over it (an invalid one stays `danger`); a checked radio shows its fill at 88% |
| Pressed | With a mouse, an unchecked circle keeps its `border-strong` edge; a checked one shows its fill at 76%. On a touch screen a tap changes no fill or edge of its own, as a native radio doesn't |
| Focus | From the keyboard: a 2px `fg-accent` outline 2px out (`focus-ring-width`, `focus-ring-offset`), like Button. The gap is transparent, so it reads on any background, and forced-colors mode draws it too |
| Invalid | `danger` border while unchecked, and a `danger` focus ring |
| Read-only | Looks as it is, with a default cursor and no hover or press change |
| Disabled | Neutral colors at full opacity: a `border` circle with a `fg-tertiary` dot when chosen, and a `fg-tertiary` label; `not-allowed` cursor; also inside a disabled fieldset (`Field group disabled`) |
| Card | A `bg-raised` card with a 1px `border` edge and 16px padding, the label in `font-medium` and the description a text size smaller (`text-xs`, or `text-sm` in `lg`); `border-strong` under the pointer; checked, an `accent-subtle` fill and a `fg-accent` border; disabled, a `border-subtle` border, with a `fill-secondary` fill when checked (the dot shows it too); the focus ring goes around the whole card; invalid, a `danger` border while unchecked; in forced colors, a checked card's border is Highlight |
| Tile | A card with its contents centered, 10px above and below and 16px at the sides, and no circle; checked, the edge is 2px as well as `fg-accent`, so the choice isn't color alone |

### Do and don't

- **Do:** Cards when each option needs a line to choose by: a delivery time, a price, what a plan includes. (`DoCardsWithDetails`)
- **Don't:** Cards for options that explain themselves, such as sizes: the borders add bulk and nothing to choose by, so a plain row reads faster. (`DontCardsForShortOptions`)
- **Do:** Radios for two to about five options, all in view at once. (`DoFewOptions`)
- **Don't:** A long column of radios, such as every province: people scroll and scan a list a Select or Combobox would search. (`DontLongList`)

## Accessibility

- A press anywhere within 24px of the row counts (WCAG 2.5.8): when the row is shorter, its hit area reaches past what is drawn, so nothing moves. On a touch screen it's 44px high, as Apple and Material ask; in a group it stops halfway into the gap, so neighbors never share a point.
- They're real radios: Tab moves to the group (to the picked one), arrow keys move the choice, and screen readers announce the position ("2 of 3").
- Name the group: wrap it in `Field group` (a `<fieldset>` and `<legend>`, with the hint and error describing it), or give the RadioGroup an `aria-label` or `aria-labelledby`.
- A radio's label (its `children`) names it; a description is read after it. The dot is decorative. In development, a radio with no label and no `aria-label` warns, and so does one given `label=` (put the text in `children`).
- The label and description keep 4.5:1, and the checked fill, dot, focus ring and invalid border 3:1, in every theme (`Radio.test.tsx`). The resting border is soft on purpose (`border`: about 1.5:1 in light, 1.4:1 to 1.9:1 in dark), under the 3:1 WCAG 1.4.11 asks of a control's edge: a deliberate design exception. The label beside the radio, its fill in dark, the stronger border on hover and the 3:1 focus ring mark it, and more contrast (`data-contrast="more"` or the system setting) brings back a 3:1+ border.
- Native constraints (`required`) show too: a radio that fails them takes the `invalid` border once people have changed it or tried to send the form (`:user-invalid`), never on first paint. Inside a Field, the Field then says which constraint fails, in its error slot (in the provider's words), with `aria-invalid` and the description, so the border is never the only sign; an `error` you pass wins. On its own, the border is only a color: set `invalid` and say the problem in text when you check it yourself. To keep the browser out of it, leave out the attribute and check the value in your own code.
- A form reset checks the radio that was checked first, and an uncontrolled RadioGroup's choice follows it, so the next click works as expected. A controlled group shows its `value` again.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | Into the group, on the checked radio (or the first, when none is) |
| ↑ ↓ ← → | The previous or next radio, checking it; wraps, and skips disabled ones. Nothing in a read-only group |
| Space | Check the focused radio, when none is checked |

## Props

### RadioGroup props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root `<div role="radiogroup">`. A `<label htmlFor>` can't name it; inside a Field, the Field's label names it through this id. |
| `value` | string \| number \| null | | The picked radio's value (controlled). `null` picks none |
| `defaultValue` | string \| number | | The value picked at first (uncontrolled) |
| `onValueChange` | `(value, details: { event }) => void` | | Called with the picked radio's value and details (`event`: the change event), like SegmentedControl's and Tabs' |
| `name` | string | generated | The radios' name, for forms |
| `orientation` | `'vertical'` \| `'horizontal'` | `'vertical'` | A stack 8px apart, or a wrapping row 16px apart |
| `size` | `'sm'` \| `'md'` \| `'lg'` | a `SerupaProvider`'s, or `'md'` | Every radio's size, unless one sets its own |
| `variant` | `'plain'` \| `'card'` \| `'tile'` | `'plain'` | Every radio's look, unless one sets its own. Cards fill the column, or share a wrapping row (each at least 192px) with `orientation="horizontal"`, 12px apart |
| `labelPlacement` | `'end'` \| `'start'` | `'end'` | Every label after its circle, or before it, which puts the circle at the end of the row or card. Unless one sets its own |
| `invalid` | boolean | `false` | `aria-invalid` on the group, and a danger border on each unchecked radio. Field sets it from its error |
| `disabled` | boolean | `false` | Disables every radio (and sets `aria-disabled` on the group) |
| `required` | boolean | `false` | `aria-required` on the group, `required` on each radio |
| `readOnly` | boolean | `false` | Focusable and read out (`aria-readonly` on the group), and the form still sends the choice, unlike `disabled`; arrows, Space and clicks don't change it, and `onValueChange` doesn't run |

It leaves out `type` of the `<input>` it renders.

Other props (`aria-label`, `aria-labelledby`, `className`…) and `ref` go to the `<div role="radiogroup">`, which has `data-component="radio-group"` and `data-orientation`.

### Radio props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | string \| number | | What the group reports when this radio is picked |
| `children` | node | | The label. Without one, give the radio an `aria-label` |
| `description` | node | | A muted second line under the label, linked with `aria-describedby` (and kept out of the name) |
| `size` | `'sm'` \| `'md'` \| `'lg'` | the group's, a `SerupaProvider`'s, or `'md'` | A 14px circle with `text-xs`, 16px with `text-sm`, 20px with `text-base` |
| `invalid` | boolean | `false` | A danger border and `aria-invalid`. In a group, set `invalid` on the RadioGroup instead |
| `variant` | `'plain'` \| `'card'` \| `'tile'` | the group's, or `'plain'` | `'card'`: the radio, label and description in a bordered card pressed as a whole |
| `labelPlacement` | `'end'` \| `'start'` | the group's, or `'end'` | The label after the circle, or before it, which puts the circle at the end of the row or card |
| `unavailable` | string | | Why a card or tile can't be had now ("Out of stock"): a line across it, and the words for screen readers. It can still be picked |
| `icon` | icon \| node | | An icon, or a logo, before the label in a column of its own, so the label and description share one edge. Hidden from screen readers |

Other props (`id`, `disabled`, `aria-*`, `onChange`…) and `ref` go to the `<input type="radio">`. `className` and `style` go to the `<label>`, which has `data-component="radio"` and `data-size`. In a group, the group sets `name` and `checked` (a radio's own are ignored). Outside one, a Radio is a plain radio: pass `name` and `checked` or `defaultChecked` yourself.

## Component tokens

Each is an optional override: set it on the page, a container or one radio. The list lives in `src/components/Radio/radio.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from radio.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--radio-bg` | `fill-quaternary` | The circle while unchecked |
| `--radio-bg-disabled` | `fill-secondary` | The circle when disabled and unchecked: a disabled field's fill, at or above the surface in dark rather than sunk below it |
| `--radio-bg-checked` | `accent` | Fill and border when checked |
| `--radio-border` | `border` | Border while unchecked |
| `--radio-border-hover` | `border-strong` | The unchecked circle's border under the pointer: border-strong, as a field's, with no fill laid over it. An invalid circle keeps its danger border. |
| `--radio-dot-color` | `fg-on-accent` | The dot |
| `--radio-label-color` | `fg` | The label |
| `--radio-lead-color` | `fg-secondary` | The `icon` beside the label, a step quieter than the label. |
| `--radio-unavailable-color` | `fg-secondary` | The label of a card or tile that's `unavailable`. |
| `--radio-description-color` | `fg-secondary` | The description |
| `--radio-focus-ring` | `fg-accent` | The focus ring |
| `--radio-invalid` | `danger` | Border and focus ring when invalid |
| `--radio-card-bg` | `bg-raised` | A card radio's background. |
| `--radio-card-border` | `border` | A card's border: border, the edge every control has at rest. |
| `--radio-card-border-hover` | `border-strong` | A card's border under the pointer. |
| `--radio-card-border-checked` | `fg-accent` | A checked card's border. |
| `--radio-card-bg-checked` | `accent-subtle` | A checked card's background. |
| `--radio-card-border-disabled` | `border-subtle` | A disabled card's border. |
| `--radio-card-bg-checked-disabled` | `fill-secondary` | A checked card's background while disabled. |
| `--radio-border-disabled` | `border` | Disabled: the edge. |
| `--radio-fill-disabled` | `fill-secondary` | Disabled: the fill, whatever its color when enabled. |
| `--radio-text-disabled` | `fg-tertiary` | Disabled: the text, icon or mark, in place of fading it (3:1 or more on its background, more with more contrast). |
| `--radio-edge-checked` | `accent` | A checked circle's edge: the fill's own color |

**States**

| Token | Default | Use |
| --- | --- | --- |
| `--radio-fill-hover` | `0.88` | How much of the solid fill shows on hover (88% opacity), as the plan sets it: the surface shows through, so the fill lightens a little. |
| `--radio-fill-pressed` | `0.76` | How much of the solid fill stays while held down (76%, the rest black): the fill darkens, as a pressed primary Button's does. |
| `--radio-fill-layer-pressed` | `black` | What the solid fill is mixed with while held down (the rest past fill-pressed), so it darkens. |

**Sizing**

| Token | Default | Use |
| --- | --- | --- |
| `--radio-size-sm` | `spacing-3.5` | Circle size, sm (14px). |
| `--radio-size-md` | `spacing-4` | Circle size, md (16px, default). |
| `--radio-size-lg` | `spacing-5` | Circle size, lg (20px). |
| `--radio-dot-size-sm` | `spacing-1.5` | Dot size, sm (6px). |
| `--radio-dot-size-md` | `spacing-1.5` | Dot size, md (6px). |
| `--radio-dot-size-lg` | `spacing-2` | Dot size, lg (8px). |
| `--radio-card-min-width` | `spacing-48` | The narrowest a card gets in a horizontal group before the row wraps (192px). |
| `--radio-tile-min-width` | `spacing-12` | The narrowest a tile gets in a horizontal group (48px). |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--radio-gap` | `spacing-2` | Circle to label (8px) |
| `--radio-group-gap` | `spacing-2` | Between radios in a stack, and between rows (8px) |
| `--radio-group-gap-horizontal` | `spacing-4` | Between radios in a row (16px) |
| `--radio-card-padding` | `spacing-4` | Space inside a card (16px). |
| `--radio-card-gap` | `spacing-3` | Space between a card's radio and its text (12px). |
| `--radio-card-group-gap` | `spacing-3` | Space between cards in a group (12px). |
| `--radio-tile-group-gap` | `spacing-2` | Space between tiles in a group (8px). |
| `--radio-tile-padding-block` | `spacing-2.5` | Space above and below a tile’s contents (10px). |
| `--radio-tile-padding-inline` | `spacing-4` | Space at a tile’s sides (16px). |

**Type**

| Token | Default | Use |
| --- | --- | --- |
| `--radio-card-label-weight` | `font-medium` | A card's label weight (500). |

**Border**

| Token | Default | Use |
| --- | --- | --- |
| `--radio-border-width` | `border-width-1` | Border width (1px) |

**Radius**

| Token | Default | Use |
| --- | --- | --- |
| `--radio-card-radius` | `radius-surface` | A card's corners (8px). |

**Motion**

| Token | Default | Use |
| --- | --- | --- |
| `--radio-press-scale` | `scale-100` | Size of the circle while it's held down. 100%: off by default, since a press shows as the held colors (bg-pressed, border-pressed, bg-checked-pressed). Set it, e.g. to `var(--scale-90)`, to add a shrink. |
<!-- token-table:end -->
