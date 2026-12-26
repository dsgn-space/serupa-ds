# Table

A data table built on native table markup: a header row, body rows and an optional footer, in a bordered frame that scrolls sideways when the table is too wide. Rows shade on hover (or every other one with `striped`), can be selected with a checkbox column (`TableSelectCell`) or opened to show their details (`TableExpandCell`), and columns can be sorted, resized, pinned while the rest scroll, and shown or hidden (`TableColumnsMenu`).

**Also called:** data table, sortable table, sorting.

```jsx
import { Table, TableHead, TableBody, TableFoot, TableRow, TableHeaderCell, TableCell, TableSelectCell } from '@diki-stwn/serupa-ds';

<Table caption="Team members">
  <TableHead>
    <TableRow>
      <TableSelectCell inHeader label="Select all rows" checked={all} indeterminate={some} onChange={toggleAll} />
      <TableHeaderCell>Name</TableHeaderCell>
      <TableHeaderCell>Role</TableHeaderCell>
      <TableHeaderCell align="end" sort={sort} onSort={() => setSort(sort === 'ascending' ? 'descending' : 'ascending')}>Calls</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    {people.map((p) => (
      <TableRow key={p.id} selected={picked.has(p.id)}>
        <TableSelectCell label={'Select ' + p.name} checked={picked.has(p.id)} onChange={() => toggle(p.id)} />
        <TableCell>{p.name}</TableCell>
        <TableCell><Text as="span" tone="muted">{p.role}</Text></TableCell>
        <TableCell align="end">{p.calls}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>

<Table size="sm" striped stickyHeader containerProps={{ style: { maxHeight: 400 } }}>…</Table>
```

## When to use

- Data with several values per row that people compare down the columns: members and their roles, orders and their totals.
- People need to sort by a column, or read numbers lined up under each other.

## When not to use

- Items with a line or two of text each, such as people or files: use [List](../List/README.md) instead.
- Items with pictures or a lot of content each: use [Cards](../Card/README.md) in a [Grid](../Grid/README.md).
- Laying out a page or a form in columns: use [Grid](../Grid/README.md) or [Stack](../Stack/README.md); a table is for data.

## Anatomy

Drawn from the `Sortable` story.

1. **Caption** (`.srp-table__caption`): names the table for everyone, screen readers too.
2. **Header row** (`.srp-table__head`): the column names.
3. **Sortable header** (`.srp-table__header--sortable`): a column you can sort by; the arrow says which way.
4. **Row** (`.srp-table__row`): one record.
5. **Cell** (`.srp-table__cell`): one value; numbers line up at the end.
6. **Footer** (`.srp-table__foot`): totals or a summary.

## Usage

Table only lays out what you give it: sorting, filtering and selection state stay in your code. Sort text columns with `useCollator().compare`, so names sort the way people in the page's locale expect ("Item 2" before "Item 10", "Äpfel" beside "Apfel" in German).

