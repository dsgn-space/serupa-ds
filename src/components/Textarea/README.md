# Textarea

A multi-line text field, Input's sibling: a native `<textarea>` in a box. Three sizes with Input's text sizes and side padding, a height set in `rows`, a resize handle, and optional auto-resize, a character count and a row of actions under the text. Focus, invalid, read-only and disabled states look like Input's, and field colors come from the same alias tokens (`fill-quaternary`, `border`, `fg-tertiary`), so text keeps 4.5:1, and the focus ring and invalid border 3:1, in every theme (the resting border is softer on purpose: see Accessibility).

**Also called:** text box, multiline text field.

```jsx
import { Textarea, IconButton, Button } from '@diki-stwn/serupa-ds';

<label htmlFor="notes">Notes</label>
<Textarea id="notes" placeholder="Anything the team should know" />

// grows with the text from 2 lines up to 8, then scrolls
<Textarea aria-label="Reply" autoResize rows={2} maxRows={8} value={reply} onChange={(e) => setReply(e.target.value)} />

// a count under the box, at its end: "32 / 280" (in a Field, on the hint's row)
<label htmlFor="bio">Bio</label>
<Textarea id="bio" maxLength={280} showCount />

// a comment box: Attach and Send in a row under the text, inside the box
<Textarea aria-label="Comment" autoResize maxRows={8} showCount maxLength={2000}
  actions={<><IconButton icon="attach_file" label="Attach a file" size="sm" variant="ghost" /><Button size="sm" type="submit">Comment</Button></>} />

// invalid: say what's wrong in text, linked to the field
<label htmlFor="desc">Description</label>
<Textarea id="desc" invalid aria-describedby="desc-error" />
<p id="desc-error">Write at least 20 characters.</p>
```

## When to use

- Answers that can run past one line: comments, descriptions, notes, messages.
- Text with a length limit people need to plan around, such as a bio (with `maxLength` and `showCount`).
- A comment or reply box with its buttons inside the frame, such as Attach and Send (with `actions`).

## When not to use

- A conversation with an assistant or a person, where Enter sends and replies stream in: use [ChatComposer](../Chat/README.md).
- A name, an email or a search: use [Input](../Input/README.md), or [SearchInput](../SearchInput/README.md) for a search.

## Anatomy

Drawn from the `Actions` story.

1. **Field** (`.srp-textarea__field`): where the text is typed; it can grow with it.
2. **Count** (`.srp-textarea__count`): how many characters are used of the limit, announced as it nears. Under the box at its end; in a Field, on the row of the hint or error; with `actions`, at the start of their row.
3. **Actions** (`.srp-textarea__actions`): an optional row of buttons under the text, inside the box.

## How to use

- Size `rows` to the answer you expect, so people see how much to write: 2 or 3 for a short note, 5 or more for a description.
- Use `autoResize` where the page has room to grow, such as a comment box; give it a `maxRows` so a long text doesn't push the page's buttons out of view.
- Put a form's own buttons in `actions` only when they act on this text, such as Attach or Send. Use `size="sm"` buttons in a `md` Textarea, so the row stays low. The buttons go at the end of the row. To start a toolbar (bold, italic, a mention), give it `className="me-auto"`. They come after the field in the Tab order and are disabled with it. With `showCount`, the count starts the row.
- Show a count only when there's a limit people need to plan around, and match the textarea's size to the inputs in the same form.

### States

| State | Look |
| --- | --- |
| Rest | `fill-quaternary` background, 1px `border`, the browser's own resize handle at the bottom corner |
| Hover | the edge darkens to `border-strong`; an invalid field keeps its `danger` edge |
| Focus | The border and a 1px ring hugging it in `fg-accent` (2px in all), like Input; a visible outline in forced-colors mode |
| Invalid | `danger` border, and a `danger` focus ring |
| Read-only | `fill-secondary` background, no hover change, no resize handle; still focusable and selectable |
| Disabled | `fill-secondary` background, `border` edge and `fg-tertiary` at full opacity, `not-allowed` cursor, no resize handle |
| Printed | Grows to all of its text, `rows` lines at least, so nothing is cut off at the visible lines (where the browser has `field-sizing: content`) |

