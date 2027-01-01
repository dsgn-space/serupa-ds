# TreeView

Nested items that open and close, such as folders and files, a table of contents or categories. People pick one item, or several, and move through the tree with the arrow keys in one Tab stop.

**Also called:** tree, nested list navigation.

```tsx
import { TreeView, type TreeViewItem } from "@diki-stwn/serupa-ds";

const files: TreeViewItem[] = [
  { id: "src", label: "src", icon: "folder", children: [
    { id: "index", label: "index.ts", icon: "draft" },
  ] },
  { id: "readme", label: "README.md", icon: "draft" },
];

<TreeView aria-label="Files" items={files} defaultExpanded={["src"]} onValueChange={(ids) => open(ids[0])} />

// several picked
<TreeView aria-label="Files" items={files} selectionMode="multiple" value={picked} onValueChange={setPicked} />

// checkboxes: a folder checks or clears everything under it
<TreeView aria-label="Files" items={files} cascade value={picked} onValueChange={setPicked} />
```

## When to use

- A hierarchy people browse and pick from: folders and files, an org chart, nested categories.
- A table of contents with sections inside sections (`selectionMode="none"` when the items only open and close).

## When not to use

- One level of items: use a [RadioGroup](../Radio/README.md), a [Select](../Select/README.md) or a [Combobox](../Combobox/README.md).
- A site's navigation with links: use [Sidebar](../Sidebar/README.md), whose groups open and close, since a tree's items aren't links.
- Sections of content that open and close: use [Accordion](../Accordion/README.md).
- Rows with columns: use a [Table](../Table/README.md).

## Anatomy

Drawn from the `Multiple` story.

1. **Item** (`.srp-tree-view__item`): one node, with the nodes under it.
2. **Toggle** (`.srp-tree-view__toggle`): opens and closes the nodes under it; the arrow keys do too.
3. **Icon** (`.srp-tree-view__icon`): an optional picture, such as a folder or a file.
4. **Label** (`.srp-tree-view__label`): the node's name.
5. **Selected item** (`.srp-tree-view__item--selected`): a node chosen now.
6. **Group** (`.srp-tree-view__group`): the nodes under an open one, set in.

## How to use

- Pass `items`, each with a unique `id` and a `label`. An item with `children` opens and closes, even when its children are an empty array (a folder with nothing in it yet).
- Closed items' children aren't in the page, so a large tree costs only the items in view.
- `value` and `defaultValue` hold the picked ids, and `expanded` and `defaultExpanded` the open ones. Both are arrays, controlled or not.
- Give an item `textValue` when its label isn't plain text, so typing still finds it.
- A disabled item can still be focused and read, so people know it's there, but it can't be picked, opened or closed.
- When the focused item leaves the page from outside (you take it out of `items`, or close its parent through `expanded`), focus goes to its nearest parent in view, else the item now in its place, not to the page.
- `cascade` gives each row a checkbox, for picking files to share or permissions to grant. Checking a folder checks every item under it, and a folder with only some of its items checked shows a dash (mixed). Disabled items keep their state when a folder above them changes. `value` holds every checked item, folders included; set `cascadeValue="leaves"` to get only the items with no children, such as the files to upload. (`Cascade`)
- Your `onKeyDown` runs before the tree's own keys, so `e.preventDefault()` in it keeps the tree from acting on that key.

### Loading and failed

- **The first load:** in place of the tree, a few [Skeleton](../Skeleton/README.md) lines (`size="md"`) in a box with `aria-busy`. Give the first a `label` ("Loading files") and the others `label=""`. Render the tree once its top level is here: an empty tree has nothing to focus.
- **A folder that loads when it opens:** give it `children: []` so it can open, then load its children in `onExpandedChange`. Until they come, its one child is a disabled "Loading…" item: people can reach it and hear it, but not pick it. When the children arrive, focus on that item goes to the first of them.
- **Failed:** the same item says so: "Didn't load. Close and open the folder to try again." Closing and opening the folder loads it again. When the whole tree fails, show a danger [Alert](../Alert/README.md) with Retry in `actions` in its place.

```tsx
const children = kids === 'loading' ? [{ id: 'docs-wait', label: 'Loading…', disabled: true }]
  : kids === 'failed' ? [{ id: 'docs-wait', label: "Didn't load. Close and open the folder to try again.", disabled: true }]
  : kids;   // [] until the folder first opens
<TreeView aria-label="Files" items={[{ id: 'docs', label: 'docs', icon: 'folder', children }]} expanded={open}
  onExpandedChange={(next) => { setOpen(next); if (next.includes('docs') && (kids === 'failed' || !kids.length)) loadDocs(); }} />
```

### Do and don't

- **Do:** Open the folders down to the selected item with `defaultExpanded`, so people see where they are. (`DoOpenToSelection`)
- **Don't:** Start with everything closed when something is selected: the selection is hidden. (`DontHideSelection`)

## Accessibility

- **Role and name:** a `role="tree"` of `role="treeitem"`s with `aria-level`, `aria-posinset`, `aria-setsize` and `aria-expanded`. The children of an open item are in a `role="group"`. Picked items have `aria-selected`. With `selectionMode="multiple"`, the tree has `aria-multiselectable`. With `cascade`, rows have `aria-checked` (`true`, `false` or `"mixed"`) in place of `aria-selected`, and the box beside each label is hidden from screen readers, since `aria-checked` already says it. Name it with `aria-label` or `aria-labelledby`.
- **Pointer:** a click on a row picks it (Shift+click picks a range with `"multiple"`), and a click on its chevron opens or closes it without picking. The chevron is a 24px target (WCAG 2.5.8) around its 20px icon.
- **Contrast:** labels read 4.5:1 on the background, and the picked row's on its highlight, in every theme (`TreeView.test.tsx`). With more contrast the picked row also has a 2px bar at its start.
- **What's still yours:** a name for the tree, and labels that make sense read alone ("Invoices", not "Folder 3").

