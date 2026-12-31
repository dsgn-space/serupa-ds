# Docs, story and test backlog

Docs, story, test and pattern work that is worth doing but belongs to no other thread, most useful first. Gemini used to take these; it now only audits and hunts bugs ([GEMINI.md](../../GEMINI.md)), so any Claude thread takes from here, batching tasks of one kind into one pull request.

- **Claim a task in your first push:** put your branch in its Claim line. When it merges, tick its box and add the pull request number.
- **Before you start,** look at the open pull requests: one that touches a component your task names holds it until it merges.
- **Add a task** you find at the end of the right section. A task marked "From Claude:" goes first: another thread is waiting on it.

## 1. Usage guides

- [ ] **A read-through of the beta guides** against [Writing the docs](../../CONTRIBUTING.md#writing-the-docs), 6 to 8 components a pull request, starting with AppShell, Chart, DataGrid, Table, Form and Input: a lead sentence that says what it is, "When not to use" bullets that each name the alternative, no history in the guide. `node tools/test/voice.mjs` catches only the words, so read each guide.
  Claim:
- [ ] **The contrast matrix's lead, and the pages with a description too short.** From the docs site audit of 16 December 2026. [ContrastMatrix.mdx](../../docs/foundations/ContrastMatrix.mdx) says a pair below what it needs "fails the build before it reaches this page", right above 18 that are below 4.5:1: white text on the nine bright brands' fill is an accepted exception held to 1.9:1 (`BRIGHT_WHITE` in `tools/tokens/contrast-pairs.mjs`, Diki, 13 December 2026), so say so there. Then give a description of 50 to 160 characters (`{/* description: … */}` in the page's .mdx, or `<!-- description: … -->` in a component's README.md) to the pages `node tools/site/head.mjs` shows under 50 (EmptyStates, Pricing and StatsRow blocks; EventCalendar, Form, Heading, Radio and Switch), and one to `docs/Introduction.mdx`, which shares the front page's.
  Claim:
  Claim:

## 2. Stories

- [ ] **CascadeSelect's Do and Don't open panels overlap** (audit of 18 December 2026, AUD-013). On its docs page `Open` and `DontGenericLevels` keep `defaultOpen`, so two 682px panels open into 490px Do and Don't cards and Don't's covers Do's third column. Show the point closed (or open with fewer levels that fit the card) so each stays inside its own card; the Anatomy diagram's stacked columns are fixed in `.storybook/docs.css` already. Run `node tools/test/storybook.mjs` (320px reflow) before pushing.
  Claim:
- [ ] **Stories for the thinnest pages:** KeyboardShortcuts (4 stories), Prose (4), Divider, Skeleton, SkipLink and VisuallyHidden (5 each). Compare each guide's How to use section with its stories, and add one for every state or case the guide names that no story shows. Run `node tools/test/storybook.mjs` (320px reflow) before pushing.
  Claim:
- [ ] **Worst-case content in the next six:** ContextualHelp, Menubar, OfflineBanner, RelativeTime, Sidebar, SortableList. Each story with people or names reads them from `.storybook/content.ts` (`usePeople()`, `useNames()`), so the Content menu's Worst case, Empty and One item reach it ([Worst-case review](../../CONTRIBUTING.md#worst-case-review)).
  Claim:
- [ ] **Examples that reach outside their docs page,** from the docs site audit of 16 December 2026. ErrorSummary's live example links to `#es-name`, `#es-email` and `#es-date`, which nothing on the page has. AppShell (4), BottomNav (2) and Heading (4) put more h1s on a page that has its own: an example that isn't about the h1 takes `headingLevel` 2 or lower. And NotificationCenter's open button ("Notifications, 2 unread") says nothing about what it opens: give it `aria-haspopup="dialog"` and `aria-expanded`, as an app's should, in the stories and the guide's example.
  Claim:
- [ ] **Stories the 18 December audit found missing or broken,** from Gemini's audit of that day. Navbar's `argTypes.size.options` lacks `'prose'`, which `Sizes` and the guide have. FormattedDate has no time-only story (`dateStyle={false}`) and its `argTypes.dateStyle.options` lacks `false`. FabMenu has no story of the Fab itself loading or disabled with a reason (as of the fix in Claude's pull request of 18 December, neither opens its menu). FormSteps has no story of `headingLevel` or of a controlled `step` with `onStepChange`.
  Claim:

## 3. Tests

- [ ] **Anatomy diagrams put their dialog's title in the page's headings** (Dialog's "Edit profile", and Drawer's and Popover's "Share"; Form's, Calendar's, AppShell's "Projects", ErrorSummary's "Check your booking" and Image's "A hillside at dusk" too), from the site reviews of 24 December 2026 (SITE-011) and 25 December 2026 (SITE-006, and the evening's reviews). The `Anatomy` diagram on `/components/dialog` draws the `FullScreen` story's title as a real `<h2>`, so a screen reader's heading list has "Edit profile" between Anatomy and Usage (the table of contents already leaves `.sb-anatomy` out). Keep the diagram's headings out of the page outline, and add a check in `node tools/test/site.mjs` that no Anatomy heading reaches it.
  Claim:

- [ ] **Behavior tests for the thinnest test files:** IconTile and VisuallyHidden (4 tests each), Container, FabMenu, Illustration, PageSection and SplitButton (6 each). Write one `test()` for each row of the guide's keyboard table and each behavior its Behavior and Accessibility sections promise, found with `getByRole`. A test that fails on `main` shows a bug: fix it in a pull request of its own, starting from that test.
  Claim:
- [ ] **The next seven:** Center, SidebarLayout (7 each), ContextualHelp, Highlight, Quote, ShowMore, SkipLink (8 each). Same rules.
  Claim:
- [ ] **Tests the 18 December audit found missing,** from Gemini's audit of that day: FabMenu's `extended` and `destructive` (loading and disabled-with-a-reason are tested since Claude's fix of 18 December), and FormSteps' `headingLevel` and controlled `step` with `onStepChange`. Same rules as above.
  Claim:

## 4. Polish what exists

Make what's already here better; build nothing new. Each pull request takes 4 to 6 components, blocks or patterns, in alphabetical order, starting where the last one stopped (write where in its "Last stopped at" line).

- [ ] **Worst-case people in stories that hardcode names:** Avatar, AvatarGroup, FilterBar, List, MentionInput and Navbar, then Quote, Sidebar, SortableList, Table, TagGroup and Watermark. Read the names from `.storybook/content.ts` (`usePeople()`, `useNames()`) so the Content menu's Worst case, Empty and One item reach them.
  Claim:
- [x] **Inline styles out of stories:** List and DescriptionList (11 `style={{` each), Duration (10), PhoneInput (9), NumberInput, Highlight, FormattedDate and DatePicker (8 each). People copy stories, so a story lays itself out with the layout components and utility classes ([ADR-0019](../../docs/adr/0019-layout-components-and-utilities.md)), not raw pixel values. Keep a style only where the story is about that value.
  Claim: claude/stories-inline-styles
- [ ] **Pattern polish pass,** 4 to 6 patterns a pull request: read each pattern's guide, stories and test against [Content and voice](../../docs/foundations.md) and [A new pattern](../../CONTRIBUTING.md#a-new-pattern), check it at 320px and with text at 200% (`node tools/test/storybook.mjs`), and fix what you find in your lane. Words in its `.tsx` that read wrong are yours too, since a pattern is example code.
  Last stopped at:
- [ ] **Block polish pass,** the 14 blocks in `src/blocks/`, the same way, 4 to 6 a pull request.
  Last stopped at:

## 5. Routine work

- **Guide upkeep, 8 to 10 guides a pull request** in alphabetical order, starting where the last one stopped (write where in this line). Every link points at a component or page that exists, every example uses props the component still has, each "When not to use" bullet names its alternative, and one thing is called by one name across guides.
  Last stopped at:

## Known and by design

Things a review keeps finding that are meant to be as they are. Leave them out of a report.

- **Headings inside an Anatomy diagram are in the page's outline.** The diagram draws the real component, its headings too (NotificationCenter, Tour, PageSection and others), so a reader sees what it renders. Check heading order on a docs page without what's inside `.sb-anatomy` (site reviews of 25 December 2026).
- **Where `id` sits in a Props table.** A first row, a last row or a sentence under the table all do: the guide check (`tools/test/guides.mjs`) asks only that the Props section says where `id` goes (site reviews of 25 December 2026).
- **Placeholder text is `fg-tertiary`, at 3:1 or more, in every field.** A step back from a typed value, as Diki decided on 26 December 2026: don't report a placeholder under 4.5:1, or a guide that says 3:1 for it.

## Found elsewhere

Gaps found in component code, tokens or CI while doing a task above, for the right thread to pick up. One line each: what, where, and the pull request it came up in.

- `Toast` now has an `## Anatomy` section drawn from its `Anatomy` story, so `Toast` can be removed from `EXEMPT` in `tools/test/anatomy.mjs` (#2479).
- `FormattedNumber` (`.srp-formatted-number__changed`) and `TruncatedText` (`.srp-truncated-text__start`) remain in `EXEMPT` in `tools/test/anatomy.mjs`: each CSS file has only that one `__part` class, and both are created dynamically in the browser (during an `animate` value change / after middle-cut measurement) rather than existing in initial server markup (`tools/test/anatomy.mjs` requires at least two parts present in `baseline-server/<Name>.html`) (#2479).
- `Kbd`: in right-to-left text, `keys={['mod', 'K']}` draws "K Ctrl", the keys reversed, as the site's search shortcut in the top bar shows with `dir="rtl"` (site review of 19 December 2026).
- `Rating`: an interactive 10-star `lg` row in a 320px right-to-left box is 1px wider than the box: each star's radio reaches half the gap past its edge, the first and last too. Trimming the end stars' reach takes their targets under 24px (the GR104 target-size test), so it needs another way (bugs hunt of 24 December 2026, BUG-010).
- Site search finds "tabz" and "textara" but not "chekbx" (two letters dropped from Checkbox): worth deciding whether two-edit typos should match (site review of 24 December 2026).
- `AIChat`: Regenerate (and Copy) are a bare `disabled` while a reply streams. They need a `disabledReason`, which means a new label in every language pack. Remove `AIChat` from `LATER` in `src/internal/disabledReasons.test.tsx` once done (audit of 31 December 2026).
- `PageHeader`: an action's `disabled` comes from the app, with no way to say why. It needs a `disabledReason` on `PageHeaderAction`, passed to its Button. Remove `PageHeader` from `LATER` in `src/internal/disabledReasons.test.tsx` once done (audit of 31 December 2026).
