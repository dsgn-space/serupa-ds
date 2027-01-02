# Changelog

Every change to Serupa (called the Diki Design System up to 4.8.1), newest first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html); the README's Versioning section says what counts as a breaking change.

This file has the 21.x releases. Every earlier one is in the [whole changelog](https://github.com/dsgn-space/serupa-ds/blob/main/CHANGELOG.md).

## [21.4.0] - 2027-01-02

### Added

- Design feedback, round 7: two new options.
  - **`clearable`** (off by default) on Input, NumberInput, Select, CascadeSelect, PhoneInput, DatePicker, DateRangePicker, TimePicker, PeriodPicker and DateField, as Combobox and TimeZonePicker have: a × that empties the field once it has a value, named after the field ("Clear Due date"), and puts focus back in it. Not while the field is disabled or read-only. Select and PeriodPicker give `""`, CascadeSelect `[]`, the others what they give when they're emptied by hand.
  - **NumberInput:** `steppers="split"` puts − at the start and + at the end, with the number centered between them, for a quantity.
  - **PeriodPicker (beta):** `onValueChange`'s `range` can be `null`, when a `clearable` one is cleared.
  - **DateField (beta):** `onValueChange`'s `reason` can be `"clear"`.
- Two more blocks can say why a button is off, as Button's guide asks:
  - **AIChat:** while a reply streams, Copy and Regenerate stay reachable by keyboard and say "The reply is still being written". The text comes from a new `labels.writing`. Before, the Tab key skipped them.
  - **PageHeader:** an action takes a new `disabledReason`, which goes with `disabled`. The button stays reachable and says why. On a phone, the same action in the More actions menu stays off.
- Fixes from Gemini's second round of 31 December audits, bug hunts and site reviews.
  - **New: `minorDigits(currency)`**, exported beside NumberInput: how many minor units a currency has (2 for USD, 0 for JPY, 3 for KWD), from ISO 4217, for amounts stored in cents. Checkout uses it, so `npx serupa-add Checkout` and `npx serupa-add Landing` now give you both patterns: they were listed as ready but left out.
  - **The commands say what went wrong in a sentence.** All eight `serupa-` commands now stop with a sentence instead of a stack trace when a folder is where a file goes, a file is where a folder goes, or a write isn't allowed. `serupa-create` stops when `--brand`, `--serupa` or `--template` has no value, and when the folder is a file. `serupa-docs search --bg-sunken` finds the token (and so does `search -- --bg-sunken`), `search ""` is a usage error, and a word after a topic says a topic has no sections. `serupa-usage` no longer loses an import whose list has a comment with an apostrophe, counts a tag in a comment or a string, or counts a file named twice. `serupa-migrate` reads a file named twice once and refuses `--from 12abc`. `serupa-purge -o ""` says it needs a file name.
  - **Keys:** CascadeSelect's typeahead counts from the focused option when nothing is chosen. CascadeSelect, Carousel's dots, PhoneInput's country list, CommandPalette's options, FilterBar's text filter and ImageCropper leave a key alone when a listener before them prevented it, or when Alt, Ctrl or ⌘ is held.
  - **Names:** an `aria-label` of only spaces names nothing, so the usual name stands: CascadeSelect's popup, a linked Card, FilterBar, ImageCropper. A Card title or Meter label of spaces is none. CommandPalette gives no "Command palette" beside your `aria-labelledby`. ImageCropper takes `aria-disabled="true"` as disabled. DescriptionList falls back to `inline` for a layout it doesn't have.
  - **Long words at 320px and 200% zoom:** a Meter value, a Menubar name, a FilterBar action, an EmptyState suggestion and a CommandPalette shortcut wrap or go under rather than make the page scroll sideways. EmptyState's side padding stops at 8% of the screen.
  - **Combobox** calls off a `loadOptions` request when the Dialog or Drawer it's in closes. **TableOfContents** draws nothing for `items={[]}`.
  - **Faster:** `formatDuration` and Duration make each formatter once per locale; Avatar's initials read each word once.
  - **Patterns:** Agenda (the saved count, a track that's gone, focus after removing one, long words), Appointment ("Book a dental checkup"), ApiKeys (no Create key while loading), Approvals and Billing (focus after declining, undoing and canceling; 0 of 0 isn't almost full), Booking, Checkout (an empty promo code), ConsentBanner (one answer per press; another `saveKey`), ContactForm and GiftCard (a gone field's error, the copy that was sent, emoji counted as characters), CourseOverview (no lessons, modules that arrive later), Article, ActivityLog (Load more doesn't search again), AcceptInvite at 200% zoom. Every pattern's email check refuses an empty part of the domain (`ana@.example.com`).
  - **Docs:** search finds "mega menu", "bottom sheet" and the language names; a few links and words fixed.
- Radio, Checkbox, RadioGroup, CheckboxGroup: `labelPlacement="start"` puts the radio or box at the end of the row or card, as Switch's does. Radio, Checkbox: `icon` draws an icon or logo before the label in a column of its own, so the label and description share one edge. Radio and Checkbox cards: the description is a text size smaller than the title.
- Four numbers now use the locale's own digits, like the rest of their page. Before, they were always written in Latin digits, for example in Arabic, where the page around them read ٣:
  - **Pricing:** the yearly saving ("save ١٧%"). The `yearly` label gets the formatted saving as a third argument.
  - **CommentThread:** the reply box's "Up to … characters". The `replyHint` label gets the formatted limit as a second argument.
  - **Leaderboard:** each player's place ("١st").
  - **SavedItems:** "Only … left". `savedChange` still returns what it did before.
- Design feedback, round 6: smoother dragging, sliding, and Stepper's bars.
  - **SortableList:** the row being dragged keeps up with the finger, by its handle or by the row (`dragFrom="item"`): it moves with the pointer itself, and the list is drawn again only when its place changes. Let go, it glides into its slot.
  - **Kanban:** cards glide. The others make room with a glide, a card let go of glides into its slot, and one sent to another column by keyboard or from "Move to…" glides there above the board. With reduced motion they move at once.
  - **Rating:** slide a finger, or the mouse held down, across the stars to pick a rating; letting go picks it, once.
  - **StatusTracker:** slide a finger along the strip to go through its days. A strip that scrolls sideways keeps its swipe: hold still for a moment first.
  - **Stepper:** `variant="bar"` draws a thin bar over each title in place of the circles and lines, and `status: 'loading'` on a step shows a spinner and is read out ("Check, Loading…", `labels.loading`). New tokens: `--stepper-bar-height`, `--stepper-bar-spacing`, `--stepper-mark`, `--stepper-mark-error` and `--stepper-mark-warning`.
- Design feedback, round 7: looks.
  - **Menu:** the check of a `MenuCheckboxItem` or `MenuRadioItem` is at the end of the row in the brand color, as Select's and Combobox's are, and labels no longer leave room for it at the start. New token: `--menu-check`.
  - **PhoneInput:** the country list's search field has a "Search" placeholder (`labels.search`), the line under it runs from edge to edge, and the chosen country's check is in the brand color (`--phone-input-check`).
  - **CommandPalette:** the line under the search field runs to the dialog's edges.
  - **PhoneInput, Combobox, MentionInput and CommandPalette:** the muted text in a row (a calling code, a description) keeps its color when the row is highlighted.
  - **PinInput:** the caret line blinks on and off as the browser's own caret does, in the brand color, instead of fading. New token: `--pin-input-caret`.
  - **Stepper:** the number, title and description of a step not reached yet are `fg-tertiary`, a step fainter. New token: `--stepper-text-upcoming`. For 4.5:1 text, set it and `--stepper-indicator-text` to `var(--fg-secondary)`.
  - **TableOfContents:** the current section's part of the line is 2px wide.
  - **ToggleButton and ToggleGroup:** a toggle that's on looks the same under the pointer, so one just clicked no longer looks held down.

### Fixed

- Fixes from Gemini's three audits, bug hunt and site review of 1 January.
  - **DataImport:** a different file chosen after Back starts with "Skip rows with problems" off again, and a file removed while it's read no longer moves on to Match columns. A file that can't be read says so in the error summary, rather than failing where no one sees it. The "Couldn’t import" alert goes when you go Back or choose another file. A column with no heading is named "Column 2" in a problem, not “”.
  - **Loader and Skeleton name themselves the same way:** the `aria-label` you pass wins over `label` on both, as it did on Skeleton. If you gave Loader both, it now reads your `aria-label`. A decorative Loader (`label=""`) keeps no `aria-label`, and an `aria-labelledby` of only spaces no longer leaves either nameless.
  - **A label of only spaces counts as none:** Sidebar, SignaturePad, Slider, SortableList, Splitter, Switch, Quote and SaveStatus fall back to their own name, or the Field's, as they do for an empty one.
  - **DetailPage:** a new `project` starts with nothing hidden, not deleted and the delete dialog closed. A delete that fails after you closed the dialog no longer shows its error when you open it again.
  - **Highlight:** か doesn't match inside が, ガ or ｶﾞ, and half a flag emoji marks nothing. ß is still found by "ss".
  - **Link:** an external link with `target=""` opens in this tab, so it no longer shows the new-tab icon. A `rel` you pass isn't doubled. A flag, a skin tone or a family emoji at the end stays whole beside the icon.
  - **Kbd:** ß shows as SS in a word key, not squeezed into a one-letter square.
  - **Image:** a viewable image that fails to load reports it once, and an open viewer shows a new `fullSrc` that loads after one that failed.
  - **Slider:** a mark label with one word wider than the slider breaks inside the word, so it stays inside the slider at 320px, a single mark label too.
  - **ShowMore:** after "Show less", the text is focusable only while it holds focus.
  - **Narrow screens:** LeaveRequest wraps a long holiday name at 320px, and Integrations' connected card wraps its badge in a 280px column.
  - **Faster re-renders:** EventRegistration, Invoice and LeaveRequest make each date formatter once.
  - **Docs:** ShowMore's Do and Don't examples fit on a phone, and component guides link the first mention of another component.
- Fixes from Gemini's overnight audits, bug hunt and site reviews of 31 December and 1 January.
  - **Loading says it's busy:** 28 patterns now put `aria-busy` on their main while `loading`, as the other patterns do, and Dashboard stops saying busy once `loadFailed` is set. A new check runs every pattern's Loading and LoadFailed stories, so a new pattern that leaves it out fails. `onRetry` takes a function that returns a promise in the 13 patterns that typed it narrower.
  - **Nothing said after it's gone:** LoadMore says "More loaded", and ExpenseReport "Draft saved", only while they're still on the page.
  - **Zero isn't full:** Dashboard's goal of 0 says "0 of 0 done", not "0 of 100", and storage at 0 of 0 isn't "almost full". DataExport's parts that arrive as loading ends start chosen.
  - **Names:** Divider adds no `aria-label` beside your `aria-labelledby`, and a label of only spaces is no label. A closed Popover with a title no longer points `aria-labelledby` at a title that isn't there.
  - **Long words at 320px:** AccountSecurity's delete row at 200% zoom, an Agenda session title, an Article author and a CourseOverview teacher wrap rather than make the page scroll sideways.
  - **Faster:** Appointment and Booking make each date and list formatter once per locale; CourseOverview counts done lessons by lookup.
  - **Docs:** about 60 links to the components and patterns the guides name; File browser points at List's `ListVirtualItems`; Prose's example imports `bundle.css`; Error pages says `npx serupa-add ErrorPages`; a few words fixed.
- Button: `variant="link"` shows its underline on hover and while held only, as before 21.3.0. The underline stays Link's: 1px, 2px under the text, in the text's full color. EmptyState's suggestions stand in a sentence, so they keep theirs at rest.
- SegmentedControl: in Firefox, a new choice made while the indicator is still sliding carries on from where the indicator is drawn. Before, its width jumped first.

## [21.3.0] - 2026-12-31

### Added

- Design feedback, round 6: looks and fixes.
  - **Colors that flip are instant.** ToggleButton, ToggleGroup, TagGroup, Checkbox, Radio, List and Table rows take their new colors in the same frame, also when clicked with the pointer on them. The pointer's own tint still fades. Switch and its track color glide together, with no jump to another color at the start.
  - **One underline.** A link-style Button, EmptyState's link, titles in Accordion, Breadcrumb, Chat and Table use Link's underline: 1px, 2px under the text. A link-style Button is now underlined at rest, softly, and in full on hover.
  - **Stepper:** steps not done yet are a soft gray circle and line, with no edge; the current step has no ring around it; a warning step is filled, with a white mark.
  - **Rating:** filled stars are yellow and empty ones a soft gray (`fill`).
  - **Tabs:** the selected tab's 2px line replaces the gray line under it, and no text moves. **TableOfContents:** the line is 1px all along. **PeriodPicker:** the current period has the same weight as the others.
  - **Date presets** (Calendar, DatePicker, DateRangePicker) look like a Select's options, scroll sideways on a phone, and picking one in DateRangePicker closes the popup. The month heading darkens while it's held.
  - **Lightbox:** the arrows stand over the picture's sides, and the count under it. **FilterBar:** a date range filter's field keeps both dates on one line. **DataGrid:** a cell being edited has its whole ring, and its text doesn't drop. **Navbar:** the menu button stands 8px from the last action. **StatusTracker:** a day without data fades the others too. **Tooltip:** a Kbd in it is a soft flat fill.
  - **SegmentedControl:** `invalid` and `--segmented-control-invalid` are deprecated and go in 22.0.0: one segment is always on, so there's nothing left to answer. Use a RadioGroup for a question people can leave unanswered. In a Field with an error, the control no longer draws a red edge; the message says it.

### Fixed

- Fixes from Gemini's audits, bug hunts and site reviews of 31 December.
  - `npx serupa-agents` no longer deletes the words between a start marker with no end and the section it added: markers that don't pair up leave AGENTS.md as it is and say why. A CRLF AGENTS.md is left unchanged on a second run, an empty CLAUDE.md gets `@AGENTS.md` alone, and an AGENTS.md that is a folder stops with a sentence. `npx serupa-add` keeps a file that differs only in CRLF line endings, and says so in a sentence, not a stack trace, when `--to` is a file or a folder stands where a file goes.
  - FormattedDate no longer throws on a day-to-moment range with a time zone Intl rejects ("WIB"): it writes a medium date and warns, as a single date does. Such a range also takes the zone in `options.timeZone`.
  - `aria-disabled` passed straight in now disables Tabs' Tab, ToggleGroup, TreeView and MenubarMenu as `disabled` does, and a disabled MenubarMenu doesn't call `onClick`. Toolbar's More menu names a disabled button by its label alone, not with its `disabledReason` glued on. A SidebarItem group in the collapsed rail calls its `onClick`, and `onOpenChange` as its menu opens and closes.
  - Skeleton keeps your `aria-label`, gives no "Loading…" beside `aria-labelledby`, and treats a label of spaces as none, as Progress now does. Chart's table view keeps a name from `aria-labelledby`; QRCode and StatusTracker put `aria-describedby` on the image and the list; Toaster gives no "Notifications" beside `aria-labelledby`.
  - Keys a listener before the component prevented are left alone in Calendar, Chart, CommandPalette, DataGrid, DateField, EventCalendar, ImageCropper, Kanban, List, PeriodPicker, StatusTracker, Table's resize handle and TagGroup, whose `onKeyDown` now runs before it acts. DataGrid leaves Alt+arrows and Ctrl+PageUp/PageDown to the browser, and DateField leaves Ctrl+- (zoom out) and other modified separators alone.
  - Faster with long lists: Table's Fit column lays the table out once, a CheckboxGroup or TransferList of 1,000 boxes no longer scans every value for each box, TagGroup's picking no longer scans every tag for each picked one, SortableList measures only the rows in view as they glide, and TimeZonePicker folds each zone's words once.
  - Blocks and patterns: AcceptInvite and AddressBook wrap long names and addresses at 320px; a second press of Decline, Turn off, Sign out, Remove or Make default sends once; AccountSecurity's setup and delete dialogs open clean after a request from a closed one ends; ActivityLog hides Export while loading; Clear filters puts the focus back in the search in ActivityLog, Integrations and OrderHistory; a new `pageSize` takes effect at once in ActivityLog, Reviews and OrderHistory; "1 person", not "1 people"; Footer's Change no longer sends a language taken out of `languages`; a PageHeader action with `href` and `onSelect` calls `onSelect` on a wide screen too; and lists of the app's own words (stats, features, breadcrumbs, address lines, filters) show repeats without a duplicate-key error.

## [21.2.3] - 2026-12-31

### Fixed

- Numbers, percentages, dates and times are written in the same digits on the server and in every browser. The digits a locale uses come from Serupa's own table (CLDR 48) instead of each engine's data, which differ: plain `ar` writes Latin digits in Node and Chromium but Arabic-Indic ones in Safari, so a page rendered on the server failed to hydrate there (Meter, Progress, FormattedNumber, FormattedDate, Duration, LoadMore, PeriodPicker, TimeZonePicker, NumberInput and every component that counts). `ar-EG`, `fa`, `bn` and the other locales with their own digits keep them, and a locale or option that names its digits (`ar-u-nu-arab`, `numberingSystem`) still wins.
- Twelve pattern buttons that turn off now say why and stay reachable by keyboard and screen reader (`disabledReason`), as Button's guide asks. They are in AcceptInvite, AddressBook, Checkout, DataImport, EmailPreferences, MultiStepForm, PermissionRequest, SendMoney, SupportTicket and Timesheet; examples are "Your money is being sent" and "Choose a project first". Before, they dropped out of the Tab order without a word. PermissionRequest's Join button, once pressed, now keeps focus instead of dropping it to the page.
- Agenda, Dashboard, Billing and Timesheet write their times, dates, storage sizes and amounts in the same digits on the server and in every browser, as the components do. Before, Safari wrote Arabic-Indic digits for plain `ar` where the server wrote Latin ones, so the page didn't hydrate cleanly. They now format with `formatNumber` and `formatDate`.

## [21.2.2] - 2026-12-30

### Fixed

- Three fixes for Safari and Firefox:
  - ShowMore and TruncatedText with `lines`: text cut after its lines gets its Show more button, and TruncatedText its tooltip and tab stop, in Safari's newer line-clamp too. That WebKit leaves the lines past the clamp out of `scrollHeight`, so cut text read as fitting: the text is now read once without the clamp when `scrollHeight` says it fits.
  - Combobox with `multiple`: a pick that empties the search text draws every option in the same render. The list had drawn only the rows that filled its old, shorter height until the next frame's resize report.
  - Kanban: a click on another card's handle that comes after focus left a card moved by keyboard, before that drop is drawn, no longer drops the card a second time, so `onMove` is called once.

## [21.2.1] - 2026-12-27

### Fixed

- ImageCropper's "The picture couldn't be loaded", Appointment's free times for a picked day, and DataExport's "We're preparing your data" now go through the shared announcer. Before, each was a status region drawn already holding its words, which some screen readers (VoiceOver among them) don't read. The words still show where they did; the frame's message is no longer a status of its own, so it is said once.
- Fixes from the fifth bug hunt:
  - Alert, Chat, FileUpload and AIChat: a press the app answered without a change works again the next time. The × on an Alert that stays to show the next notice, "Load earlier messages" after a load that brought nothing, and "Try again" while still offline each ask again. Two presses at once still ask once.
  - ContextMenu: after a long press opened it, a right-click with a mouse or trackpad opens it again.
  - Kanban and SortableList: a board or list disabled while a card or row is carried, by a finger or a mouse, puts it back and calls no `onMove` or `onReorder`. A finger resting on a card when the board is disabled no longer lifts it.
  - Calendar, DatePicker and DateRangePicker: on a screen under 640px, `presets` sit above the days, so Tab and a screen reader go through the popup in the order it shows.
  - RangeCalendar and DateRangePicker: a screen turned narrow with focus on a day of the second month keeps focus on that day, in its month, instead of dropping it to the page.
  - Chart: on a narrow screen the value axis says each amount whole ("Rp 1.500.000.000,00"), never cut short with an ellipsis. Only a heatmap's long row names are cut.
  - Messages: a send that fails after the person has left the screen says nothing.
  - Notifications: Mark as read moves focus to the next unread notification even when it is far down a long list, scrolling to it, instead of dropping focus to the page.
  - ProductCompare: a product removed and then back in the list the app loads again can be removed again.
  - Recipe: another recipe in the same place starts with no ingredient or step ticked and its own number of people.
  - A count of one is in the page's digits, as other counts are ("١ shop" on an Arabic page), in StoreLocator, ListSearch, ProductCompare, Recipe, Approvals, Timesheet, FileBrowser, TaskBoard, SavedItems, Invoice, RolePermissions, Poll, Reviews, ExpenseReport, Leaderboard, ActivityLog, Integrations, EventRegistration, PriceEstimate, WhatsNew, Agenda, ShareDialog, AccountSecurity, StockCount and Appointment. Recipe's servings hint and EventRegistration's ticket message use them too.
- Sidebar's guide gives "side menu" as another of its names, so the docs' search and an agent looking for one find it.

## [21.2.0] - 2026-12-27

### Added

- SortableList, Kanban: with `dragFrom="item"`, a finger can drag a row or a card from anywhere on it. Held for a moment, it lifts and follows the finger. A swipe scrolls as before, and the handle still drags at once.
- Fixes from Gemini's audits, bug hunt and site reviews of 25 and 26 December.
  - TransferList takes `aria-invalid` as `invalid`. CascadeSelect and PeriodPicker are read-only with `aria-readonly`, and CascadeSelect closes with the reason `'blur'` when focus leaves it and doesn't call `onValueChange` for the value it already has. Select's read-only trigger lets Alt+key shortcuts through.
  - IconTile, Illustration, Loader and Avatar take a name from `aria-label` or `aria-labelledby`, and an empty or blank one hides them as decoration. Meter passes `aria-describedby` to its meter.
  - TreeView leaves Ctrl and ⌘ shortcuts to the browser (only Ctrl+A selects all, in a multi-select tree). Splitter and SortableList leave a key another handler already took.
  - VisuallyHidden no longer widens a right-to-left page at 320px.
  - Card's action, PageSection's content and DescriptionList stay inside a 320px screen at 200% zoom.
  - `theme.js`: after a crossfade that was slow to start (a slow phone, a long page), the next theme switch is made at once.
  - Guides say which props each component leaves out of the element or component it builds on.

### Changed

- Docs: every component's guide has the same sections in the same order, and "Usage" is now "How to use". Button, Badge, Table, Combobox, List, Chat and Menu are shorter, and ten more guides have an Anatomy.
- DateRangePicker, RangeCalendar: two months show as one on a screen under 640px, with its own arrows, where they were stacked with a pair of arrows each. The start's month shows first, and the heading opens the months and years.
- StatusTracker: every bar is a plain color as tall as the strip. Degraded is striped and down half as tall only in forced colors or when more contrast is asked for. The bars fade at once as the pointer moves along them.
- Carousel: the previous and next buttons are the medium size.
- Lightbox: on the first picture the previous arrow is gone, and on the last the next one, as in Carousel. They were shown disabled.
- Calendar, DatePicker, DateRangePicker, RangeCalendar, PeriodPicker: a day, month, shortcut or period keeps its fill while held down.
- Calendar, DatePicker, DateRangePicker: `presets` sit at the start of the days, on the left in English, where they were after them. On a narrow screen they stay under the days.
- DateRangePicker, RangeCalendar: the line that says the selected range takes less height.
- DateField: one hint under the boxes. A Field's `hint` takes the place of the order and example, where both showed. Without a hint, the order and example show as before.
- DatePicker, DateRangePicker, TimePicker, NumberInput: typed text that can't be used goes back to the last value with no line under the field. Screen readers still hear it, and `onInvalidInput` still says why.
- Docs: a component's page on the docs site is shorter: when to use it, its examples, its parts, what to do and not to do, its keys and its props. What you must do to use one is in the note above its example. The whole guide, with its tokens, stays in the package (`npx serupa-docs <Name>`).

### Deprecated

- `--calendar-day-bg-pressed` and `--period-picker-period-bg-pressed` go in 22.0.0. Set, they still color what's held until then. Delete them where you set them.
- `--input-rejected-color` goes in 22.0.0 and nothing uses it now. Delete it where you set it.

### Fixed

- Alert, ErrorBoundary: an outline button is solid, so the status color no longer shows through it in dark themes. `--alert-action-bg` sets it.
- Kanban: dragging a card into another column with a finger drops it there. The card was drawn again in the new column, and the browser stopped following the finger.
- Fixes from the second round of Gemini's reports of 26 December.
  - **One press, one send.** Two quick presses before the screen has answered the first now act once: AIChat's suggestions, Stop, Regenerate and Try again, Chat's Load earlier messages, Alert's ×, AuthCard's Sign in and Verify, CartSummary's Remove, CommentThread's Post reply, Save and Delete, and FileUpload's Remove.
  - **Nothing said for a screen that has gone.** An answer that comes after its component has left the page no longer speaks or calls back: CopyButton's Copied, AuthCard's onSignedIn, CartSummary's Check out, CommentThread's reply and save, EmptyNoAccess's request, and Checkout's order and promo code. A toast that confirms what was done still shows.
  - **A popover on a part of the page that goes inert closes.** A ContextualHelp, Menu or picker open on a Carousel slide closes when the carousel moves on without a click.
  - Carousel stays on the slide it moved back to when slides are taken away and put back. KeyboardShortcuts held shut with `open={false}` no longer opens once `open` is let go. ErrorBoundary keeps focus on its fallback when Try again breaks again.
  - At 320px: a Fab over a BottomNav keeps room for both, so a focused link isn't left under it; a heatmap's long row name is cut short rather than squeezing the cells to a pixel; EmptyState's words stay inside the screen in Safari.
  - Faq shows its search when it opens on one (`defaultQuery`), so that search can be cleared, and says nothing about matches when it has no questions. BottomNavLink draws no badge for `badge=""`. EmptyState offers a suggestion given twice once.
  - Quicker searches: CommandPalette builds a large group in one pass, MentionInput folds each name once rather than once a keystroke and doesn't lay out its caret copy again while typing after the @, and `highlightRanges` reads a text it can't match in one pass.
- ContextMenu opens on a long press on an iPhone and iPad too. Safari sends no `contextmenu` event for one, so it never opened there.
- A Menu opened by touch no longer shows its first item gray, as if it were chosen already. An item fills while it's held, and from the keyboard.
- DataGrid's cells take a double tap to edit, rather than zoom the page in Safari.
- FileUpload leaves out "Drag a file here" on a phone, where there's nothing to drag. A `title` of your own stays.
- Lightbox keeps its picture and arrows inside the dialog on a phone with large text.
- A Table with `pinStart` and `pinEnd` keeps only its first column in view on a 320px screen, or a wider phone with large text, where the two left almost no room for the columns between them.
- Counts in four more patterns use the page's digits and say the singular for one:
  - LeaveRequest's "too many days" message: "1 working day".
  - Dashboard's goal: "٣ of ٥ done" on an Arabic page.
  - CourseOverview's header: "1 lesson".
  - Recipe's progress: "0 of 1 step done".

## [21.1.0] - 2026-12-26

### Added

- ApiKeys: `onCreate` can return `{ secret, id }`, so a key revoked before `keys` lists it is revoked by your server's id; returning the secret alone works as before.
- Utilities: `placeholder-<color>` for every color role, such as `placeholder-fg-tertiary`. The names from before 21.0.0, such as `placeholder-text-muted`, still work, and `serupa-migrate` renames them.

### Fixed

- Three fixes for browsers other than the newest Chrome:
  - In Chrome 129 (the oldest Chrome supported), a menu, popover, dialog, slider, splitter or image cropper you click no longer shows the keyboard focus ring on what it moves focus to, and an icon button a menu gives focus back to no longer shows its tooltip. That Chrome ignores `focus({ focusVisible: false })`, so the element is marked `data-srp-quiet` until the next key or until it loses focus, and the ring styles leave it out. The next key brings the ring back, as in other browsers.
  - ButtonGroup: a disabled second button in a pair of primary buttons no longer draws the divider line beside the first one's edge where the browser lacks `background-clip: border-area`, as Chrome 129 does.
  - Field with `group`: the label sits 12px above the first control in Safari too, not 6px. The legend's whole space is now its own margin, so it no longer depends on whether the browser lays the legend out with the rest of the group.
- ApiKeys: a key made on the page is listed once when `keys` brings it, and Revoke sends the app's id.
- Appointment: a chosen time that the reloaded times mark as taken is no longer chosen, so Book asks for another time instead of sending the taken one again.
- Appointment, Booking: "Book another time" and "Book other dates" put focus on the form's first heading instead of dropping it on the page.
- TeamCalendar: a move that fails after a later move of the same event was saved no longer puts the event back where it was.
- TeamCalendar, EventRegistration: dates in the event dialog, the toasts and the event's details are in the Gregorian calendar with Latin digits in every locale, as the calendar shows them.
- LeaveRequest: dates and a note chosen while a request was sending are kept when it's sent, and two on one page each describe their calendar with their own problem.
- DataImport: Back waits while the rows are saving, and a file removed on the first step is no longer imported.
- ExpenseReport, JobApplication, FeedbackSurvey: the answer after sending says what was sent, not what changed while it was sending.
- RolePermissions: a role added to `roles` while the page is open shows its permissions and keeps them on Save, and a role taken away is no longer counted or saved.
- TeamMembers, Integrations: a role or connection changed on the page gives way to the one `members` or `apps` brings later, and a member removed for good shows again when added back.
- Messages: new `conversations` passed while the page is open show at once, keeping the open conversation, what's typed and the messages on their way.
- CartSummary: an item added to the cart again while its Undo is showing stays in the cart and in the order, and a coupon code typed while the last one was checked is kept.
- Donation, PriceEstimate, SendMoney, Invoice: amounts are rounded to the currency's own decimals, so yen and rupiah amounts have no cents, and what's sent is what's shown.
- CartSummary: the tax is rounded to the currency's own decimals, so dinar amounts keep their third decimal.
- SegmentedControl: the indicator stays under the selected segment when the page's direction changes after it shows.
- List: a list with `selectionMode` is a `<div>` grid of `<div>` rows, since a `<ul>` and its `<li>`s can't take those roles; the keyboard works as before.
- Kanban: a board with no cards is a Tab stop, so the keyboard can scroll a wide one.
- Table: with `layout="fixed"`, the select column holds its whole checkbox, clear of a sort button beside it.
- Dialog, Drawer: opening one works out the page's styles once rather than twice, so a big page opens it faster.
- Purge: CSS trimming works in Next.js. Name the plugin in `postcss.config.mjs`, `plugins: ['@diki-stwn/serupa-ds/purge']`, or with options, `[['@diki-stwn/serupa-ds/purge', { components: true }]]`. With Turbopack the plugin left the stylesheet whole, and with webpack Next.js refused it. A page's CSS goes from 1.1 MB to about 160 KB with `components: true`.
- Serupa-brand: the report names the shades the theme uses for the accent and the focus ring. It named a hover shade and a focus ring that no theme draws.
- Serupa-create: the new project's README names the package `@diki-stwn/serupa-ds`.
- Counts of one say the singular in nine patterns:
  - Booking: "Stay at least 1 night"
  - EventRegistration: "Choose 1 ticket"
  - OrderHistory: "1 order"
  - Leaderboard: "1 person", "1 point"
  - Quiz: "1 question"
  - Billing: "1 seat"
  - CourseOverview: "0 of 1 lesson"
  - StockCount: "The 1 count"
  - Transactions: "1 transaction"
  
  Billing's usage and Booking's minimum nights now use the page's digits. Checking a box in a TransferList with thousands of options no longer searches every option for each chosen value, so a check reads each option a few times instead of millions of times in all.

## [21.0.0] - 2026-12-26

### Added

- Tokens: the Apple-style colors that 21.0.0 moves every component onto, beside the names they replace.
  - Fills, all zinc-500 see-through so they suit any surface: `fill` (20% light, 52% dark: tracks and the pressed layer), `fill-secondary` (8%, 28%: the hover layer and quiet fills) `fill-tertiary` (4%, 16%: large quiet areas such as table headers) and `fill-quaternary` (white, 16%: fields and boxes).
  - Lines: `separator` (20%, 28%) and `border` (32%, 52%).
  - Text: `fg-tertiary` (zinc-900 at 52%, zinc-50 at 44%) for placeholders, hints and icons.
  - Brand: `accent`, `fg-accent` and `fg-on-accent`, each brand's own color as a fill, as text and edges, and the text on it.
  - Status fills: `danger`, `success`, `warning` and `info`.
  - 17 system colors, one per brand hue (`red` to `rose`), each a fill that white text (dark text on `yellow`) passes 4.5:1 on in both modes. Chart and the colored Badges will pick from them.
  - Every one has a "more contrast" value: lines, fills and secondary text a step stronger, colors a shade darker in light.
- Badge: the neutral subtle badge sits on the quiet `fill-tertiary`, as a table header does (it was `fill-secondary`), and every badge's label moves up half a pixel, so a lowercase label ("orange") is centered rather than sitting low.
- Utilities: the `border-subtle` and `border-strong` color classes (`border-border-strong`, `ring-border-subtle`…). `placeholder-border` reads `--border` and `placeholder-border-strong` `--border-strong`.

**Migration:** nothing to rename from 20.x: a field's `-border-hover` token is still there, now `--border-strong`. A hover fill you laid over a field of your own: darken its edge to `--border-strong` instead.
- ButtonGroup and SplitButton: the lines between attached buttons stay steady.
  - ButtonGroup: the line between attached outline buttons no longer darkens when one is hovered or held, and in dark themes it's no longer brighter than the group's outer edge. A hovered or held button's fill stays inside its border, and two neighbors draw their shared line once instead of twice. ToggleGroup and Toolbar groups get the same fix; an on toggle and a destructive button keep their colored edge all round.
  - ButtonGroup: a hovered primary button no longer comes in front of its neighbor, so the edge between two attached primary buttons stays in sight.
  - SplitButton: two primary halves now stand a 2px gap apart that shows the page behind (new token `--split-button-gap`), instead of a line drawn in their text color. `--split-button-divider` now defaults to 0; set it to draw the line again.
- Button: a primary (and destructive primary) button now darkens while held down: 76% of its fill, the rest black (new token `--button-fill-layer-pressed`), so pressing reads as pressed in, on a white page too. Hover still fades it to 88%.
- CommandPalette opens near the top of the window instead of in the middle, and stays there: on a phone it sits 16px from the top, so the keyboard coming up or going down no longer makes it jump, and the list getting shorter as people type doesn't move it either. On screens 640px wide and up it opens 96px down. New token: `--command-palette-offset`.
- Tokens: `--accent-subtle`, `--danger-subtle`, `--success-subtle`, `--warning-subtle` and `--info-subtle`, each its color at 8% in light and 20% in dark, laid over whatever is behind it.
- Fixes from the 23 and 24 December bug hunts and audits.
  - **A second press no longer sends twice.** In 32 patterns (SupportTicket, SettingsForm, TeamMembers, Donation, ContactForm, ApiKeys and the rest), a second click or Enter before the button shows it's busy used to call the handler again. Now it sends once.
  - **TreeView** takes `invalid`, which sets `aria-invalid` on the tree. A Field with an error passes it, as it does to every other control. Before, the Field's `invalid` reached the tree as an unknown attribute.
  - **Combobox:**
    - A required single Combobox with typed text that picked nothing (its options still loading) no longer passes the form's check.
    - A form reset keeps the default option's label after a later search.
    - An `onCreate` that returns a value already picked keeps it picked instead of removing it.
    - With `limit`, it says that more match even when every option shown is unavailable.
  - **StatusTracker:**
    - A day down never reads as 100% up.
    - With no days there's no summary.
    - `summary=""` or `{false}` leaves the line out.
    - Escape that hides a caption stops there.
    - The day pointed at wins over the focused one only while the pointer is on it.
  - **OfflineBanner:** a top and a bottom bar at once each keep their own room (`--srp-offline-banner-space-top` and `-bottom` replace `--srp-offline-banner-space`, which was internal).
  - **TruncatedText:**
    - It keeps measuring after `as` changes.
    - `mode="middle"` stays one line when the text has a line break.
  - **Other components:**
    - TimePicker: rejected text stops the form until it's fixed, and Enter on it keeps the list open.
    - Popover: controlled, it returns focus once it's closed.
    - Select: `readOnly` with `disabled` is just disabled.
    - Tabs: a panel with a hidden focusable child is still a tab stop.
    - TransferList: a double move moves once.
    - SortableList: a held item that's removed or disabled is let go.
    - TreeView: fixes to Shift+Arrow and quick double clicks.
    - Menu: unmounting mid-press removes its page listeners.
    - FormattedDate: only time parts on a day show the day in the medium style.
  - **Patterns:**
    - DataImport keeps the matched columns when the same file is read again.
    - Lists without bullets keep `role="list"`.
  - **Testing:** `menu().choose()` opens submenus in right-to-left pages.
- An option held down in TimePicker's, PhoneInput's, MentionInput's and Select's lists now fills one step past the highlight, as Combobox's and CascadeSelect's options and Menu's items already did, so a press shows before the list closes. Each has a new `--<name>-option-bg-pressed` token (`fill`). TableOfContents' rail panel takes `--table-of-contents-panel-shadow` and `--table-of-contents-panel-radius`, as every other floating panel does.
- Fix 18 bugs found by a bug hunt across components A to M:
  - AppShell: a `sidebar`, `footer` or `bottomNav` given as `false` or `''` (left out on a condition) draws no empty wrapper or footer landmark.
  - BottomNav: links inside a Fragment each get their own list item and column.
  - Card: with `href`, a CardHeader inside a Fragment still makes its title the link.
  - Avatar: initials follow the locale's capitals (Turkish "ilkay" is "İ"); `initials(name, locale)` takes the locale as an optional second argument.
  - Checkbox: a controlled indeterminate box keeps its dash when the parent turns a click down.
  - CommandPalette: a label with a word that starts with the query ranks above one that only has it inside a word, even when it also appears inside a word earlier.
  - ChatDivider: a date-only string ("2026-01-05") names that day west of UTC too.
  - DataGrid: keys in the no-rows `message` stay its own; Page Up on a header stays on the header; characters typed with AltGr start an edit.
  - FormattedDate: a range from a moment to a "yyyy-mm-dd" day ends on that day in any time zone; a range of days that ends at a moment ends on that moment's day in the `timeZone` given.
  - FormattedNumber: with `animate`, a currency symbol before the number isn't marked as changed when the number grows a digit.
  - HoverCard: a card disabled while open doesn't come back by itself when it's enabled again.
  - ImageCropper: pressing Zoom in or Zoom out to its limit moves focus to the other button instead of dropping it.
  - InlineEdit: disabled or made read-only mid-edit, the edit ends and doesn't reopen; with `editing` controlled, leaving the field saves again after an earlier save.
  - Menu: a `shortcut` given as keys gives aria-keyshortcuts the keys' real names ("Backspace", "Space").
- Link: the underline is softer at rest, 40% of the link's color, and on hover it takes the full color instead of thickening to 2px (Diki, 19 December 2026). It stays 1px throughout and fades with the text's color over `motion-hover`. A bare `<a href>` (base.css), TagGroup's "Show more", a linked Attachment name and ErrorSummary's links follow it.
  - Added (tokens): `--link-underline-soft` (0.4), how much of the link's color the resting underline takes; 1 keeps it the text's color.
  - Changed (tokens): `--link-thickness-hover` defaults to `decoration-1` (it was `decoration-2`). Set it to `var(--decoration-2)` to bring back the thicker hover.
- List takes `values`, every pickable row's value in order (the same list ListSelectAll takes). With `ListVirtualItems` and `selectionMode="multiple"`, Ctrl or Cmd+A then picks every row, not only those drawn, and a Shift run from a row scrolled out of view picks the rows between. Without it, nothing changes.
- Switch, Checkbox and Radio: an on switch, a checked box and a checked radio darken while held down, as the primary Button does: 76% of the fill, the rest black (new tokens `--switch-fill-layer-pressed`, `--checkbox-fill-layer-pressed`, `--radio-fill-layer-pressed`). They used to fade to 76% opacity, which looked lighter on a white page. Hover still fades to 88%.
- SegmentedControl: the selected segment's outline is now `border-subtle`, a fainter hairline than `border`, so the selection stands out by its raised surface and shadow. `--segmented-control-indicator-border` still overrides it; set it to `var(--border)` for the old outline.
- Selected and current items now sit on the accent tint (`accent-subtle`), as BottomNav's current item, a selected tag and the calendar's picks already did: a selected Table row, List item and TreeView row, and the current page in Sidebar and Navbar. Sidebar's and Navbar's current page also takes `fg-accent` text, as BottomNav's does; under the pointer it lays the hover fill over its tint. List has a new `--list-bg-selected` token (selected items used `--list-bg-hover` before); `--sidebar-item-bg-active-hover` and `--navbar-link-bg-active-hover` are now that hover layer (`fill-secondary`), not a solid `fill`.

### Changed

- Tokens: `fg-secondary` is zinc-900 at 76% in light and zinc-50 at 72% in dark (about zinc-600 and zinc-400 over the page; dark was zinc-300), so it holds 4.5:1 on the control fills too, and `fg-inverse` is zinc-50 in light (was white).
- Attachment: "Try again" is an icon button (a refresh icon) like the remove button beside it, named "Try again" with the file's name, shown in its tooltip and described by the error.
- **Breaking.** Edges have a three-step ramp, all `zinc-500`, beside `--separator` for dividers (Diki, 19 December 2026): `--border-subtle` (20% in light, 28% in dark) for a quiet edge at rest, `--border` (32% · 52%) for a field's or control's edge at rest, and `--border-strong` (48% · 72%) for an edge under the pointer. More contrast steps each one up, so `--border` is 3:1 on the page.
- **Breaking.** A field shows hover in its edge, not a fill: Input, Select, Textarea, CascadeSelect, PeriodPicker, PinInput and the fields built on Input (PhoneInput, SearchInput, NumberInput, PasswordInput, DatePicker, DateRangePicker, TimePicker, Combobox) darken from `--border` to `--border-strong` and lay no `--fill-secondary` over themselves. An invalid field keeps its `--danger` edge on hover. `--input-bg-hover`, `--select-bg-hover`, `--textarea-bg-hover`, `--cascade-select-bg-hover`, `--period-picker-bg-hover` and `--pin-input-bg-hover` are removed; `--input-border-hover` and the same for the others set the hover edge.
- Components: a card-style Checkbox or Radio rests on `--border-subtle` and darkens to `--border-strong` under the pointer. A Checkbox or Radio box held down darkens its edge to `--border-strong`, not `--fg-tertiary`. A ColorPicker swatch's hover ring is `--border-strong`.
- **Breaking.** The old brand and status color tokens are removed, with their utility classes: `--bg-brand`, `--bg-brand-hover`, `--bg-brand-pressed`, `--bg-brand-subtle` and its states, `--bg-selected` and its states, `--fg-brand` and its states, `--fg-on-brand`, `--fg-link-visited`, `--focus-ring`, `--border-brand`, `--fg-on-status`, and for each of success, warning, danger and info `--bg-<status>`, its hover, pressed, subtle and subtle hover, and `--border-<status>` (with `--border-danger-hover` and `-pressed`). Use `--accent`, `--accent-subtle`, `--fg-accent`, `--fg-on-accent`, the four status colors (`--success`…) and their tints (`--success-subtle`…).
- **Breaking.** A solid fill shows at 88% opacity on hover and 76% held down, as the token plan sets. That covers the primary and destructive Button, a checked Checkbox or Radio and a Switch that's on. The numbers are each component's own tokens (`--button-fill-hover`, `--button-fill-pressed`, and the same for Checkbox, Radio and Switch). White text on a blue fill is 4.2:1 on hover and 3.4:1 held down. Removed component tokens: `--button-primary-bg-hover`, `--button-primary-bg-pressed`, `--button-destructive-primary-bg-hover`, `--button-destructive-primary-bg-pressed`, `--button-secondary-text-hover`, `--button-secondary-text-pressed`, `--checkbox-bg-checked-hover`, `--checkbox-bg-checked-pressed`, `--radio-bg-checked-hover`, `--radio-bg-checked-pressed`, `--switch-track-checked-hover`, `--switch-track-checked-pressed`, `--link-text-hover`, `--attachment-link-hover`, `--tag-group-more-hover` and the five `--badge-<tone>-solid-hover`.
- Components: the focus ring is `--fg-accent` (was `--focus-ring`, a step lighter in light themes). A link keeps its color on hover and shows it with a thicker underline. A visited link keeps the link color. A clickable solid status or primary Badge darkens under the same black layer as the palette tones on hover. Solid status fills are the status colors (`green-700`, `amber-700`, `red-700`, `sky-700` in light), so white text on success and warning is 4.5:1 or more (was 3:1). An accent fill's 1px edge (a checked box, the selected day, a Progress fill and the rest) is the fill's own color, so Yellow Light's yellow 500 is 1.9:1 on white. Slider, Progress (bar and ring) and SegmentedControl tracks are `fill-secondary` with no border (Diki, 12 December 2026); `--progress-track-border` and `--segmented-control-border` are removed, and an invalid SegmentedControl draws its danger edge inside the track.
- Utilities: `outline-focus-ring` stays and reads the focus ring; inside `bg-accent`, `bg-danger` and `bg-bg-inverse` the ring takes the fill's text color, as before inside `bg-bg-brand` and `bg-bg-danger`. `placeholder-primary-hover` is removed.
- Serupa-brand: a brand theme sets `--accent`, `--accent-subtle` (the accent at 8% in light, 20% in dark), `--fg-accent` and `--fg-on-accent`.

**Migration:** run `npx serupa-migrate src --write`: 20.x's `surface-brand`, `text-brand`, `surface-<status>` and the rest now go straight to `--accent`, `--fg-accent`, `--success` and the rest, and `--border-<status>` to the status color. Where you read the names added earlier in 21.0.0, use `--accent` for `--bg-brand`, `--fg-accent` for `--fg-brand`, `--focus-ring` and `--fg-link-visited`, `--accent-subtle` for `--bg-brand-subtle` and `--bg-selected`, `white` for `--fg-on-status`, `--success` (and the other statuses) for `--bg-success` and `--border-success`, and `--accent` for `--border-brand`. Use `bg-accent` and `text-fg-accent` for `bg-bg-brand` and `text-fg-brand`. A hover or pressed color you set on a solid fill: set the component's `-fill-hover` or `-fill-pressed` opacity instead. Keep a status tint off `bg-sunken`: status text on it is about 4.3:1 there.
- **Breaking.** The system colors are brighter, the same palette step in light and dark (Diki, 13 December 2026): `red` and `danger` are `red-600`, `orange` `orange-600`, `amber` and `warning` `amber-500`, `yellow` `yellow-400`, `lime` `lime-500`, `green` and `success` `green-600`, `emerald` `emerald-500`, `teal` `teal-500`, `cyan` `cyan-500`, `sky` and `info` `sky-500`, `fuchsia` `fuchsia-600`, `pink` `pink-500` and `rose` `rose-600`. `blue`, `indigo`, `violet` and `purple` are unchanged.
- **Breaking.** Each of those 13 brands fills with its new system color in light and dark (`accent`). The text on it stays white (`fg-on-accent`; `yellow-950` on yellow). On orange, amber, lime, green, emerald, teal, cyan, sky and pink, and on the solid success, warning and info fills, white is under 4.5:1 (2:1 to 3.6:1), an accepted exception like Apple's filled buttons. With more contrast the brand fills are darker and white passes; success and warning stay the same.
- **Breaking.** In light mode the amber, lime, emerald, teal, cyan and sky brand fills, and the amber `warning` and sky `info` fills (a Meter or Progress in warning, an info icon), are under 3:1 on white, as Yellow Light's already was (WCAG 1.4.11). A checked box or a Switch that is on still shows its state by its mark or its thumb.
- **Breaking.** Chart's series are now blue, red, fuchsia, green, indigo, orange, violet and pink, the ten system colors that are 3:1 on white in the order that keeps neighbors furthest apart. The diverging heatmap goes from orange to blue.
- **Migration:** nothing to rename. Check any custom text you set on `--accent`, `--success` or `--warning` against the brighter fills, and any chart you colored by series number.
- Button: an outline button's edge now reads `border-subtle`, the token for a quiet edge at rest, instead of `separator`. Both have the same value, so nothing looks different. `--button-outline-border` is still the way to override it; in the design-tool tokens its entry is renamed from `button.color.outline-separator` to `button.color.outline-border-subtle` to match.
- **Breaking.** All 24 chart color tokens are removed: `--chart-grid`, `--chart-axis`, `--chart-label`, `--chart-gap`, `--chart-seq-1` to `--chart-seq-5`, `--chart-div-1` to `--chart-div-7` and the series colors `--chart-1` to `--chart-8`. Chart's series now cycle through eight system colors, as Apple's charts do: `--blue`, `--red`, `--fuchsia`, `--green`, `--indigo`, `--orange`, `--violet` and `--pink`, set by Chart's `--chart-series-1` to `-8`. A chart's grid lines are now `--separator`, its zero line, baseline and cursor `--border`, its labels and legend `--fg-secondary`, and the gap between marks the page, `--bg`. A heatmap shades a system color by opacity: low to high is `--blue` at 20%, 40%, 60%, 80% and 100%, and either side of a midpoint is `--orange` below and `--blue` above at 40%, 60% and 100%, with `--fill-secondary` in the middle.
- **Breaking.** Chart's `--chart-cell-seq-1` to `-5` and `--chart-cell-div-1` to `-7` are removed. Set `--chart-sequential`, `--chart-diverging-low`, `--chart-diverging-middle` and `--chart-diverging-high` for the colors, and `--chart-shade-1` to `-5` (0.2 to 1) for the shades. `--chart-area-opacity` sets how much of its color an area shows (0.2). Sparkline's area is now its line color at `--sparkline-area-opacity` (0.2), and `--sparkline-line` and `--sparkline-area` default to `blue`.
- **Migration:** `serupa-migrate` renames `--chart-grid`, `--chart-axis`, `--chart-label` and `--chart-gap` to their replacements, points `--chart-1` to `--chart-8` at their system colors, and points each ramp step at its color with a note that gives its opacity. Replace a `--chart-cell-seq-N` or `--chart-cell-div-N` override with the scale's color and shade.
- **Breaking.** An unchecked Checkbox or Radio shows hover as a field does (Diki, 19 December 2026): its edge darkens to `--border-strong` (`--checkbox-border-hover`, `--radio-border-hover`) and no gray fill is laid over it, on hover or held down. An invalid one keeps its `--danger` edge. A checked one is unchanged: its fill at 88% on hover and 76% held down. Held down it keeps that edge, so `--checkbox-bg-pressed`, `--checkbox-border-pressed`, `--radio-bg-pressed` and `--radio-border-pressed` are removed.

**Migration:** remove any `--checkbox-bg-pressed`, `--checkbox-border-pressed`, `--radio-bg-pressed` or `--radio-border-pressed` you set. `--checkbox-border-hover` and `--radio-border-hover` set the hover edge, as in 20.x.
- **Breaking.** The color tokens are a smaller set named for their job: `bg-` for a fill, `fg-` for text and icons, `border-` for an edge. `--surface` is `--bg-raised`, `--surface-raised` `--bg-overlay`, `--background` `--bg`, `--surface-sunken` `--bg-sunken`, `--surface-secondary` `--bg-neutral`, `--surface-highlight` `--bg-overlay-hover`, `--text` `--fg`, `--text-muted` `--fg-muted`, `--text-brand` `--fg-brand`, `--text-danger` `--fg-danger`, `--field` and `--field-raised` `--bg-control`, `--field-border` `--border-control`, `--field-border-invalid` `--border-danger`, `--track` `--bg-control-sunken` (translucent: black at 10% in light, white at 20% in dark; solid zinc-200 and zinc-700 with more contrast, so text on it keeps 4.5:1), `--border-picture` `--picture-edge`, and 70 more. The four `--text-on-<status>` are one `--fg-on-status` (white), `--field-placeholder` and `--text-disabled` are `--fg-muted`, and the read-only, disabled and raised field tokens join `--bg-control-disabled` and `--border-control`. The old names and their utility classes are removed, with no deprecated alias (`.changeset/old-token-names-removed.md` lists the 31 outside the surface and field names). The names 20.0.0 deprecated are removed, and so is `--surface-highlight-indicator` with the 2px bar it colored (it matched the highlight by default; with more contrast a 2px bar stays, in `--fg`).
- **Breaking.** New: `--bg-overlay` with `-hover` and `-pressed`, for what floats above the page (Menu, Popover, the picker lists, Dialog, Drawer, Toast, Tour); `--bg-control` with `-hover`, `-pressed` and `-disabled`; `--bg-selected` with `-hover` and `-pressed`, for a selected item, apart from the `--bg-brand-subtle` tint; `--fg-brand-pressed`; `--border-control` with `-hover` and `-pressed`; `--border-danger-hover` and `-pressed`; and `--bg-success-pressed`, `--bg-warning-pressed` and `--bg-info-pressed`.
- **Breaking.** The surfaces are four steps. The page (`--bg`) is white in light and zinc-950 in dark; cards, panels and bars (`--bg-raised`) are white and zinc-900; overlays (`--bg-overlay`) white and zinc-800; and recessed areas (`--bg-sunken`) zinc-50 and black. In light a card's border and the overlay's shadow carry the lift. An elevated Card uses the overlay level in dark (zinc-800), a step above an outline card, since a shadow barely shows on a near-black page.
- **Breaking.** Fields and controls are translucent, so they adapt to the surface they are on. `--bg-control` is white in light and white at 5% in dark (hover and held black at 4% and 8% in light, white at 8% and 12% in dark; disabled and read-only black at 4%, white at 3%). `--border-control` is black at 15% in light and white at 15% in dark (25% on hover, 35% held), soft in both modes, a deliberate exception to WCAG 1.4.11's 3:1 (1.36:1 or more in light, 1.5:1 or more in dark); more contrast keeps a solid zinc-700 / zinc-300 edge. The secondary, outline and destructive secondary and outline Buttons fill with `--bg-control`, and a button inside a field (a stepper, a clear or show-password button, a picker's button) with `--bg-control-hover` and `-pressed`. Slider's thumb draws the control fill over the surface behind it, so it stays opaque. Indigo Dark's `--fg-brand` is indigo 300 (hover 200, held 100), so it keeps 4.5:1 on a field in a dark overlay.
- **Breaking.** Some values move. Status borders are strong, the fill's shade in light and a step lighter in dark (`--border-danger` red-600 / red-500), so they reach 3:1. `--bg-success-hover` and `--bg-warning-hover` are a step darker, and success and warning fills take white text (3.3:1 and 3.2:1 at rest, a deliberate exception; 4.5:1 from hover on). `--border-brand` is the brand fill's shade (a darker edge in Yellow Light), and the secondary Button's border no longer changes on hover. `--bg-brand-subtle-pressed` is brand 800 in Red, Orange, Pink and Rose Dark too, with the new `--fg-brand-pressed` on it.
- **Breaking.** Component edges that borrowed a text or fill token read the border token of the same color (Badge's outline borders, the secondary and destructive secondary Button's border, the checked Checkbox and Radio card, ColorPicker's and Tour's ring, Kanban, TagGroup, ToggleButton, FileUpload, Slider's thumb, Stepper's warning, ErrorSummary, Chat, Attachment, SignaturePad), and selected states read `--bg-selected`. Input's text action fills with `--bg-brand-subtle-hover` and `-pressed`, as the secondary Button does. Removed component tokens: `--button-secondary-border-hover`, `--popover-field-bg`, `--popover-field-placeholder`, `--dialog-field-bg`, `--dialog-field-placeholder`, `--drawer-field-bg`, `--drawer-field-placeholder`, `--card-field-bg-elevated` and `--card-field-placeholder-elevated` (a field reads `--bg-control` wherever it is). New: `--button-secondary-text-pressed`.
- **Breaking.** The 55 `--surface-*` and `--field-*` color tokens are removed in 21.0.0, with their utility classes (`bg-surface-raised`, `border-field-border`, `placeholder-field`): no deprecated alias is left. `npx serupa-migrate src --write` renames each one in your CSS, token references and classes:

  | Old | New |
  | --- | --- |
  | `--field` | `--bg-control` |
  | `--field-border` | `--border-control` |
  | `--field-border-disabled` | `--border-control` |
  | `--field-border-hover` | `--border-control-hover` |
  | `--field-border-invalid` | `--border-danger` |
  | `--field-border-invalid-hover` | `--border-danger-hover` |
  | `--field-border-invalid-pressed` | `--border-danger-pressed` |
  | `--field-border-pressed` | `--border-control-pressed` |
  | `--field-border-raised` | `--border-control` |
  | `--field-border-raised-disabled` | `--border-control` |
  | `--field-border-raised-hover` | `--border-control-hover` |
  | `--field-border-raised-pressed` | `--border-control-pressed` |
  | `--field-disabled` | `--bg-control-disabled` |
  | `--field-placeholder` | `--fg-muted` |
  | `--field-raised` | `--bg-control` |
  | `--field-raised-disabled` | `--bg-control-disabled` |
  | `--field-raised-placeholder` | `--fg-muted` |
  | `--field-raised-readonly` | `--bg-control-disabled` |
  | `--field-readonly` | `--bg-control-disabled` |
  | `--surface` | `--bg-raised` |
  | `--surface-brand` | `--bg-brand` |
  | `--surface-brand-hover` | `--bg-brand-hover` |
  | `--surface-brand-pressed` | `--bg-brand-pressed` |
  | `--surface-brand-subtle` | `--bg-brand-subtle` |
  | `--surface-brand-subtle-hover` | `--bg-brand-subtle-hover` |
  | `--surface-brand-subtle-pressed` | `--bg-brand-subtle-pressed` |
  | `--surface-danger` | `--bg-danger` |
  | `--surface-danger-hover` | `--bg-danger-hover` |
  | `--surface-danger-pressed` | `--bg-danger-pressed` |
  | `--surface-danger-subtle` | `--bg-danger-subtle` |
  | `--surface-danger-subtle-hover` | `--bg-danger-subtle-hover` |
  | `--surface-disabled` | `--bg-disabled` |
  | `--surface-highlight` | `--bg-overlay-hover` |
  | `--surface-hover` | `--bg-raised-hover` |
  | `--surface-info` | `--bg-info` |
  | `--surface-info-hover` | `--bg-info-hover` |
  | `--surface-info-subtle` | `--bg-info-subtle` |
  | `--surface-info-subtle-hover` | `--bg-info-subtle-hover` |
  | `--surface-inverse` | `--bg-inverse` |
  | `--surface-pressed` | `--bg-raised-pressed` |
  | `--surface-raised` | `--bg-overlay` |
  | `--surface-raised-hover` | `--bg-overlay-hover` |
  | `--surface-raised-pressed` | `--bg-overlay-pressed` |
  | `--surface-secondary` | `--bg-neutral` |
  | `--surface-secondary-hover` | `--bg-neutral-hover` |
  | `--surface-secondary-pressed` | `--bg-neutral-pressed` |
  | `--surface-success` | `--bg-success` |
  | `--surface-success-hover` | `--bg-success-hover` |
  | `--surface-success-subtle` | `--bg-success-subtle` |
  | `--surface-success-subtle-hover` | `--bg-success-subtle-hover` |
  | `--surface-sunken` | `--bg-sunken` |
  | `--surface-warning` | `--bg-warning` |
  | `--surface-warning-hover` | `--bg-warning-hover` |
  | `--surface-warning-subtle` | `--bg-warning-subtle` |
  | `--surface-warning-subtle-hover` | `--bg-warning-subtle-hover` |

