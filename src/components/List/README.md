# List

Rows of related things: people, files, notifications, settings. Each row has a title, an optional muted description, something before it (an Avatar or an icon) and something after it (a date, a Badge, an action). A row can be a link or a button; trailing actions stay outside it, so controls are never nested. A press anywhere on the row works, trailing meta ("3 days ago") included, except on a trailing action, which keeps its own press.

**Also called:** list view, item list, virtualized list.

```jsx
import { List, ListItem, Avatar, Badge, IconButton } from '@diki-stwn/serupa-ds';

<List variant="card" aria-label="Members">
  {people.map((p) => (
    <ListItem key={p.id} href={`/people/${p.id}`}
      leading={<Avatar name={p.name} src={p.photo} alt="" size="sm" />}
      title={p.name} description={p.email}
      trailing={<IconButton icon="more_horiz" label={`More for ${p.name}`} />} />
  ))}
</List>

<List>
  <ListItem leading="description" title="Report.pdf" description="2 MB" trailing="Yesterday" />
  <ListItem leading="settings" title="Open settings" onClick={openSettings} />
</List>
```

## When to use

- A set of similar things people scan and pick from: people, files, notifications, settings.
- Rows that each open something or do one thing, with an action of their own at the end.
- A list beside a detail view, where the selected row shows what's open.
- Hundreds or thousands of rows people scroll through, with `ListVirtualItems` inside (see Thousands of rows): members, files, events, log lines.

## When not to use

- Data with several columns to compare or sort: use [Table](../Table/README.md) instead.
- Items with pictures or a lot of content each: use [Cards](../Card/README.md) in a [Grid](../Grid/README.md).
- Actions behind a button: use [Menu](../Menu/README.md) instead.
- An app's main navigation: use [Sidebar](../Sidebar/README.md) instead.

## Anatomy

Drawn from the `Settings` story.

1. **Item** (`.srp-list__item`): one row.
2. **Leading** (`.srp-list__leading`): an optional icon, avatar or image before the text.
3. **Title** (`.srp-list__title`): the row's main line.
4. **Description** (`.srp-list__description`): a second line with more detail.
5. **Trailing** (`.srp-list__trailing`): an optional value, badge, switch or action at the end.

## Usage

- Put actions in `trailing`, never inside the row's link or button, and name them for their row ("More for Ada Lovelace").
- Use `as="ol"` when the order matters.
- Use `divided="inset"` when every row leads with an avatar or icon: the lines start at the text, so the pictures read as one column.
- Use `variant="card"` for a list that stands on its own; inside a Card or a panel that already has a frame, keep it `plain`.
- With a router, pass its link component as `as` and its props (such as `to`) in `linkProps`.

### Picking rows

