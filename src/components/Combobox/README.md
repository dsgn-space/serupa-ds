# Combobox

A text field with a list of options that narrows as you type: pick a country, an assignee, a project. Only listed options can be picked, unless `onCreate` lets people add one, or `freeText` makes the typed text the value and the options suggestions. For a short list (under about 10), a Select is simpler.

**Also called:** autocomplete, autosuggest, typeahead, multi select, tag picker.

```tsx
import { Combobox } from "@diki-stwn/serupa-ds";

<Combobox aria-label="Country" placeholder="Choose a country" options={["Argentina", "Brazil", "Canada"]} />

const [owner, setOwner] = React.useState<string | null>(null);
<Combobox aria-label="Owner" value={owner} onValueChange={setOwner} clearable
  options={people.map((p) => ({ value: p.id, label: p.name, description: p.email }))} />

// several picks, each a tag in the field
const [reviewers, setReviewers] = React.useState<string[]>([]);
<Combobox aria-label="Reviewers" multiple value={reviewers} onValueChange={setReviewers} options={people} name="reviewers" />

// free text, with suggestions: what's typed is the value
<Combobox aria-label="City" freeText inlineComplete options={cities} name="city" />

// options from a server: loaded after typing pauses, each older request aborted
<Combobox aria-label="Person" loadOptions={(text, { signal }) => fetch("/api/people?q=" + encodeURIComponent(text), { signal }).then((r) => r.json())} />
```

## When to use

- One choice from a long list people know the name of: a country, an assignee, a project.
- Several choices from a long list, such as reviewers or tags (`multiple`).
- Options that come from a server as people type (`loadOptions`).
- A list people can add to as they pick, such as tags or labels (`onCreate`).
- Free text with suggestions, such as a search box, a city or a job title, where anything may be typed (`freeText`).

## When not to use

- A short list (under about 10): use [Select](../Select/README.md).
- Free text with no list at all: use [Input](../Input/README.md). An address is best as an Input with the browser's own `autocomplete`, which fills it from what the person saved.
- Picking more than one option from a short list (under about 10): use [checkboxes](../Checkbox/README.md), which show every choice at once.

## Anatomy

Drawn from the `Multiple` story.

1. **Chosen values** (`.srp-combobox__values`): the values chosen so far, each with a way to remove it.
2. **Value** (`.srp-combobox__tag`): one chosen value.
3. **Toggle** (`.srp-combobox__toggle`): opens and closes the list.
4. **Clear** (`.srp-combobox__clear`): removes every chosen value.

## How to use

- Label it with [Field](../Field/README.md), a `<label htmlFor>` or `aria-label`; the placeholder isn't a label.
- Add a `description` when options look alike, such as people with the same name (their email), and group long lists under headings with `{ label, options }`.
- Set `clearable` when no selection is a valid answer.
- Write an `emptyText` that says what to try next.
- With `multiple`, each picked option is a tag before the text. Backspace in the empty field removes the last one, and pasting a list ("Design, Research") picks every option it names.
- With `onCreate`, people can add an option that isn't listed. Add it to `options` and return its value to pick it. Give the options as `string[]`, since added values are new.
- With `freeText`, the typed text is the value and the options only suggest. Use it for a search box, with recent searches as the options while the field is empty.
- With `loadOptions`, Combobox runs the requests: it waits for typing to pause, drops late answers, and says when a request fails. Pass its `AbortSignal` to `fetch`, and filter on the server.
- Use `limit` when the first few matches are enough. Long lists are fine without it, because only the rows in view are drawn, but keep `options` the same array between renders (state, a constant or `useMemo`).
- Leaving the field puts back the picked label, unless the typed text is exactly one option's label, which picks it. Leaving it empty clears the selection.

### Do and don't

- **Do:** Give it a visible label with [Field](../Field/README.md), which stays in view after something is picked. (`DoVisibleLabel`)
- **Don't:** Use the placeholder as the only label: it disappears as soon as people pick or type. (`DontPlaceholderLabel`)

## Accessibility

