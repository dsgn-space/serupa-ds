# Pagination

Moves through pages of results: previous and next arrows around the page numbers, with … where pages are skipped. It always shows the same number of slots, so the arrows stay put as the page changes. Pages are buttons, or links with `getHref` when each page has its own URL.

**Also called:** pager.

```jsx
import { Pagination } from '@diki-stwn/serupa-ds';

const [page, setPage] = React.useState(1);
<Pagination count={totalPages} page={page} onPageChange={setPage} />

// Each page has a URL (server rendering, shareable links)
<Pagination count={20} page={page} getHref={(n) => `/orders?page=${n}`} />

<Pagination count={8} size="sm" siblings={0} />

// Which items show: "21–30 of 245" before the pages
<Pagination count={25} page={3} total={245} pageSize={10} />

// …and a page-size select
<Pagination count={Math.ceil(245 / per)} page={page} onPageChange={setPage} total={245} pageSize={per}
  pageSizeOptions={[10, 25, 50]} onPageSizeChange={(n, { page: p }) => { setPer(n); setPage(p); }} />
```

## When to use

- Long lists or tables of results split into pages, where people jump to a page or come back to one: orders, search results, logs.
- Results where each page should have its own URL, to share, bookmark or render on the server.

## When not to use

- A feed people scroll through without caring which page they're on: use [LoadMore](../LoadMore/README.md) under the list instead.
- Steps of a task done in order: use [Stepper](../Stepper/README.md) instead.
- A few views of the same thing: use [Tabs](../Tabs/README.md) instead.

## Anatomy

Drawn from the `PageSize` story.

1. **Summary** (`.srp-pagination__summary`): which items are shown of how many.
2. **Previous and next** (`.srp-pagination__arrow`): go one page back or forward.
3. **Page** (`.srp-pagination__item`): a page to go to.
4. **Current page** (`.srp-pagination__item--current`): the page you're on.
5. **Gap** (`.srp-pagination__ellipsis`): stands for the pages not shown.
6. **Page size** (`.srp-pagination__page-size`): how many items a page holds.

## How to use

- Put it under the list or table it pages through.
- When pages have URLs, pass `getHref` so every page is a link; clicks still call `onPageChange`. They go through your router's link set with `configure({ link })`, or `linkAs`.
- The row stays on one line. When it's wider than its box (the defaults need about 340px), it shows fewer `siblings` and then fewer `boundaries` until it fits, and goes back to what you asked when there's room again. The arrows stay at the ends either way. Within one width the number of slots stays the same, so the arrows don't move as you page. `size="sm"` fits more.
- Page numbers are written in the digits of the locale from `SerupaProvider` (or the browser), as Calendar writes its
  days: ١ ٢ ٣ in Egyptian Arabic, ۱ ۲ ۳ in Persian. A page's name comes from `pageLabel`, so translate it with the
  other labels.

- With `total` and `pageSize`, a summary before the pages says which items show: "21–30 of 245", in the locale's digits and grouping ("1.001–1.010 dari 12.345" in id-ID). The pages sit at the end of the row, and wrap under the summary when both don't fit on one line. Change its words with the `itemsOf` label.
- With `pageSizeOptions` (and `pageSize`), an "Items per page" select after the summary offers the sizes, in the locale's digits. Picking one calls `onPageSizeChange(size, { page })` with the page that keeps the first item shown in view: page 5 at 10 a page starts with item 41, which is on page 2 at 25 a page. Set both; an uncontrolled `page` moves by itself. Change its label with the `perPage` label.

`paginationRange(page, count, siblings, boundaries)` returns the same list of pages and ellipses, for building your own.

### Do and don't

- **Do:** Pass `total` and `pageSize`, so people see how many items there are and which ones show. (`DoShowTotal`)
- **Don't:** Show pagination when everything fits on one page: leave it out instead. (`DontOnePage`)

## Accessibility

- It's a `<nav>` landmark named "Pagination" with a list. The current page has `aria-current="page"`; the ellipses are hidden from screen readers.
- At the first or last page the arrow is disabled (a link loses its `href` and gets `aria-disabled`).
- Pages, also on hover, the current page and the ellipsis keep 4.5:1 in the six themes the tests draw (blue, yellow and violet, light and dark) (`Pagination.test.tsx`).
- The arrows point the other way in right-to-left text. They follow the nearest `dir`, so a `dir="ltr"` block on a right-to-left page keeps left-to-right arrows.
- After a page change, move focus to the top of the new results (or announce them) so keyboard and screen reader users know the list changed.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To each page, the arrows and any link or button in it; a disabled arrow is skipped |
| Enter | Goes to that page (Space too, when the pages are buttons) |

