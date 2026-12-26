# Badge

A short label for status, counts and categories, optionally clickable. One size (20px tall, `text-xs`, 12px icons) in three styles (**subtle**, **solid**, **outline**), six tones built on the status colors and 17 palette tones for categories and tags. Every tone and style keeps 4.5:1 text in every theme, apart from three bright solid tones noted under Accessibility. Extras: a status dot, a leading icon, a count and a remove button. States: hover, focus and active on clickable badges, and loading on any badge.

**Also called:** tag, chip, pill, label.

```jsx
import { Badge, Icon } from '@diki-stwn/serupa-ds';

<Badge>Draft</Badge>                                    // subtle, neutral
<Badge tone="success" dot>Online</Badge>
<Badge variant="solid" tone="danger" dot ping>Live</Badge>          // live states only
<Badge tone="warning" startIcon="schedule">Pending</Badge>
<Badge variant="solid" tone="primary">New</Badge>
<Badge variant="outline" tone="info">Beta</Badge>
<Badge tone="violet" onRemove={() => removeTag("Design")}>Design</Badge>

// "something new", no number: a lone indicator dot on the corner of the control
<button aria-label="Notifications, new" className="relative">
  <Icon name="notifications" />
  <Badge dot tone="danger" className="absolute top-0 right-0" />
</button>

// clickable: a button or a link, with hover, focus and active states
<Badge tone="success" dot onClick={openFilter}>Open</Badge>
<Badge tone="info" href="/docs">Docs</Badge>
<Badge variant="solid" tone="primary" loading={saving} onClick={retry}>Retry</Badge>

// a count on an icon button: name the button, hide the number
<button aria-label="Notifications, 5 unread">
  <Icon name="notifications" />
  <Badge variant="solid" tone="danger" count={5} aria-hidden="true" />
</button>
```

## When to use

- The status of an item in a table, a list or a card: "Draft", "Paid", "Failed".
- Tags and categories on an item, including filter chips people can remove.
- A count or a "something new" dot on an icon or a nav item, such as unread messages.

## When not to use

- An action: use [Button](../Button/README.md) instead. A badge is a label first. Make it clickable when the badge itself is the natural target (a status that opens its filter, a tag that links to its page).
- A message that needs a sentence, or that people must act on: use [Alert](../Alert/README.md) instead.
- Picking one option from a few: use [SegmentedControl](../SegmentedControl/README.md) instead.

## Anatomy

Drawn from the `Extras` story.

1. **Dot** (`.srp-badge__dot`): an optional mark of the tone before the label.
2. **Label** (`.srp-badge__label`): the word or number the badge says.
3. **Remove** (`.srp-badge__remove`): takes the badge away, when it can be removed (a filter, a tag).

## How to use

- Keep the label to one or two words. A longer one ends in an ellipsis, and only a mouse can show the rest.
- Use status tones (`success`, `warning`, `danger`, `info`) for status and palette tones (`teal`, `violet` and the rest) for categories. A red or green category reads as a status.
- Use `subtle` by default, `solid` for one strong badge per row or card, and `outline` on busy or tinted surfaces.
- Use `dot` for live states such as "Online". A `dot` with nothing else is an indicator for the corner of an icon or avatar: place it yourself, and switch to `count` once you know how many. It can't be clicked or removed.
- Add `ping` only to a dot for something happening now, such as "Recording", and turn it off when that ends: motion that lasts more than 5 seconds must be stoppable (WCAG 2.2.2).
- `count` shows "99+" past `max`, while screen readers hear the real number, and nothing at 0 unless you set `showZero`.
- `onRemove` adds a × button named "Remove" and the label, for filter chips and tags.
- Only a badge with `onClick` or `href` reacts to hover and press, so a plain status never looks clickable.

### Do and don't

- **Do:** Keep the label to a word or two. (`DoShortLabel`)
- **Don't:** Put a sentence in a badge: it gets cut off, and the full text shows only on hover. (`DontSentence`)
- **Do:** Use palette tones for categories, such as teams or topics. (`DoPaletteForCategories`)
- **Don't:** Use status tones for categories: a red or green team reads as a problem or a success. (`DontStatusForCategories`)

## Accessibility

