# Contributing

How a change gets into Serupa. The tools and every check are described in [tools/README.md](tools/README.md); this page is the order to do things in.

## Every change

Work on the repository with **Node 26**: `nvm use` (or `fnm use`) reads `.nvmrc`. On an older Node, `npm install` and every `npm run` script stop with `EBADDEVENGINES` (package.json's `devEngines`), on purpose. Projects that install the package need only Node 22 or later (`engines`).

1. **A branch and a pull request.** Nothing goes to `main` directly. CI runs on the pull request and it merges only when the `test` check is green; nothing bypasses it.
2. **Run the fast checks first:** `npm run typecheck`, `npm run lint` and `npm run test:unit` (the component tests, a few seconds). `node tools/test/run.mjs --since main` runs everything your change can affect, as CI will, and `node tools/ci.mjs --since main` runs every job CI requires, with the component tests in all four second languages, so a pull request isn't pushed red.
3. **A changeset** (`npx changeset`) when a project using the package gets something different: patch, minor or major by the rules in the README's [Versioning](README.md#versioning) section, with a line starting Added, Changed, Deprecated, Removed, Fixed or Security ([.changeset/README.md](.changeset/README.md)). A change only to the tests, tools or workflows takes the `no-changeset` label instead.
4. **A breaking change goes in a major,** with a migration note in its changeset: what to change, before and after. Names are deprecated first and removed in the next major. It also gets a section in the next major's RFC ([docs/rfcs](docs/rfcs/README.md)), open for comments until the release, and a rename a script can make gets a change in `bin/migrate/transforms.mjs`, so `npx serupa-migrate` makes it for people. The docs' Upgrading page collects the notes on its own.
5. **Baselines move only on purpose.** When a change is meant to change the API, a size or a picture, update that baseline in the same pull request and say why: `node tools/test/api.mjs --update`, `node tools/test/size.mjs --update <Name>`, Screenshots are the exception: CI draws main's and the branch's on the pull request, and its `visual review` job shows what changed. Look at each, then add the `design-qa` label (ADR-0016).

## A new component

**Before any code, a proposal.** Open a draft pull request titled "Proposal: <Name>" that answers the four questions below in its description. A component joins the system only when it clears the bar: it solves one problem that at least three real screens have, in different products or flows, and nothing already in the system covers it. A maintainer answers with accepted, parked or declined, and the reason.

```md
## The problem
What someone is trying to do, and what goes wrong today without this component. One paragraph, no solution yet.

## Three real uses
Three or more screens where this is needed now, each in a different product or flow: what the screen is, what the
component does there, and a link or a screenshot. Hypothetical uses don't count towards the three.

## Prior art
How two or three other design systems or well-known products do this, and what to take from each or leave out.

## Why a composition won't do
The closest you can get with what's already here (Stack, Card, List, Popover, Field and the rest), and what it gets
wrong: the accessibility, the behaviour or the amount of code each screen would repeat. If a recipe in the docs would
do, say so and stop here.
```

**Parked ideas.** A proposal that doesn't clear the bar yet is listed here with its reason, so the next person to want it starts from what was found. A parked idea comes back when the reason no longer holds, such as a third real use turning up.

| Idea | Why it's parked | Comes back when |
| --- | --- | --- |
| *None yet* | | |

**First, pick a direction by looking.** `npm run new-component -- <Name> --directions` writes one story, Directions/<Name> in `src/directions/`, with two or three takes behind one Storybook switch. The takes should differ in kind, such as layout, density or motion, not in polish. Draw each one just far enough to judge, flip between them, and pick one. Write the pick and the reason in the pull request, then delete the file. The contract check fails while it's there, so it never merges.

1. `npm run new-component -- <Name> --group <Storybook group>` writes `src/components/<Name>/` with every file the contract asks for, already wired to the system: the component as a plain function that takes `ref` as a prop, named through `named()`, its CSS in `@layer srp.components` reading its own tokens, its tokens file, stories, a starting test, the Storybook page, the usage guide with its required headings, the preview page and the server-render case.
2. Fill in every `TODO(new-component)`. The contract check fails while one is left.
3. Build it to the standard every component meets, which the checks hold it to:
   - **Accessibility:** WCAG 2.2 AA in every theme (contrast in its test, axe on every story), keyboard use as the ARIA pattern describes, a visible focus ring (the outline recipe, `focus-ring-width` and `focus-ring-offset`), a forced-colors fallback for any state shown only by background, and nothing floating over the page when printing.
   - **Words** come from its `labels.ts`, in English and Indonesian, never written into the JSX (the `serupa/no-literal-words` lint rule).
   - **Waits** in JavaScript are named in `src/internal/timing.ts`, never a number in a `setTimeout` or `setInterval` (the `serupa/no-literal-delay` lint rule).
   - **Values** read tokens: its own component tokens, falling back to the shared ones (the foundation check).
   - **Tests:** one `test()` per behavior, found the way people find things (`getByRole`), in random order.
   - **A field in a form:** a component that takes a `name` must be in `src/internal/formContract.test.tsx` (the typecheck fails until it is), which holds it to what a native field does: it submits under its name, with `form="…"` too, resets, goes quiet in a disabled fieldset, takes focus from `ref.focus()`, and inside a Field is described by the hint and the error and marked invalid.
   - **Every option shows:** each value of a prop typed as a short union of strings (`variant`, `size`, `placement`) is rendered by a story or set by a test, unless it is the one the component falls back to (`node tools/test/prop-values.mjs`).
   - **Documented on hover:** every prop has its own doc comment, `@internal` ones stay out of the public types, and the component exports its `…Props` type (`node tools/test/public-docs.mjs`, after a build).
   - **Examples compile:** every `tsx` and `jsx` block in its README type-checks against the built types, imports and all (`node tools/test/doc-snippets.mjs`, after a build). A sketch can leave out its imports, `…` stands for content, and names it never declares (`open`, `setOpen`) count as `any`.
4. `npm run tokens` (after a change to `tokens/serupa.tokens.json` too), `npm run build`, then `node tools/test/api.mjs --update` and `node tools/test/size.mjs --update <Name>` for its baselines.
5. **Run the reviews below,** the motion review and the worst-case review, and before its first release the bug bash. Put what they found in the pull request.
6. **It starts as beta:** `@beta` in the doc comment on its export (the generator writes it), so editors, its Storybook page and the README's index say so. Beta means its API may still change in a minor release. Take the tag off, with a patch changeset, once all four hold:
   - it has shipped in a release;
   - its bug bash is done, and nothing it found is still open;
   - its API hasn't changed in a breaking way for four weeks (`git log tools/test/baseline-api/<Name>.d.ts` shows when it last did);
   - it has its Do and don't pair.

   Each Release pull request lists the betas that meet all four, and that release either takes their tags off or names the open bug that keeps each one in beta, so no component stays beta just because nobody looked.
7. `npx changeset` (minor, "Added: <Name> …"), open the pull request, and look at its screenshots in the `visual review` job's summary, then add the `design-qa` label.

## A new pattern

A pattern is a whole page or flow an app copies into its own code: a dashboard, a sign-in page, a checkout. A component is a part the package ships and keeps working across releases. Something is a pattern, not a component, when apps need to change its words, its data and its layout to fit their product, so a prop for every difference would never end. It is a component when every app needs it to behave the same and a fix should reach them all.

- **Built only from what's here.** A pattern uses the package's components, blocks and layout components, and the utility classes for details inside a part ([ADR-0019](docs/adr/0019-layout-components-and-utilities.md)). If it needs a part that doesn't exist, that part is a component proposal first.
- **Every state, not just the happy path** ([ADR-0023](docs/adr/0023-every-pattern-shows-every-state.md)). A pattern that loads data has `Loading`, `LoadFailed`, `Empty`, `Partial` and `Offline` stories. One that only sends has `SendFails` and `Offline`. `src/internal/patternStates.test.tsx` lists which patterns load and fails one that's missing a state; a state that can't happen there goes in its `NOT_HERE` with the reason.
- **Its page shows every story by name.** The guide (`<Name>.mdx`) opens with the first story, then lists the rest with `<Examples title="Examples" includePrimary={false} />` above "What each part is for". Each story's doc comment shows under its name, so it says what to press when the example starts out looking like the first. The site shows them as one example with a menu, and keeps "What each part is for" to Storybook. The site adds the props and what the pattern is built with from the code. A new pattern's row in `src/patterns/Introduction.mdx` goes under the job it's for, which is its group on the site.
- **Its own test file** checks what a person meets: one main and one h1, the skip link first, headings in order, the states above, and nothing scrolling sideways at 320px.
- Patterns don't ship in the package, so a pull request that only adds or changes patterns takes the `no-changeset` label.

## Reviews by eye

The checks catch a raw duration, an animation that won't reverse or a page that scrolls sideways at 320px. They can't tell whether a motion is worth having or whether a long name reads well. Run these two before opening a pull request that adds or changes what moves or what a component shows, and every new component runs both.

### Motion review

1. **How often is it seen?** Something used many times a day (a menu, a toggle, a tab, typing) moves little and fast, or not at all. A rare moment (a first success, a finished upload) can take longer. Nothing animates on every keystroke.
2. **Name its purpose in one line:** where a surface came from, that a value changed, that a press landed. If the only answer is "it looks nice", leave it out.
3. **Timing comes from a role,** never a number: `motion-press`, `motion-hover`, `motion-enter-*`, `motion-exit-*`, `motion-change-*` or `motion-loop-*`, with `ease-enter`, `ease-exit`, `ease-move` or `ease-settle`. Pick the size by how far it travels. Exits are shorter than entries (`motion-exit-md` is 150ms to `motion-enter-md`'s 200ms), so a closed surface gets out of the way. `node tools/test/motion-tokens.mjs` fails a raw `250ms` or `cubic-bezier()`.
4. **It reverses from where it is.** A surface closed half way through opening turns back from there, so it enters with a transition, not keyframes. `src/internal/motion.test.tsx` checks this, and that nothing animates layout or runs on mount.
5. **It grows from its origin.** A popup scales from the edge facing its trigger (`data-side`), not from its center.
6. **Under reduced motion it only fades:** nothing moves, scales or loops (the motion test checks the stories). Look at it once with the system setting on.
7. **Hover waits for a pointer.** Hover styles sit in `@media (hover: hover)`, so a tap on a phone doesn't leave a tint behind (`node tools/test/touch-hover.mjs`).
8. **Watch it slowly.** In Storybook, set the Motion menu to ×10 and watch it frame by frame. Check a swipe or a drag on a real phone too.
9. **Write it down** in the pull request as a table with Before, After and Why for each motion it adds or changes.

### Worst-case review

1. **Our content, not the tidy demo.** In Storybook, switch the Content menu to Worst case, Empty and One item. Stories with people read them from `.storybook/content.ts` (`usePeople()` or `useNames()`), and a new one with people does too. The worst case has long Indonesian names, a single name, a one-letter name, an emoji first, stacked diacritics, Arabic, Chinese, a long address and missing fields.
2. **At 320px wide and with text at 200%.** `node tools/test/storybook.mjs` checks every story for sideways scrolling and cut-off text (WCAG 1.4.10 and 1.4.4). Look at the story at both sizes too.
3. **In a long language and a right-to-left one.** In Storybook, switch the Language menu to German and to Arabic: the component's own words, dates and numbers come from that language pack (`src/labels`), and Arabic also turns the page right to left. Nothing may be cut off, overlap or stay in English.
4. **Right to left, and dark.** Switch the toolbar to `rtl` and to dark. Chevrons, bars and paddings turn with the text, and nothing loses contrast.
5. **Choose for each text that can grow:** wrap it (the default, for names, messages and labels), truncate it with the full text still reachable (one-line cells and tabs), or clamp it to a few lines with a way to read the rest. Say which in the pull request. A word with no place to break still wraps inside its box (`src/internal/longWords.test.tsx` and `overflowWrap.test.tsx`).
6. **Empty and one.** An empty state says what is missing and what to do next. One item looks finished, with no "1 items" and no gap left for a second.

### First-release bug bash

Run once on a new component before the release that first ships it, with the pull request's Storybook build. Each line is a kind of bug that reached a release before (R29 to R35); write each result in the pull request, with what you fixed.

1. **320px wide** and **text at 200%:** nothing scrolls sideways, nothing is cut off, every control can still be reached.
2. **Forced colors** (Windows High Contrast, or Chromium's rendering emulation): every state still shows, selected, checked, current, disabled and focused, without relying on a background.
3. **Right to left** (`dir="rtl"`) with **Arabic digits** (`locale="ar-EG"`): numbers, dates and counts read in the locale's digits, and arrows and keys follow the reading direction.
4. **A long German word** (Donaudampfschifffahrtsgesellschaft) and **an emoji** in every text it shows: wrapped or truncated as the worst-case review chose, with no broken surrogate pairs.
5. **A screen reader pass** (VoiceOver or NVDA): its name, role, state and every change it announces, once with the keyboard and once by touch.
6. **Touch:** on a real phone, every target is at least 24px, a tap does what a click does, and a swipe or drag has a button alternative (`node tools/test/drag-alternatives.mjs`).

## The reference component

Combobox is what "done" looks like: when you build or deepen a component, hold it to each line below, and open Combobox's files to see the line met. Its README, `Combobox.test.tsx` and stories are the examples to copy. Each test is named for the behavior it holds, so a search for the line's words finds it.

- [ ] **The API follows the conventions** above: `value`, `defaultValue` and `onValueChange`; `open`, `defaultOpen` and `onOpenChange(open, { reason })`; any other state as `x`, `defaultX` and `onXChange` (`inputValue`). Values are typed from the options (`Combobox<'red' | 'green'>`).
- [ ] **It behaves like a native field in a form:** it submits under `name` (with `form` too), resets, goes quiet in a disabled fieldset, and in a Field it takes the label, hint, error, required and invalid. Its entry in `src/internal/formContract.test.tsx` holds most of this, and its own test covers the rest ("in a Field: labelled…").
- [ ] **The ARIA pattern, all of it:** roles, states and the keyboard table in the README match the APG pattern, and each row of that table has its test. Keys with Ctrl or ⌘ are left to the system, and keys during an input method's composition are left alone.
- [ ] **Changes are said:** counts, results, additions and errors go through the shared announcer, once typing pauses, in the locale's digits ("٢ results" in `ar-EG`).
- [ ] **Its words come from its labels,** in English and Indonesian, including the names of its buttons ("Clear Country").
- [ ] **Every state shows everywhere:** contrast in every theme (a test), right to left, and forced colors, both as a test of the state shown only by color and as pictures (`FORCED` in `tools/test/visual.mjs`).
- [ ] **Motion passes the motion review:** it enters and leaves with a transition that reverses, only fades under reduced motion, and doesn't move at all when the keyboard opened it.
- [ ] **It scales:** thousands of options open and narrow quickly (only the rows in view are drawn), and the tests use those sizes.
- [ ] **Async work is safe:** requests wait for a pause, newer ones abort older ones, late answers are dropped, a failure is said, and Enter or leaving before an answer doesn't lose what was typed.
- [ ] **Worst cases hold:** long words wrap, accents, width and letters like Ł are matched the way people type them, and nothing scrolls sideways at 320px or with text at 200%.
- [ ] **Mistakes warn in development** through `warnOnce` with a section in [docs/warnings.md](docs/warnings.md) (`combobox-duplicate-value`).
- [ ] **The README has every section,** with a Do and don't pair drawn from stories.
- [ ] **Every bug fixed has a test** written first, named for what people met.
- [ ] **The bug bash is done** and its results are in the pull request. Combobox's ran in November 2026: Field, disabled fieldset, two on a page, strict mode, controlled values changed mid-typing, a Dialog around it, emoji and accented text. It found no defects, and the cases no test covered became one.

## Writing the docs

These rules are for the words contributors write: READMEs, usage guides, doc comments, changesets and migration notes. [Content and voice](docs/foundations.md) is for the words in the product. Agents write much of this prose, so most rules name an agent's habit. `node tools/test/voice.mjs` checks the ones a script can.

1. **Lead with the point.** The first sentence says what it is or what changed.
   Before: "When building forms, it's often useful to be able to group related fields." After: "Fieldset groups related fields under one legend."
2. **Every sentence adds something the reader doesn't have yet.** Cut a closing line that repeats the paragraph.
   Before: "…so it never covers the page. This keeps the content readable at all times." After: "…so it never covers the page."
3. **State it; don't stage it.** Write "not X" only when readers really believe X. Badge's line ("Failed", not just a red badge) earns its "not": people do lean on color alone.
   Before: "This isn't just a spinner, it's a loading state." After: "Loader shows that something is loading."
4. **"Is" and "has", not "serves as" and "features".**
   Before: "Card serves as a container and features an optional header." After: "Card is a container with an optional header."
5. **Bold a list label only when the label carries information** the reader scans for (a prop, a key, a review step). A bullet that's just a sentence stays plain.
   Before: "- **Note:** the hint is read after the label." After: "- The hint is read after the label."
6. **A README says how the component is now.** History goes in the changeset, which becomes CHANGELOG.md and, for a major, the Changelog page's Upgrading part.
   Before: "In 9.0.0 a linked card is no longer one `<a>`…" in Card's README. After: that note in the 9.0.0 changelog entry only.
7. **Text for people using the package names no work-queue id and doesn't tell how the work was done.**
   Before: "Fixed the Safari press bug (GR95) after a bisect." After: "Card: in Safari, pressing a linked card near its edge no longer makes it spring back."
8. **A changeset leads with the component and what someone using it sees change.**
   Before: "Refactored the positioning helper." After: "Chart: the tooltip sits beside its point in right-to-left pages."
9. **Keep exact identifiers, numbers and WCAG references.** Rewording never turns `aria-describedby` into "the description attribute", 24px into "small", or 2.5.8 into "the target size rule".

## API conventions

Every component names the same things the same way, so learning one teaches the rest (the README's [shared conventions](README.md#components) are the short version for people using the package). A new prop follows these; a name that doesn't is deprecated in favour of one that does, never just renamed.

- **A composite's value** (Tabs, Slider, DatePicker, Combobox): `value` (controlled), `defaultValue` (uncontrolled) and `onValueChange(value)`.
- **An overlay's open state** (Menu, Popover, Tooltip): `open`, `defaultOpen` and `onOpenChange(open)`.
- **Any other state people can change:** `x`, `defaultX` and `onXChange(x)`, named for the state: `pressed` and `onPressedChange` on ToggleButton, `page` and `onPageChange` on Pagination, `editing` and `onEditingChange` on InlineEdit.
- **A wrapper of one native element** (Input, Textarea, Select, Checkbox, Switch) keeps the element's own `value`, `checked` and `onChange(event)` from React's types, so it works with form libraries as the element does. Checkbox and Switch also take `onCheckedChange(checked, event)`, the on/off shape MenuCheckboxItem and ToggleButton use.
- **A callback's second argument**, when it has one, is a details object: `onValueChange(value, details)` and `onOpenChange(open, details)`, with fields such as `event`, `reason` or `iso`. Never a bare event, string or number, so a later release can add a field without a new signature. A callback that only reports its value takes one argument. `node tools/test/props.mjs` holds new callbacks to it; the older ones that pass an event, an ISO string or a number are listed there and move in the next major.
- **A boolean** is named for what it turns on or shows, in the positive: an adjective or a verb phrase (`loading`, `clearable`, `showCount`, `closeOnBackdrop`). To hide a part, `hideX` (`hideOutside`), never `noX` or `xHidden`; and `disabled` everywhere, never `enabled`. A part shown by default may default to `true` and is turned off with `={false}` (`closeButton={false}`, `arrows={false}`). `node tools/test/props.mjs` holds every prop to it; a renamed one keeps its old name only as `@deprecated`, with a warning (13.0.0 removed `noTitle` and `captionHidden`, a release after `hideTitle` and `hideCaption` replaced them).
- **`size`** on controls is `'sm' | 'md' | 'lg'`, at the control heights 24, 32 and 44px. Components on another scale say so in the type: Heading and Text follow the type scale, Container the page widths, Avatar and Icon their own sizes.
- **`tone`** is what a color means (`neutral`, `primary`, `info`, `success`, `warning`, `danger`), and **`variant`** is the visual style (for example `solid`, `subtle`, `outline`, `ghost`). Badge takes both: `tone="danger" variant="outline"`. Button, SplitButton and ToggleButton are the one exception: their `variant` holds `primary` and `secondary` beside the styles, and danger is `destructive` ([ADR-0018](docs/adr/0018-tone-and-variant-names.md)). Nothing else copies that shape.
- **An optional prop takes undefined:** `size?: ButtonSize | undefined`, not `size?: ButtonSize`, so a project with `exactOptionalPropertyTypes` on can pass one through (`size={props.size}`) or switch one off (`disabled={busy || undefined}`), as it can with React's DOM props. `node tools/test/optional-undefined.mjs` holds every component's props to it (`tools/test/baseline-optional-undefined.json` lists known exceptions: none).
- **A console warning** about a mistake goes through `warnOnce()` (`src/internal/warn.ts`), inside `if (process.env.NODE_ENV !== "production" && …)`, so a production build drops it and its text. Its first argument is a code (`"tabs-value"`) with a section in [docs/warnings.md](docs/warnings.md), which the warning links to. `node tools/test/dev-warnings.mjs` fails on a warning that isn't guarded or has no section.

`node tools/test/props.mjs` checks the callbacks: a component's own `on…Change` names a prop it has, and only a native wrapper has a plain `onChange`. The known exceptions are listed in it with their reasons.

### API naming table

One idea has one name in every component. A new prop takes the name in the first column, and an older prop that says it another way gets that name as an alias in a minor (the old name `@deprecated`, with a development warning) and loses the old one in the next scheduled major.

| Idea | Name | Not |
| --- | --- | --- |
| A composite's value | `value`, `defaultValue`, `onValueChange(value, details?)` | `onChange` (only a native wrapper keeps it), `onSelect` for a value |
| An overlay's open state | `open`, `defaultOpen`, `onOpenChange(open, details?)` | `visible`, `show`, `isOpen` |
| Which way parts run | `orientation`: `'horizontal' \| 'vertical'` | `direction`, `layout` |
| Where an overlay or a floating part sits | `placement`, such as `'bottom-start'` or `'top-right'`; a side panel's edge is `start` or `end`, which follow the reading | `position`, `side`, or a name that ends in them (`labelPosition`); `left`, `right` for an edge |
| What a color means | `tone`: `neutral`, `primary`, `info`, `success`, `warning`, `danger` | `status`, `color`, `intent`, `kind` for a color; `default` for neutral |
| The current page or item | `current` (it sets `aria-current`) | `active`, `selected` for a page |
| An icon at the start or end of a label | `startIcon`, `endIcon` (they mirror in right-to-left text) | `leftIcon`, `rightIcon` |
| A callback's second argument | a details object: `{ iso }`, `{ event }`, `{ reason }`, `{ page }` | a bare event, string or number |
| One item or many | `selectionMode`: `'single' \| 'multiple'` (and `'none'` where nothing is picked), with `selected`, `onSelectedChange` for picked rows or `value` for a composite's value | `type`, `multiple` (Combobox keeps `multiple`, as the native `<select multiple>` does) |
| A landmark's or a group's name for screen readers | `aria-label` (or `aria-labelledby`) | `label`, which is shown text |
| Data or children | children for parts people compose (RadioGroup, Tabs, Timeline); an array prop (`options` of `{ value, label }`, `items` of `{ id, label }`) for data the component lays out itself (SegmentedControl, Stepper, TagGroup) | mixing both for one job |
| The visual style | `variant`, such as `solid`, `subtle`, `outline`, `ghost` | `appearance`, `look` |
| Busy while something runs | `loading` | `pending`, `busy` |
| What shows when there is nothing to list | `emptyText` | `empty`, `emptyMessage` |
| The lightness of the media under a control | `surface`: `'dark' \| 'light'` | `onX`, which is only ever an event handler (`onMedia`) |
| Words only said to screen readers, not shown | `xLabel`, such as `loadingLabel`, `closeLabel` (a label may be shown or only said) | `xText`, which is always shown (`successText`, `emptyText`) |
| The wait before an overlay opens or closes | `openDelay`, `closeDelay` (ms) | `delay`, `showDelay` |
| Turning a part off | `hideX` (a part on by default may also take `x={false}`) | `noX`, `xHidden`, `disableX` |
| Can't be used | `disabled` (and `disabledReason`) | `enabled`, `inactive` |
| Size of a control | `size`: `'sm' \| 'md' \| 'lg'` | `small`, `compact` |

**Button is the one exception to the tone and variant rows** (Diki, 21 Nov 2026): it keeps `variant="primary" | "secondary" | "outline" | "ghost" | "link"` and `destructive`, as SplitButton does, because every app writes them and no button would look different.

A value named `default` in a prop's union means the prop's default: `tone="default"` must be what you get with no `tone`. A name that reads like one in the "Not" column but means something else stays, with why, in `NAME_KEPT` in `tools/test/props.mjs`: Stack's `direction` is the CSS `flex-direction` it sets, and Loader's `delay` is how long a load runs before the spinner shows.

`node tools/test/props.mjs` holds every prop to the orientation, placement, loading, said-words, delay, current-page and icon rows. The props that still use the old name are listed in its `NAME_GAPS` with the name they move to, and that list only shrinks.

### Token names

A component token names the part, then the property, then the state: `--<component>-<part>-<property>-<state>`, such as `--tabs-indicator-width`, `--button-bg-disabled` and `--checkbox-bg-checked-hover`. With the state last, a token's states sort together in its table and read as one family. A word that is a part, such as Field's error message in `--field-error-color`, isn't a state. `node tools/test/token-names.mjs` fails a state before the property. The tokens that still put it first are listed in its `GAPS` with their new names, and that list only shrinks. A renamed token keeps its old name as an inner fallback (`var(--button-bg-disabled, var(--button-disabled-bg, …))`) until the next major, as a renamed prop does.

## Language packs

To add one to the package, copy an existing pack in `src/labels/` to `src/labels/<language>.ts`, translate each word, and run `npm run build && node tools/test/label-packs.mjs`: it names any word missing, empty or still in English.

`tools/test/label-packs.mjs` checks every pack on every build, and fails it when one:

- **misses a word or has one English doesn't**, or gives a text where English gives a function;
- **says nothing** for a case, or **leaves a word in English** (a loanword the language really uses, such as "Video", is listed as allowed);
- **drops what the caller passes**: a name, a value or a count English shows must show in the translation, in the language's own digits if it has them;
- **leaves a plural or format broken**: a `#`, `undefined`, `NaN` or `{name}` in the text;
- **writes a large count the English way**: 1,240 must read 1.240, 1 240 or ১,২৪০ as the language groups it;
- **has untidy text**: doubled or edge spaces, `...` for `…`, or `…` spaced two ways in one pack;
- **changes how a text ends**: a sentence ends like a sentence (with Greek's `;` and Thai's missing full stop allowed), and a label doesn't gain one;
- **risks overflow**: a short control word (16 characters or fewer in English) that grows past 24 characters and three times its English length;
- **translates one term two ways**: the same English text gets the same words everywhere in a pack, unless it has its own sense there (a step that is "Done" beside a "Done" button).

The words were also compared with the terms established design systems and operating systems use in each language. No pack has yet been read by a native speaker working with this package. The 11 added last (Bengali, Thai, Persian, Hebrew, Czech, Romanian, Greek, Hungarian, Danish, Finnish and Norwegian) are in beta until one has, so their words may still change in a minor release. That review matters most for the right-to-left Persian and Hebrew, then Bengali and Thai, whose scripts and counting words differ most from English. If you speak one of these languages, a correction is welcome as a pull request.

### In Indonesian

The Indonesian words (`idLabels`) follow [Content and voice](docs/foundations.md#content-and-voice), and these rules as well.

- **Anda, not kamu.** Address the person as "Anda", with a capital A wherever it falls in the sentence ("Zona waktu Anda"). A button or a hint needs neither: the plain verb says it ("Simpan", "Pilih file"). Don't switch to "kamu" for a casual product. A product with that voice changes the labels through `<SerupaProvider labels>`, every one of them, so the two never mix on one screen.
- **Buttons are the base verb:** "Simpan", "Kirim", "Hapus", "Coba lagi". The me- form is for something under way, with the ellipsis: "Menyimpan…", "Memuat…". A done thing takes di-: "3 dihapus", "Disalin".
- **No "silakan", "mohon" or "maaf"** in the words the components say, as no "please" or "sorry" in English.
- **Loanwords.** Use the Indonesian word people already use on their phones and computers: "unduh", "unggah", "kata sandi", "salin", "pengaturan", "pencarian". Keep the loanword where it is the everyday word and the Indonesian one would make people stop: "file", "email", "online", "offline", "slide", "filter". Pick one word for each thing and use it everywhere: "file", not "file" in one place and "berkas" in another; "pilihan", not "pilihan" and "opsi". Loanwords aren't set in italics in an interface, and Indonesian affixes don't go on English words ("mengunggah", not "meng-upload").
- **Plurals.** A number already says there's more than one, so the noun stays as it is: "3 file", "12 pesan baru", never "3 file-file". `plural()` takes the same form for one and many.
- **Dates and times.** Day, month, year, with no comma: "24 Okt 2026" or "24 Oktober 2026". Times use a full stop, "14.30", as `Intl.DateTimeFormat` writes for `id-ID`. Let the locale write both.
- **Numbers and money.** A full stop groups thousands and a comma marks decimals: "12.400", "2,5 MB". Rupiah goes before the amount, and whole rupiah need no ",00": "Rp 12.400" (`maximumFractionDigits: 0`). Let `Intl.NumberFormat` with `id-ID` write them; never build one by hand from the English form.
- **Ranges.** In a sentence write "sampai" ("3 sampai 12"); in a short label use an en dash with no spaces ("1–5"), as in English.
- **One word for one act**, as in English: "pilih" for choose and select (not "klik" or "ketuk"), "masukkan" for enter (not "ketik" or "isi"), "masuk" and "keluar" for sign in and sign out, "hapus" for delete, and "hapus" or "keluarkan" for remove.

## Release cadence and support

Breaking changes come together, on a schedule, so a project upgrades once rather than every few days (GR247).

- **Minors and patches go out every day.** At 00:00 UTC (07:00 in Jakarta) the Daily release workflow merges the open `Release: <version>` pull request, which has gathered every changeset merged since the last release, once its checks pass; merging it tags the version and makes the GitHub release (see AGENTS.md). A project pinned to a tag is never more than a day behind `main`. A day with nothing pending has no release.
- **One scheduled major, then a pause.** Every breaking changeset (`"@diki-stwn/serupa-ds": major`) waits for the next scheduled major and adds its section to that major's RFC in `docs/rfcs/` in the same pull request. 17.0.0 is the cleanup major (Diki, 21 Nov 2026): it gathers every breaking change the deep audit of 21 Nov accepted, after 16 majors in five weeks. 18.0.0 (Diki, 22 Nov 2026) gives dark themes the light theme's brand fill and removes every name deprecated for it; 19.0.0 carries the rest Diki asked for with it, which the daily release shipped 18.0.0 without: every dark fill a touch lighter, the status fills following, and the breaking items the audit held. 20.0.0 (28 Nov 2026) named the color tokens thing first, and 21.0.0 (Diki, 29 Nov 2026) replaces them at once with the smaller bg-, fg- and border- set, removing 20.0.0's deprecated names. After it, no major for at least three months: a breaking idea is deprecated in a minor and waits, and the next major is scheduled only once a quarter's worth has gathered. Fixes and new features keep shipping as minors and patches in the meantime.
- **A deprecation lives at least four weeks.** A name is deprecated in a minor (it keeps working, with a development warning and `removed in N.0.0`), and a major may remove it only 28 days or more after the release that deprecated it. `node tools/test/deprecations.mjs` fails a pending major changeset that removes a name sooner, and says from which date it may. **Back after 21.0.0:** it was suspended from 14 Nov 2026 while the API was still being adjusted, for 18.0.0 and 19.0.0 (Diki, 22 Nov 2026: every held breaking change goes in now), and for 21.0.0 (Diki, 29 Nov 2026: the new color token set ships now). `"suspendedThrough": "21.0.0"` in `tools/release-policy.json` keeps it off through 21.0.0 and turns it on for every major after it, with no change needed. (`"deprecationWindow": false` turns it off entirely.)
- **The previous major gets fixes for four weeks.** For 28 days after a major ships, bug fixes and security fixes also go out as patches of the major before it (14.x after 15.0.0), from a `14.x` branch. New features go only into the new major. A fix for it is a pull request to `14.x` with its changeset and the version it makes (`node tools/version.mjs` in the branch, since the Release pull request is main's alone); CI tests it, and when it merges the Release workflow tags and releases that version without taking GitHub's "Latest" from the new major.
- **Deprecate before you rename.** A renamed prop, class or token keeps its old name as a deprecated alias for at least those four weeks (see the [API naming table](#api-naming-table)). The major then only removes.

## Pull requests

Keep one kind of change per pull request, and batch work of that kind into it, across components too: every pull request costs a full CI run and a queue slot. CI on a pull request tests only what the change can affect, and the first failing job stops the run. If two pull requests change the same file, the second merges `main` before it can merge, so pick work that doesn't overlap.
