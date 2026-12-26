# TransferList

Two lists, Available and Chosen, with Add and Remove between them, for picking a set out of many: the columns a table shows, the permissions a role has, the people on a team.

**Also called:** dual list, shuttle, list builder, pick list.

```tsx
import { TransferList } from "@diki-stwn/serupa-ds";

<Field label="Columns" hint="The table shows them in this order.">
  <TransferList name="columns" options={columns} defaultValue={["name", "email"]} />
</Field>
<TransferList aria-label="Permissions" options={permissions} value={granted} onValueChange={setGranted} />
```

## When to use

- Picking several from a long list (a dozen or more), where seeing what's chosen apart from what isn't helps: columns, permissions, members, fields to export.
- The order of the chosen ones matters: they're kept in the order they were added.

## When not to use

- A handful of choices: a [CheckboxGroup](../Checkbox/README.md) shows them all at once with one box each.
- Choosing from hundreds by typing: a multiple [Combobox](../Combobox/README.md) finds them faster.
- Reordering what's already chosen: pair it with a [SortableList](../SortableList/README.md), or use that alone.

## Anatomy

Drawn from the `NothingChosen` story.

1. **List** (`.srp-transfer-list__side`): Available, then Chosen; each scrolls past its height.
2. **Title** (`.srp-transfer-list__title`): the list's name, with its **count** (`.srp-transfer-list__count`).
3. **Options** (`.srp-transfer-list__options`): a CheckboxGroup, with All first.
4. **Moves** (`.srp-transfer-list__moves`): Add and Remove, between the lists.
5. **Empty** (`.srp-transfer-list__empty`): "None", in a list with nothing in it.

## How to use

- `options` is everything there is, each `{ value, label, description?, disabled? }`, in the order Available shows them. A disabled option can't be checked, so it stays in whichever list it's in: use it for one that's always on.
- `value` and `onValueChange` (controlled) or `defaultValue` hold the chosen values. Add puts the checked ones at the end of Chosen; Remove puts them back in their place in Available.
- Name it with a [Field](../Field/README.md) label (`Field` names the group), or `aria-label`. `availableLabel` and `chosenLabel` rename the two lists ("Hidden" and "Shown", "Not on the team" and "On the team"); the default words follow `SerupaProvider` labels in all its languages.
- With `name`, each chosen value is a hidden input, so a form submits them in order (`formData.getAll(name)`), and resetting the form puts `defaultValue` back.
- Set `required` when at least one must be chosen, and say so in the label. Any other count, such as "at least three", is yours to check on submit.

### Behavior

- Each list is a group of checkboxes with an All box first (with two or more in it), named by its title, which counts what's in it: "Available (12)".
- Add and Remove move the checked ones. Each move is said politely: "Name and Company moved to Chosen."
- With nothing checked, Add and Remove stay where they are and keep focus, saying why they do nothing ("Check the ones to add first"), so a move never drops focus.
- Each list scrolls past its height (`--transfer-list-side-max-height`). On a phone the lists stack, with the buttons in a row between them.
- `disabled`, or a disabled `<fieldset>` around it, turns off every box and both buttons, and submits nothing.

### Do and don't

- **Do:** A list people pick some of and leave the rest, such as the columns a table shows. (`Default`)
- **Don't:** A handful of options: a [CheckboxGroup](../Checkbox/README.md) shows them at once, with one box each and no moving. (`DontFewOptions`)

## Accessibility

- **Role and name:** a `role="group"` named by its Field label or `aria-label`, holding two groups of native checkboxes, each named by its title and count, and two buttons.
- **Keyboard:** Tab reaches each box, then Add and Remove; Space checks a box.
- **Contrast:** its text and counts read 4.5:1 on the lists' background in every theme (`TransferList.test.tsx`).
- **What's still yours:** the label (with "required" in it when it is), telling people what the order means if it matters, and checking a count other than "at least one" on submit.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root `<div>`. |
| `options` | `TransferListOption[]` | | `{ value, label, description?, disabled? }`. |
| `value` | `string[]` | | The chosen values (controlled), in the order they were added. |
| `defaultValue` | `string[]` | `[]` | The chosen values at first (uncontrolled). |
| `onValueChange` | `(value: string[]) => void` | | Called after each move. |
| `name` | `string` | | Submits each chosen value as a hidden input. |
| `form` | `string` | | The id of a form elsewhere that the values belong to. |
| `disabled` | `boolean` | `false` | Turns off both lists and the buttons. |
| `readOnly` | `boolean` | `false` | Shows both lists without letting them change: the boxes are read-only but still focusable, Add and Remove are left out, and the form still sends the chosen values, unlike `disabled`. |
| `required` | `boolean` | `false` | At least one value must be chosen: the form isn't sent while Chosen is empty (both lists are marked invalid and the first available box takes focus). Say it in the label too, since the group can't carry `aria-required`. |
| `invalid` | `boolean` | `false` | Marks every box invalid. Field sets it from its error. |
| `availableLabel` | `string` | "Available" | The first list's name. |
| `chosenLabel` | `string` | "Chosen" | The second list's name. |

It leaves out `onChange` of the `<div>` it renders. A change comes through `onValueChange` instead.

`className`, `ref` and other props go to the root `<div>`, which has `data-component="transfer-list"`.

## Component tokens

Each is an optional override: set it on the page, a container or one TransferList. The list lives in `src/components/TransferList/transfer-list.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from transfer-list.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--transfer-list-side-bg` | `bg-raised` | Each list's background. |
| `--transfer-list-side-border` | `separator` | Each list's border. |
| `--transfer-list-muted-text` | `fg-secondary` | A list's count and its "None" (4.5:1 on side-bg). |
| `--transfer-list-side-radius` | `radius-surface` | Each list's corners (8px). |
| `--transfer-list-side-padding` | `spacing-3` | Space inside each list (12px). |
| `--transfer-list-side-max-height` | `spacing-60` | How tall a list grows before it scrolls (240px). |
| `--transfer-list-gap` | `spacing-3` | Space between the lists and the move buttons (12px). |
<!-- token-table:end -->