**Migration:** run `npx serupa-migrate src --write` (`token-names-bg-fg-border`): it renames each old token where it's read, where a theme of your own sets it, as `{color.<name>}`, and as a utility class in a class list. Seven names went two ways, and it lists each place it renamed one so you can check it: `--control` is `--bg-sunken` (a track) or `--bg-control` (a drop zone or field); `--surface-brand-subtle` and its states are `--bg-brand-subtle` (a tint) or `--bg-selected` (a selected item); `--text-brand` and its hover are `--fg-brand` (text) or `--border-brand` (an edge). Set a removed component token's value on `--bg-control` or `--fg-muted` in that scope instead.
- Components: disabled looks the same everywhere. A disabled control sits on `--fill-secondary` (was `--bg-disabled`, `--bg-control-disabled` or `--bg-sunken`) and its text and icons are `--fg-tertiary` (was `--fg-muted`), with no fade. Being translucent, one disabled fill reads on the page, a card or a menu. 47 component tokens in 33 components. A ToggleButton that is on and disabled sits on the stronger `--fill`, so it still reads as on next to an off one. A few components that fade with opacity (ColorPicker, ImageCropper, SignaturePad, Select options) follow in 21.0.0.
- **Breaking.** Components no longer use `--fg-muted`. Text a person reads (descriptions, hints, captions, times, counts, headers, the Select, CascadeSelect, PeriodPicker and InlineEdit placeholders, the + of a key combination, breadcrumb separators) takes `--fg-secondary`, which is see-through and keeps 4.5:1 on every surface, a hovered, selected or pressed row included. Native input and textarea placeholders, chevrons, field icons, grips, handles and other marks that aren't text take `--fg-tertiary` (3:1 or more). 151 component tokens in 90 components; the patterns' `text-fg-muted` classes are now `text-fg-secondary`. In your own CSS, use `--fg-secondary` for text and `--fg-tertiary` for placeholders and icons.
- **Breaking.** Removed five component tokens that made gray text darker on a shaded row, since `--fg-secondary` adapts on its own: `--list-text-muted-shaded`, `--table-text-muted-shaded`, `--card-text-muted-pressed`, `--stepper-indicator-text-shaded` and `--inline-edit-text-muted-shaded`. Delete any override of them.

