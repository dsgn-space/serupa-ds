# Checkbox

A native checkbox with its label, for turning one option on or off, or picking any number from a list: as plain rows, as cards with a sentence or a price, or as small tiles.

**Also called:** check box, tick box.

```jsx
import { Checkbox, CheckboxGroup, Field } from '@diki-stwn/serupa-ds';

<Checkbox checked={agree} onCheckedChange={setAgree}>I accept the terms</Checkbox>

<Checkbox defaultChecked description="Get an email when someone mentions you.">Mentions</Checkbox>

// a set: Field group gives it a legend, a hint and an error
<Field group label="Notify me about" error={error}>
  <Checkbox name="notify" value="comments">Comments</Checkbox>
  <Checkbox name="notify" value="mentions">Mentions</Checkbox>
</Field>

// a group that holds the checked values, with a select-all box
const [tags, setTags] = React.useState(["news"]);
<Field group label="Topics">
  <CheckboxGroup name="topics" value={tags} onValueChange={setTags}>
    <Checkbox selectAll>All topics</Checkbox>
    <Checkbox value="news">News</Checkbox>
    <Checkbox value="tips">Tips</Checkbox>
  </CheckboxGroup>
</Field>

// select all by hand (a table)
<Checkbox checked={all} indeterminate={some && !all} onChange={toggleAll}>Select all</Checkbox>

// no visible label (a table row)
<Checkbox aria-label="Select row" />
```

## When to use

- Choices that take effect when the form is sent, such as accepting the terms.
- Picking any number of options from a list, including none.
- Selecting rows in a table, with a select-all box that shows `indeterminate` when only some are picked.

## When not to use

- A setting that applies at once: use a [Switch](../Switch/README.md).
- One choice from a list: use [radios](../Radio/README.md); checkboxes say "any number".

## Anatomy

Drawn from the `WithDescription` story.

1. **Box** (`.srp-checkbox__control`): the square that shows checked, unchecked or mixed, over the native checkbox.
2. **Check mark** (`.srp-checkbox__icon`): the mark inside the box when it's checked.
3. **Label** (`.srp-checkbox__text`): what checking it means; clicking it checks the box too.
4. **Description** (`.srp-checkbox__description`): optional detail under the label.

## How to use

- The box is drawn from tokens (`appearance: none`) and sits centered on the label's first line; a press anywhere on the label toggles it. `indeterminate` shows a dash for a select-all box when only some items are picked.
- Write the label as a statement that's true when checked ("Email me about replies"), not a question.
- Stack sets vertically: they're quicker to scan than a row.
- For a set whose answer is a list of values, use `CheckboxGroup`. It holds the list, gives every box one `name`, and passes `size`, `variant`, `invalid`, `disabled`, `readOnly` and `required` down.
- Put a `selectAll` box first when people often want all or none. It needs no `value`.
- `variant="card"` makes each box a bordered card, pressed as a whole: for a few choices that each need a sentence or a price (add-ons, features, interests during onboarding). The boxes stay native, so Space, the form value and `selectAll` work as in a plain group. Keep cards to a handful; a long list scans faster as plain boxes.
- `variant="tile"` is a small centered card with no box, for short answers people know at a glance: a topic, a day, a filter. In a horizontal group each tile is as wide as its words; give the group a grid (`className="grid grid-cols-5"`) for tiles of one width. The checkboxes stay native.

```tsx
<Field label="Add-ons" group>
  <CheckboxGroup variant="card" orientation="horizontal" defaultValue={['wrap']}>
    <Checkbox value="wrap" description="Rp 15.000">Gift wrap</Checkbox>
    <Checkbox value="card" description="A printed note, free">Greeting card</Checkbox>
  </CheckboxGroup>
</Field>
```

- Pass an option's icon as `icon`, not inside the label: it gets its own column, and the description starts under the label rather than under the icon.
- `labelPlacement="start"` puts the box at the end of each card, so the titles line up at the card's edge. Use it when the text leads, such as plans with a price, and keep one side for the whole group.

```tsx
<CheckboxGroup variant="card" labelPlacement="start" defaultValue={['wrap']}>
  <Checkbox value="wrap" description="Rp 15.000">Gift wrap</Checkbox>
  <Checkbox value="card" description="A printed note, free">Greeting card</Checkbox>
</CheckboxGroup>
```

### States