- Give every table a `caption`. When a heading on the page already says what it holds, add `hideCaption` so screen readers still hear it.
- Set `align="end"` on number columns, in the header and the cells, so the digits line up.
- A number given to `TableCell` as its child (`{p.calls}`) is written in the locale's digits, ungrouped as given: 1204 in en-US, ١٢٠٤ in ar-EG. For grouping, currency or units, put a `FormattedNumber` in the cell.
- When rows change under the user (sorting, filtering, paging), use `layout="fixed"` so the columns don't jump: set `width` on the header cells that need it (`"40%"`, `"8rem"`, or a number of pixels) and the others share what's left. Long text wraps in its cell. The columns share the width there is, so on a phone they squeeze: give the table a `minWidth` (`style={{ minWidth: 720 }}`) and the frame scrolls sideways instead. With the default `layout="auto"`, each column is as wide as its content on that page.
- Use `size="sm"` for dense data, and `striped` when long rows are hard to follow across.
- With selectable rows, put a `TableActionBar` just before the table: while rows are selected it shows "3 selected", your actions for them (Delete, Export) and "Clear selection" (`onClear`). Pass it the count; it's hidden at 0. It reads out each new count, including the first when you render it only while rows are selected, but keeping it mounted also moves focus to "Select all" when Clear empties the selection.
- When the table shows one page of many, give the bar `total` (how many rows match, on every page) and `onSelectAll`: once some rows are selected it offers "Select all 1,240", and says "All 1,240 selected" when `count` reaches the total, so a bulk action can reach every row without paging through. Keep the selection as "every matching row" rather than a list of ids when the rows aren't all loaded, and let it go when the search or filters change. Add `sticky` to keep the bar at the top while a long table scrolls past; set `--table-action-bar-top` to the height of your page's own sticky header.
- To make each row open a page, give the `TableRow` an `href` (with `target` and `rel` as on a link). The row gets one real link, in its first `TableCell` (or the one you mark `link`), stretched over the whole row: a click anywhere on it follows the link, Ctrl/Cmd-click and middle-click open a new tab, and the keyboard tabs to it. Buttons, checkboxes and links in other cells sit above it and work on their own. Don't use `onClick` on a row for this: it reaches the mouse only, and warns in development.
- A button that removes its own row (Delete, Archive) takes focus away with the row, and focus then falls to the top of the page. Move it yourself once the row is gone: to the same button in the next row, else the one before, else the table's heading. With a confirmation Dialog, pass that element as its `finalFocus`.
- Let people widen a column whose content gets cut or wraps a lot: `resizable` on its `TableHeaderCell`, in a table with `layout="fixed"`, starting from a `width` in pixels. A handle at the header's end edge drags; with focus, the arrow keys move it 16px at a time and Home and End go to `minWidth` (48) and `maxWidth` (800); a double-click fits the column to its widest cell on one line. A click on the handle (or Enter or Space on it) opens Narrower, Wider and Fit to content, so a width never needs a drag (WCAG 2.5.7). Uncontrolled, the column keeps its own width; to remember widths, pass `width` and `onWidthChange` together and keep the number.
- When a table scrolls sideways, keep the column that names each row in view with `pinStart`, and a column of row actions with `pinEnd`. With both on a 320px screen, or a wider phone with large text, only the first column stays, so the ones between have room. Pinned cells take their row's shading, and lift with a shadow while there's more to scroll to under them (where the browser has scroll-state queries or scroll timelines). It's the first and the last cell of each row, so put a select or expand column after the name, or leave it unpinned.
- The column tools' parts: a resize handle (`.srp-table__resize`) at a resizable header's end edge; a pinned first or last column (`pinStart`, `pinEnd`) that stays in view; an expand button (`.srp-table__expand-button`) whose chevron turns down while the row's details (`.srp-table__detail`) show under it; and the Columns button (`TableColumnsMenu`).
- For tables with more columns than people need at once, put a `TableColumnsMenu` above the table with the same list you draw the columns from (`columns`, each `{ id, label, visible, required? }`), and draw the table from the list `onColumnsChange(columns, { id, visible })` gives back. Mark the column that names each row `required`; the last one shown can't be cleared either, so the table is never empty.
- For rows with more than fits in their cells (an order's note, a log entry's message), start each row with a `TableExpandCell` (`label`: the row's name, `expanded`, `onExpandedChange`, `controls`: the detail row's id) and follow it with a `TableDetailRow` (`id`, `open`, `colSpan` of every column). The header row gets a `TableExpandCell inHeader`. `striped` counts only the rows of data, so open details don't swap the shading.
- With `stickyHeader`, give the frame a height through `containerProps`. The frame measures the header and keeps that much scroll padding at the top, so a focused link or button in a row scrolls into view below the header, not under it (WCAG 2.4.11).
- For thousands of rows, use `TableVirtualBody` in place of `TableBody`: it draws only the rows in view of the frame, plus a few either side, so 10,000 rows scroll as quickly as 20. Give the frame a height (`containerProps={{ style: { maxHeight: 480 } }}`, usually with `stickyHeader`), since without one every row is in view. Columns size to the rows drawn, so set widths (`table-layout: fixed` or a width per header cell) where a column mustn't shift while scrolling. Each drawn row gets `aria-rowindex` and the table `aria-rowcount`, a row with focus stays drawn when it scrolls away, and `striped` shades the same rows as a `TableBody` would. In print it draws every row, up to the first 5,000 (about 100 pages); for more, offer an export (CSV) instead of print. Sorting and filtering stay yours: sort the data, then draw row `index` from it.

