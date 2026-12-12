# SegmentedControl

Picks one of a few options shown side by side, such as a view (List, Board) or a period (Day, Week, Month). It's a radio group drawn as segments, with the selection sliding between them.

**Also called:** segmented button, button toggle group.

```tsx
import { SegmentedControl } from "@diki-stwn/serupa-ds";

<SegmentedControl aria-label="Period" defaultValue="week"
  options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />

<SegmentedControl aria-label="View" value={view} onValueChange={setView}
  options={[{ value: "list", icon: "list", label: "List" }, { value: "board", icon: "view_kanban", label: "Board" }]} />

<SegmentedControl aria-label="Text alignment" size="sm" options={[
  { value: "left", icon: "format_align_left", "aria-label": "Left" },
  { value: "center", icon: "format_align_center", "aria-label": "Center" },
]} />
```

## When to use

- Switching how the same content is shown, such as List and Board.
- One choice from 2 to about 5 short options that applies right away, such as Day, Week, Month.

## When not to use

- Switching panels of content: use [Tabs](../Tabs/README.md).
- Tools that share one value, such as alignment (one on) or text styles (any number on): use a [ToggleGroup](../ToggleGroup/README.md). On/off buttons that each keep their own state: [ToggleButton](../ToggleButton/README.md)s in a [ButtonGroup](../ButtonGroup/README.md). A SegmentedControl picks a view or a value, and is one Tab stop with arrows, as [Choose a component](../../../docs/ChooseAComponent.mdx) explains.
- More than about five options: use [RadioGroup](../Radio/README.md) or [Select](../Select/README.md).

## Anatomy

Drawn from the `WithIcons` story.

1. **Item** (`.srp-segmented__item`): one choice, a radio in a group.
2. **Selected item** (`.srp-segmented__item--selected`): the choice that's on, in the text color (`--segmented-control-text-selected`) rather than the muted one.
3. **Icon** (`.srp-segmented__icon`): an optional picture of the choice.
4. **Label** (`.srp-segmented__label`): the choice, in words.

Once the script runs, the raised surface under the selected item is the **indicator** (`.srp-segmented__indicator`), its own element that slides to the new choice and that the `--segmented-control-indicator*` tokens style. Before that, in the page's first paint from the server, the selected item draws the surface itself, so style the surface through those tokens rather than on `.srp-segmented__item--selected`.

## Usage

- Keep labels to one or two words, so the segments stay short and even. Use nouns for what each one shows ("List", "Board"), not verbs.
- Use words in every segment or icons in every segment, not a mix: segments with words beside icon-only ones look unequal and read unevenly.
- Every segment picks a value. Don't make one an action ("Add view"): put that in a Button next to the control.
- When the segments don't all fit, they share the width by content: short labels stay whole and a long one ends in an ellipsis, with its full label as its title on hover. That title isn't there for touch or the keyboard, so keep labels short enough to fit the narrowest screen, or use a [Select](../Select/README.md).
- Give an icon-only segment an `aria-label`, and use icons alone only when they're widely understood.
- Icon-only segments are at least 24px wide, so even in `sm` their centers are 24px apart, which meets WCAG 2.2's target size (2.5.8).
- Use `fullWidth` in narrow spaces such as a panel or a phone layout, and match the `size` to the controls beside it.

### Do and don't

- **Do:** Keep each label to one or two words: "Newest", "Oldest", "Popular". (`DoShortLabels`)
- **Don't:** Write sentences as labels: the segments come out uneven and cut off in a narrow space. (`DontSentences`)

## Accessibility

- Every option takes a press over at least 24px of height (WCAG 2.5.8), also at `size="sm"`, where options are drawn 18px tall, without taking more room. On a touch screen it's 44px high, as Apple and Material ask (the width stays, so segments never overlap).
- `role="radiogroup"` with `role="radio"` segments and `aria-checked`.
- In a [Field](../Field/README.md), the label names the radiogroup through `aria-labelledby`, and the hint and error describe it. Its own `aria-label` or `aria-labelledby` wins.
- The outline is the same soft hairline as a form field's (`border-control`), under the 3:1 WCAG 1.4.11 asks of a control's edge, by design, as fields are: the control also shows by its track (the same `bg-control-sunken` as Switch and Slider) and its raised selection, and more contrast (`data-contrast="more"` or the system setting) brings back a 3:1 outline. Labels keep 4.5:1 in every theme (`SegmentedControl.test.tsx`). The selected segment changes three ways (a raised surface, an outline and a darker label), so it doesn't rely on one color. In forced colors (Windows high contrast) the selection is Highlight and its label HighlightText, exactly as set, so the browser's text backplate can't hide the label, and hovering the selected segment keeps it HighlightText.
- `invalid` sets `aria-invalid` on the group and turns its outline danger (3:1 on the page in every theme); `required` sets `aria-required`. Put the reason in text next to it: inside a [Field](../Field/README.md), its `error` and `required` do all of this.
- `readOnly` sets `aria-readonly`. Segments stay focusable and the arrow keys move focus between them, so people can hear every option, but neither a click nor a key changes the selection. With `name`, the value is still sent with the form, which `disabled` doesn't do.
- The selection slides over 200ms, and jumps with `prefers-reduced-motion` or when an arrow key picks the segment.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To the selected segment: the control is one Tab stop |
| Right / Down | The next segment, selecting it (Left and Right swap in right-to-left pages), skipping disabled ones and wrapping |
| Left / Up | The previous segment, the same way |
| Home / End | The first or last segment |