### Do and don't

- **Do:** Size `rows` to the answer you expect: 5 or more for a description. (`DoSizeRows`)
- **Don't:** Give a long answer one row: it reads as a one-line answer, and people write less. (`DontOneRow`)

## Accessibility

- A field the browser fills in (a saved address, a login) keeps the field's colors, and its border doubles inward until it's focused, so the fill shows in more than color.
- On iOS the field's text is 16px at every size, so Safari doesn't zoom the page when it takes focus; the box keeps its height.
- Every textarea needs a name: a visible `<label htmlFor>` (best) or `aria-label`. A placeholder isn't a label: it disappears as soon as someone types.
- `invalid` sets `aria-invalid`, but color alone doesn't explain the problem: put the message in text and link it with `aria-describedby`.
- Native constraints (`required`, `type="email"`, `pattern`, `min`, `maxLength`…) show too: a field that fails them takes the `invalid` border once people have edited it or tried to send the form (`:user-invalid`), never on first paint. Inside a Field, the Field then says which constraint fails, in its error slot (in the provider's words), with `aria-invalid` and the description, so the border is never the only sign; an `error` you pass wins. On its own, the border is only a color: set `invalid` and say the problem in text when you check it yourself. To keep the browser out of it, leave out the attribute and check the value in your own code.
- The count is linked with `aria-describedby` (after any ids you pass), so screen readers read it when the field gets focus. It isn't announced on every keystroke, which would drown out the typing: with `maxLength` it's read out once when a few characters are left (10, or a fifth of a short limit) and once when the limit is reached, in the `charactersLeft` label's words. A form reset puts it back to the default text's count.
- `maxLength` stops typing at the limit, counted in characters as people see them, the same way as the count: an emoji such as 👨‍👩‍👧 or 🇮🇩 is one, where the browser's own `maxlength` would count it as up to 8. Textarea applies the limit itself, so once the page is hydrated the `<textarea>` has no `maxlength` attribute. Server-rendered HTML keeps it, so the cap holds before the script runs. Text pasted past the limit is cut at the end of the paste (what comes after it stays), and an input method's text is cut once it's confirmed. Say the limit in the label or hint too ("Bio, up to 280 characters"), since the count only shows it visually.
- A press anywhere on the box, such as on the actions row, focuses the field with the caret at the end, as Input's box does.
- Text, the placeholder and the count keep 4.5:1 on `fill-quaternary`, and the focus ring and invalid border 3:1, in every theme (`Textarea.test.tsx`). The resting border is soft on purpose (`border`: about 1.5:1 in light, 1.4:1 to 1.9:1 in dark), under the 3:1 WCAG 1.4.11 asks of a control's edge: a deliberate design exception. The label above the field, its fill in dark, the stronger border on hover and the 3:1 focus ring mark it, and more contrast (`data-contrast="more"` or the system setting) brings back a 3:1+ border.
- A native constraint the value fails (`required`, `minLength`) is reported by the browser in its own language. Inside a `SerupaProvider` whose labels set `invalidValue` (`idLabels` does), the message is in the provider's words instead ("Isi kolom ini."). It's set when the browser checks the field and cleared on the next keystroke or value change. A message you set yourself with `setCustomValidity` stays. In English the browser's own message is kept.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | Out of the field (it doesn't insert a tab) |
| Enter | A new line |

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the native `<textarea>` (not the wrapper), so a `<label htmlFor>` or a Field can point at it. |
| `size` | `'sm'` \| `'md'` \| `'lg'` | a `SerupaProvider`'s, or `'md'` | `text-xs`, `text-sm` or `text-base`, with 8, 12 or 16px side padding and 4, 6 or 10px top and bottom |
| `rows` | number | `3` | Visible lines: the starting height, and the smallest one with `autoResize` |
| `autoResize` | boolean | `false` | Grows with the text, a line at a time, and shrinks back when text is deleted. No resize handle. Done in CSS (`field-sizing: content`) where the browser has it, so nothing is measured while typing; measured in script elsewhere |
| `maxRows` | number | | With `autoResize`: the most lines it grows to; past that the text scrolls. Unset: no limit |
| `resize` | `'vertical'` \| `'none'` | `'vertical'` | A handle to drag the height, or a fixed height |
| `invalid` | boolean | `false` | A danger border and focus ring, and `aria-invalid` |
| `actions` | ReactNode | | A row under the text, inside the box: buttons such as Attach or Send, at the end. With `showCount`, the count starts the row. A disabled Textarea disables them too |
| `showCount` | boolean | `false` | A character count under the box, at its end (in a Field, on the row of the hint or error), in characters as people see them (an emoji is one): "32 / 280" with `maxLength`, "32" without. It turns from `fg-secondary` to `fg` once `maxLength` is reached. The numbers are in the locale's digits, as Calendar's days are: "٣٢ / ٢٨٠" in Egyptian Arabic |