Set `selectionMode="multiple"` when people pick rows to act on several at once: files to move, messages to archive, members to remove. Give each `ListItem` a `value`, keep the picked values in state, and put a `ListSelectAll` and the actions (TableActionBar's pattern) above the list.

```tsx
const [picked, setPicked] = React.useState<string[]>([]);
<ListSelectAll values={files.map((f) => f.id)} selected={picked} onSelectedChange={setPicked} />
<List aria-label="Files" selectionMode="multiple" selected={picked} onSelectedChange={setPicked}>
  {files.map((f) => <ListItem key={f.id} value={f.id} title={f.name} description={f.size} trailing={<IconButton icon="more_vert" label={`More for ${f.name}`} />} />)}
</List>
```

- Each row gets a checkbox named by its title. A press on the row picks it, and Shift with a press picks the run from the last one picked. A row with `href` or `onClick` keeps its link or button: only its checkbox picks it.
- `selectionMode="single"` picks one row at a time, with no checkboxes: a picked row is shaded (with a bar at its start when more contrast is asked for).
- A `disabled` row can't be picked. Leave it out of `ListSelectAll`'s `values`.

### Loading, empty and failed

- **Loading:** set `loading` on the List and put a `ListLoadingItems` inside it, with `rows` set to about as many as will come and with the shape the rows will have: `showDescription` when they have a second line, and `leading` set to `'icon'` or to the Avatar's size (`'sm'`, `'md'` and so on). Each placeholder is as tall as the real row, so nothing jumps when the data arrives. Name the wait in `label` ("Loading members"): a screen reader hears it once, after the loader's delay, so a quick load says nothing.
- **Empty:** in place of the List, an `EmptyState` that says what's missing and offers the action that adds the first one.
- **Failed:** in place of the List, a danger `Alert` that says what didn't load and offers Retry in `actions`. It's `role="alert"`, so the failure is heard as it appears. On Retry, go back to loading.

```tsx
{state === 'failed' ? <Alert tone="danger" actions={<Button size="sm" variant="outline" onClick={load}>Retry</Button>}>Members didn't load.</Alert>
  : state === 'loaded' && !members.length ? <EmptyState size="sm" title="No members yet" />
  : <List aria-label="Members" loading={state === 'loading'}>
      {state === 'loading' ? <ListLoadingItems rows={4} showDescription leading="sm" label="Loading members" />
        : members.map((m) => <ListItem key={m.id} title={m.name} description={m.email} leading={<Avatar name={m.name} size="sm" />} />)}
    </List>}
```

### Thousands of rows

Put a `ListVirtualItems` inside the List in place of its rows, and the List draws only the rows in view, so ten thousand people, files or log lines scroll as smoothly as ten. The rows are ListItems and look the same.

```tsx
<List variant="card" aria-label="Members">
  <ListVirtualItems count={people.length} itemKey={(i) => people[i].id}
    renderItem={(i) => <ListItem title={people[i].name} description={people[i].email} />} />
</List>
```

- The List then scrolls inside itself, 384px tall at most (`--list-virtual-height`). Set the token, or a `style` height, to fill a panel.
- Give the List an `aria-label` (or `aria-labelledby` pointing at a heading): it's a scrolling region people can Tab to. It takes focus while it has rows and scrolls with the arrows, Page Up, Page Down, Home and End.
- Pass `itemKey` when rows can be added, removed or reordered, so each row keeps its element.
- Set `estimatedItemHeight` near a typical row's height (56px fits a row with a description). Rows are measured once drawn, so rows of different heights are fine; the guess only sets the scroll range until the first rows are seen.
- Rows can be links or buttons. Tab moves through the rows that are drawn, and the row with focus stays drawn while it's scrolled away, so focus is never lost.
- With `selectionMode="multiple"`, give the List `values`, every pickable row's value in order (the same list `ListSelectAll` takes): Ctrl or Cmd+A then picks all the rows, and a Shift run reaches rows out of view, not only the ones drawn.
- Each drawn row has `aria-posinset` and `aria-setsize`, so screen readers say "5,001 of 10,000" though only a few rows are in the page.
- Rows not drawn aren't in the page: the browser's find (Ctrl+F) and printing don't see them. Offer a search or filter, and keep a plain List for up to a couple of hundred rows.
- While the first rows load, use `loading` and `ListLoadingItems` as above, in the same List: each placeholder is as tall as the row that replaces it.

It draws the rows in view and 4 more on each side (`overscan`); an empty `<li>` above and below them stands in for the rest, so the scrollbar is the right size. Rows not measured yet count as the average height of those seen, and when a row above the view turns out taller or shorter, the row at the top of the view stays where it is. Past 15 million px of rows (about 270,000 rows of 56px), the scroll range stays at 15 million and is scaled, under every browser's height limit, so every row, the last included, can be reached: the scrollbar moves through the rows faster than one pixel per pixel, while the keys and the wheel still move row by row. On the server it draws the first 20 rows.

### Do and don't

- **Do:** Keep the title short, and put the detail in `description` and the status in `trailing`. (`DoTitleAndDetail`)
- **Don't:** Write everything into the title: it wraps, and people can't scan down the names. (`DontCrammedTitle`)

## Accessibility

- It's a real list, so screen readers say how many rows there are, Safari's VoiceOver included (`role="list"` keeps the role it would drop from a list without bullets). Name it with `aria-label` when there's no heading over it.
- A whole row is one link or button, named by its title and description; trailing actions are separate controls, so give them names that say which row they're for ("More for Ada Lovelace").
- An Avatar beside a written name repeats it, so give it `alt=""`, as in the example above. Otherwise every row reads the name twice ("Ada Lovelace Ada Lovelace ada@example.com"). An icon beside a title that says the same is decorative too.
- Selected rows have `aria-current` or `aria-pressed`, not only a background, and a 2px `fg` bar at their start with more contrast.
- Titles and descriptions keep 4.5:1 on plain and shaded rows, and the selected bar 3:1, in every theme (`List.test.tsx`).
- **Keyboard:** an item with `href` or `onClick` has one Tab stop, its main area, where Enter (Space too for a button) acts. A disabled one is skipped. Controls in `trailing` are Tab stops of their own. Plain items add none.
- **With `selectionMode`:** the list is a grid (`role="grid"` on a `<div>`, since a `<ul>` can't be one, `aria-multiselectable` when multiple) of rows named by their titles, with `aria-selected`. It's one Tab stop: Up and Down move between rows, Home and End go to the ends, Right and Left reach the row's checkbox, link and actions. Space picks the focused row, Shift with Up or Down picks as it moves, Ctrl or Cmd+A picks every row, and Enter follows the row's link or presses its button. A picked row has a checked box, not only a background, and the bar with more contrast.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | A link or button row's main area, then its trailing controls. With `selectionMode`, the list is one Tab stop, on the last row focused |
| Enter | Follows the row's link or presses its button; with `selectionMode`, picks a row that has neither |
| Space | Presses a button row; with `selectionMode`, picks or clears the focused row (with Shift, the run from the last one picked) |
| Down / Up | With `selectionMode`: the next or previous row (with Shift, picking as it moves) |
| Home / End | With `selectionMode`: the first or last row |
| Right / Left | With `selectionMode`: into the row, through its checkbox, link and actions, and back to the row |
| Ctrl+A / Cmd+A | With `selectionMode="multiple"`: picks every row that isn't disabled (with `ListVirtualItems`, give the List `values` so it picks the rows out of view too) |

## Props

### List

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root `<ul>` or `<ol>` (a `<div>` with `selectionMode`). |
| `variant` | `'plain'` \| `'card'` | `'plain'` | Bare rows, or rows in a bordered, rounded frame |
| `divided` | boolean \| `'inset'` | `true` | Lines between rows; `'inset'` starts each line where the text starts, after the avatar or icon, so a list of people reads as one group per row |
| `as` | `'ul'` \| `'ol'` | `'ul'` | `ol` when the order matters |
| `loading` | boolean | `false` | Its rows are loading: sets `aria-busy` on the list. Pair it with `ListLoadingItems` |
| `selectionMode` | `'none'` \| `'single'` \| `'multiple'` | `'none'` | Rows people pick: a grid with one Tab stop, and a checkbox per row when multiple |
| `selected` / `defaultSelected` | string[] | | The picked rows' values |
| `onSelectedChange` | `(values) => void` | | Called with the picked rows' values |
| `values` | string[] | | Every pickable row's value, in order, as `ListSelectAll` takes: needed with `ListVirtualItems`, so Ctrl+A and Shift runs reach rows not drawn |

It leaves out `checked`, `defaultChecked`, `indeterminate`, `invalid`, `name`, `onChange`, `onCheckedChange` and `selectAll` of Checkbox's props. A change comes through `onSelectedChange` instead.

`className`, `style`, `ref`, `aria-label` and everything else go to the list, which has `data-component="list"`.

### ListItem

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | node | required | The main line |
| `description` | node | none | A second, muted line |
| `leading` | an icon name or node | none | Before the text: a 20px muted icon, an Avatar, an image |
| `trailing` | node | none | After the text, outside any link or button |
| `href` | string | none | Makes the main area a link |
| `onClick` | function | none | Makes the main area a button (without `href`) |
| `as` | a component | the `configure({ link })` link, else `'a'` | Your router's link component; its props (such as `to`) go in `linkProps`. Set it once for the app with `configure({ link })`; `as` wins for one link. |
| `linkProps` | object | none | Extra props for the link or button |
| `selected` | boolean | `false` | Shaded (with a bar at its start when more contrast is asked for); `aria-current="true"` on a link (an `aria-current` in `linkProps`, such as `"page"` for the current page of a nav list, wins), `aria-pressed` on a button |
| `disabled` | boolean | `false` | Draws a link or button row in `fg-tertiary` and stops it; with `selectionMode`, it can't be picked |
| `value` | string | | With `selectionMode`: what `onSelectedChange` reports for this row |

`className`, `ref` and everything else go to the `<li>`.

### ListSelectAll

The "Select all" box over a List with `selectionMode="multiple"`: checked when every row is picked, a dash (said as mixed) when some are. Picks outside `values` are kept.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `values` | string[] | required | The values of the rows it picks: the enabled ones |
| `selected` | string[] | required | The List's picked values |
| `onSelectedChange` | `(values) => void` | required | Called with every value, or none of them |
| `children` | node | `"Select all"` | Its label |

Every other prop goes to the Checkbox.

### ListLoadingItems

Placeholder rows, inside a List, while its rows load.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `rows` | number | `3` | How many placeholder rows (1 to 50) |
| `showDescription` | boolean | `false` | Each row gets a second, shorter line, for rows with a description |
| `leading` | `'icon'` \| `'xs'` \| `'sm'` \| `'md'` \| `'lg'` \| `'xl'` | none | A circle before the text: a 20px icon's, or an Avatar's of that size |
| `label` | string | `"Loading…"` | Said once as the rows appear, after the loader's delay |

### ListVirtualItems

The rows of a List of thousands, drawing only those in view (see Thousands of rows, under Usage).

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `count` | number | required | How many rows there are |
| `renderItem` | `(index) => ReactElement` | required | Draws row `index`: a ListItem, or an element that passes its props and style to an `<li>` |
| `itemKey` | `(index) => Key` | the index | A stable key for each row (its id) |
| `estimatedItemHeight` | number | `56` | A guess at a row's height in px, for rows not drawn yet |
| `overscan` | number | `4` | Rows drawn beyond each edge of the view |

## Component tokens

Each is an optional override: set it on the page, a container or one list. The list lives in `src/components/List/list.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from list.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--list-border` | `separator` | Lines between items, and the frame of variant="card". |
| `--list-bg` | `bg-raised` | The background of variant="card". |
| `--list-title-color` | `fg` | An item's title. |
| `--list-description-color` | `fg-secondary` | An item's description (4.5:1 on bg and bg-hover). |
| `--list-bg-hover` | `fill-secondary` | A link or button item on hover. |
| `--list-bg-selected` | `accent-subtle` | A selected item's background: the accent tint, as every other selection. |
| `--list-bg-pressed` | `fill` | A link or button item while it's pressed (not while its trailing action is), one step past hover. |
| `--list-indicator-selected` | `fg` | The bar at the start of a selected item. Drawn only with more contrast: by default it has no width (`highlight-indicator-width`), and the fill alone marks the item. |
| `--list-focus-ring` | `fg-accent` | The keyboard focus ring. |
| `--list-text-disabled` | `fg-tertiary` | Disabled: the text, icon or mark, in place of fading it (3:1 or more on its background, more with more contrast). |

**Type**

| Token | Default | Use |
| --- | --- | --- |
| `--list-title-size` | `text-sm` | Titles (14px). |
| `--list-title-weight` | `font-medium` | Title weight (500). |
| `--list-description-size` | `text-sm` | Descriptions (14px). |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--list-padding-x` | `spacing-3` | An item's side padding (12px; variant="card": padding-x-card). |
| `--list-padding-x-card` | `spacing-4` | An item's side padding in variant="card" (16px). |
| `--list-padding-y` | `space-row` | An item's top and bottom padding: 12px, 6px in the compact density. |
| `--list-gap` | `spacing-3` | Space between the leading element, the text and the trailing element (12px). |
| `--list-virtual-height` | `spacing-96` | With ListVirtualItems inside: the most the list grows to before it scrolls inside (384px). |

**Border**

| Token | Default | Use |
| --- | --- | --- |
| `--list-border-width` | `border-width-1` | Lines and frame (1px). |
| `--list-indicator-width` | `highlight-indicator-width` | The width of the selected item's bar: none by default, 2px with more contrast. |

**Radius**

| Token | Default | Use |
| --- | --- | --- |
| `--list-radius` | `radius-surface` | The corners of variant="card" (8px). |
<!-- token-table:end -->
