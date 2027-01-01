# DateRangePicker

Two date fields for the start and end of a range (a stay, a report period, a filter), with a popup of two months to pick both.

**Also called:** range picker, date range input.

```tsx
import { DateRangePicker, Field, type DateRange } from "@diki-stwn/serupa-ds";

const [stay, setStay] = React.useState<DateRange>({ start: null, end: null });
<Field label="Stay" hint="mm/dd/yyyy">
  <DateRangePicker value={stay} onValueChange={setStay} min={new Date()} startName="check_in" endName="check_out" />
</Field>
```

## When to use

- A period with a start and an end day: a hotel stay, a leave request, a booking.
- Filtering a report or a list to the days between two dates.
- When people benefit from seeing the whole range on the calendar while they pick it.

## When not to use

- A single day: use [DatePicker](../DatePicker/README.md) instead.
- A fixed period such as "Last 7 days" or "This month": use a [Select](../Select/README.md) or a [SegmentedControl](../SegmentedControl/README.md) of presets instead.
- A time of day as well as the dates: pair the fields with [TimePicker](../TimePicker/README.md); DateRangePicker holds days only.

## Anatomy

Drawn from the `WithValue` story.

1. **Start date** (`.srp-date-range-picker__field`): the first day, typed or chosen.
2. **Dash** (`.srp-date-range-picker__dash`): between the two dates.
3. **Calendar button** (`.srp-date-range-picker__button`): opens two months to choose both days.

## How to use

- Wrap it in [Field](../Field/README.md) with one label for the range, and put the expected format in the `hint`. Field's `id` goes to the start field.
- Set `startLabel` and `endLabel` to fit the task ("Check-in", "Check-out") so each field has a clear name.
- Use `min`, `max` and `isDateDisabled` to block days rather than rejecting a range afterwards. Blocked days can't be an end but can sit inside a range, so check for them yourself if a range must not cross them.
- In narrow places, such as a side panel, set `months={1}`. A screen under 640px shows one month anyway, the start's first, with arrows to turn it.
- In a plain form, use `startName` and `endName`: each end is sent as `yyyy-mm-dd`.
- Set `clearable` when no range is a valid answer, such as a filter that can show every date.

### States

| State | Look |
| --- | --- |
| Rest | `fill-quaternary` background, 1px `border`, the calendar button in `fg-tertiary` |
| Hover | the edge darkens to `border-strong`; an invalid field keeps its `danger` edge; the calendar button under the pointer takes a `fill-secondary` fill, `fill` while pressed |
| Focus | Like Input: the border and a 1px ring hugging it in `fg-accent` (2px in all), and a visible outline in forced-colors mode |
| Invalid | `danger` border, and a `danger` focus ring |
| Read-only | `fill-secondary` background, no hover change; still focusable and selectable; the calendar button is off with a plain cursor, so the calendar doesn't open |
| Disabled | `fill-secondary` background, `border` edge and `fg-tertiary` at full opacity, `not-allowed` cursor; the calendar button is off and the calendar doesn't open |

### Behavior

- With `presets`, a list of shortcuts sits at the start of the months in the popup (above them on a narrow screen, in a row that scrolls sideways). Picking one sets both ends, closes the popup and puts focus back in the start field. The one the range matches has a check beside it, as the chosen option in a Select. "Last 7 days" and "Last 30 days" end today; "This month" and "Last month" run from the first day to the last. Your own take a range or a function that returns one: `{ label: "This quarter", value: () => quarterOf(new Date()) }`. A shortcut with an end that can't be chosen is disabled.
- In the popup, the first pick is the start and the second the end; a day before the start moves the start instead. Pointing at days previews the range. The popup closes once both ends are set, on Escape, on a click outside and when Tab moves focus past it. A finger that starts a scroll outside leaves it open.
- Opening it with only a start asks for the end.
- Each field reads typed text on blur and Enter, like DatePicker. Text that can't be used puts back the last good day, and a typed start after the end clears the end. Switching to another window or browser tab isn't leaving the field: the text waits until people come back.

### Do and don't

- **Do:** Wrap it in a [Field](../Field/README.md) with one label and the format in the `hint`, and name the ends for the task ("Check-in", "Check-out"). (`DoNameEnds`)
- **Don't:** Show a bare range: people can't tell what the dates are for or how to type them. (`DontBareRange`)

## Accessibility

