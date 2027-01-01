# Stepper

Shows where people are in a task split into steps, such as sign-up, checkout or setup. Each step has a numbered circle and a title; completed steps show a check. Use it for 3 to about 7 steps. For switching between views use Tabs, and for a single value use Progress.

**Also called:** progress indicator, steps, wizard steps, progress tracker.

```tsx
import { Stepper } from "@diki-stwn/serupa-ds";

<Stepper current={1} steps={[
  { title: "Account", description: "Email and password" },
  { title: "Profile", optional: true },
  { title: "Billing" },
  { title: "Review" },
]} />

// let people go back to finished steps
<Stepper current={step} onStepClick={setStep} steps={steps} />

// stacked, for narrow spaces
<Stepper orientation="vertical" current={2} steps={steps} />
```

## When to use

- A task split into 3 to about 7 steps done in order, such as sign-up, checkout or setup.
- People need to see which steps are done and how many are left.
- People may go back to a finished step to change it.

## When not to use

- Views people can open in any order: use [Tabs](../Tabs/README.md) instead.
- How far along one thing is, such as an upload: use [Progress](../Progress/README.md) instead.
- Where a page sits in the site: use [Breadcrumb](../Breadcrumb/README.md) instead.

## Anatomy

Drawn from the `Playground` story.

1. **Step** (`.srp-stepper__step`): one stage of the task.
2. **Indicator** (`.srp-stepper__indicator`): its number, or a mark when it's done or has a problem.
3. **Title** (`.srp-stepper__title`): the stage's name.
4. **Description** (`.srp-stepper__description`): optional detail under the title.
5. **Connector** (`.srp-stepper__connector`): the line to the next step, filled once this one is done. With `variant="bar"` there are no circles or lines, but a **bar** (`.srp-stepper__bar`) over each title.
6. **Current step** (`.srp-stepper__step--current`): the stage you're on.

## How to use

- Keep step titles to a word or two, and put any detail in `description`.
- Mark a step people can skip with `optional: true` rather than writing it in the title; it shows the "Optional" tag.
- Set `status: 'error'` on a step with a problem, so people can find it from the stepper. Use `status: 'warning'` for a softer problem that doesn't stop people going on, such as photos still to add.
- Pass `onStepClick` only when going back is safe: it makes completed steps buttons that go back to them.
- Set `status: 'loading'` on a step while its work runs, such as checking a file: a spinner takes the place of its number or check, and it's read out as loading.
- Use `variant="bar"` for a quiet stepper over a form or in a dialog: three to five steps with short titles. Keep the circles where the steps' numbers help ("go back to step 2"), for a vertical stepper, and for long descriptions.
- For a form people can fill in any order, add `clickable="all"`: every step but the current one becomes a button, upcoming ones too.

### Behavior

- Upcoming steps have a soft gray circle (`fill`) with their number, and a line in the same gray before them, in the digits of the locale from `SerupaProvider` (or the browser), as Calendar writes its days: ٣ in Egyptian Arabic. The current step is filled in `accent`. Completed steps are filled with a check, and the line after them turns `accent`. Error steps are filled in danger. Warning steps are filled in `warning`, with a white mark.
- With `variant="bar"`, every step has a 4px bar in its state's color, all as wide as each other, with its title under it. Color isn't the only sign: a completed step has a check before its title, an error, a warning or a loading one its own mark, and the current title is in the full text color where the others are muted. When the titles don't fit (under about 80px a step, or a word that's longer), the bars stay with "Step 2 of 4: Profile" under them.
- Horizontal lines stretch between steps, level with the middle of the circles.
- When a horizontal Stepper is too narrow for its titles side by side (a phone, or 400% zoom), it keeps the circles and lines and shows one line under them: "Step 2 of 4: Profile". It switches back as soon as the titles fit, and the page never scrolls sideways. With many steps the lines shrink to 4px, and if the circles still don't fit they take the `sm` size, so eight steps fit a 320px screen. For descriptions people need to read on a phone, use `orientation="vertical"`.

### Do and don't

- **Do:** Title each step in a word or two, with any detail in `description` and `optional: true` for the "Optional" tag. (`DoShortTitles`)
- **Don't:** Write sentences as step titles, or "(optional)" into one: the steps crowd and wrap. (`DontLongTitles`)

## Accessibility

