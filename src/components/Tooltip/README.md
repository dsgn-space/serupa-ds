# Tooltip

A short hint about one element, shown while it's hovered or focused: what an icon button does, a keyboard shortcut, why something is unavailable. It sits next to the element in the browser's top layer, so nothing on the page can cover or clip it.

**Also called:** hint, info tooltip.

```jsx
import { Tooltip, Icon, IconButton, Button } from '@diki-stwn/serupa-ds';

<Tooltip content="Download as PDF">
  <IconButton icon="download" label="Download" />
</Tooltip>

<Tooltip content="Ctrl + S" placement="bottom">
  <Button>Save</Button>
</Tooltip>

// the tooltip is the only name: role="label"
<Tooltip content="Settings" role="label">
  <button className="…"><Icon name="settings" /></button>
</Tooltip>
```

## When to use

- Naming an icon-only button, such as Download or Settings.
- Showing a keyboard shortcut for a control.
- Saying why a control is unavailable.

## When not to use

- Content with links, buttons or fields: use a [Popover](../Popover/README.md) instead. People can't reach anything inside a tooltip: focus leaving the element hides it, and a tap on a touch screen doesn't show it. A link on its inverse fill also reads under 4.5:1 in every theme (1.84:1 to 3.43:1). A focusable element in `content` warns once in development (`tooltip-interactive`).
- Anything people need to do the task: put it in the page instead, such as the `hint` of a [Field](../Field/README.md). Touch screens have no hover.
- Error or status messages: use the error in [Field](../Field/README.md) or an [Alert](../Alert/README.md) instead.

## Anatomy

Drawn from the `Bottom` story.

1. **Trigger** (`.srp-icon-btn`): the control the tooltip describes.
2. **Tooltip** (`.srp-tooltip`): the hint, on hover and on keyboard focus.

## How to use

- The trigger is one element that passes its ref and props on to a DOM element: a Button, IconButton or link, or your own component written with `React.forwardRef` (or the `ref` prop in React 19) that spreads what it gets. A text, several elements or a Fragment throws an error that names the component, and a trigger that drops its ref warns once in the console ("Serupa: Tooltip's trigger doesn't forward its ref to an element.").
- Keep `content` to a short line of text, a few words where you can.
- A label in the element cut with an ellipsis (a long Button label in a narrow column) shows in full on its own line over `content`, since the tooltip takes the place of the title the Button would give it. Screen readers don't hear it twice: that line is hidden from them, as it is already the element's name. With `role="label"` the content is the name, so it isn't added.
- Use `role="label"` only when the tooltip is the element's only name; otherwise keep the default, which adds to the element's own name.
- An IconButton already shows its label in a Tooltip. Wrap it in your own only to say more than the label: yours replaces the built-in one.
- For a shortcut, put a small [Kbd](../Kbd/README.md) after the words, and `aria-keyshortcuts` on the control: `content={<span className="inline-flex items-center gap-2">Search <Kbd keys={["mod", "K"]} size="sm" /></span>}`. In a tooltip the key is a soft flat fill with no edge.
- A Tooltip can be the `trigger` of a Menu or Popover (`<Menu trigger={<Tooltip content="More"><IconButton … /></Tooltip>}>`): the props and ref they add pass through to the element, with its own handlers run first and its own id kept.
- Keep the default `placement` unless it covers something people need to see.

### Do and don't

- **Do:** Name an icon-only button in a word or two. (`DoNameIcon`)
- **Don't:** Hide what people need to finish the task, such as a password rule, in a tooltip: a tap on a touch screen doesn't show it. Put it in the [Field](../Field/README.md)'s `hint`. (`DontNeededInfo`)

## Accessibility