### Do and don't

- **Do:** End-align number columns, in the header and the cells, so the digits line up by place. (`DoAlignNumbers`)
- **Don't:** Leave amounts start-aligned like text: 85.50 and 14,520.00 then look alike at a glance. (`DontStartNumbers`)

## Behavior

- The frame scrolls when the table is wider than it, and then becomes a focusable region named by the caption. A table that fits adds no tab stop.
- A row's hover shading eases in only while the pointer is over the body, so "Select all" repaints every row at once.
- With `stickyHeader`, the header stays at the top of the frame and lifts with a shadow once rows scroll under it. At the top it is flat.
- A resize handle's width buttons open under the handle, or above it when there's no room, with focus on the first that can be pressed. They appear and go at once. Escape or a press outside closes them.
- A row's details chevron turns down while its details show, and turns back as they hide. Under reduced motion it turns at once.
- Nothing in the table reorders, filters or selects rows by itself: it draws the order and state you pass.

### Loading, empty and failed

The table keeps its header and caption in every state, so the page doesn't move and people know what's coming.

- **Loading:** set `loading` on the Table and draw a `TableLoadingRows` in place of the `TableBody`, with `columns` set to every column and `rows` to about as many rows as will come (up to a screenful). Each placeholder row is as tall as a real one, at either `size`, so nothing jumps when the data arrives. Name the wait in `label` ("Loading projects"): a screen reader hears it once, after the loader's delay, so a quick load says nothing. `loading` sets `aria-busy` on the table while it lasts. To reload rows already shown, keep them and set `loading`, or swap them for placeholders if the old ones would mislead.
- **Empty:** a `TableBody` with one `TableMessageRow` (`colSpan` of every column) holding an `EmptyState size="sm"`: what's missing, and the action that adds the first one.
- **Failed:** the same row with a danger `Alert`, which says what didn't load and offers Retry in `actions`. A danger Alert is `role="alert"`, so the failure is heard as it appears. On Retry, go back to loading.

```tsx
<Table caption="Projects" loading={state === 'loading'}>
  <TableHead>…</TableHead>
  {state === 'loading' ? <TableLoadingRows columns={4} rows={5} label="Loading projects" />
    : <TableBody>
        {state === 'failed' ? <TableMessageRow colSpan={4}><Alert tone="danger" actions={<Button size="sm" variant="outline" onClick={load}>Retry</Button>}>Projects didn't load.</Alert></TableMessageRow>
          : projects.length ? projects.map((p) => <TableRow key={p.id}>…</TableRow>)
          : <TableMessageRow colSpan={4}><EmptyState size="sm" title="No projects yet" /></TableMessageRow>}
      </TableBody>}
</Table>
```

## Accessibility

