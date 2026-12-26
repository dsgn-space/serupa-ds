# Button

Triggers an action: submitting a form, opening a dialog, confirming or canceling. With `href` it becomes a link that looks like a button, for navigation. Every variant also has a destructive version; every value comes from this system's tokens.

**Also called:** call to action, CTA.

```jsx
import { Button, IconButton, buttonClass } from '@diki-stwn/serupa-ds';

<Button>Save changes</Button>
<Button variant="outline">Cancel</Button>
<Button destructive>Delete project</Button>
<Button variant="outline" destructive>Delete</Button>
<Button startIcon="add">New project</Button>
<Button variant="outline" endIcon="arrow_forward">Continue</Button>
<IconButton icon="settings" label="Settings" />
<Button loading={saving} startIcon="save">Save changes</Button>
<IconButton size="sm" destructive icon="delete" label="Remove" />
<Button href="/signup" endIcon="arrow_forward">Get started</Button>
<Button href="https://example.com" target="_blank" variant="link">Help</Button>
<label className={buttonClass({ variant: 'outline' })}>Upload <input type="file" hidden /></label>
```

## When to use

- Someone starts an action on the page: submitting a form, saving, opening a dialog, confirming or canceling.
- A call to action that goes to another page and should stand out more than a text link, such as "Get started" (give it an `href`).
- The confirming step of an action that deletes something or can't be undone (with `destructive`).

## When not to use

- A link inside a sentence, or a list of links: use [Link](../Link/README.md) instead.
- An icon on its own: use [IconButton](../IconButton/README.md), which makes the label required.
- A setting that stays on or off, such as bold or mute: use [ToggleButton](../ToggleButton/README.md).
- One choice out of a few options shown side by side: use [SegmentedControl](../SegmentedControl/README.md).
- A list of actions behind one button: use [Menu](../Menu/README.md).

## Anatomy

Drawn from the `States` story.

1. **Icon** (`.srp-btn__icon`): an optional picture before the label (`startIcon`) or after it (`endIcon`), or the whole of an icon-only button.
2. **Label** (`.srp-btn__label`): what the button does, in words.
3. **Loader** (`.srp-btn__loader`): the spinner while `loading`, over the label, which keeps the button's width.

When an action succeeds (`success`), a check takes the loader's place for a moment.

## How to use

- One `primary` button per view or dialog; everything else is `secondary`, `outline` or `ghost`.
- Use `destructive` only for actions that delete or can't be undone, and only one solid (`primary`) destructive button per view, usually in the confirmation step.
- Label with a verb: "Save changes", not "OK".
- Use a start icon to reinforce the action (`add` for create) and an end icon for direction (`arrow_forward` for next). Don't use both.
- Navigation is a link: give the Button an `href`, not an `onClick` that changes the URL. Check any address that comes from people, such as a profile's website: allow only `https:`, `http:`, `mailto:` or your own paths, because React still renders a `javascript:` link, which runs code when clicked.
- In a form, pass `type="submit"` to the button that sends it. `type` defaults to `"button"`, so a button inside a `<form>` never submits by accident.
- Use `loading`, or return a promise from `onClick`, for actions that take longer than about a second. Clicks and Enter do nothing until it ends, so a request can't be sent twice. Keep the label as it was ("Save changes", not "Saving…"), so the width doesn't jump. A submit button in a `<form action={save}>` loads by itself.
- Prefer `disabledReason` to a bare `disabled`: people can reach the button and find out what to do instead of guessing.
- Use `lg` where touch matters, and `sm` only in dense desktop UI such as tables and toolbars.
- A label that doesn't fit ends in an ellipsis, with the whole of it in the button's `title`. Keyboard focus and touch don't show a title, so pass `wrap` where a label may not fit, such as a narrow column or a long translation.
- Over a photo, a video or a brand-colored panel, set `surface="dark"` or `surface="light"`, and put a scrim on the media so the button keeps 4.5:1.
- For your router's links, call `configure({ link: Link })` once at startup, and every Button with an `href` uses it. React Router's link takes `to`, so map `href` to it.
- For anything else that should look like a button, such as a file input's `<label>`, use Every button carries `data-component="button"`, `data-variant` and `data-size`, plus `data-destructive`, `data-icon-only`, `data-loading`, `data-success` and `data-disabled` when they apply. Use these in tests, analytics and styling, not the `srp-btn` class names.