An arrow that takes you to the first or last page turns disabled, so focus moves to the other arrow instead of falling back to the top of the page.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the root `<nav>`. |
| `count` | number | required | How many pages there are |
| `page` | number | none | The current page, from 1 (controlled) |
| `defaultPage` | number | `1` | The page it starts on when uncontrolled |
| `onPageChange` | `(page) => void` | none | Called with the new page |
| `getHref` | `(page) => string` | none | Makes every page a link. Clicks still call `onPageChange` |
| `linkAs` | a component | the `configure({ link })` link, else `'a'` | With `getHref`, your router's link component for the page links (it gets `href`, `className` and the rest). The disabled arrows stay plain `<a>` |
| `siblings` | number | `1` | Pages on each side of the current one |
| `boundaries` | number | `1` | Pages always shown at each end |
| `size` | `'sm'` \| `'md'` \| `'lg'` | a `SerupaProvider`'s, or `'md'` | 24px, 32px or 44px squares; `lg` has 16px text and a large page-size select, to sit beside large fields and buttons. On a touch screen every size takes a press 44px high, and the gap between two pages splits at its middle |
| `aria-label` | string | `"Pagination"` | The nav's name |
| `previousLabel`, `nextLabel` | string | `"Previous page"`, `"Next page"` | The arrows' names |
| `pageLabel` | `(page) => string` | `"Page " + page` | A page's name |
| `total` | number | none | How many items there are in all. With `pageSize`, shows the summary |
| `pageSize` | number | none | How many items a page holds. With `total`, shows the summary |
| `pageSizeOptions` | number[] | none | The page sizes to offer in an "Items per page" select after the summary. Needs `pageSize` |
| `onPageSizeChange` | (pageSize, details: { page }) => void | none | Called with the size picked, and details: `page` is the page that keeps the first item shown in view |
| `jump` | boolean | `false` | A "Go to page" number field after the pages, for long lists: Enter goes to the page typed (one out of range goes to the nearest end), and the page is said, since focus stays in the field. With `getHref` and no `onPageChange`, it follows that page's link. Not shown for one page |

It leaves out `onChange` of the element it renders. A change comes through `onPageChange` instead.

`className`, `style`, `ref` and everything else go to the `<nav>`, which has `data-component="pagination"`.

## Component tokens

Each is an optional override: set it on the page, a container or one pagination. The list lives in `src/components/Pagination/pagination.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from pagination.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--pagination-text` | `fg` | A page number and the arrows. |
| `--pagination-bg-hover` | `fill-secondary` | A page or arrow on hover. |
| `--pagination-bg-pressed` | `fill` | A page or arrow while it's pressed, one step past hover. |
| `--pagination-bg-current` | `accent` | The current page's background. |
| `--pagination-text-current` | `fg-on-accent` | The current page's number (4.5:1 on current-bg). |
| `--pagination-ellipsis` | `fg-secondary` | The … between page ranges (4.5:1 on surface). |
| `--pagination-focus-ring` | `fg-accent` | The keyboard focus ring. |
| `--pagination-summary` | `fg-secondary` | The summary with total and pageSize, "21–30 of 245" (4.5:1 on surface). |
| `--pagination-text-disabled` | `fg-tertiary` | Previous or next when there's no page that way (3:1 or more on the page). |
| `--pagination-edge-current` | `accent` | The current page's 1px edge inside its fill: the fill's own color |

**Type**

| Token | Default | Use |
| --- | --- | --- |
| `--pagination-font-size` | `text-sm` | Page numbers (14px). |
| `--pagination-weight-current` | `font-semibold` | The current page's weight (600). |

**Sizing**

| Token | Default | Use |
| --- | --- | --- |
| `--pagination-size` | `control-height-md` | A page's width and height at size md (32px). |
| `--pagination-size-sm` | `control-height-sm` | At size sm (24px). |
| `--pagination-size-lg` | `control-height-lg` | At size lg (44px), the touch-target size. |
| `--pagination-jump-width` | `spacing-16` | The Go to page field, with jump (64px: four digits). |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--pagination-gap` | `spacing-1` | Space between pages (4px). |
| `--pagination-padding-x` | `spacing-2` | Side padding inside a page, for wide numbers (8px). |
| `--pagination-padding-x-sm` | `spacing-0.5` | At size sm (2px), so two semibold digits fit in the 24px square. |
| `--pagination-summary-gap` | `spacing-4` | Space between the summary and the pages (16px). |
| `--pagination-icon-size-sm` | `spacing-3.5` | The arrows at size sm (14px), as an icon-only Button. |
| `--pagination-icon-size-md` | `spacing-4` | The arrows at size md (16px), as an icon-only Button. |
| `--pagination-icon-size-lg` | `spacing-5` | The arrows at size lg (20px), as an icon-only Button. |

**Radius**

| Token | Default | Use |
| --- | --- | --- |
| `--pagination-radius` | `radius-control` | A page's corners (6px). |
<!-- token-table:end -->