It takes no `children`.

Everything else (`value`, `defaultValue`, `onChange`, `placeholder`, `disabled`, `readOnly`, `required`, `name`, `id`, `aria-*`) and `ref` go to the `<textarea>`. `className` and `style` go to the box, so `className="w-96"` sets its width (full width by default). The box has `data-component="textarea"` and `data-size`. Inside a `<fieldset disabled>` the box takes the disabled look too, as the native field is disabled with it.

## Component tokens

Each is an optional override: set it on the page, a container or one textarea. The list lives in `src/components/Textarea/textarea.tokens.json` (also in `design-tokens/components/`). The defaults are the same shared tokens Input uses.

<!-- token-table:start (made from textarea.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--textarea-bg` | `fill-quaternary` | Background |
| `--textarea-bg-readonly` | `fill-secondary` | Background when read-only or disabled |
| `--textarea-text` | `fg` | The typed text |
| `--textarea-border` | `border` | Border |
| `--textarea-border-hover` | `border-strong` | The border under the pointer: a step past border. An invalid field keeps its danger border. |
| `--textarea-placeholder` | `fg-tertiary` | Placeholder text |
| `--textarea-placeholder-readonly` | `fg-secondary` | Gray text in a read-only field (the placeholder, an affix, a count): `fg-secondary`, since `fg-tertiary` is under 4.5:1 on the read-only fill. |
| `--textarea-focus-ring` | `fg-accent` | Border and ring while focused |
| `--textarea-invalid` | `danger` | Border and ring when invalid |
| `--textarea-count` | `fg-secondary` | The character count under the box, as a Field hint. |
| `--textarea-count-full` | `fg` | The character count once it reaches `maxLength` |
| `--textarea-border-disabled` | `border` | Disabled: the edge. |
| `--textarea-text-disabled` | `fg-tertiary` | Disabled: the text, icon or mark, in place of fading it (3:1 or more on its background, more with more contrast). |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--textarea-padding-x-sm` | `spacing-2` | Side padding, sm (8px), like Input sm. |
| `--textarea-padding-x-md` | `spacing-3` | Side padding, md (12px). |
| `--textarea-padding-x-lg` | `spacing-4` | Side padding, lg (16px). |
| `--textarea-padding-y-sm` | `spacing-1` | Top and bottom padding, sm (4px), counting the border: one row is as tall as an Input of the same size. |
| `--textarea-padding-y-md` | `spacing-1.5` | Top and bottom padding, md (6px), counting the border: one row is as tall as an Input of the same size. |
| `--textarea-padding-y-lg` | `spacing-2.5` | Top and bottom padding, lg (10px), counting the border: one row is as tall as an Input of the same size. |
| `--textarea-actions-gap` | `spacing-1` | The space between the buttons in the actions row (4px). |
| `--textarea-actions-padding` | `spacing-1.5` | Space around the actions row, at the sides and under it (6px), so its buttons sit evenly in the corner. |
| `--textarea-count-gap` | `spacing-1.5` | With `showCount`, the space between the box and the count under it (6px), as a Field's gap. |

**Border**

| Token | Default | Use |
| --- | --- | --- |
| `--textarea-border-width` | `border-width-1` | Border width (1px) |
| `--textarea-radius` | `radius-control` | Corner radius (6px), like Input and Button |
<!-- token-table:end -->