### Keyboard

The [WAI-ARIA tree pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/). It has one Tab stop: the item used last, or else the first picked one, or else the first.

| Key | Does |
| --- | --- |
| Down / Up arrow | Moves to the next or previous item in view |
| Right arrow | Opens a closed item, or moves to an open item's first child (in a right-to-left language, the Left arrow does this) |
| Left arrow | Closes an open item, or moves to its parent (in a right-to-left language, the Right arrow does this) |
| Home / End | Moves to the first or last item in view |
| Enter / Space | Picks the item (toggles it with `selectionMode="multiple"`), or opens and closes it with `"none"`. With `cascade`, checks or clears it and everything under it: a mixed folder checks everything |
| * | Opens every sibling of the item |
| A letter | Moves to the next item starting with what was typed. Letters within half a second make one word, and a Space between them is part of it ("my files" finds "my files", not "my file") |
| Shift + Down / Up | With `"multiple"`: moves and picks |
| Shift + Space | With `"multiple"`: picks every item from the one picked last |
| Ctrl / Cmd + A | With `"multiple"`: picks every item in view. With `cascade`: checks every item, or clears them all when all are checked |

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root `<ul role="tree">`. |
| `items` | `TreeViewItem[]` | | `{ id, label, textValue?, icon?, children?, disabled? }`, nested. |
| `selectionMode` | `'single'` \| `'multiple'` \| `'none'` | `'single'` | One picked item, any number, or none (items only open and close). |
| `cascade` | boolean | `false` | A checkbox on each row; a folder checks and clears everything under it, and shows mixed when only some are checked. Takes the place of `selectionMode`. |
| `cascadeValue` | `'all'` \| `'leaves'` | `'all'` | With `cascade`: whether `value` lists every checked item, folders included, or only the checked items with no children. |
| `value` | `string[]` | | The picked ids (controlled). |
| `defaultValue` | `string[]` | `[]` | The picked ids at first. |
| `onValueChange` | `(value: string[]) => void` | | Called when the picked ids change. |
| `expanded` | `string[]` | | The open ids (controlled). |
| `defaultExpanded` | `string[]` | `[]` | The open ids at first. |
| `onExpandedChange` | `(expanded: string[]) => void` | | Called when an item opens or closes. |
| `invalid` | boolean | `false` | Sets `aria-invalid` on the tree. A Field with an `error` sets it for you. |
| `aria-label` | string | | What the tree holds ("Files"). |

It leaves out `onChange` of the `<ul>` it renders. A change comes through `onValueChange` instead.

`className`, `style`, `ref` and other props go to the `<ul role="tree">`, which has `data-component="tree-view"`.

## Component tokens

Each is an optional override: set it on the page, a container or one TreeView. The list lives in `src/components/TreeView/tree-view.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from tree-view.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--tree-view-bg` | `bg-raised` | The background. |
| `--tree-view-text` | `fg` | The labels (4.5:1 on bg). |
| `--tree-view-item-bg-hover` | `fill-secondary` | A row's background on hover, like the selected row's. |
| `--tree-view-item-bg-selected` | `accent-subtle` | The picked row's background: the accent tint, as every other selection. |
| `--tree-view-item-indicator` | `fg` | The 2px bar at the picked row's start. Drawn only with more contrast: by default it has no width (`highlight-indicator-width`), and the fill alone marks the item. |
| `--tree-view-icon-color` | `fg-tertiary` | The chevrons and item icons. |
| `--tree-view-focus-ring` | `fg-accent` | The ring inside the focused row. |
| `--tree-view-item-bg-pressed` | `fill` | A row's fill while it's held down. |
| `--tree-view-text-disabled` | `fg-tertiary` | Disabled: the text, icon or mark, in place of fading it (3:1 or more on its background, more with more contrast). |
| `--tree-view-check-border` | `border` | With cascade: an unchecked box's border, the soft field border, as Checkbox's. |
| `--tree-view-check-bg` | `fill-quaternary` | With cascade: an unchecked box's fill. |
| `--tree-view-check-bg-checked` | `accent` | With cascade: a checked or mixed box's fill and border (3:1 on the row). |
| `--tree-view-check-mark` | `fg-on-accent` | With cascade: the check or dash on a filled box. |
| `--tree-view-check-edge-checked` | `accent` | A checked box's edge: the fill's own color |

**Radius**

| Token | Default | Use |
| --- | --- | --- |
| `--tree-view-radius` | `radius-control` | The tree's corners (6px). |
| `--tree-view-item-radius` | `radius-inner` | A row's corners (4px). |
| `--tree-view-check-radius` | `radius-inner` | With cascade: the box's corners. |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--tree-view-padding` | `spacing-1` | Space inside the tree (4px). |
| `--tree-view-indent` | `spacing-4` | How much further in each level starts (16px). |
| `--tree-view-item-padding-x` | `spacing-1` | Space at a row's start and end (4px). |
| `--tree-view-gap` | `spacing-1` | Space between the chevron, icon and label (4px). |

**Sizing**

| Token | Default | Use |
| --- | --- | --- |
| `--tree-view-item-height` | `control-height-md` | A row's least height (32px). |
| `--tree-view-check-size` | `spacing-4` | With cascade: the box's size (16px), as Checkbox's. |
<!-- token-table:end -->
