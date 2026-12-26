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

## Usage

- Label it with [Field](../Field/README.md), a `<label htmlFor>` or `aria-label`; the placeholder isn't a label.
- Add a `description` when options look alike, such as people with the same name (their email).
- Set `clearable` when no selection is a valid answer, so people can clear it in one click.
- Group options under headings with `{ label, options }`, as Select's `optgroup`: each group is a `role="group"` named after its heading, typing hides a heading once none of its options match, and `disabled` on a group turns off every option in it.
- With `onCreate`, people can add an option that isn't listed. While the typed text isn't an option's label (in any case, with or without accents), the list ends with 'Add “text”' (the `createOption` label). It's highlighted when nothing else matches, so Enter adds the text. Picking it calls `onCreate(text)` with the text trimmed. Add the option to `options` and return its value to pick it; with `multiple`, it becomes a tag. Return nothing to leave the pick to you. Leaving the field never adds anything. Added values are new, so give the options as `string[]` (or write `Combobox<string>`), not as a fixed set of values. With `loadOptions`, the row waits for the answer, since the answer may already have the option.
- With `freeText`, the typed text is the value (`string | null`), as it's typed, and the options only suggest. Picking a suggestion puts its label in the field. Escape and leaving the field keep what's typed. Typing highlights no suggestion (one only when it is exactly what's typed), so Enter keeps the text and sends the form; Down highlights the first. Add `inlineComplete` to fill in the rest of the first suggestion that starts with the text, selected, so typing on replaces it and Delete or Backspace removes it.
- A search box that remembers: with `freeText` and `filter={false}`, pass the recent searches as one group ("Recent searches") while the field is empty, and suggestions as another while people type, so a click or Down shows what they looked for last. Keep the list short (about five), newest first, and put a "Clear recent searches" button beside the field: others may use the same device. The `SearchWithRecent` story shows it.
- With `limit`, the list shows at most that many matches, and "+25 more, keep typing" (the `moreResults` label) under them while more match. When typing stops, the full count is said with it ("30 results. +25 more, keep typing"). Use it when the first few matches are enough, such as recent searches.
- Write an `emptyText` that says what to try next, and match the `size` to the fields beside it.
- Long lists are fine: the options are in the page only while the list is open, each label is prepared for matching once per `options` array, and moving the highlight redraws two rows. Only the rows in view are drawn, plus a few either side, as in a [List](../List/README.md) with `ListVirtualItems`: scrolling and the arrow and Page keys reach every match, each row's `aria-posinset` and `aria-setsize` count every match, and the highlighted option is always drawn, so screen readers can follow it. Keep `options` the same array between renders (state, a constant or `useMemo`), so that work isn't redone. For tens of thousands of options, load the matches as people type with `loadOptions`.
- With `loadOptions`, Combobox runs the requests: it waits for typing to pause (`debounce`, 250ms), passes an `AbortSignal` that aborts when newer text is typed (hand it to `fetch`), drops any answer that isn't for the latest text, and shows the loading row while it waits and "Couldn’t load options. Type to try again." (the `loadFailed` label) when the promise rejects. Opening the list loads what `""` finds. The picked option keeps its label when later answers leave it out. Enter or leaving the field before the answer for the typed text arrives doesn't lose it: the request goes at once, and the answer decides as a list that was already there would (an exact label is picked; after Enter, else the first match or the add row). Filter on the server: `filter` is ignored. To run the requests yourself instead, use `filter={false}`, `onInputValueChange` and `loading`.

### Do and don't

- **Do:** Give it a visible label with [Field](../Field/README.md), which stays in view after something is picked. (`DoVisibleLabel`)
- **Don't:** Use the placeholder as the only label: it disappears as soon as people pick or type. (`DontPlaceholderLabel`)

## States

| State | Look |
| --- | --- |
| Rest | `fill-quaternary` background, 1px `border`, the arrow in `fg-tertiary` |
| Hover | the edge darkens to `border-strong`; an invalid field keeps its `danger` edge; the arrow under the pointer takes a `fill-secondary` fill, `fill` while pressed |
| Focus | Like Input: the border and a 1px ring hugging it in `fg-accent` (2px in all), and a visible outline in forced-colors mode |
| Invalid | `danger` border, and a `danger` focus ring |
| Read-only | `fill-secondary` background, no hover change; still focusable and selectable; the arrow is off with a plain cursor, and the list doesn't open |
| Disabled | `fill-secondary` background, `border` edge and `fg-tertiary` at full opacity, `not-allowed` cursor; the list doesn't open |

## Behavior

- Opening with a click, the chevron or an arrow shows every option; typing narrows them and highlights the first match.
- A press anywhere on the box, on the left icon, the side padding or a tag, focuses the field with the caret at the end, as the text cursor over the box promises (the chevron and × keep their own presses).
- Leaving the field closes the list and puts back the picked label. Leaving it empty clears the selection. Switching to another window or browser tab isn't leaving the field: the text waits until people come back.
- With `multiple`, each picked option is a tag before the text, in the order it was picked, with a remove button. Picking an option toggles it and keeps the list open on it, and the text empties so the next search starts from every option. Backspace in the empty field removes the last tag. Leaving the field empties the text and picks nothing. The box grows a row at a time as tags wrap.
- With `multiple`, pasting a list ("Design, Research", or a column copied from a spreadsheet: commas, semicolons, tabs and new lines all split it) picks every option it names, by label or value, any case and with or without accents. It's said once ("Design, Research added"), and what matched nothing stays in the field to search for or correct. A paste with no separator, or that matches nothing, is pasted as text.
- As the list narrows, the typed text is marked in each option's label (with Highlight), matched the way the filter matches: "lod" marks "Łód" in "Łódź". Not with a `filter` function or `loadOptions`, which may match on something else.
- Text that is exactly one option's label ("brazil" for Brazil: any case, with or without accents) picks that option when focus leaves the field (Tab or a click elsewhere), as Enter would.
- The list opens under the field in the top layer, at least as wide as the field and up to 240px tall, and flips above when there's no room. With no room above or below either, it takes the roomier side and gets shorter, scrolling inside.
- It fades and grows in from the edge facing the field, and fades and shrinks back out a little faster on close, inert while it goes, as Menu, Popover and DatePicker do. Closed mid-way, it turns back from where it is. Under reduced motion it only fades. From the keyboard there is no motion: opened by typing or an arrow the list is there at once, and Escape takes it away at once.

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
