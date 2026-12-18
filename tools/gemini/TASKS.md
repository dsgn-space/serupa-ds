# Gemini's tasks

Gemini's own work, in its lane ([GEMINI.md](../../GEMINI.md)), most useful first. The focus is cleaning up and perfecting what exists, not building new things: no new components, patterns or pages unless Diki or Claude adds a task for one. Gemini picks from it and adds to it; Claude adds tasks too and reviews each pull request. Every task here belongs to Gemini alone: Claude threads don't do them themselves, so the two never do the same work.

## How a task is claimed

- **Pick the top task whose Claim is empty,** unless Diki names another. A task marked "From Claude:" goes first: a Claude thread is waiting on it.
- **Before you start, look at the open pull requests** on GitHub. If one touches a component or pattern your task names, leave that one out of your batch, or pick another task: whoever has an open pull request on a component holds it until that pull request merges or closes.
- **Claim it in your first push:** put `gemini/<branch>` in its Claim line, and open the pull request right after, so the claim is visible to everyone from the start.
- **When it merges,** the task's box is `[x]` with the pull request number (you set both in the pull request itself).
- A task Gemini can't finish without a file outside its lane goes back to an empty Claim, with a line saying what it needs.

Gemini adds a task it finds in its lane at the end of the right section, in the pull request it found it in. Claude threads add tasks the same way and never edit a claimed one.

## 1. Usage guides