| State | Look |
| --- | --- |
| Unchecked | `fill-quaternary` background, 1px `border` |
| Checked | `accent` fill and border, a check in `fg-on-accent` |
| Indeterminate | `accent` fill and border, a dash in `fg-on-accent` |
| Hover | an unchecked box's edge darkens to `border-strong`, with no fill laid over it (an invalid one stays `danger`); a checked or indeterminate box shows its fill at 88% |
| Pressed | With a mouse, an unchecked box keeps its `border-strong` edge; a checked one shows its fill at 76%. On a touch screen a tap changes no fill or edge of its own, as a native checkbox doesn't |
| Focus | From the keyboard: a 2px `fg-accent` outline 2px out (`focus-ring-width`, `focus-ring-offset`), like Button. The gap is transparent, so it reads on any background, and forced-colors mode draws it too |
| Invalid | `danger` border while unchecked, and a `danger` focus ring |
| Read-only | Looks as it is, with a default cursor and no hover change |
| Disabled | Neutral colors at full opacity: a `border` box, filled `fill-secondary` with a `fg-tertiary` tick when checked, and a `fg-tertiary` label; `not-allowed` cursor; also when a parent fieldset (`Field group disabled`) is disabled |
| Card | A `bg-raised` card with a 1px `border` edge and 16px padding, the label in `font-medium` and the description a text size smaller (`text-xs`, or `text-sm` in `lg`); `border-strong` under the pointer; checked, an `accent-subtle` fill and a `fg-accent` border (the tick shows it too); disabled, a `border-subtle` border, or a `fill-secondary` fill with a `border` edge when checked; the focus ring goes around the whole card; invalid, a `danger` border while unchecked; in forced colors, a checked card's border is Highlight |
| Tile | A card with its contents centered, 10px above and below and 16px at the sides, and no box; checked, the edge is 2px as well as `fg-accent`, so the choice isn't color alone |

### Do and don't

- **Do:** Say what a tick turns on: "Email me about orders". (`DoPositiveLabel`)
- **Don't:** A label in the negative, such as "Don't email me", where a tick means no and people have to read it twice. (`DontNegativeLabel`)
- **Do:** Cards for add-ons that each need a line to choose by, such as a price. (`DoCardsWithDetails`)
- **Don't:** Cards for options that explain themselves, such as colors to filter by: plain checkboxes read faster. (`DontCardsForShortOptions`)

## Accessibility