- The ARIA combobox pattern: `role="combobox"` with `aria-expanded`, `aria-controls` (while the list is open), `aria-autocomplete="list"` (`"both"` with `inlineComplete`) and `aria-activedescendant`, and a `role="listbox"` of `role="option"` items with `aria-selected`. The loading message is `role="status"`. Once typing stops, the number of matches ("2 results"), "No results. Try other words." and "Couldn't load" are said through the shared announcer, since a status row that appears with its text already in it isn't read by every screen reader. A string `emptyText` is said in place of it.
- An option is named by its label alone. A text `description` is its `aria-description`, so it's read after a pause instead of run into the name.
- When typing stops, the number of matching options is said ("3 results", `labels.resultsCount`).
- With `multiple`, the listbox has `aria-multiselectable="true"` and each picked option `aria-selected="true"`. Focus stays in the field, so each pick and removal is read out ("Brazil added", "Brazil removed": the `valueAdded` and `valueRemoved` labels). Each tag's remove button is named "Remove" and the label ("Remove Brazil").
- Labels and descriptions keep 4.5:1, even on the highlighted option, and the chevron 3:1, in every theme (`Combobox.test.tsx`).

### Keyboard

| Key | Does |
| --- | --- |
| ArrowDown, ArrowUp | Open the list, then move through it (skipping disabled options, wrapping) |
| Alt+ArrowDown | Open without moving |
| PageUp, PageDown | Up or down by what the list shows at once, stopping at the first and last option |
| Enter | Pick the highlighted option (with `multiple`, pick or unpick it, keeping the list open) |
| Escape | Close and put back the picked label (with `freeText`, keep the text), and stop there, so a surrounding Dialog stays open |
| Backspace | With `multiple`, in the empty field: remove the last tag |

Focus stays in the field the whole time.

## Props

Every Input prop works (`size`, `invalid`, `startIcon`, `placeholder`, `disabled`, `readOnly`…), except `type`, `actions`, `showCount`, `prefix`, `suffix` and `endIcon`; `value`, `defaultValue` and `onChange` are its own, below.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the native `<input>` (not the wrapper), so a `<label htmlFor>` or a Field can point at it. |
| `options` | `string[]`, `{ value, label, description?, disabled? }[]`, or groups `{ label, options, disabled? }` among them | | The label is what's typed to find an option and shown once it's picked. With `loadOptions`, what shows before the first answer (or leave it out). |
| `loadOptions` | `(text, { signal }) => Promise<options>` | | Loads the options for the typed text (and `""` on opening), after `debounce`; older requests are aborted and their answers dropped. |
| `debounce` | `number` | `250` | With `loadOptions`, how long typing must pause before loading, in ms. |
| `multiple` | `boolean` | `false` | Picks any number of options, shown as tags. `value`, `defaultValue` and `onValueChange` then use `V[]`. |
| `value` | `V \| null` (`V[]` with `multiple`) | | Controlled. `V` is the options' values, a `string` by default: it's inferred from `options`, or given as `Combobox<'red' \| 'green'>`, so `onValueChange` gets that union; given, a value outside it is a type error. |
| `defaultValue` | `V \| null` (`V[]` with `multiple`) | | Uncontrolled. |
| `onValueChange` | `(value: V \| null) => void` (`(value: V[]) => void` with `multiple`) | | When an option is picked, or `null` when the field is emptied or cleared. With `multiple`, every picked value in the order picked. |
| `open` | `boolean` | | Whether the list is open (controlled). Use with `onOpenChange`. |
| `defaultOpen` | `boolean` | `false` | Whether the list is open at first (uncontrolled). |
| `onOpenChange` | `(open, { reason }) => void` | | The list asks to open or close, and why: `'trigger'` (typing, the arrow keys, a click or the chevron), `'escape'`, `'blur'`, `'select'` or `'api'` (a form reset). |
| `inputValue` | `string` | | The text in the field (controlled). Use with `onInputValueChange`. |
| `defaultInputValue` | `string` | the picked label | The text in the field at first (uncontrolled). |
| `onInputValueChange` | `(text: string) => void` | | Every change to the text: typing, and the label that picking, clearing, Escape or leaving the field puts back. |
| `filter` | `false \| (option, text) => boolean` | contains, ignoring case, accents and width ("lodz" finds "Łódź", "strasse" finds "Straße", "ｔｏｋｙｏ" finds "Tokyo", "こーひー" finds "コーヒー") | `false` shows every option you pass. |
| `onCreate` | `(text: string) => V \| void` | | Adds 'Add “text”' to the end of the list while the text isn't an option's label. Picking it calls this with the trimmed text. Return the new option's value to pick it. |
| `freeText` | `boolean` | `false` | The typed text is the value (`string \| null`) and the options suggest. `value`, `defaultValue` and `onValueChange` then hold the text. |
| `inlineComplete` | `boolean` | `false` | With `freeText`: completes the text with the first suggestion that starts with it, the added part selected. |
| `limit` | `number` | every match | Shows at most this many matches, with "+N more, keep typing" under them. |
| `clearable` | `boolean` | `false` | A × that clears the selection (every tag, with `multiple`). |
| `loading` | `boolean` | `false` | A loading row in the list. |
| `emptyText` | `ReactNode` | `'No results. Try other words.'` | Shown when nothing matches. A string is also what screen readers hear |
| `loadingText` | `string` | `'Loading…'` | |
| `toggleLabel`, `clearLabel` | `string` | `'Show options'`, `'Clear'` and the field's label | The buttons' names. The × reads "Clear Country" when the field's label is "Country", and "Clear" when it has none. By default they come from the `showOptions` and `clearValue` labels ("Tampilkan pilihan", "Hapus Negara" in `idLabels`). |
| `name` | `string` | | Sends the value with a form, in a hidden input (one per value with `multiple`, so `formData.getAll(name)` lists them). With `form`, the hidden input belongs to that form too. |

