# AvatarGroup

Avatars in an overlapping row, such as the people on a project or the assignees of a task. Avatars past `max` fold into a "+N" avatar at the end.

**Also called:** avatar stack, facepile.

```tsx
import { Avatar, AvatarGroup } from "@diki-stwn/serupa-ds";

<AvatarGroup aria-label="Assigned to" max={3}>
  <Avatar name="Ada Lovelace" src="/ada.jpg" />
  <Avatar name="Grace Hopper" />
  <Avatar name="Alan Turing" />
  <Avatar name="Katherine Johnson" />
</AvatarGroup>

<AvatarGroup aria-label="Members" size="sm" total={members.length}>
  {members.slice(0, 5).map((m) => <Avatar key={m.id} name={m.name} src={m.photo} />)}
</AvatarGroup>
```

## When to use

- Showing who's involved in something at a glance: a project's members, a task's assignees, who's viewing a document.
- A compact list of people where the faces matter more than the names, and the row has little room.

## When not to use

- One person: use [Avatar](../Avatar/README.md) on its own.
- When people need to read, compare or act on the names (remove a member, change a role): use [List](../List/README.md) with an Avatar in each row instead.
- A long, complete list of people, such as a team directory: use [Table](../Table/README.md) or List; "+N" hides who's there.

## Anatomy

Drawn from the `Overflow` story.

1. **Avatar** (`.srp-avatar-group__item`): one person, overlapping the next.
2. **More** (`.srp-avatar-group__more`): how many more there are, after the ones that fit.

## Usage

- Give the group a `label` that says what the people are to the thing ("Assigned to", "Members"), so a screen reader hears more than a run of names.
- Keep `max` small (3 to 5). Past that, the row reads as texture rather than people.
- When you only have some of the people loaded, pass `total` so "+N" counts everyone not shown.
- Use one `size` for the group; mixed sizes in one row look like a mistake.
- Put the names on hover by wrapping each Avatar in a [Tooltip](../Tooltip/README.md).
- Without `max`, a group too long for its box (ten reviewers on a phone) wraps onto more lines rather than widening the page. Set `max` to keep it on one line.
- To let people see who's behind "+N", pass `showMore`: "+N" becomes a button that opens a [Popover](../Popover/README.md) listing them by name. To show them your own way (a Dialog, a members page), pass `onMore` instead.
- The gap between avatars is cut out, not painted, so the group works on any background with nothing to set.

## Behavior

- Each avatar overlaps the one before by 2px (sm), 4px (md), 8px (lg) or 12px (xl), and at xs they sit edge to edge, so the initials under the overlap stay whole; earlier ones sit on top, so every status dot shows. The overlap uses logical margins, so the row runs right to left in RTL.
- Each avatar after the first is cut out 2px clear of the one before, so the gap shows whatever is behind the group: the page, a Card, a colored box. Set `--avatar-group-ring` to fill the gap with a color instead.
- Initials and the person icon sit on the stronger neutral fill (`fill`), and every avatar has a hairline edge like a photo's, so each one holds its shape on a white page. "+N" is a lighter chip with a stronger edge, so it reads as a count rather than one more person.
- Past 99, "+N" reads "99+" (past 9 at `xs`, "9+") so it fits; its name keeps the exact count ("116 more").
- "+N" is written in the locale's digits, as Badge's count is: "+٣" in `ar-EG`.
- Wrap an avatar in a Tooltip to show the name on hover; it still lines up with the others.
- With `showMore`, "+N" opens a popover listing each hidden avatar with its name, then "N more" for the ones you didn't pass (`total`). With `onMore`, it calls your handler. Without either, "+N" is a picture, not a control.

### Do and don't

- **Do:** Keep `max` small (3 to 5), with "+N" for everyone else. (`DoSmallMax`)
- **Don't:** Show everyone in one row: past five or so, it reads as texture rather than people. (`DontShowEveryone`)

## Accessibility

- **Role and name:** `role="group"`, named by `label`. Each avatar keeps its own name (and status), so a screen reader reads every person shown, then "N more".
- **Keyboard:** with `showMore` or `onMore`, "+N" is a button that Tab reaches and Enter or Space opens, named like the picture ("2 more"). Otherwise nothing of its own; avatars inside links or Tooltips are reached by Tab as usual.
- **Contrast:** the "+N" text keeps 4.5:1 on its background in every theme (`AvatarGroup.test.tsx`).
- **What's still yours:** a `label` for the group, and a `name` on every Avatar.

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root `<div>`. |
| `children` | `<Avatar>` elements | | The avatars, in order. Each can sit inside a Tooltip or a link, and fragments are opened up. |
| `max` | `number` | all | The most avatars to show; the rest become "+N". |
| `total` | `number` | the number of children | How many there are in all, when you pass only some. "+N" counts the ones not shown. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Every avatar's size, wrapped ones included. It wins over each avatar's own `size`. |
| `aria-label` | `string` | | The group's accessible name, such as "Assigned to". |
| `showMore` | `boolean` | `false` | Makes "+N" a button that opens a popover listing the people not shown. |
| `onMore` | `(event) => void` | | Makes "+N" a button that calls this, to show the rest your own way. Wins over `showMore`. |
| `moreLabel` | `(count, formatted) => string` | `"N more"` | What a screen reader hears for "+N", and the last line of the showMore list. `formatted` is the count in the locale's digits and grouping ("1,234", "١٬٢٣٤"); `count` is for plural rules. By default the `avatarMore` label ("N lainnya" in `idLabels`). |

`ref`, `className` and other props go to the outer `<div>`.

## Component tokens

Each is an optional override: set it on the page, a container or one group. The list lives in `src/components/AvatarGroup/avatar-group.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from avatar-group.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--avatar-group-ring` | `bg` | Off by default: each avatar is cut out 2px clear of the one before, so the gap shows whatever is behind the group. Set this to fill that gap (and a 2px ring round the row) with a color instead. |
| `--avatar-group-bg` | `fill` | The fill behind initials and the person icon in a group: the stronger neutral fill, so each avatar stands off a white page. |
| `--avatar-group-edge` | `separator` | The hairline just inside each avatar's edge, the same as a photo's, so every avatar in the row has one outline. |
| `--avatar-group-more-bg` | `fill-tertiary` | The "+N" avatar's background: lighter than the people's fill, so it reads as a count, not one more person. |
| `--avatar-group-more-color` | `fg` | The "+N" text (4.5:1 on more-bg). |
| `--avatar-group-more-edge` | `separator-strong` | The "+N" avatar's edge, stronger than the people's, which sets the chip apart. |
| `--avatar-group-more-bg-hover` | `fill-secondary` | The layer laid over the "+N" button on hover, with `showMore` or `onMore`. |
| `--avatar-group-more-bg-pressed` | `fill` | The layer laid over the "+N" button while it's held down, one step past hover. |
| `--avatar-group-focus-ring` | `fg-accent` | The focus ring round the "+N" button. |
| `--avatar-group-ring-width` | `border-width-2` | The gap cut out between overlapping avatars, and the ring's width when --avatar-group-ring is set (2px). |
| `--avatar-group-overlap-sm` | `spacing-0.5` | How far each avatar overlaps the one before at size sm (2px). At xs the avatars sit edge to edge, unless this is set. |
| `--avatar-group-overlap-md` | `spacing-1` | The overlap at size md, the default (4px), and lg (8px unless this is set). |
| `--avatar-group-overlap-lg` | `spacing-3` | The overlap at size xl (12px). |
<!-- token-table:end -->