- A press anywhere within 24px of the box or the row counts (WCAG 2.5.8): when the row is shorter, or the box stands alone, its hit area reaches past what is drawn, so nothing moves. On a touch screen it's 44px high, as Apple and Material ask; in a group it stops halfway into the gap, so neighbors never share a point.
- It's a real checkbox: Space toggles it, forms submit it, and screen readers announce checked, unchecked and mixed.
- The label names it. With a description, the checkbox is named by the label alone (`aria-labelledby`) and the description is read after it (`aria-describedby`).
- The check and dash are decorative (`aria-hidden`).
- `readOnly` keeps it focusable and read out with `aria-readonly`, but a click or Space doesn't change it, and `onChange` doesn't run (your `onClick` does). The browser's own `readonly` does nothing on a checkbox, so Checkbox cancels the click. A checked read-only box is still submitted, which `disabled` isn't.
- For a set, use `Field group`: a `<fieldset>` and `<legend>`, so the question is read with each option.
- `CheckboxGroup` is a `role="group"` with `aria-disabled` from its props. A group supports neither `aria-invalid` nor `aria-required`, so `invalid` puts `aria-invalid` on each box, and `required` is each box's native `required` (Field `group` also says "Required" in the legend). `required` means at least one: every box is `required` while none is checked, so the browser won't submit the form, and none is once one is. The browser says "Choose at least one option." (the `selectAtLeastOne` label) rather than its one-box message, which reads as if every box were mandatory.
- Native constraints (`required`) show too: a box that fails them takes the `invalid` border once people have changed it or tried to send the form (`:user-invalid`), never on first paint. Inside a Field, the Field then says which constraint fails, in its error slot (in the provider's words), with `aria-invalid` and the description, so the border is never the only sign; an `error` you pass wins. On its own, the border is only a color: set `invalid` and say the problem in text when you check it yourself. To keep the browser out of it, leave out the attribute and check the value in your own code.
- A `selectAll` box is checked when every enabled box is, and indeterminate (announced as mixed) when only some are. A click checks every enabled box, or clears them when all are checked. Disabled boxes keep their state. It isn't submitted. Server-rendered, it already shows this state, counted from the Checkboxes among the group's children (a box inside a component of your own counts once it mounts).
- Server-rendered, an `indeterminate` box (or a `selectAll` box with some checked) already shows its dash: the markup carries `data-indeterminate` until the script sets the native state, which is what screen readers announce as mixed.
- The label and description keep 4.5:1, the checked fill, focus ring and invalid border 3:1, and the check 4.5:1 on its fill, in every theme (`Checkbox.test.tsx`). The resting border is soft on purpose (`border`: about 1.5:1 in light, 1.4:1 to 1.9:1 in dark), under the 3:1 WCAG 1.4.11 asks of a control's edge: a deliberate design exception. The label beside the box, its fill in dark, the stronger border on hover and the 3:1 focus ring mark it, and more contrast (`data-contrast="more"` or the system setting) brings back a 3:1+ border.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To the checkbox |
| Space | Check or uncheck it (an indeterminate one becomes checked) |

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the native `<input type="checkbox">` (not the wrapper), so a `<label htmlFor>` or a Field can point at it. |
| `children` | node | | The label. Without one, give the checkbox an `aria-label` |
| `size` | `'sm'` \| `'md'` \| `'lg'` | a `SerupaProvider`'s, or `'md'` | A 14px box with `text-xs`, 16px with `text-sm`, 20px with `text-base` |
| `description` | node | | A muted second line under the label, linked with `aria-describedby` (and kept out of the name) |
| `indeterminate` | boolean | `false` | A dash, announced as "mixed". Set it from your state: a click clears it natively, and the next render puts it back if the prop is still true |
| `invalid` | boolean | `false` | A danger border (while unchecked) and focus ring, and `aria-invalid` |
| `variant` | `'plain'` \| `'card'` \| `'tile'` | the group's, or `'plain'` | `'card'`: the box, label and description in a bordered card pressed as a whole |
| `labelPlacement` | `'end'` \| `'start'` | the group's, or `'end'` | The label after the box, or before it, which puts the box at the end of the row or card |
| `icon` | icon \| node | | An icon, or a logo, before the label in a column of its own, so the label and description share one edge. Hidden from screen readers |
| `readOnly` | boolean | `false` | Focusable and read out (`aria-readonly`), but clicks and Space don't change it; a checked box is still submitted |
| `selectAll` | boolean | `false` | In a `CheckboxGroup`: checks or clears every other box; checked when all are, indeterminate when some are |

It leaves out `type` of the `<input>` it renders.

`onCheckedChange(checked, { event })` runs after `onChange` with the new state, the same shape as ToggleButton's `onPressedChange`, so you needn't read `event.target.checked`. Not on a read-only box.

Everything else (`checked`, `defaultChecked`, `onChange`, `name`, `value`, `disabled`, `required`, `id`, `aria-*`) and `ref` go to the `<input type="checkbox">`. In a `CheckboxGroup`, the group sets `name` and `checked` from each box's `value`. `className` and `style` go to the `<label>` around it, which has `data-component="checkbox"` and `data-size`.

### CheckboxGroup

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `(string \| number)[]` | | The checked boxes' values (controlled). Use with `onValueChange` |
| `defaultValue` | `(string \| number)[]` | `[]` | The values checked at first (uncontrolled). A form reset brings them back, also from outside the group: boxes with a `form` attribute reset with that form. |
| `onValueChange` | `(value, details: { event }) => void` | | Called with the new list, in the boxes' order. Numbers stay numbers |
| `name` | `string` | generated | Every box's name, so each checked one is submitted with its value |
| `orientation` | `'vertical'` \| `'horizontal'` | `'vertical'` | Stacked, or a wrapping row |
| `size` | `'sm'` \| `'md'` \| `'lg'` | | The boxes' size, unless a Checkbox sets its own |
| `variant` | `'plain'` \| `'card'` \| `'tile'` | `'plain'` | Every box's look, unless one sets its own. Cards fill the column, or share a wrapping row (each at least 192px) with `orientation="horizontal"`, 12px apart |
| `labelPlacement` | `'end'` \| `'start'` | `'end'` | Every label after its box, or before it, which puts the box at the end of the row or card. Unless one sets its own |
| `invalid` | boolean | `false` | A danger border on every unchecked box, and `aria-invalid` on each box. Field's `error` sets it |
| `disabled` | boolean | `false` | Disables every box |
| `required` | boolean | `false` | At least one box must be checked |
| `readOnly` | boolean | `false` | Every box shows its state without letting it change: focusable and read out (`aria-readonly`), and the form still sends the checked ones, unlike `disabled` |

Other props (`id`, `aria-label`, `aria-labelledby`, `className`…) and `ref` go to the `<div role="group">`, which has `data-component="checkbox-group"` and `data-orientation`.

## Component tokens

Each is an optional override: set it on the page, a container or one checkbox. The list lives in `src/components/Checkbox/checkbox.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from checkbox.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--checkbox-bg` | `fill-quaternary` | The box while unchecked |
| `--checkbox-bg-disabled` | `fill-secondary` | The box when disabled and unchecked: a disabled field's fill, at or above the surface in dark rather than sunk below it |
| `--checkbox-bg-checked` | `accent` | Fill and border when checked or indeterminate |
| `--checkbox-border` | `border` | Border while unchecked |
| `--checkbox-border-hover` | `border-strong` | The unchecked box's border under the pointer: border-strong, as a field's, with no fill laid over it. An invalid box keeps its danger border. |
| `--checkbox-icon-color` | `fg-on-accent` | The check and the dash |
| `--checkbox-label-color` | `fg` | The label |
| `--checkbox-lead-color` | `fg-secondary` | The `icon` beside the label, a step quieter than the label. |
| `--checkbox-description-color` | `fg-secondary` | The description |
| `--checkbox-focus-ring` | `fg-accent` | The focus ring |
| `--checkbox-invalid` | `danger` | Border and focus ring when invalid |
| `--checkbox-card-bg` | `bg-raised` | A card checkbox's background. |
| `--checkbox-card-border` | `border` | A card's border: border, the edge every control has at rest. |
| `--checkbox-card-border-hover` | `border-strong` | A card's border under the pointer. |
| `--checkbox-card-border-checked` | `fg-accent` | A checked card's border. |
| `--checkbox-card-bg-checked` | `accent-subtle` | A checked card's background. |
| `--checkbox-card-border-disabled` | `border-subtle` | A disabled card's border. |
| `--checkbox-card-bg-checked-disabled` | `fill-secondary` | A checked card's background while disabled. |
| `--checkbox-border-disabled` | `border` | Disabled: the edge. |
| `--checkbox-fill-disabled` | `fill-secondary` | Disabled: the fill, whatever its color when enabled. |
| `--checkbox-text-disabled` | `fg-tertiary` | Disabled: the text, icon or mark, in place of fading it (3:1 or more on its background, more with more contrast). |
| `--checkbox-edge-checked` | `accent` | A checked box's edge: the fill's own color |

**States**

| Token | Default | Use |
| --- | --- | --- |
| `--checkbox-fill-hover` | `0.88` | How much of the solid fill shows on hover (88% opacity), as the plan sets it: the surface shows through, so the fill lightens a little. |
| `--checkbox-fill-pressed` | `0.76` | How much of the solid fill stays while held down (76%, the rest black): the fill darkens, as a pressed primary Button's does. |
| `--checkbox-fill-layer-pressed` | `black` | What the solid fill is mixed with while held down (the rest past fill-pressed), so it darkens. |

**Sizing**

| Token | Default | Use |
| --- | --- | --- |
| `--checkbox-size-sm` | `spacing-3.5` | Box size, sm (14px). |
| `--checkbox-size-md` | `spacing-4` | Box size, md (16px, default). |
| `--checkbox-size-lg` | `spacing-5` | Box size, lg (20px). |
| `--checkbox-icon-size-sm` | `spacing-3` | Check size, sm (12px). |
| `--checkbox-icon-size-md` | `spacing-3.5` | Check size, md (14px). |
| `--checkbox-icon-size-lg` | `spacing-4` | Check size, lg (16px). |
| `--checkbox-card-min-width` | `spacing-48` | The narrowest a card gets in a horizontal group before the row wraps (192px). |
| `--checkbox-tile-min-width` | `spacing-12` | The narrowest a tile gets in a horizontal group (48px). |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--checkbox-gap` | `spacing-2` | Box to label (8px) |
| `--checkbox-group-gap` | `spacing-2` | Between boxes in a CheckboxGroup stack, and between rows (8px) |
| `--checkbox-group-gap-horizontal` | `spacing-4` | Between boxes in a CheckboxGroup row (16px) |
| `--checkbox-card-padding` | `spacing-4` | Space inside a card (16px). |
| `--checkbox-card-gap` | `spacing-3` | Space between a card's box and its text (12px). |
| `--checkbox-card-group-gap` | `spacing-3` | Space between cards in a group (12px). |
| `--checkbox-tile-group-gap` | `spacing-2` | Space between tiles in a group (8px). |
| `--checkbox-tile-padding-block` | `spacing-2.5` | Space above and below a tile’s contents (10px). |
| `--checkbox-tile-padding-inline` | `spacing-4` | Space at a tile’s sides (16px). |

**Type**

| Token | Default | Use |
| --- | --- | --- |
| `--checkbox-card-label-weight` | `font-medium` | A card's label weight (500). |

**Border**

| Token | Default | Use |
| --- | --- | --- |
| `--checkbox-border-width` | `border-width-1` | Border width (1px) |
| `--checkbox-radius` | `radius-inner` | Corner radius (4px) |

**Radius**

| Token | Default | Use |
| --- | --- | --- |
| `--checkbox-card-radius` | `radius-surface` | A card's corners (8px). |

**Motion**

| Token | Default | Use |
| --- | --- | --- |
| `--checkbox-press-scale` | `scale-100` | Size of the box while it's held down. 100%: off by default, since a press shows as the held colors (bg-pressed, border-pressed, bg-checked-pressed). Set it, e.g. to `var(--scale-90)`, to add a shrink. |
<!-- token-table:end -->