- Every tone and style keeps 4.5:1 text, and outline borders 3:1, in every theme, under the pointer and pressed too, but three: white text on the bright solid success (3.3:1), sky info (2.77:1) and amber warning (2.15:1), accepted exceptions. With more contrast danger and info are a step darker. `Badge.test.tsx` checks all 69 combinations in each theme.
- Don't rely on color alone: say the status in the label ("Failed", not just a red badge). The dot and icons are decorative and hidden from screen readers.
- An indicator dot is hidden from screen readers. Say what it means on the control it sits on ("Notifications, new"), or give the dot an `aria-label` (it then becomes `role="img"`).
- A number alone means little to a screen reader. Name the control the count sits on ("Notifications, 5 unread") and hide the badge with `aria-hidden`, or give the badge an `aria-label`.
- A clickable badge is a real `<button>` or link, so Tab, Enter and Space work and screen readers announce it as one. Its label is its name; make it say what happens ("Filter: Open"), not just the status.
- While loading, the label stays in the accessibility tree (the badge keeps its name), `aria-busy` is set and `loadingLabel` is announced once.
- The remove button is reachable with Tab and pressed with Enter or Space. When `onRemove` takes the badge away and its × had focus, focus moves to the next tag's × in the same list, or the one before it after the last tag, so it isn't lost on the page. After the last tag, or to put focus somewhere else (such as the input that adds tags), move it in `onRemove`: the badge leaves focus alone then.
- In forced-colors (high-contrast) mode every badge gets a visible border.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To a clickable badge (a `<button>` or link), or to a badge's remove button (a clickable badge has none) |
| Enter, Space | Press a clickable badge (Enter only, on a link), or the remove button |

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root `<span>`. |
| `variant` | `'subtle'` \| `'solid'` \| `'outline'` | `'subtle'` | The style |
| `tone` | `'neutral'` \| `'primary'` \| `'success'` \| `'warning'` \| `'danger'` \| `'info'` \| a palette family (`'red'` … `'rose'`) | `'neutral'` | The color |
| `dot` | boolean | `false` | A 6px status dot before the label, in the text color. With no label, icon or count, a lone indicator dot (see Extras) |
| `ping` | boolean | `false` | With `dot` (in a label or the indicator): the dot pings, growing and fading every second. For live states. Ignored without a dot |
| `startIcon` | icon name or element | | An icon before the label (Material Symbols or custom icon name); replaces the dot |
| `count` | number | | Makes it a count badge: a round pill with the number. 0 renders nothing |
| `max` | number | `99` | Past this, the count shows `99+` |
| `showZero` | boolean | `false` | Show a count of 0 |
| `onRemove` | function | | Adds a × button at the end that calls it |
| `removeLabel` | string | `'Remove'` | The × button's accessible name, before the label: "Remove Design" |
| `onClick` | function | | Renders a `<button type="button">` with hover, focus and active states. `onRemove` is ignored then (a button can't hold another button) |
| `href` | string | | Renders a link (the component set with `Serupa.configure({ link })`, `<a>` by default) with the same states; `target="_blank"` gets `rel="noopener noreferrer"` |
| `disabled` | boolean | `false` | With `onClick`: a native disabled button, in the neutral disabled colors with no states |
| `loading` | boolean | `false` | A ring at the icon size replaces the content and the badge keeps its width. Sets `aria-busy`; on a clickable badge also `aria-disabled`, and clicks, Enter and Space do nothing while focus stays. A remove button is disabled meanwhile. Once the ring shows, it stays at least 500ms, so loading that ends a moment later doesn't flash it |
| `loadingLabel` | string | `'Loading…'` | Said to screen readers when loading starts, not shown ("" says nothing) |

Any other attribute (`className`, `style`, `title`, `type`, `aria-*`, `data-*`, `ref`) goes to the outer element: a `<span>`, or the `<button>` or link when clickable. Every badge has `data-component="badge"`, `data-variant` and `data-tone` for tests, plus `data-interactive` when clickable and `data-loading` while loading.

## Component tokens

Each is an optional override: set it on the page, a container or one badge. Unset, it uses the shared token below. The list lives in `src/components/Badge/badge.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from badge.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--badge-neutral-subtle-bg` | `fill-tertiary` | Neutral subtle: fill (the quiet fill-tertiary, as a table header) |
| `--badge-neutral-subtle-text` | `fg` | Neutral subtle: text and icon |
| `--badge-neutral-solid-bg` | `bg-inverse` | Neutral solid: fill |
| `--badge-neutral-solid-text` | `fg-inverse` | Neutral solid: text and icon |
| `--badge-neutral-outline-text` | `fg` | Neutral outline: text and icon |
| `--badge-neutral-outline-border` | `border` | Neutral outline: border |
| `--badge-primary-subtle-bg` | `accent-subtle` | Primary subtle: fill |
| `--badge-primary-subtle-text` | `fg-accent` | Primary subtle: text and icon |
| `--badge-primary-solid-bg` | `accent` | Primary solid: fill |
| `--badge-primary-solid-text` | `fg-on-accent` | Primary solid: text and icon |
| `--badge-primary-outline-text` | `fg-accent` | Primary outline: text and icon |
| `--badge-primary-outline-border` | `fg-accent` | Primary outline: border |
| `--badge-success-subtle-bg` | `success-subtle` | Success subtle: fill |
| `--badge-success-subtle-text` | `fg-success` | Success subtle: text and icon |
| `--badge-success-solid-bg` | `success` | Success solid: fill |
| `--badge-success-solid-text` | `white` | Success solid: text and icon |
| `--badge-success-outline-text` | `fg-success` | Success outline: text and icon |
| `--badge-success-outline-border` | `success` | Success outline: border |
| `--badge-warning-subtle-bg` | `warning-subtle` | Warning subtle: fill |
| `--badge-warning-subtle-text` | `fg-warning` | Warning subtle: text and icon |
| `--badge-warning-solid-bg` | `warning` | Warning solid: fill |
| `--badge-warning-solid-text` | `white` | Warning solid: text and icon |
| `--badge-warning-outline-text` | `fg-warning` | Warning outline: text and icon |
| `--badge-warning-outline-border` | `warning` | Warning outline: border |
| `--badge-danger-subtle-bg` | `danger-subtle` | Danger subtle: fill |
| `--badge-danger-subtle-text` | `fg-danger` | Danger subtle: text and icon |
| `--badge-danger-solid-bg` | `danger` | Danger solid: fill |
| `--badge-danger-solid-text` | `white` | Danger solid: text and icon |
| `--badge-danger-outline-text` | `fg-danger` | Danger outline: text and icon |
| `--badge-danger-outline-border` | `danger` | Danger outline: border |
| `--badge-info-subtle-bg` | `info-subtle` | Info subtle: fill |
| `--badge-info-subtle-text` | `fg-info` | Info subtle: text and icon |
| `--badge-info-solid-bg` | `info` | Info solid: fill |
| `--badge-info-solid-text` | `white` | Info solid: text and icon |
| `--badge-info-outline-text` | `fg-info` | Info outline: text and icon |
| `--badge-info-outline-border` | `info` | Info outline: border |
| `--badge-indicator-ring-color` | `bg` | The indicator's ring color. Unset, it takes the fill behind the dot (--surface-behind, which the page and every surface set), else surface. |
| `--badge-border-disabled` | `border` | Disabled: the edge. |
| `--badge-fill-disabled` | `fill-secondary` | Disabled: the fill, whatever its color when enabled. |
| `--badge-text-disabled` | `fg-tertiary` | Disabled: the text, icon or mark, in place of fading it (3:1 or more on its background, more with more contrast). |

**Sizing**

| Token | Default | Use |
| --- | --- | --- |
| `--badge-height` | `spacing-5` | Height (20px) |
| `--badge-icon-size` | `spacing-3` | Icon size (12px): leading icon, ×, loading ring, the dot box's height |
| `--badge-dot-size` | `spacing-1.5` | Status dot (6px) |
| `--badge-indicator-size` | `spacing-2` | The lone indicator dot (8px) |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--badge-padding-x` | `spacing-1.5` | Side padding (6px) |
| `--badge-icon-offset` | `spacing-0.5` | Extra padding on the text side when there's an icon (or dot, or ×) on one side only (2px) |
| `--badge-gap` | `spacing-1` | Gap between the dot or icon, the label and the × (4px) |

**Border**

| Token | Default | Use |
| --- | --- | --- |
| `--badge-border-width` | `border-width-1` | Border width (subtle and outline badges, and every badge in forced-colors mode) |
| `--badge-radius` | `radius-control` | Corner radius (6px), like Button. Count badges are always fully round |
| `--badge-subtle-border` | `0.2` | Strength of the subtle badge's outline, in its text color (20%). Set `0%` for no outline |
| `--badge-indicator-ring` | `border-width-2` | The indicator's ring in the surface color (2px) |

**States**

| Token | Default | Use |
| --- | --- | --- |
| `--badge-hover-layer` | `0.1` | Clickable badges: the hover layer's strength (10%) |
| `--badge-active-layer` | `0.15` | Clickable badges: the layer while pressed (15%) |
| `--badge-state-text` | `0.3` | Clickable subtle and outline badges: how far the text moves toward black (light) or white (dark) on hover and press (30%) |
| `--badge-focus-ring` | `fg-accent` | Clickable badges: the keyboard focus ring |

**Motion**

| Token | Default | Use |
| --- | --- | --- |
| `--badge-press-scale` | `scale-100` | Clickable badges: size while pressed. 100%: off by default, since a press shows as the stronger state layer (active-layer). Set it, e.g. to `var(--scale-97)`, to add a shrink. |
| `--badge-press-duration` | `motion-press` | How fast the press scales down (100ms). The release comes back over `motion-release` with `ease-enter`. |
| `--badge-loading-duration` | `motion-enter-sm` | Cross-fade between the content and the loading ring (150ms) |

**Opacity**

| Token | Default | Use |
| --- | --- | --- |
| `--badge-remove-opacity` | `0.7` | The remove button's ✕ at rest (70%); it shows in full on hover and focus. |
<!-- token-table:end -->