`className` and `style` go to the box; `ref` and every other prop go to the `<input>`. `autoComplete` is `off` unless you pass one: for a field about the user, pass its purpose, such as `autoComplete="country-name"` for their country, so browsers can fill it (WCAG 1.3.5).

## Component tokens

Each is an optional override: set it on the page, a container or one combobox. The field uses Input's tokens. The list lives in `src/components/Combobox/combobox.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from combobox.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--combobox-chevron` | `fg-tertiary` | The chevron button's icon (3:1 on the field). |
| `--combobox-chevron-hover` | `fg` | The chevron and × buttons' icon on hover. |
| `--combobox-chevron-bg-hover` | `fill-secondary` | The chevron and × buttons' background on hover. |
| `--combobox-chevron-bg-pressed` | `fill` | The chevron button's background while it's held down, one step past hover. |
| `--combobox-listbox-bg` | `bg-raised` | The list's background. |
| `--combobox-listbox-border` | `separator` | The list's outline. |
| `--combobox-option-color` | `fg` | An option's label. |
| `--combobox-option-bg-active` | `fill-secondary` | The highlighted option (hover or arrow keys). Its second line turns to `fg` on it. |
| `--combobox-option-bg-pressed` | `fill` | An option while it's held down, one step past option-bg-active, as a Menu item is. |
| `--combobox-option-indicator` | `fg` | The 2px bar at the highlighted item's start: none by default (the gray fill marks it), `fg`-dark with more contrast. |
| `--combobox-description-color` | `fg-secondary` | An option's second line, the group headings, and the empty and loading messages. |
| `--combobox-check` | `fg-accent` | The check next to the selected option. |
| `--combobox-text-disabled` | `fg-tertiary` | Disabled: the text, icon or mark, in place of fading it (3:1 or more on its background, more with more contrast). |
| `--combobox-option-bg-selected` | `accent-subtle` | The chosen option's background, beside its check. Highlighted, it's laid on once more, and held down twice more. |

**Shadow**

| Token | Default | Use |
| --- | --- | --- |
| `--combobox-listbox-shadow` | `elevation-overlay` | The list's shadow. |

**Radius**

| Token | Default | Use |
| --- | --- | --- |
| `--combobox-listbox-radius` | `radius-surface` | The list's corners (8px). |
| `--combobox-option-radius` | `radius-control` | An option's corners. Unset, they nest in the list's: its radius less its padding and border (3px), following the brand and data-radius. |

**Sizing**

| Token | Default | Use |
| --- | --- | --- |
| `--combobox-listbox-max-height` | `spacing-60` | The list's height before it scrolls (240px). |
| `--combobox-listbox-max-width` | `container-md` | The list's widest, unless the field is wider (448px). Longer labels wrap. |
| `--combobox-option-height` | `control-height-md` | An option's least height (32px). |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--combobox-listbox-padding` | `spacing-1` | Space inside the list (4px). |
| `--combobox-option-padding-x` | `spacing-2` | Space on each side of an option (8px). |
| `--combobox-offset` | `spacing-1` | The gap between the field and the list (4px). |

**Layout**

| Token | Default | Use |
| --- | --- | --- |
| `--combobox-z-index` | `z-popover` | The list's stacking order, where the top layer isn't available. |
<!-- token-table:end -->
