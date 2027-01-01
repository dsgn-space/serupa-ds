# PinInput

A one-time code or PIN, shown as one box per character, such as the 6-digit code texted at sign-in. It's one native field under the boxes, so a phone's "from Messages" suggestion, a paste and a password manager fill every box at once, and forms, labels and screen readers treat it as an Input.

**Also called:** OTP input, one-time code input, verification code input.

```tsx
import { PinInput, Field } from "@diki-stwn/serupa-ds";

<Field label="Verification code" hint="We sent a 6-digit code to your phone." error={error}>
  <PinInput value={code} onValueChange={setCode} onComplete={verify} name="code" />
</Field>

// a 4-digit PIN, hidden
<PinInput aria-label="PIN" length={4} mask />

// letters and digits
<PinInput aria-label="Invite code" type="alphanumeric" length={5} />
```

## When to use

- A short code people copy from somewhere else: a verification code from a text or an email, a 2FA code, a device pairing code.
- A short PIN of a fixed length.

## When not to use

- A password, or a code of no fixed length: use [PasswordInput](../PasswordInput/README.md) or [Input](../Input/README.md).
- Long codes such as license keys or recovery codes, which people paste rather than type: use an Input, so they can read and fix the whole text.
- A number people work out, such as an amount: use [NumberInput](../NumberInput/README.md).

## Anatomy

Drawn from the `Alphanumeric` story.

1. **Boxes** (`.srp-pin-input__boxes`): one box per character, so you see how many are left.
2. **Box** (`.srp-pin-input__box`): one character.
3. **Filled box** (`.srp-pin-input__box--filled`): a character already typed.

## How to use

- `length` (default 6) sets the boxes. Characters that don't fit `type` are dropped as people type or paste, so "123-456" and "123 456" both fill six boxes.
- Use `onComplete` to check the code as soon as the last box fills, and show any error with Field's `error`. Don't clear the code on an error, so people can fix one character.
- It submits with a form through `name`, as an Input does. `required` and the built-in `pattern` (exactly `length` characters) take part in form validation.
- `autoComplete="one-time-code"` is set for you, so phones offer a texted code above the keyboard. Pass `autoComplete="off"` for a PIN that shouldn't be filled in.
- The code reads left to right, also on a right-to-left page. Digits typed on an Arabic, Persian or Bengali keyboard, or full-width from a Japanese or Chinese IME (٤٥٦, ４５６), are kept as the ASCII digits they stand for, so the value is always 0–9 (and A–Z with `alphanumeric`).
- In a narrow container the boxes shrink together and stay square, down to 24px each, so six `lg` or eight `md` boxes still fit a 320px screen. A longer code that doesn't fit even at 24px wraps onto a second row instead of making the page scroll sideways (WCAG 1.4.10).

### States

| State | Look |
| --- | --- |
| Rest | A row of `fill-quaternary` boxes with a 1px `border` and 6px corners |
| Hover | every box's edge darkens to `border-strong`; invalid boxes keep their `danger` edge |
| Focus | The box the caret is in takes the `fg-accent` color on its border and a ring hugging it (2px in all), and an empty one shows a caret line that blinks as the browser's own does, in `fg-accent`, steady under reduced motion; a visible outline in forced-colors mode |
| Invalid | `danger` borders, and a `danger` ring on the box with the caret |
| Read-only | `fill-secondary` boxes, no hover change; still focusable |
| Disabled | `fill-secondary` boxes, `border` edges and `fg-tertiary`, `not-allowed` cursor |

### Do and don't

- **Do:** Keep the code when it's wrong, and show the error with Field's `error`, so people can fix one character. (`DoKeepCode`)
- **Don't:** Clear the boxes on an error: people have to type the whole code again. (`DontClearCode`)

## Accessibility