**Migration:** if you set `--fg-muted` in a scope to recolor a component's gray text, set `--fg-secondary` (text) or `--fg-tertiary` (icons and placeholders) instead, and delete overrides of the five removed tokens. In your own markup, use `text-fg-secondary` for text and `text-fg-tertiary` for icons.
- Components: hover and pressed on 30 components (Menu, Menubar, List, Select, Combobox, CascadeSelect, CommandPalette, MentionInput, PhoneInput, TimePicker, PeriodPicker, Calendar, Tabs, TagGroup, TreeView, Sidebar, Navbar, BottomNav, Pagination, Accordion, Button's outline and ghost, ToggleButton, FilterBar, InlineEdit, Kanban, SortableList, and the rows in Card, Dialog, Drawer and Popover) are now `--fill-secondary` and `--fill`: zinc-500 at 8% and 20% in light, 28% and 52% in dark. Being translucent, one hover reads the same on the page, a card, a dialog or a menu, so a row no longer needs a hover color per surface. Pressed is a clear step past hover.
- Components: every component's brand fill, brand text and text on the brand fill now reads `--accent`, `--fg-accent` and `--fg-on-accent`, and the info fills read `--info`. These hold the same values as `--bg-brand`, `--fg-brand`, `--fg-on-brand` and `--bg-info`, so nothing looks different. A component token you set still wins.
- Tokens: `tint`, `fg-tint` and `fg-on-tint`, added earlier in 21.0.0, are now `accent`, `fg-accent` and `fg-on-accent`, as CSS's `accent-color` and SwiftUI's `accentColor` name it. "Tint" also means a lighter mix of a color, which the docs use for subtle fills. **Migration:** read `--accent`, `--fg-accent` and `--fg-on-accent` (and the `bg-accent`, `text-fg-accent` and other utility classes) where you used the `tint` names; `serupa-migrate` does not need to, since 20.x never had them.
- Components: every component edge and divider reads the translucent lines. Dividers, card, menu and panel hairlines and the picture edge (`--border`, `--border-raised`, `--picture-edge`) are `--separator`, zinc-500 at 20% in light and 28% in dark. Field and control edges, outline Badges and tags, Kbd and blockquote bars (`--border-control`, `--border-strong`) are `--border`, 32% and 52%. One line now shows the same on the page, a card or a menu, where a solid zinc line vanished inside a dark menu. 132 component tokens in 77 components; a field's hover edge is unchanged until 21.0.0.
- Tokens: `--border` with more contrast is 76% in light and 88% in dark, 3:1 on the page, as `--border-control` was.
- Components: subtle fills and selected states read them: selection and the brand tint are `--accent-subtle`, and the status tints `--danger-subtle` and the rest. That covers Alert, ErrorSummary, IconTile, Timeline, Stepper's warning step, Highlight, EventCalendar's events, Calendar's range, DataGrid's selected cell, TagGroup, CascadeSelect, ToggleButton when on, BottomNav's current item, FileUpload's drop zone, Kanban's held handle, MentionInput's mentions, CodeBlock's marked lines, Chat's own bubbles, Table's action bar, Input's text action, Menu's danger item, and the hover fill of Button's secondary, outline and ghost variants. Held down, those and an on ToggleButton lay `--fill-secondary` over it, as every neutral item does, so a state is always a layer. One subtle fill now reads the same on the page, a card or a menu. Each component reads them through its own tokens, so `--alert-bg-danger` and the rest still take any color.
- Components: an Alert's success, warning and danger icon is its tone's text color (`--fg-success` and the rest), as the info icon already was, so it keeps 3:1 on the subtle fill.
- Components: a link in an info, success, warning or danger Alert is the message's color, underlined (`--alert-link`, `--fg`). The brand color fell under 4.5:1 on a tint in blue and yellow light.
- The controls that still had the faint `border-subtle` edge at rest now have `border` (zinc-500 at 32% in light and 52% in dark, up from 20% and 28%), the edge every other control and field has. That covers outline Button and outline ToggleGroup, and card-style Checkbox and Radio. SegmentedControl's selected segment keeps `border-subtle`. Their component tokens keep their names (`--button-outline-border`, `--checkbox-card-border`, `--radio-card-border`); only the defaults change. In the design-tool tokens, Button's `outline-border-subtle` entry is now `outline-border`. Disabled outline buttons keep `border-subtle`.
- **Breaking.** Changed (CopyButton): it hugs the label it shows, so "Copied" no longer sits in a button as wide as a longer label such as "Copy the API key". Its width changes when the label does, so leave room beside it rather than counting on one width.

**Migration:** nothing to change in code. In a tight row, leave room beside a CopyButton rather than counting on one width.
- **Breaking (Kanban).** The column a card would land in has no edge of its own while you drag: the dashed slot already shows the place. `--kanban-target-border` is removed.
- **Breaking (StatusTracker).** Point at a day, or reach it with the keyboard, and the other bars fade (`--status-tracker-fade`, 0.3); a day with no data darkens instead, or lightens in dark mode (`--status-tracker-none-shown`). The dark outline on hover is gone, and `--status-tracker-ring-hover` with it. The focus ring is 1px and tight against the bar.
- **Breaking (Table).** The shade beside a pinned column reads clearly: a 1px line and a 4px fade as strong as the shadow under a sticky header, over every row without a break (`--table-pin-line`, `--table-pin-shade`, `--table-pin-shade-width`, `--table-pin-shade-color`). They replace `--table-pin-shadow-scrolled`.
- Timeline: an icon marker is filled in its color with a white icon, in place of a tint.
- Checkbox, Radio: a checked card has a 1px `--fg-accent` border and an `--accent-subtle` fill (`--checkbox-card-bg-checked`, `--radio-card-bg-checked`), in place of a 2px border. A disabled card has a fainter edge, and a neutral fill when checked.
- Calendar, DatePicker, DateRangePicker: shortcuts look like outline toggles, and the one the value matches has brand text and edge (`--calendar-preset-*`). Only the first of two shortcuts for the same days lights up. Days of another month are `--fg-tertiary`.
- DataGrid, EventCalendar: the lines between cells and between days are `--border-subtle`, as Table's.
- Carousel, Lightbox: the previous and next buttons are outline Buttons.
- TagGroup, Reviews, WhatsNew: "Show more" is as big as the text. TagGroup's is a link Button, underlined on hover. Under a list of reviews or releases it's an outline Button.

**Migration:** delete `--kanban-target-border` and `--status-tracker-ring-hover` where you set them. Where you set `--table-pin-shadow-scrolled`, set `--table-pin-shade` (a number from 0 to 1) for a darker or lighter shade, and `--table-pin-line` for the line. A `--calendar-range-bg` you set no longer colors a pressed shortcut: set `--calendar-preset-bg-active`.
- **Breaking (DateField).** The words Day, Month and Year over the boxes are gone. Each box shows what it takes (DD, MM, YYYY) and a line under them says the order and gives an example, "Day, month, year. For example, 27 03 2007", in all the languages. Screen readers still hear Day, Month and Year. The boxes are 8px apart (were 16px). `--date-field-label`, `--date-field-label-size` and `--date-field-label-gap` are removed.
- **Breaking (SortableList, Kanban).** Clicking elsewhere or pressing Tab drops a row or card you're moving with the keyboard where it stands. It used to go back. Escape still puts it back.
- **Breaking (List, Table).** An Avatar keeps its color on a selected, hovered or striped row. `--list-avatar-bg-shaded` and `--table-avatar-bg-shaded` are removed.
- **Breaking (Button).** An outline or secondary Button stays solid under the pointer and when held: its hover and pressed colors (`--button-outline-bg-hover`, `--button-secondary-bg-hover` and the others) are laid over its background, so nothing behind it shows through. The arrows of Carousel, Image's × and QRCode's Refresh are solid too (`--carousel-arrow-bg`, `--image-remove-bg`, `--qr-code-refresh-bg`).
- **Breaking (FieldList).** The list's error shows under its legend, not under the rows. Errors, the hint and the limit are 12px, as a Field's.
- New (FieldList): an `errors` entry can name the field, `{ number: "Enter a number with its area code" }`. `errorFor("number")` gives it to that Field, so it shows under it. Words alone are still about the whole row.
- New (SortableList, Kanban): `dragFrom="item"` lets a mouse drag the whole row or card. The default, `"handle"`, is as before. On touch the handle is always what moves it.
- A tinted item's tint gets stronger under the pointer and again when held. It never turns gray. This covers Sidebar, Navbar, BottomNav, TreeView, List, Table, TagGroup, Calendar, CascadeSelect, and Checkbox and Radio cards.
- Select, Combobox, TimePicker, TimeZonePicker, PhoneInput: the chosen option is tinted, as well as checked (`--<name>-option-bg-selected`).
- CascadeSelect: the tint shows the chosen path until you pick another, and gray shows where you are. The columns have Combobox's padding. Options have no focus outline.
- An open Menubar item and FilterBar chip have `--fill-secondary`. A disabled ToggleButton has it when on, and only its outline when off.
- Every placeholder is `--fg-tertiary`: Select, CascadeSelect, PeriodPicker, InlineEdit and CommandPalette now match Input.
- Table: every row of a striped table answers the pointer. The name of a row that's a link is in the brand color, underlined under the pointer (`--table-link`, `--table-link-on-tint`). The action bar's count is regular weight. The line you drag to resize a column is 1px and as tall as the text (`--table-resize-height`), and turns blue at 2px in focus.
- ShowMore: the button sits at the end of the last line, in the text's size and weight.
- ErrorSummary: 14px text in an Alert's soft border, with a bullet for each error when there are several (`--error-summary-border-strength`).
- ErrorBoundary, Toast: the button is an `outline` one, in a neutral color that doesn't clash with the tint.
- Calendar, DatePicker, DateRangePicker, RangeCalendar: the line beside the shortcuts is as tall as the calendar, a line stands above "Selected range" (`--range-calendar-status-border`), and the focus ring stands off the day.
- EventCalendar: day names are 12px, and days of other months are `--fg-tertiary` (`--event-calendar-outside`).
- **Breaking (Slider).** `size="lg"` is a thick track, 24px with a 28px thumb (was 8px and 24px). The thumb is white with a hairline edge and a small shadow, in place of a ring in the brand color. `--slider-thumb-under` and `--slider-text-disabled` are removed.
- Slider: the track is as wide as the slider, and at either end the thumb's edge meets the track's, so the label, the track and the hint line up. Marks are dots, at both ends too (`--slider-mark-size`). A disabled slider is one light gray, thumb and all.
- **Breaking (Calendar).** `monthYearPicker` is removed, with `--calendar-menu-border`, `--calendar-menu-bg` and the `month` and `year` labels. The heading already opens the year's months, and from there twelve years.
- **Breaking (ToggleButton, ToggleGroup, Switch, SegmentedControl).** Held down, they keep their color: no third color flashes between off and on. Switch's thumb still stretches, and a held segment's text still darkens. `--toggle-button-bg-pressed-held`, `--toggle-button-text-pressed-held`, `--switch-track-pressed`, `--switch-fill-pressed`, `--switch-fill-layer-pressed`, `--segmented-control-wash-pressed` and `--segmented-control-layer-pressed` are removed.
- The grays are lighter in light themes. `--fill` is `zinc-500` at 16% and `--fill-secondary` at 8%. Dark themes are as before.
- Select, Combobox, CascadeSelect, TimePicker, TimeZonePicker, PhoneInput, MentionInput: option rows are 4px apart, so a chosen row and the one under the pointer don't run together. MentionInput's list is up to 288px tall (was 240px), so five people still show at once.
- DateField: leaving the Day or Month box with one digit in it writes it in two, 1 as 01. The value is the same.
- DateField: the message takes the place of the line with the order and example. In a Field it's the Field's error, in the hint's place too. `details.problem` is about the first box that's wrong, as the message is, and `details.parts` lists every wrong box: for 12, 31 and no year, `"not-a-date"` with `["month", "year"]` (was `"missing-year"` with `["year"]`).
- CascadeSelect: the line between columns is `--border-subtle`.
- SignaturePad: the line to sign on is a divider's, `--separator`.
- **Breaking.** Changed (Field): an error takes the hint's place instead of showing under it, so an invalid field has one message under the control, not the hint and then the error. The control's `aria-describedby` names the error alone while it shows, and the hint comes back once the error is gone. This reaches every control in a Field (Input, PasswordInput, Textarea, Select, Combobox, the pickers, RadioGroup and the rest), the browser's own constraint messages and FormErrors messages included. "Checking…" takes the hint's place too, while it shows; a warning still shows under the hint.
- **Breaking.** Changed (FieldList): the list's `error` takes its `hint`'s place the same way.

**Migration:** nothing to rename. Read each error your forms pass next to its field's hint, and make the error say again what the hint asked for, since the hint is hidden while it shows: with the hint "12 characters or more", write "Use 12 characters or more", not "Too short". For a control with `pattern`, give it a `title` with the format, which the browser adds to its message.
- **Breaking.** FileUpload's drop area keeps its fill while held down (Diki, 19 December 2026): no `--fill` layer is laid over it, so `--file-upload-zone-bg-pressed` is removed. Under the pointer, its edge still darkens to `--border-strong`.

**Migration:** remove any `--file-upload-zone-bg-pressed` you set.
- Image: the remove button is an outline button (a filled circle with an edge) rather than secondary's gray fill, so it reads on any picture.
- Kanban: the card being moved carries one focus ring around the whole card with its handle's own ring hidden, as SortableList's rows do (`--kanban-card-border-active` is `focus-ring`, was `border-brand`, and is now the ring's color rather than the card's border).
- Kanban, SortableList: the focus ring around a picked-up card or row sits on its edge, in place of its border, so there's one line around it rather than a ring around a border. Once picked up, a Kanban card can be dragged from anywhere on it, not only by its handle, by touch too.
- **Breaking.** Meter's track has no edge, and `--meter-track-border` is removed. The edge was the track's own translucent `fill` drawn again over it, so it showed as a darker ring. The track is now the plain `fill` layer, the same as Progress's and Slider's.
- **Migration:** remove any `--meter-track-border` you set. To outline a meter, give `.srp-meter__track` your own `box-shadow`.
- **Breaking.** The neutral state, control and border color tokens are removed, with their utility classes: `--bg-hover`, `--bg-pressed`, `--bg-disabled`, `--bg-raised-hover`, `--bg-raised-pressed`, `--bg-control` and its hover, pressed and disabled, `--bg-control-sunken` and its hover and pressed, `--bg-neutral` and its hover and pressed, `--border-raised`, `--border-control` and its hover and pressed, and `--picture-edge`. Use the four fills, the divider and the edges: `--fill` (tracks and the pressed layer), `--fill-secondary` (the hover layer, quiet fills and a disabled control), `--fill-tertiary` (a large quiet area), `--fill-quaternary` (fields and boxes, white in light), `--separator` (dividers, hairlines, the picture edge) and `--border-subtle`, `--border` and `--border-strong` (edges: quiet, at rest and under the pointer). `--border` and `--border-strong` keep their names with a new job: 20.x's `--border`, a divider's weight, is `--separator`, and its `--border-strong`, a field's edge, is `--border`.
- **Breaking.** A state is a layer, as the token plan sets: hover lays `--fill-secondary` over the item and held down lays `--fill`. Switch's off track and AvatarGroup's "+N" now show hover as that layer over their fill, not as a darker edge. A field (Input, Select, Textarea, PinInput, PeriodPicker, CascadeSelect), the Checkbox and Radio box and FileUpload's drop zone still show hover in their edge, which darkens to `--border-strong` (`--input-border-hover` and the same for the others). `--switch-track-hover`, `--switch-track-pressed`, `--avatar-group-more-bg-hover` and `--avatar-group-more-bg-pressed` are now the layer laid over the fill.
- **Breaking.** The 17 divider tokens that pointed a surface's inner lines at a raised-surface line are removed, since one `--separator` now shows on every surface: `--card-divider-elevated`, `--cascade-select-panel-divider`, `--combobox-listbox-divider`, `--date-picker-popup-divider`, `--dialog-divider`, `--drawer-divider`, `--hover-card-divider`, `--mention-input-listbox-divider`, `--menu-divider`, `--navbar-menu-divider`, `--period-picker-panel-divider`, `--popover-divider`, `--select-picker-divider`, `--table-of-contents-panel-divider`, `--time-picker-list-divider`, `--toast-divider` and `--tour-divider`. Set `--separator` in that scope instead.
- Components: Navbar's current link under the pointer is `--fill`, a step past its rest. A Carousel dot under the pointer is `--fg-tertiary`.
- Serupa-brand: a brand theme's field checks read `--fill-quaternary`.

**Migration:** run `npx serupa-migrate src --from 20 --write` (`--from 20` renames `--border` and `--border-strong`, which 21.0.0 gives a new job; without it they are left): 20.x's `--border`, `--border-raised` and `--picture-edge` become `--separator`, and `--border-strong` and `--border-control` `--border`, and `--border-control-hover` `--border-strong`, with the utility classes (`border-border` is `border-separator`). Where you read names added earlier in 21.0.0: `--fill-secondary` for `--bg-hover`, `--bg-raised-hover`, `--bg-control-hover`, `--bg-neutral`, `--bg-disabled` and `--bg-control-disabled`; `--fill` for `--bg-pressed`, `--bg-raised-pressed`, `--bg-control-pressed`, `--bg-neutral-hover`, `--bg-neutral-pressed` and `--bg-control-sunken` with its states; `--fill-quaternary` for `--bg-control`; `--border-strong` for `--border-control-pressed`. A hover you drew as a darker color over a fill of your own: lay `--fill-secondary` over it instead (`background-image: linear-gradient(var(--fill-secondary) 0 0)`). A field's, Checkbox's and Radio's `-border-hover` stays.
- **Breaking.** The 31 old color token names 21.0.0 would have kept as deprecated aliases until 22.0.0 are removed, with their utility classes (`text-text-muted`, `bg-control`). Every value is the same under its new name:

  | Old | New |
  | --- | --- |
  | `--background` | `--bg` |
  | `--border-disabled` | `--border` |
  | `--border-picture` | `--separator` |
  | `--control` | `--bg-sunken` |
  | `--control-disabled` | `--fill-secondary` |
  | `--control-hover` | `--fill-secondary` |
  | `--control-pressed` | `--fill` |
  | `--control-raised` | `--bg-sunken` |
  | `--control-raised-disabled` | `--fill-secondary` |
  | `--control-raised-hover` | `--fill-secondary` |
  | `--control-raised-pressed` | `--fill` |
  | `--text` | `--fg` |
  | `--text-brand` | `--fg-accent` |
  | `--text-brand-hover` | `--fg-accent` |
  | `--text-danger` | `--fg-danger` |
  | `--text-disabled` | `--fg-muted` |
  | `--text-info` | `--fg-info` |
  | `--text-inverse` | `--fg-inverse` |
  | `--text-link-visited` | `--fg-accent` |
  | `--text-muted` | `--fg-muted` |
  | `--text-on-brand` | `--fg-on-accent` |
  | `--text-on-danger` | `--white` |
  | `--text-on-info` | `--white` |
  | `--text-on-success` | `--white` |
  | `--text-on-warning` | `--white` |
  | `--text-secondary` | `--fg-secondary` |
  | `--text-success` | `--fg-success` |
  | `--text-warning` | `--fg-warning` |
  | `--track` | `--fill` |
  | `--track-hover` | `--fill` |
  | `--track-pressed` | `--fill` |

- **Breaking.** `--sidebar-item-bg-active-hover` and `--navbar-link-bg-active-hover` are removed. Nothing is laid over the current page's item under the pointer any more, so they had no effect.

**Migration:** run `npx serupa-migrate src --write` (`token-names-bg-fg-border`): it renames each old color name where it's read, where a theme of your own sets it, and as a utility class. Remove the two component tokens if you set them.
- **Breaking.** `--bg-overlay`, `--bg-overlay-hover` and `--bg-overlay-pressed` are removed, with their utility classes (`bg-bg-overlay` and the rest). Menus, popovers, listboxes, dialogs, drawers and toasts sit on `--bg-raised`, the surface cards use: white in light, `zinc-900` in dark (was `zinc-800` for what floats). What floats is told apart by its `border-raised` edge and its shadow. With more contrast, `--bg-raised` is `zinc-800` in dark, hover `zinc-700` and pressed `zinc-600`. An elevated Card and a scrolled sticky Navbar lift by their shadow alone in dark.
- Tokens: with more contrast in dark, `--fg-tertiary` is white at 72% (was 64%) and `--border` zinc-400 at 72% (was zinc-500 at 88%), so a disabled label keeps 4.5:1 and a field's edge 3:1 on the zinc-800 card.
- Components: text selection reads `--accent-subtle` (was `--bg-selected`).

**Migration:** run `npx serupa-migrate src --write`: it now renames `--surface-raised` and its states to `--bg-raised` and its states. Where you read `--bg-overlay` (added earlier in 21.0.0), read `--bg-raised`, and use `bg-bg-raised` for `bg-bg-overlay`. A surface of your own that relied on floating surfaces being lighter in dark needs a `border-raised` edge or a shadow.
- **Breaking.** The 25 opacity tokens are removed: `--opacity-0` to `--opacity-100`, `--opacity-disabled`, and `--opacity-state-hover`, `-pressed` and `-dragged`. The `opacity-*` utility classes stay, now holding their numbers, and `state-layer` lays the text color at 8%, 12% and 16% as before. A share a component uses lives in its own tokens, as a number.
- **Breaking.** Eighteen component tokens that took a percentage now take a number from 0 to 1: `--skeleton-fill` (0.1), `--skeleton-shine` (0.05), `--alert-border-strength` (0.3), `--badge-subtle-border` (0.2), `--badge-hover-layer` (0.1), `--badge-active-layer` (0.15), `--badge-state-text` (0.3), `--button-group-divider` (0.75), `--split-button-divider` (0.4), `--card-layer-pressed`, `--stepper-layer-pressed` and `--segmented-control-layer-pressed` (0.1), `--loader-track-opacity` (0.2), `--loader-dots-dim` (0.25), `--loader-label-dim` (0.65), `--qr-code-faded` (0.1), `--watermark-opacity` (0.05) and `--image-cropper-grid-opacity` (0.6).
- New component tokens hold the shares that read a shared token before: `--switch-spinner-track` and `--switch-breathe-opacity`, `--loader-breathe-opacity`, `--progress-breathe-opacity`, `--button-ink-layer-hover`, `-layer-pressed`, `-text-disabled` and `-border-disabled` (a Button on a photo or a colored band), the `-disabled-opacity` of ColorPicker, SignaturePad and ImageCropper, `--select-option-disabled-opacity`, `--divider-ink-line`, `--image-shine-strength` and `--image-dim-strength`, `--event-calendar-event-layer-hover` and `-pressed`, `--input-action-text-layer-pressed` and `--badge-remove-opacity`.
- A Button on a photo or a colored band (`onDark`, `onLight`) now shows its solid fill at 88% on hover and 76% held (`--button-fill-hover`, `--button-fill-pressed`), as every solid fill does, rather than 85% and 75%.
- **Migration:** `serupa-migrate` turns `var(--opacity-50)` into `50%`, `--opacity-disabled` into `50%`, and the state opacities into `8%`, `12%` and `16%`, and it turns a percentage set on one of the eighteen component tokens into a number (`--skeleton-fill: 20%` becomes `0.2`).
- **Breaking (Illustration).** The six pictures are redrawn as shaded pixel drawings, in tones of the theme's accent: an open box, a page under a lens, a computer that broke, a cloud and an unplugged cable, a padlock with its key, and a rosette. `sm` is 80px wide (was 96) and `lg` 240px (was 224), so a dot is always whole pixels. The new Illustration page under Foundations says how the style works and how to add a picture.
- **Breaking (Illustration tokens).** `--illustration-accent` now colors the whole drawing, and its outline, shadows and lights are mixed from it. `--illustration-line` and `--illustration-fill` are removed. New: `--illustration-paper`, `--illustration-shadow`, `--illustration-red`, `--illustration-yellow` and `--illustration-green`.
- Patterns and blocks: the demo pictures of ProductPage, SavedItems, WriteReview, Recipe, ProductCompare and GiftCard are pixel drawings too. `serupa-add` writes them in a file next to the pattern, such as `productPagePictures.ts`; delete it once you pass your own.
- **Breaking.** Changed (SegmentedControl): the track is `--bg-control-sunken`, the same translucent sunken fill as Switch's and Slider's (black at 10% in light, white at 20% in dark; it was `--bg-sunken`). In a dark theme the selected segment is the new `--segmented-control-indicator-dark` (`--bg-neutral-pressed`, solid zinc-500), since the control fill barely showed on the darker track; in light it stays white.
- SegmentedControl: the other segments' labels are `--fg-secondary` (were `--fg-muted`), so they keep 4.5:1 on the sunken track on any surface.
- StatusTracker: a day without data is the light `bg-control-sunken` fill that Switch's track has, not an outline, which disappeared on a thin bar. `--status-tracker-none` is now that fill (was `border-strong`, an outline color).
- **Breaking.** Removed (Switch): the on track's edge and its token, `--switch-track-edge-checked`. The track is its fill alone, on or off, at rest, on hover and held, so a hovered or held on track no longer shows a lighter ring. In Yellow Light the on fill is under 3:1 on the page, as the light gray off track is in every theme: the thumb's place says on or off.
- **Breaking.** Changed (Switch): invalid draws its 2px danger edge around the outside of the track instead of inside it, so the track keeps its whole fill.
- The off track is `--bg-control-sunken`, a translucent sunken control fill (black at 10%, 18% and 35% at rest, hover and held in light; white at 20%, 25% and 36% in dark), so it sits a step into any surface. Held is one step past hover, as the on track's is. Slider, SegmentedControl, Meter and Progress use the same fill. `--bg-track` and its states, new in this release, are replaced by it; the deprecated `--track` names point to it.

**Migration:** if you set `--switch-track-edge-checked`, remove it; nothing reads it now.
- Components: Table and DataGrid headers read `--fill-tertiary`, laid over the table's own background: zinc-50 on white in light, one step lighter than the table in dark (was `--bg-sunken`, black in dark). A sticky header stays opaque as rows scroll under it.
- Components: small fills inside a surface read `--fill-tertiary` instead of the solid `--bg-sunken`, so they stay one step off a card or a menu as well as the page: Kbd, inline code in Prose, CodeBlock and the neutral Alert. A link in a neutral Alert is now the message's color, underlined, as in the other tones.
- Table: a striped table shades every other row with `fill-tertiary`, the header's fill, a step under the hover shade (new token `--table-row-bg-striped`). Hover and selected rows stay `fill-secondary`.
- EventCalendar: the dashed outline round the hours a drag is choosing has its own token, `--event-calendar-slot-border` (`fg-accent`). It read `--event-calendar-focus-ring`, so recoloring the focus ring recolored it too; set both to keep them matched.
- StatusTracker: the ring round the day under the pointer has its own token, `--status-tracker-ring-hover` (`fg`). It read `--status-tracker-text`, the caption's color.
- Button: a disabled button's edge reads `border-subtle`, the token for a quiet edge, instead of `separator`, the one for dividers. Both have the same value, so nothing looks different.
- Type roles: the roles now follow one ladder of 12, 14, 16, 18, 24, 30 and 36px, with names that say what each is for. Migration: rename the classes and the `--text-type-*` tokens as below.

  | Before | After | Change |
  | --- | --- | --- |
  | `type-display` | `type-display` | 36px on 40px, bold (was 48px on 52px, 600) |
  | `type-heading-1` | `type-title-1` | same values |
  | `type-heading-2` | `type-title-2` | same values |
  | `type-heading-3` | `type-title-3` | 18px on 28px (was 20px) |
  | `type-heading-4` | `type-title-3` | same values |
  | `type-title` | `type-title-4` | same values |
  | `type-body` | `type-body-large` | 16px on 26px (was 24px) |
  | `type-body-sm` | `type-body` | same values |
  | new | `type-headline` | 14px on 20px, 600: a row title or a label that leads |

  `type-caption`, `type-label`, `type-overline` and `type-code` are unchanged.
- Heading: levels 3 to 6 step down to match the roles. Level 3 is 18px (was 20px), level 4 is 16px (was 18px), level 5 is 14px (was 16px) and level 6 is 12px (was 14px). Levels 1 and 2 are unchanged. To keep the old size on one heading, pass `size`, for example `<Heading level={3} size="xl">`.
- **Breaking.** 102 tokens no component or utility class read are removed. Their utility classes went in 17.0.0. They are all of `--brightness-*`, `--contrast-*`, `--saturate-*`, `--hue-rotate-*`, `--drop-shadow-*`, `--perspective-*`, `--rotate-*`, `--skew-*`, `--zoom-*`, `--columns-*`, `--inset-shadow-*`, `--text-shadow-*` and `--tab-*`; `--blur-sm` to `--blur-3xl`; and `--scale-105`, `-125`, `-150` and `-200`. `--blur-xs` and the `--scale-*` steps components use stay.

**Migration:** run `npx serupa-migrate src --write` (`unused-scales-removed`): it writes the value each token held in its place, so `rotate: var(--rotate-45)` becomes `rotate: 45deg`. In a design tool or a native app that reads `design-tokens/`, write the value too.
- Watermark: the mark's letters are bold and 24px (`--watermark-font-size` is `text-2xl`, was `text-lg`), so it shows more clearly. It stays at 5% so muted text over it keeps 4.5:1.

### Fixed

- Alert: a secondary action button sits on the surface behind the alert (`--alert-action-bg`, `bg-raised`) instead of the status tint, with the brand tint over it on hover (`--alert-action-bg-hover`), so its brand-colored label keeps 4.5:1 on the brighter success and warning tints in dark.
- Alert: the close × sits as far in from the end edge as the icon is from the start, and level with the first line. It was 5px further in and 2px low.
- Fixes from the later audits of 19 December:
  - Form: resetting a form inside a portal (a Dialog's) leaves the outer form's messages alone, and a reset stops a check of the old values from showing its message after it.
  - Checkout: a promo code checked while the order was placed doesn't change the placed order; Apply waits while the order is placed; an applied code takes focus to its Remove button.
  - ContextualHelp: an `aria-label` you give names the panel.
  - Input: a disabled Input disables its actions, even one given `disabled={false}`.
  - ScrollArea, and every box that uses its check: content clipped along an axis that can't scroll no longer makes the box a focusable region. With `orientation="both"`, `fade` covers the top and bottom edges (documented).
  - BottomNav: a badge over its max is described by the full count ("120", not "99+ 120"), and the list keeps its list role in Safari.
  - MaskedValue: `start` and `end` count characters people see, so a flag or an accented letter is never cut.
  - ApiKeys: a key created after its dialog closed doesn't show its secret in the next dialog.
  - Arabic: "copy code" uses the same word for code as the rest of the pack, zero is written in the digits the other numbers use, and the Kanban announcements use the Arabic comma.
  - FieldList: its guide says to use a Table or DataGrid past a few dozen rows.
- Fixes from the 19 December audit, and one DateField bug from the bug hunt of the same day:
  - DataGrid: pasting no text (a picture, or empty text) over a range no longer empties its cells. Tab while editing goes on from a row's last cell to the next row's first, and Shift+Tab from a row's first cell to the row above's last, as the README says. The grid's last cell keeps focus there. With no rows and a `message`, `aria-rowcount` counts the message's row.
  - Kanban: a board disabled while a card is being moved puts the card back. Clicking another card's handle while one is being moved by keyboard cancels the move instead of dropping the card.
  - EventCalendar: Shift and an arrow that move an event into another month turn the page only once the app has moved the event there, so a move that `onEventMove` turns down keeps the month.
  - DateField: a form reset takes away the invalid marks that a failed submit or a blur left. A letter typed in a box, which is dropped, no longer calls `onValueChange`.
  - TableOfContents (`variant="rail"`): Escape on one of its links hides the panel and goes no further, so a Dialog or Drawer around it stays open. A panel shown by the mouse while focus is elsewhere hides on Escape too (WCAG 1.4.13).
  - TaskBoard (pattern): the over-limit line writes its numbers in the page's locale.
- CascadeSelect, PeriodPicker: Ctrl or Meta with Arrow Down or Arrow Up is left to the browser (Alt+Arrow Down still opens, as a combobox's), and inside a disabled fieldset the button looks disabled.
- CascadeSelect: a form reset takes away the required marking; closing a controlled one puts focus back on its button; reopening focuses the column that holds the value; keys with Alt, Ctrl or Meta are left to the browser; Arrow Up from the top wraps to the last enabled option; Escape on the Back button closes the panel; the panel takes its name from `aria-labelledby` when given; a disabled button looks disabled.
- CommandPalette: typing a new search starts again from the first command; keys with a modifier are left to the browser; a search with only disabled matches says "0 commands" instead of nothing; long descriptions wrap instead of being cut off.
- MentionInput: names with accents, digits, `_` or `-` are matched while typing; Shift, Alt, Ctrl or Meta with the arrows, Enter or Tab no longer picks a suggestion; a click inside the field no longer closes the list.
- Menubar: a disabled item is never opened on arrival or kept open; Shift+Tab from an open menu goes back to its bar item.
- PeriodPicker: opening focuses the selected period (or the current one); a form reset takes away the required marking, and after the unit changes it goes back to the default in the new unit; closing a controlled one puts focus back on its button.
- TransferList, SignaturePad: a form reset takes away the required marking.
- Menu, MentionInput: an open list is never wider than a narrow screen.
- FilterBar: at 320px with text at 200%, a filter's editor fits inside its popover.
- ImageCropper: a new `aspect` on a loaded picture calls `onCropChange` with the reshaped crop; with `maxZoom` 1 the zoom slider is off, as both buttons are; a picture that can't be loaded is said in a status.
- SignaturePad: a stroke still drawing as the pad turns disabled or read-only is dropped, not signed; a typed name too long for the box is set smaller, on the pad and in the signature's SVG, so all of it shows.
- SplitButton: disabled, its menu stays closed, whatever `open` or `defaultOpen` say, and one open as it turns disabled closes.
- EventCalendar: unmounted in the middle of a drag, a release moves nothing and Escape is left alone; a day that doesn't exist ("2025-02-30") shows nowhere instead of rolling over, and year 50 stays 50; `maxPerDay={Infinity}` shows every event.
- FilterBar: a filter or field taken away while its editor is open doesn't open its editor by itself when it comes back; a date before year 100 reads as itself, not 19xx; a date range written end first reads in order.
- MentionInput: typing on after Arrow Down makes the best match active again; `mentionsIn` doesn't find a mention inside an email-like word; picking a mention just before punctuation keeps it, with no space before it; turned disabled or read-only while open, the list closes and stays closed.
- TagGroup: `label=""` counts as no label, so `aria-label` names the grid; with `selectionMode="none"` no tag looks selected; Space, Enter, Delete and Backspace are left to the page when tags can't be picked or removed; a disabled tag among removable ones has an empty second cell, so every row has as many.
- TimeZonePicker: an IANA name typed or pasted with underscores ("America/New_York") finds its zone; an `at` that isn't a real date is read as now instead of leaving every zone out.
- TeamCalendar pattern: no "no accessible name" warning on a first render; `draftProblems` turns down a day that doesn't exist.
- Chart: hovered and then switched to the table, Escape is left to the page instead of being caught for a tip that no longer shows.
- Chat: scrolled up, a log that drops its oldest message as it adds one still shows "1 new message"; `ChatApproval` answered after the reader moved on leaves focus where they put it; `ChatComposer` puts its draft back on `form.reset()`; `ChatCitation` with a relative `href` names the site it's on rather than "localhost".
- Table: Narrower or Wider pressed to the column's limit moves focus to the next button in the panel instead of dropping it to the page; `TableActionBar`'s slow "Select all" leaves focus where the reader moved it; `TableColumnsMenu` counts a required column as shown, so the last optional one can still be hidden.
- TagGroup: focus moves on and "Design removed" is said once the tag has left `items`, so an app that asks first, or waits on a server, keeps the tag and focus on it until then.
- Tour: from a step whose element scrolled out of view to a step in the middle, the middle one shows; taken off the page while open, it gives focus back to what opened it; a page that writes its steps inline no longer scrolls back to the same step's element on every render.
- Menu: a trigger that is `aria-disabled` (a loading Button, or one disabled with a reason, so also a loading FabMenu) no longer opens its menu with a click or the arrow keys.
- Menu: with `open` controlled, Escape and a pick move focus back to the button only once the menu has closed, so an app that keeps it open keeps focus in it.
- Kanban: a card picked up by keyboard and then removed by the app no longer leaves the board stuck mid-move, with no other card able to drag.
- Kanban: Tab after moving a picked-up card to another column puts it back and moves on from its own column, not from where it was shown.
- DataGrid: an edit whose cell goes away (a filter leaves no rows, editing turned off) ends, instead of freezing the grid and coming back with the old text.
- DataGrid: Ctrl+A moves focus to the active cell, so the focused cell is the Tab stop.
- Combobox: clearing with × while the list is open loads the options for an empty search again, with `loadOptions`.
- Combobox: emptying a controlled field and leaving it shows the value's label again when the app keeps its value.
- DateRangePicker: with two months, Next or Previous reaching `max` or `min` hands focus to the arrow the other month shows, not to the page.
- DatePicker, DateRangePicker: opening again while the popup is still fading out moves focus into the calendar; a form reset takes away the note about text that wasn't accepted.
- DatePicker, DateRangePicker, Calendar: a year before 1000 is written with four digits (03/31/0050), so it reads back as the same year, and the arrows move between such days.
- PhoneInput: in the country search, Alt, Ctrl or ⌘ with an arrow key is left to the browser.
- Form: with `summary={false}`, a failed submit whose first problem is in a closed accordion item or tab opens it and focuses the field.
- Watermark: the mark shows on a server-rendered page whose Content Security Policy blocks style attributes.
- FieldList: a `reorderable` list with no rows draws no empty list and no extra gap.
- Skeleton: the `label` prop's documented default is 'Loading…', as it is.
- AvatarGroup: the gap between overlapping avatars is now cut out rather than painted as a 2px ring, so it shows whatever is behind the group, on any surface. In dark mode the rings no longer look doubled on a box that doesn't set `--surface-behind`, and in light mode the gap no longer vanishes. `--avatar-group-ring` still fills the gap with a color when you set it.
- Fixes from the bug hunt of 19 December:
  - **SendMoney** never shows a receipt for money it didn't send. A recipient who leaves the list while their transfer is on review now takes it back to the form. The receipt keeps the name and amount it was sent with, and Send is handed to the Button as a promise, so a second press while it sends does nothing.
  - **ShareDialog** invites the people once when Add is pressed twice, and tells the app of each removal once when Done is pressed twice.
  - **ShowMore**: two presses before it redraws open it and close it again, rather than opening it twice. Opened from the start (`defaultExpanded`), text that fits shows no Show less. Show less on text a wider box now fits removes the button and puts focus on the text, not on the page.
  - **SplitButton**: once a `defaultOpen` menu has been closed, turning the SplitButton off and on again leaves it closed. One that was disabled from the start still opens once it's enabled.
  - **TableOfContents**: once Escape has hidden the rail's panel under the mouse, tabbing into the rail shows the panel again. That Escape is now marked as handled (`preventDefault`), so a listener further out doesn't act on it too. An empty `title` (`''` or `false`) is now treated as no title: no empty heading, and no label pointing at one.
- Fixes from the second bug hunt of 19 December:
  - Form: a draft never keeps a card field whose `autoComplete` has a section or billing prefix (`section-billing cc-number`). A reset stops the draft about to be saved, and `onSubmit` that resets the form leaves it clean. The summary stays while the schema's messages show, whatever `setErrors` or `message` say. With two failed forms, the title keeps "Error:" until both are fixed. A new `draft` key loads that key's draft.
  - FieldList: quick clicks never pass `max` or `min`; Add skips a disabled field; controlled, a change the app turns down leaves each row its own fields.
  - Chat: a reply with `own`, `author` and `hideAuthor` names the author; `thinking` with `false` or `[]` says "Thinking…"; the "new messages" button goes once they're gone; a quick second send sends nothing; a failed "Load earlier messages", a version the app didn't switch to and an approval left pending move or say nothing later.
  - Table: `aria-rowcount` counts a foot row added later; a column at its limit reports no width change; a row link finds its cell inside a fragment; "Select all" moves focus only from the bar.
  - Patterns: JobApplication sends once on a double click and its summary drops a fixed link; Messages sends a retry once and clears the message box for another person.
- Fixes from the 19 December bug hunt:
  - Booking (pattern): two quick clicks on Reserve send one booking, not two. A stay across two separate bookings names each booked night or run ("Nov 12, 2026 and Nov 26, 2026"), not the open nights between them.
  - RangeCalendar: a start that `min`, `max` or `isDateDisabled` rules out after it was picked is dropped, so the next day picked is a new start rather than the end of a range that starts on a day that can't be picked. Tabbing out of the days mid-pick takes the preview away, as moving the pointer out does.
  - ImageCropper: `defaultCrop` applies to the first picture only, so coming back to the first `src` starts centered. A new `src`, or `disabled`, in the middle of a drag ends it, and the thirds go. An arrow against the edge or a zoom key at its limit no longer calls `onCropChange` with the same crop.
  - Tour: Escape on the page, or Android's Back, ends a centered step as it ends an anchored one. A step whose `content` is an empty string has no empty text for the panel to be described by.
  - SignaturePad: a space typed before or after the name no longer calls `onValueChange`, since the signature is the trimmed name.
- ButtonGroup, ToggleGroup and SplitButton: the rounded corners of attached outline and disabled buttons keep an even border all the way round the curve again, rather than looking cut off, and neither a faint shadow nor a hairline of the page shows beside the line between two of them, at any pixel density. In Firefox, which can't yet clip a background to a border's shape, a hovered or held button's own lines darken a little, as a lone outline button's do.
- Button: a secondary button held down no longer turns gray after its tinted hover. Its held fill now lays `accent-subtle` over the hover tint again, a deeper step of the same color; destructive secondary, outline and ghost do the same with `danger-subtle`. The `--button-…-bg-pressed` tokens keep their names; only their defaults change, from `fill-secondary` to the tint.
- Calendar, DatePicker: in the month and year pickers each month or year is a day tall, with space between the rows, rather than a tall cell stretched to fill the calendar's height. The calendar still keeps its height, so it doesn't jump.
- Calendar: today is set apart by its color alone, in the days and in the month and year pickers: the dot under it is gone. It keeps `aria-current="date"`, and forced colors underline it.
- Card: holding a link card no longer zooms a phone's whole page out. While pressed, its press area reached a twelfth past each edge even at full size, so a card at the page's edge made the page wider and the phone browser shrank everything to fit. It now reaches past the edge only by as much as `--card-press-scale` shrinks the card, and not at all by default.
- Carousel: the dots follow a swipe or a drag while it moves, as quickly as they follow the previous and next buttons, instead of waiting for the scroll to come to rest. The index, and `onIndexChange`, still change once the scroll settles.
- CascadeSelect: the chosen path is a tinted fill alone, without the blue bar at its start, as in menus and lists. The bar still shows with more contrast.
- The package's `CHANGELOG.md` holds the current major's releases, with a link to the whole history on GitHub, so an install no longer carries every release since 1.0.
- Chat: a long conversation stays quick. Messages and dividers out of view are no longer styled or laid out until they scroll near (`content-visibility: auto`), so adding a message to 1,000 takes about 50 ms instead of 150 ms, and the log opens in half the time. Every message stays in the page, for find in page and screen readers.
- Checkbox, Radio: on a touch screen a tap no longer flashes a gray fill and a darker edge before the tick, which read as a glitch and made the box seem to shrink. With a mouse, the held colors still step past hover.
- Combobox mounts in one render again: it starts with its options' labels rather than filling them in a second render, so its stories mount about a fifth faster, as before it built with the React Compiler.
- CommandPalette: its commands are drawn when it first opens, not hidden in the page from the start, so a page with hundreds of commands starts faster on a phone. A test that reads the commands has to open the palette first.
- CommandPalette: a × after the search ("Clear search", in every language pack) empties it once something is typed and puts focus back in the field. And when it opens on a search the app keeps (its `query` prop, such as the last search), the whole search is now selected, as Spotlight does: typing replaces it at once, while Enter and the arrow keys still use it and → puts the caret after it. Before, the caret sat after the search, so a new search meant deleting the old one first.
- Tokens: in more contrast, `--accent` now takes `--bg-brand`'s deeper shade, so `--fg-on-accent` keeps 7:1 on it (it was 3:1 in dark).
- Components: the edge between two attached primary buttons in a ButtonGroup is their text color at 75% (`--button-group-divider`), up from 40%, which was about 2:1 on the fill. It now keeps 3:1 in every theme.
- CopyButton: on a primary button, destructive or not, the "Copied" check and the "Couldn't copy" icon take the button's text color. They were success green and danger red on the brand or danger fill, under 3:1 (about 1:1 in Blue Light).
- DatePicker, DateRangePicker: the popup no longer opens empty and fills in a moment later the first time. The calendar is still a chunk of its own, but it's fetched as soon as the pointer is over the field or focus is in it, and a press opens the popup once the calendar is there.
- DataGrid: a column keeps its width while you edit a cell, and fits the new text once it's saved.
- Table: in a fixed layout, the button that opens a row's details is square again.

**Migration:** delete `--date-field-label`, `--date-field-label-size`, `--date-field-label-gap`, `--list-avatar-bg-shaded` and `--table-avatar-bg-shaded` where you set them, and take the order and the example out of a DateField's hint. If a see-through `--button-outline-bg-hover` or `--button-secondary-bg-hover` of yours now looks too strong, lower its opacity: it's laid over the button's background. In tests, find a DateField's boxes by role and name ("Day"), not by a `<label>`.
- DateField: only the box the message is about is marked. A right day turned red when the month was wrong, and the month didn't.

**Migration:** a `size="lg"` Slider that should stay thin sets `--slider-track-height-lg: 8px` and `--slider-thumb-size-lg: 24px`. Drop `monthYearPicker` from a Calendar, and `month` and `year` from your labels. Delete the removed tokens where you set them. To put the brand ring back on a Slider's thumb, set `--slider-thumb-border: var(--accent)` and `--slider-thumb-border-width: 2px`. A Slider's track no longer has room beside it: take away a margin you added to line it up.
- Calendar, RangeCalendar: in a box narrower than seven full days, such as a card on a phone, the days shrink to fit rather than running past its edge. With shortcuts on a phone, the header is as wide as the days again.
- ButtonGroup: joined toggles keep the group's size as they turn on and off.
- Card: on a phone, a `between` footer stays on one row, with Back at the start and the next step at the end.
- DataGrid, EventCalendar, Prose: each line of a table is drawn once. Safari drew the shared ones twice, so they looked darker.
- Attachment, FileUpload: Try again and Remove stand together, with the gap before the pair.
- CascadeSelect: the Back chevron is 16px, as the options' own.
- Prose: a table column marked `align="right"` or `align="center"` keeps it, so amounts line up.
- Button: a `link` Button is underlined while it's held, so a press shows on a touch screen, ShowMore's toggle included.
- CascadeSelect, Combobox and TimePicker given both `disabled` and `readOnly` now show and announce only as disabled, as every other control already does.
- An empty title or label (`''` or `false`) now counts as none, as it already did in Popover, Chart, Sidebar and TableOfContents:
  - **ErrorSummary**'s heading says how many problems there are, rather than being an empty heading.
  - **KeyboardShortcuts** and **NotificationCenter** keep their own titles ("Keyboard shortcuts", "Notifications"), so their dialog has a name.
  - **ContextualHelp**'s panel is named after its button, rather than having no name.
  - **Menu**'s `MenuGroup` isn't named by an empty label.
  - **Timeline**'s `TimelineItem` draws no empty title line.
- Field: with `group`, the label sits 12px above the first checkbox or radio instead of 6px, so it doesn't read cramped against boxes that stand 12px or more apart (`--field-group-label-gap`). In a Field, "checking…" takes the hint's place while it shows, as an error does.
- A Field's label and error now reach every part of the controls drawn as a group:
  - **DateRangePicker**: the Field's label now names the range's group ("Stay"). Before, the start field's own name ("Start date") hid the label, so no one heard it. Its own `aria-label` or `aria-labelledby` still wins.
  - **DateField**, **SignaturePad**, **TransferList** and **CheckboxGroup**: each part marked invalid now points at the message that says why (`aria-errormessage`). Before, only the group knew the message, and a group can't carry it.
- Small numbers and fades that didn't match the rest of their component.
  - Tabs: a closable tab's × now fades its fill in on hover at `motion-hover`, as the tab and IconButton do, and changes at once when pressed. Before, it changed at once on hover.
  - Calendar: the month title and the heading button show the year in tabular figures, as the days and periods do, so the heading keeps the same width as you page.
  - PhoneInput: the dialling code in the country button uses tabular figures, as the country code and the button already do.
- FileUpload: the drop area's background is `fill-tertiary` (was `fill`), a lighter, quieter fill. Under the pointer the fill no longer changes: the dashed edge darkens to `--border-strong` (`--file-upload-zone-border-hover`, as in 20.x). While files are dragged over it, the edge stays dashed (it turned solid before), in the accent color.
- FileUpload: the drop area has the sunken control fill (`bg-control-sunken`), a place to drop into, and its hint is in `fg-secondary` to keep 4.5:1 on it. Invalid, its outline stays dashed, in the danger color.
- FilterBar: on a phone a chip's editor opens next to it, as on a wider screen, instead of as a sheet from the bottom. A chip with nothing chosen yet keeps no fill while hovered, held or open: its dashed edge marks it.
- Fixes from Gemini's second round of 24 December reports, with each repeating kind of bug fixed in every control and pattern that had it:
  - **Required fields no longer send empty.** NumberInput, DatePicker and PhoneInput now stop a form instead of sending nothing, as TimePicker already did. That covers NumberInput or DatePicker text that isn't a value, and a PhoneInput holding only a calling code being typed ("+", "+4"). In NumberInput, Enter on text that isn't a number puts the previous number back and says why, as leaving the field does. The note under the field clears on a form reset, or when the app sets a new value.
  - **Disabled wins over read-only.** A control that is both disabled and read-only now shows and says only disabled, with no `data-readonly`, no read-only class and no `aria-readonly`. This applies to Checkbox, CheckboxGroup, ColorPicker, DatePicker, DateRangePicker, Input, NumberInput, PasswordInput, PeriodPicker, PhoneInput, PinInput, Radio, RadioGroup, SearchInput, SegmentedControl, SignaturePad, Slider, Switch and Textarea.
  - **Quick presses count every press.** Two presses before the next render now step, page or toggle twice: NumberInput's + and −, Pagination's arrows, Lightbox's arrows and keys, StatusTracker's arrows, SegmentedControl's arrows, `useSteps().back()`, and PasswordInput's show button. ToggleButton and Sidebar groups now turn on and off again. A controlled value is still the app's until it renders it.
  - **One send at a time** in the patterns. A second press before the first answer sends nothing in NotificationCenter's "Clear all", TeamCalendar's Delete, HelpCenter, Poll, SignUp (both Create account and Send a new code) and EmailPreferences. An add that finishes after the form was closed and opened again leaves the new form open (TeamCalendar, TaskBoard).
  - **Retrying after a failed load** reads the new data in RolePermissions and TeamCalendar.
  - NotificationCenter: closing and opening it again drops the "Clear all?" question. A row that was blurred to the page no longer takes focus back when it's removed.
  - PhoneInput: turning it disabled or read-only with the country menu open closes the menu.
  - PasswordInput: turning `capsLockHint` off hides a Caps Lock hint that is already showing.
  - PinInput: an uncontrolled code is cut to a shorter `length`, and loses letters when `type` becomes numeric.
  - SegmentedControl: a value that no option has any more isn't sent with the form.
  - ScrollArea: a new `orientation` is measured again. A `role` or `tabIndex` you pass is kept while it scrolls.
  - Pagination: with `aria-labelledby`, the `<nav>` has no `aria-label` of its own.
  - Stepper: a step click the app turned down no longer pulls focus later. With `useSteps`, fewer steps than the one open shows the last step.
  - Lightbox: the arrow keys and Home and End, pressed on an arrow button that turns off at the end, move focus to the other arrow instead of dropping it.
  - HoverCard: moving the pointer off the card or its trigger leaves it open while keyboard focus is on either.
  - RolePermissions: Discard while Save is on its way no longer brings the changes back. Going on to another box while it saves keeps focus there.
  - TaskBoard: New task is off when there are no columns.
  - Timesheet: the confirmation counts the hours that were sent, not hours changed while it was sending. With no projects, Send is off.
  - Docs: Carousel's guide names `aria-label`, not a `label` prop. Accordion's guide gives the right default (several items open at once). Drawer's `onOpenChange` lists the `'swipe'` reason.
- Fixes from Gemini's 24 December audits, bug hunts and site review, each kind fixed everywhere it occurs:
  - TypeToConfirm: a phrase of only spaces no longer unlocks the button with nothing typed, and resetting a form inside a dialog clears what was typed.
  - Quick presses count each time: Rating (clearable), ToggleGroup, Splitter's arrows and Enter, List and TagGroup selection.
  - Rating: disabled under the pointer drops the hover preview; a value above a shrinking `max` reads as the max; disabled and read-only together is a disabled rating.
  - ToggleGroup: pressing the one that's on in a required single group no longer tells that button it turned off; a disabled group has `aria-disabled`.
  - Splitter: collapsing the first pane after focus left it for the page no longer pulls focus to the handle.
  - Tooltip: empty `content` shows nothing and points at nothing.
  - CopyButton: an icon-only button keeps the `aria-label` it's given.
  - Field: a group keeps its own `aria-describedby`, and an error no longer puts `aria-invalid` on a plain wrapper around the choices.
  - ErrorSummary: one in a hidden step takes focus when the step opens (MultiStepForm's later step that fails its check).
  - FormErrors: fields mounting no longer draw every field again (a thousand fields took seconds), and Form no longer copies its list of fields as each one mounts.
  - AuthCard, Poll, Quiz, SessionTimeout, WriteReview, EventRegistration: an answer that comes after Back, Keep my vote or Sign out changes nothing; Quiz and Sign out act once on a double press; a poll that closes shows its results; a waiting list follows the event filling up.
  - Docs: Checkbox's props table, imports in Field, Menu, Textarea and Badge examples, Menu's Space and children, Table's loading label, and hint sizes in Foundations.
- Fixes from Gemini's twelve reports of the evening of 25 December 2026:
  - NotificationCenter: confirming Clear all keeps focus in the drawer when the app empties the list later.
  - Pagination: Ctrl, ⌘ or Shift on a `getHref` link opens it elsewhere and leaves the current page as it is.
  - ApiKeys, Billing and ShareDialog: an answer that comes after its dialog closed no longer closes, or shows an error in, the dialog open now.
  - NumberInput: an idle field adds no listeners to the page; a held stepper adds them until its pointerup.
  - PhoneInput: Tab in the open country list goes on to the number, and Shift+Tab back to the country.
  - Approvals: its closed decline dialog has a name, so nothing warns.
  - ProductPage: an option with every choice sold out shows Sold out, a new `cartCount` shows, two on a page share no id, no "0% off" badge, the saving in the locale's digits, and no View full size without pictures.
  - ProductGrid: no "0% off" badge, and the saving in the locale's digits (`labels.off` gets it formatted too).
  - Progress: a bar's `aria-describedby` is on its progressbar, a ring at 0 paints no dot, and a `label` of 0 is said.
  - QRCode: Get a new code leaves focus on the code, and a code that can't be scanned now is hidden from screen readers.
  - RelativeTime: a clock set back is read again, and a year and a day across a new year is "last year".
  - HoverCard: Escape inside a shadow root sends focus back to the trigger.
  - InlineEdit: a second Enter during a check asks `validate` once, and closing it later through `editing` leaves focus where it went.
  - Lightbox: your `aria-describedby` is added to the count, focus stays in the dialog when the arrows go, an empty caption draws nothing, and Shift+→ is left to the page.
  - List: Ctrl+A leaves out disabled rows from `values`, and Ctrl+Shift+A isn't Select all.
  - Watermark: control characters in `text` no longer break the mark.
  - WhatsNew: `months` of 0 or less shows one month, a new `months` shows at once, no changes says so, and a change from the last visit's day isn't new.
  - The Persian labels: a Persian comma in a meter's zone, and no double space in a date's error.
  - Docs: guides and token descriptions corrected across about 50 components (props each one leaves out, default sizes from a SerupaProvider, old token names, contrast wording that now matches the tests).
- Fixes from Gemini's reports of 25 December 2026:
  - `useShortcut`: a lone Space or Enter shortcut leaves the key to a focused button, link, checkbox, tab or menu item.
  - AddressBook and SavedItems: an item removed for good comes back if a reload still has it.
  - Breadcrumb, Pagination, TabNav, Sidebar, Stepper, Navbar and Footer: their lists keep `role="list"` in Safari.
  - AccountSecurity: closing setup while its code is checked keeps it closed.
  - Fab: `size="sm"` with `extended="auto"` shrinks to a 40px circle.
  - Navbar: links taken away unfold it and close its small-screen menu; NavbarMenuLink keeps the name and description you give it.
  - Tooltip and Tour keep an `aria-label`, `aria-labelledby` or `aria-describedby` you give them.
  - Onboarding: repeated or removed steps no longer count, another `saveKey` shows that workspace, and no steps shows no progress.
  - SaveStatus: a new reason is said while failing, an empty `errorText` shows "Couldn’t save", focus stays when Try again goes, and a `tabIndex` you give stays.
  - Sidebar: a badge shows in the rail's menu, an item keeps its `aria-label`, and an empty badge draws nothing.
  - Toast: Ctrl+Z keeps a toast `onUndo` shows under the same id, the older Toaster takes over with its own words, the back/forward cache closes only the old undo toast, `toast.promise` keeps its tone, and an empty description draws nothing.
  - EmptyState, List, NotificationCenter, ErrorSummary and MentionInput: an empty description draws nothing.
- On a touch screen, small controls show they are pressed: Link, Breadcrumb, Attachment's name, ErrorSummary's links, TableOfContents' links, Chat's citations and reasoning toggle, ColorPicker's swatches, Badge's × and TagGroup's "Show more" take their hover look while held. DatePicker and DateRangePicker keep the field's focus ring while their calendar is open.
- Fixes from the second bug hunt:
  - ToggleGroup: ToggleButtons inside a Fragment (shown on a condition) share the group's value, so turning one on turns the others off.
  - Splitter: with `collapsible` and `min={0}`, the arrow key brings a collapsed pane back, one step open.
  - Popover: opening on a group of radios focuses the checked one, as Tab would, not the first.
  - Popover: a controlled one that the app closes while focus is inside (a Save button that sets `open` to false) returns focus to the trigger instead of dropping it to the page.
  - TableCell: a number is written with every digit it's given (0.00045, 3.14159), no longer rounded to three decimals.
  - Progress: the percentage rounds down, so a bar that isn't done (99.6 of 100) says 99%, and only a full one says 100%.
  - Tooltip: one shown by keyboard focus stays while the pointer passes over the element and leaves it.
  - TimeZonePicker: typing "UTC" finds UTC instead of leaving every zone in the list.
  - TableOfContents: clicking a link to a heading with a non-Latin or accented id again adds no second history entry.
  - CascadeSelect: on narrow screens each column's list is named by its level alone, not "Back" and the level.
  - PeriodPicker: in fa-IR, ar-SA, th-TH and other locales whose own calendar isn't Gregorian, months, quarters and years are named in the Gregorian calendar the value is in.
  - DateField: with `monthInput="select"`, the month menu names the Gregorian months in those locales too.
  - PhoneInput: a number whose own digits start with a trunk prefix that isn't 0 (a Russian +7 812 number) keeps them when it's edited.
  - ScrollArea: one that has keyboard focus keeps it when its content shrinks to fit, instead of dropping focus to the page.
  - PinInput: Tab back into a part-typed code puts the caret after it, so the next character is added instead of replacing the code.
  - OfflineBanner: a server-rendered page opened offline shows the bar at once and doesn't call `onOnlineChange` as if the connection had dropped.
- Fixes from the third bug hunt:
  - Checkout: a promo code whose check answers while the order is being placed is no longer said to apply; it says why, and keeps the code typed.
  - Checkout: after "Choose another way to pay", a promo code applies to the new order again.
  - Form: without a schema, a required TimePicker, DateField, PhoneInput, NumberInput or other picker left empty stops the submit and is listed in the summary, as a required Input is.
  - NumberInput and Rating: a Form's draft brings their answers back (a number given as text, such as "9", is that number).
  - Form: Reset puts the saved draft back to the one the form came with (or none), so the answers reset away don't come back next visit.
  - Form: a field that mounts after the form (a tab or an item drawn only while open) starts from defaultValues and is sent with it.
  - SignUp: a password holding the email's name part is turned down when the email has a space before it.
  - DataGrid: when rows above the active cell are added or taken away, the active cell, the range's anchor and an edit in progress stay on their row.
  - TableActionBar: an action that empties the results moves focus to the first control of what took the table's place (Clear filters), not to the page.
  - Transactions: Clear filters moves focus to the search field as it goes.
  - MultiStepForm: an answer a later one made moot (a registration number for a sole trader, a card address when the cards go to the business) is sent empty, as the review shows.
  - Drawer: a touch drag that starts on a control that drags along the same axis (a Kanban or SortableList handle, a Slider) no longer swipes a side drawer closed.
  - Kanban: a card held from the keyboard stays over the same column when columns are added or taken away, and goes back to its place when that column is gone.
  - TaskBoard: a failed save of a card's move no longer undoes a later move of the same card.
  - CommentThread: words typed in the reply box while a reply posts are kept.
  - CommentThread: a save that fails after another comment's edit has opened says so in a toast.
  - SessionTimeout: what is typed while a message sends is kept, on the screen and in the saved draft.
- Fixes from the bug hunt in the styles:
  - Loader's ring and Switch's pending spinner turn with `components.css` loaded alone: they used the `spin` keyframes from `utilities.css`. They now have keyframes of their own (`srp-loader-spin`, `srp-switch-spin`), which an app's own `spin` can't replace.
  - In Windows High Contrast, disabled items show in GrayText, as the system shows them, in Menu, Menubar, Combobox, CascadeSelect, CommandPalette, MentionInput, Calendar's presets, TagGroup, List and TreeView. They looked the same as enabled ones.
  - In Windows High Contrast, keyboard focus on TableOfContents' current link shows: it looked the same as without focus.
- `serupa-migrate`'s 19.0.0 steps: a skeleton `<Loader>` with another `<Loader>` inside renames its own closing tag to `</Skeleton>`, not the inner one's; and a `// comment` between a `VirtualList`'s props no longer swallows the rest of the tag when they're put on one line.
- Fixes from the bug hunt in the patterns:
  - Messages and Stock count show the conversations or products the app passes once loading ends, not the empty list it passed while loading.
  - Recipe shows each amount as written at the recipe's own number of people (1.2 litres no longer reads 1.25).
  - API keys and Approvals: after one revoke or decline, closing a later dialog with Keep it or Cancel returns focus to the button that opened it.
  - Roles and permissions keeps focus on the page after Save or Discard, on the line that says everything is saved.
  - Booking with dates but no guests says "Enter how many guests" at the Guests field and puts focus there.
  - Sign up sends the email without a space that autofill or a paste left around it.
  - Return request takes an unticked item's missing reason out of the error summary.
- Fixes from the fourth bug hunt, second round:
  - PhoneInput: a letter or sign typed among the digits is dropped and the caret stays where it was, instead of jumping to the end.
  - PeriodPicker: the grid stops at year 0000 when there's no `min`, so it never writes a value that can't be read back.
  - RangeCalendar (and DateRangePicker's presets): a new `value` from outside ends a half-picked range, so the calendar shows it.
  - Combobox with `freeText`: typing no longer highlights the first suggestion, so Enter keeps the typed text and sends the form (Down highlights the first suggestion). A form reset puts the default text back instead of clearing it.
  - CascadeSelect, PeriodPicker, DatePicker, DateRangePicker and TimePicker: turning `disabled` or `readOnly` on while open closes them, and turning it off again doesn't reopen them.
  - `withViewTransition` runs the update directly where `startViewTransition` exists but isn't a function.
  - ErrorBoundary: when focus was in a fallback's web component (a retry button in its own shadow root), recovering moves focus to what came back instead of leaving it on the page.
- Fixes from the fourth bug hunt, third round:
  - Kanban: Escape after moving a picked-up card to another column puts it back with focus still on it, instead of on the page.
  - Field: when an `error` you passed goes away, the browser's own message is read again, so a value fixed meanwhile shows no stale message.
- Fixes from the fourth bug hunt, in component runtime:
  - `List` with `ListVirtualItems` and `selectionMode`: End and Home go to the last and first of all the rows, not of the ones drawn.
  - `Tabs`: values in other scripts ("東京", "大阪") get ids of their own, so each tab names its own panel; a disabled tab given as `defaultValue` leaves the Tab stop on the first enabled tab, so the tab list can still be reached.
  - `Splitter` with `min={0}` and no `collapsible`: a pane moved to 0 can be moved out again with the arrows.
  - A controlled `Select` keeps showing, and sending, its value after its form resets.
  - A read-only or disabled `MentionInput` doesn't call `onSearch` as the caret moves through a mention.
  - `EventCalendar`: a press on a day's "+N more" list doesn't call `onSlotSelect`.
  - `CheckboxGroup`: a box turned disabled and back keeps its place, so the values still come out in the boxes' order.
  - `Form`: editing away the last server error takes the summary and the title's "Error:" away; an `onSubmit` that calls `form.setErrors` keeps the edits and the draft; `validate(names)` takes away the old message of a field that now passes; a reset stops the checks that were waiting or running.
  - `FormattedNumber` with `animate` marks a changed digit outside the BMP (Adlam) whole.
  - `InlineEdit`: a check still running when the `editing` prop closes and reopens it no longer saves the old text or closes the new edit.
  - `LoadMore` with `infinite` turned off and back on once scrolled away doesn't load at once.
  - `ImageCropper` turned `disabled` in the middle of a drag stops the picture where it is.
  - `NumberInput` with `compactDisplay: 'long'` reads every plural form at its own size: "15 тысяч" is 15,000 and "2 Millionen" 2,000,000, not ten times more.
  - `TagGroup`: Space or Enter on a tag's × removes it, rather than picking the tag.
  - A controlled `Slider` whose parent clamps the value moves from the value it kept on the next key.
  - The browser script (`serupa.iife.js`) loaded from a `data:` or `blob:` URL no longer throws as it runs.
  - Blocks: `CartSummary` checks a coupon once when Enter is pressed twice; `CommentThread` shows a comment again when the app keeps it after `onDelete`, and a save running for one comment leaves another's Save free; `AuthCard` ignores a code check still running after Back or "Send a new code".
- Fixes from the bug hunt in the shared code:
  - Form reads a Combobox `multiple` or a TransferList as a list whether none, one or more are chosen: one choice was a string and none left the key out, so a schema asking for an array failed.
  - A press on a field's box (its padding, icon or count) focuses the field inside a focusable panel too, such as a tab panel or a popover, instead of the panel.
  - A cut file name in Attachment or FileUpload takes its own tab stop inside a focusable panel, so its full name can be reached from the keyboard.
  - Right-to-left labels isolate names in any left-to-right script (Cyrillic, Greek, Chinese and the rest), not only Latin, and left-to-right labels isolate right-to-left scripts beyond the first Unicode plane.
  - When DatePicker's or DateRangePicker's calendar can't load (offline, or an old chunk after a deploy), the popup opens without it instead of crashing the app, and the next open tries again.
- `serupa-usage` no longer counts TypeScript type arguments (`useRef<Alert | null>`, `Array<Tag>`) as uses of a component. `serupa-purge` reads an escaped quote in a selector (`.it\'s`) as part of the class, so the rules after it are still purged instead of kept whole.
- In Windows High Contrast, keyboard focus shows on the selected pill tab (Tabs, TabNav) and on Sidebar's current item: their own outline drew over the focus ring in the same color, so focus on them looked the same as without it. Focus now shows in another color.
- Server-rendered patterns hydrate without a mismatch:
  - Consent banner and Onboarding read the answer or progress saved under `saveKey` once the page is in the browser, before it's painted, instead of while rendering, which drew other HTML than the server's.
  - Store locator reads the visitor's clock in the browser (and keeps it up to the minute) instead of the time it renders, so a server in another time zone no longer draws other open or closed badges. Without `now`, a server renders the shops without them.
- Illustration works out each pixel drawing once and isn't drawn again when its page renders with nothing changed: a page render cost it about as much as its first one since the pixel drawings of 23 December.
- The package no longer points its `bugs` link at GitHub Issues, which the repository keeps off. The Accessibility statement, the contributing guide and the RFC guide now send reports, proposals and comments to a pull request, and the Health page drops its open-issues section. Every component guide now ends Usage with its Do and don't, and puts the keys table under its own Keyboard heading at the end of Accessibility (42 and 15 guides moved). A check keeps both in place.
- Kanban: a card dragged with the pointer lifts above the board, so it's no longer cut off at its column's edge or lost between columns. A dashed slot the card's size shows where it will land (`--kanban-slot-border`, new).
- Kbd: in right-to-left text a shortcut such as ⌘K or Ctrl + K showed its keys mirrored (K then Ctrl). It now keeps its order, as Arabic and Hebrew menus show it.
- **Field**: clicking the label of a CascadeSelect, PeriodPicker or Combobox now focuses the control and keeps its popup shut, as a Select's label does. Before, the click opened the popup.
- **TransferList**: a form around the list now gets only the chosen values under the list's `name`. Before, it also got each box ticked to move, under a made-up name.
- Language pack fixes from the fifth audit and the bug hunt:
  - Arabic isolates the names and labels it's given (cascade paths, chip and option names, Kanban cards and columns, filters, sortable items, chart and stat titles, date-field details), as Persian and Hebrew already do, so Latin text in them no longer scrambles the sentence around it.
  - Hindi Kanban counts and positions say "5 में से 3" (3 of 5), not the other way round.
  - Persian writes every number in Persian digits: slide, image and step counts, list positions, page numbers, contrast ratios and field messages.
  - Indonesian names a bad URL in a field's message, and gives no message rather than `undefined` for a reason it doesn't know.
- On phones, a Combobox's list, Menu, Popover, Tooltip or picker opened from something in a card that clips, or in a box that scrolls sideways, now moves with it in the same frame as the page scrolls. It still wobbled against its field there on iPhone.
- A list or other layer hides while a sticky header or bottom bar covers the field or button it belongs to, and comes back with it. It stayed on screen with nothing above it. A layer with focus inside, such as a Popover being typed in, stays.
- Combobox and the other popups with a scrolling list: a list scrolled to its end stays there when the popup is placed again (a phone's keyboard or a pan of the screen), instead of jumping back.
- A Menu, Popover, Tooltip, HoverCard, Tour step or picker opened from something in the page now scrolls with it in the same frame on phones. Safari on iPhone (and every iPhone browser) moved it a frame late, so it wobbled against its button while the page scrolled. On a touch screen it is placed in the page now; with a mouse, and in a box that scrolls up and down, a fixed bar or another layer, it is still placed against the screen.
- On iPhone and Mac Safari, a Combobox's list, a List with ListVirtualItems and a virtual Table no longer shake when scrolled to the end. The browser's bounce there runs to its end now; it was cut short each time the rows were redrawn. What sits below the last row, such as a list's padding, can be scrolled to as well.
- On a touch screen, a row in a Combobox, Menu, CascadeSelect, MentionInput, CommandPalette, TimePicker, PhoneInput, List or TreeView no longer turns gray under a finger that starts a scroll. Its pressed fill waits 200ms, so it still shows on a row held down. With a mouse it shows at once, as before.
- DescriptionList: in a box that takes its content's width (centered in a grid, a floating panel), the list no longer collapses and breaks its words a letter a line. `split` and `stacked` are as wide as their words, and `inline` asks for 192px.
- Timeline: a horizontal timeline with `stackWhenNarrow` in such a box no longer collapses to nothing.
- ChatComposer: beside wide `actions` on a phone, the field keeps at least 160px to type in, and the actions go under it.
- Landing: on a phone, "Sign in" moves into the menu, so the "Start free trial" button is no longer cut off at the edge of the bar.
- Serupa-migrate: `npx serupa-migrate --from 20` renames the token names that 20.0.0 kept as aliases and 21.0.0 removes, such as `--on-primary`, `--danger-text` and the class `bg-primary`. It skipped about 50 of them. `--focus-ring` and `--border-brand` are renamed too, to `--fg-accent` and `--accent`.
- PhoneInput's country list now fades in and grows from the field, and fades out, as Combobox's, TimePicker's and Menu's do; opened or closed from the keyboard, it's there or gone at once. A NavbarMenu panel opened with Enter or Space shows at once instead of fading in, as a Menu or Popover does. Menubar's `--menubar-item-height` description gives its real default, 24px.
- Icons: the icons in `@diki-stwn/serupa-ds/icons/outlined` are drawn outlined. Most of them (Home, Favorite, Mail and Settings among them) looked the same as the filled icon. Imports don't change. `JamboardKiosk` and `Subway` look the same outlined and filled, so they are now the filled icons, without `:outlined` in their name.
- TimePicker: the button's clock is an open face like DatePicker's calendar, not a solid disc.
- Ten language packs now word a count of one as singular: unread notifications in Danish, Norwegian, Swedish, Finnish, Greek, Romanian and Hebrew; one more result in Czech (with 2 to 4 worded right too), Italian and Finnish; one more person in Italian and Finnish; one character left in Finnish; and "up to 1 file" in Hindi. A read-only Rating with a `name` is now sent with its form, as other read-only fields are.
- Patterns cope better with answers that arrive late. SignUp no longer says a new code went to the next address when it answers after Change email, and PasswordReset's email step is no longer left busy by a link sent again before "Use a different email". Referral, ShareDialog, StatusPage and StoreLocator keep what was typed while the last request was on its way, instead of clearing it. SavedItems and OrderHistory show every item that is on its way to the cart as busy, not only the last one pressed.
- Patterns, from a close audit of N to Z:
  - **Poll**: Change your vote now moves focus to your answer. Before, the button went with the results, and focus fell to the page.
  - **TaskBoard** and **TeamCalendar**: an add that fails after its dialog was closed no longer shows "Couldn't add" in the next one.
  - **TeamMembers**: an invite that answers after its dialog was closed no longer closes the next one or clears what's typed in it.
- Dialog: opened with a tap or a click in Safari, the first button no longer shows the keyboard's focus ring, and closing it puts focus back on the button that opened it, without a ring. The same goes for Drawer, Menu, FabMenu, Popover, Calendar, the pickers and removed tags. From the keyboard the ring shows as before, and a text field keeps its own.
- Slider, Splitter, ImageCropper: dragged with a finger or a mouse, they no longer keep the keyboard's focus ring after you let go. The next key brings it back.
- Tooltip: in Chrome, a menu or dialog closed by a tap no longer leaves its button's tooltip popping up.
- Tabs: in the pill variant, the fill slides under the labels it crosses instead of blanking them, and the new tab's label changes color as the fill arrives.
- AvatarGroup: the avatars in the "+N" popup are whole; each had a bite cut out of its side.
- Table: in Safari, a pinned column and a sticky header lift with a shadow while cells scroll under them, as they do in Chrome, so the cells no longer look chopped off.
- SearchInput: the browser's own clear button no longer shows, or takes room, beside this one.
- Lightbox: on a phone the arrows stay under your finger as you go through pictures of different shapes. It stands at the bottom of the screen there, where its height used to move them up and down.
- Toast: a toast swiped away leaves straight sideways, instead of sinking as the others close up.
- AI chat block: the suggested questions line up with the text above them, without list bullets.
- Lightbox: the count, "2 of 5", is in the language's own digits, as other numbers are.

**Migration:** delete `--illustration-line` and `--illustration-fill` where you set them, and set `--illustration-accent` for the drawing's color. Where a layout counts on 96 or 224px, set `--illustration-size-sm` or `--illustration-size-lg`.
- Progress's and Slider's tracks are a step darker: the `fill` layer, as Meter's, instead of `fill-secondary` (`--progress-track`, `--progress-ring-track` and `--slider-track`). SegmentedControl's track stays `fill-secondary`.
- A read-only control now changes nothing, and says nothing changed:
  - **Checkbox**, **Switch** and **Radio**: clicking or pressing Space on a read-only box no longer fires a surrounding form's `onChange`. React made a change event from the click even though the box put itself back.
  - **DateRangePicker**: pressing Enter in, or leaving, a read-only range whose start is past its end no longer clears the end.
  - **NumberInput**: pressing Enter on a value nobody typed now leaves it alone, as leaving the field already does. Before, Enter clamped a value outside `min` and `max` and reported a range error, and in a read-only field it rounded the value to its step.
- Layout fixes in blocks and patterns where a class was quietly overridden, plus a check for it.
  - Cart summary: the item rows now line up as columns. A long item name wraps in its own space instead of pushing that row's quantity across and its total onto a line of its own. The name's `basis-40` had been overridden by `flex-auto`. It is now `grow basis-24`.
  - Activity log and Transactions: on a phone the search field now wraps onto its own line, at full width, instead of squeezing to 170px beside the filter. `flex-1` had overridden its `basis-60` and `basis-64`.
  - Email preferences and Accept invite: the page starts 32px under the top bar, as the other app pages do. It had been 40px and 48px.
  - New check: `tools/test/class-names.mjs` fails when an element has a flex shorthand (`flex-1`, `flex-auto`, `flex-initial`, `flex-none`) beside a `basis-*` class. The shorthand comes later in the stylesheet and overrides the basis.
- DataImport no longer imports the rows twice, and CartSummary no longer checks out twice, when the button is pressed twice before it shows it's busy. Integrations shows every app on its way in or out as busy, not only the last one pressed. In development, the check that warns about a control with no accessible name now reads the page's labels once per render instead of once per control, so a page of 4,000 checkboxes mounts in 2.2s instead of 5.4s.
- More fixes from the fifth audit and the bug hunt, in component runtime:
  - A linked `Card` calls its `onClick`, and any ancestor's, once per click, not twice.
  - `HoverCard` with `disabled` doesn't call `onOpenChange` on hover, and doesn't pop open when it's turned back on.
  - A controlled `CheckboxGroup` keeps showing its value after its form resets.
  - `Lightbox` arrows point the right way in right-to-left text: the icon mirrors them once.
  - A controlled `ColorPicker` that its parent puts back calls `onValueCommit` again for the next pick.
  - `TabNav` with router links (`to`) scrolls a new current link into view.
  - A `Tour` that ends on a step with no target takes its panel out of the top layer.
  - `NotificationCenter` passes `snapPoints`, `snap`, `defaultSnap` and `onSnapChange` to its drawer.
  - `Toast`: a toast replaced by its id fades out with what it last said; a plain toast that replaces an undo toast takes its Undo away; turning `autoDismiss` on gives open toasts their whole time; a toast shown again while it fades out is back in place.
  - `NumberInput` in compact notation no longer reads the m or k in a currency or unit ("MX$", "km") as millions or thousands.
  - A `Sidebar` group whose `onClick` prevents the default stays as it was.
  - `Table`'s Fit to content shrinks a wide column, and counts cells that span columns.
  - `CascadeSelect`: Enter on a parent goes into its column on its first item, as → does.
  - The session time-out pattern stays signed out after Sign out, recovers from an `onExtend` that throws, asks a failing one at most once every `activityEvery` seconds, and starts a new session without the old failure message.
- Fixes from the fifth audit and the bug hunt, in component runtime:
  - Popovers, menus and other anchored layers inside a shadow root stay open when you click or focus inside them, and close when focus leaves.
  - `SerupaProvider` no longer remounts its children when `size` is set or unset, and an unknown inner `locale` keeps the outer one.
  - `SignaturePad` no longer loops on an empty drawing or a blank name, and a canceled pointer drops the stroke.
  - A drag started while another is running stops the first one; edge scrolling with no edge does nothing.
  - `Form`: a pending recheck is cleared before a new one, reset handlers you pass still run, and discarding a draft clears its issues.
  - `Field` no longer puts the control's id on its fieldset too.
  - `DateField` says the day is missing when only the year is typed, calls your `onBlur`, and shows its message after a press that is let go outside it.
  - `FileUpload` with an empty `accept`, `*` or `*/*` accepts every file.
  - `Chart` axes handle infinite, NaN and very small ranges; byte formatting keeps `minimumFractionDigits`.
  - Dates: years before 100 stay as given, and Buddhist, ROC and Persian calendar years are read in their own calendar.
  - Masks count emoji as one character and skip literals while unmasking.
  - `Combobox` with `freeText` marks the option whose label matches; a `Menu` link item whose click is prevented keeps the menu open; `Slider` calls your `onPointerUp`; `TimeZonePicker` with `zones={[]}` offers none; `Calendar` ignores an invalid `defaultMonth`.
- Fixes from the fifth audit and the bug hunt, in the page scripts and the testing helpers:
  - `theme.js`: `set()` with nothing new no longer calls `onChange`; `set({ brand: '' })` or `set({ mode: '' })` puts back the page's own; it runs where `matchMedia` is missing.
  - `debug.js`: picking the empty brand or mode in its Theme panel puts back the page's own, and it measures colors before `<body>` exists.
  - `@diki-stwn/serupa-ds/testing`: `calendar()` reads every month a RangeCalendar shows, so `days()`, `selected()` and `pick()` reach the second month of `months={2}`.
  
  The patterns (Account security, Approvals, Checkout, Password reset, Product compare, Profile, Sign agreement, Timesheet) send each request once: a second press before the first answers does nothing. Profile keeps what you type while it saves, and Product compare's Add to cart shows it's busy.
- SegmentedControl: the selected segment shows no pressed state. A press on it changes nothing, so it no longer takes the held wash.

**Migration:** to keep the old track, set `--segmented-control-bg: var(--bg-sunken)`, and `--segmented-control-indicator-dark: var(--bg-control)` for the old dark selection.
- SegmentedControl: the selection looks the same while it slides as at rest, in every browser. It used to be redrawn for the slide from separate layers with a drop-shadow, so its outline turned into a darker gray ring and its shadow changed until it landed, most visibly in Safari on a phone. It now slides as itself, moving by `translate` (and `width` between segments of different widths), so its border, fill and shadow never change.
- SegmentedControl: the selection keeps its shadow while it slides. It used to slide with a much fainter shadow and get its real one only once it landed, so the shadow seemed to pop in after the move. Brand-tinted shadows (`data-shadow="brand"`) and a custom `--segmented-control-indicator-shadow` carry through the slide too.
- A selected, current or open item keeps its own color under the pointer, in place of turning gray.
  - Sidebar and Navbar: the current page keeps its accent text (it turned to the plain text color under the pointer) and its tint, which gets stronger. A Sidebar group that holds the current page keeps its accent text too.
  - Menubar: an open menu's name has the hover fill, and keeps it under the pointer.
  - List and Table: a selected row keeps its accent tint, which gets stronger (the hover fill replaced it).
- SessionTimeout: a "Stay signed in" that fails only after the session has run out and the person has signed in again no longer says it failed in the new session, and no longer leaves the new warning's button busy.
- Docs: the Button, Input and Select token descriptions in `design-tokens/` name the tokens they now use (`fill-quaternary`, `fg-tertiary`, `fg-accent`) and say start and end icon instead of left and right, and the README and Getting started give the purge plugins and `serupa-create`. Nothing a component draws changes.
- Skeleton: its shine stops while it's off screen, and so does that of the placeholder rows of DataGrid, Table and every other component that draws them. Twenty placeholders below the fold made a phone redo the page on every frame it scrolled.
- DataGrid: a plain cell is no longer positioned, so a long grid gives the browser far fewer layers to go through as the page scrolls.
- Docs now give the contrast components really have. Badge's white on solid `success` and `warning` is 3:1 (3.30:1 and 3.19:1), not 4.5:1, and stays above 3:1 under the pointer. Progress and Meter fills keep 3:1 on the page, not on their gray track, which has no edge showing. Twelve token descriptions, ColorPicker's swatch edge among them, said 3:1 for the soft `border` line, which is under 2:1.
- SplitButton: two solid halves (primary, destructive) now stand 1px apart, a see-through cut that shows the page behind, instead of a 2px gap. `--split-button-gap` sets its width (now 1px), and `--split-button-divider` draws a line in the halves' text color there if you want one (none by default). Disabled, the halves join with one border line the same color as their edge. ButtonGroup and ToggleGroup: outline and disabled buttons side by side share one line, the edge's color all the way to the corners, at rest, hovered and held, in every theme; the corners where the line meets the top and bottom edges no longer look darker.
- SplitButton: rendered again by its parent with nothing changed, it no longer renders its whole menu again, so a page's re-render costs it about a tenth of what it did. The onOpenChange it was given last is still the one called.
- StatusTracker: the English and Indonesian summaries group their day and incident counts ("over 1,200 days", "selama 1.200 hari"), as the other language packs already do.
- StatusTracker: in Chrome 129, days that just fit the width no longer scroll the strip by a pixel, which cut that pixel off the first day's focus ring.
- StatusTracker: rendered again by its parent with nothing changed, it no longer goes over all of its day bars again, so a page's re-render costs it about a twentieth of what it did.
- **Stylelint plugin**: `no-raw-motion` now treats `transition: ALL …` in capitals like `all`, and says it animates every property instead of calling it an easing.
- Surfaces in dark, and docs that had drifted from the code.
  - Every pattern's top bar is `bg-raised`, as Navbar draws it. 41 patterns left it unfilled, so in dark the bar came and went from one page to the next. A new check renders every pattern and holds the bar to it.
  - EventCalendar fills its days and its hours box with `bg-raised`; the toolbar, the weekday names and the agenda sit on the page. Filled whole, it was a slab a step above the page in dark with the toolbar flush to its edge. `--event-calendar-bg` now sets the days and the hours box. Its README and CSS notes say today's date is marked by color and an underline, as it is, not by weight.
  - Foundations no longer describes serupa-brand's `--corners` and `--motion`, removed in 19.0.0. A check now fails when a doc describes a flag a bin refuses as removed.
  - Foundations and the conformance report give the resting field border's floor the tokens give since the backgrounds were restacked: 1.40:1 in light and 1.38:1 in dark. A check keeps the two in step with the tokens.
- Switch: the thumb stretches on a press as one pill with one shadow, instead of two overlapping circles with a seam where they met, and the `icon` check hides while it is stretched.
- Chart: on a phone, a short title no longer breaks in the middle of a word beside a long "Show as table" (in Indonesian, for example). The title keeps 80px and the button's words wrap.
- Kanban: in a narrow column, a long "Over limit" goes under the column's title instead of breaking the title's words. A short count stays at the end of its line.
- Toast: a closed toast fades out on Safari for iOS too, instead of vanishing at once. Its × sits as far in from the end as the text from the start, and × and an action beside the text are level with the title.
- The color token names 21.0.0 deprecates work as they did before it. A deprecated name such as `--surface` or `--field-border` follows the theme of the section it is read in (`data-theme`, `data-mode`, `data-brand` or `data-contrast` on a section, not only on the page), and so do the `elevation-*` shadows. A section with `data-contrast="normal"` and `data-mode` keeps normal contrast when the system asks for more. Each deprecated name's note says the token it now reads. `serupa-migrate --from 19` turns `--highlight-indicator` into `--bg-overlay-hover` and says the bar it colored is gone, rather than writing `--surface-highlight-indicator`, which 21.0.0 removes. In `design-tokens/`, the deprecated names are in `themes/light` and `themes/dark` as references to their new tokens, rather than unusable `{bg-sunken}` values in `css-values.json`; the native kits and the Figma variables leave them out. Stylelint's `serupa/color-through-component-token` treats a deprecated name like the alias it names.
- SegmentedControl: a disabled control's selected segment keeps the faint `border-subtle` outline it has at rest. It took the stronger `border`, so turning the control off made its edge darker. `--segmented-control-border-disabled` still sets it.
- Docs: Prose no longer says a visited link has its own color by default, and the rich text editor recipe's focus ring shows (it read `--focus-ring`, which 21.0.0 removes).
- Fixes to the command-line tools:
  - `serupa-purge` keeps an `:is()` or `:where()` rule when any one of its selectors is used (it dropped the rule when any one wasn't), and reads `:not(.x)` as needing nothing. `--keep -m-2` takes a negative utility class, and `--components` ends a `--keep` list.
  - `serupa-purge --components` no longer keeps 96 components' styles because a source imports `SerupaProvider`: `components.json` lists each component's own exports only.
  - `serupa-migrate --from 14` (or older) renames the package before the 15.0.0-and-later changes, so 19.0.0's VirtualList change finds its import. A type argument named like a component (`useRef<Accordion>(null)`) is left alone, and a prop removed after a line ending in a `//` comment no longer pulls the next prop into the comment.
  - `serupa-usage` reads a quote inside a prop's braces (`onClick={() => log("}")}`) and comments in a tag or an import list correctly.
  - The icon builder lets an inline `style="fill: …"` win over the `fill` attribute, as browsers do, and no longer reads `--my-fill:` as a fill.
  - The reduced-motion build step leaves `@keyframes` inside a `prefers-reduced-motion` block intact, and copies `@media (prefers-reduced-motion: reduce), print` correctly instead of writing `@media , print`.
- TimeZonePicker: an option's offset and name in a right-to-left locale (ar-EG) now read right to left in Safari too, which ignored the isolate characters around them and drew them left to right.
- In Safari, a CommandPalette opened on a search (`query`) put the caret before the search, so typing went in front of it and Backspace did nothing; the caret now goes after it in every browser. Menubar's names lose the browser's own padding above and below, so they are 24px high in Safari as elsewhere, not 25px.

[21.4.0]: https://github.com/dsgn-space/serupa-ds/compare/v21.3.0...v21.4.0
[21.3.0]: https://github.com/dsgn-space/serupa-ds/compare/v21.2.3...v21.3.0
[21.2.3]: https://github.com/dsgn-space/serupa-ds/compare/v21.2.2...v21.2.3
[21.2.2]: https://github.com/dsgn-space/serupa-ds/compare/v21.2.1...v21.2.2
[21.2.1]: https://github.com/dsgn-space/serupa-ds/compare/v21.2.0...v21.2.1
[21.2.0]: https://github.com/dsgn-space/serupa-ds/compare/v21.1.0...v21.2.0
[21.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v21.0.0...v21.1.0
[21.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v20.1.0...v21.0.0