Your `onKeyDown` runs before the control's own keys, so `e.preventDefault()` in it overrides one. `onFocus` and `onBlur` fire when focus enters or leaves the control, not as the arrow keys move between segments, so a form library's "touched on blur" waits until people leave it.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root `<div role="radiogroup">`. A `<label htmlFor>` can't name it; inside a Field, the Field's label names it through this id. |
| `options` | `{ value, label?, icon?, 'aria-label'?, disabled? }[]` | | The segments, in order. An icon-only segment needs `aria-label`. |
| `value` | `V` | | Controlled. `V` is the segments' values, a `string` by default: it's inferred from `options`, or given as `SegmentedControl<'list' \| 'board'>`, so `onValueChange` gets that union; given, a value outside it is a type error. |
| `defaultValue` | `V` | the first enabled option | Uncontrolled. |
| `onValueChange` | `(value: V) => void` | | When a different segment is chosen. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 24, 32 or 44px tall, like the control heights, so it lines up with an Input, Select or Button of the same size. |
| `fullWidth` | `boolean` | `false` | Fills its container with equal segments. When a label doesn't fit its equal share, the segments share the width by content instead, still filling it, so short labels give their spare room to long ones. |
| `disabled` | `boolean` | `false` | |
| `invalid` | `boolean` | `false` | A danger outline and `aria-invalid`. Field's `error` sets it. |
| `required` | `boolean` | `false` | `aria-required` on the group. Field's `required` sets it. |
| `readOnly` | `boolean` | `false` | Focusable and read out, but the selection doesn't change; the value is still submitted. |
| `name` | `string` | | Sends the value with a form, in a hidden input. |
| `form` | `string` | | The id of a form it sits outside of: its hidden input submits, and resets, with that form. |

Name it with `aria-label` or `aria-labelledby`. `className`, `ref` and other props go to the root `<div>`. Its `focus()` and `autoFocus` move focus to the selected segment, or else the first one that isn't disabled, so a form library that focuses the first invalid field after a failed submit lands on it.

## Component tokens

Each is an optional override: set it on the page, a container or one control. The list lives in `src/components/SegmentedControl/segmented-control.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from segmented-control.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--segmented-control-bg` | `bg-control-sunken` | The track behind the segments: the same track color as Switch and Slider (zinc-200 in light, zinc-700 in dark). |
| `--segmented-control-border` | `separator-strong` | The control's outline: the same soft hairline as a form field's (under 3:1 by design, as field-border is; more contrast brings back 3:1). |
| `--segmented-control-indicator` | `bg-control` | The selected segment's background: white in light themes (a dark theme takes indicator-dark). |
| `--segmented-control-indicator-dark` | `bg-neutral-pressed` | The selected segment's background in a dark theme: solid zinc-500, so it stands out on the translucent track as white does in light, whatever surface the control is on, and white text keeps 4.5:1 on it. |
| `--segmented-control-indicator-border` | `separator-strong` | The selected segment's outline: the field's hairline, the selection standing out by its raised surface and shadow. |
| `--segmented-control-text` | `fg-secondary` | The other segments' labels: fg-secondary, so they keep 4.5:1 on the sunken track on any surface (fg-muted fell to about 3:1 on it). |
| `--segmented-control-text-selected` | `fg` | The selected segment's label. |
| `--segmented-control-text-hover` | `fg` | A segment's label on hover. |
| `--segmented-control-wash-pressed` | `fg` | The color washed over an unselected segment while it's held down, at layer-pressed strength. The selected one shows no pressed state. |
| `--segmented-control-focus-ring` | `focus-ring` | A segment's keyboard focus ring. |
| `--segmented-control-invalid` | `border-danger` | The outline when invalid (3:1 on the surface). |
| `--segmented-control-border-disabled` | `separator-strong` | Disabled: the edge. |
| `--segmented-control-text-disabled` | `fg-tertiary` | Disabled: the text, icon or mark, in place of fading it (3:1 or more on its background, more with more contrast). |

**Shadow**

| Token | Default | Use |
| --- | --- | --- |
| `--segmented-control-indicator-shadow` | `elevation-part` | The selected segment's shadow. |

**Radius**

| Token | Default | Use |
| --- | --- | --- |
| `--segmented-control-radius` | `radius-control` | The control's corners (6px). |
| `--segmented-control-indicator-radius` | `radius-inner` | The selection's and each segment's corners. Unset, they nest in the track's: its radius less its padding and border (3px), following the brand and data-radius. |

**Sizing**

| Token | Default | Use |
| --- | --- | --- |
| `--segmented-control-height-sm` | `control-height-sm` | size="sm" (24px). |
| `--segmented-control-height-md` | `control-height-md` | size="md", the default (32px). |
| `--segmented-control-height-lg` | `control-height-lg` | size="lg" (44px). |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--segmented-control-padding` | `spacing-0.5` | Space between the outline and the segments (2px). |
| `--segmented-control-padding-x` | `spacing-3` | Space on each side of a segment's label (12px). |
| `--segmented-control-padding-x-lg` | `spacing-4` | Space on each side of a segment's label, size="lg" (16px). |
| `--segmented-control-gap` | `spacing-1.5` | Space between a segment's icon and label (6px). |

**Type**

| Token | Default | Use |
| --- | --- | --- |
| `--segmented-control-weight` | `font-medium` | The labels' weight (500). |

**Motion**

| Token | Default | Use |
| --- | --- | --- |
| `--segmented-control-duration` | `motion-change-md` | How long the selection takes to slide to a new segment. |
| `--segmented-control-press-scale` | `scale-100` | Size of a segment while it's held down. 100%: off by default, since a press shows as the held wash (layer-pressed). Set it, e.g. to `var(--scale-95)`, to add a shrink. |
| `--segmented-control-layer-pressed` | `opacity-10` | How strong the wash of the text color is on a segment while it's held down (10%). |
<!-- token-table:end -->