- **Role and name:** one `<input>` with a text role (a password field with `mask`). Name it with Field's label, `<label htmlFor>`, `aria-label` or `aria-labelledby`. Screen readers read the code, not the boxes, which are `aria-hidden`.
- **Contrast:** the characters read 4.5:1 on the boxes, and the focus ring and danger border 3:1 on the surface, in every theme (`PinInput.test.tsx`). The resting border is soft on purpose (`border`: about 1.5:1 in light, 1.4:1 to 1.9:1 in dark), under the 3:1 WCAG 1.4.11 asks of a control's edge: a deliberate design exception. The label above the field, its fill in dark, the stronger border on hover and the 3:1 focus ring mark it, and more contrast (`data-contrast="more"` or the system setting) brings back a 3:1+ border.
- **Target size:** the boxes are at least 24px, and the field under them takes a press anywhere on the row (WCAG 2.5.8).
- **What's still yours:** say how many characters the code has, and where it was sent, in the label or hint. Don't put a time limit on it that people can't extend (WCAG 2.2.1).

### Keyboard

It's one Tab stop. The caret stays at the end, and the box it's in gets the focus color, border and ring, which stay visible in forced colors. Forced colors don't paint the selected code over the boxes either: each box shows only its own digit.

| Key | Does |
| --- | --- |
| A digit (or a letter, with `type="alphanumeric"`) | Fills the next empty box. Other characters are ignored |
| Backspace | Empties the last filled box |
| Arrows, Home, End | Nothing: the caret stays after the last character |
| Ctrl+V / Cmd+V | Pastes a code into every box at once |

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the native `<input>`, so a `<label htmlFor>` works. |
| `length` | number | `6` | How many characters, one box each, up to 32. |
| `value` | string | | Controlled. |
| `defaultValue` | string | | Uncontrolled. |
| `onValueChange` | `(value: string) => void` | | Called with the code as it changes. |
| `onComplete` | `(value: string) => void` | | Called with the code once every box is filled. |
| `type` | `'numeric'` \| `'alphanumeric'` | `'numeric'` | Digits only, with a number keypad, or letters and digits. |
| `mask` | boolean | `false` | A dot in each filled box, and a password field. |
| `size` | `'sm'` \| `'md'` \| `'lg'` | a `SerupaProvider`'s, or `'md'` | Square boxes, 24, 32 or 44px. |
| `invalid` | boolean | `false` | Danger borders and `aria-invalid`. Field's `error` sets it. |

`ref`, `name`, `required`, `disabled`, `readOnly`, `autoFocus`, `aria-*` and every other input attribute go to the `<input>`, but `type`, `maxLength`, `onChange` and `children` (`size`, `value` and `defaultValue` are its own, above). `className` and `style` go to the wrapping `<span>`, which has `data-component="pin-input"` and `data-size`.

## Component tokens

Each is an optional override: set it on the page, a container or one PinInput. The list lives in `src/components/PinInput/pin-input.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from pin-input.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--pin-input-bg` | `fill-quaternary` | A box's background. |
| `--pin-input-text` | `fg` | The characters (4.5:1 on bg). |
| `--pin-input-border` | `border` | A box's border: a soft line by design, under 3:1 as a field's border is. |
| `--pin-input-border-hover` | `border-strong` | The border under the pointer: a step past border. An invalid field keeps its danger border. |
| `--pin-input-focus-ring` | `fg-accent` | The border and ring of the box the caret is in. |
| `--pin-input-caret` | `fg-accent` | The caret line in the empty box that's next, the color of every field's caret. |
| `--pin-input-invalid` | `danger` | Every box's border when invalid (3:1 on the surface). |
| `--pin-input-bg-readonly` | `fill-secondary` | The boxes' background when read-only or disabled. |
| `--pin-input-border-disabled` | `border` | Disabled: the edge. |
| `--pin-input-text-disabled` | `fg-tertiary` | Disabled: the text, icon or mark, in place of fading it (3:1 or more on its background, more with more contrast). |
| `--pin-input-radius` | `radius-control` | A box's corners (6px). |
| `--pin-input-box-sm` | `control-height-sm` | A box's width and height, size="sm" (24px). |
| `--pin-input-box-md` | `control-height-md` | A box's width and height, size="md", the default (32px). |
| `--pin-input-box-lg` | `control-height-lg` | A box's width and height, size="lg" (44px). |
| `--pin-input-gap` | `spacing-2` | Space between the boxes (8px). |
| `--pin-input-border-width` | `border-width-1` | A box's border (1px). |
<!-- token-table:end -->
