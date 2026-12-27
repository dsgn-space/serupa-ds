# ErrorSummary

After a form fails to submit, a box at the top of the form that says what's wrong, with each error a link to its field. It takes focus when it appears, so everyone, including people using a screen reader, learns the submit failed and can go straight to each problem.

**Also called:** error list, form error summary.

```tsx
import { ErrorSummary } from "@diki-stwn/serupa-ds";

<ErrorSummary errors={[
  { field: "email", message: "Enter an email address in the right format, like name@example.com" },
  { field: "start", message: "Start date must be today or in the future" },
]} />
```

## When to use

- A form with more than a couple of fields fails validation on submit: show the summary above the form, and the same messages on each field ([Field](../Field/README.md) `error`).

## When not to use

- One field checked as the person types or leaves it: its own error under the field is enough ([Field](../Field/README.md) `error`).
- A message about the page or a task, not about fields: use [Alert](../Alert/README.md).

## Anatomy

Drawn from the `WithDescription` story.

1. **Title** (`.srp-error-summary__title`): how many problems there are; focus moves here when the form is sent.
2. **Description** (`.srp-error-summary__description`): optional words on what to do.
3. **List** (`.srp-error-summary__list`): one line per problem, with a bullet each when there are several.
4. **Link** (`.srp-error-summary__link`): takes you to the field to fix.

## How to use

- Render it only after a submit fails, at the top of the form (or the page's main content), with the errors in the order of the fields.
- Use the same words as each field's own error, so the link and the field say the same thing. Say what's wrong and how to fix it ("Enter your full name"), not just "Invalid".
- Each error's `field` is the id of the control to fix: an `<input>`, `<select>` or `<textarea>`, or a group's first radio or checkbox. A RadioGroup's or Rating's own id works too: the link focuses its checked radio, or else its first one that can be picked.
- Clear `errors` (or stop rendering it) once the form is sent. Leave it as it is while the person fixes fields: it updates on the next submit.
- For errors the server sends by field name, put it inside `FormErrors` (from Field) and leave `errors` out: it lists the messages the form's Fields still show, each linking to its control, in the order the server sent them. It takes focus for each new set of errors, not when fixing a field takes one away.
- Prefix the page's `<title>` with "Error: " while it shows, so the problem is also said when the page reloads.
- When it takes focus, the Fields in the same form don't also announce their new errors, so the list is read once.

### Behavior

- With no errors it renders nothing.
- It takes focus when it appears, and again when its errors change (another failed submit: a field added or gone, or a message that says something new), so the page scrolls to it and a screen reader reads its heading. `autoFocus={false}` turns this off.
- Clicking an error moves focus to its field and scrolls the field's label to the top, so the question shows above the answer. For a radio or checkbox in a fieldset, the group's legend shows, also when the error names a RadioGroup by its id. A modified click (new tab) or a field that isn't on the page follows the link as usual.

### Do and don't

- **Do:** Say what's wrong and how to fix it, in the field's own words: "Enter your full name". (`Default`)
- **Don't:** Write "Invalid" or "Error": people know something is wrong but not what to do. (`DontJustInvalid`)

## Accessibility

- **Role and name:** a `<div role="region">` named by its heading (`aria-labelledby`), an `<h2>` by default (`headingLevel`), then a list of links. It takes focus (`tabIndex={-1}`) rather than being a live region, so it's read once, in full, when it appears.
- **Keyboard:** each error is a Tab stop. Enter follows it to its field.
- **Contrast:** its text reads 4.5:1 on its background in every theme (`ErrorSummary.test.tsx`), and so do its links.
- **What's still yours:** keep each field's own error (Field `error`) so the problem shows next to it too, and write messages that say how to fix it.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root `<div>`. |
| `errors` | `{ field, message }[]` | | The errors, in the fields' order: `field` is the control's id, `message` what's wrong. With none, nothing renders. Inside `FormErrors`, leave it out to list the form's messages. |
| `title` | `ReactNode` | `"There is a problem"`, or `"There are N problems"` | The heading. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `2` | The heading's level, to fit the page's outline. |
| `description` | `ReactNode` | | Text under the heading, before the list. |
| `autoFocus` | `boolean` | `true` | Moves focus to it when it appears and when its errors change. |

`className`, `ref` and other props go to the `<div>`.

## Component tokens

Each is an optional override: set it on the page, a container or one ErrorSummary. The list lives in `src/components/ErrorSummary/error-summary.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from error-summary.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--error-summary-bg` | `danger-subtle` | The background: the danger tint a danger Alert has. |
| `--error-summary-text` | `fg` | The heading and description (4.5:1 on bg). |
| `--error-summary-border` | `fg-danger` | The border, which marks it as errors, softened to 30% as an Alert's is. |
| `--error-summary-link` | `fg-danger` | Each error's link (4.5:1 on bg). |
| `--error-summary-focus-ring` | `fg-accent` | The focus ring, on the box when it takes focus and on each link. |
| `--error-summary-border-width` | `border-width-1` | The border's width (1px), as an Alert's. |
| `--error-summary-radius` | `radius-surface` | The corners, as an Alert's (8px). |
| `--error-summary-padding` | `spacing-4` | Space inside, on every side (16px). |
| `--error-summary-gap` | `spacing-2` | Space between the heading, the description and the list (8px). |
| `--error-summary-title-weight` | `font-semibold` | The heading's weight. |
| `--error-summary-border-strength` | `0.3` | How strongly the border shows its color (30%). |
<!-- token-table:end -->