- It's a real `<table>`, so screen readers announce rows, columns and headers. Give it a `caption` (or `aria-label`) so people know what it holds.
- When it's too wide and scrolls, the frame becomes a focusable region named by the caption, so keyboard users can scroll it with the arrow keys. When it fits, it adds no tab stop.
- A sortable header is a button, and its `<th>` has `aria-sort` once sorted. After sorting, the button keeps focus, and the new order is read out politely ("Sorted by Amount, ascending.", the `tableSorted` label), because `aria-sort` alone is only heard when focus comes back to the header. Nothing is read on the first render.
- `TableActionBar` is a group named by its count ("2 selected"), and a new count is read out politely, since the bar appears away from the checkbox that was pressed. When it hides with focus in it (after "Clear selection", or an action that empties the selection), focus moves to the first checkbox of the table after it (the header's "Select all"), or, when the action left no table (an empty state in its place), to the first control there, so it isn't dropped on the page. "Select all 1,240" goes away once it has done its job, and focus moves on to the bar's next button. Its count reads 4.5:1 on the bar in every theme.
- A row with `href` is one link, named by its link cell's text ("Ada"), so screen readers hear one link per row, not a clickable row they can't find. Focus on it rings the whole row.
- A resize handle is a focusable `separator` named for its column ("Resize Name column", the `tableResizeColumn` label), with `aria-valuenow`, `aria-valuemin` and `aria-valuemax` in pixels, so screen readers say the width as it changes. Before a width is set, its value is the column's drawn width. It's described as "Press Enter for width buttons" (the `tableResizeHint` label), since a separator can't say it opens anything. It's 12px wide; the arrow keys do what dragging does, and its popover's three buttons do the same for a pointer (Narrower and Wider move 16px; the `tableNarrower`, `tableWider` and `tableFitColumn` labels).
- A `TableExpandCell`'s button is named for its row ("Details, Order 1001", `tableRowDetails`), with `aria-expanded` and `aria-controls` pointing at the `TableDetailRow`, which stays in the page, hidden, while closed. The header's cell is named "Details" (`tableDetails`) for screen readers and shows nothing. In right-to-left pages the chevron points left.
- `TableColumnsMenu` is a [Popover](../Popover/README.md) titled "Columns" (`tableColumns`) of [Checkboxes](../Checkbox/README.md) named by the columns; a required column's box is checked and disabled.
- In print, the frame shows the whole table instead of its scrolled window, the header row repeats on every page, and a row isn't split across pages. `TableVirtualBody` prints up to 5,000 rows and appends a localized summary row ("Showing 5,000 of 12,345") when more rows exist.
- Text and muted text keep 4.5:1 on plain, hovered, striped and selected rows, and the header text on its background; the selected bar keeps 3:1 (every theme, `Table.test.tsx`). Selection isn't shown by color alone: the bar shows it, and a `TableSelectCell`'s checkbox ("Select Ada, checked") says it to screen readers. Browsers ignore `aria-selected` on a plain table's rows, so `selected` doesn't set it; give selectable rows a `TableSelectCell`. The checkbox outline keeps 3:1 on a shaded row.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To each sortable header's button, and to the frame when the table is too wide and scrolls |
| Enter / Space | On a sortable header, sorts by it; the new order is announced |
| Enter / Space | On a resize handle, opens Narrower, Wider and Fit to content, with focus on the first that can be pressed |
| Enter / Space | On a row's details button (`TableExpandCell`), shows or hides the row's details |
| Arrow keys | With focus on the scrolling frame, scroll the table; on a resize handle, narrow or widen the column 16px (mirrored right to left) |
| Home / End | On a resize handle, the column's narrowest and widest |
| Escape | In the width buttons, closes them and puts focus back on the handle |

With Ctrl, ⌘ or Alt held, a resize handle leaves the arrows, Home and End to the system and the browser.

## Props

### Table

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the `<table>`, not the scrolling wrapper, so `aria-describedby` and links to it reach the table. |
| `size` | `'sm'` \| `'md'` | `'md'` | 12px cell padding, or 8px top and bottom for dense data |
| `layout` | `'auto'` \| `'fixed'` | `'auto'` | `'fixed'`: column widths come from the header cells' `width` and stay put as rows change; long text wraps |
| `striped` | boolean | `false` | Shades every other body row (rows then don't change on hover) |
| `stickyHeader` | boolean | `false` | Keeps the header in view; give the frame a height with `containerProps` |
| `caption` | node | none | The table's title, as its `<caption>` |
| `hideCaption` | boolean | `false` | Hides the caption on screen; screen readers still announce it. |
| `pinStart` | boolean | `false` | Keeps the first column in view while the table scrolls sideways |
| `pinEnd` | boolean | `false` | Keeps the last column in view while the table scrolls sideways |
| `loading` | boolean | `false` | Its rows are loading: sets `aria-busy` on the table. Pair it with `TableLoadingRows` |
| `containerProps` | div props | none | Go to the scrolling frame, which has `data-component="table"`. An `aria-label` or `aria-labelledby` here names the frame only while it scrolls (when it's a region); a caption takes precedence |

It leaves out `description` and `variant` of Checkbox's props. It takes no `children`.

`className`, `ref` and everything else go to the `<table>`.

### The parts

| Part | Element | Props |
| --- | --- | --- |
| `TableHead`, `TableBody`, `TableFoot` | `<thead>`, `<tbody>`, `<tfoot>` | everything goes to the element |
| `TableRow` | `<tr>` | `selected`: shaded (with a bar at its start when more contrast is asked for); `href` (with `target`, `rel`): the whole row is one link, from its link cell |
| `TableSelectCell` | `<td>`, or `<th scope="col">` with `inHeader` | `label` (required, the checkbox's name: "Select Ada", "Select all rows"); `checked`, `defaultChecked`, `indeterminate`, `onChange`, `disabled`, `name`, `value` and `ref` go to the [Checkbox](../Checkbox/README.md); `cellProps` to the cell. A row whose checkbox is checked is shaded like a selected one |
| `TableHeaderCell` | `<th scope="col">` | `align` (`'start'` \| `'center'` \| `'end'`); `width`: the column's width with `layout="fixed"`; `sort` (`'ascending'` \| `'descending'` \| `'none'`) and `onSort` make it a sort button; `resizable` adds a resize handle, within `minWidth` (48) and `maxWidth` (800), with `onWidthChange(width)` (with a number `width`, it's controlled). Pass `scope="row"` for a row header, drawn in the row's text and fill like its other cells |
| `TableActionBar` | `<div role="group">`, before the Table | `count` (required: the bar shows while it's above 0); `onClear` adds "Clear selection"; `clearLabel` renames it; `total` with `onSelectAll` adds "Select all 1,240"; `sticky` keeps it in view; children are the actions; `className`, `ref` and the rest go to the `<div>` |
| `TableCell` | `<td>` | `align`; `'end'` also gives tabular digits, for numbers; `link`: in a row with `href`, this cell holds the row's link (default: the first `TableCell`) |
| `TableExpandCell` | `<td>` with a button, or `<th scope="col">` with `inHeader` | `label`: the row's name, for the button's; `expanded`, `onExpandedChange(expanded)`; `controls`: its `TableDetailRow`'s id; the rest goes to the cell |
| `TableDetailRow` | `<tr>` with one `<td>` across | `open` (required: hidden while false), `colSpan` (required: every column); `id`, `className`, `ref` and the rest go to the `<tr>` |
| `TableLoadingRows` | `<tbody>` of placeholder rows | `columns` (required: every column), `rows` (default 3), `label`: said once as they appear (default "Loading…"); the rest goes to the `<tbody>` |
| `TableMessageRow` | `<tr>` with one `<td>` across | `colSpan` (required: every column); children are the message, such as an EmptyState or an Alert with Retry; the rest goes to the `<tr>` |
| `TableColumnsMenu` | a Button and a Popover | `columns` (required: `{ id, label, visible, required? }` in the table's order), `onColumnsChange(columns, { id, visible })` (required), `label` (default "Columns"); `ref`, `className`, `style` and other props go to the Columns button |
| `TableVirtualBody` (beta) | `<tbody>` drawing only the rows in view | `count` (required); `renderRow(index)` (required) returns a `TableRow`; `itemKey(index)`: a stable key per row (default the index); `estimatedRowHeight`: a guess for rows not drawn yet (default 41, 36 at `size="sm"`); `overscan`: rows drawn beyond each edge (default 6); the rest goes to the `<tbody>` |

## Component tokens

Each is an optional override: set it on the page, a container or one table's frame. The list lives in `src/components/Table/table.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from table.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--table-pin-line` | `separator` | The line at a pinned column's inner edge while there's more to scroll to under it (where the browser has scroll-state queries or scroll timelines). |
| `--table-pin-shade-color` | `black` | The color of the shade beside that line. |
| `--table-bg` | `bg-raised` | The table's background. |
| `--table-text` | `fg` | Cell text. |
| `--table-border` | `separator` | The frame and the lines between rows. |
| `--table-header-bg` | `fill-tertiary` | The header row's background, laid over the table's own so a sticky header stays opaque: zinc-50 on white, a step lighter in dark. |
| `--table-header-text` | `fg-secondary` | Header text (4.5:1 on header-bg). |
| `--table-row-bg-hover` | `fill-secondary` | A body row on hover, striped or not (muted text keeps 4.5:1). |
| `--table-row-bg-striped` | `fill-tertiary` | Every other body row when striped: the quiet large-area fill, a step under hover, the same fill as the header. |
| `--table-row-bg-pressed` | `fill` | A linked row's background while it is held down, a step past its hover, as a List row's. |
| `--table-row-bg-selected` | `accent-subtle` | A selected row's background: the accent tint, as every other selection. Laid once more under the pointer, twice more in a held link row. |
| `--table-row-indicator-selected` | `fg` | The bar at the start of a selected row. Drawn only with more contrast: by default it has no width (`highlight-indicator-width`), and the fill alone marks the item. |
| `--table-focus-ring` | `fg-accent` | The keyboard focus ring (sort buttons, a scrolling table, a linked row). |
| `--table-sort-bg-pressed` | `fill` | A sortable header's fill while it's held down. |
| `--table-action-bar-bg` | `accent-subtle` | TableActionBar's background. |
| `--table-action-bar-text` | `fg` | TableActionBar's count (4.5:1 on its background). |
| `--table-resize-active` | `fg-accent` | A column's resize line on hover, while dragged and on focus. |
| `--table-link` | `fg-accent` | A linked row's name, underlined under the pointer. |
| `--table-link-on-tint` | `fg` | The name in a selected row under the pointer and in a held row, whose fills are too strong for the brand color. |

**Shadow**

| Token | Default | Use |
| --- | --- | --- |
| `--table-head-shadow-scrolled` | `elevation-part` | A sticky header's shadow once rows have scrolled under it (where the browser has scroll-state queries or scroll timelines). |

**Opacity**

| Token | Default | Use |
| --- | --- | --- |
| `--table-pin-shade` | `0.12` | How strong that shade starts before it fades out: as strong as a sticky header's shadow. |

**Type**

| Token | Default | Use |
| --- | --- | --- |
| `--table-font-size` | `text-sm` | Cell text (14px). |
| `--table-header-weight` | `font-medium` | Header text weight (500). |
| `--table-action-bar-weight` | `font-normal` | TableActionBar's count: regular, as the buttons beside it stand out on their own. |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--table-padding-x` | `spacing-3` | A cell's side padding (12px). |
| `--table-padding-y` | `space-row` | A cell's top and bottom padding at size md: 12px, 6px in the compact density. |
| `--table-padding-y-sm` | `space-item` | At size sm: 8px, 4px in the compact density. |
| `--table-action-bar-padding` | `spacing-2` | Space inside TableActionBar (8px). |
| `--table-action-bar-top` | `spacing-0` | How far below the top of the page a sticky TableActionBar stops: the height of your own sticky header, if the page has one. |
| `--table-pin-shade-width` | `spacing-1` | How far that shade reaches (4px). |
| `--table-resize-height` | `spacing-4` | A resize handle's line: about as tall as the header's text (16px). |

**Border**

| Token | Default | Use |
| --- | --- | --- |
| `--table-border-width` | `border-width-1` | The frame and row lines (1px). |
| `--table-indicator-width` | `highlight-indicator-width` | The width of the selected row's bar: none by default, 2px with more contrast. Forced colors always draw a 2px border there. |

**Radius**

| Token | Default | Use |
| --- | --- | --- |
| `--table-radius` | `radius-surface` | The frame's corners (8px). |
<!-- token-table:end -->

## Related

- [Pagination](../Pagination/README.md): pages through a long table.