- An `<ol>` inside a `<nav>`. The current step has `aria-current="step"`, and completed, error or warning steps add ", completed", ", has an error" or ", needs attention" for screen readers, so the state isn't shown by color alone.
- Numbers and text keep 4.5:1, except an upcoming step's, which is `fg-tertiary` on purpose (3:1 and up) so the steps to come stay back; set `--stepper-text-upcoming` and `--stepper-indicator-text` to `var(--fg-secondary)` for 4.5:1. The upcoming title comes up to `fg` under the pointer when it can be clicked. The focus ring and the focus ring and the current and completed steps' fills keep 3:1, in every theme (`Stepper.test.tsx`). An upcoming step's circle and line are soft on purpose: its number and title say it's there, and screen readers hear every state in words.
- When it's too narrow and shows only the current step, the other titles stay in the list, clipped, so screen readers still read every step. The "Step 2 of 4" line is hidden from them, since the list already says it. This keeps it within reflow (WCAG 1.4.10) at 320px.
- In forced colors (Windows high contrast) the current and completed circles are Highlight with HighlightText, exactly as set, so the browser's text backplate can't hide the number or check.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | With `onStepClick`, to each completed step (every step but the current one with `clickable="all"`); otherwise nothing in it takes focus |
| Enter / Space | On a step button, goes to that step; focus stays on it as it becomes the current step |

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root `<nav>`. |
| `steps` | `{ title, description?, optional?, status? }[]` | | `status: 'error'` marks a step with a problem, `'warning'` one with a softer problem, `'loading'` one whose work is running. |
| `current` | `number` | | The current step's index, from 0. Steps before it are complete; `steps.length` marks them all complete. |
| `variant` | `'circles' \| 'bar'` | `'circles'` | Numbered circles joined by lines, or a thin bar over each title with no numbers. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Bars always stand side by side. |
| `size` | `'sm' \| 'md'` | `'md'` | 24px circles with `text-xs`, or 32px with `text-sm`. |
| `onStepClick` | `(index: number) => void` | | Makes completed steps buttons that go back to them. |
| `clickable` | `'completed' \| 'all'` | `'completed'` | Which steps `onStepClick` makes buttons: the completed ones, or every step but the current one. |
| `labels` | `{ completed?, error?, warning?, loading?, optional?, stepOf? }` | `'completed'`, `'has an error'`, `'needs attention'`, `'Loading…'`, `'Optional'`, "Step 2 of 4" | Words read out after a step's title, the optional tag, and the line shown when it's too narrow for every title. |

It renders a `<nav>`; name it with `aria-label` (default `'Progress'`). `className`, `ref` and other props go to the `<nav>`.

### useSteps(options)

The state of a form split into steps, to go with Stepper: which step is open, a check before each step forward, and focus moved to each step as it opens.

```tsx
import { Stepper, useSteps } from "@diki-stwn/serupa-ds";

const s = useSteps({ steps, validate: (i) => checkStep(i), onComplete: submit });

<form onSubmit={(e) => { e.preventDefault(); s.next(); }}>
  <Stepper {...s.stepperProps} />
  {steps.map((step, i) => (
    <section key={i} {...s.panelProps(i)}>
      <h2 {...s.headingProps(i)}>{step.title}</h2>
      {/* the step's fields */}
    </section>
  ))}
  <Button variant="secondary" onClick={s.back} disabled={s.isFirst}>Back</Button>
  <Button type="submit">{s.isLast ? "Send application" : "Next"}</Button>
</form>
```

- `next()` runs `validate` on the current step first. If it returns `false` (or a promise of `false`, for a check on the server), people stay on the step and the Stepper marks it "has an error". Show the field errors yourself, with Field or ErrorSummary. On the last step, a passing check calls `onComplete`.
- `back()` and a press on a finished step in the Stepper go back with no check. `goTo(i)` forward checks every step on the way and stops on the first one that fails.
- Every step stays rendered, and the others are `hidden`. Whatever was typed in a step, controlled or not, is still there on the way back, so nothing is asked for twice (WCAG 3.3.7).
- When the step changes, focus moves to its heading (`tabIndex={-1}`), so a screen reader says which step people are on. It doesn't move focus on the first render.
- A second `next()` while a check is still running does nothing, so a double press of Next moves one step.
- With `transition: true`, each step slides in from the way people are going: forward from the end, back from the start, mirrored right to left. It runs as a View Transition, so under reduced motion the steps only crossfade, and where View Transitions are missing they swap at once. `panelProps` then names the open step for it, in `style`.