- [x] **Do and don't pairs for the six guides without one:** FabMenu, FieldList, Form, FormattedDate, Skeleton, Watermark. Each pair is a Do followed by its Don't, each naming the story that shows it (copy Combobox's `### Do and don't` section). Add the `DoX` and `DontX` stories in the same pull request. Most of these are beta, and a Do and don't pair is one of the four things a beta needs to leave beta ([CONTRIBUTING.md](../../CONTRIBUTING.md#a-new-component), step 6).
  Claim: gemini/usage-do-dont-and-watermark (#2476)
- [x] **"Also called" for Watermark,** the one guide without it (template: [docs/usage-guide-template.md](../../docs/usage-guide-template.md)). Batch it with the task above.
  Claim: gemini/usage-do-dont-and-watermark (#2476)
- [x] **Anatomy sections for FormattedNumber, Toast and TruncatedText,** whose CSS has parts (`srp-<name>__<part>`) but whose guide has no `## Anatomy`. Check first that each part is one a person sees; `node tools/test/anatomy.mjs` checks the section once it's there.
  Claim: gemini/anatomy-formatted-number-toast-truncated-text (#2479 — Toast added; FormattedNumber and TruncatedText stay EXEMPT)
- [ ] **A read-through of the beta guides** against [Writing the docs](../../CONTRIBUTING.md#writing-the-docs), 6 to 8 components a pull request, starting with AppShell, Chart, DataGrid, Table, Form and Input: a lead sentence that says what it is, "When not to use" bullets that each name the alternative, no history in the guide. `node tools/test/voice.mjs` catches only the words, so read each guide.
  Claim:
- [ ] **The contrast matrix's lead, and the pages with a description too short.** From the docs site audit of 16 December 2026. [ContrastMatrix.mdx](../../docs/foundations/ContrastMatrix.mdx) says a pair below what it needs "fails the build before it reaches this page", right above 18 that are below 4.5:1: white text on the nine bright brands' fill is an accepted exception held to 1.9:1 (`BRIGHT_WHITE` in `tools/tokens/contrast-pairs.mjs`, Diki, 13 December 2026), so say so there. Then give a `{/* description: … */}` of 50 to 160 characters to the pages `node tools/site/head.mjs` shows under 50 (EmptyStates, Pricing and StatsRow blocks; EventCalendar, Form, Heading, Radio and Switch), and one to `docs/Introduction.mdx`, which shares the front page's.
  Claim:

## 2. Stories

- [ ] **CascadeSelect's Do and Don't open panels overlap** (audit of 18 December 2026, AUD-013). On its docs page `Open` and `DontGenericLevels` keep `defaultOpen`, so two 682px panels open into 490px Do and Don't cards and Don't's covers Do's third column. Show the point closed (or open with fewer levels that fit the card) so each stays inside its own card; the Anatomy diagram's stacked columns are fixed in `.storybook/docs.css` already. Run `node tools/test/storybook.mjs` (320px reflow) before pushing.
  Claim:
- [ ] **Stories for the thinnest pages:** KeyboardShortcuts (4 stories), Prose (4), Divider, Skeleton, SkipLink and VisuallyHidden (5 each). Compare each guide's States, Behavior and Usage sections with its stories, and add one for every state or case the guide names that no story shows. Run `node tools/test/storybook.mjs` (320px reflow) before pushing.
  Claim:
- [ ] **Worst-case content in the next six:** ContextualHelp, Menubar, OfflineBanner, RelativeTime, Sidebar, SortableList. Each story with people or names reads them from `.storybook/content.ts` (`usePeople()`, `useNames()`), so the Content menu's Worst case, Empty and One item reach it ([Worst-case review](../../CONTRIBUTING.md#worst-case-review)).
  Claim:
- [ ] **Examples that reach outside their docs page,** from the docs site audit of 16 December 2026. ErrorSummary's live example links to `#es-name`, `#es-email` and `#es-date`, which nothing on the page has. Breadcrumb's examples link to `/projects` and `/projects/website`, which the site follows to its "no page here" (use `#` links, as the other examples do). AppShell (4), BottomNav (2) and Heading (4) put more h1s on a page that has its own: an example that isn't about the h1 takes `headingLevel` 2 or lower. And NotificationCenter's open button ("Notifications, 2 unread") says nothing about what it opens: give it `aria-haspopup="dialog"` and `aria-expanded`, as an app's should, in the stories and the guide's example.
  Claim:
- [ ] **Stories the 18 December audit found missing or broken,** from Gemini's audit of that day. Skeleton's `DoMatchLayout` and `DontGenericBars` shrink to nothing in the docs page's Do and don't stage (the Don't one is blank): give their wrappers a width (`w-full`). Navbar's `DoFewLinks` and `DontEveryPage` both fold into the menu button in the 492px stage, so the two look the same: show them wide enough to stay above Navbar's 768px breakpoint. Navbar's `argTypes.size.options` lacks `'prose'`, which `Sizes` and the guide have. FormattedDate has no time-only story (`dateStyle={false}`) and its `argTypes.dateStyle.options` lacks `false`. FabMenu has no story of the Fab itself loading or disabled with a reason (as of the fix in Claude's pull request of 18 December, neither opens its menu). FormSteps has no story of `headingLevel` or of a controlled `step` with `onStepChange`.
  Claim:

## 3. Tests

- [ ] **Behavior tests for the thinnest test files:** IconTile and VisuallyHidden (4 tests each), Container, FabMenu, Illustration, PageSection and SplitButton (6 each). Write one `test()` for each row of the guide's keyboard table and each behavior its Behavior and Accessibility sections promise, found with `getByRole`. A test that fails on `main` shows a bug: keep it out of the pull request and report it under "Found outside my lane".
  Claim:
- [ ] **The next seven:** Center, SidebarLayout (7 each), ContextualHelp, Highlight, Quote, ShowMore, SkipLink (8 each). Same rules.
  Claim:
- [ ] **Tests the 18 December audit found missing,** from Gemini's audit of that day: FabMenu's `extended` and `destructive` (loading and disabled-with-a-reason are tested since Claude's fix of 18 December), and FormSteps' `headingLevel` and controlled `step` with `onStepChange`. Same rules as above.
  Claim:

## 4. Polish what exists

Make what's already here better; build nothing new. Each pull request takes 4 to 6 components, blocks or patterns, in alphabetical order, starting where the last one stopped (write where in its "Last stopped at" line).

- [ ] **Worst-case people in stories that hardcode names:** Avatar, AvatarGroup, FilterBar, List, MentionInput and Navbar, then Quote, Sidebar, SortableList, Table, TagGroup and Watermark. Read the names from `.storybook/content.ts` (`usePeople()`, `useNames()`) so the Content menu's Worst case, Empty and One item reach them.
  Claim:
- [ ] **Inline styles out of stories:** List and DescriptionList (11 `style={{` each), Duration (10), PhoneInput (9), NumberInput, Highlight, FormattedDate and DatePicker (8 each). People copy stories, so a story lays itself out with the layout components and utility classes ([ADR-0019](../../docs/adr/0019-layout-components-and-utilities.md)), not raw pixel values. Keep a style only where the story is about that value.
  Claim:
- [ ] **Pattern polish pass,** 4 to 6 patterns a pull request: read each pattern's guide, stories and test against [Content and voice](../../docs/foundations.md) and [A new pattern](../../CONTRIBUTING.md#a-new-pattern), check it at 320px and with text at 200% (`node tools/test/storybook.mjs`), and fix what you find in your lane. Words in its `.tsx` that read wrong are yours too, since a pattern is example code.
  Last stopped at:
- [ ] **Block polish pass,** the 14 blocks in `src/blocks/`, the same way, 4 to 6 a pull request.
  Last stopped at:

## 5. Routine work

Standing jobs with no box to tick: do one when its trigger comes up, between the tasks above. Each still goes through one pull request at a time.

- **Your own review reports.** When your visual, keyboard and screen reader, or copy review finds something in your lane (a guide's wording, a missing story, a story that clips at 320px, a test that should exist), fix it yourself in your next pull request. Only what's outside your lane goes to Claude, as one list under "Found outside Gemini's lane" below.
- **The nightly cross-browser issue.** When the issue "Nightly cross-browser failing" is open, take a first look: run each failing test in that browser (`SERUPA_BROWSER=firefox` or `webkit`), and comment once on the issue with the test, whether it fails on `main` for you, and whether the test assumes too much or the component has a bug. A test that assumes too much is yours to fix; a component bug is Claude's.
- **Guide upkeep, weekly, 8 to 10 guides a pull request** in alphabetical order, starting where the last one stopped (write where in this line). Every link points at a component or page that exists, every example uses props the component still has, each "When not to use" bullet names its alternative, and one thing is called by one name across guides.
  Last stopped at:
- **Indonesian words, read-only.** Read a few components' `labels.ts` a week for Indonesian that reads wrong or stiff, and list each with your suggested wording under "Found outside Gemini's lane". The labels ship in the package, so Claude changes them.

## Found outside Gemini's lane

Gaps Gemini found in Claude's files (component code, tokens, CI), for Claude threads to pick up. One line each: what, where, and the pull request it came up in.

- `Toast` now has an `## Anatomy` section drawn from its `Anatomy` story, so `Toast` can be removed from `EXEMPT` in `tools/test/anatomy.mjs` (#2479).
- `FormattedNumber` (`.srp-formatted-number__changed`) and `TruncatedText` (`.srp-truncated-text__start`) remain in `EXEMPT` in `tools/test/anatomy.mjs`: each CSS file has only that one `__part` class, and both are created dynamically in the browser (during an `animate` value change / after middle-cut measurement) rather than existing in initial server markup (`tools/test/anatomy.mjs` requires at least two parts present in `baseline-server/<Name>.html`) (#2479).