- The calendar fades and grows in out of the field over 150ms, and fades and shrinks back over 100ms when it closes; with `prefers-reduced-motion` it only fades. The motion is a transition, so closing it while it opens turns back from where it is. The calendar stays while it fades out, inert, and focus goes back to the field at once. Firefox and Safari can't keep a closing popup in the top layer yet, so there it closes at once. From the keyboard there is no motion: opened by Alt+ArrowDown or Enter on the calendar button it is there at once, and Escape takes it away at once.
- The box is a `role="group"`; name it with `aria-label` when it has no Field. Each field has its own name.
- The popup is a `role="dialog"` holding one or two Calendars (see Calendar's keyboard table); a polite live line says which end to pick next.
- Each field's description ends with the format to type ("Format: mm/dd/yyyy"), after a Field hint, so it's heard once the placeholder is gone (the `formatHint` label).
- Days in a range, the status line and the dash keep 4.5:1 in every theme (`DateRangePicker.test.tsx`).

### Keyboard

| Key | Does |
| --- | --- |
| Tab | The start field, the end field, then the calendar button |
| Enter | In a field, reads the date typed |
| Alt+Down | In a field, opens the calendar |
| Enter / Space | On the calendar button, opens the calendar; in it, Calendar's keys pick the start, then the end |
| Arrow keys, PageUp, PageDown | In the calendar, Calendar's moves; with two months, crossing into the month the other grid shows moves focus there, and the months stay put |
| Escape | Closes the calendar and returns focus to the start field, as DatePicker returns it to its field |

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` / `defaultValue` | `{ start: Date \| string \| null; end: Date \| string \| null }` | | The range, controlled or not. Each end a Date or a plain `"yyyy-mm-dd"` string for that local day (`new Date("2026-10-24")` is UTC midnight, the day before west of Greenwich, and gets a console warning there). |
| `onValueChange` | `(range: DateRange, details: { iso: { start, end } }) => void` | | Called whenever either end changes, so also after the first pick (with `end: null`). `details.iso` is the same range as `"yyyy-mm-dd"` strings, to store or pass back as `value`. |
| `onInvalidInput` | `(text, reason) => void` | | Called when text typed in either field is put back: `"unreadable"` (not a date) or `"unavailable"` (outside `min`..`max`, disabled, or an end before the start). Screen readers also hear that it wasn't accepted (`inputNotAccepted`). Nothing shows on screen: the last value comes back. |
| `min`, `max` | `Date \| string` | | Days outside can't be either end. A Date or `"yyyy-mm-dd"`. |
| `isDateDisabled` | `(date: Date) => boolean` | | Days that can't be an end. They can sit inside a range. |
| `months` | `1 \| 2` | `2` | Months side by side in the popup (one below 640px). |
| `locale`, `weekStartsOn`, `weekNumbers` | | the browser's | As in DatePicker. The calendars and both fields carry `lang` when it differs from the provider's. |
| `calendar` | as Calendar's | `'gregory'` | The calendar system the popup's months follow, as in DatePicker. The typed dates stay Gregorian. |
| `clearable` | `boolean` | `false` | A × that clears both ends and puts focus in the start; `onValueChange` gets `null` for each. Not while it's disabled or read-only. |
| `size`, `invalid`, `disabled`, `readOnly` | | | Like Input. |
| `required` | `boolean` | `false` | Both fields are required (and `aria-required`), so a form won't submit until each end has a date. Field's `required` sets `aria-required` on both. |
| `id` | `string` | | The start field's id, so Field or `<label htmlFor>` focuses it. |
| `startLabel`, `endLabel` | `string` | `"Start date"`, `"End date"` | The fields' names. |
| `startName`, `endName` | `string` | | Hidden inputs that send each end as `yyyy-mm-dd`. |
| `form` | `string` | | The id of a form it sits outside of: both fields and both hidden inputs belong to that form, and reset with it. |
| `buttonLabel` | `string` | `"Choose dates"` | The calendar button's name, and the popup's. |
| `presets` | `boolean \| DateRangePreset[]` | | Shortcuts beside the months: `true` for Today, Yesterday, Last 7 days, Last 30 days, This month and Last month (with a `max` inside this month, This month ends at `max`, the month so far), or your own `{ label, value: { start, end } }`. Picking one fills both fields and closes the popup. |
| `open` | `boolean` | | Whether the calendar popup shows (controlled), with `onOpenChange`. Opened this way, focus stays where it is. |
| `defaultOpen` | `boolean` | `false` | Shows the popup at first, without moving focus into it. |
| `onOpenChange` | `(open, { reason }) => void` | | Called when the popup asks to open or close, and why. |

It leaves out `onChange` of the `<span>` it renders. A change comes through `onValueChange` instead.

`className`, `ref`, `aria-label` and other props go to the box (`role="group"`); `aria-describedby` and `aria-required` (which Field passes) go to both fields. Its `focus()` and `autoFocus` move focus to the start field, so a form library that focuses the first invalid field after a failed submit lands on it.

## Component tokens

Each is an optional override: set it on the page, a container or one picker. The list lives in `src/components/DateRangePicker/date-range-picker.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from date-range-picker.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--date-range-picker-dash` | `fg-secondary` | The dash between the two fields. |
| `--date-range-picker-status-color` | `fg-secondary` | "Choose the start date" under the months (4.5:1 on surface). |
| `--date-range-picker-months-gap` | `spacing-6` | Space between the two months (24px). |
| `--date-range-picker-field-width` | `spacing-24` | Each field's width (96px), enough for a full date. |
<!-- token-table:end -->

It uses Input's box, DatePicker's button and popup (`--date-picker-*` tokens), and Calendar's days (`--calendar-*`, with `--calendar-range-bg` and `--calendar-range-color` for the days between).