| Returns | Type | Notes |
| --- | --- | --- |
| `current` | `number` | The open step, from 0. |
| `next` / `back` / `goTo(i)` | functions | `next` and `goTo` resolve to whether they moved. |
| `isFirst` / `isLast` | `boolean` | For the Back button and the Next or Submit label. |
| `stepperProps` | object | Spread on Stepper: `steps` with errors marked, `current` and `onStepClick`. |
| `panelProps(i)` | `{ id, hidden, aria-labelledby, style? }` | Spread on each step's container. |
| `headingProps(i)` | `{ id, tabIndex, ref }` | Spread on each step's heading. |

Options: `steps` (as Stepper takes them), `validate(index)`, `onComplete()`, `defaultStep` (default `0`) and `transition` (default `false`).

## Component tokens

Each is an optional override: set it on the page, a container or one stepper. The list lives in `src/components/Stepper/stepper.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from stepper.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--stepper-indicator-bg` | `fill` | An upcoming step's circle: a soft gray fill, with no edge (its number carries the step). |
| `--stepper-indicator-border` | `transparent` | An upcoming step's edge: none by default. |
| `--stepper-indicator-text` | `fg-tertiary` | An upcoming step's number. |
| `--stepper-text-upcoming` | `fg-tertiary` | An upcoming step's title and the line under it. One that can be clicked turns to title-color on hover. |
| `--stepper-wash-pressed` | `fg` | The color washed over a step's indicator while its head is held down, at layer-pressed strength. |
| `--stepper-bg-active` | `accent` | The current and completed steps' circle. |
| `--stepper-text-active` | `fg-on-accent` | The number or check on them. |
| `--stepper-bg-error` | `danger` | A step with an error. |
| `--stepper-text-error` | `white` | The mark on it. |
| `--stepper-warning-bg` | `warning` | A step with a warning. |
| `--stepper-warning-border` | `warning` | Its edge: the fill's own color. |
| `--stepper-warning-text` | `white` | The mark on it. |
| `--stepper-title-color` | `fg` | Step titles. |
| `--stepper-description-color` | `fg-secondary` | The line under a title, and "Optional". |
| `--stepper-connector` | `fill` | The line to an upcoming step. |
| `--stepper-connector-complete` | `accent` | The line after a completed step. |
| `--stepper-focus-ring` | `fg-accent` | A clickable step's keyboard focus ring. |
| `--stepper-edge-active` | `accent` | The current and complete steps' edge and the complete connector's: the fill's own color |
| `--stepper-mark` | `fg-accent` | variant="bar": the check before a completed step's title. |
| `--stepper-mark-error` | `fg-danger` | variant="bar": the mark before the title of a step with an error. |
| `--stepper-mark-warning` | `fg-warning` | variant="bar": the mark before the title of a step with a warning. |

**Sizing**

| Token | Default | Use |
| --- | --- | --- |
| `--stepper-indicator-size-sm` | `spacing-6` | The circle, size="sm" (24px). |
| `--stepper-indicator-size-md` | `spacing-8` | The circle, size="md", the default (32px). |
| `--stepper-bar-height` | `spacing-1` | variant="bar": how thick the bars are (4px). |

**Border**

| Token | Default | Use |
| --- | --- | --- |
| `--stepper-connector-width` | `border-width-2` | The line's thickness (2px). |
| `--stepper-radius` | `radius-pill` | The circle. |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--stepper-gap` | `spacing-3` | Space between a circle and its text (12px). |
| `--stepper-connector-gap` | `spacing-2` | Space around a line (8px). |
| `--stepper-bar-spacing` | `spacing-2` | variant="bar": the room between two bars. |

**Type**

| Token | Default | Use |
| --- | --- | --- |
| `--stepper-title-weight` | `font-medium` | Step titles (500). |

**Motion**

| Token | Default | Use |
| --- | --- | --- |
| `--stepper-press-scale` | `scale-100` | Size of a step's indicator while its head is held down. 100%: off by default, since a press shows as the held wash (layer-pressed). Set it, e.g. to `var(--scale-95)`, to add a shrink. |
| `--stepper-layer-pressed` | `0.1` | How strong the wash of the text color is on a step's indicator while its head is held down (10%). |
<!-- token-table:end -->