`buttonClass({ variant, size, destructive })`.

### Do and don't

- **Do:** One `primary` button for the main action of a view or dialog, with the others `secondary`, `outline` or `ghost`. (`DoOnePrimary`)
- **Don't:** Several `primary` buttons side by side: none of them reads as the main action, and people stop to compare. (`DontManyPrimaries`)
- **Do:** Label with what happens: "Delete project", "Keep project". (`DoVerbLabels`)
- **Don't:** "Yes" and "No", which make people go back and read the question to know what each does. (`DontVagueLabels`)

## Accessibility

Button's behavior follows web standards; its look comes only from this design system's tokens.

| Behavior | Source |
| --- | --- |
| Renders a real `<button>` (Space and Enter press it, it's in the tab order, `disabled` works); `type` defaults to `"button"` because a `<button>` in a form otherwise submits it | [HTML Standard: the button element](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element), [MDN: `<button>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button) |
| Actions use `<button>`; navigation uses a real link (`href`), never an `onClick` that changes the URL | [WAI-ARIA APG: Button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/), [MDN: button role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/button_role) |
| Loading blocks clicks and Enter-key implicit submission, but keeps focus (`aria-disabled`, not `disabled`), keeps the button's accessible name, and announces "Loading…" (`loadingLabel`) through a polite `role="status"` region | [HTML Standard: implicit submission](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission), [APG: focusability of disabled controls](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols), [WCAG 4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) |
| A disabled link has no `href` (so it isn't a link, can't be focused or followed), with `role="link"` and `aria-disabled`; `target="_blank"` gets `rel="noopener noreferrer"` | [HTML Standard: the a element](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-a-element), [MDN: aria-disabled](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-disabled), [MDN: rel=noopener](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel/noopener) |
| Icon-only buttons need an `aria-label` (warns without one); icons are `aria-hidden` | [WCAG 4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), [WCAG 1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) |
| An `aria-label` on a button with visible text should start with that text ("Delete project", not "Remove") | [WCAG 2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) |
| Visible keyboard focus, also in forced-colors (high-contrast) mode | [WCAG 2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [WCAG 2.4.11 Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) |
| Every size is at least 24×24px; use `lg` (44px) on touch-first screens | [WCAG 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [WCAG 2.5.5 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) |
| Under reduced motion the spinner turns slower with a steady arc, and press and nudge are off | [WCAG 2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) |
| Toggle buttons pass `aria-pressed`; menu buttons pass `aria-haspopup`, `aria-expanded` and `aria-controls` | [APG: Button pattern (toggle)](https://www.w3.org/WAI/ARIA/apg/patterns/button/), [APG: Menu Button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) |

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To the button (also when it's loading or has a `disabledReason`; a plain `disabled` button is skipped) |
| Enter, Space | Press it; Enter shows the press as Space does. While loading, or disabled with a reason, nothing happens |
| Enter in a form field | Submits the form through a `type="submit"` button, unless that button is loading |

## Props

Button's own props are `variant` (`primary`), `destructive`, `surface` (`dark` or `light`: white or black over a photo, in every theme), `size` (`md`), `startIcon`, `endIcon`, `loading` (default: on while a `type="submit"` button's `<form action>` is being sent), `loadingLabel` (what screen readers hear when loading starts; default "Loading…", `""` for silence), `disabledReason` (why it's disabled: keeps it focusable and describes it), `successText` (shown with a check and announced after a promise from `onClick` resolves) and `wrap` (a long label takes more lines instead of an ellipsis; default `false`). With `href` it renders a link and takes link attributes (`target`, `rel`, `download`…); without, it's a `<button>` and takes button attributes (`type`, which defaults to `"button"`, `form`, `name`…). Everything else (`onClick`, `disabled`, `aria-label`…) passes straight through, and `id` goes to the `<button>` or `<a>` itself. That includes the native popover and invoker attributes, typed here because React's types don't list them yet: `popoverTarget` with `popoverTargetAction` (`show`, `hide` or `toggle`) works a `[popover]` element by id, and `commandfor` with `command` (such as `show-modal` for a `<dialog>`) sends it an invoker command.

`buttonClass({ variant, size, destructive, iconOnly, iconPosition, className })` returns the class names, to style any other element as a button. `configure({ link })` sets the component that renders link Buttons.

## Component tokens

Button's colors, spacing, sizes, borders and micro-interactions go through its own tokens. Each is an optional override: set the CSS variable on the page, on a container or on one button, and every Button inside follows. Unset, it uses the shared token below, in the button's own theme, so themes (including nested ones) keep working. The list lives in `src/components/Button/button.tokens.json` (W3C Design Tokens format, also published in `design-tokens/components/`), and the tests check that the CSS uses exactly these defaults.

```css
/* pill-shaped buttons everywhere */
:root { --button-radius: var(--rounded-full); }

/* compact buttons in one toolbar */
.toolbar { --button-height-md: var(--control-height-sm); --button-padding-x-md: var(--spacing-2); }

/* a one-off brand color, only on this button: its hover color is worked out from it */
<Button style={{ '--button-primary-bg': 'var(--emerald-600)' }}>Upgrade</Button>

/* or how much of that color shows on hover (88% by default) */
<Button style={{ '--button-primary-bg': 'var(--emerald-600)', '--button-fill-hover': '0.8' }}>Upgrade</Button>
```

Override with tokens (`var(--rounded-full)`), not raw values, so the result still follows the system. If you change a color, check its contrast: the tests only check the defaults.

<!-- token-table:start (made from button.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--button-primary-bg` | `accent` | Primary background. |
| `--button-primary-text` | `fg-on-accent` | Primary text and icons. |
| `--button-secondary-bg` | `fill-quaternary` | Secondary background. |
| `--button-secondary-bg-hover` | `accent-subtle` | The layer laid over the secondary background on hover; the background stays under it. |
| `--button-secondary-text` | `fg-accent` | Secondary text and icons. |
| `--button-secondary-border` | `fg-accent` | Secondary border. |
| `--button-secondary-bg-pressed` | `accent-subtle` | The layer laid over the hover tint while it's held down: the same accent-subtle again, so it deepens the tint and stays in its color. |
| `--button-outline-bg` | `fill-quaternary` | Outline background. |
| `--button-outline-bg-hover` | `fill-secondary` | The layer laid over the outline background on hover; the background stays under it. |
| `--button-outline-bg-pressed` | `fill` | The layer laid over the outline background while held down, one step past hover. |
| `--button-outline-text` | `fg` | Outline text and icons. |
| `--button-outline-border` | `border` | Outline border: border, the edge every control has at rest. |
| `--button-ghost-bg` | `transparent` | Ghost background (transparent). |
| `--button-ghost-bg-hover` | `fill-secondary` | Ghost background on hover. |
| `--button-ghost-bg-pressed` | `fill` | Ghost background while held down, one step past hover. |
| `--button-ghost-text` | `fg` | Ghost text and icons. |
| `--button-link-text` | `fg-accent` | Link text. |
| `--button-destructive-primary-bg` | `danger` | Destructive primary background. |
| `--button-destructive-primary-text` | `white` | Destructive primary text and icons. |
| `--button-destructive-secondary-bg` | `fill-quaternary` | Destructive secondary background. |
| `--button-destructive-secondary-bg-hover` | `danger-subtle` | The layer laid over the destructive secondary background on hover; the background stays under it. |
| `--button-destructive-secondary-bg-pressed` | `danger-subtle` | The layer laid over the hover tint while it's held down: the same danger-subtle again, so it deepens the tint and stays in its color. |
| `--button-destructive-secondary-text` | `fg-danger` | Destructive secondary text and icons. |
| `--button-destructive-secondary-border` | `danger` | Destructive secondary border (solid red, stronger than the outline's). |
| `--button-destructive-outline-bg` | `fill-quaternary` | Destructive outline background. |
| `--button-destructive-outline-bg-hover` | `danger-subtle` | The layer laid over the destructive outline background on hover; the background stays under it. |
| `--button-destructive-outline-bg-pressed` | `danger-subtle` | The layer laid over the hover tint while it's held down: the same danger-subtle again, so it deepens the tint and stays in its color. |
| `--button-destructive-outline-text` | `fg-danger` | Destructive outline text and icons. |
| `--button-destructive-outline-border` | `danger` | Destructive outline border. |
| `--button-destructive-ghost-bg-hover` | `danger-subtle` | Destructive ghost background on hover. |
| `--button-destructive-ghost-bg-pressed` | `danger-subtle` | The layer laid over the hover tint while it's held down: the same danger-subtle again, so it deepens the tint and stays in its color. |
| `--button-destructive-ghost-text` | `fg-danger` | Destructive ghost text and icons. |
| `--button-destructive-link-text` | `fg-danger` | Destructive link text. |
| `--button-focus-ring` | `fg-accent` | Keyboard focus ring. |
| `--button-destructive-focus-ring` | `danger` | Keyboard focus ring on a destructive button. |
| `--button-bg-disabled` | `fill-secondary` | A disabled filled, outline or secondary button's background, in place of fading its own colors: muted, so it reads as off, with its label still at least 3:1. |
| `--button-text-disabled` | `fg-tertiary` | A disabled button's label and icon, in every variant (at least 3:1 on bg-disabled, more with more contrast). |
| `--button-border-disabled` | `border-subtle` | A disabled outline or secondary button's border. |
| `--button-on-dark` | `white` | surface="dark": the ink every variant is drawn in over dark media (a primary button's fill; the others' text, border and ring). |
| `--button-on-dark-text` | `black` | surface="dark": a primary button's text, on the ink. |
| `--button-on-light` | `black` | surface="light": the ink every variant is drawn in over light media. |
| `--button-on-light-text` | `white` | surface="light": a primary button's text, on the ink. |

**States**

| Token | Default | Use |
| --- | --- | --- |
| `--button-fill-hover` | `0.88` | How much of the solid fill shows on hover (88% opacity), as the plan sets it: the surface shows through, so the fill lightens a little. |
| `--button-fill-pressed` | `0.76` | How much of the solid fill stays while held down (76%, the rest black): the fill darkens, so its white text only gains contrast. |
| `--button-fill-layer-pressed` | `black` | What a solid fill is mixed with while held down (the rest past fill-pressed), so it darkens. |
| `--button-ink-layer-hover` | `0.15` | On a photo or a colored band (surface dark or light): how much of the ink an outline, secondary or ghost button lays over what is behind it on hover (15%). |
| `--button-ink-layer-pressed` | `0.25` | On a photo or a colored band (surface dark or light): how much of the ink an outline, secondary or ghost button lays over what is behind it while held (25%). |
| `--button-ink-text-disabled` | `0.6` | On a photo or a colored band (surface dark or light): how much of the ink a disabled button's text shows (60%). |
| `--button-ink-border-disabled` | `0.4` | On a photo or a colored band (surface dark or light): how much of the ink a disabled button's border shows (40%). |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--button-padding-x-sm` | `spacing-2` | Side padding, sm (8px). |
| `--button-padding-x-md` | `spacing-3` | Side padding, md (12px). |
| `--button-padding-x-lg` | `spacing-5` | Side padding, lg (20px). |
| `--button-gap-sm` | `spacing-1` | Gap between icon and label, sm (4px). |
| `--button-gap-md` | `spacing-1.5` | Gap between icon and label, md (6px). |
| `--button-gap-lg` | `spacing-2` | Gap between icon and label, lg (8px). |
| `--button-icon-offset` | `spacing-1` | Extra padding on the text side of a button with one icon, which reads lighter than text (4px). |
| `--button-padding-y-wrap` | `spacing-1` | Top and bottom padding of a `wrap` button, md and lg (4px). |
| `--button-padding-y-wrap-sm` | `spacing-0.5` | Top and bottom padding of a `wrap` button, sm (2px). |

**Sizing**

| Token | Default | Use |
| --- | --- | --- |
| `--button-height-sm` | `control-height-sm` | Height, sm (24px); also the width of an icon-only sm button. |
| `--button-height-md` | `control-height-md` | Height, md (32px); also the width of an icon-only md button. |
| `--button-height-lg` | `control-height-lg` | Height, lg (44px); also the width of an icon-only lg button. |
| `--button-icon-size-sm` | `spacing-3.5` | Icon size, sm (14px). |
| `--button-icon-size-md` | `spacing-4` | Icon size, md (16px). |
| `--button-icon-size-lg` | `spacing-5` | Icon size, lg (20px). |

**Border**

| Token | Default | Use |
| --- | --- | --- |
| `--button-border-width` | `border-width-1` | Border width (1px; drawn on outline buttons, invisible on the others but shown in forced-colors mode). |
| `--button-radius` | `radius-control` | Corner radius (6px). |

**Motion**

| Token | Default | Use |
| --- | --- | --- |
| `--button-press-scale` | `scale-100` | Size while held down. 100%: off by default, since a press shows as the held fill (the `…-bg-pressed` tokens). Set it, e.g. to `var(--scale-97)`, to add a shrink. |
| `--button-press-duration` | `motion-press` | How fast the press scales down (100ms). The release comes back over `motion-release`. |
| `--button-icon-nudge` | `spacing-0` | How far an end icon slides on hover. Off by default (0); set it to `var(--spacing-0\.5)` (2px) where end icons are forward arrows. |
| `--button-icon-nudge-duration` | `motion-change-sm` | How fast the end icon slides (150ms). |
| `--button-loading-duration` | `motion-enter-sm` | Cross-fade between the content and the loading spinner (150ms). |
<!-- token-table:end -->

### All tokens Button reads

Every value comes from a token. Colors, spacing, sizes, borders and micro-interactions go through the component tokens above; the rest reads the shared tokens directly.

| Part | Tokens |
| --- | --- |
| Colors | `accent`, `fg-on-accent`, `accent-subtle`, `fg-accent`, `fill`, `fill-secondary`, `fill-quaternary`, `fg`, `border`, `border-subtle`, `separator`, `danger`, `danger-subtle`, `fg-danger`, `white`, `black` |
| Height | `control-height-sm` / `control-height-md` / `control-height-lg` (shared with every control, so a Button lines up with an Input) |
| Padding, gap, icon size | `spacing-2` / `spacing-3` / `spacing-5`; `spacing-1`, `spacing-1.5`, `spacing-2`; `spacing-3.5`, `spacing-4`, `spacing-5` |
| Type | `font-sans`, `font-medium`, `tracking-normal`, `text-xs`, `text-sm`, `text-base` (each with its `--line-height`) |
| Shape | `radius-control`, `border-width-1`, `elevation-rest` (`shadow-xs`), `shadow-none` |
| Focus ring | `focus-ring-width` (the ring), `focus-ring-offset` (the gap), `fg-accent` or `danger` (the color) |
| States | `fill-secondary` and `fg-tertiary` (disabled), hidden content while loading, `underline-offset-4` (link) |
| Motion | `motion-hover` and `ease-move` for colors and the focus ring; `motion-press`, `motion-release`, `motion-change-sm`, `motion-enter-sm`, `ease-enter` and `ease-settle` for the micro-interactions; `scale-50`, `scale-100`, `spacing-0` and `blur-xs` inside them |
| Components and utilities it reuses | the Loader (ring) while loading, `sr-only` on the loading announcement |
| Icons | `leading-none`, `spacing-6` (Icon's default size) |
