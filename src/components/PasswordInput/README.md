# PasswordInput

A password field with a button at the end that shows and hides what was typed, so people can check it before they submit. It's Input's box, so it has the same sizes, states and tokens.

**Also called:** password field, show password field.

```jsx
import { PasswordInput, Field } from '@diki-stwn/serupa-ds';

<Field label="Password"><PasswordInput /></Field>

// Sign-up: let the password manager suggest one
<Field label="New password" hint="At least 12 characters"><PasswordInput autoComplete="new-password" /></Field>

// Hold "shown" yourself, such as for two fields that open together
<Field label="Password"><PasswordInput revealed={shown} onRevealedChange={setShown} /></Field>
```

## When to use

- Signing in, signing up, and changing a password.
- Any secret people type and may want to check before they submit, such as a PIN.

## When not to use

- Text that isn't secret: use [Input](../Input/README.md).

## Anatomy

Drawn from the `CapsLockOn` story.

1. **Field** (`.srp-input__field`): where the password is typed, hidden as dots.
2. **Show password** (`.srp-password-input__toggle`): shows and hides what was typed.

## How to use

- Label it with [Field](../Field/README.md), and put the password rules in the hint ("At least 12 characters"), not only in an error.
- Set `autoComplete="new-password"` when people create a password, so password managers suggest one; the default suits sign-in.
- Match the `size` to the other fields in the form.
- A press anywhere on the box other than the reveal button, such as on the icon or the side padding, focuses the field with the caret at the end, as Input's box does.

### States

| State | Look |
| --- | --- |
| Rest | `fill-quaternary` background, 1px `border`, the eye button in `fg-tertiary` |
| Hover | the edge darkens to `border-strong`; an invalid field keeps its `danger` edge; the eye under the pointer takes a `fill-secondary` fill, `fill` while pressed |
| Focus | Like Input: the border and a 1px ring hugging it in `fg-accent` (2px in all), and a visible outline in forced-colors mode |
| Caps Lock on | While it has focus, a caps-lock icon shows before the eye |
| Invalid | `danger` border, and a `danger` focus ring |
| Read-only | `fill-secondary` background, no hover change; still focusable and selectable; the eye still shows and hides the password |
| Disabled | `fill-secondary` background, `border` edge and `fg-tertiary` at full opacity, `not-allowed` cursor; the eye is off |

### Do and don't

- **Do:** Put the password rules in the hint, so people see them before they type. (`InAField`)
- **Don't:** Show the rules only in an error: people learn them by failing. (`DontRulesOnlyInError`)

## Accessibility

- The show/hide button takes presses over at least 24px (WCAG 2.5.8), even at size `sm` where it's 22px: a box behind it reaches past its edges without moving anything.
- The button is named "Show password" and has `aria-pressed`, so screen readers say whether the password is shown. Its `aria-controls` points at the field when the field has an `id` (Field gives it one).
- Clicking it keeps focus in the field, so typing carries on. It's also reachable with Tab, and Enter or Space press it.
- Spell check and auto-capitalization are off, so a shown password isn't underlined or changed.
- Showing or hiding the password keeps the caret and any selection where they were (changing the field's type would put the caret at the start), so typing goes on where it stopped. In a long password the field also stays scrolled to the caret, rather than jumping back to the start.
- While Caps Lock is on and the field has focus, a caps-lock icon shows before the eye. Its words, "Caps Lock is on", are its tooltip, join the field's description and are read out once (the `capsLockOn` label). It goes away when Caps Lock is turned off or focus leaves. `capsLockHint={false}` turns it off.
- Pasting is never blocked, so a password manager or a copied password can fill the field (WCAG 3.3.8, accessible authentication). Don't add an `onPaste` that prevents it.
- The text keeps 4.5:1 and the eye icon 3:1 on the field in every theme (`PasswordInput.test.tsx`).

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To the field, then to the show and hide button |
| Enter, Space | On the button: show or hide the password; focus stays on the button |
| Caps Lock | While the field has focus: shows a caps-lock icon and reads out "Caps Lock is on" |

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the native `<input>` (not the wrapper), so a `<label htmlFor>` or a Field can point at it. |
| `revealed` | boolean | none | Shows the password as text (controlled) |
| `defaultRevealed` | boolean | `false` | Shows it at first (uncontrolled) |
| `onRevealedChange` | `(revealed) => void` | none | Called when the button is pressed |
| `toggleLabel` | string | `"Show password"` | The button's name |
| `size` | `'sm'` \| `'md'` \| `'lg'` | a `SerupaProvider`'s, or `'md'` | 24, 32 or 44px, like Input |
| `invalid` | boolean | `false` | A danger border and `aria-invalid` |
| `startIcon` | an icon name or element | none | A decorative icon before the text |
| `capsLockHint` | boolean | `true` | Shows a caps-lock icon and reads out "Caps Lock is on" while it is |

`autoComplete` defaults to `"current-password"`; use `"new-password"` when creating one. Every Input prop works but `type`, `actions`, `clearable`, `showCount`, `prefix`, `suffix` and `endIcon` (the eye button takes the end); `spellCheck`, `autoCapitalize` and `autoCorrect` are always off. `ref`, `value`, `onChange` and every other input attribute go to the `<input>`; `className` and `style` go to the box, which has `data-component="password-input"`.

## Component tokens

The field uses Input's tokens. These style the show/hide button; each is an optional override. The list lives in `src/components/PasswordInput/password-input.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from password-input.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--password-input-toggle` | `fg-tertiary` | The show/hide button's icon (3:1 on the field). |
| `--password-input-toggle-hover` | `fg` | The icon on hover. |
| `--password-input-toggle-bg-hover` | `fill-secondary` | The button's background on hover. |
| `--password-input-toggle-bg-pressed` | `fill` | The show/hide button's background while it's held down, one step past hover. |
| `--password-input-focus-ring` | `fg-accent` | The button's keyboard focus ring. |
| `--password-input-caps` | `fg-tertiary` | The Caps Lock icon (3:1 or more on the field). |
| `--password-input-toggle-radius` | `radius-inner` | The button's corners (4px). |
| `--password-input-toggle-padding` | `spacing-1` | Space around the button's icon (4px). |
<!-- token-table:end -->