- It shows on keyboard focus as well as hover, and only for the focus ring (not after a click). A tap on a touch screen doesn't show it, and a press anywhere outside hides it.
- The element points at the tooltip with `interestfor` (interest invokers), so where the browser has them (Chrome 142 and later, including on Android), a long press on a touch screen shows it at once. The browser's own showing is canceled and the tooltip shows itself, so the delay, the warm-up and Escape stay the same with a mouse or the keyboard. Elsewhere the attribute does nothing. It works on a `<button>` or a link.
- WCAG 1.4.13: Escape hides it from anywhere, the pointer can move onto it without it closing, and it stays until the pointer or focus leaves.
- Don't put anything only in a tooltip that people need to do the task: touch screens have no hover, and few people know a long press shows it.
- A disabled `<button>` can't take focus or hover events, so a tooltip on it never shows. For a Serupa [Button](../Button/README.md), pass `disabledReason` with `disabled`: it stays focusable, and a Tooltip with the same words shows on hover and focus. For other elements, use `aria-disabled` instead of `disabled`.
- It fades in and slides 4px away from the element over 150ms, and fades and slides back over 100ms as it hides; with `prefers-reduced-motion` it only fades. Moving from one tooltip to the next (the warm-up) swaps them at once, with no fade either way. Firefox and Safari can't keep a hiding tooltip in the top layer yet, so there it hides at once.
- The text keeps 4.5:1 on the tooltip in every theme (`Tooltip.test.tsx`). In forced-colors mode it gets a border.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To the element: the tooltip shows with its focus ring |
| Escape | Hides it, from anywhere, without closing a Dialog or Menu around it |

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `content` | node | required | A short line of text. No links or buttons: people can't reach them |
| `children` | one element | required | Something that takes focus: a Button, IconButton or link. It gets the events and the `aria-` wiring, and keeps its own handlers and ref |
| `placement` | `'top'` \| `'bottom'` \| `'left'` \| `'right'`, each with `-start` or `-end` | `'top'` | Where it goes. It flips to the other side when there's no room and slides to stay on screen |
| `openDelay` | number | `400` | Milliseconds the pointer rests before it shows. Keyboard focus shows it at once, and so does the pointer while another tooltip is open or closed less than 300ms ago (the warm-up) |
| `role` | `'description'` \| `'label'` | `'description'` | Adds to the element's name (`aria-describedby`), or is its name (`aria-labelledby`). An `aria-label` on the element that says something else stays its name |
| `open`, `onOpenChange` | boolean, function | | Control it yourself. onOpenChange(open, { reason }) says why: `'hover'`, `'focus'`, `'blur'`, `'trigger'` (a press on the element), `'escape'` or `'outside'` |
| `defaultOpen` | boolean | `false` | Shown at first, without controlling it |
| `disabled` | boolean | `false` | Never shows |

`id` isn't a prop of its own: an id given here goes to the trigger, unless the trigger has one, which stays. The tooltip's id is made for you.

`className` and `style` go to the tooltip, which has `role="tooltip"`, `data-component="tooltip"`, `data-state` and `data-side`.

## Component tokens

Each is an optional override: set it on the page, a container or one tooltip. The list lives in `src/components/Tooltip/tooltip.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from tooltip.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--tooltip-bg` | `bg-inverse` | The background: the inverse surface, so it stands out in light and dark themes. |
| `--tooltip-text` | `fg-inverse` | The text (4.5:1 on the background). |
| `--tooltip-shadow` | `elevation-raised` | The shadow. |
| `--tooltip-radius` | `radius-control` | The corners (6px). |
| `--tooltip-padding-x` | `spacing-2` | Padding at the sides (8px). |
| `--tooltip-padding-y` | `spacing-1` | Padding at the top and bottom (4px). |
| `--tooltip-offset` | `spacing-1.5` | The gap between the tooltip and what it describes (6px). |
| `--tooltip-max-width` | `spacing-60` | The widest a tooltip gets before it wraps (240px). |
| `--tooltip-z-index` | `z-tooltip` | The stacking level where the browser has no top layer (popover). |
| `--tooltip-key-fill` | `0.16` | How much of the text's color fills a key (Kbd) in it: a flat, soft fill, with no edge. |
<!-- token-table:end -->
