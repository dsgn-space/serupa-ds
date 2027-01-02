# Changelog

Every change to Serupa (called the Diki Design System up to 4.8.1), newest first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html); the README's Versioning section says what counts as a breaking change.

## [Unreleased]

## [21.5.0] - 2027-01-02

### Added

- Four new patterns for lenders, each one screen to copy on its own, in its app's or site's frame: Loan application review, Instalment picker, Repayment schedule and Late payment. Copy one with `npx serupa-add LoanReview`, `InstalmentPicker`, `RepaymentSchedule` or `LatePayment`.
- Three new patterns for gyms, each one screen to copy on its own, in its app's or site's frame: Class schedule, Member check-in and Membership change. Copy one with `npx serupa-add ClassSchedule`, `MemberCheckIn` or `MembershipChange`.
- Six new patterns for hotels, each one screen to copy on its own, in its app's or site's frame. For guests: Stay page, Room picker and Booking checkout. For staff: Front desk, Room calendar and Housekeeping. Copy one with `npx serupa-add StayPage`, `RoomPicker`, `StayCheckout`, `FrontDesk`, `RoomCalendar` or `Housekeeping`.
- Eleven patterns are simpler, after a comparison with best-in-class products. Quiz keeps its action and its verdict in one bar at the page's foot. Leaderboard lists nobody twice. Recipe puts amounts in a column and steps in plain numbers. Referral leads with the link. Store locator has a tall map and denser rows. Notifications are grouped by day. Help center has one search over topics and questions, and its topics take an `icon`. Saved items are whole-card links, two across on a phone. Transactions have one signed Amount column. Timesheet adds a project from a menu under the last row, and links to the week before and after. Onboarding shows one main button, and done steps are quiet.
- Clearer pressed and checked states.
  - **ToggleButton and ToggleGroup:** a toggle fills while it's held down again: one that's off takes `fill`, as a Button does, and one that's on gets a stronger brand tint. One that's on gets a stronger tint under the pointer too. Alone and in a group they look the same.
  - **Calendar, DatePicker, DateRangePicker, RangeCalendar and PeriodPicker:** a day, month, year or period takes `fill` while it's held down, and a day inside a range or the chosen shortcut a stronger brand tint. `--calendar-day-bg-pressed` and `--period-picker-period-bg-pressed` are no longer deprecated: they stay in 22.0.0.
  - **Menu:** a checked `MenuCheckboxItem` or `MenuRadioItem` has the brand tint, as Select's and Combobox's chosen option does. New token: `--menu-item-bg-checked`.
  - **Radio and Checkbox:** a checked tile's edge is 1px, as a card's is, and the `icon` is `fg-secondary`, so it's quieter than the label. New tokens: `--radio-lead-color` and `--checkbox-lead-color`.
- **RadioGroup, Radio, CheckboxGroup and Checkbox:** `variant="tile"` is a small centered card with no circle or box, for short answers such as a size, an amount, a day or a face. New tokens: `--radio-tile-min-width`, `--radio-tile-group-gap`, `--radio-tile-padding-block`, `--radio-tile-padding-inline`, and the same for `--checkbox-tile-*`.
- **Radio and Checkbox cards:** the label fills the card, so a price, a picture or a check put at its end sits at the card's far edge.
- **Calendar, RangeCalendar and Kanban:** a `style` such as `--calendar-day-size` or `--kanban-column-width` also holds on a server-rendered page whose Content Security Policy blocks style attributes.

### Fixed

- Calendar and DateRangePicker: on a narrow screen the chosen shortcut stays in view when a web font loads after the calendar opens, which widened every shortcut and pushed it out of the row.

## [21.4.0] - 2027-01-02

### Added

- New options on the form fields.
  - **`clearable`** (off by default) on Input, NumberInput, Select, CascadeSelect, PhoneInput, DatePicker, DateRangePicker, TimePicker, PeriodPicker and DateField, as Combobox and TimeZonePicker have: a × that empties the field once it has a value, named after the field ("Clear Due date"), and puts focus back in it. Not while the field is disabled or read-only. Select and PeriodPicker give `""`, CascadeSelect `[]`, the others what they give when they're emptied by hand.
  - **NumberInput:** `steppers="split"` puts − at the start and + at the end, with the number centered between them, for a quantity.
  - **PeriodPicker (beta):** `onValueChange`'s `range` can be `null`, when a `clearable` one is cleared.
  - **DateField (beta):** `onValueChange`'s `reason` can be `"clear"`.
- Two more blocks can say why a button is off, as Button's guide asks:
  - **AIChat:** while a reply streams, Copy and Regenerate stay reachable by keyboard and say "The reply is still being written". The text comes from a new `labels.writing`. Before, the Tab key skipped them.
  - **PageHeader:** an action takes a new `disabledReason`, which goes with `disabled`. The button stays reachable and says why. On a phone, the same action in the More actions menu stays off.
- Fixes to components, patterns and the commands.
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
- Smoother dragging and sliding, and Stepper's bars.
  - **SortableList:** the row being dragged keeps up with the finger, by its handle or by the row (`dragFrom="item"`): it moves with the pointer itself, and the list is drawn again only when its place changes. Let go, it glides into its slot.
  - **Kanban:** cards glide. The others make room with a glide, a card let go of glides into its slot, and one sent to another column by keyboard or from "Move to…" glides there above the board. With reduced motion they move at once.
  - **Rating:** slide a finger, or the mouse held down, across the stars to pick a rating; letting go picks it, once.
  - **StatusTracker:** slide a finger along the strip to go through its days. A strip that scrolls sideways keeps its swipe: hold still for a moment first.
  - **Stepper:** `variant="bar"` draws a thin bar over each title in place of the circles and lines, and `status: 'loading'` on a step shows a spinner and is read out ("Check, Loading…", `labels.loading`). New tokens: `--stepper-bar-height`, `--stepper-bar-spacing`, `--stepper-mark`, `--stepper-mark-error` and `--stepper-mark-warning`.
- Quieter menus, fields and steps.
  - **Menu:** the check of a `MenuCheckboxItem` or `MenuRadioItem` is at the end of the row in the brand color, as Select's and Combobox's are, and labels no longer leave room for it at the start. New token: `--menu-check`.
  - **PhoneInput:** the country list's search field has a "Search" placeholder (`labels.search`), the line under it runs from edge to edge, and the chosen country's check is in the brand color (`--phone-input-check`).
  - **CommandPalette:** the line under the search field runs to the dialog's edges.
  - **PhoneInput, Combobox, MentionInput and CommandPalette:** the muted text in a row (a calling code, a description) keeps its color when the row is highlighted.
  - **PinInput:** the caret line blinks on and off as the browser's own caret does, in the brand color, instead of fading. New token: `--pin-input-caret`.
  - **Stepper:** the number, title and description of a step not reached yet are `fg-tertiary`, a step fainter. New token: `--stepper-text-upcoming`. For 4.5:1 text, set it and `--stepper-indicator-text` to `var(--fg-secondary)`.
  - **TableOfContents:** the current section's part of the line is 2px wide.
  - **ToggleButton and ToggleGroup:** a toggle that's on looks the same under the pointer, so one just clicked no longer looks held down.

### Fixed

- Fixes to names, labels and links.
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
- More fixes to components and patterns.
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

- Looks and fixes.
  - **Colors that flip are instant.** ToggleButton, ToggleGroup, TagGroup, Checkbox, Radio, List and Table rows take their new colors in the same frame, also when clicked with the pointer on them. The pointer's own tint still fades. Switch and its track color glide together, with no jump to another color at the start.
  - **One underline.** A link-style Button, EmptyState's link, titles in Accordion, Breadcrumb, Chat and Table use Link's underline: 1px, 2px under the text. A link-style Button is now underlined at rest, softly, and in full on hover.
  - **Stepper:** steps not done yet are a soft gray circle and line, with no edge; the current step has no ring around it; a warning step is filled, with a white mark.
  - **Rating:** filled stars are yellow and empty ones a soft gray (`fill`).
  - **Tabs:** the selected tab's 2px line replaces the gray line under it, and no text moves. **TableOfContents:** the line is 1px all along. **PeriodPicker:** the current period has the same weight as the others.
  - **Date presets** (Calendar, DatePicker, DateRangePicker) look like a Select's options, scroll sideways on a phone, and picking one in DateRangePicker closes the popup. The month heading darkens while it's held.
  - **Lightbox:** the arrows stand over the picture's sides, and the count under it. **FilterBar:** a date range filter's field keeps both dates on one line. **DataGrid:** a cell being edited has its whole ring, and its text doesn't drop. **Navbar:** the menu button stands 8px from the last action. **StatusTracker:** a day without data fades the others too. **Tooltip:** a Kbd in it is a soft flat fill.
  - **SegmentedControl:** `invalid` and `--segmented-control-invalid` are deprecated and go in 22.0.0: one segment is always on, so there's nothing left to answer. Use a RadioGroup for a question people can leave unanswered. In a Field with an error, the control no longer draws a red edge; the message says it.

### Fixed

- Fixes to components and patterns.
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
- Fixes to components and patterns.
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
- More fixes to components and patterns.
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

## [20.1.0] - 2026-11-29

### Added

- DatePicker, DateRangePicker and FilterBar load their calendar or date-range picker the first time it opens, as a chunk of its own, instead of with the component. A project that imports DatePicker alone ships 14 KiB instead of 27, DateRangePicker 16 instead of 29, and FilterBar 31 instead of 49 (gzipped). The popup's contents can arrive a moment after the popup itself the first time it opens. `serupa-purge --components` keeps the styles of these parts.
- IconButton and ImageCropper take `shape="circle"`, the name Avatar and Skeleton use for the same shape. `shape="round"` still works, with a warning in development, until the next major release. SortableList's `onReorder` now also says which item moved, `{ item, from, to }`, the same shape as Kanban's `onMove`.

### Fixed

- AIChat: a suggestion longer than the column wraps onto more lines instead of pushing the page sideways (320px wide with text at 125%).
- Fixes in number, date and text entry, from a bug hunt:
  - **NumberInput** with `formatOptions={{ notation: 'compact' }}` reads its own text back: 1500 shows "1.5K" and stays 1500, where it turned into 1.5. A controlled NumberInput tells the app the rounded value when the field is left (10.004 typed as dollars is reported as 10, as shown).
  - **Typed numbers**: a currency prefix that ends in a dot ("Rs. 100", "Rp. 1.500") is no longer read as the decimal mark, which made 100 into 0.1.
  - **Typed dates**: a Chinese month written in words ("2025年十一月15日") reads as that month, not January.
  - **Input `mask`**: plain digits or letters inside the pattern ("0" in `99-0-99`) and an emoji at its start are no longer taken as typed characters.
  - **PeriodPicker**: changing `unit` turns the chosen period into the new unit (November 2026 becomes Q4 2026, then 2026).
  - **PhoneInput** with `countries` that leave out the locale's country and the US starts on the first listed country, not a US the menu doesn't offer.
  - **MentionInput**: after picking a mention, typing on doesn't reopen the list or call `onSearch` again; `mentionsIn` with an empty trigger returns no mentions instead of never returning.
  - **SegmentedControl**, **Form** and **FormErrors**: a value or field named like an object method ("toString") no longer crashes or shows as invalid.
  - **Form**: a restored draft keeps Date and File values, and a list saved shorter stays shorter.
  - **Input** with `type="email"` and `maxLength`: a paste past the limit is cut, counted and reported, where it threw.
- Fixes in overlays, feedback and navigation, from a bug hunt:
  - **Toast**: two toasts with the same title and different descriptions made of elements stay two; an action that shows a new toast under the same id keeps it; a toast shown while the tab is hidden waits for the tab.
  - **Tooltip**: disabled while open, then enabled again with the pointer gone, it stays closed; a hover while disabled doesn't show it later.
  - **Controlled overlays** (DatePicker, DateRangePicker, TimePicker, PeriodPicker and the rest built on the shared open state): every press asks `onOpenChange` again when the app keeps it open, not only the first.
  - **Tabs**: closing a focused tab next to the selected one moves focus to the selected tab, not the page.
  - **DataGrid**: an edit left by clicking a field outside the grid is saved and focus stays on that field.
  - **FilterBar**: turning a switch filter off in its editor keeps the editor open; the filter goes when it closes.
  - **Chart**: a heatmap with no series draws its labels at real positions.
  - **useSteps**: a start step that isn't whole opens a real step; with no steps, `next` and `goTo` do nothing.
  - **TableOfContents**: on a page too short to scroll, the first section is current; headings in a `hidden` part aren't listed until it shows.
  - **Virtual lists** with a header above the rows: past the height limit, ArrowDown moves down, not back up.
- Fixes in patterns, from a bug hunt:
  - **AccountSecurity**: a device signed out on its own stays signed out after "Sign out everywhere else".
  - **Checkout**: a saved card that has expired, or is no longer in the list, stops at the details with a message instead of going on to Place order.
  - **ProductCompare**: with "Only what differs" on and one product left, every feature shows again.
  - **Timesheet**: hours like 6.4 + 9.8 + 7.8 add up to exactly 24, so the day isn't rejected, and a 40-hour week doesn't say "0 hours under".
  - **SignAgreement**, **Quiz** and **ReturnRequest**: fixing one problem after a failed submit keeps focus in the field instead of moving it to the error summary mid-word.
  - **Approvals**: a decided request the app removes from `requests` still shows under Decided, where it crashed.
  - **PasswordReset**: `resetPasswordRules` rejects the whole email address however short its name part, an email with spaces around it, and a password of only spaces.
  - **Profile**: the photo preview's address is made and let go in step, so none leaks in Strict Mode and one shown again after `<Activity>` still loads.
- Fixes in the scripts and files that ship beside the components, from a bug hunt:
  - **theme.js**: a page's own `data-theme` with a brand of yours that has a digit in its name (`b2b-dark`) is kept instead of turning into `blue-light`, and `onChange` hears a change of mode that keeps the same colors (light to auto on a light system) when the switch crossfades too.
  - **serupa-purge** keeps a rule whose attribute selector holds a dot (`a[href$='.pdf']`), a `/*` inside a string (`content: "/* … */"`), and an `@import` whose address holds braces.
  - **serupa-migrate** leaves a prop value that is part of an expression (`{'left' === dir ? …}`) as it is, and a comment between props with an apostrophe in it (`// don't`) no longer stops it renaming the props after it.
  - **design-tokens/**: font stacks have one family per entry (`"Times New Roman"` was split wrongly), the `icon-size-*` tokens are references to the spacing they use instead of CSS values, and the type styles with letter spacing in em keep it instead of 0.
  - **dist/vscode/serupa.css-data.json** offers every token, the spacing, radius and type ones and the escaped names like `--spacing-0\.5` too, not only the colors.
- Combobox and CheckboxGroup now build with the React Compiler, so a parent that draws again no longer redraws them when nothing they show changed. Their behavior is the same; the import of each is a little larger.
- Button and Form are now optimized by the React Compiler, so they skip re-rendering when nothing they show has changed. Button's markup, events and form-status loading work as before.
- DateRangePicker: when its `locale` prop differs from the page's, both date fields carry that `lang`, as DatePicker's field does, so a screen reader reads the dates in that language. Referral and TeamMembers: the box for several email addresses asks for the email keyboard, and a phone no longer capitalizes, corrects or underlines the addresses.

## [20.0.0] - 2026-11-28

### Added

- Language packs for Bengali (`bn`), Thai (`th`), Persian (`fa`), Hebrew (`he`), Czech (`cs`), Romanian (`ro`), Greek (`el`), Hungarian (`hu`), Danish (`da`), Finnish (`fi`) and Norwegian Bokmål (`nb`), each at `@diki-stwn/serupa-ds/labels/<language>`. Persian and Hebrew read right to left. These 11 are beta: machine-checked and compared with established UI terms, but not yet read by a native speaker, so their words may change in a minor release. Fixed: in every pack, the table's "Select all" and "All selected" now show the count as the table formats it. German puts a space before `…` throughout, and a few words now match the term used elsewhere in their pack (Dutch, Polish, Russian, Arabic, Hindi, Portuguese, French).
- Watermark repeats the viewer's name, or a word such as "Draft", faintly across a document preview or the whole window (`fullPage`), so a screenshot or a printout shows where it came from. It is decorative: screen readers, find in page, selection, copy and clicks all pass through it. It follows the theme, renders on the server, prints, and steps aside under forced colors. Beta.

### Changed

- **Breaking.** The color tokens are named thing first, then variant, then state: `--primary` is `--surface-brand`, `--primary-text` `--text-brand`, `--on-primary` `--text-on-brand`, `--surface-muted` `--surface-sunken`, `--surface-page` `--background`, `--placeholder` `--field-placeholder`, `--danger-text` `--text-danger`, `--success-subtle` `--surface-success-subtle`, `--disabled-border` `--border-disabled`, and 54 more. `--surface-overlay` joins `--surface-raised`, `--border-overlay` and `--border-elevated` join `--border-raised`, `--border-control` joins `--border-strong`, and `--field-hover` and `--field-pressed` join `--surface-raised-hover` and the new `--surface-raised-pressed`. The old names, and their utility classes (`bg-primary`), still work and are deprecated until 21.0.0. `--border-control-pressed`, which nothing read, and `--textarea-resize-grip` (deprecated in 19.x) are removed.
- **Breaking.** Some values move so each state is one step from the one before it: `--surface-pressed` is zinc-200 (zinc-700 in dark; `pressed` was zinc-300 and zinc-600), `--surface-inverse` is white in dark, `--text-secondary` (was `text-muted-shaded`) is zinc-300 in dark, `--field-readonly` is zinc-100 in light, `--field-raised` is zinc-700 in dark, `--field-border` is zinc-600 in dark with its hover a step lighter, and `--surface-brand-subtle-pressed` is brand 200 (brand 800 in dark, 900 in Red, Orange, Pink and Rose Dark). New: `--surface-raised-pressed`, `--surface-brand-subtle-hover`, the `--control` ladder, `--field-disabled`, the raised field tokens, and hover and pressed for `--field-border-invalid`. A read-only field's gray text is `--text-secondary`, and a field in a Dialog, Drawer, Popover or elevated Card takes `--field-raised-placeholder`, so both keep 4.5:1.

**Migration:** run `npx serupa-migrate src --write` (`token-names-thing-first`): it renames each old token where it's read, where a theme of your own sets it, as `{color.<name>}`, and as a utility class in a class list. A theme of your own that set `--primary` keeps working once renamed; until then, `--surface-brand` and the rest are what components read.

### Fixed

- Calendar, Chart, EventCalendar, FieldList and Kanban are built by the React Compiler now, so they draw again only for the parts that change. Nothing they show or do is different.
- DatePicker and DateRangePicker are compiled by the React Compiler now, like most components: they re-render less, and each grows by about 1 to 2 KiB.
- Dialog and Drawer are now compiled by the React Compiler, so they re-render less. What they render and how they behave stay the same.
- FileUpload, FormattedNumber and Calendar's month and year grids are now compiled by the React Compiler, so they re-render less. What they render and how they behave stay the same.
- HoverCard and Image are compiled by the React Compiler now, like most components: they re-render less, and each grows by about 1.5 KiB.
- LoadMore and CommandPalette are compiled by the React Compiler now, like most components: they re-render less, and each grows by about 1 KiB.
- Input: card number, expiry, security code and postcode fields (by `autoComplete`), and masked fields such as an IBAN, now get `autoCapitalize="off"`, `autoCorrect="off"` and `spellCheck={false}` like email fields, so a phone doesn't capitalize, "correct" or underline a code. Any of the three you pass still wins. The Input, Field and Popover stories now give each field the type and autofill its label asks for.
- FormattedDate: a time rendered on the server now hydrates in Chrome before 119 without a mismatch. That Chrome writes a narrow no-break space before AM and PM, and the space is now the same no-break one everywhere.
- HelpCenter: the demo billing topic says "canceling", in American spelling like the rest of the copy.
- Watermark and Chart print their colors in Chrome and Edge 129 to 135 too: they now set `-webkit-print-color-adjust` beside `print-color-adjust`, so the mark and the chart's fills stay on paper with background graphics off.

## [19.2.0] - 2026-11-26

### Added

- Textarea: the count sits under the box, at its end (was inside the box). In a Field it shares a row with the hint or the error: the message at the start, the count at the end (mirrored right to left). With `actions` it still starts the actions row inside the box. The resize handle is the browser's own again, at its default size. New tokens `--textarea-count-gap` and `--field-end-gap`. Deprecated: `--textarea-resize-grip` (added in 19.1.0) no longer has an effect, since the handle is the browser's own; it is removed in 20.0.0. Drop it from your overrides.
- Tokens: a tidy-up of tokens used for the wrong job. Nothing looks different except Progress's ring, in light themes.
  - New token `border-elevated`: a line on the raised step (`surface-raised`), with the same values as `border-overlay` (zinc-200 in light, zinc-600 in dark). The outline Button's border (`--button-outline-border`) and the dividers inside an elevated Card (`--card-divider-elevated`) now use it. They read `border-overlay` before, the top layer's edge, though neither a button nor a card is in the top layer. A project that set `--border-overlay` to restyle outline buttons or elevated cards sets `--border-elevated` now.
  - Progress: the circle's empty part is the shared `track` gray, like the bar's (`--progress-ring-track`). It used `secondary`, the button fill. It is one step darker in light (zinc-200, was zinc-100), and the same zinc-700 in dark.
  - Deprecated: `border-control-pressed`. Nothing in Serupa reads it since Switch's off track took `track-pressed`. It keeps working, and is removed in 20.0.0. For a pressed control edge of your own, use `border-control-hover` or set the color yourself.
  - The token descriptions say where `border-control-hover` is used (Carousel's dots, no longer Switch's track) and where the dark #333338 of `surface-hover-raised` and `field-raised` comes from: zinc-800 and zinc-700 mixed half and half, between two palette steps rather than a new one.

### Fixed

- Switch: the thumb's stretch on a press is smooth. The extra 4px is now a copy of the thumb in its own color that eases toward the middle, and the thumb itself no longer resizes or shifts on a press. An on thumb no longer pokes past the end of the track and slides back when pressed or released. Reduced motion still turns it off.

## [19.1.0] - 2026-11-26

### Added

- Attachment (and FileUpload's rows): a failed file's message sits under its box, as a Field's error sits under its control: 6px below it (`--attachment-error-gap`), at the box's start edge, in 12px text with a 14px icon, with the card's padding under it before the next file. The box keeps its danger outline, and its name, kind, size and buttons.
- Calendar and EventCalendar: today is no longer semibold. Calendar marks it with its primary color and a small dot under the number (`--calendar-today-weight` now defaults to `font-normal`), in every picker built on it, such as DatePicker. EventCalendar's month view underlines today's number, as its agenda does.
- Chart: it comes in over 700ms (was 300ms, a panel's time), slow enough to follow: the line draws, the bars grow and the areas fade, and the points come in as the line reaches them. New token `--chart-duration-enter`. Still with reduced motion.
- EmptyState: `headingLevel={1}` makes the title the page's h1, for a whole page such as an error page. The Error pages pattern now uses one heading and one description: the EmptyState's title is the h1.
- Field: the hint sits under the control (with `group`, under the choices), above the error, instead of between the label and the control. It's still the first thing the control's `aria-describedby` names.
- Field: the hint and the message (error, warning, "checking…") are a size under the 14px label: `text-xs`, 12px on a 16px line. The message's icon is 14px (`--field-error-icon-size`, was 16px), centered on its first line.
- FilterBar: a chip answers as a button does. Under the pointer it fills with `surface-hover` (was an underline), and while held or while its editor is open with `pressed` (was primary text, `--filter-bar-chip-open` is now that fill). New token `--filter-bar-chip-bg-hover`. Its outline is the light `border-strong` a tag has (was `border-control`).
- Kbd has one height: every key is 20px tall wherever text is around it, in a sentence, a tooltip, Prose, KeyboardShortcuts and CommandPalette's rows. The default was 24px, which filled a whole line of body text and stretched 14px lines; CommandPalette and KeyboardShortcuts already drew 20px keys and look the same. Inside Prose, a Kbd keeps its own 12px sans label instead of turning mono 14px. A one-character key (K, ⌘, ↑) is now square, so ⌘ and K are the same width. `size="sm"` is now the quiet key for inside a control, such as the search button in a header: 16px (was 20px), a 1px outline all round in the light `border` color, and no + between its keys (screen readers still hear "Command + K"). New component tokens: `--kbd-border-sm`, `--kbd-border-bottom-width`, `--kbd-padding-x-sm` and `--kbd-gap-sm`. `--kbd-height-md` is now `spacing-5` (20px) and `--kbd-height-sm` `spacing-4` (16px): set them to bring the old sizes back.
- MentionInput: each @mention in the text now has a light brand tint behind it (`primary-subtle`), so mentions stand out from the rest of the text. New tokens `--mention-input-mention-bg` and `--mention-input-mention-radius`.
- Meter and Progress: the bar's track is the shared light gray `track` (the level Apple's controls use), with no darker edge (was the page's surface inside `border-control`). Every fill keeps 3:1 on the page; on the track, success, warning and danger fills can be under 3:1. `--meter-track`, `--meter-track-border`, `--progress-track` and `--progress-track-border` now default to `track`.
- PasswordInput: while Caps Lock is on, a caps-lock icon shows before the eye in place of the words "Caps Lock is on". The words stay as the icon's tooltip and for screen readers, which still hear them once and in the field's description.
- PhoneInput: the country menu is now Serupa's own searchable list instead of the browser's native picker. The "+62" button opens a list of the countries with a search field at its top: type a name, an ISO code or a calling code to find one. The box draws the one focus ring for the menu and the number alike, and the menu shades while it has focus. New tokens for the list: `--phone-input-listbox-bg`, `-listbox-border`, `-listbox-shadow`, `-listbox-radius`, `-listbox-max-height`, `-option-color`, `-option-bg-active`, `-option-indicator`, `-muted`, `-offset` and `-z-index`; `--phone-input-focus-ring` now colors the box's ring while the menu has focus.
- `sm:table-cell` and the other breakpoint variants of `table-cell`, so a table column can hide on a phone (`hidden sm:table-cell`).
- SegmentedControl: the segments are 2px apart, the same as the track's padding around them (`--segmented-control-padding` sets both).
- SignaturePad: the drawing box's outline is the field's border (`field-border`), as a Textarea has, not the stronger `border-control`. The line to sign on keeps 3:1.
- Slider: the track is the shared light gray `track` (the level Apple's controls use), as Switch's, Meter's and Progress's, in place of the dark `border-control` bar. The fill and the thumb's ring keep 3:1. A mark's tick past the fill is a line in `border-strong`, so it shows on the light track. New token `--slider-mark-off`.
- Softer control edges, and Switch's track fills come from track tokens.
  - **`border-control` is a soft line.** It is zinc-300 in light and zinc-600 in dark (was zinc-500 and zinc-400), with `border-control-hover` (zinc-400 / zinc-500) and `border-control-pressed` (zinc-500 / zinc-400) a step stronger each. It draws the edges of Meter and Progress tracks, Carousel dots, Stepper rings and lines, ColorPicker swatches, Rating's empty stars, Kbd, Splitter, ScrollArea's thumb and Avatar's offline dot. Like `field-border`, it is now under the 3:1 WCAG 1.4.11 asks of a control's edge, a deliberate design choice; more contrast (`data-contrast="more"` or the system setting) brings back 3:1+. To keep the old edge, set `--border-control: var(--zinc-500)` in light and `var(--zinc-400)` in dark.
  - **New `track-hover` and `track-pressed` tokens.** Switch's off track on hover and while held down now uses these fills instead of `border-strong` and `border-control`, with the same colors as before (zinc-300 / zinc-600 on hover, zinc-500 / zinc-400 pressed).
- Switch: off, the track is the light `track` gray in place of `border-control`, and the thumb is white in every theme (light and dark, on or off) with the small `elevation-part` shadow and no edge, as Apple's. The pending ring and the check on it keep 3:1 (a dark theme's `on-primary`). On the light track the off switch, and in dark themes the white thumb on the on track, are under 3:1, a design choice. New tokens `--switch-thumb-shadow` and `--switch-thumb-ink-dark`; `--switch-thumb` and `--switch-thumb-checked` now default to `white`; `--switch-track` now defaults to `track`, `--switch-track-hover` to `border-strong` and `--switch-track-pressed` to `border-control`.
- Switch: while held, the thumb grows 4px wider toward the middle of the track, as Apple's. New token `--switch-press-stretch`.
- TagGroup: a tag sets its words as a small Button does, 12px on a 16px line in its 24px (was 14px), with 14px icons, the check and the × (`--tag-group-icon-size`, was 16px). An avatar is 20px and sits inside the tag's border with 1px clear of it (`--tag-group-avatar-size`, was 24px, which covered the border), its initials 8px (`--tag-group-avatar-text`) so two letters fit with wider letter spacing. A plain tag's border is the light `border-strong` a field and an outline Badge have (`--tag-group-border`, was `border-control`); a picked tag keeps its 3:1 brand border.
- Textarea: the count is `text-muted`, like a Field hint (was `placeholder`), and the resize grip in Chrome, Edge and Safari is two thin lines in the same muted color, set in from the corner, in place of the browser's gray hatching. New token `--textarea-resize-grip`.
- New shared token `track`: the empty part of a track, zinc-200 in light and zinc-700 in dark, the level Apple's switches and sliders use. Switch, Slider, Meter and Progress use it, and it has the color utility classes (`bg-track`, `text-track`, `border-track` and the rest).

### Fixed

- Checkbox and Radio cards: a checked card under the pointer keeps its whole 2px primary border; the hover's gray border no longer replaces its outer half.
- ContextualHelp: the panel opens 2px from the button (was 8px), so it sits about 7px from the small "?" itself rather than 13px. New token `--contextual-help-offset`.
- CopyButton with a long label: the label ends with an ellipsis instead of being cut mid-letter, and shows in full as the title on hover, as Button's does. "Copied" now sits beside its check at the start, rather than in the middle of the wide button, and the labels cross-fade with the icons over the same time, so the check never shows beside "Copy" on the way back.
- Dialog and Drawer lock the page's scroll only while one is open as a modal. An open `<dialog class="srp-dialog">` drawn inside the page (as a picture or a static mock-up does, and as the docs' anatomy pictures of Image and Lightbox do) no longer stops the whole page scrolling.
- ErrorBoundary: Try again is a secondary Button, the way an Alert's main action is drawn (was outline).
- ErrorSummary: the box sits on the danger tint a danger Alert has (`danger-subtle`, was the page's surface); its text and links keep 4.5:1 on it. `--error-summary-bg`.
- Fab and FabMenu: a loading Fab's spinner is centered and as big as its 24px icon. Fab's rule that sizes its icon's SVG also stretched the spinner's ring to 24px inside Button's 16px spinner box, so it sat 4px low and to the end. The spinner now takes `--fab-icon-size`, as the icon does.
- FileUpload: the drop area's dashed outline is a field's border (`field-border`, was the darker `border-control`), so under the pointer it darkens to `field-border-hover` instead of turning lighter. Its error is a Field error's new size, 12px with a 14px icon.
- FilterBar: in an editor's list of choices, a focused checkbox or radio shows its whole focus ring; the scrolling list cut it off at the edge.
- Accessibility: remove buttons on badges and tags take a bigger press on touch screens. On a touch screen, the × on a removable Badge takes a 44px press, and TagGroup's × a 44px-tall one.
- Docs and copy: one spelling and one voice everywhere. Pattern screens say "Canceled", "Gray" and "Color" (American spelling, as the tokens and props do); the course page ends on "You’ve finished every lesson." without an exclamation mark; the server error page's title says what failed ("We couldn’t load this page"). Every pattern and block guide now has its own "When not to use it" section. Token descriptions say "gray", and Switch's describe the loading ring by its current prop name. Guides drop stale version history and internal file paths, use `SkipLink` for the skip link, name `IconButton`'s `label` and Button's `loadingLabel`, and fix a few slips ("Less-used commands", "goes around", "Start icon" and "End icon").
- Fixes from the Gemini review:
  - **Form drafts never keep a shown password.** A password shown with PasswordInput's Show password button became a text field and was saved in the draft. Fields marked `current-password` or `new-password` are now left out too.
  - **EventCalendar's arrows point the right way in right-to-left pages.** Previous and Next were turned round twice, so they pointed left-to-right.
  - **FileUpload takes nothing inside a disabled `<fieldset>`**, as a native file input. Before, a dropped or pasted file was still added.
  - **PhoneInput reads a pasted number in any script.** A number written in Arabic-Indic, Persian or full-width digits is read correctly, and so is an Argentine mobile in international form with its 9 (+54 9 11 2345-6789). Before, the first came out empty and the second was one digit too long.
- Faster scrolling and a smaller first script, from the Gemini review:
  - **`dist/theme.js` is minified** (about 1.5 KB gzipped, down from 3.2 KB). It still carries its version banner and still works pasted into an inline `<script>`. Its notes stay in the guides.
  - **Open menus, popovers and pickers follow a scroll once a frame**, from a passive listener, so scrolling the page never waits on them.
  - **Virtualized lists and tables leave the wheel to the browser** unless they are past the 15-million-pixel limit, where they have to move the rows themselves. Scrolling a long Table or Combobox list no longer waits on a wheel listener.
  - **A DataGrid paste or delete over many rows** reads the changes once, not once per row.
- Slider with `marks` on a long range (0 to 100,000) spreads its ticks over the whole track. Before, they stopped after 1,001, a tenth of the way along.
- StatusTracker draws when a day's date doesn't read as one, leaving that day unnamed. Before, it threw and the whole strip was lost.
- CommentThread keeps another comment's edit box open, with its draft, when an earlier save settles after it opened. Before, the save closed it and the draft was lost.
- InlineEdit: its error follows Field's message, 12px text with a 14px icon centered on the first line.
- A date typed in the Persian calendar (`fa-IR`) reads as its own day. The first of Ordibehesht through Mehr read as the day before, the first of Farvardin after a leap year read as no date, and a day a month doesn't have (31 Mehr) read as the next month's first.
- Table: on a phone (below 640px) each cell keeps 8px a side rather than 12px, so a table fits a 390px screen more often. `--table-padding-x` still sets it everywhere.
- Transactions: on a phone the date and the category show under each description rather than in columns of their own, so the table fits a 390px screen in every language with money in and money out still in their own columns.
- Invoice: on a phone each line's quantity and price show under its description ("2 × $1,200.00"), so the lines fit a 390px screen in every language.
- List with search and filters: on a phone each project's owner shows under its name, so the table fits with the date still on one line.
- FormattedDate: a date with a time wraps between the two, never inside either ("Nov 12, 2026," then "8:00 AM"), with the same words. Activity log's When column wraps this way on a phone.
- Billing: an invoice's date reads in the locale's medium style, as in List search and Referral, and a failed payment's status says "Failed".
- Referral: a long email breaks after its @ rather than pushing the table wider.
- API keys, Data import: their tables pin the first column (API keys also the last) when they scroll sideways on a phone.
- SortableList: the row being moved, from the keyboard or the pointer, now carries the one focus ring around the whole row, and its handle's own ring hides, instead of a primary border with the handle's ring inside it. A row picked up with Space can now be dragged with the pointer too: dragging its handle carries it on, and dragging another row's handle puts it back and drags that row. Each row starts 8px before its handle (was 4px; `--sortable-list-item-padding-start`).
- ButtonGroup and SplitButton: the line between two attached primary buttons is one clean 1px line from top to bottom. It was the second button's start border, which met the clear top and bottom borders at an angle and left a notch at each end.
- StatusTracker: a day without data is outlined in the light `border-strong` a tag and an outline Badge have (was `border-control`, which stood out more than the days with data). `--status-tracker-none`.
- Stepper: horizontal, it spans its box even when that box centers its content (a centered grid). It was as narrow as the line under the circles, so in compact mode the circles overlapped and the lines didn't show.
- Textarea: the field is positioned (`position: relative`), so its text paints over a layer placed before it, such as MentionInput's mention tints.
- Textarea's top and bottom padding now counts its 1px border, so one row is as tall as an Input or a Button of the same size: 24, 32 and 44px (it was 26, 34 and 46, the border sitting outside a control-height field). Every Textarea is 2px shorter. In ChatComposer, the one-line message field and Send are now the same 32px and share their top and bottom edges.
- ToggleGroup and attached ButtonGroup: choosing another toggle no longer hides the shared line for a moment. Neighbors share one border line, drawn by the button on top; the order switched at once while the border colors faded, so the newly on button covered the other's line in its old gray for 150ms. The border color now switches at once in an attached group, and the fill still fades.

## [19.0.1] - 2026-11-25

### Changed

- Patterns: in Saved items, a sold-out item's Remove button is alone in its row, so its word now starts where the card's text starts instead of 9px in. Its padding and border sit past the edge, so the hover fill still shows the whole button.

### Fixed

- Form: the `checks` prop's description held a whole example in one line of code, which made Form's props table 254px wider than the docs page at 1280px. It now says the same in words.

## [19.0.0] - 2026-11-25

### Added

- A component's state is an attribute you can select on, and the `--state` modifier classes are deprecated (ADR-0025).
  - **Added:** state attributes on the element that changes, present or absent: `data-disabled`, `data-readonly` and `data-invalid` on the fields (Input and every field built on it, Textarea, Select, Checkbox, Radio, Switch, PinInput, SegmentedControl, Slider, Rating, ColorPicker, FileUpload, SignaturePad, CascadeSelect, PeriodPicker, Field, InlineEdit and others), `data-selected` on picked items (Calendar days, List items, Table rows, TreeView items, TagGroup tags, DataGrid cells), `data-current` on the current page or link (Breadcrumb, Pagination, Navbar, Sidebar, BottomNav, PeriodPicker), `data-active` on the option the keys are on (Combobox, CommandPalette, MentionInput, TimePicker, PinInput's box), and `data-loading`, `data-checked`, `data-empty`, `data-today`, `data-outside`, `data-over`, `data-dragging`, `data-done` and `data-error` where those states were classes.
  - **Changed:** the components' own stylesheets select these attributes, or `data-state` and ARIA where they already say the state, instead of the classes; a ToggleButton that is on is `[aria-pressed="true"]`. Nothing looks different.
  - **Deprecated:** the `--state` modifier classes (`.srp-input--invalid`, `.srp-list__item--selected`, `.srp-navbar__link--active`, …). They are still written in 17.x and 18.x and removed in 19.0.0. Select `.srp-input[data-invalid]` and the like instead. The docs' Customizing page lists the rule, and `STATE_CLASSES` in `tools/test/state-hooks.mjs` maps each class to its attribute.

### Changed

- One rule for how urgent an announcement is: danger interrupts, everything else waits.
  - **What changes:**
    - Alert with `tone="warning"` is `role="status"` now, not `role="alert"`, so a screen reader says it at the next pause instead of cutting in. Only `tone="danger"` is `role="alert"`, as a danger toast is the only toast said at once.
    - SaveStatus says its error at once (an assertive live region), not politely, so a failed save is as urgent as a danger toast about the same failure. "Saved" still waits its turn.
  - **Migration:** nothing to rename, and nothing to do for most pages. A warning that must stop people before they act passes `role="alert"` itself: `<Alert tone="warning" role="alert">`.
- `design-tokens/` keeps a theme as its mode and its brand's overlay, not 34 whole files.
  - **What breaks:** `design-tokens/themes/<theme>.tokens.json` is gone. `themes/light.tokens.json` and `themes/dark.tokens.json` hold the alias colors (the default brand's), and `brands/<theme>.tokens.json` holds the aliases a brand sets apart from them. A tool that loaded one theme file by path (a Tokens Studio or Style Dictionary setup) loads the mode file, then the overlay.
  - **Why:** the deep audit of 21 Nov 2026 found 34 whole files that differed in a handful of values each, 55% of `design-tokens/`. The folder goes from 2.4 MB to 1.3 MB, in the package and in every checkout.
  - **Migration:** for `violet-dark`, load `serupa.tokens.json`, `themes/dark.tokens.json`, then `brands/violet-dark.tokens.json` (later files win). `tools/tokens/style-dictionary.config.mjs` shows it for Style Dictionary.
- VirtualList is part of List, and Loader is a ring, dots or text.
  - **What changes:**
    - VirtualList is removed. A List of thousands of rows takes `ListVirtualItems` inside it, as a Table takes `TableVirtualBody`: `<List aria-label="Members" variant="card"><ListVirtualItems count={people.length} renderItem={row} /></List>`. The List's own props (`variant`, `divided`, `as`, `aria-label`, `className`) stay on the List, and `count`, `renderItem`, `itemKey`, `estimatedItemHeight` and `overscan` go to ListVirtualItems. It draws, scrolls and reads as before. The list is `data-component="list"`, `--virtual-list-height` is `--list-virtual-height`, and its focus ring is `--list-focus-ring`.
    - Loader keeps `variant` `ring`, `dots` and `text`. `variant="skeleton"`, deprecated in 18.x, is gone: use `<Skeleton>`, with the same `shape`, `lines`, `size`, `label`, `delay` and `loading`. `spokes` and `pixel` are gone, with `pattern`, `glow`, `LoaderPattern`, `LoaderShape` and the `--loader-skeleton-*`, `--loader-pixel-*` and `--loader-spokes-*` tokens. A removed variant draws the ring.
  - **Migration:** `serupa-migrate --from 18` rewrites a VirtualList as a List with ListVirtualItems inside, a skeleton Loader as a Skeleton, a spokes or pixel Loader as the ring, `LoaderShape` as `SkeletonShape`, and the renamed tokens. It lists a VirtualList with spread props, `VirtualListProps`, and the pixel and spokes tokens, to change by hand.
- Patterns: section headings on app screens are 18px everywhere, as in 48 places already. Agenda, Approvals, Data export, Poll, Product page, Recipe, Send money and Multi-step form's steps used 20px. Send money's "Sent to …" and Multi-step form's "Application sent" are now 24px, like the confirmation in every other pattern. Docs (Foundations): the Type roles say when a section heading is 24px (a page's own sections, as in an article) and when it is 18px (`size="lg"`, a section on an app screen below its h1). A new check draws every pattern story and fails on an h2 of another size, with the documents and headlines that keep 24px named and explained.
- Every dark fill is a touch lighter than its light theme's shade, and no more: the brand, success, warning, info and danger, as Apple's system colors are a touch brighter in dark. Badge's palette solids are the light theme's step in dark too.
  - Changed: a dark theme's fill is its light theme's shade lightened in OKLCH (hue and chroma kept) as far as 3:1 on a raised dark card asks, and always by at least 0.02 of lightness while the text on it keeps 4.5:1. Blue Dark's `primary` is #2b6af2 (`blue-600` is #2563eb). Orange, Amber, Lime and Green Dark move by 0.02; the other brands were already lighter than that. `serupa-brand` makes a dark theme the same way.
  - Changed: in dark themes `success` is #23a950 and `success-hover` #2ecc64 (were `green-500` and `green-400`), `warning` #e07d17 and `warning-hover` #fca41d (were `amber-500` and `amber-400`), each the light theme's `green-600`, `green-500`, `amber-600` and `amber-500` a touch lighter, with the same dark text on them as in light. `info` is #1e77b0 and `info-hover` #1d6693 (were `sky-400` and `sky-300`): `sky-700` and `sky-800` lightened as far as 3:1 on a raised card asks, and `on-info` is white (was `sky-950`). `danger`, `danger-hover` and `danger-pressed` are #e22e2c, #bf2422 and #9f2220 (were `red-600`, `red-700` and `red-800`), as far as white text keeps 4.5:1. More contrast keeps its own shades; the `*-text`, `*-subtle` and `*-border` tokens are unchanged.
  - Changed: Badge's palette solids (`tone="violet" variant="solid"` and the other 17 families) are the light theme's step, 600 or 700 under white text, in dark themes too (they were 400 under 950 text). Hover and press darken them, as in light.
  - Changed: Alert's info icon (`--alert-icon-info`) and EventCalendar's info bar (`--event-calendar-info-tone`) read `info-text`, the same `sky-700` in light and `sky-300` in dark, so each stays 3:1 on its tint.
  - Changed: the contrast pair for `info` on the page is 3:1, what an icon or fill needs (WCAG 1.4.11); info text uses `info-text`.
  - **What breaks:** text set from `--info` on a dark page is 3.6:1, under the 4.5:1 text needs; `--success` and `--warning` are darker in dark than they were. Code that put dark text on `--info` in dark gets 2.9:1: use `--on-info`. A custom mark on a dark tint drawn with `--info` may fall under 3:1. In dark, `--danger` and the status fills are hex values, not palette steps.
  - **Why:** a dark theme's status fills were a palette step or two lighter than the light theme's, with info's text flipped from white to dark, so a status read as another color after dark; and a fill that was the very same shade in both modes looked dull on a dark page. 18.0.0 made the brand fill the light theme's in dark; 19.0.0 gives every fill that rule, a touch lighter (ADR-0026).
  - **Migration:** text in a status color uses `--success-text`, `--warning-text` or `--info-text`, and text on a fill uses `--on-success`, `--on-warning` or `--on-info` (by hand). A theme that wants the old dark shades sets them itself: `[data-theme$="-dark"] { --success: var(--green-500); --info: var(--sky-400); --on-info: var(--sky-950); }`. A `serupa-brand` theme made again gets the new dark fill.
- Tokens nothing used are removed, and a theme is its colors.
  - **What breaks:**
    - `--field-action` is merged into `--primary-text`, which holds the same color in every theme. Its classes (`text-field-action` and the rest) go with it, and `serupa-brand` now picks a `primary-text` that also passes 4.5:1 on a field.
    - The `gray`, `neutral` and `stone` ramps are removed (44 tokens no component, alias or brand read). `zinc` is the neutral every alias uses, and `slate` stays as a cooler grey.
    - `--rounded` and the bare `rounded` class are removed: they were `rounded-sm` under an older name. `--motion-ripple` and `--motion-ripple-fade` are removed: no component has used them since Button and Badge dropped their ripples.
    - `serupa-brand` no longer takes `--corners` or `--motion`, and says so. Corners are their own setting (`data-radius`), for every brand at once.
    - theme.js no longer moves a theme saved by 4.x under the `diki-theme` key.
  - **Why:** the deep audit of 21 Nov 2026 found these tokens unread outside their own definitions, `field-action` equal to the brand text color in all 34 themes, and two brand options against the rule that a brand sets its colors and nothing else.
  - **Migration:** `serupa-migrate --from 17` (`tokens-removed`) rewrites `--field-action` and the `*-field-action` classes to `primary-text`, `--rounded` and the `rounded` class to `rounded-sm`, and the ripple tokens to `--duration-500` and `--duration-300`; it lists each `--gray-*`, `--neutral-*` or `--stone-*` to move to `zinc` or `slate`. For a brand made with `--corners sharp` or `round`, set `data-radius` on `<html>`; for `--motion`, set the `--motion-*` tokens in your CSS.
- The package ships Inter split by script only.
  - **What breaks:** `fonts/InterVariable.woff2` and `fonts/InterVariable-Italic.woff2` (the whole fonts, 740 KB) are gone from the package. `tokens.css` never loaded them: it loads the files split by script (`fonts/InterVariable-latin.woff2` and the rest), with a `unicode-range` each, so a page that uses `tokens.css` sees no change. A page that linked a whole font itself links the split files, or takes `--font-sans` from `tokens.css`.
  - **Why:** the deep audit of 21 Nov 2026 found the whole fonts shipped beside the split ones that every page loads.
  - **Migration:** replace a link to `fonts/InterVariable.woff2` with `tokens.css`'s faces (`import '@diki-stwn/serupa-ds/tokens.css'`), or with `fonts/InterVariable-latin.woff2` and the other scripts your text uses.

### Fixed

- Checkbox, Radio, Switch, TreeView: Keep description text and tree item labels selectable so policy text and item names can be copied.
- FileUpload: Fall back to known file extensions when `File.type` is empty under wildcard `accept` patterns such as `image/*` (for example HEIC uploads).
- Input: Support optional `?` slots in `mask` patterns for variable-length identifiers such as 12–19 digit card numbers and 15–34 character IBANs.
- Table: Append a localized printed summary row ("Showing 5,000 of …") when `TableVirtualBody` prints more than 5,000 rows, and document the print cap.
- SignaturePad: Read coalesced pointer events (`getCoalescedEvents()`), smooth multi-point strokes with midpoint quadratic curves, and batch live redraws via `requestAnimationFrame`.
- DatePicker, DateField: Convert native Buddhist, Persian, Japanese era, and ROC dates to Gregorian in `parseDate`, and reject unparseable Latin era prefixes instead of stripping them.
- PhoneInput: Add landline minimum lengths and major area-code formatting patterns across 11 countries so valid landlines format properly and report as complete.
- Labels: Isolate opposite-direction caller strings with Unicode FSI/PDI in Arabic labels, and route remaining Arabic counted-noun labels through CLDR 6-form plurals.
- Email kit: Add Outlook.com `[data-ogsc]` and `[data-ogsb]` dark-mode CSS overrides alongside `prefers-color-scheme`.
- Brand generator: Keep `primary-subtle` at soft tint chroma for bright yellow seeds and preserve dark primary identity for near-black seeds instead of collapsing to mid-grey.
- Button: Dark-theme hover and pressed states darken custom `--btn-bg` colors just like light themes instead of lightening toward low-contrast white text.
- Chart: Data table view spans the full chart grid width, and axis tick rounding preserves precision for large values.
- ErrorSummary: Added `role="region"` so `aria-labelledby` is attached to a valid landmark role.
- Accordion: Only set `aria-labelledby` on panels that carry `role="region"` (open panels when the group has six or fewer items).
- Form: Catch synchronous throws and rejected promises from `onSubmit` and async field validators, showing the error alert and clearing `submitting`.
- Slider: Ignore Enter key presses during IME composition so confirming a character does not commit the slider value early.
- RelativeTime: Preserve signed zero for past timestamps (`"0 seconds ago"`) and avoid overshooting calendar months across short months such as February.
- Duration: Treat `Infinity` and `-Infinity` as empty values instead of rendering `∞:NaN:NaN` or `PInfinityD`.
- FileUpload: Return an empty string from `formatFileSize` for `Infinity`, `-Infinity`, `NaN`, and negative byte counts.
- NumberInput: Guard `snap`, `step`, and `largeStep` against non-finite or non-positive values so stepping never produces `NaN`.
- Avatar: Skip common honorifics and suffixes when computing initials when other words remain.
- Table: Keep full opacity on idle sort icons so they maintain 3:1 non-text contrast against table headers.
- Labels: Honor locale-formatted values in `ratingStars` and `ratingValue` across all translated label packs, and use full Arabic CLDR plural forms for `chatThoughtFor` and `statusSummary`.
- Tokens: Order `InterVariable` `@font-face` rules with the `latin` subset last so browsers fetch only the needed subset.
- Debug: Compare unrounded WCAG contrast ratios and floor the reported ratio to two decimals so values just below 4.5:1 are flagged as failing.
- DateField's `value` now warns once in development when a controlled value turns undefined, as the other form controls do.
- `useTokenValue` follows `data-shadow` and `data-type-scale` too, so a chart or canvas that reads `shadow-md` or `text-3xl` changes with them. debug.js's Theme panel offers all 17 brands and no longer a `depth` setting nothing reads, and `forEachTheme`'s error names the package once.
- Patterns: in Price estimate, "Talk to sales" sat 6.5px above the middle of the "Start a 14-day trial" button beside it, because the row stretched the link to the button's height with its text at the top. The two now share a middle line, as in Data import. Fixed (AppShell): the footer's sides now follow main's padding (16, 24 or 32px by width), so its text starts where main's content does. It was a fixed 24px, 8px off on phones and wide screens. `--app-shell-footer-padding`, when set, still pads every side. Changed (Patterns): Page shell's "Recent" heading is the 18px section heading the other patterns use, and its list says "Help center". Changed (Patterns): Email preferences' "You won't get these emails any more" heading is 24px, like the confirmation every other pattern shows after a send ("Message sent", "You're booked"). It was 20px.
- Fixes in ten components and the shared code:
  - PhoneInput keeps the first digits of an international number that start like the country's trunk prefix, such as "+7 800…", a toll-free number in Russia.
  - TransferList no longer breaks when an uncontrolled list's options stop holding a chosen value; that value is left out.
  - FilterBar treats a date with month 13 or month 0 as malformed, rather than rolling it into the next or the last year.
  - CascadeSelect makes an option whose loaded children are none a last step, rather than opening an empty column.
  - ImageCropper is ready again when its src goes back to the first image before the second one loaded.
  - Chart's heatmap shows the cell under the pointer, near a cell's edge as well, rather than the next column's.
  - mentionQuery finds no mention when the caret is before the trigger or inside a trigger of two characters.
  - CodeBlock counts lines from 0 with startLine={0}, and line 0 can be highlighted.
  - SerupaProvider keeps its settings when labels written inline leave out a key that was undefined before.
  - A control drawn from spans and divs, such as Slider, is disabled in the legend of a disabled fieldset that sits in another disabled fieldset, as native controls are.
- Badge with `max={0}` uses the lowest max, 1 ("1+"), rather than the default 99.
- Invoice's sums are whole cents: three at 0.10 is 0.30, and `onPay` gets the total shown, not 0.30000000000000004.
- SessionTimeout stays signed out when "Stay signed in" or activity is answered only after the session ran out, since `onExpire` was already called.
- Fixes in the patterns and blocks:
  - Checkout reads "1/27" typed in the expiry date as 01/27: a slash after one digit ends the month.
  - Profile keeps showing a new photo once it's saved, rather than a broken image.
  - ShareDialog keeps someone removed and then invited again: closing doesn't remove them, and they are listed once, with the new access.
  - Donation's fee that covers the card's cut isn't a cent more for the rounding of the arithmetic.
  - Booking starts at the guests a place sleeps when that's fewer than two, and never books more.
  - Transactions that arrive after loading show the newest month, not every month at once.
  - TeamMembers lists an invite revoked and then sent again, with the new role, and doesn't revoke it when the toast closes. Removing the last member that can be removed moves focus to the heading.
  - AddressBook makes the first address added after the default was removed the default.
  - Appointment says there are no free times when the only free times are before today.
  - SignUp's "Not your email address" rule isn't met by the whole address when its name part is short.
  - CommentThread bolds every mention at its own place: "@Ayub" isn't Ayu, and Ayu named twice is bold twice.
  - DataImport numbers each row by the line it starts on in the file, past empty lines and cells of more than one line.
  - DataExport says a size that rounds to 1,000 of a unit as 1 of the next: 999,950 bytes is 1 MB.
  - EmailPreferences takes away the "Couldn't turn them back on" message once trying again works.
- `npx serupa-usage` counts the package's imports in code written without semicolons, where an import from another package came first; it used to miss them.

## [18.0.0] - 2026-11-22

### Added

- FileUpload draws each chosen file as an Attachment, so a file looks the same in both: the row now says its kind before the size ("PDF · 240 kB"), and its classes are Attachment's (`srp-attachment__*`) inside `srp-file-upload__item`. FileUpload's row tokens still set the row's colors, corners and padding. Attachment gains `thumbnail`, shown in place of the kind's icon, and `done`, which says "Complete" with a check after the size, with a new token, `--attachment-done`.
- Patterns: Sign agreement, a page to read an agreement and sign it. The agreement scrolls in a ScrollArea the keyboard can reach, a box says you agree, and the signature is a SignaturePad, drawn or typed. `onSign` gets the signature; serupa-add offers it like the other patterns.
- Patterns: Stock count, a page to count stock into a DataGrid like a spreadsheet, with how many are counted and how many differ from the record said as counts go in. A Toolbar holds a ToggleGroup for the row size and a Columns button whose Dialog picks columns with a TransferList. `onSave` gets the counts; serupa-add offers it like the other patterns.
- Skeleton is a component of its own: `<Skeleton>` takes the same `shape`, `lines`, `size`, `label`, `delay` and `loading` as `<Loader variant="skeleton">`, with its own classes (`srp-skeleton…`) and tokens (`--skeleton-*`). `tone` is `neutral` or `inverse`. The blocks, patterns and components that drew a skeleton Loader draw Skeleton now. `<Loader variant="skeleton">` keeps working and is deprecated: the next major removes it, with a codemod.

### Changed

- Dark themes fill with their light theme's own brand shade, and brand text has its own token. A primary button, a checked box, the selected day, a Switch that's on and a Progress bar are the same color in light and dark, under white text in both: in Blue Dark the fill was `blue-400` (#60a5fa) with `blue-950` text, and is now #2968f0 with white text, `blue-600` (#2563eb) lightened only as far as 3:1 on a raised dark card asks. Links, icons, the line under a tab and outline buttons in dark keep the lighter shade they had, as the new `primary-text`.
  - Added: `primary-text` and `primary-text-hover`, the brand as text, a line, a border or an icon: the same shade as `primary` in light themes, brand 400 and 300 in dark (what `primary` and `primary-hover` were), 4.5:1 on every surface and tint. With them the `text-primary-text`, `border-primary-text` and other utility classes.
  - Changed: in dark themes `primary`, `primary-hover` and `primary-pressed` are the light theme's shades, each a little lighter (no brand moves more than 0.07 of OKLCH lightness), and `on-primary` is white. Hover and held down go darker in dark themes too, as in light. With more contrast a dark theme keeps brand 300 under brand-950 text. Yellow Dark is unchanged: the bright `yellow-400` under `yellow-950` text.
  - Changed: Yellow Light fills with the bright `yellow-500` under `yellow-950` text (it was `yellow-700` under white, which read as brown), with hover #d9a500 and held down `yellow-600`.
  - Added: `primary-edge`, a 1px edge just inside a `primary` fill that has no text on it, for a theme whose fill is under 3:1 on the page: `yellow-700` in Yellow Light (`yellow-500` is 1.9:1 on white), transparent in every other theme. Checkbox, Radio, Switch, Slider, Progress, Meter, TreeView, Stepper, Calendar, PeriodPicker, Pagination, pill Tabs, Carousel, Timeline and NotificationCenter draw it. Progress's ring has a second arc under the first for it. Each draws it through its own component token (`--checkbox-edge-checked`, `--switch-track-edge-checked`, `--progress-fill-edge` and so on).
  - Added: `--switch-pending-checked`, the loading ring on an on Switch's thumb. `--switch-pending` is now the ring on the off thumb only, and defaults to `primary-text`.
  - Changed: every component token for brand text, an icon, a line or a border points at `primary-text` (Link, Button's secondary and link variants, Tabs' line, Badge's subtle and outline, ToggleButton, TagGroup, the checks in Select, Combobox and TimePicker: 51 tokens in 34 components); the fills keep `primary`. Bare links and the text caret take `primary-text`.
  - Changed (serupa-brand): a brand's dark theme is made the same way: its fill is the light theme's, lightened as far as 3:1 on a raised card asks, with white text, and `primary-text` is the shade that passes as text.
  - **What breaks:** CSS that sets text from `--primary` (or uses `text-primary`) is the fill's shade in dark themes, about 3.6:1 on a dark card instead of 7:1. A theme made by `serupa-brand` before 18.0.0, or written by hand, sets `--primary` and not `--primary-text`, so its links and outline buttons draw in blue until it's made again. Code that counted on `--on-primary` being dark in dark themes (an icon drawn on a custom brand-400 fill) gets white. In Yellow Light, text on `primary` is dark, and a custom mark filled with `primary` (no text on it) is 1.9:1 on white without an edge.
  - **Why:** a dark theme's brand color was two or three palette steps lighter than the light theme's, with the text on it flipped from white to dark, so the two modes read as different brands. One token did two jobs with different needs: a fill has to carry white text (a mid shade), and text on a dark page has to be light. Danger already worked this way, `red-600` under white in both modes with `danger-text` for text.
  - **Migration:** `serupa-migrate --from 17` turns `color: var(--primary)` into `color: var(--primary-text)` (and `-hover`), and the `text-primary` classes into `text-primary-text`; it lists each theme file that sets `--primary` without `--primary-text` (`serupa-migrate` makes it). Make a `serupa-brand` theme again with the same command (`npx serupa-brand acme "#0f766e" -o src/acme-theme.css`). In a hand-written theme, set `--primary-text` and `--primary-text-hover` to what `--primary` and `--primary-hover` were, and in dark give `--primary` the light theme's shade with `--on-primary: var(--white)`. A page that set `--switch-pending` for an on Switch sets `--switch-pending-checked` too. Give a custom mark filled with `primary` the edge: `box-shadow: inset 0 0 0 1px var(--primary-edge)`.
- Four leftover names take the shared ones, and the old names are gone.
  - **Added:** `surface` on Button, IconButton, Link, Divider and everything built on Button (CopyButton, ToggleButton, Fab, FabMenu). `surface="dark"` draws the control in white for dark media, and `surface="light"` draws it in black for light media.
  - **Removed:** `onMedia`, which `surface` replaces with the same values. A prop named `on…` reads as an event handler, and lint rules and codemods treat it as one.
  - **Added:** `emptyText` on TagGroup and NotificationCenter, the name Combobox and CommandPalette already use.
  - **Removed:** `empty` on TagGroup and NotificationCenter, which `emptyText` replaces.
  - **Added:** Toaster `placement="top"` and `placement="bottom"`, centered, the way a Placement names the middle.
  - **Removed:** Toaster `placement="top-center"` and `placement="bottom-center"`. An unknown placement takes the default, `bottom-end`.
  - **Added:** the `ToasterPlacement` and `FabPlacement` types, named after the prop they type.
  - **Removed:** the `ToasterPosition` and `FabPosition` types.
  - **What breaks:** `onMedia`, `empty`, `placement="top-center"`, `placement="bottom-center"`, `ToasterPosition` and `FabPosition` no longer exist. TypeScript names each, and at run time the old props do nothing.
  - **Why:** one idea has one name in every component (CONTRIBUTING, API naming table). Diki asked for every held breaking change to go out in 18.0.0 rather than wait for another major.
  - **Migration:** `npx serupa-migrate --from 17` renames all of them: `onMedia` to `surface`, `empty` to `emptyText` on TagGroup and NotificationCenter, `top-center` and `bottom-center` to `top` and `bottom` on Toaster, and the two types to `ToasterPlacement` and `FabPlacement`.
- Patterns: layout and alignment details found in an eye review of the screens.
  - Order history: "View order" is a small outline button, the same size and weight as "Buy again" beside it, instead of a link next to a button.
  - Saved items: "Sort by" (was "Sort") sits above a select at its own width, as Reviews' "Sort by" does; the horizontal Field had stretched the select to half the page.
  - Transactions: the Month select is its own width rather than stretched across half the page beside the summary.
  - Status page: a past incident's updates are the same 14px text as an open incident's, which sits in a Card.
  - Notifications: each notification's description starts under its title, not under the unread dot, as in NotificationCenter's drawer.
- Patterns: 66 patterns lay out their page with Container and Stack, as the guide tells apps to, instead of utility classes on `<main>`. main is a Container (`as="main"`), at the size nearest the old width: prose, 672px, for the narrow pages, then md, lg or xl at 768px, 1024px or 1280px, with Container's side padding, which grows from 16px to 24px and 32px on wider screens. Its content sits in a Stack with the gap it had. Pages that were 896px or 1152px wide become 1024px or 1280px.
- Patterns: three patterns now use components no pattern showed before. Product page's View full size opens a Lightbox at the picture showing, and moving through it moves the Carousel. Contact form's topic is a CascadeSelect, a kind and then what about it, so `topic` is now a path such as "order/late". Job application takes up to 3 links to your work in a FieldList, sent as `links`.
- Patterns: five more components no screen used are now in one. Account security's two-step setup shows a QRCode of the key to scan, with the key as text beside it as before. Profile has a Time zone field, a TimeZonePicker, saved as `timeZone`. File browser's Move dialog picks the folder from a TreeView, so a folder inside another can be chosen (`BrowserFolder.children`). API keys show each key's last four characters with MaskedValue, read as "Deploy bot key ending in 7Qx2", and the Access heading has a ContextualHelp that says what each kind allows.
- Patterns: three more components no screen used are now in one. Article's author name links to their page when `author.href` is set, and hovering or focusing it previews them in a HoverCard, with `author.bio` and a link to all their posts. Expense report's Send for approval is a SplitButton whose menu has Save as draft (`onSaveDraft`). Profile frames a new photo with an ImageCropper under the upload, and `onSave` gets the square to keep as its third argument.
- Patterns: three more components no screen used are now in one. Onboarding has Take a quick tour, a Tour that stops at the setup checklist and at the projects. Page shell has Search in its Navbar, and ⌘K or Ctrl+K anywhere, opening a CommandPalette of the workspace's pages and projects. Settings form picks the color behind your initials with a ColorPicker (`Profile.color`), which checks a color of your own against the white letters.
- Patterns: three more components get a screen. Notifications draws its list as a VirtualList, so a year of them stays quick, with a story of 1,200. Dashboard has a Create FabMenu on phones, with `onInvite` and `onUpload` for its new actions. Stock count has a Menubar (File, Edit, View), with `onDownload` for Download as CSV and Clear all counts asking first.

### Fixed

- InlineEdit's `editing`, MentionInput's `value`, Select's `value`, ToggleButton's `pressed` and TransferList's `value` now warn once in development when a controlled value turns undefined, as the other form controls already do. Before, the control quietly fell back to its own old state and stopped matching the app's.
- Docs: one answer for a set of toggles (ToggleGroup for one shared value, ButtonGroup or Toolbar for independent ones); the Patterns and Blocks pages start from `npx serupa-add`; the versioning paragraph, theme counts, token counts, the accessibility statement's screen-reader line and "Added in" for components tracked from 10.0.0 now match what's true.
- Form: a form with `draft` that nobody has typed in no longer saves a draft of its empty fields, or says "Saved now", 600ms after it appears.
- InlineEdit: as a value in a DescriptionList (not `layout="split"`), its text now starts where the plain values above and below it start, and its row is as tall as theirs. Before, its button's padding and height pushed the text 13px right and 6px down. Its hover background still shows the whole button. Changed (Patterns): Appointment's calendar keeps its own width, as in Booking and Leave request, instead of stretching across the column with its days 96px apart. Changed (Patterns): Event registration's total reads "Choose a ticket to see your total." until a ticket is chosen, in a filled Card as in Donation. Before, an empty line left a double gap under "How many tickets?". Fixed (Table, List): an Avatar in a hovered, striped or selected row now steps its fill up to `secondary-hover`. In light themes its usual `secondary` fill is the same zinc-100 as the row's shade, so the circle disappeared and its initials floated on the row (as on Leaderboard's "You" row). New component tokens `--table-avatar-bg-shaded` and `--list-avatar-bg-shaded` set it. Changed (Patterns): every form now marks both kinds of field, as the Forms guide asks: a `*` on each one that must be filled, "(optional)" on the rest, and "Fields marked `*` are required." once before the form. Multi-step form, Sign up, Checkout, Expense report, Support ticket, Team members and Session time-out marked only their optional fields, or nothing; 20 more marked both but never said what the `*` meant. Expense report's receipt turns from optional to required once the amount needs one. A new check draws every block and pattern story and fails on a form that marks some fields and not others. Fixed (Field): its guide said to mark only the smaller set, or explain the `*` instead of marking optional fields, which the Forms guide changed. It now says to mark both, like the Forms guide. Fixed (Patterns): in Sign up and Password reset, a password rule not yet met showed a solid grey dot, because the filled icon set draws `radio_button_unchecked` as a disc. It is now an empty ring (`trip_origin`) beside the met rules' check.
- SplitButton and Pagination take the size around them: `<SerupaProvider size="sm">` (and, for SplitButton, a ButtonGroup's size) now makes them 24px like every other control in it, where they stayed 32px. Their own `size` still wins.
- Table: only a cell with `align="end"` sets tabular figures, as the README says and as DataGrid does. A start cell keeps Inter's proportional figures. Inter's tabular hyphen is 9px wide where the proportional one is 6.5px, so in a start cell a word like "hotel-invoice.pdf" was spread apart. Changed (Patterns):
  - Sign up, Password reset and Accept invite show the same drawn logo as Sign in, instead of the name in bold text.
  - Product page: the header's Cart link is link blue and underlined on hover, as on the other shop screens.
  - Product compare: prices in the header row are in text color, not the header's muted color.
  - Quiz, Saved items, Store locator and Product compare: the result count is 14px, as on the other screens.
  
  Changed (Footer block): the content sits in a Container size "lg", the same width and side padding as a PageSection size "lg", so its links line up with the sections above it. On wide screens it used to start 16px further in.

## [17.1.0] - 2026-11-22

### Added

- Compact density reaches rows and padding, not only control heights. Under `data-density="compact"`, table and list rows take 6px of padding instead of 12px, small tables, DataGrid cells and Sidebar items 4px instead of 8px, Card 12px instead of 20px, Accordion and Popover 12px instead of 16px, and Dialog, Drawer and large cards 16px instead of 24px. Nothing changes at the default density.
  - **New tokens:** `space-card`, `space-row` and `space-item`, spacing roles the components read, like `space-surface`. `space-content` and `space-surface` now have compact values too.
  - **Changed:** `--table-padding-y`, `--table-padding-y-sm`, `--list-padding-y`, `--data-grid-padding-y`, `--sidebar-item-padding-y`, `--accordion-padding-y` and `--card-padding-md` default to those roles instead of a fixed step. Their default values are the same; a project that sets one of them keeps its own value at every density.
  - **To keep the old compact look,** put `data-density="comfortable"` on the region, or set the component token.
- `Form`, a form checked against one schema, with `FormSteps`, `useForm` and `useFormValue`.
  - **One schema, no wiring:** pass a Zod, Valibot or ArkType schema (any [Standard Schema](https://standardschema.dev); Serupa depends on none of them). Each Field finds its message by its control's `name` (`email`, `address.city`, a FieldList row's `people[1].email`), and `onSubmit` gets the schema's output, typed.
  - **When it checks:** a field when it's left, again as it changes once it has shown a message, everything on submit. A failed submit shows an ErrorSummary at the top that links to each field and takes focus, and the page's title starts with "Error:".
  - **The server's answer:** return `{ errors, message }` from `onSubmit`, or pass `errors`, and each message shows on its field and in the summary.
  - **Patterns:** `FormSteps` (steps with a progress bar; Next checks only the step's fields), `checks` (async checks such as "That username is taken", with "Checking…"), `draft` (answers kept in the browser, never passwords or card numbers), `warnUnsaved` and `onUnsavedChanges` (ask before leaving with changes), `useFormValue` (fields that depend on others), and FieldList rows as arrays.
  - A submit Button inside a Form shows loading while `onSubmit` runs. New words `formErrorTitle`, `formChecking`, `formNext` and `formBack` in every label pack.
  - New guide: Guides/Build a form, with sign-up, checkout and settings start to finish.
- Popover takes the same focus props as Dialog and Drawer. `initialFocus` also takes a ref to an element inside, which gets focus when it opens. The new `finalFocus` is a ref to where focus goes when Escape or `close()` closes it, while that element is still on the page; otherwise focus goes back to the trigger. `'first'` and `'panel'` work as before.
- DateRangePicker's popup is now a RangeCalendar, and the buttons inside fields are all InputActions.
  - **One way to pick a range:** the first pick is the start, a day before it moves the start, and the next day on or after it is the end. DateRangePicker already worked this way. RangeCalendar (beta) used to take the two picks in either order and now follows the same rule.
  - **Fixed:** in DateRangePicker's popup, the ends and the days between are now named in words ("Start date", "in the range", "End date") as well as by color, and with two months only the outer arrows show, as in RangeCalendar.
  - **One button inside a field:** SearchInput's clear button, PasswordInput's eye, and the buttons of Combobox, DatePicker, DateRangePicker and TimePicker are now `InputAction`s. Each keeps its own tokens (`--search-input-clear`, `--combobox-chevron`, `--date-picker-button`, …) and its class names. An icon `InputAction` is now its icon with 4px round it (22, 24 or 28px by size), the same size those buttons always were, where it used to fill the field's height. Its padding is the new `--input-action-icon-padding` token.
  - The months in DateRangePicker's popup are inside `.srp-date-range-picker__calendar` (a RangeCalendar); `.srp-date-range-picker__months` and `.srp-date-range-picker__status` are gone. `--date-range-picker-months-gap` and `--date-range-picker-status-color` still set the gap and the status color.

### Changed

- Patterns: six components no screen used are now in one. Sign in and Landing show the product's Logo (Landing's in the header link, its small mark on a phone; `logo={null}` keeps the name as text). The error pages show the Illustration that matches each. Dashboard charts tasks opened and done each week (`data.weekly`; leave it out and there's no chart). Landing has a "What teams say" section of Quotes (`quotes`). Article sets Read next off with a Divider. API keys shows a new key in a curl request to try it with (CodeBlock).

### Fixed

- Alt, Ctrl or Meta with an arrow key is left to the browser in TagGroup, List, StatusTracker, Kanban and SortableList, as Tabs, Menu, Radio and TreeView already did: Alt+Left goes Back instead of moving focus or a picked-up card.
- Brand text on a tint keeps 4.5:1 in the Red, Fuchsia and Rose light themes. A primary Badge, a selected TagGroup tag, a pressed outline ToggleButton and a link in an Alert measured 4.3:1 to 4.4:1 there. Those three brands' `primary` (and `field-action`) is now their 700 shade, as it already was for Pink, Orange and the other lighter ramps, with hover, pressed and more contrast one step darker too.
- Serupa-brand: a brand it makes keeps its primary at 4.5:1 on its own tint and on the status tints too, choosing a darker shade where it has to.
- CropImage sets an empty crossOrigin as "anonymous", which HTML reads it as, so the package type-checks with TypeScript's next DOM types too.
- Logo: a logo with a dark version no longer moves down by its parent's gap in a dark theme, when it sits in a flex or grid container.

## [17.0.0] - 2026-11-22

### Added

- Calendar and RangeCalendar: `headingLevel`, 2 (the default) to 6, sets the month title's heading level, so a calendar inline under an `h2` can title its month `h3`. EventCalendar, Card and EmptyState already take it. Chat's stories draw their frame in the border color, so it isn't black in light mode and white in dark. Their day dividers format their own dates, so they read the same way as the message times.
- Carousel: the slides sit in a native scroll container with scroll snap. A touch swipe, a trackpad and Shift with the wheel now scroll with the platform's own momentum, one slide per gesture, and the index and dots follow where it settles; before JavaScript runs, every slide can be scrolled to and read. The buttons, dots and a controlled `index` scroll there smoothly (at once with reduced motion). With `loop`, next on the last slide now scrolls back to the first rather than carrying on forward, and a mouse flick with `perView` moves one slide, as a touch swipe does.
- Chart `type="heatmap"`, a grid with a row per series and a column per category, each cell shaded by its value. `scale="sequential"` (the default) uses five steps of the sequential chart ramp, from the lowest value to the highest; `scale="diverging"` uses seven steps of the diverging ramp, neutral around `midpoint` (0 by default), red below and blue above. Each cell is named with its row, column and value, the arrow keys move between cells, the tooltip and the table show the numbers, and the legend shows the scale. A heatmap takes up to 64 rows, 32px a row unless `height` is set. New component tokens `--chart-cell-seq-1` to `5` and `--chart-cell-div-1` to `7` override the shades.
- Closable Tabs. `Tab` takes `onClose`: a × at the tab's end for the pointer, and the Delete key while the tab has focus, both call it. The tab's description says "Press Delete to close." When the selected tab goes, the next one is selected and takes focus, as before; when a focused tab that isn't selected goes, focus moves to the tab beside it. `TabList` takes `onAdd` with `addLabel` for a "+ New query" button after the tabs, beside the tab list rather than in it. There are two new tokens (`--tabs-close-bg-hover`, `--tabs-close-radius`) and one new label (`tabCloseHint`) in every language pack.
- CommandPalette: a command can carry a `description`, a muted line under its label that's read after it and searched like its keywords. The docs site's search shows each page's summary this way, so a result found by what it does says why it's there.
- CommandPalette can search a server: `onQueryChange` gets what's typed, `filter={false}` lists the commands as given, and `loading` (with `loadingText`) shows a loading row, marks the list busy and holds back "No matching commands" until the answer is in.
- Duration (beta), how long something takes written the way the reader's locale writes it ("1 hr, 30 min", "1 jam, 30 menit", "1 hour, 30 minutes", "1h 30m" or "1:30:00"), as a `<time>` with an ISO 8601 `datetime`. A clock carries the long words for screen readers. `formatDuration` and `isoDuration` give the same text outside React.
- Blocks: `size` on EmptyFirstRun, EmptyNoResults, EmptyNoAccess and EmptyLoadFailed, passed to EmptyState: `md` (default) on a page, `sm` inside a card, a table or a panel. ActivityFeed's load failure, Onboarding's "You're all set" and "No projects yet", and ApiKeys' "No API keys yet" sit in a Card, so they now use `sm` (24px round the words, not 48px). The Empty states stories show the blocks on a plain page, as a page's empty state is, rather than in a Card on the muted surface.
- FabMenu, a floating action button that opens a few related actions ("New document", "New folder", "Upload a file"), each with its words shown. It's a Fab whose press opens a Menu, so the keys, focus and closing are Menu's, and the actions open toward the middle of the screen from whichever corner it's fixed to.
- FieldList, rows people add and remove in a form (phone numbers, guests, invoice lines). Each row is a group named by `itemLabel` ("Phone 2") with its own Remove button ("Remove Phone 2"), and Add comes after the last row. Add moves focus to the new row's first field, Remove moves it to the row before (or to Add), and each change is announced. `min` hides Remove and `max` keeps Add focusable with the reason ("Limit reached: 5."). It takes errors by row and for the whole list, native form names (`phones[1].number`) and optional reordering (`reorderable`). It has 8 component tokens, and one new label, `fieldListLimit`, in every language pack.
- FormattedDate (beta), a date, a time or a range of dates written the way the reader's locale writes it ("Nov 20, 2026", "20 Nov 2026", "Nov 20 – 22, 2026"), as a `<time>` with a machine-readable `datetime`. A `"yyyy-mm-dd"` day is that day in every time zone; a moment is shown in the reader's zone, or in `timeZone`. `formatDate` gives the same text outside React.
- ImageCropper (beta), a picture in a frame of a fixed shape that people move and zoom to choose the part to keep, such as a profile photo, a logo or a cover. Drag, tap a spot, the arrow keys, a zoom slider with − and + buttons, + and − keys, and pinch all work; `shape="round"` dims the picture outside a circle. `onCropChange` gives the crop in the picture's own pixels, and the new `cropImage(src, area, { width, type, quality })` draws it as a Blob.
- Four layout components, so a page's structure needs no CSS of its own.
  - **AppShell**, the frame around an app's pages: a skip link, the header, a sidebar that sticks below a sticky Navbar and goes away below a width you pick, main on a plain or muted background, the footer and a BottomNav.
  - **SidebarLayout**, a narrow column beside a wide one, which stacks once the space is too narrow for both: filters beside results, a summary beside a form. It follows the space it's in, so it works in a Dialog or a Card too.
  - **Center**, content at a maximum width in the middle of the space, and with `vertical` in the middle of the screen's height: a sign-in page, an error page.
  - **PageSection**, one full-width band of a long page, plain or muted, with space above and below and its content in a Container: a landing page's hero, features and pricing.
  
  Stack's guide now says how to make the cluster (inline) layout: `direction="row" wrap`.
- Localization: one `locale` switches the built-in words with the dates, numbers and direction, a pseudo-locale checks layouts before any translation exists, and a guide to writing copy that translates.
  - **`SerupaProvider` `languages`:** give it the language packs your app offers (`languages={[en, id, ar]}`, each `import * as id from "@diki-stwn/serupa-ds/labels/id"`) and its `locale` picks the words from them: the pack for the whole tag, else for its language, so `id-ID` takes `id`. `labels` still wins over the pack, and a nested provider that sets only `locale` picks from the outer one's packs. Nothing changes for a provider without `languages`.
  - **`localeDir(locale)`:** `"rtl"` or `"ltr"` for a locale, to set `dir` beside `lang` from the same setting.
  - **`@diki-stwn/serupa-ds/labels/pseudo`:** every built-in word accented, about 40% longer and between ⟦ ⟧, with `pseudo(text)` and `pseudoLabels(set)` for an app's own words. It shows text that clips or won't fit a longer language, and any word left in plain English. Storybook's Language toolbar has it too.
  - **Docs:** Localization adds one locale for everything, gender and other differences, the pseudo-locale, writing copy that translates and adding a language. Content and voice puts Indonesian beside every English example and adds tables for buttons, errors, empty states, confirmations and the tone for each moment.
- The native tokens (`dist/native/`) carry the motion, depth and type too. Swift and Kotlin get the easings (`SerupaEasing.easeEnter`: a SwiftUI `Animation` for a duration, a Compose `CubicBezierEasing`), the drop shadows layer by layer (`SerupaShadow.elevationRaised` with `view.serupaShadow(…)` in SwiftUI, `SerupaShadows.elevationRaised` in Kotlin) and the type styles (`SerupaTypeStyle.typeHeading1` in Swift, `SerupaType.typeHeading1`, a `TextStyle`, in Kotlin). Swift also gets `SerupaAssetColors(brand: "blue").primary`, for the asset catalog below.
- Each GitHub release attaches the native and email kits as archives of their own, for an iOS, Android or email project that doesn't install the package: `serupa-native-<version>.tar.gz` (`dist/native/` and an Xcode asset catalog, `SerupaColors.xcassets`, with each brand's colors in light and dark, so iOS picks by the appearance) and `serupa-email-<version>.tar.gz` (`dist/email/`).
- A Health page in the docs: each component's tests, stories, size, test coverage, axe results and React Compiler status, the open issues and the latest releases, made every night by the Nightly run.
- A press now shows as a darker color, one step past hover, instead of a shrink. A shrink is hard to see under a finger and reads as a glitch on a small control, so Button, ToggleButton, Badge, linked Card, Checkbox, Radio, Switch, SegmentedControl and Stepper no longer change size while held (Slider's thumb still grows while dragged). New shared tokens: `primary-pressed`, `primary-subtle-pressed`, `danger-pressed`, `field-border-pressed` and `border-control-pressed`, in every theme. New component tokens for the held fills, such as `--button-primary-bg-pressed`, `--checkbox-bg-checked-pressed`, `--switch-track-pressed` and `--card-layer-pressed`. The `--*-press-scale` tokens stay and now default to 100%: set one, e.g. `--button-press-scale: var(--scale-97)`, to bring a shrink back.
- Client components now ship compiled by the React Compiler, so rendering them again with the same props does less work: in the benchmarks, re-renders take 18% less time and mounts 5% less. Your app needs no setup for this. The package is about 28 KiB (gzipped) bigger in total, and a component imported on its own is a few hundred bytes bigger.
- Slider: each thumb is now a native `<input type="range">` over the drawn thumb, so screen readers' adjust gestures (VoiceOver's swipe up and down, TalkBack's volume keys) move it, by `step`, and call `onValueCommit`. The range inputs take `name` and `form`, in place of hidden inputs. A disabled Slider's thumbs are `disabled` range inputs rather than `aria-disabled` spans. Looks, keys and presses are unchanged.
- StatTile, one key number on a card for the top of a dashboard. It reads label, value, then the change in words ("Up 12%", with an arrow, green or red by whether `change.good` says it's good news) and the period, with an optional trend line named by its numbers. `loading` shows a placeholder and marks it busy. Its words are labels (`statTileUp`, `statTileDown`, `statTileFlat`, `statTileTrend`) in every language pack. StatsRow now draws each number as a StatTile, so its change and trend words follow the provider's language pack when its own `labels` don't set them.
- The `secondary-pressed` color alias (zinc-300 light, zinc-500 dark), one step past `secondary-hover`, with its utility classes (`bg-secondary-pressed` and the rest). `pressed` is the same gray as `secondary-hover` in dark, so a control filled with `secondary` had no held step there.
- TagGroup: a tag that can be picked answers the pointer, `surface-hover` under it and `pressed` while held (`--tag-group-bg-hover`, `--tag-group-bg-pressed`). A picked tag keeps its colors, as a pressed ToggleButton does.
- ProductPage: a color choice can carry `swatch` (a CSS color), drawn as a 16px dot before its name so people can pick by eye; the name is still what's read out. TimePicker's button draws the clock outlined, an open face that matches DatePicker's calendar beside it, instead of a solid disc. Docs: the Elevation levels name the page's own `surface-page` (a step below `surface` in dark) and draw it; the Utility classes page no longer opens with Iconography, which is the Icons page's; on the site a component's "Added in" line shows once, under its name, and a Beta or Alpha badge sits beside the name in the index instead of narrowing the summary.
- TreeView: `cascade` turns it into a checkbox tree. Checking a folder checks everything under it, a folder with only some of its items checked shows mixed, and disabled items keep their state. `cascadeValue="leaves"` reports only the checked items with no children.

### Changed

- Accordion: `selectionMode` (`type` in 16.x) is `"multiple"` by default, and the arrow keys, Home and End no longer move between titles.
  - **What breaks:** an Accordion with no `selectionMode` lets any number of items stay open: opening one leaves the others open. Tab moves between titles, as it does between any buttons, and Up and Down scroll the page.
  - **Why:** people open several items to compare them, and an accordion that closes one when another opens takes away what they were reading. The modern web guidance for accordions says to avoid exclusive ones. It also says arrow keys pressed on a disclosure's button should scroll the page, as they do on any button. The WAI-ARIA pattern marks the arrow keys optional.
  - **Migration:** `serupa-migrate --from 16` adds `selectionMode="single"` to each Accordion that has no `type`, so it keeps one open at a time. Without `--from`, it lists those Accordions to check. Nothing replaces the arrow keys: Tab reaches every title.
- Six more props take the name every other component uses for the same idea.
  - **What breaks:**
    - Accordion and ToggleGroup: `type="single" | "multiple"` is `selectionMode`, as on List, TagGroup and TreeView.
    - BottomNav, Carousel, Toaster and AvatarGroup: `label` is `aria-label`, as on Navbar, Sidebar, Toolbar and the other landmarks and groups. BottomNav still needs one.
    - Switch: `labelPosition` is `labelPlacement`.
    - MentionInput: `trigger` (the character, "@") is `triggerChar`; `trigger` is the element that opens a Menu or Popover.
    - TableSelectCell and TableExpandCell: `header` (a boolean) is `inHeader`; `header` is content on Sidebar.
    - ListLoadingItems: `description` (a boolean) is `showDescription`; `description` is text everywhere else.
    - Drawer (and NotificationCenter's `placement`): `left` and `right` are gone. `start` and `end` follow the reading direction, and `end` is the default, the right in a left-to-right page as before.
  - **Why:** the deep audit of 21 Nov 2026 found these said one idea with a second name, or used a name another component gives a different type. The naming table in CONTRIBUTING.md now has the selection, landmark-name and data-or-children rows, and `tools/test/props.mjs` holds a name that ends in `Position` or `Side` to `Placement`.
  - **Migration:** `serupa-migrate --from 16` renames all of them on the tags (transforms `selection-mode`, `group-aria-label`, `switch-label-placement`, `mention-trigger-char`, `table-cell-in-header`, `list-loading-show-description`, `drawer-start-end`); a prop passed in a props object or a spread is yours to rename
- The same idea takes the same prop name and the same callback shape on every component.
  - **What breaks:**
    - `leftIcon` and `rightIcon` are `startIcon` and `endIcon` (Badge, Button, Combobox, Input, NumberInput, PasswordInput, PhoneInput, Select, SplitButton), and their classes `--left`/`--right` are `--start`/`--end` (`srp-btn--icon-start`, `srp-input__icon--end`). Button's `iconPosition` takes `'start'` or `'end'`.
    - `active` on BottomNavLink, NavbarLink, NavbarMenu, NavbarMenuLink and SidebarItem is `current`.
    - Text's `tone="default"` is `tone="neutral"`, as on every other component.
    - Eleven callbacks that passed a bare second value pass a details object: Calendar and DatePicker `onValueChange(value, { iso })`, DateRangePicker and RangeCalendar `(value, { iso: { start, end } })`, PeriodPicker `(value, { range })`, Checkbox, Switch and TableSelectCell `onCheckedChange(checked, { event })`, CheckboxGroup and RadioGroup `onValueChange(value, { event })`, Pagination `onPageSizeChange(pageSize, { page })`.
  - **Why:** the deep audit of 21 Nov 2026 found the same idea under two names (`active` and `current`, `leftIcon` and `startIcon`, `default` and `neutral`) and callbacks of two shapes. `start` and `end` follow the reading direction, so they are right in Arabic and Hebrew too. Button keeps `variant` and `destructive`, the one exception (Diki's choice).
  - **Migration:** `serupa-migrate --from 16` renames the icon props, `active` and Text's tone (transforms `icon-start-end`, `nav-current`, `text-tone-neutral`), and lists each handler of the eleven callbacks that reads its second argument (`callback-details`): read `details.iso`, `details.event`, `details.range` or `details.page` there instead.
- Every brand but blue is its own file, so an app downloads only the brands it uses.
  - **What breaks:** `tokens.css` has blue only. A page with `data-brand="violet"` or `data-theme="violet-dark"` (or any brand but blue) draws blue until it loads `@diki-stwn/serupa-ds/brands/violet.css` after `tokens.css`; `brands/all.css` holds every brand, for an app where people switch brands.
  - **Why:** every app loaded all 17 brands to use one: the 16 others were 27% of `tokens.css` gzipped (15.1 KB, now 11.1 KB, and about 0.6 KB per brand).
  - **Migration:** add `import '@diki-stwn/serupa-ds/brands/<brand>.css'` after `tokens.css` for each brand the app uses. `serupa-create --brand violet` writes the brand's import. `serupa-migrate --from 16` lists each file that names a brand without the file (`serupa-migrate` lists them)
- Every component is a plain function component that takes `ref` as a prop, as React 19 does, instead of a `React.forwardRef` component (React 19 deprecates `forwardRef`).
  - **What breaks:** the components' types. Each is now `React.FC<XProps & React.RefAttributes<T>>`, not a `React.ForwardRefExoticComponent`. Code that names that type, reads `.render` or `$$typeof`, or checks `React.isValidElementType`-style fields of a component breaks. Passing `ref`, `React.ComponentRef<typeof Button>`, `React.ComponentProps<typeof Button>`, wrapping in `React.memo`, and styled-component or `as` wrappers keep working, and nothing renders differently.
  - **Why:** React 19 deprecates `forwardRef`, and as plain functions the components are seen by the React Compiler and its lint rules, which the shared hooks already were.
  - **Migration:** by hand, only where your code names the forwardRef type: write `typeof Button` or `React.ComponentProps<typeof Button>` instead of `React.ForwardRefExoticComponent<…>`, and drop `.render` or `$$typeof` checks.
- Design principles: five principles instead of eight, each a name, a short statement, a description and what it means in practice: Purpose, Trust, Familiarity, Inclusion and Craft. Every earlier rule is kept, with new ones on undo, escaping flows, asking only what's needed and keeping people's place. No component changes.
- Patterns: design decision on the page's background. A page built from Cards or panels (a dashboard, settings made of Card sections, a grid of Cards, a list beside its detail) sits on `bg-surface-muted`, and a page you read or fill in sits on `bg-surface`. Build a page states the rule, and a check holds the patterns to it. Before, 25 of 74 patterns were muted with no rule. Fifteen pages you fill in or read move to `bg-surface`: Accept invite, Activity log, Checkout, Consent banner, Data import, Error pages, List with search and filters, Multi-step form, Onboarding, Password reset, Permission request, Session time-out, Share dialog, Sign in and Sign up. The Card layouts still on `bg-surface` follow in the next release.
- Patterns: design decision, following the page-background rule. The seven pages built from Cards (AddressBook, Agenda, Approvals, OrderHistory, SavedItems, StatusPage, StoreLocator) now sit on `bg-surface-muted` with a `bg-surface` header, so each Card stands off the page. TaskBoard keeps the plain page, since Kanban's columns are already muted wells; the rule in Build a page now says so.
- Patterns: design decision. Every pattern's empty state now looks the same: an icon in its circle over the words, with no frame. Seven pages had EmptyState's dashed frame, which is for a drop zone or a slot to fill, and four had no icon. AddressBook (location), OrderHistory (receipt), ProductCompare (compare arrows), SavedItems (heart) and StoreLocator (no results) gain one; ActivityLog, AddressBook, ListDetail, Notifications, ProductCompare, SavedItems and StoreLocator lose the frame. A new test holds the patterns to it.
- The `dk` prefix is `srp`, for Serupa: every class (`dk-btn` is `srp-btn`), the internal custom properties (`--dk-*` are `--srp-*`), the data attributes (`data-dk-announcer` is `data-srp-announcer`), the generated ids and the cascade layers (`dk.tokens`, `dk.base`, `dk.components` and `dk.utilities` are `srp.*`, inside `srp`).
  - **What breaks:** CSS or code that names a `dk-` class, a `--dk-*` property, a `data-dk-*` attribute or a `dk` layer (an `@layer reset, dk, app;` order, a selector in a test). The design tokens (`--color-*`, `--space-*`) and each component's own tokens (`--button-*`, `--input-*`) keep their names.
  - **Why:** the prefix was the initials of the system's first name. `srp` says Serupa, as the package, the CLI and the theme key do.
  - **Migration:** `serupa-migrate --from 16` rewrites each `dk-` class, `--dk-*` property, `data-dk-*` attribute and `dk` layer in your CSS, markup and code (`serupa-migrate` makes it). A `dk` that isn't followed by `-` or a layer name (a word, a country code) stays.
- The names deprecated for 17.0.0 are removed.
  - **What breaks:** `TimelineItem`'s `status` prop and the `TimelineStatus` type, `Combobox`'s `onInputChange`, and `PasswordInput`'s `visible`, `defaultVisible` and `onVisibleChange`. Each has warned in development since it was deprecated, naming its replacement.
  - **Why:** one idea, one name. `tone` is what every component calls a color's meaning, `onInputValueChange` is named for `inputValue` as every `on…Change` is named for its prop, and `revealed` is what MaskedValue calls showing a hidden value.
  - **Migration:** `serupa-migrate` makes each rename: `status` → `tone`, `TimelineStatus` → `TimelineTone`, `onInputChange` → `onInputValueChange`, `visible` → `revealed`, `defaultVisible` → `defaultRevealed`, `onVisibleChange` → `onRevealedChange`.
- Agent skills: the Serupa skill gains rule 9, "Respect people's work": act at once and offer Undo with `toast.undo` instead of asking "Are you sure?", show progress and "Saved" only for real work, ask only what the task needs, and keep what was typed when a flow is left. The review skill checks for the same.
- The utility classes keep what an app lays out and colors with, and drop the families nothing used: `bundle.css` is 1.10 MB (135 KB gzipped), from 1.70 MB in 16.1.0, and `utilities.css` 64 KB gzipped.
  - **What breaks:** these classes are gone, with their `sm:` … `2xl:` versions, and so is `utilities-extra.css`:
    - a palette step in any color class: `bg-red-500`, `text-slate-700`, `border-zinc-200/50`, `ring-blue-500`. The role classes (`bg-primary`, `text-text-muted`, `border-border`), `white` and `black` stay.
    - masks (`mask-*`) and gradients (`bg-linear-*`, `bg-radial`, `bg-conic`, `from-*`, `via-*`, `to-*`).
    - filters: `blur-*`, `brightness-*`, `contrast-*`, `grayscale`, `invert`, `sepia`, `hue-rotate-*`, `saturate-*`, `drop-shadow-*`, `backdrop-*`.
    - transforms but translate: `rotate-*`, `scale-*`, `skew-*`, `perspective-*`, `backface-*`, `transform-*`, `origin-*`, `zoom-*`.
    - `columns-*`, `break-after/before/inside-*`, `mix-blend-*`, `bg-blend-*`, `text-shadow-*`, `inset-shadow-*`, `inset-ring-*`, `tab-*`.
    - scales inside the families that stay: a color on one side of a border (`border-t-danger`: use `border-t border-danger`), negative scroll margins and the block-side and physical-side scroll margins and paddings (`scroll-mb-*`, `scroll-pl-*`; `scroll-mt-*`, `scroll-pt-*`, the inline sides and all sides stay), and `translate-<step>`, `translate-z-*` and `translate-3d` (`translate-x-*` and `translate-y-*` stay).
  - **Why:** the system's own patterns and blocks use 221 of the 28,000 classes, and none of these. A palette step doesn't follow the theme, so a role is the right class anyway. The tokens all stay.
  - **Migration:** use a role class for a color, or write the property in the app's own CSS from the tokens (`background: var(--red-500)`, `filter: blur(var(--blur-md))`, `rotate: var(--rotate-45)`). `serupa-migrate --from 16` lists each file that uses a removed class (`serupa-migrate` lists them)

### Fixed

- Docs: one spelling throughout, the American one the tokens, props and CSS already use. Guides, token descriptions (in `design-tokens/` and the editor data) and prop descriptions read "color", "center", "behavior", "organization" and "neighbor" where some said "colour", "centre", "behaviour", "organisation" and "neighbour". Content and voice says so, and its check keeps it.
- Messages: on a phone, the "Back to conversations" arrow lines up with the conversation's name under it, rather than sitting a ghost button's padding in.
- ListDetail: on a phone, the "Back to messages" arrow lines up with the message's heading under it, as Messages' does.
- Button: on a touch screen, a button beside another one (a dialog's footer, a ButtonGroup, an attached group) takes a press 44px high again, as one on its own does. The reach above and below it had been cut to half the gap between the buttons, leaving 32 to 38px.
- Formatting dates, numbers, relative times and lists reuses one formatter for each locale and set of options, instead of building one in every render. Building a formatter costs about as much as using it twenty times. On main, six re-renders of a Countdown, a RelativeTime and two Chat parts built 90 formatters; they now build none. This affects Countdown, RelativeTime, Chat, DateRangePicker, RangeCalendar, Table, StatusTracker, Stepper, Tour, FieldList, ErrorSummary, CommandPalette, FilterBar, DateField, ColorPicker and TransferList.
- Rating draws at most 20 stars, and PinInput at most 32 boxes. A `max` or `length` from bad data, such as a total or an id, drew that many and could freeze the page.
- Tabs: when a tab is disabled after its panel was kept hidden, the panel is now plainly hidden. Before, find-in-page or an invalid field in a form could still show it.
- Chat: others' message bubbles fill `surface-hover` (zinc-100, zinc-800 in dark) instead of `surface-muted`, so in dark a reply sits a step above its card or page instead of a black well, and in light it shows against white. A chat where nobody shows an avatar (AIChat) no longer keeps an empty avatar column, which left a narrow bubble on a phone.
- CommandPalette: a command whose label is exactly what's typed is listed first, and among labels that match alike the shorter comes first. Typing "tab" listed Table toolbar, Table, TabNav and TableOfContents before Tabs, and "icon" put Icons before Icon, because ties kept the order the commands were given.
- Thirteen components no longer write refs or pass a ref through `Object.assign` while rendering, so the React Compiler can memoize them: BottomNav, Breadcrumb, Countdown, DataGrid, Link, MaskedValue, Progress, SearchInput, Sidebar, StatusTracker, TabNav, Table and TruncatedText. Nothing changes in how they behave.
- Badge, Card and Field are now compiled by the React Compiler, so they re-render less: they build their element in JSX rather than through `React.createElement` with a ref, and pass children without spreading them. Chart and List lose two of their compiler findings on the way. Nothing changes in how they look or behave.
- Accordion, CascadeSelect, ColorPicker, CopyButton, Input, KeyboardShortcuts and List are now compiled by the React Compiler, so they re-render less. What they render and how they behave stay the same.
- Menu, Navbar, NumberInput, PhoneInput, Popover, Select, SegmentedControl, PasswordInput, NotificationCenter and RangeCalendar follow the React Compiler's rules, so it can memoize them. A ContextMenu given `open` before any right-click now shows at its target's corner; it used to stay hidden.
- MentionInput follows the React Compiler's rules, so it can memoize it.
- SignaturePad, SkipLink, Slider, SortableList, Splitter, Tabs, Textarea, TimePicker, TimeZonePicker, Toast, TransferList and TreeView follow the React Compiler's rules, so it can memoize them.
- A ContextMenu opened from code (`open`) again after it closed shows at its target's corner where the target is now, not where the menu was last time.
- DataGrid no longer shows a washed cell on a grid nobody has reached: the active cell alone is washed only while focus is in the grid, as a spreadsheet shows where you are. A range of more cells keeps its wash after focus leaves.
- DateRangePicker: in the popup, screen readers heard the range only as color. The start and end days are now named "Start date" and "End date", and the days between "in the range", as RangeCalendar's are, while the range is previewed too.
- Debug overlay: the Theme panel still offered the depth setting, which went with the tactile look in 16.0.0 and does nothing, and only three brands (blue, violet, emerald). It now offers all 17 brands and no depth. README and Customizing no longer list depth among its settings.
- Delay tokens: `delay-50` is listed before `delay-75` (it sat after it in every token table and file), and each delay says what waits that long instead of repeating its name. `delay-300` and `delay-500` both claimed to be the tooltip's wait, which is 400ms and kept in JavaScript; they now name the loading indicator's wait and HoverCard's. A new test keeps every numbered scale in the token source in order. Stroke width tokens say which parts use them (Chart's lines and grid, Progress's ring, Loader's ring and spokes). `stroke-2` described "outline icons (as in Lucide/Heroicons)", but Serupa's icons are filled Material Symbols and draw no strokes. `border-control` no longer lists SegmentedControl, whose outline moved to `field-border`; `field-border` names it instead.
- Dividers and separators show on raised and top-layer surfaces in dark. Menu, Popover, Dialog, Drawer, HoverCard, Tour, Toast, the Select, Combobox, MentionInput, DatePicker, TimePicker, PeriodPicker and CascadeSelect pickers, TableOfContents' panel, Navbar's menu, what's inside an elevated Card, and the `bg-surface-raised` and `bg-surface-overlay` utilities now set `--border` to `border-overlay` for what's inside them, as they already set `--field` to `field-raised`. In dark, `border` (zinc-800) is those surfaces' own color, so a Menu's separator, a Drawer footer's top line, CascadeSelect's column lines and any Divider or bordered row in a Popover or Dialog vanished; they now take the surface's edge color (zinc-600). Light themes don't change: both are zinc-200. Each component reads it through its own token (`--menu-divider`, `--dialog-divider`, `--card-divider-elevated` and so on), so it can be set back per component.
- Edges that went missing, and docs pages that said things twice.
  - **Button (outline), dark themes:** the border now uses `border-overlay`. In dark themes the outline fill (`surface-raised`) and `border` were the same zinc-800, so the edge vanished; attached ButtonGroup, SplitButton and ToggleGroup segments lost the line between them. Light themes don't change (`border-overlay` is zinc-200 there, like `border`).
  - **Toolbar:** a 1px `border` edge round its surface (new token `--toolbar-border`). Its `surface` fill is the page's white in light themes, so it only read as a bar in dark. The corners stay concentric with the controls (now 11px).
  - **Accordion:** a disabled item's chevron fades with its title.
  - **Docs:** foundation pages no longer print their title twice (Typography, Spacing, Motion and seven more); token names in the token tables stay on one line; the Elevation page names `surface-page` as the page. **Site:** a component page shows its "Added in" line once; a Beta or Alpha badge on an index card no longer narrows the card's summary; the home title is set at `tracking-tight`, like Heading's largest sizes.
- Button's `disabledReason` docs give "Enter your name first" as the example, in the system's own words ("enter", not "fill in").
- Table: a row header (`TableHeaderCell scope="row"`, in the body or the foot) reads as its row's first cell, in the row's text and on the row's fill, so it shades with the row on hover and selection; it was drawn in the column header's muted band, which made Transactions' descriptions and Leaderboard's names the faintest text in the row. NumberInput: the digits take the alignment of where the field sits, so the hours in Timesheet's end-aligned columns line up with the totals under them. Invoice: the totals are in the table's text size and their figures end where the Amount column's do. Billing: the invoices' amounts end-align, and Download sits at the row's end.
- Card: a `filled` card in dark keeps a `border` edge. Its fill, `surface-muted`, is the page's own color in dark, so a filled card placed on the page vanished. In light it stays borderless. `--card-border-filled` sets the edge color.
- Themes: the fuchsia brand's hover and pressed colors, and its more-contrast focus ring, were violet, so a fuchsia primary Button turned violet under the pointer. They now read the fuchsia ramp (700 and 800 in light, 300 and 200 in dark), and a theme test checks that each brand's own aliases stay in its own hue. Visited links keep their violet on purpose.
- Component guides open their examples with `import { … } from '@diki-stwn/serupa-ds'` instead of `window.Serupa`, so a snippet pasted into an app (or a coding agent) works as written. The plain-page script still puts the same names on `window.Serupa`.
- Things that line up, and disabled controls that sit right in dark:
  - **Pricing**: each plan card's parts sit on the list's rows (subgrid), so the prices, feature lists and buttons line up across the cards when one description or price runs to two lines. A plan without a description keeps its row. "Your current plan" centers on the buttons' row.
  - **Card**: a ghost button first in a footer that starts at the edge (`justify="start"` or `"between"`) pulls out by its own padding, so its label lines up with the text above. Not when the footer stacks under 20rem.
  - **Checkbox and Radio**: disabled and unchecked, the box or circle takes `field-readonly` (a disabled field's fill), not `surface-muted`, which in dark sat below the card as a black hole that read like a filled dot. Light doesn't change.
- Text that stays readable where it used to be squeezed or hidden:
  - **Select**: a value too long for the box now stops before the chevron instead of running under it.
  - **PhoneInput**: the line between the country code and the number uses the field's own edge color (`--phone-input-divider` defaults to `field-border`), so it shows in dark.
  - **Attachment and FileUpload**: a failure message runs as a line under the file, from the name's edge to the row's, instead of a narrow column beside "Try again" and ×. The icon and the buttons center on the name and its size, so they stay beside the file whatever its progress or error adds.
  - **Toast**: an action label of more than a word or two ("Download the export") goes under the text at any width; a short one ("Undo") stays beside it.
  - **Chat**: a message's time past a day shows the time of day ("9:00 AM"), since the day divider above already says which day; today's stay relative ("5 minutes ago"). The full date is still on hover.
- CommentThread's Edit and Delete line up with the comment's text, and FileBrowser keeps "changed 3 hours ago" on one line under a file's name. TypeToConfirm's anatomy marks the box people type in.
- Attachment: a linked name fades to its hover color over motion-hover, as a Link does. It changed at once.
- Chat: "Thought for …" fades to its hover color as a Link does.
- TagGroup: "Show more" fades to its hover color as a Link does.
- TableOfContents: a link fades to its hover color as a Link does.
- ImageCropper: disabled, the frame shows the disabled cursor (`--cursor-disabled`), as its zoom slider does, in place of the plain arrow.
- Two controls that gave no sign when pointed at now answer as their kin do. TagGroup's "Show more" is underlined as a link is (1px, 2px below the words) and on hover turns `--primary-hover` with a 2px underline (`--tag-group-more-hover`). Kanban's drag handle fills with `--secondary` on hover and `--secondary-hover` while held, as SortableList's does (`--kanban-handle-bg-hover`, `--kanban-handle-bg-pressed`).
- Card: a linked Card no longer moves a control that places its own parts. It lifted every control inside above the link with `position: relative`, which outweighed a PinInput's own input laid over its boxes, so the input took a row's room and pushed two of the six boxes onto a second line. The lift now has no weight of its own: a control's own position wins, and the rest still rise above the link.
- Dist/components.json now lists every component, FormattedDate too, which has no styles of its own. serupa-purge and serupa-usage find it like any other.
- MaskedValue's Show button sits before the value, so it stays under the pointer as the value appears and a second press hides it again. After the value, it moved as far as the value grew (about 90px for an API key).
- Navbar: printed on a page narrower than the screen it was laid out for, the links now wrap beside the brand, with the actions under them when there's no room, instead of the links running under the actions.
- A Popover or Menu that is open from the start (`defaultOpen`) inside a paragraph now keeps the paragraph whole in the server's HTML. Its body, items, groups and separators are spans laid out as blocks, so the browser no longer ends the paragraph at them. A Menu item is now a `<span>`, not a `<div>`.
- Combobox: an option held down fills one step past the highlight (`pressed`, `--combobox-option-bg-pressed`), as a Menu item and a CascadeSelect option do. Before, nothing showed until the list closed.
- CommandPalette: an option held down fills one step past the highlight (`--command-palette-option-bg-pressed`). A disabled option stays as it is.
- Calendar: a disabled month or year is drawn as a disabled day is, in `disabled-text` and struck through. It was the whole button faded by opacity.
- A Tooltip, HoverCard, Popover or Menu inside a paragraph keeps the paragraph whole in server-rendered HTML, so the page hydrates without a mismatch. Their panel was a `<div>`, which ends a `<p>` when the browser reads the HTML, so the rest of the line fell out of the paragraph. The panel is now a `<span>`, and looks and behaves the same.
- Pagination's "Go to page" field reads the page in the digits the pages are written in, such as "١٢" in Arabic, and in full width from a Japanese or Chinese IME. The Enter that ends an IME composition no longer jumps. "2.5" is no longer read as page 25.
- Patterns write their dates and durations with FormattedDate, `formatDate` and Duration, so they follow the reader's language and their own `locale`: "Preparation 10 min" reads "Persiapan 10 mnt" in Indonesian, a timesheet's week reads "9.–15. Februar 2026" in German, and a moment's `datetime` is a full ISO time.
- Checkbox, Radio and Switch labels, the tags of a TagGroup you pick from, and the "Thought for…" toggle of a ChatMessage no longer highlight a word when pressed twice in a row, as Button and the items of a menu already didn't.
- PriceEstimate and LeaveRequest: two on one page keep their own choice. Their radio groups had fixed names, and radios that share a name outside a form are one group, so the second one's choice took the check from the first (which then showed no plan beside an estimate for one). Each names its group with `useId` now. ProductPage: with two on one page, Add to cart with a choice missing focuses the first radio of the missing group in its own form. It looked the radio up across the whole document, so the second page's button moved focus into the first. EmailPreferences, ListSearch and OrderHistory: with two on one page, focus after "Turn them back on", "Clear filters" and Show more lands on the page that was used. Each looked up its target across the whole document, so the second page's action moved focus into the first.
- Drawer's settle, SegmentedControl's slide and SortableList's reorder keep the layout they force before a transition when the React Compiler compiles them, so each one still moves from where it was rather than jumping to the end.
- Details that read as one system across the patterns and blocks:
  - Footer link lists, and the links in every pattern's page bar, underline on hover only, as navigation does; links in running text keep their underline.
  - A Copy button beside a field or a medium button is that height too: Referral's "Copy link", API keys' "Copy the key", Account security's "Copy the codes" and Share dialog's "Copy link".
  - StatsRow fits its grid to the count: two or three numbers share one row from sm, so a third no longer sits alone under two; four or more go two, then four across.
  - Support ticket names your own messages "You" once, then the time, not "You You, …".
  - Store locator's opening hours fold under the system's disclosure (Accordion: its chevron, focus ring and motion) instead of the browser's triangle, and today is bold at the list's own size.
  - Permission request says the call's time in the reader's clock (3:00 – 3:30 PM, or 15:00–15:30), not a fixed "15.00–15.30".
  - Sign up's "Send a new code" is an outline button, as Password reset's "Send it again" is, so the code step's actions line up with Verify.
- TimePicker and EventCalendar carry their `locale`'s direction on their times, so English given its own `locale` keeps its order in a right-to-left page: "3:45 PM" and "9:00 AM" no longer read "PM 3:45" and "AM 9:00", and Egyptian Arabic in a left-to-right page reads right to left. TimePicker's field and list, and EventCalendar's event times, hour labels and heading, take it; EventCalendar's grid stays in the page's direction.
- RelativeTime, Countdown, FormattedNumber, Duration and FormattedDate carry their `locale`'s direction (`dir`) with its `lang`, so English given its own `locale` keeps its order in a right-to-left page: "3 minutes ago", "4 minutes, 59 seconds" and "50 km/h" no longer read "minutes ago 3", "minutes, 59 seconds 4" or "km/h 50". Duration and FormattedDate took `dir="auto"` before, which flipped direction while hydrating when the server wrote another language than the browser.
- Security review: four places where a crafted link, page or stored value could misbehave.
  - **serupa.iife.js** no longer lets an element named `currentScript` in the page's HTML (`<img name="currentScript" src="https://elsewhere/">`, which HTML sanitizers let through) choose where `serupa-icons.iife.js` loads from. Only the real script element's address counts, and the icon stays empty otherwise.
  - **TableOfContents, Faq:** a link whose `#fragment` isn't valid percent-encoding (`#%`) no longer throws and takes the page down. The fragment is read as written.
  - **Pagination:** the "Go to page" field follows `getHref` only to a web page, `mailto:` or `tel:`, as CommandPalette does. A `javascript:` URL does nothing.
  - **Onboarding:** a value under `saveKey` that isn't the page's own shape is left out, where it threw on every visit until the storage was cleared.
- Design principles: the Undo example calls `toast.undo` the way its API takes it, `toast.undo({ title, commit, onUndo })`.
- Slider: mark labels too long for the room between their marks wrap within it, instead of running into each other, and the slider grows to hold their lines. `--slider-mark-label-gap` (8px) is the least space kept between two labels.
- Carousel: a dot under the pointer turns a step darker (`border-control-hover`). It read `text-muted`, the same zinc as the dot itself in every theme, so hover changed nothing.
- AvatarGroup: the "+N" button held down reads `secondary-pressed`. In dark, `pressed` was its hover fill.
- ImageCropper: the frame's grab and grabbing cursors read `--cursor-grab` and `--cursor-grabbing`, so a theme that changes them reaches the cropper too.
- Drawer's placement stories open a drawer that fits each title (Share, Menu, Nearby, Announcements, Project details) instead of the filters, and Button's States story shows Export at rest with its icon.
- ColorPicker: a swatch not yet picked shows a 2px ring in `--border-control` when pointed at, where the picked one's ring goes, so the pointer gets an answer before the press (`--color-picker-ring-hover`).
- Table: a row with `href` shades a step past its hover while held down (`--pressed`), as a List row does, so a press gets an answer before the page changes (`--table-row-bg-pressed`).
- On a touch screen, the options of Combobox (and the pickers built on it), TimePicker, CascadeSelect and MentionInput, the rows of TreeView and the names in a Menubar are 44px high, as Menu's items and Sidebar's rows already were. With a mouse they keep their size.
- TimeZonePicker's zone names read in their own `locale`'s direction: with `locale="ar-EG"` in a left-to-right page, "UTC+07:00 · توقيت غرب إندونيسيا" reads right to left, as TimePicker's times and FormattedDate do.
- Tabs, Accordion and Sidebar: in Safari (and Firefox before 139), which don't support `hidden="until-found"`, a kept tab panel, a closed item's content and a closed group are now plainly hidden. Before, a display utility on them could show them, and screen readers found their contents twice. Find-in-page still reaches them where the browser supports it.
- Tabs, Accordion and the components built on them: in Safari, content kept hidden with `hidden="until-found"` stays hidden even when it has its own display class. Before this fix, a kept panel of another tab with a class like `flex` showed under the selected one, so every panel's content was on the page at once. WebKit doesn't know the `until-found` value, so the base styles now hide that content with `content-visibility: hidden`, as Chrome and Firefox already do.

## [16.1.0] - 2026-11-16

### Added

- One name for each idea across components, so learning one teaches the rest. The old names keep working, with a development warning (`deprecated-prop`), until 17.0.0.
  - TimelineItem takes `tone`, the name every component gives what a color means, and exports its type as `TimelineTone`. Deprecated: `status` and the `TimelineStatus` type; use `tone` and `TimelineTone`.
  - Combobox (and TimeZonePicker) takes `onInputValueChange`, named for `inputValue` as every on…Change callback is named for its prop. Deprecated: `onInputChange`; use `onInputValueChange`.
  - PasswordInput takes `revealed`, `defaultRevealed` and `onRevealedChange`, the names MaskedValue gives showing a hidden value. Deprecated: `visible`, `defaultVisible` and `onVisibleChange`; use `revealed`, `defaultRevealed` and `onRevealedChange`.
  - MaskedValue takes `defaultRevealed`, to show the whole value at first, as every controlled state has a default.
- Toaster takes a `ref` (its `<section>`), and TableColumnsMenu hands `ref`, `className`, `style`, `data-*` and `aria-*` to its Columns button, as every other component does with its own element.
- Four new patterns to copy: Download your data, Approvals, Transactions and Roles and permissions. Download your data lets people choose what to include with each part's size, says the total as the choice changes, and gives each export's state in words with the date its link runs out. Approvals puts each request in an article named by who asked for what, approves with Undo, declines with a reason, and moves focus to the next request. Transactions leads with the month's totals, keeps money in and money out in their own columns, and says how many show after a search. Roles and permissions is a table of checkboxes read with their role and permission, where a permission brings what it needs and says so, and nothing changes until Save.
- Field: `warning` shows advice under the control that doesn't stop the form ("A project with this name was archived last year"), in the warning color with its icon; the control stays valid. `checking` shows words and a small spinner while an answer is checked on the server ("Checking the name…"), with `aria-busy` on the Field. Both join the control's description and are said politely. New tokens: `--field-warning-color`, `--field-checking-color`. Calendar, DatePicker, RangeCalendar and DateRangePicker: `weekNumbers` adds a column of ISO week numbers before the days, each read as its row's header ("Week 12"). New labels: `week`, `weekShort`. Pagination: `jump` adds a "Go to page" field after the pages; Enter goes to the page typed. New label: `goToPage`. Combobox: with `multiple`, pasting a list ("Design, Research", or a column from a spreadsheet) picks every option it names at once and leaves what matched nothing in the field. `useTokenValue(name, ref?)` and `tokenValue(name, element?)` read a token's value from JavaScript, as CSS resolves it where the element sits, for a canvas or a chart library; the hook follows theme changes.
- Five new patterns to copy: Donation, Send money, What's new, Status page and Price estimate. A donation describes each amount by what it pays for, works out the card fee so the charity gets the whole gift, and names the total on Give. Send money says your balance first, shows what they'll get as you type, and moves nothing until a review step. What's new puts each change in an article under its month, says its kind in words, and marks what's new since your last visit. A status page leads with the state in words, gives each service a 90-day strip with every day named, and lists each incident's updates in order. A price estimate shows the cost as a table that follows each choice and says the total with how it's billed.
- CascadeSelect, DateField, PeriodPicker and SignaturePad take `required`, like Input, Select and ColorPicker: a form isn't sent while they're empty, they're marked invalid and the first one takes focus, and filling them clears it. `aria-required` reaches the button (CascadeSelect, PeriodPicker), the boxes (DateField) or the typed name (SignaturePad). A required Field still sets only `aria-required`, as it does on an Input; add `required` for the form's check.
- CheckboxGroup takes `readOnly`, which passes to every box, as RadioGroup's does. TransferList takes `readOnly` (the boxes are read-only, Add and Remove are left out, and the form still sends the chosen values) and `required` (the form isn't sent while Chosen is empty; both lists are marked invalid and the first available box takes focus).
- Field: a control that fails its own native constraint (`required`, `type="email"`, `minLength`, `pattern`, `min`…) once people have changed it and left it, or tried to send the form (`:user-invalid`), now shows which one in the Field's error slot, in the provider's words, with `aria-invalid` and the description, so its red border is never the only sign. It goes once the value is fine. An `error` you pass, or a FormErrors message, still wins.
- CopyButton: a failed copy shows an error icon and "Couldn’t copy" (`copyFailedShort`, in all 20 languages; `--copy-button-failed-color`) for the same time "Copied" would, as well as being announced; `data-failed` while it shows.
- Two spacing roles for the two page rhythms: `space-page` (24px), for the page header, sections and cards of an app screen, and `space-band` (64px), for the bands of a long-form or marketing page and the space after its page header. `space-section` (32px) now describes the sections of a long-form page. The foundations' Spacing rhythm table gives both rhythms side by side. App screens were documented at 48–64px from header to content, while every pattern used 24px.
- DatePicker, DateRangePicker, TimePicker and PeriodPicker take `open`, `defaultOpen` and `onOpenChange(open, { reason })`, as Combobox, CascadeSelect, Menu, Popover and every other overlay do. An app can open the popup from its own button, keep it open in a walkthrough, or hear why it closed ('trigger', 'escape', 'outside', 'blur', 'select' or 'api'). Opened by `defaultOpen` or the app, focus stays where it is; opened by the person, it moves in as before. PeriodPicker already took `defaultOpen`.
- Four new patterns to copy: Recipe, Reviews, Conference agenda and Leaderboard. A recipe rescales every amount when you change the servings and says so, and makes each ingredient and step a checkbox named by its text. Reviews show the average as stars named in words and the split as meters with their values in words, and make Helpful a toggle named by the review it's for. A conference agenda puts each day in a tab and each start time in a heading, saves sessions with a toggle named by the session, and says on both sessions when two you saved clash. A leaderboard is a table with names as row headers, says ties as "Joint", says moves in words, and shows your row after the top places.
- Five new patterns to copy: Support ticket, Product compare, Store locator, Expense report and Email preferences. A support ticket says where it's got to in words, shows the conversation as articles named by who wrote them, and moves focus to what replaces Mark as solved and Reopen. Product compare is a table with products heading the columns and features heading the rows, says yes and no in words, and can show only what differs. The store locator is a search and a list rather than a map alone, says open or closed in words with when that changes, and sorts by your location. An expense report names each problem next to its field, totals the expenses in the table's footer, and checks the report before sending it. Email preferences says which address it's about, gives each kind of email a switch with how often it comes, and stops them all with one button that can be undone.
- Five new patterns to copy: Timesheet, Course overview, Gift card, Poll and Write a review. A timesheet is a table whose hours fields are named by their project and day, totals each row, day and the week as you type, and links a summary problem to the day that's over 24 hours. A course overview opens the module with the next lesson, shows progress as a bar with its value in words, and names the lesson Continue opens. A gift card shows a preview that follows the form and brings a number field for another amount. A poll shows its results as meters with votes and shares in words, marks yours, and lets you change it. Write a review names what's reviewed first, makes the stars a group of radios, and lands the summary's link on a star.
- TruncatedText `mode="middle"` cuts one line in the middle and keeps the end in view ("quarterly-rep…n-2026.pdf"), so names told apart by their ends still look different. Screen readers, find-in-page and a copy still get the whole text once, and the full text shows on hover, focus and tap as before. A right-to-left name keeps its end on the left.

### Fixed

- Close buttons sit on their title's line. Dialog's and Drawer's × now centers on the title's 28px first line (it sat 2px high), and Tour's no longer pulls 4px up and 8px out, so it centers on its title too and sits at the padding's corner, as Alert's does. In Menu, a disabled item no longer lights up under the pointer. It still takes focus so the keys go on from there, and it still shows the highlight when you reach it with the keys.
- CheckboxGroup, RadioGroup, NumberInput, SearchInput, PasswordInput (`visible`), PinInput, InlineEdit, ColorPicker, TagGroup and List (`selected`) now warn once in development (`controlled-switch`) when their controlled value turns `undefined`, or the other way round, which often happens while a form's state loads or resets. Before, the field quietly showed its own, often stale, value. Otherwise they follow the prop as before.
- Dialog, Drawer, Menu, ContextMenu, Accordion, SegmentedControl, CommandPalette, Slider and Rating now warn once in development (`controlled-switch`) when a controlled prop (`open` or `value`) turns `undefined`, or the other way round, as HoverCard, Popover, ShowMore, ToggleGroup and Tour already do. Before, they quietly went back to their own, often stale, state. Otherwise they follow the prop as before.
- DatePicker, DateRangePicker, PeriodPicker, TimePicker, Pagination (`page`), Tooltip (`open`), Tabs, CascadeSelect (`value` and `open`) and TreeView (`value` and `expanded`) now warn once in development when a controlled prop turns `undefined`, or the other way round, as the app's state loads or resets. Before, they quietly fell back to their own, often stale, value.
- Combobox (`value`, `inputValue` and `open`), FilterBar, RangeCalendar, Carousel (`index`), ChatComposer, MaskedValue (`revealed`) and SidebarItem (`open`) now warn once in development when a controlled prop turns `undefined`, or the other way round, as the app's state loads or resets. Before, they quietly fell back to their own, often stale, value.
- HoverCard, Popover, ShowMore, ToggleGroup and Tour warn once in development when a controlled prop (`open`, `expanded`, `value`, `step`) turns `undefined`, or the other way round. Before, the component quietly went back to its own, often old, state, and the screen disagreed with the app's with nothing in the console. They still follow the prop as before. The warning is `controlled-switch` in docs/warnings.md.
- Attachment and FileUpload: a file name cut in the middle now shows in full in a tooltip on keyboard focus too, not only as a title on hover. In an Attachment link the link's focus shows it; elsewhere a cut name takes a tab stop of its own, with a focus ring, as TruncatedText does. New token `--file-upload-focus-ring`.
- Sidebar items and FilterBar chips cut with an ellipsis now show their full text in a tooltip on keyboard focus too, not only as a title on hover. Input, Textarea and Select fields the browser autofills now show it in more than colour: their border doubles inward until the field is focused. A Tooltip's long text wraps inside it even when its trigger sits in a row that never wraps; before, it ran on past the tooltip's edge. TruncatedText now notices a web font that loads late in Safari too.
- Fab: with its icon alone, or shrunk to it with `extended="auto"`, the label shows in a tooltip on hover and keyboard focus, as IconButton's does, instead of as a title that only the mouse shows.
- An icon-only CopyButton, ChatReplyActions' Helpful and Not helpful buttons, and NotificationCenter's "Mark as read" show their name in a Tooltip on keyboard focus as well as hover, instead of a `title` only the mouse sees. CopyButton's tooltip says "Copied" while the check shows.
- Infinity, which a division by zero gives, now counts as no number, as NaN does:
  - NumberInput shows an empty field.
  - Progress's `max` falls back to 100.
  - Slider's `step` falls back to 1. Its value no longer reads NaN.
  - Rating's `max` falls back to 5. It no longer throws "Invalid array length".
  - Textarea's `rows` falls back to 3, and an infinite `maxRows` means no limit.
  - CodeBlock's `startLine` falls back to 1.
  - VirtualList shows an empty list. It no longer throws "Invalid typed array length".
  - PinInput falls back to 6 boxes. It no longer hangs the page.
- A Popover, Menu, Tooltip, Select or any other anchored layer opened from a Button no longer slides as the Button grows back from its press. Since anchored layers moved to CSS anchor positioning in 15.0.0, they followed the pressed Button's edges; they now follow its centre, which a press doesn't move.
- Words stay whole where there is room: a Meter's or Progress's label, a wrapping Button, the actions of an EmptyState, Alert, Dialog, Drawer and Toast, and a link in a table cell no longer break a word in two ("Downlo/ad") at narrow widths. A value that doesn't fit beside a Meter's or Progress's label goes under it.
- Slider: a swipe across the page that starts on a slider scrolls the page on touch screens (`touch-action: pan-y`, `pan-x` when vertical); the thumb goes back and nothing commits.
- CodeBlock: line numbers are no longer read by screen readers, as the guide already said.
- Menu: separators show in forced-colors mode.
- Accordion: the Expand all button has `aria-expanded`, true once every item is open.
- The same announcement twice in a row ("Copied", then "Copied") is said both times in VoiceOver.
- SignUp: the email field autofills as the account's username, so password managers save it with the new password.
- NaN, which `Number()` gives for an empty or unreadable answer, now counts as no number:
  - NumberInput shows an empty field, with no `aria-valuenow` and nothing sent with the form, instead of "NaN".
  - Calendar, EventCalendar and the date pickers no longer break with "Invalid time value" on a NaN `weekStartsOn`. They start the week on the locale's first day, as they do with none.
  - EventCalendar's `maxPerDay` falls back to its default.
  - LoadMore no longer shows "Showing 20 of NaN". With `infinite`, it no longer loads over and over on a NaN `count`.
  - FilterBar shows no count.
- Navbar's links fold behind the menu button whenever they don't fit between the brand and the actions, not only below 768px: seven links or long translated labels no longer run under the actions on a wider screen. They come back into the bar once there is room.
- Task board, Team calendar and Timesheet now show the cards, events or hours an app passes once loading ends. Before, they kept what they had on their first render, which was the empty board or the demo.
- The data an app passes once loading ends now shows. Saved items, Address book, Download your data, Expense report, Invoice, Leave request, Order status, Profile and Role permissions kept the data they had on their first render. So an app that rendered them with `loading` and an empty list, or with no data yet, went on showing that empty list or the demo after the real data arrived.
- The address book, expense report, return request and profile patterns now show an error summary when a save or send has problems, as the contact form does: it takes focus, says how many problems there are, and links to each field, which still says its own problem. They used to move focus to the first field only. The return request's "What are you returning?" group now has an id the summary's link can reach.
- Form patterns put 16px between fields, as the spacing rhythm asks for fields in a form and the lines of a card. Seventeen forms and cards had 20px: Email preferences, Poll, Write a review, Profile, Gift card, Donation, Download your data, Event registration, Job application, Contact form, Timesheet, Send money, Price estimate, Multi-step form, Sign up, Password reset, Accept invite and Data import, plus Dashboard's and Billing's usage cards. Referral's "Share your link" heading now sits 16px above its content like every other section heading.
- Patterns and blocks on app screens put 24px between side-by-side columns and between the cards in a grid, as the spacing rhythm asks. Booking, Profile, Return request, Leave request, Appointment, Gift card, Price estimate, Product page and Reviews had 32px between their columns; Saved items, Help center, Address book, Integrations, Article's related reading and the Pricing, Product grid and Stats row blocks had 16px between their cards.
- Download your data, Roles and permissions, the status page, Find a shop, Help, the timesheet, the expense report and the course overview now show their loading and failed states, like the other list patterns: `loading` shows one placeholder named for what is loading, and `loadFailed` says it couldn't load, with Try again calling `onRetry`.
- Product compare, Quiz and Onboarding now have a loading state and a failed-load state, like the other patterns that load data. Set `loading` to show one named placeholder. Set `loadFailed` with `onRetry` to show a message with Try again. Product compare and Onboarding also show the products or saved progress that the app passes once loading ends.
- Approvals, Transactions, Leaderboard, Reviews, Saved items, What's new and the conference agenda now show their loading and failed states, as Order history does: `loading` shows one placeholder named for what is loading, and `loadFailed` says the content couldn't load, with Try again calling `onRetry`. Every pattern guide also names its skip link, and the AI chat and page shell guides say what stays your app's job.
- The last patterns now match the app-screen spacing rhythm. Onboarding and Product page put 24px between their parts (was 32px). Product page's "About this product" and "Reviews", Approvals' list, Download your data's "Your exports" and Settings form's loading sections put 16px under their headings (was 12px). "Your exports" also sits 24px below the form (was 40px).
- Patterns and blocks space their parts the same way everywhere. The page header sits 24px above the content: Dashboard, Help, the inbox (list and detail) and Notifications used 32, 40, 16 and 16. A section's 18px heading sits 16px above what it heads, the gap the foundations give for a section's heading and its groups: 19 patterns and the Stats row block used 12. Cart summary and Activity feed already used 16.
- Patterns on a phone: TeamMembers and ShareDialog put each person's role or access picker and Remove under their name when the row is narrow, instead of squeezing the email to a few letters a line. Dates in the tables of Billing, Dashboard, ExpenseReport, ListSearch and Referral stay on one line, Billing's Download link no longer breaks mid-word, and the row actions of Billing, ExpenseReport and ApiKeys (Download, Remove, Revoke) stay in view while their table scrolls sideways.
- Pointer feedback that was missing or wrong. Every TagGroup tag is now 24px tall like other small controls (a removable or pictured tag was 26px): the × is drawn 22px inside the tag's border and still takes a 24px press, the picture sits over the border, and the tag's words are 14/20. InlineEdit's text button fills one step past its hover while pressed (new `--inline-edit-bg-pressed`), as List and Sidebar rows do. FileUpload's drop area fills while pressed (new `--file-upload-zone-bg-pressed`), and a click anywhere on it, its icon, title and hint included, opens the file picker; before, only its padding did. ColorPicker's disabled custom-color well shows the disabled cursor instead of a pointer.
- Printing: put `data-print="hide"` on what a page has only for the screen, and base.css leaves it out of the printed page. Invoice, ExpenseReport, Transactions, OrderStatus and Article now mark their actions, filters, add form and "Read next" this way, so their printout is just the document.
- Disabled, read-only and invalid states agree across the form controls. PhoneInput's calling code dims with the number when disabled, and its country part shows the plain arrow when read-only, as Combobox and Select do. A disabled Field's required mark dims with its label instead of staying red. An invalid Rating draws its empty stars as red outlines, so a row with nothing picked no longer reads as five red stars. A read-only SignaturePad's box takes the read-only field background (new token `--signature-pad-bg-readonly`). A read-only FileUpload shows the plain arrow over its button too.
- DateRangePicker's popup says the range already chosen ("Selected range: Nov 1 – 30, 2026"), as RangeCalendar does, instead of "Choose the start date" when it opens on a full range.
- Quote's words and Alert's title and message now stop at a reading measure, about 65 characters a line, as Prose and Text measure already do. A quote or alert across a wide page no longer runs 150 characters to a line. The box, the rule and the close button still span the width. They use the `--container-prose` measure, like Prose.
- When Try again works, focus no longer falls to the page body. EmptyLoadFailed moves focus to the page's h1 in `main` as its message and button go away. This covers every pattern and block that shows a failed load, so a keyboard or screen reader user carries on from the top of what loaded.
- Dialog and Drawer leave room for the focus ring of a control at the edge of their body, which scrolls and used to cut the ring off. The content doesn't move. Chat's log and TransferList's lists keep the same room when focus scrolls a control into view. Lightbox shows its "2 of 5" count once, between the arrows, and the dialog is described by it, instead of repeating it under the title.
- In dark themes, the 2px ring that sets apart Avatar's status dot, the avatars in an AvatarGroup and Badge's indicator dot, and the gap around Chart's bars, slices and markers, are now drawn in the color behind them, instead of always `surface` (or `chart-gap`). On the page it no longer shows as a lighter halo. A new hook, `--surface-behind`, carries that color: base.css sets it to `surface-page` on the page, and each surface (Card, Menu, Popover, Dialog, Drawer, Table, List, Navbar, Sidebar and the other panels and bars) sets it to its own fill. Set it on a colored box of your own too. The ring tokens (`--avatar-ring`, `--avatar-group-ring`, `--badge-indicator-ring-color`) still win when you set them.
- RolePermissions on a phone: the permission names and what they allow now wrap, and that column stays in view while the table scrolls, so the role checkboxes are on screen instead of off to the side.
- The leave request's holidays and the booking page's booked stays keep their bullets inside the list right to left: the lists pad their start side, not the left.
- Safari fixes: clicking the Referral pattern's invite link now selects all of it, as a keyboard focus does, instead of leaving the caret where the click landed. Calendar's month and year view now keeps the width of the days view, where Safari drew it 16px narrower, so the calendar no longer narrows when you open it.
- Like parts keep like spaces. TagGroup's label sits 6px over its tags, as a Field's label over its control (new `--tag-group-label-gap`; `--tag-group-gap` is now only the space between tags), and its "+N more" is 14/20 instead of the page's 24px line. A tab's icon is 6px from its label (`--tabs-icon-gap`, was 8px), as in Button, SegmentedControl and Breadcrumb.
- Text takes its size's own line height instead of the page's 24px: TreeView's labels, DateField's Day, Month and Year, and TableActionBar's count are 14/20, and Menu's shortcuts 12/16. CommandPalette's group headings now read as Menu's, Combobox's and Select's do (12/16 in medium, 6px over and 4px under, was 12/20 semibold with 4px each side), and Prose's h6 is Heading level 6's size (14/20, was 16/24 like h5).
- Text in a table cell and an Attachment's error message keep their words whole at narrow widths ("Admi/n" in a Table's role column; one letter to a line beside a long retry button). A word too long for any line still breaks.

## [16.0.0] - 2026-11-16

### Added

- Account security pattern: deleting the account can wait. With `deleteAfter`, the delete is scheduled for that many days later: the dialog says the day, and a banner at the top of the page says it again with Keep my account (`onKeepAccount`) until then. `deletionDate` opens the page with a delete already asked for, and `plan` says that a paid plan stops renewing. `onDeleteAccount` gets the scheduled day.
- App-wide defaults and a theme panel for checking them.
  - `SerupaProvider` takes `size="sm" | "md" | "lg"`: every form control inside (Input, Textarea, Select, Combobox, NumberInput, the date and time pickers, Checkbox, Radio, Switch, SegmentedControl, Slider and the rest) takes it when it doesn't set its own `size`, so a dense app sets it once.
  - Four cursor tokens, `--cursor-interactive`, `--cursor-disabled`, `--cursor-grab` and `--cursor-grabbing`, which every component now reads. Set `--cursor-interactive: default` on `:root` for a desktop-app feel. The stylelint config gains `serupa/no-raw-cursor`, a warning on those keywords written out.
  - The debug overlay (`dist/debug.js`) has a Theme panel that switches brand, mode, contrast, density, radius, depth, shadow and type scale on the page live and checks contrast again in each, and `Serupa.debug.theme(settings)` does the same from code.
- Four new patterns. Appointment: a time picked by day and then by time, with days that have no free time closed, taken times listed and named taken, your details checked next to each field, and a confirmation that takes focus. Profile: a photo, name, bio, location and link edited in one form beside a preview, with limits said and counted, problems said on save, where the save has got to in a status, and Discard changes once something changed. Feedback survey: a rating as named star radios, choices as named groups, the email asked for only once a reply is allowed, and thanks that take focus. Invoice: due, paid or overdue as a word and a sentence, the lines as a table, the totals ending with the amount due, a named download, and Pay that marks it paid only once it is.
- Two new patterns on RangeCalendar. Booking: a stay picked on two months side by side, with the nights already booked struck through and listed in words (a stay can still end on the day a booked one starts), dates that take one in or are too short said at once, the price worked out as a description list, and a confirmation that takes focus once booked. Leave request: time off with the working days counted, weekends and holidays closed and left out of the count, the holidays in view and inside the leave named, the balance and what's waiting in words, annual leave past what's left said with a way out, and a sent request listed as waiting with focus on it.
- `serupa-brand` takes `--motion brisk` or `--motion calm`. It sets how quickly a brand moves, as `--corners` sets how round it is. Brisk moves every surface and change one step quicker on the duration scale (a dialog enters in 150ms instead of 200ms), and calm one step slower (300ms). The spinner, the placeholder pulse, the press and the waits keep their pace, and every exit stays shorter than its enter. Without the option, nothing changes.
- Calendar and DatePicker: the heading opens the year's months, and theirs twelve years, to jump to a far date (a date of birth) in a few clicks or keys; Escape steps back a level. The weeks sit 4px apart (`--calendar-row-gap`), and a range is one square band per week with its ends rounded on the outer side only. DateRangePicker's two dates are as wide as their text, so the dash has the same gap on each side. Menus, popovers, tooltips and pickers hide while the field or button they hang from is scrolled out of view, rather than staying pinned to the window's edge.
- Calendar, RangeCalendar, DatePicker and DateRangePicker take a `calendar` prop, so the grid can show the months people date things in: `'persian'`, `'islamic-umalqura'` (and `'islamic-civil'`, `'islamic-tbla'`), `'indian'`, `'buddhist'`, `'japanese'` or `'roc'`. Persian, Hijri and Indian months start and end on their own days; Buddhist, Japanese and ROC keep the Gregorian months and name the years their way. The title, day names, month and year grids and month menus follow it. Values stay `Date`s, digits stay Latin, and the pickers' typed dates stay Gregorian. Without the prop, nothing changes, also for a locale with a `-u-ca-` extension.
- New `ChatReplyActions`: the row under an assistant's reply, with Copy, Regenerate, and Helpful / Not helpful as toggles, each there only when given. A rating is said back ("Thanks, noted") and pressing it again takes it back. Its words are labels in every language.
- Five new patterns to copy: Contact form, Address book, Order history, Return request and Referral. The contact form asks for an order number only for an order, and shows a summary of what's missing that takes focus. The address book keeps a default that can't be removed, a dialog whose fields say what they are for autofill, and removes with Undo. Order history finds orders by number, item or state, says how many match, and moves focus to the first new order on Show more. A return request asks why for each item chosen, by its name, disables what can't go back with the reason, and works out the refund as you choose. Referral puts your invite link in a labelled field with Copy, names a bad or repeated address before sending, and says where each friend is in words.
- DateField: the boxes take digits only, up to 2, 2 and 4 (letters typed or pasted are dropped). Once focus leaves the date, or its form is sent, it says what's wrong under the boxes and marks the box to fix ("Day must be between 1 and 31", "Enter a real date: February 2025 has 28 days"), in all 20 languages, and a form isn't sent while the date is wrong. A Field's own error takes its place. New `monthInput="select"` shows the month as a menu of the locale's month names.
- New tokens: `elevation-modal-up`, `elevation-modal-left` and `elevation-modal-right`, the modal shadow cast up, left and right, for your own panels against an edge. They follow `data-shadow="brand"` like the other shadows.
- Two new patterns. File browser: a folder's files in a list with rows to pick, to move or delete several at once with Undo, and rename, move and delete on each row; focus stays in the list. Task board: a team's tasks in Kanban columns that are saved as they move; a move that can't be saved goes back and says so, a column over its limit says what to do, and a new task is added from a dialog.
- Five new patterns to copy: Job application, Event registration, Saved items, Quiz and Accept invite. The job application lists the job's facts before a short form whose CV says what it takes, and focuses the answer with what happens next. Event registration shows times in the event's own time zone, places left as a meter with words, works out the total as tickets are chosen, offers a calendar file, and becomes a waiting list once full. Saved items says what changed since saving in words, names each button by its item, and removes with Undo. The quiz makes each question a fieldset, uses checkboxes for "Choose all that apply", and once checked says right or not in words with why. Accept invite says who invited you in the heading and which account you'd join with before Join, and an ended invite says why.
- Two new patterns for the pages outside the app, which `npx serupa-add` writes into a project: **Landing** (a hero with one call to action in the same words everywhere, the features, the Pricing and FAQ blocks, and the Footer) and **Article** (a post with a breadcrumb, a dated byline in the page's language, "On this page" and "Read next").
- Three small additions from the Material Design 3 study. `BottomNavLink` takes a `badge`, shown on the icon's top-end corner and read after the link's name. `Fab` takes `extended="auto"`: it folds to its icon while the page scrolls down and shows its label again on the way up or at the top. `TagGroup` items take a decorative `icon` or `avatar` before the label.
- Typography: set `--font-heading` to use your own face for headings. The display and heading roles (`type-display`, `type-heading-1` to `-4`), Heading, and the Dialog and Drawer titles try it first, then the language's sans stack, so Japanese, Korean, Chinese, Arabic and other scripts keep their fonts. Unset, nothing changes.
- Three more opt-in additions from the Material Design 3 study. `List` takes `divided="inset"`: each line starts where the text starts, after the avatar or icon. `Carousel` takes `peek`: 48px of the next slide shows at the end so people can tell there is more to swipe to, and that slide stays out of the tab order. `Slider` takes `origin`: a single thumb's fill runs from that value to the thumb, for scales with a middle, such as -10 to +10.
- SplitButton, a main action joined to an arrow button that opens a menu of other ways to do it (Publish, with Schedule and Save as draft). The arrow is named by `menuLabel` and gets `aria-haspopup` and `aria-expanded` from Menu; `variant`, `size`, `destructive`, `disabled` and `loading` work as on Button.
- States: a picked-up Kanban card now looks like a picked-up SortableList item (a `primary` border and the `elevation-raised` shadow, with a Highlight outline in forced colors), and the States table lists Dragged. New `--kanban-card-border-active` token; `--kanban-card-shadow` now defaults to `elevation-raised`. New `state-layer` class and `opacity-state-hover`, `opacity-state-pressed` and `opacity-state-dragged` tokens give hover, pressed and dragged states to surfaces in colors the app picks itself.
- Switch: `icon` puts a check on the thumb while the switch is on, so on and off differ by shape as well as by color (new token `--switch-icon`). Slider: `orientation="vertical"` runs the track bottom to top, with min at the bottom, `--slider-length` long (new token, 192px); Up and Right raise it in either direction of text.
- Sidebar: find-in-page reaches the items of a closed group, and a match opens it (`hidden="until-found"`, as Accordion and Tabs already do).
- Carousel: a sideways trackpad swipe, or Shift and the mouse wheel, moves one slide per swipe, without scrolling the page sideways or going back a page.
- Theme.js: it keeps `<meta name="color-scheme">` on the mode shown, so a dark page's canvas, scrollbars and form controls are dark from the first paint, before the stylesheets; a page's own meta is left alone.
- Button, IconButton, Link and Divider take `onMedia="dark" | "light"` for use over a photo, a video or a brand-colored panel. Over dark media they draw in white, over light media in black, the same in all six themes, with a translucent hover wash, a focus ring in the same ink and no shadow. New component tokens: `--button-on-dark`, `--button-on-dark-text`, `--button-on-light`, `--button-on-light-text`, `--link-on-dark`, `--link-on-light`, `--divider-on-dark` and `--divider-on-light`.
- `serupa-create <folder> --template <page>` starts a new app on a whole page, such as `dashboard`, `settings-form`, `sign-in` or any other pattern `--template` alone lists. The pattern and the blocks it builds on go into `src/serupa/` as source the app owns, and `App.tsx` renders it.
- Pagination: the arrows are the size of the icon in an icon-only Button of the same size, 14, 16 and 20px. They were 16, 20 and 20px, a step heavier than the Select or Button beside them, with no step from md to lg. Three new tokens set them: `--pagination-icon-size-sm`, `--pagination-icon-size-md` and `--pagination-icon-size-lg`.
- New pattern, Permission request: asks the browser for the camera only when someone turns it on, says why first with one button for the browser's own question, says while it waits and what the answer was, moves focus on to the next step, and when the answer is no says where to change it, offers Try again and keeps the page working.
- Two new patterns for a shop. Product page: a product's pictures with their own alt text, a sale price with "Was" in words, each choice (color, size) a named group of radios where a sold-out one says so, a missing choice asked for next to its group, and Add to cart that says what went in and updates the cart's count. Order status: the order's stage as a sentence above its steps, a delay with its reason, what happened as a dated list, the items and totals, and a cancel that asks first, is shown only once it's done, and says why it's gone once the order has shipped.
- MaskedValue, which shows a sensitive value with most of it behind bullets ("•••• 1208") and says to screen readers what it is and the part kept, with an optional Show button for its owner; and QRCode, a QR code drawn from serupa's own encoder, dark on light in every theme, with loading, expired and scanned states. `maskValue` and `encodeQR` give the same results outside React.
- New `serupa-add` command: write a ready-made screen or section into your app as source you own. `npx serupa-add` lists the patterns (Dashboard, Sign in, Settings form, Team members and 18 more) and blocks (Page header, Pricing, Stats row and 10 more), and `npx serupa-add Dashboard` writes `src/serupa/Dashboard.tsx` with the blocks it builds on. Their imports point at the package. A file you've already changed is left alone unless you pass `--force`, and `--to` picks another folder. Checkout and Comment thread aren't offered yet, because they use helpers the package doesn't export.
- Page header's "More actions" button on narrow screens is now an IconButton, so the block uses only what the package exports. It looks and works the same.
- New pattern, Share dialog: Share in a document's header with the people it's shared with beside it, a dialog that adds people by email and names each bad address, access pickers named with the person, Remove with Undo in the row where focus goes, the link's setting as one picker of whole phrases, Copy link, and the device's own share sheet where the browser has one.
- New: `text-muted-shaded` (`zinc-600` light, `zinc-400` dark), grey text inside a shaded row, where `text-muted` on `zinc-100` would be 4.4:1. List, Table and InlineEdit set it on their hovered, selected and striped rows (through `--list-text-muted-shaded`, `--table-text-muted-shaded` and `--inline-edit-text-muted-shaded`), and it reaches muted text in your own Table cells too.
- Stack and Grid take one value per screen width. Stack's `direction`, `gap` and `align` and Grid's `columns` and `gap` accept `{ base, sm, md, lg }` (from 640, 768 and 1024px up), as Carousel's `perView` does: `<Stack direction={{ base: 'column', md: 'row' }}>` stacks on a phone and sits side by side from 768px. Media queries draw it, so server HTML is laid out before any script runs. New type: `GridColumns`.
- TableActionBar can select every matching row across pages and stay in view. Give it `total` and `onSelectAll` and it offers "Select all 1,240", then says "All 1,240 selected"; `sticky` keeps it at the top of a long table, offset by the new `--table-action-bar-top` token. TableToolbar passes them on as `matchingCount` and `onSelectAll`, and the List with search and filters pattern uses them. Two new labels, `tableSelectAll` and `tableAllSelected`, come in every language pack.
- TagGroup, CommandPalette and Kanban: icons that were drawn at an icon's 24px default, because no size reached them, get their size. A tag's own icon, a selected tag's check and its × are 16px beside the 14px label (they filled the whole 24px tag), set by the new `--tag-group-icon-size`. A command's icon is 20px in its 44px row, as a Sidebar item's, set by the new `--command-palette-icon-size`. Kanban's drag handle is 20px, as SortableList's. The Pricing block's feature checks are 16px beside their 14px lines.
- Two new patterns for working together. Team calendar: a team's events in EventCalendar, added from a form that says what's missing, moved by dragging or by keyboard and saved as they move (a move that can't be saved goes back and says so), and opened in a dialog that says when the event is in words and deletes it with Undo. Messages: one-to-one conversations beside the open one, each row named by the person with unread in words, nothing marked read before it's opened, and a message that can't be sent marked "Not sent" with Try again.
- TimeZonePicker: an empty picker now says what to type ("Search a city or time zone"), as CascadeSelect and PeriodPicker do, in all 20 label languages through a new `timeZonePlaceholder` label. A `placeholder` you pass still wins.
- Toast: Ctrl+Z (⌘Z on Apple devices) now chooses Undo on the newest `toast.undo` that's showing, one per press, so undo works from the keys people already use. It leaves text fields alone (their own undo wins), ignores Shift (redo) and steps aside when your app handles the keys first with `preventDefault`.
- ToggleButton and ToggleGroup: a toggle that is on and disabled no longer keeps its full primary colors, which made it look like the one live button in a disabled group. It is drawn in neutrals now: the highlight fill, muted text and, for outline, the control border. Three new tokens set them: `--toggle-button-bg-pressed-disabled`, `--toggle-button-text-pressed-disabled` and `--toggle-button-border-pressed-disabled`.
- Toolbar takes `overflow`: the row stops wrapping and the controls with no room move into a More menu at its end, lowest `data-priority` first. Choosing an item presses the control itself; toggles show as checked items. `moreLabel` (default `labels.toolbarMore`, "More") names the button.
- TruncatedText (beta), for a file name, an email address or a title that may not fit its space. It cuts the text with an ellipsis (one line, or up to six with `lines`) and shows the whole text beside it on hover, keyboard focus or a tap, only while it is cut: cut text takes a tab stop, and text that fits stays plain text. Inside a link or button it adds no tab stop, and that control's keyboard focus shows the whole text. Screen readers read the text once, from the element.

### Changed

- Drawer: the panel's shadow falls toward the page, from the one light above. A bottom sheet casts it upward, where before it fell off the bottom of the screen and left the sheet's top edge flat; a side panel casts it sideways toward the page, mirrored in right-to-left text; a top panel's still falls down. `--drawer-shadow` still sets one shadow for every side.
- **Breaking.** The easing tokens are the roles, each named for what it moves: `ease-enter`, `ease-exit`, `ease-move`, `ease-settle`, `ease-pop`, `ease-spring`, `ease-fling` and `ease-celebrate`, plus `ease-linear`. Each role keeps the curve it had.
- The `transition` utility classes animate with `ease-move` unless an `ease-*` class says otherwise. It is the curve they had (`ease-in-out` was the same curve).

**Migration:** run `npx serupa-migrate src --write`. Each removed curve becomes the role with the same curve: `ease-out` and `ease-out-quart` are `ease-enter`, `ease-in-out` and `ease-in-out-cubic` are `ease-move`, `ease-out-expo` is `ease-settle`, `ease-out-cubic` is `ease-fling`, `ease-out-back` is `ease-pop`, `ease-spring-snappy` is `ease-spring` and `ease-elastic` is `ease-celebrate`. No role has the curve of `ease-in` and its `-cubic`, `-quart` and `-expo` forms, `ease-in-out-quart`, `ease-in-out-expo` or `ease-spring-soft`: serupa-migrate writes the role that does their job (`ease-exit`, `ease-move` and `ease-spring`) and lists each place, because the curve changes. A bare `ease-in-out` in your CSS is the browser's keyword and is left as it is.
- The classes of a component's inner parts (`.dk-btn__label`, `.dk-card__header`, any `dk-<block>__<part>`) are private from 16.0.0: they may change in any release, as the markup inside a component is fixed or improved. The styling API is the component tokens, `data-component`, `data-state` (and the ARIA states), and the block and modifier classes (`.dk-btn`, `.dk-btn--primary`), which keep the major-only promise. **Migration:** `npx serupa-migrate --from 15` lists each line of your CSS or code that selects an inner part's class; style it with a token instead, or open an issue asking for one.
- **Breaking:** disabled controls are drawn in neutral colors instead of being faded to 50%. A disabled field, checkbox, radio, switch, slider, tab, menu item, list item, pagination arrow, calendar day and the rest (29 components, as Button already was) now keep full opacity and use three new color roles: `disabled-text` for the label and marks, `disabled-surface` for a fill, and `disabled-border` for an edge. `disabled-text` reads at least 3:1 on every surface in every theme, and more with `prefers-contrast: more`, so a disabled label stays readable, where a 50% fade could drop it under 2:1 on a brand color. Each component reads them through its own tokens (`--checkbox-text-disabled`, `--input-border-disabled`, `--switch-fill-disabled` and so on), listed in its README. `opacity-disabled` stays for your own CSS; ColorPicker and SignaturePad keep it, since their content is the user's own colors. Pagination's `--pagination-disabled` (an opacity) is gone: set `--pagination-text-disabled` (a color) instead.
  **Migration:** nothing to change unless you styled a disabled control. If your CSS set `opacity` on a Serupa control's disabled state to undo or match the fade, remove it. If you set `--pagination-disabled`, set `--pagination-text-disabled` to a color. To bring back the old look on one component, set its tokens to the enabled colors and add `opacity: var(--opacity-disabled)` to its disabled selector in your CSS. A screenshot test of a disabled control will change.
- A row or item under the pointer is shaded `zinc-100` in light themes, where `zinc-50` barely showed on white. `surface-hover` and `surface-hover-raised` are `zinc-100` in light (dark is unchanged), so List, Table, InlineEdit, Sidebar, Navbar, TreeView and every other hover that reads them follow, and so do selected and striped List and Table rows. In light this is the same fill as `highlight`, so a hovered Sidebar, Navbar or TreeView item matches the current or selected one; only the current one draws the bar, with more contrast.
- **Breaking.** A theme is a brand color and a mode, and nothing else. Every theme now differs from Blue only in its brand colors (`primary`, `primary-hover`, `primary-subtle`, `on-primary`, `field-action`, `focus-ring`, `link-visited`), in light and dark: every corner, shadow, border, surface, space, chart color and motion is Blue's. Blue stays the default. An app on `violet` or `emerald` looks different after upgrading:
  - **Violet** is flat. The tactile look is gone: no lift and sheen on buttons, no sunk fields and tracks, no raised thumbs, no hairline panes, no card lift, no 1px press, no spring on the Switch thumb and no drawn Checkbox tick.
  - **Emerald** (it was called Modern) takes Blue's corners (6px controls and 8px surfaces, were 8 and 12px), spacing (`space-surface` 24px and `space-section` 32px, were 32 and 48px), elevation (each role one shadow step stronger again), motion durations and easings, solid `zinc` borders (were see-through ink), dark surfaces (`zinc-900` cards on the `zinc-950` page, `zinc-800` raised and overlay surfaces) and chart colors. Its themes are named Emerald Light and Emerald Dark.
  - **Emerald draws in the emerald ramp**, a greener green (`emerald-700` in light, `emerald-400` in dark). It drew in `teal` before; that color is the new `teal` brand.
- New: a theme for every accent color of the palette, each light and dark. Besides `blue`, `violet` and `emerald` there are `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `teal`, `cyan`, `sky`, `indigo`, `purple`, `fuchsia`, `pink` and `rose`: `data-brand="rose"`, `data-theme="rose-dark"`, `Serupa.theme.set({ brand: 'rose' })`, `serupa-create my-app --brand rose`. Each meets WCAG 2.2 AA on every pair the three first brands are held to, and steps up within its own ramp with `data-contrast="more"`. In light themes the lighter ramps (`orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `pink`) use step 700 for `primary`, so white text on it and brand-colored text on the page both reach 4.5:1; the others use 600.
- `THEMES` and `forEachTheme()` of `@diki-stwn/serupa-ds/testing` cover all 34 themes. Pass `themes` to draw only the ones your app uses.
- `tokens.css` is about 1.2 KiB larger compressed (13.5 KiB) and `theme.js` 0.1 KiB, for the 28 new themes.
- `data-radius="default"` in a section puts the default corners back (6, 8 and 12px) in every theme.

**Migration:** run `npx serupa-migrate src --write`. It rewrites `var(--motion-toggle)`, `var(--ease-toggle)` and `var(--motion-draw)` to the tokens above and the `ease-toggle` class to `ease-move`, and lists each place that sets or reads a removed depth token or sets `data-depth`: delete those declarations and attributes. Nothing else changes in your code. It also lists each place that names the `emerald` brand (`data-brand="emerald"`, `emerald-light`, `emerald-dark`): write `teal` there to keep the color it had, or leave it for the greener emerald. To keep Emerald's rounder corners, set `data-radius="round"` on the page (12px controls, 16px surfaces). A theme made with `serupa-brand --look modern` should be made again without `--look`.

### Removed

- The 16 raw curves the roles pointed at, as tokens (`--ease-out-quart`, `{transitions.ease-out-quart}`) and as utility classes (`ease-out-quart`, `hover:ease-out-quart`): `ease-in`, `ease-out`, `ease-in-out`, `ease-out-cubic`, `ease-out-quart`, `ease-out-expo`, `ease-in-cubic`, `ease-in-quart`, `ease-in-expo`, `ease-in-out-cubic`, `ease-in-out-quart`, `ease-in-out-expo`, `ease-out-back`, `ease-spring-soft`, `ease-spring-snappy` and `ease-elastic`.
- The `data-depth` attribute (`tactile`, `flat`). Every brand is flat.
- The 12 `depth-*` tokens: `depth-control`, `depth-control-hover`, `depth-control-pressed`, `depth-sheen`, `depth-sheen-pressed`, `depth-part`, `depth-field`, `depth-well`, `depth-surface`, `depth-card`, `depth-card-lift` and `depth-press`. Outside the tactile look each was empty (no shadow, no image, 0), so nothing takes their place.
- The 46 component tokens that set a component's tactile layer, also empty outside the tactile look: `--button-depth`, `--button-depth-hover`, `--button-depth-pressed`, `--calendar-depth-selected`, `--card-depth`, `--card-depth-hover`, `--cascade-select-panel-depth`, `--chart-tip-depth`, `--checkbox-depth`, `--checkbox-depth-checked`, `--combobox-listbox-depth`, `--date-picker-popup-depth`, `--dialog-depth`, `--drawer-depth`, `--hover-card-depth`, `--input-depth`, `--kanban-card-depth`, `--kbd-depth`, `--menu-depth`, `--meter-track-depth`, `--navbar-menu-depth`, `--offline-banner-depth`, `--pagination-depth-current`, `--period-picker-depth`, `--period-picker-depth-selected`, `--period-picker-panel-depth`, `--pin-input-depth`, `--popover-depth`, `--progress-track-depth`, `--radio-depth`, `--radio-depth-checked`, `--segmented-control-indicator-depth`, `--select-depth`, `--select-picker-depth`, `--slider-thumb-depth`, `--slider-track-depth`, `--sortable-list-item-depth`, `--stepper-depth-active`, `--switch-thumb-depth`, `--switch-track-depth`, `--textarea-depth`, `--time-picker-list-depth`, `--toast-depth`, `--toggle-button-depth-pressed`, `--tooltip-depth`, `--tour-depth`.
- `motion-toggle` (use `motion-press`), `ease-toggle` (use `ease-move`) and `motion-draw` (it was `duration-0`), with Checkbox's `--checkbox-draw-duration` and its tick-drawing animation. They only differed in the tactile look. The `ease-toggle` utility class goes with its token (use `ease-move`).
- Serupa-brand: `--look`. A theme made from a brand color always takes Blue's neutrals, corners, shadows and motion; `--corners` still sets its corners.

### Fixed

- Back on a phone now closes the Navbar's small-screen menu and its open NavbarMenu panel (the panel first), and asks to close a non-modal Drawer, before it leaves the page. Before, only popups and modal dialogs got it. Escape on the page still leaves a non-modal Drawer open.
- BottomNav: the current item keeps its blue label and fill under the pointer. The hover rule outranked the current one, so the current item turned to the hover colors and looked like any other item pointed at.
- UseShortcut: in development, warns once (`browser-shortcut`) when a shortcut uses keys the browser keeps for itself (mod with N, T, W, Q or Tab, with or without Shift), since the page never hears them and the shortcut can't run.
- Text cut with an ellipsis now shows whole on hover and on keyboard focus in EventCalendar (an event's title in the month), CascadeSelect (the chosen path), PeriodPicker (the value or placeholder), Navbar (a brand passed as text) and BottomNav (a label passed as text), through TruncatedText. Inside a link or a button, a tap on TruncatedText is the control's (it follows the link or opens the picker) rather than showing the text over what opens. Tooltip draws a cut line's full text only while the line is cut, and as a `<span>`, so a button holding one keeps valid content and a single copy of its text. In EventCalendar's week and day views, an event's title ends on a whole line rather than being cut through the middle of one.
- Date fields and calendars: a day before the year 1000 is given as four digits of year ("0099-01-02"), in `onValueChange` and in a form's hidden value, so it reads back as the same day. It was "99-01-02".
- Line heights sit on the 4px grid. `type-display` is 48px on a 52px line, instead of 52.8px. With `data-type-scale="fluid"`, the line heights of `text-2xl` and up, and of the type roles built from them, now follow the size at the same ratio, rounded up to the grid. Before, they stayed fixed: a 21px heading on a phone had a 36px line, and the 33.6px display sizes had lines off the grid.
- Menus and tabs, smoother by keyboard and pointer:
  - **Menu:** a diagonal move toward an open submenu keeps it open while the pointer crosses the items below or above on the way (the "safe triangle" of native menus). Resting on another item still closes it after 150ms.
  - **Menu:** Space on a `MenuCheckboxItem` or `MenuRadioItem` changes it and keeps the menu open, so several settings take one trip. Enter and a click still choose and close.
  - **Menubar:** pointing from one open menu to the next swaps them at once, with no fade out and in.
  - **Tabs:** a `TabPanel` that starts with a link, button or field is no longer a Tab stop of its own, so Tab from the tab lands on that first. A panel that starts with text still takes focus.
- ScrollArea, Tabs: something scrolled into view in a faded scroller (a control reached with Tab, `scrollIntoView`) stops clear of the fade instead of half see-through in it.
- An element inside a `.stagger` child that reads `--dk-stagger-delay` gets the child's delay (the variable is now a registered `<time>`).
- Navbar: the scroll-driven lift and condense run only where `animation-range` is supported too, so a browser with partial support doesn't run them over the whole page.
- Tabs: scrolling a row of tabs no longer re-measures every tab on each scroll event, only the edge fades.
- The patterns and blocks `serupa-add` writes now pass the app's own `npm run check`. `@diki-stwn/serupa-ds/eslint` no longer reads BreadcrumbItem and ListItem as links, so a breadcrumb's current page and a list item with both `href` and `onClick` stop failing jsx-a11y. A new app's ESLint config allows `role="list"` on a list without bullets, which Safari's VoiceOver needs.
- Prose: the cells of a table use tabular figures, so numbers line up down a column.
- DatePicker, DateRangePicker, TimePicker, Combobox and NumberInput: in a read-only field the side button (calendar, clock, chevron, steppers) shows the plain arrow instead of the "not allowed" cursor, like every other read-only control. A disabled field is unchanged.
- Lightbox: the arrows' focus ring is no longer cut off at the bottom of the dialog.
- NotificationCenter: a row's focus ring and its Mark as read button's are no longer cut off at the drawer's edges.
- StatusTracker: the focused day's ring shows whole. The strip scrolls sideways, so it now keeps room for the ring, which makes it 8px taller.
- Countdown: in words, and as its end text, a long time wraps between units in a narrow column or with wider text spacing, instead of running past the column. A clock still stays on one line.
- SegmentedControl: clicks in quick succession slide the selection on from where it is, instead of jumping to the last segment first; its outline and the selection's are now a form field's soft hairline (`field-border`), with more contrast bringing back 3:1.
- Select: a disabled select is no longer faded a second time in Chrome 129, the oldest Chrome supported, which drew it at 70% opacity on top of the disabled text color.
- Select's open list now reads as Combobox's: the chosen option's check sits at the end in Combobox's shape, the other options' text no longer starts after an empty space, the placeholder is no longer a row of the list, the field keeps its focus ring while the list is open, the chevron turns over, and the list is as wide as the field's border. TimePicker's rows take Combobox's padding (6px above and below) and its corners nested in the list's (3px).
- Toast: the "+2 more" pill under a stack of toasts uses tabular figures, as each toast's own count already does, so it keeps its width as toasts come and go.
- On a touch screen, menu items, sidebar items, tabs and ColorPicker swatches are at least 44px high, as Apple and Material ask. They sit edge to edge, so the rows themselves grow rather than reaching past their edges. With a mouse nothing changes.
- TransferList: the side titles and the empty message now use the small text's own line height (20px, was 24px), and the count beside each title uses tabular figures, so it keeps its width as items move.
- FileUpload: pointing at the drop area now darkens its outline, as a field's does, since a click there browses for files (not while disabled, read-only or invalid; new `--file-upload-zone-border-hover` token). TagGroup: its label and empty message use the small text's line height (20px, was 24px). Stepper: the "Step 2 of 4" summary uses tabular figures.

## [15.1.0] - 2026-11-15

### Added

- The Detail page pattern takes a supporting pane: `aside={{ title, content }}` adds a pane, such as the project's activity, beside the tabs from 1024px and below them on a narrower screen. It's a complementary landmark named by its title.
- An item under the pointer no longer looks like the current one. With the bar gone, Sidebar, Navbar and TreeView gave a hovered item the same fill as the current or selected item. Their hover fill is now `surface-hover`, one step quieter than `highlight` (in a Navbar menu panel, `surface-hover-raised` through a new token, `--navbar-menu-link-bg-hover`; `--navbar-link-bg-hover` no longer reaches the panel's links). In emerald dark, `surface-hover` is `zinc-900` and `surface-hover-raised` is `#202023`, so the same one step holds there: its row hover and stripes are a step quieter too.
- The phone's Back gesture or button closes an open Menu, Popover, HoverCard, Tour step, or the list of a Combobox, CascadeSelect, PeriodPicker, DatePicker, DateRangePicker, TimePicker or MentionInput, before it leaves the page, the way Escape does: innermost first, with focus back on the trigger. Before, only Dialog and Drawer closed on Back, so on Android Back with a Menu open left the page. It uses the browser's close request (CloseWatcher, in Chromium browsers); elsewhere nothing changes. Escape pressed while focus is outside an open layer now closes it too. Tooltips are left alone.
- Page layout now says which navigation goes with which window width: a BottomNav below 768px, the Sidebar's icon rail from 768px, and the full Sidebar from 1024px. The Page shell pattern has an AdaptiveNavigation story that switches between the three as the window resizes.

### Fixed

- Progress ring: the track now stops short of the arc at both ends, with a small gap, so the arc only has to stand out from the page. The danger arc in the blue and violet dark themes and the warning arc in the light themes were under 3:1 against the track.
- On a touch screen, a Calendar's days are 44px square (still shrinking to fit a narrow screen), and a Carousel dot, SearchInput's clear button, a Rating star and the drag handles of SortableList and Kanban take a press 44px high, as Apple and Material ask, without moving anything. With a mouse nothing changes.

## [15.0.0] - 2026-11-14

### Added

- The Billing pattern shows any way a plan is paid, not only a card. Pass `paymentMethod` for a direct debit from a bank account or an e-wallet, and the link beside it reads Change payment method. A card that runs out before the next payment shows an "Expires soon" badge and says so in words. With `paymentMethod={null}`, the page says nothing is on file yet, by when to add one, and offers Add payment method.
- `border` is a step quieter in dark: `zinc-800` instead of `zinc-700` in blue and violet, and white at 8% instead of 12% in emerald. Cards, tables, dividers and bars keep a quiet edge a step off their `zinc-900` fill, instead of a line brighter than the controls inside them. Light themes don't change. A linked card still steps up to `border-strong` on hover, and nothing that marks a control reads `border`: fields use `field-border`, other controls `border-control`.
- The Cart summary block has loading and failed-load states. Set `loading` to show a placeholder under the heading, announced once as "Loading your cart"; the total the cart arrives with isn't announced as a change. Set `loadFailed` with `onRetry` to show "Couldn’t load your cart" with Try again.
- Checkout pattern: choose how to pay, and add a promo code.
  - The ways to pay are a list the app passes (`methods`), shown as radio cards with generic icons: card (saved cards, then a new card with a single MM/YY expiry field that puts in its own slash), Apple Pay and Google Pay, bank transfer to a virtual account, e-wallets and QRIS. The chosen method's questions show under the list. After the order, a bank transfer shows the account number and amount with copy buttons, an e-wallet says which app to approve in, and QRIS shows the code, each with the time left to pay and what happens when it runs out.
  - "Add promo code" in the order summary opens a field with Apply. It shows a busy state while checking, an error when the code doesn't apply, and an applied code as a badge with Remove and a discount line. Each change is announced.
- Dark mode: the page now sits a step below the cards and controls on it. A new token, `surface-page`, is the `<html>` and `<body>` background and a themed section's (white in light; zinc-950 in dark, as emerald's page already was), while cards, panels and bars stay on `surface` (zinc-900 in blue and violet). A second new token, `surface-control` (zinc-50 in light, zinc-900 in dark), fills controls that are their own surface: SegmentedControl's track and FileUpload's drop zone used the recessed `surface-muted` and so looked sunk into the page. SegmentedControl's selected segment now takes `field` (zinc-800 in dark), a step above its track. Light themes don't change. If you set `--segmented-control-bg`, `--segmented-control-indicator` or `--file-upload-zone-bg`, they still win. A page that paints its own background with `bg-surface` keeps zinc-900; use `bg-surface-page` for the new page fill. `theme.js` keeps `<meta name="theme-color">` on the page fill, so a phone's bars are zinc-950 in dark (zinc-900 before).
- `animate-bounce` (the utility class and the `--animate-bounce` token) is deprecated and will be removed in 15.0.0. It bounces without end, which the motion rules turn down: WCAG 2.2.2 asks for a way to pause anything that moves for more than five seconds. To hint that there's more below, use a still chevron icon, or let the content arrive once with `animate-enter`. A deprecated token now carries the Design Tokens format's own `$deprecated` in `tokens/serupa.tokens.json` and `tokens.json`, so tools that read the tokens see it too.
- Polish from using the patterns as a real app:
  - ActivityFeed: an event's time and detail start at the sentence's edge beside the avatar, so a wrapped line, its time and its detail line up instead of falling back under the avatar. New prop `headingSize` sets the heading's look to match the page's other sections.
  - Dashboard: Activity's heading matches the other sections' (lg) and no longer moves or changes size when the events arrive; the loading state uses the feed's own avatar-and-lines skeleton. Recent projects shows each status as a Badge with a dot (new `statusTone` on `RecentProject`).
  - Checkout: from lg up the order summary stays in view beside the long form, and the Security code hint is short enough that Expiry date and Security code line up.
- EventCalendar: add and move events. `onSlotSelect` gets the time people choose for a new event. In the month, a press on a day's empty space chooses the whole day. In the hours, a press chooses an hour and a drag down a day chooses a span by quarter hours. Enter or Space on a day chooses the whole day too. `onEventMove` makes events movable: drag one to another day or time, drag its end to change its length, or press Shift and an arrow key. The new times come back to you to save, and each move is said in words. A new `eventChanged` label says the move, in every language pack.
- Form fields stand out on raised and floating surfaces in dark. A new `field-raised` token (white in light, `#333338` in dark) is the field fill inside a Dialog, Drawer, Popover, an elevated Card and `bg-surface-raised` or `bg-surface-overlay` panels, which set `--field` to it; before, a field there was the same `zinc-800` as the surface and looked flat. Each of those components has a token to change it (`--dialog-field-bg`, `--drawer-field-bg`, `--popover-field-bg`, `--card-field-bg-elevated`). If you set `--field` on the page, set `--field-raised` too for fields in overlays.
- The Product grid block has loading and failed-load states. Set `loading` to show placeholder cards, which are announced once as "Loading products". Set `loadFailed` with `onRetry` to show "Couldn’t load the products" with Try again. The Help center pattern can open on any step of its form: `initial` fills in the answers, `failed` says what's missing or that the last send failed, and `start="sent"` shows the sent message.
- Buttons and Pagination pages take a press 44px across on touch screens, without changing how anything looks. Every Button and IconButton (and the close and action buttons built on them, in Dialog, Drawer, Toast, Attachment and Calendar), and each page in Pagination, now reaches past its edges with an invisible box on a touch screen, so a default 32px IconButton takes a finger-sized press on a phone. Next to another button in the same row the box stops halfway into the gap, so a press always goes to the nearer button; ButtonGroup and Toolbar tell it their gap, and an attached ButtonGroup keeps each button to its own face. Nothing changes with a mouse.
- `npx serupa-migrate` makes 15.0.0's last renames too, so an app can make them now on 14.x. It renames the 20 component tokens that put the state first (`--button-disabled-bg` to `--button-bg-disabled`, and the rest in `.changeset/token-names-state-last.md`) in CSS, style objects and markup, leaving a file that already names the new token as it is. It lists each Button with `icon` to make an IconButton, since that needs a label a script can't write. And from 15.0.0, when the package ships under its new name, the same command rewrites the old name, serupa-ds, in imports, CSS imports and CDN paths to that name; run from 14.x it leaves them.
- Sidebar, List, TreeView, Table rows and Navbar: the bar on the current or selected item is no longer drawn at all unless more contrast is asked for. It had been recolored to the highlight grey, which hides it only on the plain highlight fill: on a hovered current item, and on the Navbar's and List's own fills, it showed as a darker lip or side edge. A new token, `highlight-indicator-width`, is 0 by default and 2px with more contrast (`data-contrast="more"` or the system setting), and these bars take their width from it. `--list-indicator-width` and `--table-indicator-width` still set it.
- The highlighted item in a dropdown list (Combobox, Menu, TimePicker, MentionInput and CommandPalette) is marked by its grey fill alone: the blue bar at its start is gone, and a destructive Menu item loses its red one. With more contrast (`data-contrast="more"` or the system setting) a `text`-dark bar comes back, 3:1+ on the fill, and forced colors still outline the item. The new shared token `--highlight-indicator` sets the bar: the same color as `--highlight` by default, so to bring the old blue bar back set `--highlight-indicator: var(--primary)`. In the light themes `--highlight`, the fill of the highlighted item in a list (Menu, Combobox, Select, TimePicker, MentionInput, CommandPalette, the Sidebar's current page), is lighter: zinc-100 instead of zinc-200.
- Optical polish, found by three new measurements across every story:
  - Toolbar: its corners are concentric with the controls inside, the controls' radius plus the padding (10px, 12px in Modern), so the corners share a centre. `--toolbar-radius` still sets them outright.
  - Numbers keep their width as they change: Table's cells, Chart's key, PeriodPicker's value and AvatarGroup's "+N" use tabular figures.
  - Link: the new-tab icon is centred on the capitals beside it instead of sitting low. New token `--icon-cap-align` (-0.125em) does the same for any 1em icon in running text.
  - FileUpload: a failure message that wraps keeps its icon on the first line.
  - TagGroup: the × fades its fill on hover like every other control.
- Select draws its open list like Combobox's where the browser allows it (`appearance: base-select`, Chromium-based browsers today): an overlay surface with the shared shadow and corners, rows at control height, the grey highlight fill on the active option, and a tick on the chosen one. Other browsers keep their own list, and the API and the way it reads out don't change. In a styled list ArrowDown opens the list rather than picking the next option, as on macOS. New component tokens: `--select-picker-bg`, `--select-picker-border`, `--select-picker-radius`, `--select-picker-shadow`, `--select-picker-depth`, `--select-picker-max-height`, `--select-picker-padding`, `--select-option-height`, `--select-option-height-touch`, `--select-option-padding-x`, `--select-option-bg-active`, `--select-option-indicator`, `--select-check` and `--select-group-label`.
- New `serupa-docs` command: look up a component's guide from the installed release, offline. `npx serupa-docs Button` prints the whole guide, `npx serupa-docs Button props` one part of it (props, keyboard, accessibility, "when not to use"), `npx serupa-docs search date range` finds components, topics and tokens, and `npx serupa-docs` lists every component by group. `--json` gives the same answers as data. Coding agents get the version the project pinned instead of main on GitHub.
- The package ships `dist/llms.txt`, the short summary a coding agent reads first: what Serupa is, how to look things up with `serupa-docs`, where the installed skill is, and every component. The skill and the `serupa-agents` section now point to `serupa-docs` too.
- `@diki-stwn/serupa-ds/testing` has testers for the widgets app tests drive most: `combobox()`, `menu()`, `tabs()`, `table()`, `calendar()` and `datePicker()`. Each takes the widget's element and `{ user }` (user-event's `userEvent.setup()`, or Vitest's browser `userEvent`), and does what a person does: `await combobox(field, { user }).choose('Canada')`, `await menu(button, { user }).choose(['Share', 'Email'])`, `await table(el, { user }).sort('Amount', 'descending')`, `await datePicker(field, { user }).pick('2026-12-24')`. They find parts by role and name, never by a `dk-` class, and wait for the widget to settle, so your tests don't break when the markup changes. See Guides › Testing your app.
- TableOfContents: `variant="rail"`, a 24px column of dashes, one per heading and shorter a level, with the current section's in the accent color. Pointing at it, Tab into it or a tap shows the full list in a panel over the page. Escape hides the panel, it's there at once from the keyboard, and under reduced motion it only fades. Its links are the same landmark and links as the list for screen readers. New tokens: `--table-of-contents-dash`, `--table-of-contents-panel` and `--table-of-contents-panel-border`.

### Changed

- **Breaking.** Supported browsers are now Chrome and Edge 129, Safari 26.4 and Firefox 147 (were Chrome and Edge 123, Safari 17.5 and Firefox 128). They have CSS anchor positioning and `@scope`, which the components now use. **Migration:** nothing changes in your code. An app that must keep older browsers stays on 14.x, and a project with a `browserslist` raises it to at least `chrome >= 129, edge >= 129, firefox >= 147, safari >= 26.4, ios >= 26.4`.
- **Breaking.** Prose styles only its own content: its list, table, code, heading and image rules stop at any element with a `dk-` class, so a component inside Prose looks as it does elsewhere. Before, a Pagination inside Prose got list markers and an indent, and a Kbd turned monospace. **Migration:** most apps change nothing. A page that relied on Prose restyling a component inside it styles that component with its own tokens instead, and your own `dk-`-prefixed classes on Markdown elements need another name if Prose should style them.
- `border-raised` is removed. An elevated Card and SkipLink take `border`, the same edge as an outline card, so a raised card has a `zinc-200` edge in light (it had none, white on white) and the `zinc-800` of `border` in dark, where its lighter fill and shadow carry the lift. The `--card-border-elevated` and `--skip-link-border` defaults follow. **Migration:** run `serupa-migrate`. It renames `--border-raised`, `color.border-raised` and each `*-border-raised` utility class (`border-border-raised`, `bg-border-raised`, `ring-border-raised`…) to `border`.
- **Breaking.** Removed the names 14.x deprecated, so one prop means one thing everywhere (the API naming table). `npx serupa-migrate src --from 14 --write` makes every rename below; run it before upgrading, since the new names already work on 14.x.
  - Removed: Tooltip `delay` (use `openDelay`), Switch `pending` (use `loading`), Field `layout` and Splitter `direction` (use `orientation`), Fab and Toaster `position` (use `placement`), Drawer and NotificationCenter `side` (use `placement`), OfflineBanner `onChange` (use `onOnlineChange`), Table, DataGrid and List `busy` (use `loading`), and Button and Badge `loadingText` (use `loadingLabel`).
  - Removed: `variant="default"` on Checkbox, CheckboxGroup, Radio and RadioGroup (use `variant="plain"`).
  - Removed: Button's `icon`. An icon-only button is an IconButton, whose `label` is required by the types, so an icon-only button can't ship without a name. serupa-migrate lists each one to change by hand, since it can't write the label.
  - Removed: the 20 component tokens that put the state first, such as `--button-disabled-bg` (use `--button-bg-disabled`). The rest are in `.changeset/token-names-state-last.md` of 14.x and in the upgrade guide.
  - Removed: the `animate-bounce` utility, its `--animate-bounce` token and the `bounce` keyframes. It bounced without end (WCAG 2.2.2). Point down with a still icon, or let the content arrive once with `animate-enter`.

  **Migration:** run `npx serupa-migrate src --from 14 --write`, then fix what it lists by hand (each Button with `icon`, and any `animate-bounce`). The four-week wait between deprecating a name and removing it was waived for this release: some of these names were deprecated less than 28 days ago.
- **Breaking.** The package is `@diki-stwn/serupa-ds` (it was serupa-ds), and each release is also published to GitHub Packages, never to the public npm registry. Install it as before from the GitHub tag (`npm install github:dsgn-space/serupa-ds#v15.0.0`), or from GitHub Packages with two `.npmrc` lines and a token that can read packages (the README's Getting started). Every import and stylesheet path takes the new name: `import { Button } from '@diki-stwn/serupa-ds'`, `@diki-stwn/serupa-ds/bundle.css`. **Migration:** `npx serupa-migrate src --write` rewrites the old name in imports, CSS imports and `node_modules/` or CDN paths; then the dependency in your `package.json` takes the new name (the install line does it).

### Fixed

- Menus, popovers, tooltips and pickers follow their anchor in CSS as the page scrolls (anchor positioning), so they no longer trail it by a frame. Where they open, and when they flip or shrink, is unchanged.
- Input, Textarea, Select and PinInput: a field the browser fills in (a saved login, an address, a code from a text message) keeps its look. The browser's pale blue or yellow fill covered only the native field, a rectangle inside the box that stopped short of its padding, icons and corners, and in PinInput it lay over the boxes with the code drawn twice. Everything built on Input's field (PasswordInput, PhoneInput, NumberInput, Combobox, the date and time pickers) gets the same.
- Avatar: a picture that takes more than a quarter of a second to arrive no longer leaves an empty disc. The initials (or the person icon) show under it while it loads, and the picture fades in over them when it arrives, as Image's does. A picture that arrives sooner appears as before.
- `data-shadow="brand"`: the tinted shadows show in older supported browsers too. In Chrome 129, inside a `data-brand` section, they were dropped, because it can't work out a color relative to a `light-dark()` brand color. They're now mixed with `color-mix()`, which gives the same color.
- Calendar, RangeCalendar, EventCalendar and StatusTracker no longer draw every day again when nothing they show has changed. A parent that renders again with the same props now costs them about a millisecond, down from 3 to 7. Pointing along a StatusTracker's strip now redraws only the caption, not all 90 bars and their names.
- Chart no longer draws every point again as the pointer moves across it. Each move that showed another category used to rebuild every marker or bar, with its spoken name, in every series. Now the points are drawn again only when the data or the layout change, and the shown category's markers are marked in place. A line chart of a year in three series went from about 18 ms to about 3 ms per move in development.
- CheckboxGroup: checking or clearing a box draws again only that box and the select-all box, not every Checkbox in the group. In a group of 300 a click took 60 to 90 ms in a development build.
- Checkout pattern: the confirmation no longer shows a disabled "Add promo code". Once the order is placed there's nothing to change, so the summary keeps only the discount line.
- FileUpload: a screenshot pasted with focus on the choose button is added in Chrome before 125 too, which sends the paste to the page's body rather than to the button.
- Fixes found by running the tests in Chrome 123, the oldest supported Chrome:
  - EventCalendar: times are written with a plain space before AM and PM in every browser. Chrome before 124 and older Safari wrote a narrow one, which didn't match the server's text, so a server-rendered EventCalendar was drawn again from scratch on load.
  - DataGrid: Ctrl+C and Ctrl+V on the focused cells work when no text is selected, in Chrome before 125, which sends them to the page's body rather than to the cell.
  - Link: `underline="hover"` keeps its underline inside a paragraph, where color alone can't tell a link from the text around it (WCAG 1.4.1). In a nav bar or a footer it still shows only on hover and focus.
- DataGrid, a `variant="card"` List or Accordion, and CodeBlock: set straight in a Card with `padding="none"`, they no longer draw their own border inside the card's, as Table already doesn't. The card is the frame, and their corners follow its curve.
- Enter held on a button that opens a Dialog, Drawer, Popover or Menu no longer presses what focus lands on. The key repeated on the layer's first button, which closed it, and then on the opener again, 30 times a second; in a Popover with a form it submitted the form on every repeat. A repeat of Enter now does nothing on any element but the one the key went down on. Held on one button, it repeats as before.
- Text no longer shifts 1px when Inter arrives. The fallback font's ascent landed a hair under Inter's 15.5px at 16px, so every line of body text sat 1px higher until the swap; each fallback face is now fitted to Inter's baseline at every size of the type scale. Weights 500 and 600 (buttons, labels, titles) get fallback faces of their own, so a label no longer draws 2% narrower before Inter loads.
- Card: a ticked Checkbox in a linked card (`Card href`) shows its tick again. The card lifted the checkbox's input above its own tick, so a ticked box was a blank blue square. The same fix as Table's linked rows.
- Table: a ticked Checkbox in a linked row (`TableRow href`) shows its tick again. The row lifted the checkbox's input above its own tick, so a ticked box was a blank blue square.
- CommandPalette and SortableList redraw only the rows that change. In CommandPalette, moving the highlight with an arrow key or the pointer used to draw every command again. Now it draws the two rows the highlight moves between, which halves the time per key with 300 commands. In SortableList, each step of a moved item, and each pointer move during a drag, used to call `renderItem` for every row. Now it calls it only for the rows whose place changes.
- MentionInput searches the people once for each letter typed, not on every render. It used to match every name again, about four times over while ordering them, on each keystroke and on each arrow key that only moved the highlight. With 1,000 people, a letter now takes about a third of the time, and an arrow key doesn't search at all. What's found and its order are unchanged: names that start with the text come first.
- Navbar: a sticky bar leaves the page alone when something takes focus with `preventScroll`. It used to scroll the page to whatever took focus out of the window, which cut short a smooth scroll already on its way there: a TableOfContents link under a sticky Navbar jumped to its heading instead of gliding.
- Fixes found by the nightly runs in Safari's engine and the oldest supported Chrome:
  - Buttons, badges, switches, checkboxes, radios and the other filled controls keep their colors when printed in Chrome before 136, which reads only the prefixed `-webkit-print-color-adjust`.
  - PasswordInput inside a shadow root: in Safari, showing or hiding the password keeps the text that was selected, rather than moving the caret to the end.
  - TableOfContents rail: in Safari, a link that takes focus in a panel taller than the window is scrolled into the panel's view.
  - Textarea with `autoResize`, and the other parts that refit when a web font arrives (cut labels, Pagination, Stepper, anchored layers): in Safari they refit once the font is in, where they could measure before it was.
- Cards in the Billing, Checkout and Onboarding patterns that are meant to be rows now lay out as rows. Billing's plan and payment method, Checkout's review parts, and Onboarding's hidden checklist were stacked and centred, because Card is a column. Each now sits at the start, with its button or link beside it, and wraps under it on a narrow screen.
- Sidebar, List, TreeView, Table rows and Navbar: the bar that marks the current or selected item is no longer blue. It takes `highlight-indicator`, the token Select's list and menus already use, so it shows only where more contrast is asked for and the fill marks the item otherwise. Each component's own token (`--sidebar-item-indicator`, `--list-indicator-selected`, `--tree-view-item-indicator`, `--table-row-indicator-selected`, `--navbar-link-indicator`) still sets it. A new lint rule, `serupa/no-accent-on-current`, keeps the accent off selected and current states unless the token is on its list.
- Overlays and the sticky Navbar clear a phone's notch and home bar. A Dialog's margin (and so Lightbox's and every dialog built on it) grows to the safe-area insets, sides included in landscape; Lightbox's picture shrinks by them so its arrows stay on the screen; a Tour step in the middle of the screen sits between them and a long one stops short of them; a sticky Navbar's fill runs up under the status bar with its content below it, and its phone menu's last link clears the home bar. Nothing changes on a screen without insets.
- Select's styled list (Chromium-based browsers): a long option wraps inside the window, as Combobox's list does, rather than widening the list past the edge of the screen. A group's options sit on the list's own surface: on a raised Card in the dark themes a lighter band of the field's color showed behind them.
- Table: set straight in a Card with `padding="none"`, it no longer draws its own border inside the card's. The two borders showed as a doubled edge, most at the rounded corners, where the table's tighter curve sat inside the card's. The card is now the frame, and the table's corners follow its curve.
- Table: the Narrower, Wider and Fit buttons a resizable column's handle opens stay under the handle as the page or the table scrolls, rather than staying where the handle was when they opened.
- TimeZonePicker makes its list of about 420 zones when the field is first focused, pointed at or opened, rather than on every first render, so a page with several pickers no longer spends its first render formatting zones nobody has opened.
- Six motion glitches. Toast: the toasts left glide into place over 200ms again in an app whose build minifies CSS (a minifier writes the 200ms token as `.2s`, which was read as 0.2ms, so they snapped). Tabs: a tab picked near the edge of a scrolling list stops clear of the 32px fade (the fade's width in `rem` was read as 2px, so the selected label sat half faded). SegmentedControl: after a click held as long as a finger holds it, the indicator rests on the whole segment, not on its pressed 95% size. Accordion: an item opened a second time grows to its height again instead of snapping open, and when one item closes as another opens, the two heights move on one curve, so what's below no longer dips and comes back. Splitter: a drag keeps the handle under the pointer where it was grabbed, instead of jumping its start edge to the pointer as the drag starts (4px from the middle, more from the edge of the touch target). Toast again: one flicked away with a finger carries on from where it was let go; it used to show back at its place for a moment (the length of the glide) before leaving.
- TableOfContents: the rail's panel no longer runs past the bottom of the window on a page with many headings. It is at most the window's height less the new `--table-of-contents-panel-gap` token (64px), and a longer list scrolls inside it, so the last links stay in reach.
- ButtonGroup and ToggleGroup: hovering the button next to an on toggle no longer hides the border line the two share. A focused button comes in front of an on one, and an on one in front of a hovered one.
- TransferList: checking a box, or a move, draws again only the boxes whose state changed, not every box in both lists. With 300 options a click took 60 to 90 ms in a development build.

## [14.7.0] - 2026-11-14

### Added

- Account security: a Delete your account section at the end, with Download your data beside it, a dialog that asks for the account's email before Delete my account works and stays open with an alert if the delete fails, and a page that says the account is gone. New props `email`, `dataHref` and `onDeleteAccount`.
- The Account security pattern takes `loading`, `loadFailed` and `onRetry` for its list of devices, like the other patterns that load data: placeholder rows named once while they load, and a "Couldn’t load where you’re signed in" message with Try again when they don't come.
- New pattern, Account security: a password change that password managers fill with the rules shown first, two-step verification set up from a key shown as text with recovery codes before it ends, and the devices signed in, each with a Sign out named after it.
- New pattern, Activity log: what people did in a workspace in a captioned table, each event a sentence with its type in words, a search and type filter whose match count is announced, Load more, Export of what matches, and loading, empty, no-match and failed-load states.
- New pattern, API keys: a workspace's keys in a table with only their last four characters, what each may do in words, and when each was made, last used and stops working. Create key asks for a name, the access and when it stops working, then shows the new key once with Copy the key focused. Revoke is named with its key, asks first because it can't be undone, says when it fails, and keeps focus in the list. It has loading and failed-load states.
- New pattern, Billing: the plan with its price and renewal day, usage in words, the card, invoices with named Download links, a failed payment said at the top, and a cancel in one dialog that says what changes, keeps everything and can be resumed. It has `loading` and `loadFailed` states too.
- Button's `icon` prop, which draws a button with only an icon, is deprecated and will be removed in 15.0.0. Use IconButton instead: it draws the same square button, and its `label` is required by the types, so an icon-only button can't ship without an accessible name. It also shows that label in a tooltip. Button's `icon` still works until then, and logs a deprecation warning once in development.

  ```jsx
  // Before
  <Button variant="ghost" icon="settings" aria-label="Settings" />
  // After
  <IconButton icon="settings" label="Settings" />
  ```
- Carousel: a dot held down fills a step past its hover (`--text`), on touch screens too, where hover never shows. The new `--carousel-dot-pressed` token sets it.
- List takes `loading`, the API naming table's name, in place of `busy`, which still works and is deprecated (removed in 15.0.0). Chart and Kanban, still in beta, rename `busy` to `loading` outright. Every collection now says it the same way as Table and DataGrid.
- Countdown, the time left until a deadline as a clock ("4:59") or in words ("4 minutes, 59 seconds"). It's a `<time role="timer">` named by its label. It says the time aloud at a few steps and when it ends, never every second. It keeps its own clock from `to`, or shows `seconds` when the app keeps the clock.
- Detail page: `loading` shows a busy placeholder for the project, named "Loading project", and `loadFailed` with `onRetry` says "Couldn’t load this project" with Try again, in place of the page.
- Drawer: `snapPoints` makes a bottom drawer a sheet that stops at given heights, as shares of the screen (`[0.4, 0.9]`). A touch drag on its handle or header moves it between them and carries on at the finger's speed; dragged below the shortest stop, it closes. A press on the handle ("Expand", "Collapse") goes to the next stop, so it works from the keyboard. `snap`, `defaultSnap` and `onSnapChange` control it.
- EventCalendar: week and day views. The days' hours scroll in a box, opened at 8 AM or the first event. Each event sits at its time and is as tall as it lasts, and events that overlap share the width side by side. All-day events stay pinned on top with the weekday names. Today has a line at the time now, and the time zone shows over the hours. Previous and Next move a week or a day, and the keys work as in the month. New labels are `weekView`, `dayView`, `previousWeek`, `nextWeek`, `previousDay` and `nextDay`, in every language. New tokens are `--event-calendar-hour-height`, `--event-calendar-hours-max-height` and `--event-calendar-now`. Below 640px wide, the week shows as the agenda.
- `field-border-hover` is now the resting field border one gray step stronger: `zinc-400` in light, where `field-border` is `zinc-300`, and `zinc-600` in dark, where it is `zinc-700`. It was the theme's accent one step stronger than `primary`. The accent now marks only focus. The hover border is the same in all six themes, so themes made with `serupa-brand` no longer set it: it is no longer one of the brand aliases.
- Three more buttons show they're held down, one step past their hover fill: AvatarGroup's "+N", BottomNav's items (the pill behind the icon, except on the current item) and EventCalendar's "+N more". This works on touch screens too. New tokens: `--avatar-group-more-bg-pressed`, `--bottom-nav-icon-bg-pressed` and `--event-calendar-more-bg-pressed`.
- Two more small buttons show they're held down, one step past hover: Menubar's items and Input's text action. Menubar has a new token for it, `--menubar-item-bg-pressed`.
- The small buttons inside fields and lists now show they're held down, one step past their hover fill, like rows, tabs and days do: Input's icon actions, NumberInput's steps, SearchInput's clear, PasswordInput's show/hide, the Combobox, DatePicker and TimePicker buttons, PhoneInput's country picker, SortableList's drag handle and CascadeSelect's options. It works on touch screens too, where there's no hover. Each has a new token to change it: `--input-action-bg-pressed`, `--number-input-stepper-bg-pressed`, `--search-input-clear-bg-pressed`, `--password-input-toggle-bg-pressed`, `--combobox-chevron-bg-pressed`, `--date-picker-button-bg-pressed`, `--time-picker-button-bg-pressed`, `--phone-input-bg-pressed`, `--sortable-list-handle-bg-pressed` and `--cascade-select-option-bg-pressed`.
- New pattern, Help center: topics as cards whose heading links are named by their titles, the FAQ block with its search, and a message form, always last, that says who answers and when, names a missing topic or message, keeps every word if sending fails, and says what happens next once it's sent.
- New pattern, Integrations: the other apps a workspace can connect, in two lists, Connected and Available, with a search whose count is said. Each Connect and Disconnect is named with its app. A connect that fails says so on the app's card. Disconnect asks first and says what stops working. After either, focus follows the app to its new list. It has loading and failed-load states.
- List `selectionMode`, for rows people pick to act on several at once (files to move, messages to archive). With `"multiple"` each row gets a checkbox named by its title and the list becomes a grid with one Tab stop: Up and Down move between rows, Right and Left reach a row's checkbox, link and actions, Space picks, Shift picks a run, and Ctrl or Cmd+A picks every row. `"single"` picks one row. Give each ListItem a `value`; `selected`, `defaultSelected` and `onSelectedChange` hold the picked values. New `ListSelectAll` is the "Select all" box above it, checked when every row is picked and a dash when some are.
- Comment thread and Settings form: `loadFailed` with `onRetry` says the comments or settings couldn’t load, with Try again, in place of the list and reply box or the sections. Comment thread's `labels.loadFailed` translates it.
- Activity feed, Stats row, Dashboard, List with search, List and detail, and Notifications: a failed-load state. With `loadFailed`, a "Couldn’t load" message and Try again stand in for the data. Screen readers hear it once, and Try again calls `onRetry`. Stats row's words are in `labels.loadFailed`, and Activity feed's in `loadFailedText`.
- Button and Badge take `loadingLabel` for the words said to screen readers when loading starts, in place of `loadingText`, which still works and is deprecated (removed in 15.0.0). A prop named `…Text` is shown on screen (Combobox's `loadingText`, Button's `successText`); one named `…Label` is said, as Chart's, DataGrid's and Kanban's `loadingLabel` already were. The Activity feed block (source to copy, not part of the package) calls its skeletons' name `loadingLabel` too.
- `npx serupa-migrate` makes the rest of the renames 15.0.0 will need, so an app can make them now on 14.x: Drawer and NotificationCenter `side` to `placement`, Table, DataGrid and List `busy` to `loading`, Button and Badge `loadingText` to `loadingLabel`, and `variant="default"` to `variant="plain"` on Checkbox, CheckboxGroup, Radio and RadioGroup. A tag that already has the new name keeps both, instead of ending up with it twice.
- Navbar: a new `condense` prop for a sticky bar. As the page scrolls under it, the bar goes up with the page to 48px (`--navbar-height-condensed`), then stays, with what's in it kept centered. It's tied to the scroll, moves rather than resizes so the page doesn't reflow, and keeps its height where scroll-driven animations aren't supported.
- PageHeader actions take `disabled` and `icon`, and PageHeader takes `headingRef`, so a page can move focus to its title. The Notifications pattern now opens with PageHeader, like the other app pages: the h1 has the same size and line under it, and on a phone Notification settings sits in More actions.
- New pattern, Password reset: where "Forgot your password?" leads. It asks for the email and sends a link, then says the same whether or not an account uses it, with Send it again said in a status and Use a different email keeping what was typed. From the link, it asks for a new password with its rules listed first and the account in a field a password manager reads. An expired link says why, with a way to get a new one. Each step puts focus on its heading.
- RangeCalendar, a calendar that stays on the page and picks a start and an end (a booking's dates, a report's period), with one or two months side by side. The first pick is one end and the second the other, in either order; the days between preview as the pointer or focus moves, and the value changes once both are picked. The ends are named "start date" and "end date" and the days between "in the range", the range is said once it's picked, and Escape drops a half-picked range.
- New alias `surface-hover-raised`: zinc-50 in light, and in dark a step above zinc-800 (#333338). List and InlineEdit rows use it on an elevated Card, in a Popover, Dialog or Drawer, and on `bg-surface-raised` or `bg-surface-overlay`. In dark themes their hover and selected fill used to match those surfaces. Each of these components has a new token for it: `--card-row-bg-hover-elevated`, `--popover-row-bg-hover`, `--dialog-row-bg-hover` and `--drawer-row-bg-hover`.
- Settings form: a `loading` state. The page and its section headings show with placeholder fields, busy, and screen readers hear "Loading settings" once. The form starts from `initial` once the settings are in.
- Slider: `inputs` puts a number field beside each thumb, kept in step with it, for typing an exact value: after the track for one thumb, at either end for a range. Each field is named as its thumb is, a number past the other thumb waits for Enter or leaving the field, and `onValueCommit` runs then, as at the end of a drag.
- Slider takes `size="lg"`: an 8px track and a 24px thumb, with its number fields (`inputs`) at the lg field height, so it can sit in a form built at lg like every other form control. Two new tokens set it: `--slider-track-height-lg` and `--slider-thumb-size-lg`.
- Form fields have a softer look in all six themes.
  - `field-border` is `zinc-300` in light and `zinc-700` in dark, one step lighter than the `zinc-800` dark field (it was `zinc-500` and `zinc-400`). This is under the 3:1 WCAG 1.4.11 asks of a control's edge, on purpose: the label, the hover border, the 3:1 focus ring and the invalid border still mark a field, and more contrast (`data-contrast="more"` or the system setting) brings back a 3:1+ border. To keep 3:1 without that setting, set `--field-border: var(--border-control)`.
  - `field-border-hover` is the theme's accent one step stronger than `primary`: darker in light, lighter in dark (`blue-700` and `blue-300`, `violet-700` and `violet-300`, `teal-800` and `teal-300` in emerald), in place of `zinc-600` and `zinc-300`. Themes made with `serupa-brand` get theirs from the brand color.
  - New field tokens, so the parts of a field can be themed apart from buttons and the page: `field-hover` and `field-pressed` (the calendar, clock and country buttons, Input's icon actions, NumberInput's steppers, the clear, show-password and Combobox chevron buttons; the same colors as `secondary` and `secondary-hover`), `field-border-invalid` (`danger`) and `field-action` (Input's text action: `primary`, or a lighter shade for a generated brand whose primary is under 4.5:1 on the field). DateRangePicker's dash uses `placeholder`. In dark, `field` is `zinc-800` in every theme (emerald's was `zinc-900`), and `field-readonly` is `zinc-900` (emerald's was `zinc-950`).
  - An Input's prefix, suffix and count, a Textarea's count and PasswordInput's Caps Lock hint use `placeholder` instead of `text-muted`, so all muted text inside a field is one color.
  - New tokens `border-control` and `border-control-hover` carry the old colors (`zinc-500` and `zinc-600` in light, `zinc-400` and `zinc-300` in dark) for the edges of controls that aren't fields, which keep 3:1: Slider, Switch, Meter, Progress, Rating, Carousel's dots, ColorPicker's swatches, Stepper, SegmentedControl, FilterBar's chips, TagGroup's tags, Kbd, Splitter, ScrollArea, StatusTracker's no-data outline, Avatar's offline dot, FileUpload's drop area and SignaturePad's box. Their component tokens now default to `border-control`.
- StatusTracker (beta), a strip of day bars for uptime or job history (up, degraded, down, no data, told apart by shape as well as color), each day said in words by keyboard or pointer, a worked-out summary and a legend, with labels in all 20 languages and 10 component tokens.
- Table and DataGrid take `loading`, the API naming table's name for "busy while something runs", in place of `busy`, which still works and is deprecated (removed in 15.0.0).
- TagGroup, short labels people remove or pick (the labels on a ticket, the skills on a profile). The tags are one Tab stop with the arrow keys between them; Delete or the × removes one and focus moves to the next, with the removal said aloud. `selectionMode` picks tags, shown with a tick as well as color, and `max` keeps a long list behind "Show more".
- New pattern, Team members: each person's role picker is named with them and a change is said, removing someone or revoking an invite happens at once with Undo, and the invite dialog takes several addresses, names each one that isn't an address or is already on the team, and stays open if sending fails. It has `loading` and `loadFailed` states too.
- Component tokens put the state last, after the property, as most already did. The old names still work: each is read when its new name isn't set, and they are removed in 15.0.0.
  - Button: `--button-bg-disabled`, `--button-text-disabled`, `--button-border-disabled` (were `--button-disabled-bg`, `-text`, `-border`)
  - AvatarGroup: `--avatar-group-more-bg-hover` (was `--avatar-group-more-hover-bg`)
  - Calendar: `--calendar-bg-selected`, `--calendar-color-selected`, `--calendar-depth-selected` (were `--calendar-selected-bg`, `-color`, `-depth`)
  - Carousel: `--carousel-dot-width-active` (was `--carousel-dot-active-width`)
  - DataGrid: `--data-grid-bg-selected` (was `--data-grid-selected-bg`)
  - Pagination: `--pagination-bg-current`, `--pagination-text-current`, `--pagination-depth-current` (were `--pagination-current-bg`, `-text`, `-depth`)
  - PeriodPicker: `--period-picker-bg-selected`, `--period-picker-text-selected`, `--period-picker-depth-selected` (were `--period-picker-selected-bg`, `-text`, `-depth`)
  - Stepper: `--stepper-bg-active`, `--stepper-text-active`, `--stepper-depth-active`, `--stepper-bg-error`, `--stepper-text-error` (were `--stepper-active-bg`, `-text`, `-depth`, `--stepper-error-bg`, `-text`)
- TransferList, two lists (Available and Chosen) with Add and Remove between them, for picking a set out of many: table columns, permissions, a team's members. Each list is a group of checkboxes with an All box, named with its count. Each move is said aloud, and Add and Remove keep focus when there's nothing to move. With `name`, a form submits the chosen values in order. Its words come in every language pack.
- Violet: cards, Kanban cards and sortable items rest on a soft, short shadow (`depth-card`), keycaps stand up like keys, and the selected calendar day, the pill tab, Stepper's current and finished steps and Pagination's current page carry the filled button's top light. Each reads a component token (`--card-depth`, `--kanban-card-depth`, `--sortable-list-item-depth`, `--kbd-depth`, `--calendar-selected-depth`, `--stepper-active-depth`, `--pagination-current-depth`). The blue and emerald brands don't change.
- The violet brand's tactile look reaches more of the set and is cleaner. Two new tokens, `depth-well` and `depth-surface`, join the `depth-*` family. Checkbox and Radio boxes, PIN boxes and the Switch, Slider, Progress and Meter tracks now sit sunk into the page, and a ticked box or selected radio is raised. Menus, popovers, list boxes, date and time pickers, hover cards, tooltips, toasts, dialogs, drawers and the Navbar's narrow-screen menu float with a hairline edge. The existing depth tokens are softer: short two-layer shadows replace the inner top and bottom lines, and the sheen is a soft light that fades out before the label. Each new layer has its own component token (for example `--checkbox-depth`, `--menu-depth`) to tune or turn it off. Blue and emerald don't change.

### Fixed

- The sign-in pages share one frame. The Auth card is now a Card, with its title at the size the Sign-up and Password reset titles use, and the Sign-in pattern is as wide as they are.
- AvatarGroup: each avatar now overlaps the one before by less (2px at sm, 4px at md, 8px at lg, 12px at xl), and at xs they sit edge to edge. The overlap used to cover the first letter of the next avatar's initials at xs, sm and md, so "BS" read as "S". The `--avatar-group-overlap-*` tokens still override these values.
- Component titles balance their lines on their own: Alert, Card, Dialog, Drawer, EmptyState, ErrorSummary, OfflineBanner, Popover, Toast, Tour, Chat's approval card, Accordion, Timeline, Stepper, FileUpload, Chart and CodeBlock. Before, only a title rendered as h1 to h6 on a page with `base.css` did, so a title in a div, or on a page without `base.css`, could leave one word alone on its last line.
- Calendar: a server-rendered calendar with no value and no `defaultMonth` no longer fails hydration when the server and the visitor are in different months (the last evening of a month on a UTC server, the first morning of the next in Jakarta). It hydrates on the month the server drew, then shows the visitor's month and calls `onMonthChange` with it. With `monthYearPicker`, the same holds at a year's turn.
- Checkbox and Radio: clicking a card, or any label, in Safari no longer draws the keyboard focus ring round it. Safari passes a label's click on to its box as if a key had made it, so the click was taken for the keyboard's.
- ChatComposer: when `streaming` is set without `onStop`, there's nothing to stop. It no longer shows a Stop button that does nothing. Send stays, turned off until the reply is done.
- Countdown no longer logs React's "getSnapshot should be cached" error when a slow browser, such as Safari, reads the clock twice in one render a millisecond apart.
- The Dashboard pattern writes its storage amounts ("8.6 GB of 10 GB") in the nearest SerupaProvider's locale, as it does its days, instead of the browser's. A page rendered on the server now hydrates without a mismatch when the visitor's browser uses another language.
- DataGrid prints all of its rows. In a frame with a height it printed only the part scrolled into view, with the header stuck over it; now the frame opens up, the header row repeats on each page and a row isn't split, as Table does.
- DataGrid: an arrow key, a click or a selection change redraws only the rows that change, not every cell. In a grid of 300 rows and 8 columns a key took 80 to 140 ms in a development build and now takes about a frame.
- DataGrid: when rows or columns are taken away while a selected range reaches past them, copy, Delete and the selection use the cells that are left, instead of throwing a TypeError.
- DateRangePicker with two months: an arrow key or Page Down that crosses into the month the other grid already shows now moves focus into that grid, and the months stay put. Before, both months turned, so the month you were reading left the popup. Past the last month shown, they turn as before.
- Drawer: a bottom sheet with `snapPoints` and `swipeToClose={false}` can be dragged between its stops again. Before, turning off closing by a drag also stopped the drag between stops. A drag down from the shortest stop now resists and springs back instead of closing the sheet.
- Error messages wrap one long word instead of overflowing in FileUpload and InlineEdit, and FileUpload's icon sits 4px from its text, as in Field, InlineEdit and Attachment.
- EventCalendar with no `month` or `defaultMonth` hydrates without a mismatch when the server's today is in another month than the visitor's (a UTC server late on the 31st, a visitor ahead of it on the 1st). It first draws the month in the server's HTML, then moves to the visitor's month and calls `onMonthChange` with it. The title carries the shown month as `data-month`.
- The icons at the end of a field now line up down a form. Select, CascadeSelect and PeriodPicker put their chevron 8px inside the end edge at every size, where Combobox, DatePicker, TimePicker, NumberInput and PasswordInput already put theirs; before, a Select's chevron sat 4px further in at the default size and 8px further in at the large one. CascadeSelect's and PeriodPicker's icons now follow the field's size (14, 16 or 20px), as Select's does. The DatePicker, DateRangePicker and TimePicker buttons are the icon plus 4px all round (22, 24 or 28px), as Combobox's button is, in place of 24px at every size.
- Data import and Multi-step form now open with the PageHeader block, as the other app pages do. Their titles had sizes of their own (smaller in Data import, between the two in Multi-step form). They now have the same h1 type as every app page, with the same line under it.
- In forced colors (high contrast), the selected, active and current marks follow one recipe. The option the keyboard is on in Combobox, CommandPalette, TimePicker and MentionInput gets a focus-width outline drawn inside the option, so the list no longer clips its sides. Selected rows in CascadeSelect and TreeView get the 2px inside outline List already had. BottomNav and TableOfContents mark the current place with a 2px CanvasText outline, as Navbar, Sidebar and Pagination do. Outlines everywhere are sized by the outline-width tokens, and Tour's `--tour-ring-width` now defaults to `outline-width-2` (still 2px).
- Hover now fades in at the same speed on every control that stays put. The DatePicker, DateRangePicker and TimePicker buttons, SortableList's handle, Calendar's presets and Table's sort buttons changed color at once while the buttons beside them faded over 150ms. Rows and options in lists still change at once, as the motion guide says for things passed over hundreds of times a day. Reduced motion turns the fade off.
- AvatarGroup's "+N" and BottomNav's items now fade to their hover colors over the hover duration, as the controls beside them do, instead of changing at once. The held fill still comes at once, and with reduced motion there is no fade.
- Lightbox: the arrow that reaches the first or last picture turns off under focus, and focus now moves to the other arrow instead of leaving the dialog's controls. MentionInput: `mentionsIn` finds a name written after a longer word that starts with it ("@Ayub … @Ayu"), and no longer counts "Ayu" in "@Ayu Lestari" when both are options.
- The List and search pattern with no projects at all now says "No projects yet" and offers New project. Before, it said no projects matched the filters and offered Clear filters, when nothing was filtered out.
- Navbar `condense`: a press on the strip just under the condensed bar now reaches the page. The bar's content, moved down to stay centered, no longer catches presses in the strip's top 8px.
- EventCalendar's empty month says "No events this month" without a full stop, in every language, as the voice guide asks of a single line.
- An error under a FileUpload or an InlineEdit is now 14px (`text-sm`), the same as a Field's, with its icon centered on the first line. It was 12px. InlineEdit keeps that size at every `size`. The foundations docs now say that a hint or an error under a control is `text-sm`.
- PasswordInput inside a shadow root: showing or hiding the password keeps the selection the person made, also in Safari, which collapses it to the end on the way to the click. It read focus from the page, which inside a shadow root is the host, not the field.
- List with search and filters and Help center now use the same frame as the other app pages: the header on the surface, with its border, over a page a step darker, and the same space above the page's heading.
- Data import and Multi-step form now open with the app's header, as the other app pages do: the brand in a banner landmark before main, and the same space above the page's heading.
- List with search and filters and Help center now open with the PageHeader block, as the other app pages do: the h1, its description and New project laid out the same way, with the same line under them.
- Checkout, Account security and Settings form now open with the PageHeader block, as the other app pages do, with the same line under the title and the same space above it.
- Dashboard, List and detail, and Onboarding now open with the PageHeader block, as the other app pages do: the h1, its description and the page's main action laid out the same way, with the same line under them.
- PeriodPicker: when `min` or `max` moves past the period in focus while the popup is open, focus moves to the nearest period that can still be picked. It stayed on a disabled one, the only one Tab could reach.
- HoverCard and Tour read the `space-content` role for their padding, as Popover does, so setting the role on the page or a section makes all three denser or roomier together. The default is unchanged (16px).
- RangeCalendar in a Field takes the Field's label as its name. It was named "Choose dates" while the Field's label named nothing, since a label can't name a group; the hint already described it.
- RangeCalendar with two months: an arrow key or Page Down that crosses into the month the other grid already shows now moves focus into that grid, and the months stay put. Before, the view jumped a month on, so the month you had been looking at left the screen. Past the last month shown, the months turn as before.
- RangeCalendar hydrates on the month the server drew when it has no value, `month` or `defaultMonth`, then moves to the visitor's month (and calls `onMonthChange`). Before, a server whose today was in another month than the visitor's (a UTC server late on the 31st, a visitor in Jakarta on the 1st) made hydration fail, and React drew the calendar again in the browser.
- Section headings in the Checkout, Consent banner, Onboarding and Session time-out patterns are now the size every other pattern gives one (an h2 at `size="lg"`), and the Footer's group headings use `size="sm"`. Before, some were a full h2 size and others were sized with a text class that kept the h2's tight letter spacing.
- The Session time-out pattern's Contact support page opens with PageHeader, like the other app pages: the h1 is the same size, with the same line under it.
- Sidebar: a group opened from the keyboard shows its items at once, as one closed from the keyboard already hid them at once. Opening by Enter or Space no longer plays the unfold that a pointer press plays.
- Slider's number fields (`inputs`) in a Field no longer take the Field's id. The id was on the page twice, and a range's two fields shared it; the single field keeps the Field's label and hint, as its thumb does.
- SortableList: when rows are taken away while one is held past the new end, the held row's place moves back inside the list. Dropping it reports the place it lands (`to` was past the end of the list) and announces the right position.
- StatusTracker: when its days load after it mounts, or a new day is added, the tab stop stays on the latest day. Before, it went to the oldest day, which was scrolled out of view.
- Table: a resize handle leaves Ctrl, ⌘ and Alt with the arrows, Home and End to the system and the browser, instead of changing the column's width. A `TableHeaderCell` with `sort` but no `onSort` now warns in development (`table-sort`), since its button would do nothing. The README gains a Behavior section and the full keyboard table.
- Tabs and TabNav: when picking a tab moves the tabs (a label that changes with the selection, such as a count shown only on tabs that aren't selected), the line or pill fill slides from where it was drawn. It started as far off as the tabs had moved.
- TagGroup: with `max`, removing the last tag shown moves focus to the next tag, which takes its place, instead of back to the one before. A removed tag is no longer kept as picked, so `onSelectedChange` reports only tags that are still there.
- A printed Textarea shows all of its text. It used to print only the lines in view, so a long answer was cut off on paper. Printed, the field now grows to its text, keeping `rows` lines at least so a blank one still leaves room to write. This works where the browser supports `field-sizing: content`.
- TimePicker: when a new `min`, `max` or `step` shortens the list while it's open, the highlight moves to the last time left. It stayed past the end, so screen readers were pointed at an option that no longer existed and Enter picked nothing.
- TransferList: a box you checked is no longer still checked when the app moves its option to the other list and back (a controlled `value`). Add and Remove stay off until you check something again.
- TreeView: an item opened or closed from the keyboard (→, ←, `*`) turns its chevron in the same frame instead of over 200ms, as Tabs and the layers already answer a key at once. A click keeps the turn.
- Violet: PeriodPicker's button sits in a well like Select's, its panel floats with the same hairline as DatePicker's popup, and the chosen period is raised like Calendar's selected day; Chart's tooltip, OfflineBanner and Tour's step take that hairline too. New component tokens: `--period-picker-depth`, `--period-picker-panel-depth`, `--period-picker-selected-depth`, `--chart-tip-depth`, `--offline-banner-depth`, `--tour-depth`. The blue and emerald brands don't change.

## [14.6.0] - 2026-11-13

### Added

- `serupa-brand` takes `--look modern`. Your brand color gets Modern's calm neutrals, soft borders, 8 and 12px corners, lighter shadows and softer motion. `data-radius="default"` inside a brand made with `--corners` or `--look modern` now puts back that brand's own corners, not blue's.
- Chat: an assistant's reply can show its work. ChatMessage takes `thinking` ("Thinking…" until its words arrive), `reasoning` with `reasoningTime` (a closed "Thought for 12 seconds" section) and `steps` (the tools it called, each in progress, done or failed, said in words). The new ChatSteps draws that list on its own. A regenerated reply switches between its versions (`branch`, `branches`, `onBranchChange`: "2 / 3"). New ChatApproval asks before an assistant acts (Approve and Deny, then a one-line record) and ChatCitation shows a numbered source as a link. The README shows a model picker and a context Meter in the composer.
- Checkbox, CheckboxGroup, Radio and RadioGroup take `variant="plain"`, the name List, Accordion and VirtualList give the same look. `'default'` still works, warns once in development (`variant-default`), and is removed in 15.0.0.
- Combobox: `freeText` makes the typed text the value, with the options as suggestions (Escape and leaving the field keep the text, Enter with no suggestion highlighted sends the form). `inlineComplete` fills in the rest of the first suggestion that starts with the text, selected (`aria-autocomplete="both"`). `limit` shows at most that many matches, with "+N more, keep typing" under them, said with the full count.
- The Comment thread block takes `people`: its reply and edit boxes become MentionInputs, the reply's hint says "Type @ to mention someone.", mentions in comments are bold, and `onReply` and `onEdit` get `{ mentions }`, the people to notify. MentionInput opens its list again when a mention closed with Escape is deleted and its "@" typed again in the same place.
- New alias `surface-hover` (zinc-50 in light, zinc-800 in dark) for a row under the pointer, a selected row and a striped row. List and InlineEdit hovers, Table hovers, stripes and selection, and EventCalendar's "+N more" use it. Since dark `surface-muted` became zinc-950, below the page, these rows had turned darker than the page in dark and read as holes. They now step up off the page again, as they do in light. If your own CSS uses `surface-muted` for a hover or a selected row, switch it to `surface-hover`.
- Drawer and NotificationCenter take `placement`, the API naming table's name for where an overlay sits, in place of `side`, which still works and is deprecated (removed in 15.0.0). `placement` also takes `start` and `end`: the edges the reading starts and ends at, so `placement="start"` opens a navigation drawer from the left in a left-to-right page and from the right in a right-to-left one, and its swipe to close follows.
- Activity feed and Comment thread: a `loading` state while the first comments or events load. Skeleton rows stand in for the list under the heading, the list says it's busy, and only one row is named for screen readers ("Loading: Activity" and "Loading comments" by default: Activity feed's `loadingText`, Comment thread's `labels.loading`). `loadingCount` sets how many rows show. The Comment thread's reply box is there from the start.
- Kanban: `busy` and `loadingLabel`, as Table, Chart and DataGrid have. While no column has cards yet, each column keeps its title and shows two placeholder cards with no count, and the wait is said once; cards already shown stay while new ones load. The Timeline, TreeView and Kanban READMEs now show how to show loading and a failed load.
- Lightbox, a set of pictures shown full size one at a time in a modal dialog. The arrows, the arrow keys (following the reading direction), Home, End and a sideways swipe move through them; "2 of 5" says where you are, each move is announced, and the pictures on either side load ahead. Open it from a grid of Images at the picture people pressed.
- MentionInput (beta), a multi-line text field where typing "@" opens a list of people to mention at the caret. Arrow keys, Enter, Tab or a click put "@Name" into the text, the number of matches is said politely, and Escape closes the list without closing the dialog the field is in. `mentionsIn(text, options)` lists who a text mentions, so the app can notify them. CONTRIBUTING now says when a component leaves beta.
- Modern theme: `border`, `border-raised` and `border-strong` are now see-through ink instead of a solid grey (zinc-950 at 10% and 18% in light, white at 12% and 22% in dark). On white they look the same as before; on muted panels, striped tables and tinted cards the lines no longer fade into the background. `field-border` and `border-overlay` stay solid, and `data-contrast="more"` still makes every border solid and stronger. Blue and Violet don't change.
- The third brand, `emerald`, is now **Modern**: a calm, neutral look with one teal accent. Its id stays `emerald`, so nothing in your code changes, but pages that use it will look different.
  - The accent is teal (`teal-700` in light, `teal-400` in dark) instead of emerald green. Everything else stays neutral zinc.
  - Dark mode sits on a deeper canvas (`zinc-950`), with raised surfaces, fields and menus on `zinc-900` and softer borders.
  - Controls have 8px corners and surfaces (menus, popovers, alerts, tables) 12px, matching cards and dialogs.
  - Shadows are one step softer, and a raised card in light keeps a 1px hairline edge.
  - Motion is quicker and quieter: nothing over 200ms, no overshoot, and the soft spring instead of the snappy one.
  - Charts lead with teal too: the first series, the sequential ramp (sparklines, heat maps) and the cool end of the diverging ramp. The other series are re-picked (orange, purple, blue, yellow, pink, violet, red) so neighbouring series, and any two of the first four, stay distinct under colour blindness.
  - `space-surface` and `space-section` are larger (32px and 48px), for more room around surfaces and sections.
  - The theme names are "Modern Light" and "Modern Dark".
  
  Any brand can now set its own size, shadow, duration and easing tokens, not only colors: `tokens.css` writes them into the brand's `[data-brand]` and `[data-theme]` rules, and `data-shadow` keeps a brand's own elevation roles.
  
  If you relied on the old emerald green as your primary color, set it back on your page: `--primary: light-dark(var(--emerald-700), var(--emerald-400))` (and the same for `--primary-hover`, `--primary-subtle` and `--focus-ring`).
  
  More contrast (`data-contrast="more"` or the system setting) now also wins over a brand's own neutral colors, so Modern's softer borders still step up to the stronger ones, on the page and in a nested `data-mode` section.
- Notifications pattern: a "Notification settings" link by the heading (the new `settingsHref`), so getting fewer notifications takes no more steps than marking them read. Unread ones now have the drawer's dot before a semibold title, so the page and the bell show them the same way, and with no notifications at all the page shows an empty state that links to the settings.
- The patterns now show their failure and empty screens. Checkout takes `failed` and `placed`, Detail page takes `deleteFailed` and Sign-up takes `failed`, each starting on that screen, with a story for each. List and detail shows an empty state when there are no messages, in place of two empty panes.
- List with search and filters, List and detail, and Notifications: a `loading` state. Screen readers hear "Loading projects", "Loading messages" or "Loading notifications" once. The list keeps its place with placeholder rows and says it's busy, and the pages and Mark all as read wait. Notifications now also keep each item's own `read` when the items arrive after the first render; until now every one that came later showed as unread.
- PeriodPicker (beta), to pick a month, a quarter or a year from a grid in a popup, for a report's month, a billing period or a dashboard's quarter. The button reads the period in words ("November 2026", "Q4 2026"), and a form gets it as `2026-11`, `2026-Q4` or `2026`. It takes `min` and `max`, the locale's month names and digits, and the keys of Calendar's grid.
- Photos in Image and Avatar get a hairline just inside their edge, so a picture with a white or black background keeps its shape on a page of the same color. It comes from the new `picture-edge` token (black at 10% in light themes, white at 10% in dark), through `--image-edge` and `--avatar-edge`. Image leaves it off with `fit="contain"`, where the box is bigger than the picture, and both drop it in forced colors.
- The Pricing block now says, under the plans, that paid plans renew every month or every year until cancelled, with a link to where to cancel (`cancelHref`, labels `renews` and `cancel`), so the plan's terms are clear before anyone chooses.
- New roundness setting: `data-radius="sharp"` (2–4px corners) or `data-radius="round"` (6–24px) on `<html>` or any section changes every component's corners at once, in all six themes. `data-radius="default"` puts the theme's own corners back for one section. Pills, switches and avatars stay round. Storybook has a Roundness item in the toolbar.
- UseSteps takes `transition: true`: each step slides in from the way people are going (forward or back, mirrored right to left) as a View Transition, crossfading under reduced motion.
- Tactile motion for the violet brand. A held button sinks 1px and a link card settles back by the same amount, a Switch thumb crosses on a soft spring that still lands within about 100ms, a Checkbox tick draws itself on when ticked under the pointer or keyboard focus, and pressed controls spring back with the softer `ease-spring-soft`. Reduced motion turns all of it off. Blue and emerald move exactly as before.
- Tokens `depth-press`, `motion-toggle`, `motion-draw` and `ease-toggle` (flat by default, with tactile values), and the component token `--checkbox-draw-duration`. Button and Card read `depth-press` directly, so set it on one to change how far it sinks.
- The violet brand is now tactile. Its buttons, toggle buttons and FABs get a faint top highlight, a soft lift that rises on hover, a sheen on the filled ones and a press that sinks. Switch and slider thumbs and the selected segment get a highlight and a close shadow, fields a faint inner shade, and link cards lift on hover. Surfaces and text stay flat, and every label keeps its contrast. Blue and emerald look exactly as before.
- The `data-depth` axis. `data-depth="tactile"` gives any brand or section the tactile look, and `data-depth="flat"` turns it off, violet included.
- Eight shared tokens for depth (`depth-control`, `depth-control-hover`, `depth-control-pressed`, `depth-sheen`, `depth-sheen-pressed`, `depth-part`, `depth-field`, `depth-card-lift`) and component tokens that read them: `--button-depth`, `--button-depth-hover`, `--button-depth-pressed`, `--toggle-button-depth-pressed`, `--switch-thumb-depth`, `--slider-thumb-depth`, `--segmented-control-indicator-depth`, `--input-depth`, `--textarea-depth`, `--select-depth` and `--card-depth-hover`. The sheen is read straight from `depth-sheen`, so set that on a button to change it. In design-tokens/, the violet theme files are marked `depth: "tactile"` and each depth token carries its tactile value.

### Changed

- All brands, dark mode: `surface-muted` is now zinc-950, a step darker than the page, instead of zinc-800. Recessed panels, sidebars, table headers and filled Cards now read as recessed in dark mode as they do in light, and filled and elevated Cards no longer look alike. Pages that put muted text on `surface-muted` keep AA contrast.
- Button: the variants set `background-color` rather than the `background` shorthand, so the sheen (a background image) survives hover and press. A page that set `background-image` on a Button through its own CSS should check it still shows.

### Fixed

- Accordion: opening an item while another one closes glides again. The new item fades in, unclips and grows, so what's below slides down instead of jumping. Before this fix it snapped open whenever another item was folding at the same time, as in a single-open Accordion.
- Button: a pressed toggle (`aria-pressed="true"`) takes the system highlight in forced colors (Windows High Contrast), as ToggleButton does, so it no longer looks the same as one not pressed.
- Detail page: another `project` passed in now shows its own name and description. Until now the page kept the first project's, while the owner, dates and tasks changed to the new one's. Passing the same name and description again keeps an edit the app hasn't stored yet.
- File sizes are written one way everywhere. `formatFileSize` without a locale now writes what `FormattedNumber format="bytes"` writes in en-US, so it goes on to PB (2 PB, not 2000 TB). Sizes under 1 kB use the long name, "512 bytes" and "1 byte", in place of the unpluralised "512 byte" (from `FormattedNumber`) and "512 B" (from `formatFileSize`). FileUpload's and Attachment's sizes change with them.
- Kanban: a column removed while a card is held over it (another user deleted it, or the app's columns changed mid-drag) no longer crashes the board. The card goes back to its place, and dropping it moves nothing.
- Checkbox and Radio show their focus ring for keyboard focus in Firefox and Safari too. Firefox's `:focus-visible` stays off for Space on a checkbox that was clicked, and Safari's for an arrow between radios, which left keyboard users there with no ring; the control the keyboard has is now also marked `data-key-focus`, which the ring follows.
- Menu items, Combobox options and SegmentedControl's selection now nest their corners in their panel's: the panel's radius less the padding and border between them (3px by default, where they were 6px, 6px and 4px). The gap around a highlighted item is even all the way round, and it stays so when a brand or `data-radius` changes the panel's corners. `--menu-item-radius`, `--combobox-option-radius` and `--segmented-control-indicator-radius` still override it.
- List and InlineEdit rows on a filled Card or a `bg-surface-muted` panel show their hover and selected fill again in light themes. There `surface-hover` matched the panel, so rows step up to `surface-raised` (white in light) instead. Any other Card or `bg-surface` inside gives its rows the usual fill. Card has two new tokens for this: `--card-row-bg-hover` and `--card-row-bg-hover-filled`.
- Icon: the panel and dock icons (`left_panel_close`, `right_panel_open`, `dock_to_left`…), `menu_open`, `backspace`, `keyboard_backspace`, `toc`, `view_list`, `sort` and `drive_file_move` flip in right-to-left text, as Material mirrors them, so a sidebar's collapse button points at the sidebar on the right. `mirror={false}` keeps one as drawn.
- ShowMore no longer re-renders while a page prints. It measured the whole printed text as fitting, took its Show more button out and put it back after printing; the button now stays in place, hidden on paper as before.
- The Serupa skill now says what each brand looks like (blue plain, violet tactile, emerald Modern) and names the attributes that tune the look: density, roundness, depth, shadow and contrast.
- Slider never lands on a `max` that's off its step grid, as a native range input doesn't: with min 0, max 10 and step 3, End, a step up and a value of 10 all stop at 9. Before, the thumb could reach 10, a value no step leads to.
- Sparkline draws a long series instead of throwing: with about 150,000 points or more, finding the lowest and highest values overflowed the stack ("Maximum call stack size exceeded"), which took the page down.
- Counts that screen readers hear now use the locale's digits, as Combobox's results count already did. This covers CascadeSelect's "Level 1" column names (used when `levels` isn't given), Chat's "3 new messages", DataGrid's "4 cells copied" and "pasted", Rating's "3 stars" and "4.5 out of 5", EventCalendar's "2 events" and "+3 more", and Toast's "+2 more" and "12 times". For example, in `ar-EG` with the English labels, a column is now "Level ١". Each of these labels gets a `formatted` argument: the count already formatted for the locale. Rating's `ratingValue` also gets `formattedMax`. If you supply your own labels, use `formatted` where you show the number. Functions that take only the count still work, but they show it in Latin digits.
- Picking an item no longer turns its text bold, so a label never rewraps or shifts as the choice moves. TreeView keeps its highlight and start bar, TimePicker its check, CascadeSelect's chosen path gains the same 2px start bar (`--cascade-select-option-indicator`), and TableOfContents marks the current section with a line twice as wide as the others.
- Tabs' and TabNav's line (and the pill's fill) slide from the tab selected before in Safari too. Safari starts no transition from `@starting-style` on a pseudo-element, so there they jumped into place; where the browser doesn't start the slide, it now runs the same one with Web Animations, from the same start, for the same time and easing. Reduced motion still puts it in place at once.
- Three small texts now keep 4.5:1 on the fill behind them. The "+" in a Kbd shortcut was muted text, which drops to between 2.5:1 and 4.1:1 on a Tooltip's inverse fill and on CommandPalette's highlighted row; it now takes the text colour there. Today's number in Calendar was primary on the hover fill, which is 3.8:1 to 4.1:1 in two dark brands; under the pointer it now reads in full text, still semibold (`--calendar-today-color-hover`). Kbd's `--kbd-separator` token sets the "+" anywhere else a Kbd sits on a strong fill.
- On a touch screen, the small buttons inside fields (PasswordInput's show/hide, NumberInput's steps, and the Combobox, DatePicker, DateRangePicker and TimePicker buttons) take a press up the field's whole height and 10px toward the text. A finger a little off the button no longer lands in the text and opens the keyboard. With a mouse they are unchanged.
- WithViewTransition no longer leaves an unhandled promise rejection when a transition is cut short, for example when the viewport resizes or another transition starts. ListDetail, DataImport and Stepper's steps use it.
- VirtualList with no rows leaves the Tab order: an empty, zero-height box was a stop that showed and said nothing. A `tabIndex` you pass still wins.

## [14.5.0] - 2026-11-12

### Added

- An app's own "Reduce motion" setting. `data-motion="reduce"` on `<html>` gives every component, `base.css` and the utilities exactly the motion the system's `prefers-reduced-motion: reduce` gives them (fades only, still spinners, nothing sliding or scaling), for a switch in your app's settings. On a section, it reduces motion inside that section. It only ever reduces: when the system asks for less motion, the attribute can't bring it back.
- `prefersReducedMotion(el?)`, a one-off answer for an event handler or effect, and `useReducedMotion()` now follows the attribute too. Accordion's height, TableOfContents' smooth scroll, Toast's swipe away and the stack sliding together, and theme.js's crossfade all follow it.
- A disabled Button is now readable: it shows muted text on a muted surface instead of fading the whole button to half opacity, so its label keeps a 3:1 contrast (4.5:1 with more contrast) in every theme. Ghost and link buttons keep their clear background. Three new tokens set the look: `--button-disabled-bg`, `--button-disabled-text` and `--button-disabled-border`.
- DataGrid takes `stickyHeader` and `containerProps`, as Table does: give the frame a height and the header row stays in view while people edit far down a long grid, and the cell the keyboard moves to scrolls in below the header, not under it.
- IconButton shows its label in a Tooltip on hover and on keyboard focus, in place of the native `title` that showed only after the mouse rested on it. The tooltip is the button's name (no second reading as a description). A Tooltip of your own around it replaces it, and `hideTitle` or a `title` of your own leaves it out.
- MenuItem's `shortcut` takes keys as Kbd does: `shortcut={['mod', 'K']}` shows "⌘K" on a Mac and "Ctrl+K" elsewhere, with modifiers in each platform's order ("⇧⌘Z", "Ctrl+Shift+Z"), and `aria-keyshortcuts` says Meta or Control to match. Text still shows as written.
- Two built-in words now say what to do next, in English and every language pack: Combobox's `noResults` is "No results. Try other words." (was "No results"), and FileUpload and Attachment's `fileError` is "Couldn’t upload" (was "Upload failed"), the "Couldn’t …" form the other failure words use. Pass `emptyText`, or your own labels, to keep the old words.
- NotificationCenter takes `settingsHref`: the drawer's footer then starts with a "Notification settings" link to it, so someone who gets too many notifications can turn some off from where they see them. The label is `notificationSettings`, in English, Indonesian and the other bundled languages that name NotificationCenter's buttons.
- Quote component, for testimonials, pull quotes and quotes outside Prose: the words in a `<blockquote>`, who said them in a `<figcaption>`, an optional picture, and a large size. 9 component tokens.
- Steps and opened items now move in a direction. A panel with `view-transition-class: step` slides in from the end when a View Transition of type `forward` runs (`withViewTransition(update, { types: ['forward'] })`) and from the start for `back`, mirrored right to left, with a crossfade under reduced motion (the rules are in `base.css`). The DataImport pattern uses it between its steps. On a phone, the ListDetail pattern opens a message in place: it comes forward while its subject travels from its row into the heading, and Back plays it the other way. The Motion foundation's "Layout changes" says how to do both in your own screens.
- TabNav and TabNavLink, for moving between the sub-pages of one thing (a project's Overview, Activity and Settings) when each has its own URL. It looks like Tabs, with the same variants, sizes and tokens, but it's a nav of links with `aria-current="page"` on the current one, so people move with Tab and links work as links (open in a new tab, bookmark, share). `as` takes your router's link. PageHeader's `sections` now draw a TabNav, so the current section has the tab line under it instead of only a bolder weight.

### Fixed

- Base.css: a word too long for its line breaks instead of widening the page. Before, only bare links wrapped, so a long URL, ID or compound word in an app's own paragraph, card body or popover made the page scroll sideways on a phone (WCAG 1.4.10). `body` now sets `overflow-wrap: break-word`, which only breaks a word that would otherwise overflow and doesn't change how tables and flex items size.
- On a phone, Dialog and Drawer pad their panel 16px instead of 24px, so a 320px screen (or a desktop at 400% zoom) gives the content 256px instead of 240px. From 640px wide nothing changes, and `--dialog-padding` and `--drawer-padding` still set it everywhere.
- The pointer now shows on DatePicker's and DateRangePicker's calendar button, TimePicker's clock button, PhoneInput's country part, a day or preset in Calendar and a CascadeSelect option in the dark themes. Their hover fill was `surface-muted`, which in dark is the same colour as the field and the popup. The buttons in fields now take `secondary` on hover, as PasswordInput's and NumberInput's do. Calendar's days take `secondary` too, as Pagination's pages do, and a day of another month turns to full text under the pointer, so it keeps 4.5:1. CascadeSelect's options take `highlight`, as Combobox's and Menu's do. The component tokens (`--date-picker-button-bg-hover`, `--calendar-day-bg-hover` and the rest) still override each one, and Calendar has a new `--calendar-outside-color-hover`.
- Menu: labels now line up. When some items have an icon or a check, the items without one keep that space, so every label and group heading starts in one column, as in macOS and Windows menus. Each submenu works this out for its own items. Nothing to change in your code.
- Serupa-migrate: makes the seven prop renames that 15.0.0 will finish, so a project can move to the new names now, while both still work. Tooltip `delay` becomes `openDelay`, Switch `pending` becomes `loading`, Field `layout` and Splitter `direction` become `orientation`, Fab and Toaster `position` become `placement`, and OfflineBanner `onChange` becomes `onOnlineChange`. Run `npx serupa-migrate src --from 14` to see the changes, and add `--write` to make them.
- In a right-to-left page, a Field label in Latin script keeps its gap before "(optional)" ("Address line 2 (optional)", not "Address line 2(optional)"), and a toast's count keeps its gap after an English message.
- An overlay (Popover, Menu, Tooltip, HoverCard, Tour, Combobox and the pickers) opened in a `dir="rtl"` block on a left-to-right page now lines its start up with the trigger's right edge, as one on a right-to-left page does; an English block on a right-to-left page lines up from the left again.
- ScrollArea, Chat and ShowMore print their whole content. A vertical ScrollArea and a Chat log grow to fit everything instead of printing only the part scrolled into view, and ShowMore prints its full text without the Show more button.
- Every component's corners now follow the radius roles. Accordion, Calendar, Chart's tooltip, Chat, CodeBlock, ColorPicker, Combobox, CommandPalette, DatePicker, ErrorSummary, Loader's skeleton, OfflineBanner, Popover's sheet, Prose, Rating, Slider, SortableList, Stepper, Tabs, TimePicker, Tour and TreeView named a step of the rounded scale (`rounded-sm` … `rounded-xl`), so a brand that set `--radius-control` or `--radius-surface` left them behind. They now read `radius-inner`, `radius-control`, `radius-surface` or `radius-container`, at the same size as before, and their component radius tokens default to the role. Nothing looks different in the six themes.
- If your app made these components rounder by overriding `--rounded-md` and its neighbours, override the role (`--radius-control`) or the component's own token (`--code-block-radius`) instead.
- EventCalendar no longer makes a new media query on every render to check the screen width, and Carousel follows its `perView` breakpoints from the first render in the browser. Both now read the width through the same shared queries as `useBreakpoint`, as do Navbar, Popover, Image, Accordion, Toast and TableOfContents for the screen width, data saving and reduced motion.
- Splitter's docs are under Components › Layout and type, with Container, Grid and Stack, instead of a "Layout" group of its own.
- Input and Textarea's constraint messages in a language pack write the min, max and step as the locale does: "1.000" in German, Arabic-Indic digits in Arabic, and a date, month or time in the locale's own form ("11 nov. 2026") instead of the attribute's "2026-11-11".

## [14.4.0] - 2026-11-12

### Added

- DataGrid is typed by its rows: with `rows={people}`, a column's `key` (and `rowKey`) must be one of a person's fields, and `format(row)` and `onRowsChange(rows)` get people, with no casts. Rows typed `Record<string, unknown>`, as before, work as they did.
- Field has `FormErrors`, for the errors a server sends back by field name: each Field inside shows its own message on its control (invalid, and in its description) and drops it as soon as the field is edited, and an ErrorSummary inside with no `errors` lists them, links to each field and takes focus for each new set. Field also takes a `name`, for when its control's name isn't the one in the errors.
- Textarea: `actions` puts a row of buttons under the text, inside the box, such as Attach and Send for a comment box, so a comment field no longer needs ChatComposer or a hand-built frame. The buttons sit at the end of the row, come after the field in the Tab order, and are disabled with it. With `showCount`, the count starts the row.

### Fixed

- Chart colors: series 4 is now cyan instead of lime, and series 2 is a lighter orange in dark themes, so the first four series stay apart for people with red-green or blue-yellow colour blindness. Before, series 2 and 4 looked the same with deuteranopia, which made two lines read as one between their markers. Every series keeps 3:1 on the page and on a raised card in all six themes.
- A loading Chart keeps its "Show as table" button (disabled) and its legend's line, so the chart is as tall as it will be with numbers and nothing below it moves when they arrive.
- Base.css: pseudo-elements (::before and ::after) now use border-box sizing too, as the stylesheet always said. The old selector put them inside :where(), where a pseudo-element can't match, so only elements got it. Stylelint 18 found it. serupa-create: the starter app installs the React, Vite, TypeScript, ESLint and Stylelint versions this release was tested with, written into the release at build time (dist/starter.json), so they move with every dependency update (Stylelint 18, ESLint 10.14 and @types/node 26.6.6 in this one).
- PhoneInput: the number field's `autocomplete` is now `tel`, not `tel-national`. Browser autofill brings the saved number with its country code, and the field moves the country menu to match, where before a saved +44 number went in under the default country.

## [14.3.0] - 2026-11-11

### Added

- AuthCard: `onResend` can return a promise, and "Send a new code" is busy until it settles; a rejection says the code didn't go (new `resendFailed` label). The code step has "Back to email and password" (new `back` label), which keeps the email and puts focus on the heading. A second wrong or short code is said again to screen readers, though the words under the field don't change.
- AvatarGroup: the `avatarMore` label and `moreLabel` get the count formatted for the locale as a second argument, `(count, formatted)`, and the default uses it. The showMore list's "N more" line now reads "1,234 more" in English and "١٬٢٣٤ more" in ar-EG, where it said "1234 more". Labels that take only the count keep working.
- Badge: the status tones (success, warning, danger, info) now follow the status roles instead of fixed palette steps, so a theme or page that sets `--success` or `--danger` moves its badges too. Subtle is `<status>-subtle` with `<status>-text`, solid is `<status>` with `on-<status>`, outline is `<status>-text` on a `<status>` border, and a clickable solid badge moves toward `<status>-hover` on hover and press. Each is a new `--badge-<status>-*` component token. In light themes this is a little lighter than before: a 50 tint instead of 100, and solid success and warning are green-600 and amber-600 with dark text instead of 700 with white. The green, amber, red and sky palette tones keep the old look for anyone who wants it.
- BottomNav and BottomNavLink, a phone bottom navigation bar. A `<nav>` named by `label` with three to five links, each an icon over a short label, the current one with `aria-current="page"`; `as` takes your router's link. It pads itself with the safe-area insets, leaves room at the end of the page and in `scroll-padding-bottom`, and hides from 768px up by default (`hideFrom`: `'sm'`, `'md'`, `'lg'` or `false`). While it shows, a bottom Toaster, OfflineBanner and Fab sit above it.
- ButtonGroup: `size` sets the size of every Button, IconButton and ToggleButton in it that doesn't set its own, so a large or small group is one prop. A button's own `size` still wins.
- CascadeSelect has `readOnly`: it shows the chosen path, stays focusable and read out (`aria-readonly`), and a form still sends its value, unlike `disabled`, but it doesn't open. It takes the read-only field background.
- CascadeSelect (beta), one choice through a hierarchy (Provinsi › Kabupaten/Kota › Kecamatan) in side-by-side columns, with children loaded on demand, keyboard and right-to-left support, one column at a time on a phone, a form value, labels in all 20 languages and 26 component tokens.
- Chart: `type="area"`, a line with the space under it filled down to zero, and `stacked`, which stands each area on the one before it so the top line is the total. A point still says its own value.
- Chart: `type="donut"`, the first series' values above zero as slices of a ring, with the total in the middle. Each slice is named with its value and share ("Search: 4,200 (42%)"), the keyboard goes round them, the legend names each one with its share, and slices after the first carry the bar patterns. Past seven categories the rest are one "Other" slice, so it keeps to the eight chart colors. "Show as table" lists every category.
- Labels: `chartOther`, `chartShare` and `chartTotal`, and `chartKind` words for area and donut charts, in all 20 language packs.
- Chart colors: series 3 and 7 looked almost the same, and series 1 and 5 looked the same to people with deuteranopia. `chart-1` to `chart-8` are now blue, orange, pink, lime, brown, teal, violet and red. Neighbours are 15+ apart in OKLab as seen and 8+ for protanopia and deuteranopia, and so are the first three as every pair. Dark themes use mid-tone steps instead of pale ones. A chart that set its own series colors is unchanged; one that relied on series 3 being teal now gets pink.
- Chart: `busy` sets `aria-busy`, and before the first numbers arrive draws a placeholder as tall as the plot, said once as `loadingLabel` after the loader's delay. The README adds a loading, empty and failed recipe, with a story.
- Checkbox and CheckboxGroup: `variant="card"` draws each box as a bordered card that's pressed as a whole, with a 2px primary border once checked and the focus ring around the card, for add-ons, features and other choices that each need a sentence. The boxes stay native, so Space, the form value and select-all work as before.
- ColorPicker: `size="lg"`, 44px swatches and custom color, a large hex field and 16px text, to sit beside large fields and buttons and give touch-sized targets. `--color-picker-swatch-size-lg` sets the swatch size.
- ColorPicker has `readOnly`: the swatches stay focusable and the group says it with `aria-readonly`, the hex field is read-only, the browser's color picker doesn't open, and a form still sends the color, unlike `disabled`.
- Combobox: the `resultsCount` label gets the count formatted for the locale as a second argument, `(count, formatted)`, and the default uses it. The count said once typing stops now reads "٢ results" in ar-EG and "1,200 results" in English, where it said "2 results" and "1200 results". Labels that take only the count keep working.
- CommandPalette: the `commandsCount` label gets the count formatted for the locale as a second argument, `(count, formatted)`, and the default uses it. The count said once typing stops now reads "١ command" in ar-EG and "1,200 commands" in English, where it said "1 command" and "1200 commands". Labels that take only the count keep working.
- ContextualHelp, a toggletip. A 24px "?" (or "i" with `variant="info"`) button, named "Help" or "Information" or by `label`, opens a sentence or two in a non-modal popover beside it, with `aria-expanded` and `aria-controls`; Escape closes it and returns focus. Unlike a Tooltip it opens on press, so it works on touch and can hold a link. New labels `contextualHelp` and `contextualInfo` in every language pack. Choose a component now lists it, and HoverCard, beside Tooltip and Popover.
- DataGrid: `size="lg"`, with 16px text and rows at least 44px tall, for touch screens and grids that are the page's main task. Its loading placeholders and the cell being edited keep the same height. Three new tokens: `--data-grid-font-size-lg`, `--data-grid-padding-x-lg` and `--data-grid-padding-y-lg`.
- DataGrid: loading, empty and failed states. `busy` sets `aria-busy` and, with no rows yet, draws placeholder rows as tall as real ones (`loadingRows`, named once by `loadingLabel`); `message` shows an EmptyState or an Alert with Retry in one cell across every column when there are no rows.
- DataGrid (beta), a grid of cells to work on like a spreadsheet: the arrow keys move between cells, Enter, F2 or typing edits one in place, Shift selects a range, and copy and paste move tab-separated blocks to and from a spreadsheet. The app keeps the rows; `onRowsChange` gives the new rows and which cells changed.
- DateField (beta), for a date people know or copy from a document, such as a date of birth: day, month and year in three labelled boxes in the locale's order, with `autoComplete="bday"`, a whole date filled in by a paste, `YYYY-MM-DD` as its value, and what's wrong (a missing part, not a date, outside min or max) in `onValueChange`'s details for the error's words.
- Calendar, DatePicker, DateRangePicker: `presets`, a list of shortcuts beside the days. Use `true` for the built-in ones, or pass your own `{ label, value }`, where value can be a function so it follows today.
  - The built-in shortcuts are Today, Tomorrow and In a week for Calendar and DatePicker, and Today, Yesterday, Last 7 days, Last 30 days, This month and Last month for DateRangePicker.
  - The list is a group named "Shortcuts" that comes after the days in reading order, and goes under them on a narrow screen.
  - The shortcut the value matches is pressed, and one that can't be chosen is disabled.
  - DateRangePicker keeps its popup open after a shortcut, so the range shows in the months.
  
  New labels: `presets`, `today`, `tomorrow`, `inAWeek`, `yesterday`, `last7Days`, `last30Days`, `thisMonth` and `lastMonth`, in all 20 language packs. New types: `DatePreset` and `DateRangePreset`.
- DateField has `readOnly`: the three boxes stay focusable and read out as read-only, and a form still sends the date, unlike `disabled`, while typing and a pasted date change nothing.
- DescriptionList and DescriptionItem, a `<dl>` of terms and their details. Three layouts: `inline` (default; the term in a column a third wide beside its details, stacked when the list is under 480px wide, by a container query), `stacked`, and `split` (details at the end of the term's row in tabular figures, wrapping under it when both don't fit). `dividers` draws hairlines between items and `emphasis` makes a row such as a total larger and semibold. Long values wrap anywhere and every side is logical, so right-to-left mirrors. KeyboardShortcuts, and the DetailPage and Checkout patterns, now use it instead of their own lists.
- ErrorSummary: the `errorSummaryTitle` label gets the count formatted for the locale as a second argument, `(count, formatted)`, and the default uses it. The heading now reads "There are ٣ problems" in ar-EG, in the locale's digits like the rest of the page. Labels that take only the count keep working.
- Added EventCalendar (beta): a month grid of events with keyboard moves between days, "+N more" in a popover, and an agenda list that narrow screens use on their own.
- Field: takes a `ref`, which reaches its outer element (a `<fieldset>` with `group`, otherwise the `<div>`), so an app can scroll to or measure a field with an error, as it can with every other wrapper.
- FilterBar: the `filterResults` label gets the count formatted for the locale as a second argument, `(count, formatted)`, and the default uses it. The results count now reads "1,320 results" in English and in Arabic-Indic digits in ar-EG, where it said "1320 results". Labels that take only the count keep working.
- FilterBar (beta), the filters on a list or table as removable chips that say each filter in words and open its editor (choices, a date range, a switch or a text) in a popover, with "Add filter", "Clear all", a results count announced as it changes, plain-data values for the URL, labels in all 20 languages and 9 component tokens.
- FilterBar: a date range with only a start or only an end now says so in words ("Due from Nov 2, 2026", "Due until Nov 8, 2026") instead of a bare dash, which screen readers read as nothing or as "dash". New labels `filterFrom` and `filterUntil`, in every pack.
- FormattedNumber: `animate`. When the value changes, only the characters that changed fade in out of a slight blur over `motion-change-sm`, lined up from the end so "9,500" to "10,500" marks "10". The text stays one inline word for screen readers, the server and first render are plain text as before, and reduced motion changes it at once.
- IconTile: an icon in a tinted rounded square (or a circle), for the start of a Card's header, an EmptyState, a settings row or a feature list. Sizes sm to xl (32 to 64px) and tones neutral, primary, success, warning, danger and info, each keeping the icon at 3:1 on its fill in every theme. Decorative by default; a `label` makes it an image with that name. New component tokens `--icon-tile-*`.
- Input's `actions`, buttons inside the field's box at the end (copy, clear, show, "Apply" for a coupon), and InputAction (beta) to make them: a text action or an icon action named by its label, sized to the field, after it in the Tab order and disabled with it, with 9 component tokens.
- Kanban (beta), a board of columns of cards. Cards move by dragging a handle (the board and columns scroll near their edges), by keyboard (Space to pick up, arrows within and across columns, mirrored right to left, Space to drop, Escape to cancel) or from each card's "Move to…" menu, and each step is announced ("Fix login moved to Done, position 2 of 5"). Columns show a count, with an optional limit that says "Over limit" in words. With 16 component tokens.
- KeyboardShortcuts: the help dialog has a "Single-key shortcuts" switch whenever a shortcut is one character key ("?" itself, by default). Turned off, every shortcut that is one character key with no mod, ctrl, cmd or alt stops working, on every page of the app (kept in localStorage), so speech input or a stray key can't set one off; shortcuts with a modifier and named keys such as F2 keep working. This meets WCAG 2.1.4 (Character Key Shortcuts) with the default "?". New labels `singleKeyShortcuts` and `singleKeyHint`, in English, Indonesian and every language pack. The conformance report's 2.1.4 row now says what ships.
- List: a loading state. `busy` sets `aria-busy` on the list. `ListLoadingItems` draws placeholder rows inside it, in the shape the rows will have: a second line for a description, and a circle the size of the leading icon or Avatar. Each placeholder is as tall as the real row, so nothing jumps when the data arrives, and it's named once for screen readers ("Loading members"). The README shows the loading, empty and failed states together, and a story shows them too.
- ListSearch: a search or filter lets go of the selected rows it hides, so "2 selected" never counts rows nobody can see. Archive and Export now say what they did in a toast: Archive takes the rows away with Undo and calls the new `onArchive` only once the toast closes without Undo; Export calls the new `onExport`.
- Menubar (beta) and MenubarMenu, an application's menu bar (File, Edit, View) in the WAI-ARIA menubar pattern: one Tab stop for the bar, ← → across its menus, ↓ or Enter to open one, and ← → in an open menu to move straight to the next menu, open. Pointing at another name while a menu is open opens that one. Each menu is a Menu, so its items, submenus, shortcuts and type-ahead work as they do there.
- Props follow the API naming table (CONTRIBUTING.md): one name for one idea, in every component.
  - Tooltip: `openDelay`, as HoverCard names it. Deprecated (Tooltip): `delay`.
  - Switch: `loading`, as Button names it. Deprecated (Switch): `pending`.
  - Field: `orientation`. Deprecated (Field): `layout`.
  - Splitter: `orientation`. Deprecated (Splitter): `direction`.
  - Fab: `placement`. Deprecated (Fab): `position`.
  - Toaster: `placement`. Deprecated (Toaster): `position`.
  
  Each old name still works the same way as the new one, with a development warning, and is removed in 15.0.0, at least four weeks after this release. To move, rename the prop. Nothing else changes, including the `data-direction`, `data-position` and `data-layout` attributes.
- Navbar: `NavbarMenu`, `NavbarMenuGroup` and `NavbarMenuLink`, dropdown panels (a mega menu). A nav item's button opens a panel of links grouped under titles, each with an optional line saying what's there. It's a disclosure (a button with `aria-expanded`, not `role="menu"`): Tab goes from the button into its links, and Escape, a press outside, focus leaving it or following a link closes it, one at a time. Wide, the panel spans the bar under it; in the small-screen menu it opens in place. Six new component tokens style it (`--navbar-menu-bg`, `-border`, `-title-text`, `-link-text`, `-desc-text` and `-shadow`).
- NotificationCenter: "Clear all" asks first, since it can't be undone. The footer shows "Clear every notification? This can’t be undone." with a destructive "Clear all" that calls `onClear` and "Keep them", which has focus. Two new labels, `clearNotificationsConfirm` and `keepNotifications`, in English, Indonesian and every language pack.
- Pagination: `size="lg"`, 44px page squares with 16px text and a large page-size select, to sit beside large fields and buttons and give a touch-sized target. `--pagination-size-lg` sets the size.
- Progress: the bar's track is now the page's surface inside a 3:1 field-border edge, as Meter's is, so the scale and every tone's fill meet WCAG 1.4.11 non-text contrast (the warning fill was 2.9:1 on the old secondary track). New tokens `--progress-track-border` and `--progress-ring-track`. The ring's track stays secondary and now reads `--progress-ring-track`, so `--progress-track` styles the bar only.
- `useBreakpoint(name)`, `useMediaQuery(query)` and `useReducedMotion()` for a project's own components. `useBreakpoint('md')` is true from 768px up, at the same widths as the `screen-*` tokens and the `md:` utilities, and follows the window as it resizes. Server HTML and hydration use `serverValue` (default `false`), so the first render never mismatches.
- `useCopyToClipboard()`, CopyButton's copying for a control that isn't a CopyButton, such as a "Copy link" menu item. `copy(value)` resolves `true` once the text is on the clipboard and `false` when the browser refuses; `copied` stays true for `timeout` ms; it says "Copied", or why it couldn't, to screen readers unless `announce` is `false`, and works inside a modal Dialog and where the clipboard API is refused.
- Radio and RadioGroup: `variant="card"` draws each radio as a bordered card that's pressed as a whole, with a 2px primary border once checked and the focus ring around the card, for plans, delivery options and other choices that each need a sentence. The radios stay native, so the arrow keys and the form value work as before.
- RadioGroup has `readOnly`: the radios stay focusable, the group says it with `aria-readonly`, and a form still sends the choice, unlike `disabled`, while arrows, Space and clicks don't change it and `onValueChange` doesn't run. A Radio's own `readOnly` works the same way outside a group.
- DatePicker, DateRangePicker, TimePicker and NumberInput: when typed text is put back, why ("“soon” wasn’t accepted, so the previous value was kept.") now also shows under the field and is read with it (aria-describedby), until the text changes. Before, only screen readers heard it while the value jumped back on screen. New token `--input-rejected-color` (default `text-muted`).
- ScrollArea (beta), a box whose content scrolls inside it, with thin scrollbars in the theme's colors. While its content overflows it's a Tab stop and a named region (as Table's and CodeBlock's frames are), and `fade` fades an edge with more past it.
- Select has `readOnly`: it stays focusable and read out (`aria-readonly`) and a form still sends its value, unlike `disabled`, while keys, a press and a phone's picker don't change it and `onChange` doesn't run. It takes the read-only field background, like Input.
- SessionTimeout keeps its draft in sessionStorage under `saveKey` instead of localStorage, so it lasts for the tab and not for later visits from the same computer. Only the subject and the message are kept. A new `onSend` prop sends the message, and the draft is cleared once it resolves. SECURITY.md now lists every key the package keeps in the browser, and `tools/test/storage.mjs` checks the list against the code.
- ShowMore (beta), for long text such as a description or a review. It shows the first few lines (`lines`, 3 by default) and a "Show more" button only when the text is cut; the button opens the rest and says so to screen readers with `aria-expanded`. It can be controlled with `expanded` and `onExpandedChange`, and its labels come in every language pack.
- Sidebar: the keyboard focus ring now has a gap in the surface color inside it, so it keeps 3:1 contrast on the current page and on hovered or pressed items instead of sitting on the highlight fill. The gap color is a new token, `--sidebar-focus-gap-color` (default `surface`).
- SignUp: the code step has "Send a new code", which its wrong-code error already pointed to. It calls the new `onResend(email)`, is busy until that settles, and says in a status region that the code went or that it couldn't. A second wrong or short code is said again to screen readers, though the words under the field don't change.
- SignaturePad (beta), a signature drawn with a mouse, pen or finger or typed as a full name (the keyboard way, WCAG 2.5.7), with Undo and Clear, giving `{ method, svg, name }` to `onValueChange` and the SVG to a form; and `signatureToPng`, which makes a PNG of the SVG. Its words are in all 20 languages, with 10 component tokens.
- SignaturePad has `readOnly`, to show a signature already given: nothing draws, the method switch and a typed name are read-only but still focusable, Undo, Clear and the how-to text are left out, and a form still sends the signature, unlike `disabled`.
- Spacing roles now set the padding the docs say they do: Dialog, Drawer and Card `padding="lg"` read `--space-surface`, and Popover reads `--space-content`, so setting a role on `:root` or on part of the page makes them denser or roomier with it. Nothing changes until you set one: the values are the same (24px and 16px). A component's own token (`--dialog-padding`, `--drawer-padding`, `--card-padding-lg`, `--popover-padding`) still wins. The usage text no longer promises a 24px card (Card's default, md, is 20px) or menu padding from `space-content`.
- Tokens: success, warning and info now have the full status set danger already had: `success-hover`, `on-success`, `success-subtle-hover` and `success-border`, and the same for warning and info, in all six themes and the light-dark axes, with Tailwind utilities (`bg-success-hover`, `text-on-warning`, `border-info-border`…). Nothing that ships changes look; the new pairs (text on each fill and its hover, and each status text on its hover tint) are in the contrast matrix and checked in every theme. `on-success` and `on-warning` are dark text (green-950, amber-950), as the fills are too light for white; `on-info` is white in light themes.
- Stepper and Tour: the step count ("Step 2 of 4") is in the locale's digits. The `stepOf` label gets the two numbers formatted for the locale as third and fourth arguments, `(step, total, stepText, totalText)`, and the built-in labels and every language pack use them, so it reads "Step ٢ of ٤" in ar-EG. Labels that take only the numbers keep working. Stepper's `labels.stepOf` takes the same arguments.
- `serupa-ds/stylelint` has a fourth rule, `serupa/no-raw-motion`. In `transition` and `animation` it flags a duration or delay written out (`300ms`), an easing written out (`ease`, `cubic-bezier()`, `linear()`, `steps()`) and `transition: all`, and names the motion role or easing token to use instead. It is on as a warning, so upgrading doesn't fail an app's lint; it becomes an error in the next major. `none`, `0s`, a duration under 1ms and the keyword `linear` pass.
- Table: column tools. `TableHeaderCell resizable` adds a handle at the header's edge that drags, steps with the arrow keys (Home and End for `minWidth` and `maxWidth`) and fits the column's content on a double-click, with `onWidthChange`; a click or Enter on the handle opens Narrower, Wider and Fit to content buttons, so no width needs a drag. `Table pinStart` and `pinEnd` keep the first and last columns in view while the rest scroll sideways, with a shadow while there's more under them. `TableColumnsMenu` is a "Columns" button with a checkbox per column to show or hide it, reporting `onColumnsChange(columns, { id, visible })`. `TableExpandCell` and `TableDetailRow` open a row's details under it. New labels: `tableResizeColumn`, `tableNarrower`, `tableWider`, `tableFitColumn`, `tableResizeHint`, `tableColumns`, `tableDetails`, `tableRowDetails`, in every pack. New tokens: `--table-resize-active` and `--table-pin-shadow-scrolled`. `striped` now counts only rows of data, so detail rows between them don't swap the shading.
- TableActionBar: the `tableSelected` label gets the count formatted for the locale as a second argument, `(count, formatted)`, and the default uses it. The bar now shows "٢ selected" in ar-EG and "1,200 selected" in English, where it showed "2 selected" and "1200 selected". Labels that take only the count keep working.
- Table: `layout="fixed"` keeps column widths still as rows are sorted, filtered or paged, and wraps long cell text instead of widening its column. `TableHeaderCell` takes a `width` (a CSS length or a number of pixels) for the columns that need one; the others share what's left, and a select column keeps the checkbox's width.
- Table: loading, empty and failed states. `busy` sets `aria-busy` on the table. `TableLoadingRows` draws placeholder rows as tall as real ones at either size, named once for screen readers ("Loading projects"), so nothing jumps when the data arrives. `TableMessageRow` is one row across every column for an EmptyState, or for a danger Alert with Retry when the rows didn't load. The README shows the three states together, and a story shows them too.
- TableOfContents (beta), an "On this page" navigation built from the page's headings or a list, marking the section being read with aria-current="location", scrolling smoothly only without reduced motion and moving focus to the heading, with its title in all 20 languages and 6 component tokens.
- Tabs: `size="lg"`, 44px tabs with 16px text and 20px icons, to sit beside large fields and buttons and give a touch-sized target. `--tabs-height-lg` sets the height.
- Text: `lines` shows at most that many lines, the last cut with an ellipsis (CSS line-clamp), for a preview of a long description, review or comment. The rest stays in the page for screen readers and find-in-page.
- Timeline's `orientation="horizontal"`, events along a line for milestones and order tracking, following the text direction and scrolling sideways in its own focusable box past the width it has, and `stackWhenNarrow` to show them down a line in a box under 480px wide. With 3 component tokens.
- Toast fixes:
  - `toast.undo` now follows `autoDismiss` and `duration` like any toast, the Toaster's unless it sets its own, and accepts `autoDismiss`. A Toaster with `autoDismiss={false}` (for WCAG 2.2.1 Timing Adjustable) keeps undo toasts until they're closed, instead of committing after 5 s.
  - While toasts show at the top or bottom edge, the page's scroll padding there is the room they take, so tabbing to a control under a toast scrolls it clear (WCAG 2.4.11 Focus Not Obscured). A page's own `scroll-padding` still wins.
  - `toast.promise`: a `success` or `error` message function that throws no longer leaves the loading toast up forever with an unhandled rejection. A throwing `success` message shows the `error` message for what it threw, a throwing `error` message closes the toast, and development warns (`toast-promise-threw`).
- Toolbar: `size` sets the size of every Button, IconButton and ToggleButton in it, in its ButtonGroups too, that doesn't set its own. A group's or a button's own `size` still wins.
- ListItem's `linkProps` are now typed by `as`: with `as={RouterLink}`, `linkProps={{ to: '/team' }}` is checked against your router link's props, and a typo is a type error (an `<a>`'s props by default, `data-*` on either). Pagination's `linkAs` takes a component that accepts `href`, the prop it passes. Four types you met in hovers can now be imported: `ColorHue` and `ColorTone` (ColorPicker's `colorName` label), `ToastMessage` (a `toast.promise` step) and `ListItemOwnProps`.

### Changed

- The repository is on GitHub again, at `github.com/dsgn-space/serupa-ds`. The install lines in the README, Getting started and the agent skill, the dependency `serupa-create` writes, `package.json`'s repository, homepage and issue links, and the docs links in development warnings use it (`github:dsgn-space/serupa-ds#v<version>`). Installs from an older `github:diki-stwn/serupa-ds#v<version>` keep working, since GitHub redirects the old path.
- The shipped CSS is compacted. The build drops the spaces and line breaks around `{ } ; : , >`, which takes about 4.4 KiB gzipped off `bundle.css` (178.0 → 173.6), 2.1 KiB off `components.css`, 2.4 KiB off `utilities.css` and 1.1 KiB off `utilities-extra.css`. Only whitespace changes: every rule, selector and value is the same, a custom property keeps its value exactly as written, and each rule still starts its own line, so the CSS stays readable in devtools.
- An app made with `serupa-create` now trims the styles of components it doesn't use (`serupaPurge({ components: true })`), so the starter ships 148 KB of CSS (23.5 KB gzipped) instead of 431 KB (61 KB). The README's sizes for the purge are updated.
- FileUpload's file rows show the same kind icon as Attachment (spreadsheet, document, slides and code files now get their own icon in place of the generic one), picked by `attachmentKind` from the MIME type and then the extension.
- The `kanbanCount` label gets both numbers as text already written in the locale's digits (`(count: string, limit: string)`), so a custom label pack joins them as they are.
- The source uses one quote style, single quotes. Nothing a project uses changes. The only visible difference is in `dist/theme.js`, which is copied as written and now quotes its strings with single quotes.

### Fixed

- EventCalendar: in the agenda view, today's heading is now underlined as well as coloured, so it can be told apart without colour, including in dark themes and forced colours.
- Badge: on a solid badge, the remove button's focus ring now has an inner band in the badge's text color, so it shows against the fill. In the badge's own tone (a primary badge on a blue theme) the ring was the fill's color and couldn't be seen there.
- Badge: a project that imports Badge no longer loads all of Loader for its loading ring, about 1 KiB gzipped less (6.9 to 5.8 KiB imported alone). The ring is the same markup and looks the same.
- Serupa-brand: the focus ring it picks now also keeps 3:1 on primary-subtle, the tint behind a selected row or option. For some brand colors (a teal, a yellow, magenta, white) the ring sat between 2.86 and 3.00:1 there.
- `serupa-brand` now picks a primary that also reads at 4.5:1 on a muted surface, hover included, so a link on a muted panel (a Dashboard card's "All projects") passes. Some greens and pinks (#16a34a, #db2777, #059669, #14532d) used to make a primary that passed on white but fell just short there; they now take the next darker shade. The built-in themes already pass, and the contrast pairs the debug build reports include the new two.
- Button: a project that imports Button no longer loads all of Loader for its loading ring, about 1 KiB gzipped less (6.2 to 5.2 KiB imported alone). The ring is the same markup and looks the same.
- `serupa-purge --components` counts the classes a component draws through a shared piece (Button's ring, Textarea's affixes), so it keeps Loader's styles for Button and Input's affix styles for Textarea.
- Calendar: a server-rendered page now marks the visitor's today, not the server's, and hydrates with no mismatch when the two dates differ (a UTC server and a visitor in Jakarta before 7am). Before, the server's day kept the today ring and "current date", and a Calendar with no value made React throw the server HTML away.
- CascadeSelect: focus looks like the other fields'. The border and a 1px ring hugging it take the focus color (danger when invalid) and stay while the panel is open, in place of a button's outline outside a grey border.
- CascadeSelect: when a column's options fail to load, the message now says how to try again ("Couldn’t load the options. Open that option again to try again."), in every language pack.
- ChatDivider: "Today" and "Yesterday" now follow the visitor's day, not the server's, and change at the visitor's midnight. Before, a UTC server could call a Jakarta visitor's message from this morning "Yesterday" and redraw it after hydration. Until the page hydrates, the divider shows the date.
- Chat keeps one ResizeObserver for the life of its log and adds each message to it as it arrives, instead of building a new one over every message on every render. A streamed reply in a long conversation no longer re-observes every message for each token, and the reader still stays at the bottom while a message grows.
- CheckboxGroup: with `required`, the message the browser shows is now "Choose at least one option.", matching the other built-in messages ("Choose a date", "Choose a file"). It said "Select at least one option."
- Checkout pattern: while the order is being placed, Back and each Change button are disabled, and each says why ("Your order is being placed"). Before, going back mid-placement left people on the details step, and the order then jumped to "Thank you" with the old details.
- `serupa-agents`, `serupa-create` and `serupa-usage` now print their usage and exit 0 on `--help` or `-h`, and stop on an option they don't know, naming it, as the other three commands already did. `serupa-usage --help` used to answer "Not found: --help", and `serupa-create` took a mistyped option for nothing at all.
- Combobox: a project that imports Combobox no longer loads all of Loader for its loading ring, about 1.1 KiB gzipped less (17.5 to 16.4 KiB imported alone). The ring is the same markup and looks the same.
- CommandPalette: a command's `href` now goes only to a web page (a path on your site, `http` or `https`), `mailto:` or `tel:`. A `javascript:`, `data:` or other URL does nothing and warns in development. Before, choosing such a command ran its script, because `location.assign` isn't covered by React's block on `javascript:` URLs.
- CommentThread: Save shows it's busy while `onEdit`'s promise runs, and a second click doesn't send the edit again, as posting a reply already worked.
- Wording: Kanban and SortableList say "Canceled." (US spelling, as the rest of the package), and Chat's button on a message that didn't send says "Try again" rather than "Retry", as every other failure in the package does.
- Checkout, DetailPage, ErrorPages and SessionTimeout: the last four shown lines with a straight apostrophe now use the curly one (’), like every other text. The check that keeps blocks and patterns curly now also sees text that runs into a `{value}`.
- Button, Badge and SidebarItem: a label that gets cut after a web font loads or the font changes now shows its title, too. Before, only a change in the label's size was noticed. Badge and SidebarItem inside a Tooltip no longer add a title of their own as well, because the Tooltip already shows the cut label. This now matches Button.
- DataGrid: its loading placeholders use the same light skeleton as Table and List, so DataGrid no longer carries the whole Loader (about 1 KiB less). The placeholders are decorative and the loading label is said once, after the loader's delay, as before.
- Labels: English labels use curly apostrophes and quotes throughout, so "Couldn’t copy" and "Couldn’t save" look the same on one page. Changed: Combobox loadFailed, CopyButton copyFailed, DatePicker inputNotAccepted (its quotes too, in English and Indonesian), Dialog discardDescription, ErrorBoundary errorDescription, FileUpload fileWrongType, fileTooMany and fileOnlyOne, OfflineBanner offline, and AuthCard doneTitle ("You’re signed in"). Blocks and patterns too: AuthCard failed, CommentThread postFailed and saveFailed, EmptyNoAccess and EmptyLoadFailed titles and EmptyNoAccess requestFailedLabel, and the words Checkout, ConsentBanner, DetailPage, ErrorPages, Onboarding, SessionTimeout and SignUp show and announce. A test that matched the old straight apostrophe needs the curly one (’).
- Date presets: which preset is pressed, and which is out of range, is decided after hydration, so a server whose date isn't the visitor's no longer leaves the wrong one pressed ("Tomorrow" for "Today") or makes React log a mismatch.
- FileUpload, DateField, DateRangePicker, Rating, ColorPicker and SegmentedControl: focus() on the component now goes to its control without changing focus() for the rest of the page. In a Storybook with its test tools loaded, an error summary's link or a heading moved focus to the last of these controls rendered instead.
- Dialog: opened inside a page `<form>` while holding a form or a text field, it warns once in development (`overlay-in-form`), as Popover does, since Enter there submits the page's form or reloads the page. The README says to place it after the form.
- Drawer: the same warning and README rule.
- EventCalendar writes an event's time with the hour unpadded in every browser ("9.30" in Indonesian), as the server writes it. Firefox padded the hour for some 24-hour locales ("09.30"), so a server-rendered calendar didn't match when it hydrated there.
- Inter Fallback: each bold and italic face's `local()` list now also names the font by its PostScript name (Arial-BoldMT, Helvetica-Oblique, LiberationSans-BoldItalic and so on), which Safari matches on macOS, and then by its bare family name, which WebKit on Linux matches through fontconfig. Until Inter loaded, WebKit drew bold and italic text in another font, 7 to 10% wider, so the text moved when Inter arrived.
- FileUpload: disabled, its "Choose a file" button is faded once, with the area around it, like every other disabled control. It was faded twice, to a quarter, and hard to see.
- FileUpload: a file name now stays whole while it fits, and a long one is cut only between characters people see, as in Attachment. Before, the name was always split by code point, which broke Devanagari vowel signs, ZWJ emoji and decomposed accents, even when the name fitted.
- Tests only: Menu and Select are now also pictured in forced-colors mode, so a checked item, the focused item or the chevron that disappears in Windows high contrast fails CI. No change to the package.
- Icon: every Material Symbol's path is 26% shorter, with the same drawing. A curve that continues smoothly from the one before is now written as a smooth curve (`t`, its end point only) instead of repeating its control point, so the full icon set (`serupa-icons.iife.js`) is 430 KiB gzipped instead of 493, each part of it a page loads for an unknown name is smaller, and the icons the components draw take about 0.4 KiB less in every bundle. Every icon draws exactly the same shape: each new path resolves to the same points as the old one.
- PhoneInput and PinInput: while an input method is composing (Japanese, Chinese, Korean; Safari sends these keydowns), Backspace and Delete next to a separator in PhoneInput, and the arrows, Home and End in PinInput, are left to the input method instead of editing the number or moving between boxes. FilterBar and CommentThread: the Enter that confirms a composition no longer closes a text filter with the half-typed value, and the Escape that cancels one no longer throws away a comment's edit.
- Two Indonesian labels now use the same word as the rest of the set. An attachment of another kind is "File", not "Berkas", and Checkbox's group message is "Centang setidaknya satu pilihan.", not "… satu opsi."
- Input: an icon action (a copy or clear button) is square in Safari too, as tall as the field less its border and inset. Safari didn't carry the stretched height through to the width, so the button was only as wide as its icon.
- Kanban: big boards keep up. Each card redraws only when its item, its place or `renderCard` changes, so moving a card by keyboard on a board of 3 columns of 1,000 takes about 9 ms a step rather than 220 ms, and a drop about 30 ms rather than 270 ms. A pointer drag moves only the dragged card instead of checking every card. For this to hold, pass a `renderCard` that stays the same between renders.
- Kanban writes a column's count against its limit ("2 of 1") in the locale's digits, as it already did a count alone.
- Kanban: a pointer drag re-renders the board only when the card's place changes. Moves within the same place, which are most of them, now just move the card under the pointer, so a board with many cards no longer redraws every card on every pointer move.
- Pagination, Stepper, the hover titles of cut Button, Badge and SidebarItem labels, and layers placed next to their trigger now update when a web font finishes loading in Safari too, which never sends the "loadingdone" event they waited for.
- HoverCard, Tooltip, Popover, Menu and the other layers that open next to their trigger move with it when a web font arrives after they open. A trigger inside a sentence, such as a Link, moved as the font swapped in and its layer stayed where it was.
- ListDetail: on a phone, the browser's or the system's Back from an open message returns to the list, with focus on that message, as "Back to messages" does, instead of leaving the page. Opening a message adds a history entry, with no new address.
- Image and Popover make their media queries once instead of on every render: Image's reduced-data query, and the narrow-screen query of a Popover with `sheet="mobile"`. Every Image now shares one pair of data-saver listeners instead of adding two each. Both still follow the setting when it changes.
- Menu: `aria-label` takes `undefined`, so `<Menu aria-label={name}>` with a `string | undefined` name compiles in a project with `exactOptionalPropertyTypes` on, as every other optional prop already does.
- Meter: the track now has a 3:1 field-border edge with the page's surface inside, so the scale and every fill meet WCAG 1.4.11 non-text contrast.
- A production build no longer carries the advice text of the missing-accessible-name warning ("Put it in a Field with a label…"), about 0.1 KiB gzipped. The warning itself, in development, says the same as before.
- Sidebar and Navbar: the current page now has a 2px bar in the primary color (at an item's start in Sidebar and in Navbar's menu panels, along the bottom of a Navbar link) that hover never draws, so a hovered item no longer looks exactly like the current page. The current page also darkens one step under the pointer, where hovering it used to change nothing. New tokens: `--sidebar-item-indicator`, `--sidebar-item-bg-active-hover`, `--navbar-link-indicator` and `--navbar-link-bg-active-hover`.
- Navbar's `actions` that are wider than a small screen, even once the brand has given way, now scroll sideways within the bar. Before, they pushed the menu button off the screen and the page scrolled sideways.
- NumberInput: a number typed with a decimal mark left at the end ("5." or "7,") is now read without it on blur or Enter, instead of being reported as unreadable. Tabbing through a field nobody typed in no longer clamps a controlled `value` outside `min` and `max`, so it doesn't call `onValueChange` or report a range error for a number nobody entered.
- Components that follow the browser's locale now share one `languagechange` listener on the window instead of adding one each, so a 1,000-row table with dates no longer adds thousands of listeners. They still follow the browser when its language changes.
- Find a component by the name you already know. 55 component guides now list their other names under the first paragraph ("**Also called:** snackbar, notification" on Toast; dropzone on FileUpload; modal on Dialog; toggletip on ContextualHelp), the coding agents' skill lists them beside each component from the next release, and Guides › Choose a component has a "Know it by another name?" table you can filter. The Motion foundation now names more effects Serupa turns down, and why: magnetic buttons, tilt cards, cursor-following spotlights, dock magnification, glowing border trails, scrambling or shimmering text, and endless logo marquees.
- NumberInput (and every field that reads a typed number) no longer freezes on a very long paste: text over 100 characters, spaces aside, is read as not a number at once, where a 64k-character paste used to take seconds per keystroke.
- Dashboard and ListSearch show a project's Updated day in the reader's locale ("Nov 6, 2026") instead of the raw ISO date, and keep the ISO day in the `<time>`'s `dateTime`.
- Popover: opened inside a page `<form>` with a form or a field in it, Popover warns in development (`overlay-in-form`). Its panel renders where it's placed, so there its own form nests in the page's form (Enter reloads the page) and Enter in its field submits the page's form. The README says to place it after the form.
- DateRangePicker: with `max` inside the current month, such as a report up to today, the built-in "This month" preset now ends at `max` (the month so far) instead of staying disabled until the month's last day.
- Storybook: a "Proof" brand in the Brand toolbar (Storybook only, not shipped) that changes the typeface, corners, neutrals, brand and status hues, density and shadows at once, and `node tools/test/proof-brand.mjs`, which opens every story in it and lists the values that don't follow, plus any contrast pair it breaks. No change to the package.
- Prose: a code block or table checks again whether it overflows when a web font finishes loading, so one that a late font makes fit stops taking focus, and one it makes overflow takes focus, even when its box keeps its size.
- `serupa-purge --components` and `serupaPurge({ components: true })` no longer write invalid CSS for an app that uses Button without ButtonGroup. A selector list with nested parentheses, such as ButtonGroup's `:is(.dk-btn--primary, .dk-btn--primary + :not(.dk-btn))`, used to be split inside the parentheses, and Vite's CSS minifier rejected the result. It is now split only at its top-level commas.
- Rating: in Windows High Contrast and other forced-colors modes, empty stars are now drawn as outlines in the text color instead of GrayText, so a score reads by shape and is not mistaken for a disabled control. A disabled Rating stays all GrayText.
- Refs: components that hold their element and also pass it to your `ref` now keep React 19's ref cleanups. A callback ref that returns a cleanup gets that cleanup run when the element goes, not a call with `null`, and your ref is set once for the element instead of being unset and set again on every render.
- SaveStatus: a project that imports SaveStatus no longer loads all of Loader for its saving ring, about 1.1 KiB gzipped less (9.0 to 7.9 KiB imported alone). The ring is the same markup and looks the same.
- ScrollArea `fade`: content that grows while the area already scrolls (rows added, or a line that wraps once a web font loads) fades the end edge again. Before, the fade was read only on scroll or when the area started or stopped scrolling, so a list scrolled to its end showed a hard edge over the new rows.
- SegmentedControl: the indicator sits on its segment to the fraction of a pixel again. The scale-back for a zoomed container read the control's rounded width, so an unscaled control whose width was a fraction of a pixel had its indicator drift by up to half a pixel. A difference under a pixel now counts as no scale.
- SegmentedControl: the indicator now sits exactly on the selected segment. It was placed in whole pixels, so on segments with fractional widths it could sit up to half a pixel off.
- SessionTimeout: "Stay signed in" shows it's working while `onExtend` runs and takes no second press. When the server can't extend the session, the warning stays open and says so (in words and to screen readers), with the time still counting, so the person can try again.
- The Session time-out pattern's "Send message" no longer sends an empty message: an empty Subject or Message says what's missing and takes focus. A sent message is confirmed on screen above the form, and a failed one says so beside the button, where before only a screen reader heard either.
- Button, Badge and SidebarItem watch whether their label is cut (to show it in full as a title) through one shared ResizeObserver and one font listener, instead of one of each per component, so a page with hundreds of them does far less work. Labels still gain and lose their title as they're cut and fit again.
- Table and CodeBlock now share Timeline's check for "this box scrolls", so each keeps its Tab stop, region role and name in step when its content is replaced, not only when it resizes. Table measures before paint, so a table that scrolls from the start is never shown, even for a frame, as a box you can't Tab to.
- ShowMore: a web font that arrives after the first paint now measures the text again, so "Show more" appears when the text no longer fits, and goes when it now does. Before, the text rewrapped in a box that kept its size, and the button stayed as measured with the fallback font.
- SidebarItem: a text label cut with an ellipsis now shows in full as the item's title on hover, as Button's does. Not in the collapsed rail, where the tooltip already names it, or when the item has a title of its own. Sidebar: in a container narrower than its width (as with text at 125% on a 320 px screen), it fits the container instead of spilling out of it.
- Sign-up pattern: when `onSubmit` rejects or throws, a danger alert over the button now says the account couldn’t be created, and everything typed stays in the form. Before, the page said nothing and stayed on the form.
- SignaturePad: a typed name stays inside the box on a right-to-left page. It ran past the box's left edge, with only its last letters showing.
- The agent skill and the VisuallyHidden guide now point to `SkipLink` for the "Skip to content" link, instead of building one by hand with `VisuallyHidden focusable`. A hand-built link misses SkipLink's translated label and its move of focus to the main content.
- Slider: the value bubble (showValue) writes its digits at one width, so it no longer changes width and shifts sideways while a drag changes the number.
- Splitter: with a mouse or pen, the handle now takes a press over 16px instead of its 8px, reaching 4px into each pane without moving anything, and shows hover across that zone. Touch screens keep their 24px zone.
- Stepper: in a horizontal stepper the last step's title no longer wraps a letter or two a line ("Re / vi / e / w") when the row has room. Its head left room for a line after it, which the last step doesn't have.
- Table: `TableLoadingRows` no longer carries the whole Loader. Its placeholders are drawn with the same shapes and classes, so they look the same, and the wait is still said once after the loader's delay. Table imported alone is about 1 KiB smaller.
- TableActionBar's selected count, Tour's "Step 1 of 3" and LoadMore's "Showing 20 of 134" use tabular digits, so they don't shift sideways as the numbers change.
- Textarea `autoResize`, where the browser can't size a field to its content (Firefox, older Safari): a web font that arrives after the first paint now refits the height. Before, the text rewrapped to more or fewer lines in a field that kept its width, so its height stayed as measured with the fallback font, hiding a line or leaving a spare one.
- TimeZonePicker: a value under a zone's current name, such as "Europe/Kyiv", "Asia/Kolkata", "Asia/Ho_Chi_Minh" or "America/Nuuk", left the field empty in Chrome, because Chrome still lists the older spellings (Kiev, Calcutta, Saigon, Godthab).
  - The list and `timeZoneInfo()` now use the current names, and a value under either spelling shows. What the picker hands back is the current name.
  - Typing the old name still finds the zone. Common abbreviations and big cities that share a zone ("pst", "ist", "wib", "mumbai", "beijing", "nyc") find it too.
- Toast.undo: an action is no longer lost. When a new `toast.undo` with the same `id` replaces an open one, the first one's `commit` now runs. When no Toaster shows the toast (none is mounted, or the page's own Toaster unmounts), its `commit` runs a moment later and a warning appears in development. Before, the action was done only on `pagehide`, or never.
- Tooltip: when its element's label is cut with an ellipsis (a long Button label in a narrow column), the tooltip shows the label in full on its own line over its content. Before, a Button in a Tooltip lost the title that shows its cut label, so the full text couldn't be read. That line is hidden from screen readers, since it is already the element's name, and it isn't added with role="label".
- Tour: Tab and Shift+Tab now go round the panel's own controls. Before, Tab from Next moved focus onto the page, often onto a button hidden under the panel. The tour stays non-modal, so a click on the page still works.
- TreeView: big trees are quicker. A row out of view isn't laid out until it scrolls near (`content-visibility: auto`, holding its row height), which halves the time a tree of 10,000 rows takes to open. A key press or pick now tells only the rows it changes, looks rows up at once rather than through every row, and Up and Down no longer make the page work out its styles.
- VirtualList: past the browser's height limit, Home and End now go straight to the top or bottom. The browser's smooth scroll back up sometimes stopped a pixel short of the top.
- Table: when a TableVirtualBody is swapped for a TableBody that draws every row, the table no longer keeps the virtual body's `aria-rowcount`, so screen readers stop announcing rows that aren't there.

## [14.2.0] - 2026-11-07

### Added

- New apps get a "done" they can check. `serupa-create` now adds `npm run check`: the types, then ESLint with jsx-a11y and `serupa-ds/eslint` (an Image with no `alt` fails), then Stylelint with `serupa-ds/stylelint` (a raw color, spacing or radius fails). The agent skill gets a short "Before you finish" section that says to run it and fix until it passes, Tab through the page once, and look at it in dark mode. `serupa-ds/eslint` no longer reads SkipLink as a plain link, so `<SkipLink />` with no text or `href` passes, as it should.
- Attachment (beta), a file as one compact row: an icon for its kind (PDF, image, spreadsheet, document, slides, archive, code, audio, video or other, from the MIME type or the extension), the name cut in the middle so the extension stays, the kind and size in the locale's units, an upload bar, a failed state with "Try again", and a remove button. With 14 component tokens. `attachmentKind(name, type)` returns the kind on its own.
- Chat (beta), for support chats and AI assistants. `Chat` is a conversation log that stays at the newest message while the reader is there, shows "N new messages" when they've scrolled up, and keeps their place when earlier messages load. `ChatMessage` has an author, avatar, time, own and others' bubbles, "Sending…", "Not sent" with Retry, attachments and a streaming state. `ChatDivider` names the day. `ChatComposer` sends on Enter (Shift+Enter for a new line, input methods respected) and turns Send into Stop while a reply streams. With 13 component tokens.
- NotificationCenter: new `notificationsUnread(count)` label ("Notifications, 2 unread", in all 20 languages) for the button that opens it. The README example and the stories now use it as the button's name and hide the count Badge, so a screen reader no longer hears "Notifications 2". NotificationCenter: "Mark all as read" shows only while one is unread, and "Clear all" only while the list has any, so neither sits there doing nothing. When the one chosen goes away, focus moves to the other button or to the empty line instead of dropping to the page.
- OfflineBanner: `onOnlineChange(online)`, named like every other callback (`value` and `onValueChange`, `open` and `onOpenChange`). OfflineBanner is beta. Deprecated (OfflineBanner): `onChange`. It still works, and is called as `onOnlineChange` is when `onOnlineChange` isn't given. It is removed in 15.0.0: rename `onChange` to `onOnlineChange`.
- List and detail pattern to copy from `src/patterns/ListDetail/`. A list of messages beside the open one on a wide screen, with a Splitter between them that moves by keyboard, and one pane at a time on a phone, where Back returns focus to the message it came from.
- Notifications pattern to copy from `src/patterns/Notifications/`. A bell in the Navbar named with its count ("Notifications, 3 unread") opens the recent ones in a drawer, and an inbox page has a filter, mark as read and mark all as read. Unread is said in words, not only by a dot, the count is announced as it changes, and under "Unread" focus moves to the next one as a read one leaves.
- `npx serupa-agents` points a project's coding agents at the Serupa skill that came with its install. It adds a section to `AGENTS.md` (Codex, Cursor, Copilot and others) saying to read `node_modules/serupa-ds/skills/serupa/SKILL.md` before any UI work, and `@AGENTS.md` to `CLAUDE.md` for Claude Code. It makes either file when it's missing, and running it again changes nothing. The skill read this way always matches the installed release, unlike `npx skills add`, which takes it from `main`. Apps made with `serupa-create` now come with both files.
- A review skill, `skills/serupa-review/SKILL.md`, ships beside the Serupa skill. A project's coding agent uses it to review a change to the app's UI: a widget built by hand where a component exists, a native control in place of one, missing names, errors that don't help, color alone, lost focus, raw values instead of tokens, the wrong feedback for a message, and the words. Findings are grouped Must fix, Should fix and Nice to have, each with the problem, the fix and what happens if it's skipped, and end with a one-line verdict. The section `serupa-agents` adds to AGENTS.md now points at it too.
- Added TimeZonePicker (beta): a Combobox of time zones by city, each with its offset now and its name in the reader's language ("UTC+07:00 · Western Indonesia Time"), the reader's own zone first. Typing finds a city, a zone name, an IANA name or an offset ("+7", "utc-5"), and the value is the IANA name. `timeZoneInfo()` and `allTimeZones()` give the same data for use elsewhere.

### Fixed

- The package no longer ships `dist/js/blocks/` and `dist/js/patterns/` (28 files, about 200 KB), which no export could reach. Blocks and patterns are for copying from the repository, as before. The ones that use state or handlers now start with `"use client";`, so a copy pasted into a Next.js App Router page builds.
- Chart: Escape hides the tooltip of a focused or hovered point, as Tooltip's does, without moving focus. It shows again on the next point or category.
- Chart: the tooltip sits beside its point in right-to-left pages instead of stretching to the right edge, wraps long series names inside its box on narrow charts, and goes above or below the point when neither side has room, rather than over it.
- Checkbox: the fill and border ease only on the box under the pointer or keyboard focus. A box changed from elsewhere, such as every row's box after "select all", changes at once as a native checkbox does. Before, ticking 1,000 boxes started 2,000 transitions in one frame: about 3.9 seconds on a mid-range phone, now about 0.9. Fixed (Table): a body row's background eases only while the pointer is over the table body. "Select all" in the header, or a selection set from script, now repaints every row at once instead of starting a transition per row. The audit measured select all on a 1,000-row table at 4x CPU slowdown at about 5.1 seconds, and about 2.3 with these transitions off.
- DetailPage pattern: a delete that fails, whether `onDelete` rejects or throws, keeps the dialog open and says "Couldn't delete … Try again." in an alert, with focus kept on the button and no unhandled rejection.
- DetailPage pattern: Undo toasts still open when the project is deleted close without calling `onRemoveTask` after `onDelete`.
- DetailPage pattern: the delete dialog counts the tasks still there, says "1 task", and leaves tasks out when there are none.
- DetailPage pattern: a saved name or description is trimmed.
- DetailPage pattern: Created shows the date in the reader's locale, such as "14 September 2026", and keeps the ISO date in `dateTime`.
- Fab: a Fab in a corner rises above an OfflineBanner or the toasts at its edge while they show, instead of being hidden under them even when focused, and the page keeps room for both when it scrolls to a field. A Toaster puts the room its toasts take in `--dk-toaster-space-<position>` on the root for this.
- FileUpload: choosing a file it refuses a second time (the same wrong type again) now puts a new alert in, so a screen reader says it again. Before, the words didn't change, so nothing was said.
- List and detail pattern: dates read in the reader's locale, such as "6 Nov 2026" in the list and "6 November 2026" on the open message, instead of "2026-11-06", and keep the ISO day in `dateTime`.
- Meter: a label with a word longer than the line ("Datenschutzgrundverordnungskonformitätsprüfung") wraps inside the meter, as Progress's does, instead of running out of it and making a narrow page scroll sideways.
- `serupa-migrate` no longer says only "Nothing to change." to a 13.x project that 14.0.0 breaks. With `--from 13` it now lists, as file:line to check by hand, the files that use the mask and gradient classes that moved to `utilities-extra.css` (skipping a file that already imports it), and any `moreResults` label or `.dk-combobox__more` rule, which 14.0.0 removed. `--list --from 13` shows both. Every run ends by pointing at the Upgrading page and the changelog's Breaking entries for what a script can't find.
- Four common mistakes now warn once in development, as Tabs already does for a value that matches no tab. Production builds don't change.
  - Select: a controlled `value` that matches none of its options (`select-value`). The `<select>` shows its first option then, and a form sends that, while the app holds the value it passed.
  - Combobox: two options with the same value (`combobox-duplicate-value`). Picking the second one showed the first one's label and marked both as selected.
  - Calendar, DatePicker and DateRangePicker: a date string that isn't a real `yyyy-mm-dd` day, such as `"tomorrow"`, `"2026-13-01"` or `"2026-02-31"` (`date-string`). The field showed no date and said nothing.
  - NumberInput: `min` above `max` (`number-range`), which no value fits.
- Notifications pattern: on the All view, Mark as read puts focus on the next unread one's button, or the heading when none are left, instead of dropping it to the top of the page. Mark all as read puts focus on the heading as it turns disabled.
- NumberInput with `formatOptions={{ style: 'percent' }}` and no `step`: tabbing through the field no longer turns 15% into 0%, typing 15 gives 0.15 instead of 0, and ArrowUp moves one percent instead of jumping to 100%. A percent keeps the decimals its format shows (12.5% with `maximumFractionDigits: 1` is 0.125).
- NumberInput: with minorUnits and a currency that has no minor digits (JPY, KRW), a typed fraction now reaches onValueChange and the form rounded to a whole unit, as the field shows it: 2.50 is ¥3 and 3, not 2.5.
- OfflineBanner: two fixed banners at the same edge shown at once (one in a layout, one in a page) no longer leave padding on `<body>` after both go. The page gets the larger room while either shows, and its own padding back after the last one.
- Popover: opened from the keyboard inside a shadow root, Firefox now shows the focus ring where focus lands (the panel, or a sheet's inside ring).
- Serupa-purge no longer keeps every block's and pattern's utility classes in a project's CSS. The build counted the classes in `src/blocks/` and `src/patterns/` as ones the components put on elements themselves, so `components.json` listed about 125 classes under `runtimeUtilities` and every purged stylesheet carried them. Now it lists only what the components use (22 classes, such as `sr-only`). A project that copied a block or pattern keeps its classes, since they're in the project's own files. The sign-in starter page drops from 33.0 to 32.1 KiB gzipped.
- SaveStatus reads focus in its own shadow root, so Try again pressed from the keyboard keeps focus in the status inside a web component too, also in browsers that leave focus on the retry button for a moment as it goes inert.
- SaveStatus: a status that comes back while it is still fading out (saving, then saved, then saving again within a moment) now turns back from where its fade had got to. Before, its face was moved in the page, which started its fade over from nothing, and the label blinked out for a few frames.
- Table: a "Select all" checkbox next to a sortable header keeps a small gap before the sort button, so each one has a 24px target that doesn't touch the other (WCAG 2.5.8). Before, the sort button started right at the checkbox's edge.
- Tabs: in Firefox, an overflowing tab list no longer eases its edge fade in on the first frame; TabList's own scroll to the selected tab as it mounts no longer counts as the list being scrolled.
- Toast: a Toaster on the same edge as a shown OfflineBanner stacks its toasts above the bar instead of on it, and goes back to its place when the bar goes.
- Tour works inside a shadow root. A step's `target` selector is looked up in the tour's own shadow root, so the step points at its element and rings it instead of sitting in the middle of the screen, and when the tour ends focus goes back to the button that opened it, not to the shadow host.
- VirtualList (and the lists built on it): PageUp and PageDown move a screen at once. With rows of mixed heights, the browser's smooth scroll was thrown back by the rows it measured on the way, so the first PageUp after End moved one row instead of a screen.

## [14.1.0] - 2026-11-03

### Added

- **Added: Chart (beta, CH2).** A line or bar chart of up to eight series over the same categories, drawn as SVG at its box's width. The plot is a group with a summary a screen reader hears first (the kind, the series, each one's lowest and highest value); every point is one tab stop away, named with its series, category and value, with arrow keys along and across series (mirrored right to left), and its values in a tooltip. Each series has its own marker shape or bar pattern as well as its chart color, and "Show as table" shows the same numbers as a sortable Table. The line draws in and the bars grow once, unless motion is reduced. Missing values leave a gap; `formatValue` sets how a value is written everywhere.

### Fixed

- Pagination's page buttons and AvatarGroup's "+N" are named in the digits they show: "Page ١٠" and "٣ more" in ar-EG, not "Page 10" and "3 more", so the name holds the visible text (WCAG 2.5.3). A pageLabel or moreLabel keeps its other numbers.
- ErrorSummary: takes focus again when a later failed submit changes what an error says, not only which fields have errors. A sign-in whose "Enter your password" became "The email or password is not right" kept focus in the password field, and a screen reader heard nothing.
- Navbar (sticky): in Safari, a field focused inside a shadow root now scrolls into view. Safari left it below the window. The page now brings it up, clear of the bar.
- OfflineBanner: with a sticky Navbar, a top bar now sits just below it instead of over its brand, links, actions and Menu button, which a tap or a Tab couldn't reach while offline. The page's room and scroll padding count both bars.
- OfflineBanner: in Safari, a field Tab moves to no longer stays under the bar. Safari doesn't use scroll-padding when it scrolls a focused field into view, so after its scroll the page moves the field clear of the bar (and of a sticky Navbar above a top bar).
- OfflineBanner: a top bar adds its room to the start of the page, as a bottom bar does at the end, so the first fields aren't hidden under it at the top of the page. With a sticky Navbar, which already holds that edge, nothing is added.
- PhoneInput and parsePhone: a pasted `tel:` link reads as its number (`tel:+4930123456` is +49 30 123456, not +49 4930123456), and an extension at the end ("ext. 12", "x12", "#12", "Durchwahl 12", ";ext=12") is left off instead of being joined onto the number and marking it complete.
- Table: with `stickyHeader`, a link row's checkbox and buttons scrolled under the header stay under it in Safari too, instead of painting over the header's own checkbox.
- VirtualList (and a virtual Table): End goes to the last row and keeps it at the bottom while the rows on the way are measured. In Safari it used to stop partway, when those rows turned out taller than the guess.
- Combobox: in Safari, an opened list draws all the options in view at once, not just the first few until the next frame.
- VirtualList (and the lists built on it): Home goes back to the first row in one press after End, as End reaches the last. With rows of mixed heights, the rows measured on the way up moved the top it aimed for, and it stopped about a dozen rows short.
- VirtualList: a row Tab reaches stays in view in Firefox. The list now scrolls the focused row into view itself and keeps it there while the rows on the way are measured, instead of leaving it to the browser's scroll, which used the guessed heights.

## [14.0.0] - 2026-11-03

### Added

- `useSteps`, a hook for a form split into steps that goes with Stepper. Before each step forward it runs your check, sync or async; a step that fails stays open and the Stepper marks it with an error. Going back needs no check. Focus moves to each step's heading as it opens. Every step stays rendered with the others hidden, so nothing typed is lost on the way back. See the Stepper guide.
- `Illustration`, a small line drawing for empty states: `empty`, `search`, `error`, `offline`, `no-access` and `success`, in three sizes. It's drawn from the theme's colors, with outlines and accent at 3:1 in all six themes, and recolors through `--illustration-line`, `--illustration-fill` and `--illustration-accent`. Hidden from screen readers unless you give it a `label`. Pass it to EmptyState's `icon`.
- **`serupa-brand`, a theme from your brand color.** `npx serupa-brand acme "#0f766e" -o acme-theme.css` makes the brand's shades (50 to 950, in OKLCH, the color among them) and a light and a dark theme whose brand aliases pass the same contrast as the shipped themes, 7:1 for more contrast too. Load it after `tokens.css` and set `data-theme="acme-light"`, or `data-brand="acme"` with `data-mode`. `--corners sharp` or `round` sets the radius roles. A color no shade of which can pass is refused, with the reason.
- **theme.js takes your own brands.** Name them on the page, `<html data-brands="acme">`, and `data-brand="acme"` and `Serupa.theme.set({ brand: 'acme' })` work; `ThemeBrand` takes any string too.
- File sizes now step by 1000, not 1024, in `formatFileSize`, FileUpload and FormattedNumber's `format="bytes"`: 1,500,000 bytes is "1.5 MB", as macOS, iOS and Android show it and as the names kB, MB and GB mean. A size that was a whole number of 1024s now reads a little higher: a `maxSize` of `5 * 1024 * 1024` reads "5.2 MB", so write `5_000_000` to keep "5 MB" in the hint and the refusal. Which files FileUpload accepts is unchanged, since `maxSize` is still compared in bytes. `formatFileSize` without a locale also writes kilobytes as "kB", the same as with a locale.
- `Sparkline`, a small inline trend line for a sentence, a table cell or a stat card, with a dot on the latest value and an optional `area`. Screen readers hear it as an image named by `label` and its first, last, low and high numbers, in the provider's number format (`format` takes Intl.NumberFormat options). Those words are a new label, `sparklineSummary`, in all 20 language packs. `min` and `max` put several on one scale. It draws in chart series 1, at 3:1 in all six themes.
- Chart colors, in every theme. `chart-1` to `chart-8` for the series, each 3:1 on the page and on a raised card, alternating darker and lighter so neighbours are 1.7:1 apart at least; `chart-seq-1` to `chart-seq-5`, a sequential ramp; `chart-div-1` to `chart-div-7`, a diverging one around `chart-div-4`; and `chart-grid`, `chart-axis`, `chart-label` and `chart-gap`, the page color drawn between bars and slices that touch, so each has 3:1 against it. In forced colors they take the user's colors. They make no utility classes: read them as variables (`fill: var(--chart-1)`). The Colors foundation shows them.
- Added CodeBlock: shows code to read or copy, with a title or language, a copy button, line numbers from any start, marked lines and optional wrapping. When the code scrolls sideways the block takes focus and a name, so keyboard users can scroll it too.
- An email-safe kit in `dist/email/` (`serupa-ds/email/…`): each brand's colors, type and spacing as email classes in hex and px, with the dark theme under `prefers-color-scheme`, a starting email with the styles already inline, and `tokens.json` for template languages and email builders.
- FileUpload shows each file's upload: `fileStatus` returns `{ state: "uploading" | "done" | "error", progress?, message? }` for a file, which shows a progress bar named by the file, "Complete", or a failure message with a "Try again" button (`onRetry`). Screen readers hear a file finish or fail. `thumbnails` shows a picture of each image file in place of its type icon. A new label, `fileError`, in every language pack.
- New `serupa-ds/purge`: `serupa-purge` inside the build. Add `serupaPurge()` to Vite's plugins (or `serupaPurgePostcss()` to `postcss.config.mjs` for Next.js and webpack) and keep importing `bundle.css`: the production build ships the component styles and only the utility classes your code uses, as the command does, and the dev server keeps every class. Both take `content`, `keep` and `components`, and trim only Serupa's stylesheets (`utilities-extra.css` too). Getting started now shows this as the way to ship. `serupa-purge` also trims the rules inside `@starting-style` now: with `--components`, the entry animations of components the sources never name were kept.
- Combobox: as the list narrows, the typed text is marked in each option's label, the way it was matched (ignoring case, accents and width: "lod" marks "Łód" in "Łódź"), with Highlight's underline. Not with a `filter` function or `loadOptions`, whose matches may be on something else.
- Combobox: `inputValue` and `defaultInputValue` let an app own or seed the text in the field, as `value` and `defaultValue` do for the pick. `onInputChange` now hears every change to the text, not only typing: Escape, leaving the field and a new `value` putting a label back call it too, so a controlled field stays in step.
- Combobox: `open`, `defaultOpen` and `onOpenChange(open, { reason })`, as Menu, Popover and the other overlays have. The reason is `'trigger'` (typing, the arrow keys, a click or the chevron), `'escape'`, `'blur'`, `'select'` or `'api'` (a form reset), so an app can keep the list open, shut it, or open it from elsewhere.
- Table: `TableVirtualBody` (beta), a `<tbody>` that draws only the rows in view of the Table's scrolling frame, so a table of 10,000 rows scrolls as quickly as one of 20. Use it in place of `TableBody` with `count` and `renderRow(index)`, and give the frame a height. Drawn rows get `aria-rowindex` and the table `aria-rowcount`, a focused row stays drawn when it scrolls away, and `striped` shades the same rows as a `TableBody`. It shares the windowing behind VirtualList and Combobox.
- Combobox: options can be grouped under headings with `{ label, options, disabled? }`, as Select's `optgroup`. Each group is a `role="group"` named after its heading, the arrows run through every group, typing hides a heading once none of its options match, and a disabled group turns off every option in it. Long grouped lists are still drawn only in view. New type `ComboboxOptionGroup`.
- Combobox: `onCreate` lets people add an option that isn't listed. While the typed text isn't an option's label, the list ends with 'Add “text”' (the new `createOption` label, in every language). Picking it calls `onCreate(text)`, and the value it returns is picked, or added as a tag with `multiple`.
- `useUnsavedChanges(unsaved)`: Dialog's "Discard changes?" question for a form or page that isn't in a Dialog. While there are changes, leaving the page asks the browser's question, and `await confirm()` asks "Discard changes?" before the app moves away (true on Discard). Render the `dialog` it returns in the form.
- Outlined icons: `serupa-ds/icons/outlined` has every Material Symbol under the same export names, drawn outlined. Use one for an unselected state beside the filled one (`icon={current ? HomeFilled : Home}`). An outlined icon is named `"<name>:outlined"`, so registering it doesn't replace the filled one; an icon with no outlined drawing is the filled one. Names and the components' own icons stay filled, so nothing a project already ships changes.
- Icon: a size scale and weights. `size="xs"` to `"xl"` (14, 16, 20, 24 and 40px) are the new `icon-size-*` tokens, and `weight="semibold"` or `"bold"` thickens a Material Symbol to go with semibold or bold text, by the new `icon-weight-*` tokens. The default stays 24px at weight 400, so nothing changes until you use them.
- Tour, a guided walk through a page. Each step is a small non-modal dialog beside the element it explains (a selector, an element or a ref), which gets a ring, with Back, Next and Done; a step with no element sits in the middle of the screen. New labels `tourBack`, `tourNext` and `tourDone` in every label pack.
- Logo, the product's logo at a set height (24, 32 or 40px). `darkSrc` is shown in dark themes, and `markSrc` / `markDarkSrc` is a small mark, shown with `variant="mark"`, or with `variant="auto"` below a breakpoint (768px by default). The browser fetches only the version it shows.
- Language packs as entries: `import { labels, locale } from "serupa-ds/labels/id"`, then `<SerupaProvider locale={locale} labels={labels}>`. An app loads only the languages it imports. Packs ship for English, Indonesian, German, Spanish, French, Portuguese, Japanese, Russian, Chinese, Korean, Italian, Arabic, Turkish, Hindi, Vietnamese, Dutch, Polish, Ukrainian, Swedish and Malay.
- Tokens for native apps in `dist/native/`: `SerupaTokens.swift` for SwiftUI, `SerupaTokens.kt` for Jetpack Compose, and Android resources with each brand's light and dark colors. They carry the colors, spacing, radii, border widths, sizes, font sizes, opacities and durations.
- Added OfflineBanner: put one in the app's layout and it says "You're offline" when the connection drops and "Back online" when it comes back, in a bar at the bottom or top of the screen (or inline) and once each to screen readers. It follows the browser, or your own `online` when your requests know better; children add what still works, and `onChange` runs on each change.
- Popover: `sheet="mobile"` shows it under 640px as a sheet along the foot of the screen, the screen's width, with rounded top corners; it rises from below and follows the screen while open. `sheet` makes it a sheet everywhere. It stays the same non-modal dialog, with the same keys and focus. Two tokens size it: `--popover-sheet-radius` and `--popover-sheet-gap`.
- `serupa-create` starts a new app with Serupa set up. `npx --package=github:diki-stwn/serupa-ds#v<version> serupa-create my-app` makes a React, Vite and TypeScript app that installs the same release, loads the stylesheets in order, runs `theme.js` first in the page so there's no flash of the wrong theme, has a skip link, a main landmark and a theme switch, and trims the CSS in `npm run build`. `--brand violet` or `--brand emerald` picks the brand.
- `npx serupa-migrate`, which makes a major's renames in a project's code: IconButton's `noTitle` and Table's `captionHidden` for 13.0.0, RadioGroup's `onChange`, Badge's `size`, `bundle.js` and `CommonIconName` for the majors before. Without `--write` it only says what it would change; `--from 12` runs the changes after 12.x; what it can't change on its own (a prop in a props object, a removed ripple token) it lists by file and line. It needs nothing installed.
- Docs: an Upgrading page with every breaking change of each major and what to do instead, the next major's first, made from the changelog and the changesets. Each major starts as an RFC in `docs/rfcs/`, open for comments until the release.
- `serupa-usage` shows how a product uses Serupa. `npx serupa-usage src` lists each component it renders, how often, in how many files and with which props, the components it never uses, and the plain elements (`<button>`, `<input>`, `<a>`…) it writes where a component would do. `--json` prints the same numbers for a dashboard.
- **theme.js crossfades a theme switch.** After the first paint, `Serupa.theme.set()`, `reset()` and a change of the system's light or dark setting crossfade the whole page to the new theme in one View Transition (type `serupa-theme`), where the browser has them, instead of every color snapping at once. The first paint, reduced motion and browsers without View Transitions switch at once as before. With a transition, the new `data-theme` is set, and `onChange` called, when the transition takes its "after" picture, a frame later.
- Token roles for corners, shadows and spacing. `radius-inner`, `radius-control`, `radius-surface`, `radius-container` and `radius-pill` name what a corner belongs to; `elevation-rest`, `elevation-part`, `elevation-raised`, `elevation-overlay` and `elevation-modal` name a level of elevation, and follow `data-shadow` like the shadows they name; `space-inline`, `space-related`, `space-content`, `space-surface` and `space-section` name five spacing steps by what they space. Each component's own radius and shadow tokens now default to a role, at the same value as before, so setting a role on the page (`--radius-control: 0.5rem`) changes every component that uses it.

### Changed

- Every optional prop now takes `undefined` (`size?: ButtonSize | undefined`), so a project with `exactOptionalPropertyTypes` on can pass a prop through (`size={props.size}`) or switch one off (`disabled={busy || undefined}`), as it can with React's DOM props. Without that setting nothing changes: an optional prop already took undefined there.
- **Breaking.** Changed: masks and gradients move out of `bundle.css` and `utilities.css` into their own file, `serupa-ds/utilities-extra.css` (`dist/utilities-extra.css`). They were a quarter of the utility rules (about 530 KB of `bundle.css`'s 1.76 MB) and few pages use them, so a page that doesn't loads 30% less CSS before any trimming. The classes that moved: `mask-*`, `bg-linear-*`, `bg-radial*`, `bg-conic*`, and the gradient stops `from-*`, `via-*` and `to-*`, with their negative versions. Every class still does what it did. **Migration:** search your sources for `mask-`, `bg-linear`, `bg-radial`, `bg-conic`, `from-`, `via-` and `to-`. If any appear, import the extra file after the bundle: `import 'serupa-ds/bundle.css'` then `import 'serupa-ds/utilities-extra.css'` (on a plain page, `<link rel="stylesheet" href="dist/utilities-extra.css">` after `bundle.css`). To trim it, run `serupa-purge` a second time with `--css node_modules/serupa-ds/dist/utilities-extra.css`. If none appear, there is nothing to do.
- Combobox draws only the option rows in view, as VirtualList does, instead of the first 100 with a "Keep typing to narrow N more" line. Scrolling and the arrow and Page keys now reach every match in a long list, and the highlighted option is always drawn. **Migration:** the `moreResults` label is gone, since nothing shows it. Remove `moreResults` from any labels object you pass to `<SerupaProvider labels>` (TypeScript flags it as an unknown property). If you styled `.dk-combobox__more`, remove that rule too. The list's popup is now a flex column whose `.dk-combobox__listbox` scrolls, so a style that set `overflow` or `max-height` on `.dk-combobox__popup` to change the scrolling should move to the listbox; `--combobox-listbox-max-height` still sets the height.

### Fixed

- HoverCard: its trigger points at the card with `interestfor`, so where the browser has interest invokers (Chrome 142+, including Android), a long press on a touch screen opens the card. A tap outside or Escape closes it. With a mouse or the keyboard nothing changes.
- AnnouncePage: given a heading inside a shadow root, it no longer says the title again when the focused heading already says it. It read `document.activeElement`, which is the shadow host there, so it took the heading as not focused.
- ButtonGroup: a button whose label is longer than the group's container is cut with an ellipsis and shows the whole label as its title, as a lone Button does, instead of running out of the container and making a narrow page scroll sideways. The group is now never wider than its container.
- Button: the package loads under Preact (`preact/compat`). Button imported React 19's `useFormStatus` by name, which Preact doesn't have, so importing `serupa-ds` failed there; it now reads it if it's there, and a submit button there is only loading when you set `loading`.
- CodeBlock with `lineNumbers`: code selected and copied by hand keeps its blank lines. Each line was a grid for its number, and a line holding only a line break dropped out of the copied text. The number now hangs in the line's start padding, so it looks the same, and a wrapped line's rest still lines up under the code.
- Dialog: inside a shadow root, focus goes back to the button that opened it when the dialog is taken off the page while open. Before, it went to nothing, because Dialog kept `document.activeElement`, which is the shadow host there.
- Drawer: inside a shadow root, focus goes back to the button that opened it when the drawer is taken off the page while open, and a non-modal drawer closed with focus inside it (Escape, the ×) gives focus back too. Before, focus went to nothing, because Drawer read `document.activeElement`, which is the shadow host there.
- The tokens are written in the W3C Design Tokens format in the repository (`tokens/serupa.tokens.json`, ADR-0014), and `tokens.json` is made from it. What ships is unchanged, apart from the order of two keys in `focus-ring-width` in `tokens.json`.
- Email kit: the button keeps its padding in Outlook for Windows, which ignores padding on a link; `serupa-button-cell` now carries it as `mso-padding-alt`. Each callout has an `-rtl` class (`serupa-callout-info-rtl`, …) with its accent bar on the right, for right-to-left emails.
- Serupa-purge: `--components` (and `components: true` in the purge plugins) kept 45 components' styles whenever the sources had the word `id` or `en` in them (`id="save"`, `lang="en"`), because every component's label sets are named `en` and `id`. A name more than one component exports no longer marks any of them used, so a Button-only app is about 52 KB again instead of 237 KB.
- Combobox, VirtualList: a long list that opens with a picked option far down now shows that option and its neighbours, and the arrows step from it. Rows measured while the list was still growing in were counted a little short, which put the drawn rows about 200 away from the option. A row brought into view at the bottom edge also stays there whole when the rows around it turn out taller or shorter than guessed.
- TableVirtualBody: printing now prints every row, up to the first 5,000, instead of only the rows drawn in view.
- Combobox, VirtualList: ArrowUp from the first option of a long list with labels of different heights now wraps to the last option scrolled fully into view. It used to stop 2 to 11px short of the end, with the last option's bottom cut off.
- Tooltip: its element points at it with `interestfor`, so where the browser has interest invokers (Chrome 142+, including Android), a long press on a touch screen shows the tooltip. With a mouse or the keyboard nothing changes.
- Combobox with `loadOptions`: Enter or leaving the field before the answer arrives no longer empties the field. The request goes at once, and the answer picks the option as a list that was already there would. With `onCreate`, an answer with no match highlights the 'Add "text"' row, so screen readers say what Enter will do.
- Combobox with `loadOptions`: leaving the field while an answer is pending closes the list at once, so its "Loading…" popup no longer sits over the next field. The answer still decides the pick, as before.
- An Icon inline in running text no longer makes the line taller. It's centred on the text (`vertical-align: middle`) instead of sitting on the baseline, so each size step stays inside its text's line height (xs with text-xs, sm with text-sm, md with text-base). Icons in a flex row are unchanged.
- Navbar `sticky`: focusing a field inside a shadow root no longer scrolls the page away from it. The bar's Safari fix for a field left under it measured the shadow root's host, which the focus event names there, instead of the field.
- OfflineBanner: a field the keyboard moves to no longer hides under the fixed bar (WCAG 2.4.11). While the bar shows, the page's scroll padding on that edge follows the bar's height, so a focused field scrolls into view clear of it, and a bottom bar adds its height to the end of the page so the last field can scroll clear too. Everything is put back when the bar goes.
- OfflineBanner: the room a fixed bar keeps clear for the focused field is measured where the bar comes to rest, not partway through its slide-in, and its gap is read in pixels. The room came out about 15px short, so a field could still end partly under the bar.
- Popover with `sheet`: a focused sheet draws its focus ring inside its edges. It meets the screen's sides and foot, where an outside ring was cut off on three sides.
- `serupa-purge` removes CSS comments with a single scan instead of a regular expression. On a stylesheet with many unclosed `/*`, the regular expression took time that grew with the square of the file's length. The output is unchanged, and an unclosed comment is still left as it is.
- Rating: every star is a target at least 24px from the next, centre to centre (WCAG 2.2 target size, 2.5.8). At `sm` the gap between stars opens from 2px to 4px, and md or lg stars shrinking to fit a narrow box stop at 22px instead of 20px. A press between two stars now picks the nearer one instead of nothing. With `allowHalf`, a press anywhere on a star picks the half or the whole by where it lands, instead of each half being its own 12px target; the keys and screen readers still reach every half.
- Stepper: going to a step no longer takes focus back from a field the app's `onStepClick` moved it to; it puts focus on the new current step only when focus fell to the page. Inside a shadow root, it now reads focus there instead of `document.activeElement`, which is the shadow host.
- TableActionBar: inside a shadow root, Clear (or an action that empties the selection) with focus in the bar moves focus to the table's "Select all", as on the page. Before, focus fell to the body, because the bar read `document.activeElement`, which is the shadow host there.
- Theme.js: switches in a row (`Serupa.theme.set()` called several times at once) end on the last theme, with `onChange` hearing each theme once and no "Transition was skipped" errors in the console. A switch made during the app's own View Transition is at once, so it doesn't cut the app's transition short. Foundations › Themes now says when `data-theme` changes with a crossfade (a frame after `set()`, which returns the new theme at once).
- `design-tokens/tokens.schema.json`: a JSON Schema for the W3C token files, so an editor can check a token file as it's written (map it to `*.tokens.json` in `json.schemas`).
- Tour: opened again, a tour without a controlled `step` starts over at `defaultStep` instead of carrying on at the step where it was closed, so a "Take the tour" button shows it from the start.

## [13.0.0] - 2026-11-01

### Added

- Tokens: `data-shadow="brand"` on any element tints the box shadows (`--shadow-2xs` to `--shadow-2xl`) with a deep shade of the brand color, at the same opacity, using CSS relative color syntax. `data-shadow="neutral"` puts the black back for a section. Shadows without the attribute are unchanged.
- Button: a primary button given its own `--button-primary-bg` and no `--button-primary-bg-hover` now gets a hover color worked out from its background, with CSS relative color syntax: a step darker in light themes and lighter in dark ones, in the same hue. Before, it hovered in the theme's brand color. A hover color you set, and buttons with no background of their own, are unchanged.
- `dist/debug.js` now checks contrast too. It tests the color pairs Serupa draws (text on each surface, button text, field borders, the focus ring) against WCAG 2.2 where they appear on the page, so a color token your app overrides can't quietly fail. When it turns on, the console lists the pairs that fail on the page. The panel adds the ones that fail on the component you point at, from a token set on it or around it. `Serupa.debug.contrast(el)` returns every pair with its ratio.
- More contrast now raises the brand color too, in each brand's own hue: under `data-contrast="more"` (or the system's more-contrast setting), `primary` takes brand 800 in light themes and brand 300 in dark, `primary-hover` brand 900 / 200, and `focus-ring` brand 700 / 300. Links, secondary button labels and the text on a primary fill reach 7:1 in all six themes, from `data-theme`, from the `data-brand` / `data-mode` axes and in nested brand sections. A `contrastMore` in tokens.json can now hold a value per theme, which the token build writes as an internal `--dk-more-*` token beside each theme's colors.
- **Changed:** `data-contrast="more"` (and `prefers-contrast: more`) now raises the status colors. `success-text`, `warning-text`, `danger-text` and `info-text` move to hue-900 in light themes and hue-200 in dark ones. That gives 7:1 on `surface`, `surface-raised` and the status's own subtle fill, so error messages and alert text meet WCAG AAA like body text. The `success`, `warning` and `info` icon colors move to hue-700 (info sky-800) in light and hue-300 in dark. `danger` keeps its fill, because white `on-danger` text sits on it. Normal contrast doesn't change. Brand-colored text and subtle badge labels are not raised yet.
- `dist/debug.js` (`serupa-ds/debug.js`), an opt-in debug overlay. Load it on a page and add `?serupa-debug` to the address: every Serupa component gets a dashed outline, and pointing at one shows its name, its variant and size classes, its state (`data-state`, `aria-expanded`, disabled and the like), its size in px, and the component tokens that have a value on it, so an override your app sets shows up. It stays on for the tab until Escape or `Serupa.debug.off()`. `Serupa.debug.inspect(element)` returns the same as an object. It is standalone and not part of `serupa.iife.js` or the ES modules, so nothing else pays for it.
- `serupa-ds/eslint`, an ESLint flat-config object that tells eslint-plugin-jsx-a11y (and its fork eslint-plugin-jsx-a11y-x) what each component renders, so a project's lint checks `<Image>`, `<Link>` and `<IconButton>` as it checks `img`, `a` and `button`. Add it after the plugin's config in `eslint.config.js`. Getting started shows how, and how to use the same settings with Oxlint.
- The `field-readonly` color token, the background of read-only and disabled form fields (`zinc-50` in light, `zinc-900` in dark). Input, Textarea, PinInput and Select use it by default for `--input-bg-readonly`, `--textarea-bg-readonly`, `--pin-input-bg-readonly` and `--select-bg-disabled` (was `surface-muted`). Light themes look the same. In dark, now that `field` is `zinc-800`, a read-only field sits a step flatter than an editable one instead of matching it.
- New `data-type-scale="fluid"` theme axis: the heading sizes (`text-2xl` to `text-9xl`, and the `type-*` styles that use them) scale with the window, from 70% of their size on a 320px phone to their full size at 1280px. Body sizes don't change, browser zoom still enlarges the headings (at least double by 300%, since zooming also narrows the window), and `data-type-scale="fixed"` puts the fixed sizes back for one section. The `type-*` classes from `type-2xl` up now read their size from the matching `--text-*` token, so a theme that changes `--text-3xl` changes `type-heading-1` too.
- Inter is now split by script. `tokens.css` points at `fonts/InterVariable-latin.woff2`, `-latin-ext`, `-cyrillic`, `-cyrillic-ext`, `-greek`, `-greek-ext`, `-vietnamese` and `-symbols` (and the same for italic), each with its `unicode-range`. A page downloads only the scripts its text uses, so an English page fetches 103 KiB of upright Inter instead of 344. Every weight, feature and glyph is still there. One thing changes: a word that mixes letters from two files, such as Polish "Łódź" (Ł and ź are in latin-ext, ó and d in latin), loses the kerning between those letters, because a font only kerns its own glyphs. Google Fonts' Inter works the same way. On Linux with font hinting on, such a mixed line can also come out a pixel wider or narrower, because the hinter measures each file on its own. If you preload the font, point the preload at the subset your page uses:

  ```html
  <link rel="preload" href="fonts/InterVariable-latin.woff2" as="font" type="font/woff2" crossorigin>
  ```

  A preload of `fonts/InterVariable.woff2` still works, but `tokens.css` no longer uses that file, so the browser downloads it for nothing. The whole-font files still ship, for a page that writes its own `@font-face`.
- HoverCard, a preview of what a link points to (a person, a page, a record), shown when the pointer rests on the link or keyboard focus stays on it. Unlike a Tooltip it may hold links and buttons: the pointer can move onto it, and Tab goes from the link into it. It opens after 500ms (`openDelay`) and closes 300ms after the pointer and focus leave both (`closeDelay`); Escape closes it and, from inside, returns focus to the link. It fades and grows in like Popover, with ten component tokens. A touch screen has no hover, so it never opens there: the link goes to its page.
- IconButton: `noTitle` is now `hideTitle`, named in the positive like every other boolean. `noTitle` still works, with a development warning (`icon-button-no-title`), until the next major version.
- An icon drawn by name (`<Icon name="rocket_launch" />`) that isn't one of the components' own now downloads only the part of the Material Symbols that holds it, about 86 KB (9 to 20 KB gzipped), instead of the whole 2.7 MB set. The set is cut into 32 parts in name order, and a page downloads only the parts its names are in. Nothing changes in how you write it, and `serupa-ds/icons` still exports every icon. On a plain page, `serupa-icons.iife.js` is still one file.
- Text no longer jumps when Inter loads. `--font-sans` is now `Inter, "Inter Fallback", ui-sans-serif, system-ui, sans-serif`, and `tokens.css` defines "Inter Fallback" as Arial (or Helvetica, Liberation Sans, Arimo, whichever the device has), sized with `size-adjust` so a line of English is within about 1% of its width in Inter, and with Inter's ascent and descent. Until Inter arrives (`font-display: swap`), text draws in that font. When Inter swaps in, lines keep almost the same width and height, so the page below them doesn't move. It covers the latin range only, so other scripts fall back to the system font as before. Nothing changes once Inter has loaded.
- Menus, popovers, combobox lists and the date and time pickers no longer animate when the keyboard opens or closes them. Opened by Enter, Space or an arrow key, they are there in the first frame, and closed by Escape they are gone in the same frame. A pointer or a tap keeps the fade and scale. This covers Menu (its submenus and ContextMenu too), Popover, Combobox, DatePicker, DateRangePicker and TimePicker. Nothing to change in your code.
- Menu: the type declarations keep MenuItem's internal props type with Menu, instead of in the shared chunk where it clashed with a SidebarItem type of the same name.
- Dialog, Drawer, DatePicker, DateRangePicker, TimePicker and TreeView's items with children now carry `data-state="open"` or `"closed"`, like Accordion, Combobox, Menu, Navbar, Popover, Sidebar and Tooltip already did, so one selector styles every open overlay. ADR 0012 lists the `data-state` values every component uses.
- New CommandPalette (beta): a ⌘K (Ctrl+K) search over the app's commands and pages in a dialog. Typing filters the list, ignoring case and accents, best matches first; the arrows move through it and Enter runs a command's `onSelect` or goes to its `href`. Commands can have groups, keywords, icons and shown shortcuts. It is a combobox over a listbox, says how many match once typing stops, and reads 4.5:1 in all six themes.
- New VirtualList (beta): a List of any length that draws only the rows in view, plus a few either side. Rows are ListItems, measured once drawn, so rows of different heights work; the scroll stays still when rows above the view turn out taller or shorter. Each drawn row has `aria-posinset` and `aria-setsize`, the list scrolls from the keyboard, and the row with focus stays drawn while scrolled away. Its windowing (`useVirtual`, internal for now) is shared, so Combobox and Table can use it next.
- Dialog: `unsaved`. While there are changes that would be lost, Escape, the ×, the backdrop or the browser closing it first ask "Discard changes?" in a small alert dialog (Keep editing focused); `onOpenChange(false)` comes only after Discard. Leaving the page while it's open asks too (`beforeunload`). The words are new labels (`discardTitle`, `discardDescription`, `discard`, `keepEditing`), in English and Indonesian.
- FileUpload: pasting files (Ctrl+V, ⌘V) while focus is on its choose button or a remove button adds them, checked like dropped files, so a copied screenshot can be added from the keyboard alone. A paste with no files does nothing; `readOnly` and `disabled` ignore it.
- Drawer: new `unsaved` prop. With it, Escape, the ×, the backdrop, a swipe or the browser closing the drawer first ask "Discard changes?" (Keep editing or Discard), like Dialog's, and leaving the page asks too. `onOpenChange(false)` comes only after Discard.
- Navbar: a `sticky` bar now lifts once the page scrolls under it. A shadow fades in over the first bar height of scroll, driven by the scroll itself (a scroll-driven animation) rather than a timer, so it follows the page exactly and never runs on its own. Set `--navbar-shadow-scrolled` to change it (default `shadow-md`), or `none` to keep the flat bar. Where scroll-driven animations aren't supported (Firefox), the bar keeps its line alone, as before.
- NumberInput: the value is written in the locale's own digits, as Meter, Pagination and Calendar write numbers (`١٢٥٠٫٥` in ar-EG), instead of always in Latin digits. Typed digits are still read in any script, and the form still gets Latin digits. The new `numberingSystem` prop (or `formatOptions.numberingSystem`) picks the digits, for example `"latn"` to keep Latin. Migration: in a locale with its own digits (ar-EG, fa-IR, and others), pass `numberingSystem="latn"` to keep the old display.
- Pagination: `pageSizeOptions` adds an "Items per page" select after the summary. Picking a size calls the new `onPageSizeChange(pageSize, page)` with the page that keeps the first item shown in view. A new `perPage` label names the select ("Item per halaman" in Indonesian). Nothing changes without `pageSizeOptions`.
- New `plural(locale, count, forms)` export: picks the words for a count with `Intl.PluralRules` (`one`, `few`, `many`, … and `other`) and writes the count the locale's way where the words have `#`, for count labels in languages with more than two plural forms, such as Russian and Arabic. Localization docs show it with a Russian `resultsCount`.
- Prose: a new component for Markdown, CMS and rich-text content. Inside it, each block is spaced from the one before (more before a heading, none before the first), lists get their markers and logical indents back, and quotes, code, tables, rules and images are styled. A wide table or code block scrolls in its own box, and a visited link takes the new `link-visited` color (4.5:1 on `surface` and `surface-muted` in all six themes), with its utility classes. A code block or table that scrolls takes keyboard focus (tabindex 0, added only while it overflows), so the keyboard can reach what's past its edge.
- Text in Arabic, Devanagari, Thai, Japanese, Korean and Chinese gets taller lines and the right font. `--font-sans` now names Noto Sans Arabic, Hebrew, Devanagari and Thai after Inter, used where the device has them. Under `lang="ja"`, `"ko"`, `"zh"` and `"zh-TW"`, the stack puts that language's Noto Sans CJK first, because Han characters are drawn differently in each. Under those languages, and Arabic, Devanagari and Thai, every `--text-*--line-height` is at least 1.5 times the font size (1.6 for Arabic), so marks above and below the letters don't touch the next line. English and Hebrew are unchanged.
- SkipLink: a new component for the "Skip to content" link every page needs (WCAG 2.4.1). It's hidden until Tab reaches it, then shown at the top of the page above a sticky Navbar. Following it moves focus to `#main` (or `target`), even when that isn't focusable, so the next Tab goes on from the main content. Its text comes from `labels.skipToContent`, with the Indonesian included.
- SortableList: new `orientation="horizontal"` lays the items out in a row. Dragging, the gliding moves and edge auto-scroll work sideways, and in a right-to-left row ArrowLeft moves an item later.
- Spinners turn faster: `--motion-loop-spinner` goes from 1000ms to 700ms a turn, so a wait feels shorter. This covers Loader's ring and everything built on it (Button, Badge, SearchInput), Switch's pending ring and the circular Progress. Under reduced motion they still stand still and breathe, now over 1.4s (twice the turn) instead of 2s. To keep the old speed, set `--motion-loop-spinner: var(--duration-1000)`.
- Stronger easing, and large type styles set tighter.

- `--ease-exit` is now the strong ease-out `ease-out-quart`, not `ease-in`. Menus, popovers, dialogs, drawers, tooltips and toasts are mostly gone in the first frames of a close, so closing feels quicker in the same duration.
- `--ease-out` now points at `ease-out-quart`, and `--ease-in-out` at `ease-in-out-cubic`, in place of the softer `cubic-bezier(0, 0, 0.2, 1)` and `cubic-bezier(0.4, 0, 0.2, 1)`. This also changes the default curve of the `transition` and `ease-out` / `ease-in-out` utility classes, and the Loader's dots, pixels, shine and placeholder sweep.
- `type-2xl` to `type-5xl` carry `tracking-tight` (-0.025em), and `type-6xl` to `type-9xl` `tracking-tighter` (-0.05em), so a large text style matches a Heading of the same size.

To keep an old curve, set it in your theme: `--ease-exit: var(--ease-in);`, `--ease-out: cubic-bezier(0, 0, 0.2, 1);` or `--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);`. To keep the old tracking, set `letter-spacing: 0` next to the `type-*` class.
- **Added:** `serupa-ds/stylelint`, a Stylelint config for an app's own CSS. Extend it with `extends: ["serupa-ds/stylelint"]`. It turns on three rules: `serupa/no-raw-color` flags a color written out (`#333`, `rgb()`, `oklch()`, a named color), `serupa/no-raw-spacing` flags a length in margin, padding, gap or inset, and `serupa/no-raw-radius` flags a length in border-radius. Each message names the token family to use. Values inside `var()`, `calc()` over tokens, `0`, `transparent`, `currentcolor` and custom properties pass. `stylelint` 16 or later is an optional peer dependency, needed only when you use the config.
- Switch carries the native `switch` attribute, so Safari 18 on iPhone gives its haptic tick when it flips. Its look and behavior are unchanged.
- Table: a sticky header lifts once rows scroll under it. The header cells take a soft shadow (`--table-head-shadow-scrolled`, default `shadow-sm`) while the frame can scroll back up, so nothing shows at the top. It's a scroll-state container query, not an animation, so nothing runs on its own. Where scroll-state queries aren't supported, the header stays flat, as before.
- Table: `captionHidden` is now `hideCaption`, named in the positive like every other boolean. `captionHidden` still works, with a development warning (`table-caption-hidden`), until the next major version.
- TableRow: `href` (with `target` and `rel`) makes the whole row a link. One real `<a>` sits in the row's first `TableCell` (or the one marked with the new `link` prop) and its area covers the row, so a click anywhere follows it, Ctrl/Cmd-click and middle-click open a new tab, and the keyboard tabs to it. Buttons and checkboxes in other cells still work on their own. `onClick` on a row without `href` now warns in development, since it reaches mouse users only.
- New `serupa-ds/testing`: `forEachTheme(page, fn)` draws your page in each of the six themes, for screenshots in your own CI. It sets `data-theme`, matches the emulated color scheme, turns off transitions and waits for fonts, then puts the page back.

  ```js
  import { forEachTheme } from "serupa-ds/testing";
  await forEachTheme(page, (theme) => expect(page).toHaveScreenshot(`checkout-${theme}.png`));
  ```

### Changed

- In the dark themes, Button's `secondary` and `outline` variants (destructive ones included) sit on `surface-raised` (`zinc-800`), one step lighter than the `zinc-900` page, instead of on `surface`. Light themes don't change: `surface-raised` is white there too. Text keeps WCAG 2.2 AA in all three dark themes (lowest is violet `primary` at 5.5:1), and hover keeps its colors. The new defaults are `--button-secondary-bg`, `--button-outline-bg`, `--button-destructive-secondary-bg` and `--button-destructive-outline-bg`: `surface-raised` (was `surface`). Set them back to `var(--surface)` to keep the old look.
- **Breaking.** Changed: the three dark themes are lighter. The page (`surface`) is `zinc-900` instead of the near-black `zinc-950`, and every layer above it moves up one step so they stay apart: `surface-muted`, `surface-raised`, `surface-overlay` and `field` are `zinc-800` (were `zinc-900`), so a field stays one step lighter than the page, with `field-border` at `zinc-400` (was `zinc-500`) and `field-border-hover` at `zinc-300` (was `zinc-400`); `border` and `border-raised` are `zinc-700` (were `zinc-800`); `border-strong` and `border-overlay` are `zinc-600` (were `zinc-700`); `secondary` is `zinc-700` (was `zinc-800`) and `secondary-hover` is `zinc-600` (was `zinc-700`). `highlight` and `pressed` keep their values, which are already one step past the `surface-overlay` and `secondary` they sit on (one step lighter would drop the violet `primary` bar on `highlight` to 2.8:1, and `text` on `pressed` to 4.6:1, below the 7:1 of more contrast); text, brand and status colors don't change, and the light themes don't change. `highlight` now shares `secondary`'s `zinc-700` in dark, so a `primary` bar on it keeps 3:1 in the violet brand. Text keeps WCAG 2.2 AA (and the stronger `data-contrast="more"` pairs) on every surface, and `field-border` keeps 5.8:1 on fields and cards. `theme.js` writes `#18181b` (was `#09090b`) to `<meta name="theme-color">` before the stylesheets arrive. **Migration:** nothing to do if you use the tokens; your app gets the lighter dark mode. Check anything you colored with raw `zinc-950`, `zinc-900` or `zinc-800` next to Serupa surfaces in dark, since those now sit one step off: replace them with the token (`surface`, `surface-raised`, `field`, `border`) or move them up a step. A custom dark `theme-color` or a hardcoded `#09090b` page background should become `#18181b`. To keep the old near-black look, set `--surface: var(--zinc-950)` and the other tokens above back to their old steps in your dark theme.
- NavbarLink's `as` is typed, as Link's and BreadcrumbItem's are. Its props and `ref` are those of the element `as` names, so `<NavbarLink as={RouterLink} to="/team">` type-checks with RouterLink's own props, and a missing or misspelled `to` is an error. Without `as`, they are an `<a>`'s, as before. `NavbarLinkProps` is now a generic type (`NavbarLinkProps<typeof RouterLink>`), and its own props are in the new `NavbarLinkOwnProps`.

  **Migration.** Only TypeScript is affected; nothing changes at runtime.
  - Remove the casts or spreads that got router props past the old types. Before: `<NavbarLink as={RouterLink} {...{ to: "/x" }}>`. After: `<NavbarLink as={RouterLink} to="/x">`.
  - Props that the `as` component doesn't take are now errors. Pass only the props that component accepts. Without `as`, pass only `<a>` props.
  - `interface MyNavLinkProps extends NavbarLinkProps` still works for the `<a>` case. To extend a router link's props, use a type: `type MyNavLinkProps = NavbarLinkProps<typeof RouterLink> & { … }`.
- SidebarItem's `as` is typed, as Link's and BreadcrumbItem's are. Its props are those of the element `as` names, so `<SidebarItem as={RouterLink} to="/inbox" label="Inbox">` type-checks with RouterLink's own props, and a missing or misspelled `to` is an error. Without `as`, they are an `<a>`'s, as before. The `ref` stays an `HTMLElement`, because a group item renders a button. `SidebarItemProps` is now a generic type (`SidebarItemProps<typeof RouterLink>`), and its own props are in the new `SidebarItemOwnProps`.

  **Migration.** Only TypeScript is affected; nothing changes at runtime.
  - Remove the casts or spreads that got router props past the old types. Before: `<SidebarItem as={RouterLink} {...{ to: "/x" }} label="X">`. After: `<SidebarItem as={RouterLink} to="/x" label="X">`.
  - Props that the `as` component doesn't take are now errors. Pass only the props that component accepts. Without `as`, pass only `<a>` props.
  - Handlers without `as` are typed for an `<a>` (`MouseEvent<HTMLAnchorElement>`), not `HTMLElement`. A handler that takes `MouseEvent<HTMLElement>` still fits.
  - `interface MyItemProps extends SidebarItemProps` still works for the `<a>` case. To extend a router link's props, use a type: `type MyItemProps = SidebarItemProps<typeof RouterLink> & { … }`.
- MenuItem's `as` is typed, as Link's, NavbarLink's and SidebarItem's are. Its props are those of the element `as` names, so `<MenuItem as={RouterLink} to="/settings">` type-checks with RouterLink's own props (its README promised that, but `to` was a type error), and a missing or misspelled `to` is an error. Without `as`, they are an `<a>`'s (`href`, `target`, `rel` and the rest), whether the item is a link or an action. The `ref` stays an `HTMLElement`. `MenuItemProps` is now a generic type (`MenuItemProps<typeof RouterLink>`), and its own props are in the new `MenuItemOwnProps`. MenuCheckboxItem and MenuRadioItem are unchanged.

  **Migration.** Only TypeScript is affected; nothing changes at runtime.
  - Remove the casts or spreads that got router props past the old types. Before: `<MenuItem as={RouterLink} {...{ to: "/x" }}>`. After: `<MenuItem as={RouterLink} to="/x">`.
  - Props that the `as` component doesn't take are now errors.
  - Handlers on an item are typed for an `<a>` (`MouseEvent<HTMLAnchorElement>`). A handler that takes `MouseEvent<HTMLElement>` still fits; one written for `HTMLDivElement` needs `HTMLElement`.
  - `interface MyItemProps extends MenuItemProps` still works. To extend a router link's props, use a type: `type MyItemProps = MenuItemProps<typeof RouterLink> & { … }`.
- **Breaking.** Removed: IconButton's `noTitle` and Table's `captionHidden`, the old names of `hideTitle` and `hideCaption`, deprecated with a development warning and due in this major. Their development warnings (`icon-button-no-title`, `table-caption-hidden`) go with them. **Migration:** rename `noTitle` to `hideTitle` and `captionHidden` to `hideCaption`; both do the same as before. TypeScript flags any you missed.

### Fixed

- Accordion: closed content is hidden in the server's HTML too, so a page whose stylesheet is slow or blocked no longer shows every closed answer. Once the script runs it's `hidden="until-found"` as before, so find-in-page still opens it.
- Alert: a long action button label wraps onto more lines in a narrow alert instead of ending in an ellipsis.
- Alert: only words of 10 letters or more hyphenate, so ordinary words in a narrow alert still wrap whole.
- Alert: a long word in the title or message breaks where its language hyphenates it, with a hyphen, before it's cut anywhere. It follows the nearest `lang`.
- After a Badge is removed, focus skips the × of a hidden badge (in a filtered list) and goes to the next one that can take focus, instead of dropping to the page.
- Components that follow the browser's locale (no `locale` prop or SerupaProvider locale) built a new `Intl.DateTimeFormat` to ask for it at least twice on every render, which made a 1,000-row Table take 2.4 s to tick one row on a slow phone. The locale is now read once and read again when the browser fires `languagechange`.
- Calendar: with `monthYearPicker` inside a form, a form reset no longer turns the Month and Year menus to January and the first year while the grid stays on its month. The menus choose what the grid shows and aren't form data, so they now stay out of the form around them.
- Calendar: on a 320px screen with the browser's text at 125%, the days shrink a little so the week fits the screen instead of running past it. They never grow past their size, and stay well over 24px.
- Calendar: in Thai (and other languages whose short weekday names run to five or more characters), the weekday headers use the narrow names, so the week fits a 320px screen with 125% text instead of widening past it. Screen readers still hear the full names.
- Calendar: on a narrow screen, where a day shrinks to fit the week, its size snaps down to a whole pixel (37px instead of 37.14px at 320px), so the day circles and the range band keep sharp edges. Browsers without `round()` keep the unrounded size.
- Card: a long word in the title or description breaks where its language hyphenates it, with a hyphen, before it's cut anywhere. It follows the nearest `lang`. The body is left as it is.
- Card: in a narrow card (its footer under 20rem, as on a phone), each footer action now takes the full row, one under the other, instead of squeezing side by side. It follows the footer's own width like a container query, without making Card a size container, so a card sized by its content keeps its size. Wider cards are unchanged.
- Carousel: `perView` with a breakpoint map (`{ base: 1, md: 2, lg: 3 }`) now lays out the right number of slides from CSS, so a server-rendered page shows two or three slides from the start instead of one that jumps to the count for the width when the page hydrates. The dots past the last page at that width are hidden until then too.
- Carousel: inside a shadow root, reaching the last slide moves focus to Previous (and the first, to Next), as it does on the page. Before, focus fell to the body when the button that had it hid, because Carousel read `document.activeElement`, which is the shadow host there.
- CheckboxGroup: `invalid` now puts `aria-invalid` on each box instead of the `role="group"` wrapper, and the wrapper drops `aria-required`, since a group supports neither. `required` is still each box's native `required` while none is checked, and Field `group` still says "Required" in the legend.
- Combobox: "No results" and "Couldn't load" are said through the shared announcer once typing stops, as the result counts are. Before, they relied on a status row inserted with its text already in it, which VoiceOver and JAWS don't read. Those rows are now plain text, so nothing is said twice.
- Input, Textarea and the shared hooks behind popovers, exits and scrolling no longer change their props or refs while rendering, so they keep working the same under the React Compiler.
- TypeToConfirm no longer runs the destructive action on the Enter that ends an input method's composition in Safari (keyCode 229) once the phrase matches.
- CopyButton: inside a shadow root, the `execCommand("copy")` fallback (for browsers without the Clipboard API) puts focus back on the button, as on the page. Before, focus was left on the page, because CopyButton read `document.activeElement`, which is the shadow host there.
- DateRangePicker: in a narrow box (a 320px screen with large text, a slim column) the two date fields shrink so the calendar button stays inside the box instead of spilling past its edge.
- DateRangePicker: in a box too narrow for both dates, the end date now wraps onto a second line instead of both fields shrinking until the year was cut off ("12/28/202"). With room for both, it looks as before.
- IconButton `noTitle` and Table `captionHidden` stay deprecated, but their removal moves from 12.0.0 to 13.0.0: 12.0.0 shipped with them still in, so their docs and development warnings now name the next major. Both still work as before. Rename them to `hideTitle` and `hideCaption` before 13.0.0.
- The two deprecated props now say when they go: IconButton's `noTitle` and Table's `captionHidden` are removed in 12.0.0. Their development warnings, their type hints and the warnings reference all say so. Use `hideTitle` and `hideCaption` instead.
- Dialog: a long footer button label wraps onto more lines on a narrow screen instead of ending in an ellipsis.
- Dialog: on a screen under 480px tall (a laptop at 400% zoom), the whole panel scrolls instead of the body. The header and footer no longer squeeze the body to nothing or push the footer's buttons off screen, where nothing scrolled to them.
- Drawer: a long footer button label wraps onto more lines on a narrow screen instead of ending in an ellipsis.
- Drawer: on a screen under 480px tall (such as 400% zoom), the whole panel scrolls instead of the body, so the footer buttons can always be reached and are in view when focused.
- EmptyState: a long "Did you mean" suggestion now wraps inside a narrow state instead of running past its edge.
- EmptyState: a Button in `actions` with a long label wraps onto more lines in a narrow box (a 320px screen with large text) instead of widening the whole state, its title and description with it, past the screen.
- ErrorBoundary: inside a shadow root, Try again (or a custom fallback's `reset()`, or `resetKeys`) with focus in the fallback moves focus to what came back, as on the page. Before, focus fell to the body, because ErrorBoundary read `document.activeElement`, which is the shadow host there. Focus is now read through open shadow roots.
- Field: inside a shadow root, clicking the label of a Slider, SegmentedControl or ColorPicker now focuses it. It also no longer warns in development that the label names nothing. The accessible-name check behind the "has no accessible name" warning (Slider, Dialog and others) now finds an `aria-labelledby` target in the shadow root as well, so it no longer warns there by mistake.
- FileUpload: a refused file (too large, wrong type, a duplicate) no longer goes with the form in place of the files the list shows.
- FileUpload: the choose button no longer carries `aria-invalid` or `aria-errormessage`, which a button doesn't support. The error is still in the button's description: Field's `error` already was, and your own `aria-errormessage` now joins it. `aria-invalid` moves to the native file input. The drop area is now `role="presentation"`, since the button is how the keyboard and screen readers reach the picker, and a disabled FileUpload puts `aria-disabled` on its root instead of the drop area.
- Utilities: inside `bg-primary`, `bg-danger` and `bg-surface-inverse`, the focus ring of links, buttons and fields takes the fill's text color (`on-primary`, `on-danger`, `text-inverse`). The brand-colored ring was as low as 1:1 against the brand fill; it now reaches 3:1 in every theme. Focus rings elsewhere are unchanged.
- Utilities: a Card, menu, table or light bg- box inside .bg-primary, .bg-danger or .bg-surface-inverse gives the controls in it the page's focus ring back, so it no longer disappears against the card.
- After a failed submit, the errors are read once. When an ErrorSummary takes focus, the Fields in its form no longer also announce their new errors.
- TableActionBar now reads out its first count when it is rendered only while rows are selected.
- Splitter, Carousel, Calendar and ColorPicker run your onKeyDown as keys bubble up again, after the controls inside them. An onKeyDown that stops propagation no longer stops a Combobox, Input or other control inside from getting its keys (GR57; undoes L8E32).
- HoverCard: Escape pressed during the open delay now cancels the open, so the card no longer appears after it was dismissed. It stays shut until the pointer or focus leaves the link and comes back.
- InlineEdit: inside a shadow root, switching to another window mid-edit keeps the field open, and an Enter whose `validate` promise settles later puts focus back on the text, as on the page. Before, InlineEdit read `document.activeElement`, which is the shadow host there, so the window switch saved the edit, and focus wasn't given back. Focus is now read through open shadow roots.
- Input: with `mask`, inside a shadow root, an edit in the middle keeps the caret after the same character, as on the page. Before, it jumped to the end, because Input read `document.activeElement`, which is the shadow host there.
- `base.css`: headings inside `lang="ja"` break between phrases (`word-break: auto-phrase`) instead of between any two characters, so a Japanese word isn't split across lines. Chrome and Edge 119 and later; other browsers break as before.
- The Tabs line or fill and the SegmentedControl selection now jump when an arrow key (or Home or End) picks the tab or segment, and still slide when it is clicked or tapped. Menus, popovers and pickers already work this way from the keyboard.
- A required field on a tab that isn't selected stopped the form's submit with nothing shown. Its tab is now selected, the field takes focus and the browser says what's missing.
- TypeToConfirm kept what was typed when the Dialog or Drawer around it closed (it stays mounted) or its form reset, so on reopening the destructive button already worked. It now clears.
- A Breadcrumb trail expanded with its "…" button stayed expanded on every later page when the layout (and the Breadcrumb) stayed mounted, as with a router. A new trail starts collapsed.
- A Calendar whose value was changed from outside (a typed date, a "Today" button) kept showing the old month, and another day kept the Tab stop. It now shows the new value's month (unless month is controlled) and puts the Tab stop on it.
- A Popover, Menu, ContextMenu, Tooltip, DatePicker, DateRangePicker or TimePicker left open inside a Dialog or Drawer that closed from code is now closed with it, instead of being open again the next time the Dialog opens.
- PinInput, a whole code pasted after a few characters were typed now replaces them, instead of being added after them and cut off (typing 12 and pasting 483 921 gave 124839, and onComplete got that).
- Tooltip's onOpenChange is called only when it would show or hide. A press, a blur or the pointer passing over before the delay, while it was hidden, called onOpenChange(false), and a disabled Tooltip called onOpenChange(true) on hover and focus.
- Tabs, pressing the tab that's already selected (a click, Enter or Space) no longer calls onValueChange with the same value, which pushed the same page into the history again in an app that keeps the tab in the URL.
- SidebarItem, a group opens when the page moves to one of its items (a link elsewhere on the page, the browser's Back), as it does when the page loads there, so the current page isn't left hidden in a closed group. A group with defaultOpen or open set is left to you.
- Slider, a press on a thumb let go where it was, or a drag that ends back where it began, no longer calls onValueCommit with the value it already had (a save on every click). A key press at the end already didn't.
- FileUpload with multiple, adding files that are all refused (a duplicate, a wrong type, one too large) no longer calls onFilesChange with a copy of the same list, which an app that uploads on change took as new files.
- TreeView no longer calls `onValueChange` when Ctrl+A or a Shift range picks only items that were picked already.
- `MenuRadioGroup` no longer calls `onValueChange` when the item that is chosen already is chosen again.
- Popover no longer calls `onOpenChange(false)` when the `close()` its content keeps is called after the popover has closed already.
- A `toast.undo` toast is closed when the page comes back from the back/forward cache. Leaving the page had already committed the action, so its Undo button could no longer undo anything.
- Each toast's Dismiss button is described by that toast's title, so a screen reader tells several toasts' Dismiss buttons apart ("Dismiss, button, Saved").
- Toast writes its repeat count in the locale's digits ("×١٢" in ar-EG), as Badge writes its count.
- Pagination measures its row again once web fonts load, so a row first cut to fit a wider fallback font gets its pages back.
- PhoneInput keeps a calling code typed key by key ("+44 …", or "0044 …" in Germany) in the field until it names a country, then picks that country, as a pasted number does. Before, the lone "+" was dropped, so "+44 20 7946 0958" was sent as a wrong US number.
- PhoneInput reads "0044 20 7946 0958", typed one key at a time in a US (or any +1) field, as a UK number, as a paste of the same text already did. The first 0 used to be formatted as "(0", so the "00" never came together and the number went out as +10044207946. A lone 0 now waits as typed in every country, so in Italy "06 1234 5678" still starts with its 0.
- PhoneInput: after a form reset the country menu shows the country again. It showed Afghanistan, the first option, beside a number that was still British, and ArrowDown on it then picked Åland and sent a +358 number.
- VirtualList: End on a very long list (500,000 rows and more) no longer sometimes ends in an update loop that emptied the list, and past the browser's maximum element height the scroll range is scaled, so the last of 1,000,000 rows can be reached.
- VirtualList: after a jump to the middle of a long list, a small scroll no longer moves the view dozens of rows; the row at the top of the view stays put while the rows around it are measured. Past the browser's height limit (about 270,000 rows), the arrow and Page keys and the wheel step through the rows as in a short list instead of skipping 20 or more rows at a time. Tabbing through rows of links scrolls each into view again; it used to be pulled back to the top.
- Dialog: when the app closes an `unsaved` Dialog while "Discard changes?" is showing, the question closes too. Before, it came back behind the Dialog the next time it opened, and Escape, the × and the backdrop did nothing.
- Combobox, Menu, TimePicker and CommandPalette lists use `contain: layout paint`, so a row changing (the highlight moving, a row being added) doesn't make the browser lay out the rest of the page again. They already scroll and clip, so nothing looks different.
- CommandPalette: a chosen command now runs after the palette has closed and given focus back, as documented, so its `onSelect` can move focus on the page and its `href` leaves from the page as it was. In forced colors (Windows high contrast) the active row has an outline, so you can see which command Enter runs.
- LoadMore with `endText={null}` no longer drops focus to the page when the last page removes the focused button; it moves to the "Showing N of N" line.
- SaveStatus now says the error when it first renders with status="error", as when it is shown only once a save fails.
- TypeToConfirm with `caseSensitive={false}` now matches "istanbul" to "İSTANBUL", and "invoice" to "INVOICE" in a Turkish browser.
- A letter typed in an open Menu or ContextMenu to find an item no longer also runs a page shortcut on the same letter (`useShortcut("g")`).
- A plain-key shortcut (`useShortcut("g")`) no longer runs, or eats the letter, while someone types in a text field inside a web component's shadow root.
- An Avatar rendered on the server whose picture failed before the page hydrated now falls back to initials instead of keeping the broken picture.
- Image no longer throws "matchMedia is not a function" where there is no matchMedia (jsdom, where apps run their unit tests).
- An ErrorSummary link no longer throws where there is no scrollIntoView (jsdom, where apps run their unit tests); it still moves focus to the field.
- A Rating placed outside its form with `form="…"` kept the picked stars when that form was reset; it now goes back to `defaultValue`.
- A ColorPicker with `form="…"` and no `name`, placed outside that form, kept its color when the form was reset; it now goes back to `defaultValue`.
- In a TreeView, focus dropped to the page when the focused item was taken out of `items` or its parent was closed through a controlled `expanded`. It now goes to the nearest parent in view, or else the item now in its place.
- In a NotificationCenter whose app removes a notification once it is read, "Mark as read" dropped focus to the page. Focus now goes to the next notification, else the last, else the empty line.
- Removing an Image with its × dropped focus to the page. Focus now moves to the next picture's × in the same list, else the one before, as Badge does for tags.
- Closing the focused tab in uncontrolled Tabs selected the next tab but dropped focus to the page. Focus now moves to the tab now selected.
- InlineEdit opened with the `editing` prop now starts from the current text, not a draft or error left from when it was last closed from outside, or the text it first had.
- CheckboxGroup and RadioGroup outside the form their boxes name with a `form` attribute now follow that form's reset, so select-all no longer shows the old choice.
- SaveStatus keeps focus on the status line when Try again is pressed from the keyboard. Before, it fell to the page as the error went.
- An ErrorSummary link to a RadioGroup by its id now scrolls the fieldset's legend (the question) into view, as a link to one of its radios does, instead of the radios alone.
- Kbd shows `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight` and `" "` (the names useShortcut and `KeyboardEvent.key` use) as the arrow and Space keys, with their names read out, instead of the raw text or an empty keycap, so they also list properly in KeyboardShortcuts.
- LoadMore with `endText={null}` and no count and total keeps focus on itself when the last page takes the focused button away, instead of dropping it to the page.
- TimelineItem writes its time in a `<time>` only with `dateTime`; without it the shown text ("13 Mar", "2 hours ago") is a `<span>`, since a `<time>` needs a value machines can read, and a `<RelativeTime>` passed as `time` is no longer nested in another `<time>`.
- CopyButton takes the check and "Copied" away when a copy fails while the last one's "Copied" still shows, so it no longer claims the failed copy worked.
- Rating with a value between its choices (3.3, or 3.7 with `allowHalf`) now checks the radio of the star it draws, so screen readers, the arrow keys and a form agree with the stars.
- EmptyState with `announce` and `suggestions` now says the suggested searches apart ("Did you mean: mars, maze."), instead of running them into one word ("Did you mean:marsmaze.").
- Link `external` with your `target="_self"` (or `_parent`, `_top`) no longer shows the new-tab icon or says "(opens in a new tab)", since it stays in the tab.
- Breadcrumb with `collapse="menu"` now passes each hidden page's own props to its menu item (a router link's `to`, `target`, `data-*`, `onClick`), so a page given as `as={RouterLink} to="/org"` still goes there from the menu.
- A plain Card inside a link Card no longer turns its own CardHeader title into a second link to the outer card's href.
- Space on a link MenuItem (`href` or `as`) now follows the link, as Enter does, instead of closing the menu without going anywhere.
- A disabled ListItem given as a router link (`as` with `linkProps.to`) no longer renders the router's href, so a middle or Ctrl click can't open it. It is a plain `<a>` without an address, keeping the `aria-*`, `data-*`, id, title and styling from `linkProps`.
- In a collapsed Sidebar, a nested group inside a group is a submenu in the rail's menu, so its items can still be reached. Before, it was a menu item that did nothing and its items were unreachable.
- A readOnly PhoneInput no longer changes its number (or calls onValueChange) when Backspace or Delete is pressed next to a separator.
- A circle Progress given a `label` is named by it. Before, the ring ignored `label`, so it had no accessible name. Text becomes its aria-label, and other content names it through a hidden copy. `aria-label` and `aria-labelledby` still win.
- Rating: a disabled Rating, or one in a disabled <fieldset>, no longer lights up its stars on hover as if a rating could be picked. In a disabled fieldset it now also looks disabled and has aria-disabled, as Slider does.
- SegmentedControl: with nothing checked that can be chosen (no value, or a disabled one), the arrow keys go from the focused segment, as in a native radio group. Before, the first arrow picked the focused segment itself and ArrowLeft skipped the last one.
- Badge: a link badge (href) with disabled could still be followed, focused and clicked, since a link has no disabled state. It now renders without href, with role="link" and aria-disabled, as a disabled link Button does.
- Switch: a controlled Switch (checked and onChange) no longer logs the React warning "You provided a checked prop to a form field without an onChange handler" while it is pending.
- Alert: dismissing with the focused × no longer drops focus on the page when the next control after the alert is in a disabled <fieldset>. Focus goes to the next control that can take it.
- ErrorBoundary: after Try again, focus no longer falls to the page when the first control in the recovered content is in a disabled <fieldset>. It goes to the first control that can take focus.
- Toolbar skips a control hidden by CSS (display: none). The arrow keys no longer stop on it, and it no longer takes the Tab stop, which had left the whole toolbar out of the Tab order.
- Calendar (and DatePicker) with no value opens on the month of min or max when today is outside them, with focus on that day. Before, it opened on today's month, where nothing could be picked.
- DateRangePicker with no start date opens its popup on the month of min or max when today is outside them. Before, it opened on today's month, where nothing could be picked.
- Menu and ContextMenu skip an item hidden by CSS or the `hidden` attribute. Before, opening the menu or pressing an arrow, Home or End could aim focus at it, and focus stayed stuck where it was.
- Tabs skips a tab hidden by CSS or the `hidden` attribute when the arrows, Home or End move between tabs. Before, it selected the hidden tab (showing its panel) while focus stayed where it was.
- RadioGroup's arrow keys no longer wrap to a radio hidden by CSS. Before, they checked the hidden radio while focus stayed where it was.
- Accordion's Down, Up, Home and End skip an item hidden by the `hidden` attribute or CSS, such as an FAQ filtered by a search. Before, focus stuck on the title it was on.
- A Slider a level down in a Field (in a row with its unit after it) gets the Field's label, hint, error and disabled, as other controls do; it was unnamed and stayed enabled.
- A SegmentedControl a level down in a Field (in a row with a note after it) gets the Field's label, hint, error, required and disabled, as other controls do; it was unnamed and stayed enabled.
- A ColorPicker a level down in a Field (in a row with a note after it) gets the Field's label, hint, error, required and disabled, as other controls do; it was unnamed and stayed enabled.
- A Slider in a Field with an error puts aria-errormessage on its thumbs, where aria-invalid is, instead of on its root <div>, where screen readers never looked for it.
- A Rating in a required Field, or given aria-required, says it is required (aria-required on its radiogroup); the attribute was dropped.
- A click on a Field's label, or ref.current.focus() (a form library focusing the first invalid field), focuses the Rating's picked star, or else the first; nothing was focused.
- Ref.current.focus() on a RadioGroup (a form library focusing the first invalid field) focuses its checked radio, or else the first that can be picked; nothing was focused. aria-required given to the group is kept.
- Ref.current.focus() on a CheckboxGroup (a form library focusing the first invalid field) focuses its first box that can be checked; nothing was focused.
- AutoFocus on a CheckboxGroup focuses its first box; it did nothing.
- AutoFocus on a Rating focuses the picked star, else the first; it did nothing.
- AutoFocus on a RadioGroup focuses the checked radio, else the first; it did nothing.
- AutoFocus on a TypeToConfirm focuses its field; it went to the wrapper <div> and did nothing.
- CopyButton in a Dialog or Drawer on a page without the Clipboard API (plain http) copied nothing while it said "Copied": its fallback put the text behind the modal, where it can't be selected. It now puts it inside the dialog.
- RelativeTime with a day on its own ("2026-10-24") showed the date instead of "7 days ago" a day early: absoluteAfter now counts calendar days, as the words do, so 7 days ago and in 7 days both stay words.
- An ErrorSummary link to a field in a closed AccordionItem, or on a tab that isn't selected, did nothing. It now opens the item (or selects the tab), as the browser does for find-in-page, and focuses the field.
- A required field in a closed AccordionItem stopped the form's submit with nothing shown, since the browser can't point at a hidden field. The item now opens, the field takes focus and the browser says what's missing.
- Link: with `external`, a last word longer than the line (a long name, a URL) now breaks inside the word instead of running past a narrow screen. The new-tab icon still never starts a line on its own.
- Combobox and TimePicker leave Ctrl or ⌘ with the arrows and Page keys to the system and the browser (⌘+↓ to the end of the text, Ctrl+PageDown to the next tab) instead of opening or moving through the list. Alt+↓ still opens it.
- LoadMore: inside a shadow root, loading the last page from the button moves focus to the end text, and a load keeps the focused button in view, as on the page. Before, focus fell to the body, because LoadMore read `document.activeElement`, which is the shadow host there.
- A masked Input now runs your onKeyDown before its Backspace and Delete caret skip, so preventing the key there leaves the caret alone. The skip also waits while an input method is composing.
- Menu and ContextMenu leave Alt, Ctrl or ⌘ with the arrows, Home or End to the browser, on the trigger and in the open menu, so shortcuts such as ⌘+↓ (to the page's end) work with focus there.
- Menu: inside a shadow root, ArrowDown and ArrowUp now move from the item that has focus. Before, every press went back to the first item, because Menu read `document.activeElement`, which is the shadow host there. Hovering an item, choosing one, and where a ContextMenu returns focus also read the menu's own root now.
- Navbar: in the dark themes, a sticky bar now shows that it has lifted. Once the page scrolls under it, the bar also turns the lighter raised surface (the new `--navbar-bg-scrolled`, default `surface-raised`), since its shadow barely shows on a near-black page. The light themes look the same as before.
- Navbar: a brand given as plain text ends in an ellipsis on a small screen instead of running under the actions.
- Navbar: a brand given as plain text is wrapped in a span, so on a small screen it really ends in an ellipsis instead of being cut off mid-word.
- FormattedNumber, formatNumber and TableCell no longer show a negative zero: a small negative value that rounds to zero is written as zero ("$0.00", not "-$0.00"; "0%", not "-0%"), and -0 is "0". A real negative keeps its minus, and a signDisplay of your own is kept.
- A page with two copies of serupa-ds (two versions installed by different packages, or two apps built apart) keeps one list of open modals and one pair of live regions. A Dialog from one copy now takes the other copy's live regions inside it, so what that copy announces is heard while the dialog is open.
- Pagination: before the script runs (server HTML ahead of hydration, or with JavaScript off), a long row now wraps onto more lines instead of running off a narrow page, and a page number never breaks across lines. Once mounted, the row stays on one line and steps its siblings and boundaries down to fit, as before.
- Pagination: with `total` and `pageSize`, pages that don't fit are cut down again instead of spilling past the start edge, off screen and out of reach.
- PhoneInput: inside a shadow root, an edit in the middle of the number keeps the caret where you typed, as on the page. Before, it jumped to the end, because PhoneInput read `document.activeElement`, which is the shadow host there.
- Popover: inside a shadow root, opening it now focuses its first control, as it does on the page. Before, it found no control that took focus and focused the panel instead, because it compared `document.activeElement`, which is the shadow host there.
- Prose: an iframe, svg, canvas or embed with a width attribute is held to the column, so a video embed no longer makes the page scroll sideways. Code blocks read left to right on a right-to-left page.
- Alert: dismissing it with the focused × inside a shadow root moves focus to the next control in the same shadow root, as it already did on the page. Before, it read `document.activeElement`, which inside a shadow root is the host, so focus fell to the page once the alert was removed.
- Inside a shadow root, the shared focus helpers now read focus and ids from the element's own root rather than the page's. A control that disables itself hands focus on, as Pagination's and Carousel's arrows do at the ends. Pressing a Textarea's padding focuses the field. A form named by a `form` attribute resets the controls in it. A clear button reads its field's `aria-labelledby` name.
- Sidebar: inside a shadow root, collapsing or expanding keeps focus in the item it was in, as it does on the page. Before, focus fell to the body, because Sidebar read `document.activeElement`, which is the shadow host there.
- The Serupa skill for coding agents and the accessibility checklist in the foundations guide said to give every IconButton an `aria-label`. IconButton's name is its required `label` prop, and its type leaves out `aria-label`, so an agent that followed the skill wrote code that didn't type-check. Both now say `label`.
- The Serupa skill for coding agents now says which feedback to use: `toast()` (with one `<Toaster />`) to confirm that something worked, `Alert` for a message that stays until it's dealt with, and `SaveStatus` for autosave. In the skill eval, an agent with the skill used an inline Alert for "saved"; with this rule it calls `toast()`.
- Slider: a mark label or the value chip near an end is fitted inside the slider again when its text changes width on its own, such as when a web font loads after the first render. Before, it kept the nudge measured with the fallback font and could hang past the slider or sit off its point.
- SortableList: with an item picked up, pressing another row's handle drops the item in that row's place again, as it is meant to. Before, an ordinary press (held for more than a frame) moved focus to the other handle first, which cancelled the pick-up, and the click then picked up the other row instead.
- SortableList: an item moved with the arrow keys is scrolled into view as it moves, so in a list or row longer than its box (or the screen), the focused item no longer travels out of sight and stays there after the drop (WCAG 2.4.11). It scrolls only as far as needed, and only once the item has moved.
- Splitter: printed, the panes show their whole content instead of their scrolled windows. The Splitter drops its height, the panes grow to fit, and the separator isn't printed, so a Table in a pane prints every row.
- Splitter: inside a shadow root, when a parent collapses the first pane while focus is in it, focus now moves to the handle, as it does on the page. Before, focus dropped out of the Splitter.
- Stepper: before the script runs (server HTML ahead of hydration, or with JavaScript off), a horizontal Stepper on a narrow screen no longer squeezes its titles to one letter a line. Until it can measure, a title on a phone is never narrower than its longest word, and a row that still doesn't fit scrolls in its own box. Once mounted, it switches to compact as before. Wider screens are unchanged, so nothing moves when the script takes over. Stepper also fits its titles again when web fonts finish loading. Titles drawn first in the fallback font change width when Inter arrives, and the row stayed full with titles broken mid-word, since its own width never changed.
- Stepper: on a narrow screen before its script runs, the horizontal step list scrolls sideways without dragging the page along with it (`overscroll-behavior-x: contain`), like every other scrolling area.
- `serupa-ds/stylelint` no longer flags names that happen to be colors, or lengths no token can express. `serupa/no-raw-color` now counts a named color only in a property that takes a color, so `grid-area: tan`, `animation-name: orange` and `font-family: Gold` pass. `serupa/no-raw-spacing` now passes percentages and viewport or container units, such as `inset: 50%` or `padding: max(var(--spacing-2), 1vw)`. Hex colors and color functions are flagged as before.
- Table: with `stickyHeader`, a row with `href` scrolled under the header no longer paints its checkbox and buttons over the header, or takes the header's clicks.
- Tabs: the fade at an overflowing tab row's edge follows an eased curve instead of a straight line, so there is no visible edge where it starts.
- Tabs: when the tab row overflows, the fade at an edge now eases in as tabs scroll past it and eases away as the row reaches it, instead of appearing and disappearing at once. A fade that is there when the tabs first show is simply there. Its widths are registered with `@property`, so they can transition. With reduced motion, it still changes at once.
- Tabs: when the selected tab is hidden by CSS or the `hidden` attribute (a responsive class that hides it on a phone, at load or after a resize), the first shown, enabled tab takes the Tab stop, so the tab list stays reachable from the keyboard. Before, Tab went from the control before straight to the panel (WCAG 2.1.1). The stop goes back to the selected tab once it shows again.
- Tabs: after an arrow, Home or End picked a tab, a controlled value set by a mouse click elsewhere (a Next button, say) made the line or fill jump instead of slide. Tabs now works out whether the last input was a key each time the value changes, as SegmentedControl does, so only a keyboard pick moves it at once.
- Tabs: inside a shadow root, the arrow keys, Home and End now move focus and the selection. Tabs compared `document.activeElement`, which is the shadow host there, so the keys did nothing. A new internal helper reads focus and ids from the element's own document or shadow root. Other components move to it next.
- The components' JavaScript waits are named once, in one place, so waits that must agree can't drift apart. For example, Button's busy wait is the same value as Loader's default delay. No wait changes.
- Toast: on a phone, a long action label wraps onto more lines under the text instead of ending in an ellipsis.
- Toast: only words of 10 letters or more hyphenate, so ordinary words in a narrow toast still wrap whole.
- Toast: with two copies of serupa-ds on one page, a toast() from either copy shows in the one Toaster, and the newest Toaster of either copy shows them all, as one Toaster does today.
- Toast: inside a shadow root, F8 again (or Escape) now takes focus back to the field it came from. Before, it stayed on the toast, because Toaster read `document.activeElement`, which is the shadow host there. Focus is now read through open shadow roots, both for the field F8 leaves and for where focus goes when a focused toast closes.
- Component token descriptions in `design-tokens/components/` now match the component guides. Each README's token table is now made from the component's `<name>.tokens.json`, so it lists every token the package publishes (64 were missing from the guides) with the published default and description.
- Toolbar: when the window narrows after load and a breakpoint hides the control holding the toolbar's Tab stop (`display: none`), the stop now moves to a control that's still shown. Before, nothing re-rendered, and Tab skipped the whole toolbar (WCAG 2.1.1).
- Tooltip: Escape pressed while the pointer rests on its element, before the delay is up, now cancels the show, so the tooltip no longer appears after it was dismissed.
- Tooltip: a link, button or field in `content` now warns once in development (`tooltip-interactive`). Nobody can use it: focus leaving the element hides the tooltip, touch screens never show it, and a link on the tooltip's fill reads under 4.5:1. The guide points to Popover for anything people press.

## [12.0.0] - 2026-10-31

### Added

- Base.css: a bare link (an `<a href>` from Markdown, a CMS or plain HTML, with no class) now looks and behaves like `<Link>`. It wraps a long URL instead of widening the page at 320px (WCAG 1.4.10), draws Link's 1px underline that thickens to 2px on hover (so hover isn't shown by color alone), and reads the `--link-text`, `--link-text-hover`, `--link-thickness`, `--link-thickness-hover` and `--link-offset` tokens, so setting `--link-text` on a section recolors its plain links too. An `<a>` with no href (an anchor target, a router link before it hydrates) now reads as text: the surrounding color, no underline. On iOS Safari a bare input, select or textarea gets 16px text, as Input already does, so focusing it no longer zooms the page. Every rule stays at zero specificity, so any class still wins.
- Combobox takes the type of its values: `Combobox<'red' | 'green'>`, or inferred from `options`, so `onValueChange` gets that union (a list of it with `multiple`); given, a `value` or `defaultValue` outside it is a type error. `options`, `value` and `defaultValue` also accept readonly arrays. Untyped use is unchanged (`string`).
- Dialog's `finalFocus`, where focus goes when it closes. A confirmation that deletes the row it was opened from took away the button focus went back to, so focus fell to the top of the page; point `finalFocus` at the next row or the list's heading instead.
- Drawer's `initialFocus` and `finalFocus`, as Dialog has: where focus lands when it opens, and where it goes when it closes (the next row, when the drawer deleted the one it was opened from).
- The plain-page script is about a fifth of its size: `serupa.iife.js` goes from 610 KiB to 119 KiB gzipped (3.1 MB to 372 KB raw), because the full Material Symbols table moved back into `serupa-icons.iife.js`. The components' own icons and the everyday ones stay in `serupa.iife.js`. The first time an Icon names any other icon, `serupa.iife.js` adds `serupa-icons.iife.js` to the page from its own folder (same origin, so `script-src 'self'` still covers it), so pages need no change as long as the two files sit side by side. A page that names many icons can include `serupa-icons.iife.js` after `serupa.iife.js` to draw them on the first try. Pages with Trusted Types enforced should include it that way, since a script added at run time needs a policy there.
- Pagination: `total` and `pageSize` show a summary before the pages, such as "21–30 of 245", in the locale's digits and grouping. The pages sit at the end of the row and wrap under the summary when both don't fit. New label `itemsOf`, and tokens `--pagination-summary` and `--pagination-summary-gap`.
- SegmentedControl takes the type of its values: `SegmentedControl<'list' | 'board'>`, or inferred from `options`, so `onValueChange` gets that union; given, a `value` or `defaultValue` outside it is a type error. Untyped use is unchanged (`string`).
- Text: `measure` caps a line at about 65 characters (`container-prose`, 65ch in the text's own size), for running text on a wide page: an article's paragraphs, a long description, help text. It's the width `max-w-prose` and Container's `size="prose"` give, without needing the utility classes.

### Changed

- **Breaking.** Removed (Badge): the press ripple on clickable badges, with its `.dk-badge__ripples` layer and the `--badge-ripple-opacity`, `--badge-ripple-duration` and `--badge-ripple-fade-duration` component tokens. **Migration:** there is no replacement; remove any of those tokens you set, and any styles aimed at `.dk-badge__ripple`. The press (shrink to 97%) stays as it was. The `motion-ripple` and `motion-ripple-fade` tokens stay, for ripples of your own.
- Badge: letting go of a press now comes back to size on `ease-enter` over `motion-release` (300ms), with no overshoot, as on Button.
- Badge: when loading starts, the content blurs a little (`blur-xs`) as it fades out and the ring sharpens from the same blur as it fades in, as on Button. Not under reduced motion.
- RelativeTime shows the date, not words, for a moment more than 7 days away, ago or ahead: "Oct 24, 2026" rather than "340 days ago". The exact date and time stay in the tooltip. The new `absoluteAfter` prop sets the number of days, and `absoluteFormat` how the date is written (default `{ dateStyle: "medium" }`). `relativeTime()` is unchanged and always gives words. **Migration:** to keep words however far away, as before, pass `absoluteAfter={false}`. A NotificationCenter or SaveStatus time older than a week now shows its date too.

### Fixed

- Dismissing an Alert from its × moved focus to the next focusable element even when it was out of the Tab order, such as the first tab of a tab list whose selected tab is another. Focus now goes to the next element in the Tab order.
- Tabs, SegmentedControl, ColorPicker swatches, Calendar, Slider, Splitter and Carousel's dots took the arrow keys even with Alt, Ctrl or ⌘ held, so Alt+← (back a page on Windows and Linux), ⌘+← and other browser and system shortcuts did nothing while one of them had focus. With a modifier held (Shift still counts as before), the keys are now left to the browser, as Toolbar and Radio already did.
- Accordion, NumberInput and PinInput no longer take the arrow keys, Page keys, Home or End when Alt, Ctrl or ⌘ is held, so browser and system shortcuts such as Alt+← (back) work with focus there.
- Docs: a "Build a page" guide lists what the page around the components sets (doctype and charset, `lang` and `dir`, a viewport that lets people zoom, a title per route, one `h1` and the landmarks, a skip link, focus after a route change, `theme.js` first, and preloading Inter's one variable file), with where each is shown. Getting started's plain-page sample now has a doctype, `<meta charset>`, a `<title>` and a `main`, links `components.css` instead of the 2 MB `bundle.css`, and preloads the font. Before you ship says to compress the files and serve them from a folder named for the version, cached for a year.
- Carousel: a swipe follows where the release is heading. Let go while pulling back and it springs back; with `perView`, a hard flick moves to the slide it heads for, a whole view at most.
- ColorPicker: a phone keyboard no longer autocorrects or capitalises the hex field ("fade00" stays as typed).
- ColorPicker reads an opaque color written with its alpha, as design tools and token files export it ("#1D4ED8FF", "#14df"), and rgb() as browser devtools copy it ("rgb(29, 78, 216)"), in `value`, swatches and the hex field; a see-through color is still refused.
- Combobox: autocapitalize is off on the field, so a phone doesn't capitalize the first letter typed. Pass `autoCapitalize` to set your own.
- A required Combobox with `multiple` blocked its form even with tags picked, since the native check looked at the empty text field. It now passes once a tag is picked, and is still announced as required.
- DatePicker, DateRangePicker and Calendar read an ISO date and time as an API sends it ("2026-10-24T00:00:00Z", "2026-10-24 09:30:00") as the day it writes, instead of showing nothing; a development warning (`datetime-string`) says to pass the "yyyy-mm-dd" day.
- DatePicker and DateRangePicker read a date pasted with its month as a word, in the locale or in English, in full or cut short ("12 Mei 2025", "May 12, 2025", "12. März 2025"), instead of rejecting it.
- A `modal={false}` Drawer taken off the page moved focus back to its opener even when people had moved on to the page; it now does that only when focus was inside it.
- Drawer: a gentle flick toward the edge now closes it. The swipe speed needed is 0.2px per ms over the last 100ms, down from 0.5, so a light flick no longer springs back (KW5a). A drag away from the edge now gives a little against growing resistance, up to 24px, instead of stopping dead. The panel's background extends past its edge so no gap opens. The panel is now `position: relative`, so absolutely positioned content inside it is placed against the panel. Carousel's rubber band moves to a shared helper, with no change to how it behaves.
- Drawer: a swipe let go short of a third, but still moving toward the edge, now closes the drawer if its momentum would carry it past a third, as a scroll would (keeping 0.99 of its speed each ms, so 0.15 px/ms carries on about 15px). Before, it sprang back from its last position unless it was a flick. A drag that has stopped still springs back.
- After Try again (or `reset()`, or a `resetKeys` change) in an ErrorBoundary, focus went to the first focusable element of the content that came back even when it was hidden (`display: none`), so focus fell to the top of the page, or out of the Tab order, such as a tab that isn't the selected one. It now goes to the first part that is shown and in the Tab order.
- FormatFileSize: a size just under the next unit is written in it, as FormattedNumber `format="bytes"` already does: 1,048,575 bytes is "1 MB", not "1024 KB".
- FileUpload's `accept` takes the names a file picker treats as one, so `.jpg` lets photo.jpeg in (and .jpe, .jfif), `.tiff` a .tif, `.html` a .htm, and `image/jpg` (often written for image/jpeg) a JPEG, instead of refusing a file the picker offered.
- Combobox and Highlight matched Greek words ending in sigma only one way: a search typed in capitals ("ΑΣ") found nothing, because lowercasing writes a final ς there, and Highlight didn't mark "ΟΔΟΣ" for "οδος". ς now matches σ. Highlight also reads a decomposed letter (macOS file names write й as и plus a mark) as the letter it is.
- Combobox, Highlight and Menu/TreeView typeahead treated hiragana and katakana as different, so "こーひー", as a Japanese IME types it before conversion, didn't find "コーヒー". They now match, as Japanese search does; a voicing mark still makes another word ("カス" isn't "ガス").
- Switching to another window or browser tab while editing an InlineEdit (to copy something, say) saved the half-typed text and closed the field, because the window losing focus blurs the field. The field now stays open until people actually leave it.
- Input: in a box too narrow for its prefix, suffix and count (a 156px grid column with "Rp", "per bulan" and a count, or a wider font before Inter loads), the prefix and suffix now give way with an ellipsis instead of pushing the count out of the box and the row sideways. With room, nothing changes. The full prefix and suffix are still read to screen readers through the field's description.
- A MenuItem's `onSelect` that moved focus itself (to the next row, after deleting the one the menu belongs to) had focus taken back to the menu's button, which the delete then removed, so focus fell to the top of the page. Focus now stays where `onSelect` put it.
- Docs: the Motion foundation starts with "Should it animate?": the four purposes motion may serve, a table of how often something is seen and how much it may move, a keyboard rule (a key repeated from the keyboard answers at once), examples the system turns down, and a Before / After / Why table for reviewing motion. Stagger is for groups seen now and then, never menus or toasts; the `motion-stagger` token's description says so too.
- Navbar: in Firefox, the small-screen menu panel now fades out when it closes instead of vanishing at once.
- NumberInput: a `value` or `defaultValue` with more decimals than the format shows (19.995 USD shown as US$20.00, 1250000000.5 IDR as Rp 1.250.000.001) is now taken as shown. The form sends what people see, and focusing the field and leaving it without an edit no longer changes the value or calls `onValueChange`.
- PasswordInput: autocorrect is off on the field, so a shown password isn't corrected word by word or offered as a suggestion on iOS.
- PasswordInput: in Safari, showing or hiding the password with a click now keeps a selected part of it selected, as it already did for the caret and in other browsers. Safari collapsed the selection to the end on the way to the click, before the toggle read it; the toggle now reads it when the button is pressed.
- PasswordInput: in Safari, typing or selecting straight after showing or hiding the password is no longer undone by the caret being put back a frame later.
- PasswordInput: in Safari, showing or hiding the password keeps a selection that was set by script, instead of collapsing it to its end.
- PhoneInput: in a right-to-left page the calling code now reads "+20", not "20+", both in the prefix and in each country's option ("مصر (+20)"). The prefix is isolated left to right, and the options carry the code in a left-to-right isolate (U+2066 … U+2069).
- PhoneInput no longer turns Alt, Ctrl or ⌘ with Backspace or Delete next to a separator into a single-digit delete, so the browser's word and line deletion works there.
- A Popover whose first control was hidden (`display: none`, in a closed `<details>`) or in a disabled `<fieldset>` left focus on its trigger when it opened, so Escape and Tab didn't work inside it. Focus now goes to the first control that can take it, else the panel.
- RelativeTime read a day on its own ("2026-10-24") as UTC midnight, so west of Greenwich yesterday showed as "2 days ago", and a day from this morning as "14 hours ago". It's now that local day, counted in days ("today", "yesterday"), with the date alone as its tooltip and the day as its `datetime`.
- SegmentedControl: with `fullWidth`, when a label is too long for its equal share, the segments share the width by content instead (still filling it), so a short label gives its spare room to a long one rather than both being cut.
- UseShortcut matched a letter by its key's position even when the key typed another Latin letter, so on AZERTY Ctrl+A (the key in Q's place) could run a Ctrl+Q shortcut, and on Dvorak most letter shortcuts collided. A letter now matches by position only when the key types no Latin letter (Option on a Mac, a Cyrillic or Greek layout).
- Sidebar: collapsed, the header and footer stay inside the 64px rail. A long name ends in an ellipsis instead of spilling over the page.
- SortableList: a long single word wraps inside its row, so a narrow list no longer makes the page scroll sideways (WCAG 1.4.10).
- Splitter: pressing Enter (or double-clicking) again while the collapse or expand slide is still running now turns it back from where the handle is, with the first pane's clip at the same place. Before, the handle jumped to the far end and slid from there.
- Stepper: a long single word in a step title wraps, in the line under the circles on a narrow screen and in a vertical stepper, so the page no longer scrolls sideways at 320px (WCAG 1.4.10).
- `theme.js` reads the saved theme again when a page comes back from the back/forward cache, so a theme picked in another tab while the page sat there is applied on return, also in a browser that doesn't deliver that storage event to a cached page.
- TimePicker: a phone keyboard no longer autocorrects or capitalises a typed time, and spellcheck no longer underlines "9:30pm" (spellCheck, autoCorrect and autoCapitalize are off unless you set them).
- TimePicker reads a `value`, `defaultValue`, `min` or `max` with seconds ("09:30:00", as a database's time column and `<input type="time">` can give it) instead of showing nothing, and a typed or pasted "14:05:30" reads as 14:05.
- Toast: a long word in the title or description breaks where its language hyphenates it, with a hyphen, before it's cut anywhere. It follows the nearest `lang`.
- Tokens.css is less than half its size (95 KB to 41 KB, 18.7 to 7.4 KiB gzipped): it no longer carries a comment with each token's description. It is the first stylesheet every page waits for, and the comments were 58% of it. The descriptions are still in tokens.json, design-tokens/, the Foundations pages and the editor hover text (`serupa-ds/vscode/*`), which now reads them from tokens.json. The variables and their values are unchanged.
- TypeToConfirm didn't match a phrase typed with a Japanese or Chinese IME left in full-width mode ("ｍｙ－ｒｅｐｏ"), or with a no-break or doubled space from a copied name. Both now match; other differences still don't.
- Switching to another window or browser tab while typing in ColorPicker's hex field or a DateRangePicker field treated the half-typed text as finished: the hex went back to the current color, and a partial date was rejected with `onInvalidInput` and cleared. The text now waits until people actually leave the field, as in Combobox, DatePicker, TimePicker and NumberInput.
- Switching to another window or browser tab while typing in a Combobox, DatePicker, TimePicker or NumberInput (to copy something, say) treated the half-typed text as finished: the window losing focus blurs the field, so a partial date, time or number was rejected with `onInvalidInput` and put back, and Combobox put back the picked label. The text now waits until people actually leave the field.

## [11.0.0] - 2026-10-30

### Added

- A skill for coding agents, `skills/serupa/SKILL.md`, shipped in the package: how to install and theme Serupa, which component fits which job, tokens only, and the accessibility rules the app must follow. Add it with `npx skills add diki-stwn/serupa-ds`, or copy it from `node_modules/serupa-ds/skills/serupa/`.
- `start-` and `end-` utilities for every spacing step and fraction, with negatives (`start-4`, `end-1/2`, `-start-2`), the same as `inset-s-` and `inset-e-`. The docs already listed them, but only `start-auto`, `-full` and `-px` existed, so `start-4` did nothing.
- `theme.js` keeps `<meta name="theme-color">` on the page's surface, so on phones the status bar and the browser's address bar change with light and dark mode in all six themes. Before the stylesheets arrive it uses the token values (white, zinc-950); after, the body's own background, so a page that changes `--surface` gets its own colour. A `theme-color` meta the page writes itself is left as it is.

### Changed

- **Breaking.** Removed (Badge): the last of the `size` prop, which 4.0.0 removed. Badge no longer holds it back or warns about it (the `badge-size` warning is gone), so a `size` still passed from plain JavaScript now reaches the `<span>` as an ordinary attribute. TypeScript already rejected it. **Migration:** remove `size` from your badges; badges have one size (20px, `text-xs`). Nothing else changes.
- **Breaking.** Removed (Button): the press ripple, with its `.dk-btn__ripples` layer and the `--button-ripple-opacity`, `--button-ripple-duration` and `--button-ripple-fade-duration` component tokens. **Migration:** there is no replacement; remove any of those tokens you set, and any styles aimed at `.dk-btn__ripple`. The press (shrink to 97%) stays as it was.
- Button: letting go of a press now comes back to size on `ease-enter` over `motion-release` (300ms), with no overshoot; before, it sprang back on `ease-spring` and went about 9% past full size.
- Button: when loading starts, the label and icons blur a little (`blur-xs`) as they fade out and the spinner sharpens from the same blur as it fades in, so the two read as one change. Not under reduced motion.
- **Breaking.** Removed (RadioGroup): the `onChange(value, event)` alias, deprecated in 9.2.0, and its `radio-group-onchange` warning. TypeScript now rejects `onChange` on a RadioGroup; from plain JavaScript it reaches the group `<div>` as an ordinary change handler and gets the radios' bubbling change event, not `(value, event)`. **Migration:** rename `onChange` to `onValueChange` on each RadioGroup; it takes the same `(value, event)`. A single Radio's `onChange` is the native input event, as before.
- **Breaking (TypeScript only).** Changed (SidebarItem): its ref and event handlers are typed for `HTMLElement` instead of `HTMLAnchorElement`, because a group item renders a `<button>`, not a link: the old types promised an anchor that a group's ref and `onClick` never got. Nothing changes at run time. Handlers and refs you typed for `HTMLAnchorElement` still compile; what no longer compiles is reading an anchor-only property, such as `e.currentTarget.href`, from an inferred event, or `React.ComponentRef<typeof SidebarItem>` used as an anchor. **Migration:** on a link item, narrow first (`if (e.currentTarget instanceof HTMLAnchorElement) …`) or read the value from your own props; for a ref, type it `React.Ref<HTMLElement>`.

### Fixed

- AvatarGroup: a group too long for its box wraps onto more lines, each starting at the same edge, instead of widening the page on a phone.
- Avatar's initials in Arabic and other scripts whose letters join no longer join into a word. "محمد عبد الله" showed "ما" (the word "what"). The two initials are now kept apart with a zero-width non-joiner, so they show as two letters. This also applies to `initials()` and AvatarGroup.
- AvatarGroup's "+N" avatar is written in the locale's digits, as Badge's count already is: "+٣" and "٩٩+" in Arabic instead of "+3" and "99+".
- Button: in a flex row, a button with a long label now shrinks to its ellipsis instead of pushing the buttons beside it out of the row. Icon-only buttons and IconButton keep their square.
- Calendar: in Arabic, Persian, Hebrew and Vietnamese the weekday headers use the locale's narrow names, because the short name there is the full word or two words. They no longer run together or widen the grid. Screen readers still hear the full name.
- Card: in Safari, pressing a linked card near its edge no longer makes it spring back while the button is still held. The card shrinks as it's pressed, which left the pointer outside it, and Safari then dropped the press. The link now reaches a little past the edge while the card is pressed.
- CardHeader: in a narrow card the action drops under the title instead of squeezing it until words break mid-word.
- A Ctrl, Cmd, Shift or middle click on a linked Card opens another tab only for a web, `mailto:` or `tel:` link; a `javascript:` URL no longer opens a blank tab.
- Carousel docs: slides with text need at least 40px of inline padding while the previous and next buttons are on, so the buttons don't cover the ends of their lines on a phone.
- ColorPicker's hex field reads a code typed in full width by a Japanese or Chinese IME ("＃１Ｄ４ＥＤ８"). Before, it was refused as not a color.
- In ColorPicker's hex field, the Enter that confirms an input method's text (a Japanese or Chinese IME) no longer picks or rejects the code mid-typing; the next Enter does.
- ColorPicker's README lists the `--color-picker-invalid` token, which colors the swatches' border while invalid. It was in the tokens file and the CSS but missing from the table, so a theme couldn't find how to restyle the invalid state.
- CopyButton: the copy icon now cross-fades into the check instead of swapping instantly. Under `prefers-reduced-motion` it's a plain fade.
- DateRangePicker: on a phone, where the two months stack, the popup is one month wide and keeps 8px from both sides of the screen instead of running to its right edge.
- Divider: a label word longer than the line (a German compound, a URL) wraps between two short lines, so the page no longer scrolls sideways at 320px (WCAG 1.4.10).
- ErrorSummary: a link to a RadioGroup or a Rating by its id focuses the checked radio, or else the first one that can be picked, instead of leaving focus on the link.
- Fab: an extended FAB in a corner is never wider than the screen less its offset on both sides, so on a phone a long label ends in an ellipsis instead of pushing the icon off the screen.
- FileUpload: as the direct child of a grid or flex container, a long file name now gets its middle cut as it does elsewhere. Before, the name widened the FileUpload, in one case to 459px at a 320px width, and the page scrolled sideways, in RTL off the left edge.
- Resetting the form empties an uncontrolled FileUpload's list along with its input, instead of showing files the form no longer sends; a controlled list keeps its files on the input.
- FileUpload cuts a long file name in the middle, as Finder and Drive do. The last few characters and the extension stay visible, so "report-2025.pdf" and "report-2026.pdf" no longer look the same. The full name is the row's title, and screen readers read it once. The name is laid out in its own direction, so a Latin name in a right-to-left page isn't cut at its end.
- FileUpload writes file sizes in the reader's locale, the same way FormattedNumber `format="bytes"` does: "4,8 MB" in Indonesian and German, "2 kB" in English, Arabic digits in Arabic. This covers each listed size and the size in a "larger than" refusal. Each size is isolated with `dir="auto"`, so an English size in an RTL page no longer shows as "KB 2". `formatFileSize(bytes, locale?)` takes an optional locale and is unchanged without one.
- Combobox filtering, Highlight and typeahead keep Cyrillic й, ў and ї apart from и, у and і. Matching dropped their marks as if they were accents, so typing "мои" also found "мой" and "Киів" found "Київ". "ё" still finds "е", the way people type it.
- Combobox filtering, Highlight and typeahead no longer treat different words in Hindi, Bengali, Tamil, Thai or Japanese as the same. Matching dropped every combining mark, so typing "कम" also matched "काम", "ไข่" matched "ไข้" and "カス" matched "ガス". Now only accents are ignored, the same as before for Latin, Greek, Vietnamese, Arabic and Hebrew. Vowel signs, tone marks and Japanese voicing marks are kept.
- NumberInput and TimePicker read what a Japanese or Chinese IME types in full-width mode. "１４：０５" and "午後２：０５" were refused as times. "１，５００．５" was not read as a number, and "－５" became 5, losing its minus sign. Typed text is now normalized (NFKC) first, so it reads the same as half width.
- Heading breaks one long word or URL inside a flex row or grid column instead of widening it (`overflow-wrap: anywhere` in place of `break-word`); in a plain block it wraps as before.
- Highlight breaks a word longer than its box (a URL, a German compound), so at 320px the page no longer scrolls sideways (WCAG 1.4.10 Reflow).
- Icons, loaders, the Progress ring and Rating's stars no longer stretch to the width of their container before the stylesheet arrives. Each inline svg now carries `width="1em" height="1em"`, so on a slow page, or when bundle.css fails to load, an icon stays the size of the text around it instead of drawing a giant icon and then jumping when the CSS lands. The CSS still sets the size.
- Image: with a fixed `ratio` and no size of its own, the frame now takes its container's width, so it has its shape while the picture loads and keeps it if the picture fails. Before, it was 0x0 while loading and a 62px stub when broken, and the page jumped when the picture arrived. Give the frame (or the picture) a width for a smaller one.
- Image: in Firefox, a new `src` shows as loading until it arrives, instead of briefly as loaded with the old picture.
- Image: in Safari, a picture with `srcSet` no longer shows as broken for a moment as it mounts, which also hid the `viewable` button until the picture arrived. Safari says such an image is complete before it has picked a candidate. That no longer counts as a failure, and its load or error event decides.
- An Input with a mask keeps digits typed on an Arabic-Indic or full-width keyboard as 0-9 in its value, so a card number typed as ٤٢٤٢ or ４２４２ submits 4242.
- A masked Input with a leading prefix ("+62 999-9999-9999") reads an autofilled or pasted "+6281234567890" or "+62-812…" as 812…, instead of taking the prefix's 6 and 2 as typed digits.
- Input: the box can now be narrower than the native field's own width (about 244px, more with a prefix, suffix or count), so in a grid cell or a flex row it takes the room it's given instead of pushing the page sideways. The same holds for the fields built on it: Combobox, NumberInput, SearchInput, PasswordInput, PhoneInput, DatePicker and TimePicker. Beside a button in a flex row, give it `className="flex-1"` so it takes what the button leaves.
- Link breaks a long URL used as its text inside a flex row or grid column instead of widening it (`overflow-wrap: anywhere` in place of `break-word`); in a sentence it wraps as before.
- List's guide and its example now give an Avatar beside a written name `alt=""`. Each row link was read with the name twice ("Ada Lovelace Ada Lovelace ada@example.com"), and apps copy the example.
- LoadMore: after a load from the focused button, the button (pushed down by the new items) is scrolled back into view, so keyboard users see where they are instead of pressing again off screen. The README now says that a rejected `onLoadMore` promise is the caller's to show.
- LoadMore: a long `label` wraps onto more lines on a phone instead of being cut off with an ellipsis.
- On a narrow screen, a Menu submenu with no room on either side no longer runs off the edge of the screen; it slides back over its parent menu (WCAG 1.4.10). The same applies to any anchored layer whose min-width is wider than the room beside its anchor.
- Navbar: the small-screen links panel fades in and unrolls from the bar when it opens, and fades out when it closes, instead of appearing and vanishing at once. Reduced motion keeps only the fade.
- Navbar's small-screen menu panel wraps a long link label, and breaks an unbroken word, instead of scrolling sideways or cutting it off at 320px (WCAG 1.4.10).
- NotificationCenter's unread dot no longer disappears in forced colors (Windows high contrast). It had only a background, which forced colors painted as Canvas, the same as the drawer. It's now drawn in CanvasText, as Badge's indicator is.
- NotificationCenter's "Mark as read" buttons are each described by their row's title, so a screen reader hears "Mark as read, button, Invoice paid" rather than the same bare "Mark as read" on every unread row. The hover tooltip stays.
- PhoneInput reads digits typed on an Arabic, Persian or Bengali keyboard, or full width from a Japanese or Chinese IME (and a full-width "＋"). It dropped them, so someone in Egypt typing ٠١٠… saw nothing entered. They're now read as the ASCII digits they stand for, and the E.164 value is unchanged.
- PinInput keeps digits typed on an Arabic, Persian or Bengali keyboard, or full width from a Japanese or Chinese IME. It dropped them as "not a digit", so someone typing ٤٥٦٧ saw nothing happen. They're now read as the ASCII digits they stand for, so the value is still 0–9.
- PinInput size `sm` no longer zooms the page on iPhone when focused. Its hidden field took the 14px text, under the 16px at which iOS Safari zooms into a field. On iOS it now takes 16px, as Input, Select and Textarea do. The field is transparent, so nothing changes on screen.
- PinInput wraps a code that doesn't fit on one row even at 24px boxes onto a second row, so at 320px the page no longer scrolls sideways (WCAG 1.4.10 Reflow).
- Progress breaks a label word longer than the bar (a file name, a URL) and keeps the value's width, so at 320px the page no longer scrolls sideways (WCAG 1.4.10 Reflow).
- NumberInput and the other number fields read typed numbers in Pashto and Uzbek (Arabic script) correctly. With Latin digits these locales write 1.234,5, but the fields took the marks from their Arabic-Indic digits and read "1.234" as not a number.
- Serupa-purge: a mistake on the command line (`-o` or `--css` with no file name, an unknown option, a source or `--keep @file` that isn't there) now ends with a one-line message and the usage, exit code 2, instead of a stack trace or a file written to `undefined`.
- Serupa-purge: a symbolic link to a folder inside a source folder no longer crashes the scan when its name ends like a source file (`lib.js`); linked source files are still read, linked folders are skipped.
- Serupa-purge: a CSS escape for no character (`\0`, a surrogate, past U+10FFFF) in the stylesheet passed with `--css` reads as U+FFFD, as CSS defines, instead of stopping the run.
- Radio warns in development when it has no accessible name (no label and no aria-label), like Checkbox and Switch already did.
- Radio, Checkbox and Switch warn in development when given `label`. It isn't one of their props, so it landed on the `<input>` as an attribute and named nothing. Put the text in `children`.
- Rating: server HTML hydrated under a strict Content Security Policy (`style-src-attr 'none'`) shows each star's share again, so a read-only 4.3 no longer shows five full stars.
- SaveStatus: a new status ("Saving…", "Saved", "Couldn't save") now cross-fades with the one before it instead of swapping at once. Under `prefers-reduced-motion` it's a plain fade.
- SegmentedControl's `onKeyDown` now gets the root element as `event.currentTarget`, as its type says, instead of the segment button that had focus. It still runs before the control's own arrow-key handling, so `preventDefault()` there still stops it.
- Slider's `onKeyDown` now gets the root element as `event.currentTarget`, as its type says, instead of the thumb that had focus. It still runs before the slider's own key handling, so `preventDefault()` there still stops it.
- Slider: the value chip and the end mark labels move inward near the ends, so they stay inside the slider instead of hanging past it and widening the page on a phone.
- Slider's `showValue` chip writes the number in the locale's digits and marks when there's no `formatValue`, as Badge and Pagination do: "٤٠" in Arabic and "1.500" in Indonesian, instead of "40" and "1500".
- Splitter: collapsing the first pane with Enter or a double-click, and bringing it back, now slides instead of snapping (GN3b). The handle and second pane glide on `translate` while the first pane's clip opens or closes with them. Dragging, the arrow keys and a controlled `size` still move at once, and reduced motion snaps.
- Splitter: server HTML hydrated under a strict Content Security Policy (`style-src-attr 'none'`) gives the first pane its size again, so `defaultSize={30}` no longer shows a 4% pane until the separator moves.
- Stepper: going back to a step with `onStepClick` keeps focus on that step instead of dropping it to the page.
- Stepper: in a grid or flex item it takes the width it's given instead of its circles' width, so eight steps fit a 320px screen in compact mode there too (GN2b).
- Stepper: with many steps on a narrow screen, the lines shrink to 4px and the circles take the `sm` size, so eight steps fit 320px without scrolling sideways.
- A number given to `TableCell` as its child is written in the locale's digits, so `<TableCell>{318}</TableCell>` shows ٣١٨ under an ar-EG provider, as Badge and Pagination already do. It stays ungrouped, as given (1204 is still 1204 in en-US); for grouping, currency or units, pass `FormattedNumber`.
- Tabs: picking another tab while the line or the pill fill is still sliding starts the new slide from where it has got to, instead of jumping back to the last tab first.
- Text breaks one long word or URL inside a flex row or grid column instead of widening it (`overflow-wrap: anywhere` in place of `break-word`); in a plain block it wraps as before.
- Textarea: with `autoResize`, a server-rendered Textarea keeps its rows height after hydration under a strict Content Security Policy (`style-src-attr` without `'unsafe-inline'`).
- Timeline breaks a word longer than its body (a URL, a German compound) in the title, time and content, so at 320px the page no longer scrolls sideways (WCAG 1.4.10 Reflow).
- Toast: a gentle sideways flick (faster than 0.2 px/ms, the same as Drawer) now dismisses a toast; before, a flick had to be faster than 0.5 px/ms.
- Toast: on a phone, a toast's action goes under the text instead of squeezing it to about 90px, where words broke mid-word.
- Toaster: on a short screen, such as a phone in landscape, only as many toasts as fit show, and the rest wait under the "+N more" line, so the oldest no longer runs off the edge out of reach (GQ1b).
- TreeView: the chevron that opens and closes an item is a 24px target (WCAG 2.5.8) instead of 20px, with no change to the layout.
- TreeView: server HTML hydrated under a strict Content Security Policy (`style-src-attr 'none'`) keeps each row's indent, so the hierarchy shows instead of every row sitting at the same level.
- Ctrl+A (⌘A) in a multiple-selection TreeView picks every item on keyboard layouts whose A key types another script, such as Russian, Greek or Arabic.
- TypeToConfirm: a long `confirmLabel` wraps onto more lines instead of making the page scroll sideways on a phone or widening a grid column.
- TypeToConfirm accepts a phrase whose accents were typed or pasted as separate marks. "Café" pasted from a macOS file name, or typed by some Vietnamese input methods, is "e" plus an accent, and it never matched the "é" in the phrase, so the button stayed disabled. Both are now compared in the same Unicode form (NFC). A missing accent still doesn't match.

## [10.1.0] - 2026-10-27

### Added

- `announcePage()` for single-page apps: after a client-side route change it focuses the new page's main heading and says its title to screen readers, as a full page load would.
- EmptyState `suggestions` and `onSuggestion` show other searches to try after a search that found nothing ("Did you mean: quarterly"), and `onClearFilters` adds a "Clear filters" button. The words are the new labels `didYouMean` and `clearFilters`.
- Input `mask` keeps text in a pattern such as `"9999 9999 9999 9999"`, `"99/99/9999"` or `"AA99 **** **** ****"` as people type, paste or delete. The caret stays after the character it was after, and Backspace or Delete next to the pattern's own text removes the typed character beyond it. A digits-only mask gets the number keyboard on phones.
- `useShortcut(keys, handler, { description, group })` sets up a keyboard shortcut anywhere on the page while a component is mounted. It skips text fields (unless the shortcut has mod), open modals and IME composition, and the newest shortcut wins.
- `<KeyboardShortcuts />` is a help dialog, opened with "?", that lists every described shortcut by group with its keys in Kbd. It also takes `shortcuts` that aren't set up with `useShortcut`.
- LoadMore, the end of a paged list: "Showing 20 of 134" over a Load more button or infinite scroll. Each load says what it added to screen readers ("20 more loaded"), and focus goes to "You've reached the end" after the last page.
- Menu: the other HTML attributes (`id`, `data-*`, `aria-*`) and a ref now reach the menu panel, and the panel's `onKeyDown` runs before the menu's keys.
- NotificationCenter, a drawer of past notifications with read states (an unread dot, "Mark as read", "Mark all as read" and "Clear all"), and useToastHistory, which keeps the toasts shown for it.
- SaveStatus, the status line for autosave: "Saving…", "Saved 2 minutes ago" (kept current), or "Couldn't save" with Try again. "Saved" and errors are announced politely once, and it has Indonesian labels.
- TableActionBar, the bar above a table while rows are selected: "3 selected", your actions for them and "Clear selection". It's a group named by the count, reads a new count out, and when it hides with focus in it, focus moves to the table's "Select all" checkbox.
- `toast.undo({ title, commit, onUndo })` for the undo pattern. It shows a toast with an Undo button and runs `commit` once, when the toast closes without Undo (its time runs out, it's closed, or the page is left), or `onUndo` if Undo is chosen. There is a new `undo` label.

### Fixed

- Accordion: a word longer than the line (a German compound, a URL) wraps in the title and the content, so the page no longer scrolls sideways at 320px (WCAG 1.4.10).
- The shipped CSS drops leading indentation (about 7.5 KB off dist/bundle.css). Rules, banners and line breaks stay as they were.
- Loader and Switch drop their fallbacks for browsers without `color-mix()`. Every supported browser has it, so nothing changes on screen, and the CSS is slightly smaller.
- An Icon name in another spelling, such as `name="Home"` (the export's name) or `"arrow-forward"`, now warns with the name to use ("Did you mean "home"?") instead of only saying the icon is unknown.
- An IconButton given `aria-label` instead of `label` had no accessible name, because it set `aria-label={label}` over it, and the warning said the button needed an aria-label it had been given. `aria-label` now names it, and its title too, when `label` is missing.
- Image: a picture that fails to load stays in the frame, hidden under the fallback, so its className, style, id, `data-*` and ref keep working and a fixed-ratio frame keeps its size instead of collapsing to 0x0. A failed frame with no size of its own is at least --image-min-size wide.
- List: in right-to-left text, a row's text keeps its start padding on the right instead of sitting flush against the edge.
- The mask utilities' internal variables have shorter names (for example `--dk-mask-bottom-from-color` is now `--dk-mask-b-from-c`), so utilities.css and bundle.css are about 54 KB smaller. The classes and how they render are unchanged. These variables were never documented, but if you set one directly, use the new name.
- Menu: the items arrive with the menu as one, instead of one after another. The same goes for ContextMenu and a MenuSub's submenu.
- Rating: the stars shrink to fit a narrow grid column too, instead of holding the column at the full row's width.
- RelativeTime: with numeric "auto", "yesterday", "last month" and "last year" follow the reader's calendar instead of elapsed time (01:00 seen at 23:00 the same day now reads "22 hours ago"), and an invalid date warns once in development.
- Safari now honours the components' `user-select: none`. Safari reads only `-webkit-user-select`, so the text in Button, Menu, Combobox options, Avatar initials, Breadcrumb separators, Pagination ellipses, Input affixes, icons and the other spots that opt out of selection could still be selected there by a double-click or long-press.
- KeyboardShortcuts: `useShortcut(["G", "I"])` ran on a lone I, since only its last key was matched, and the help dialog listed it as G + I. Keys that aren't one key plus its modifiers are now not set up or listed, with a development warning.
- Sidebar: a group's nested items unfold and fold with its chevron (a fade and a clip from the top, as Accordion does) instead of appearing and vanishing at once.
- Sidebar: in the collapsed rail, an item whose label is an element (a span with a count, a translated node) gets its tooltip too, not only a string label.
- Splitter: when a parent collapses the first pane while focus is in it, focus moves to the handle instead of dropping to the page.
- Tabs: the pill fill slides to a new tab by clip-path instead of scale, so its round corners stay round mid-slide.
- Tabs: the tab list's scrollbar is hidden in Safari before 18.2 as well, which ignores `scrollbar-width`.
- Tabs: a long tab row in a CSS grid track or a flex row scrolls in its box instead of widening the page.
- ToggleGroup: an attached row too wide for its container wraps as separate toggles, as ButtonGroup does, instead of widening the page on a phone.
- ButtonGroup: an attached row in a CSS grid column wraps too, instead of widening the column.
- In TreeView and Menu, a Space typed within half a second of a letter is part of the typeahead word ("my files", "save as"), as in native lists, instead of picking or choosing the focused item.

## [10.0.0] - 2026-10-26

### Added

- `--button-group-divider`, the edge between two attached primary buttons in their text color, which keeps 3:1 on the button in all six themes.
- Calendar `monthYearPicker` shows native Month and Year menus in the header, so people can jump straight to a far month (a date of birth, an expiry) instead of paging month by month. Years and months stay inside `min` and `max`.
- CheckboxGroup with `required`: when the form is sent with no box checked, the browser now says "Select at least one option." Before, it showed its one-box message, "Please check this box if you want to proceed.", which reads as if every box were mandatory. The message is the new `selectAtLeastOne` label, in English and Indonesian.
- ContextMenu: the other HTML attributes (`id`, `data-*`, `aria-*`) and a ref now reach the menu panel, and the panel's `onKeyDown` runs before the menu's keys.
- EmptyState `announce` says its title and description to screen readers, politely, as it appears. A "No results" shown after a search or a filter was silent for screen reader users (WCAG 4.1.3).
- ErrorSummary, a box shown after a failed submit that lists the form's errors. Each error is a link that moves focus to its field and shows that field's label. The box takes focus when it appears and is named by its heading ("There is a problem" / "There are N problems", with Indonesian labels).
- Field `layout="horizontal"` for dense settings forms. The label sits in a 192px column (`--field-label-width`) on the control's first line, with the hint and error under the control, and the field stacks again on its own when it's too narrow. New tokens: `--field-column-gap`, `--field-label-width`, `--field-control-min-width`.
- Adding and removing files are announced politely ("report.pdf added.", "3 files added.", "report.pdf removed."), with new labels `filesAdded` and `fileRemoved`, in English and Indonesian.
- A dropped folder is refused with the new reason `'folder'` and a message (`fileFolder`), instead of being added as an empty file.
- A file that's already in the list is skipped with a message ("report.pdf is already added.", `fileAlreadyAdded`) and the new reason `'duplicate'`, instead of silently.
- Grid `columns` with `minColumnWidth` is "up to": `columns={3} minColumnWidth="240px"` shows three columns on a wide screen and fewer as they would get narrower than 240px, with no breakpoints. Before, `minColumnWidth` was ignored with a number.
- Grid `fill` stretches a short row's cells across the empty columns (auto-fit), so two cards on a wide screen share the width.
- Heading's `--heading-line-height-1` to `--heading-line-height-6` tokens, to set with a `--heading-size-*` override so a larger size gets its own line height.
- Icon's `mirror` prop. `'auto'` is the default and flips Material Symbols' directional icons (`arrow_forward`, `chevron_right`, `send`, `undo`…) in right-to-left text. `true` flips any icon and `false` flips none.
- Image `darkSrc`, a version for a dark color scheme. It follows the page's theme (`data-theme`, `data-mode`) and swaps when the theme changes, or the screen's preference where the theme follows it.
- Image `dim`, which darkens a loaded photo a shade in a dark color scheme (`--image-dim`).
- Image `sources` puts the picture in a `<picture>` with one `<source>` per version, for another crop on some screens (`media`) or a lighter format (`type`).
- A lazy Image whose `srcSet` lists widths gets `sizes="auto"` (before any `sizes` you give), so the browser loads the file that fits the frame's laid-out width.
- Motion roles for things that change in place and for loops. `motion-change-sm`, `motion-change-md` and `motion-change-lg` (150, 200 and 300ms) time a chevron turning, a panel opening and a fill moving to its value; `motion-loop-blink`, `motion-loop-progress`, `motion-ripple` and `motion-ripple-fade` time the caret, the indeterminate bar and the press ripple; `ease-settle` eases a press or a value arriving. Accordion, Badge, Button, Card, Carousel, Checkbox, Combobox, Drawer, Image, Meter, PinInput, Progress, Radio, SegmentedControl, Sidebar, Slider, SortableList, Stepper, Switch, Tabs and TreeView now use them, with the same timings as before, so changing a role reaches every component that moves that way. The component tokens that time these (`--accordion-duration`, `--progress-duration` and the rest) default to the roles.
- Smoother motion curves. New easings in three strengths, `ease-out-cubic`, `-quart` and `-expo`, `ease-in-cubic`, `-quart` and `-expo`, and `ease-in-out-cubic`, `-quart` and `-expo`; `ease-out-back`, which passes the end by about 4% and comes back; three real springs written as CSS `linear()`, `ease-spring-soft`, `ease-spring-snappy` and the wobbling `ease-elastic`, generated by `tools/tokens/spring.mjs`. Three new easing roles use them: `ease-pop` for something small popping into place, `ease-spring` for a press let go springing back, and `ease-celebrate` (elastic) for small, rare moments such as a success check landing, with rules on the Motion page for where it belongs. Each has a utility class (`.ease-out-expo`, `.ease-spring` and the rest). Added: stagger. `motion-stagger` (50ms, the new `delay-50`) is the gap between items of a group arriving one after another and `motion-stagger-limit` (300ms) the longest any item waits. The `stagger` utility class gives each child of its element that delay from its place, as `animation-delay` and as `--dk-stagger-delay` for your own transitions, and the new `animate-enter` class fades content in as it rises 8px into place, so `<ul class="stagger">` with `animate-enter` items lands them one after another. Under reduced motion `animate-enter` only fades and the stagger delays are dropped. Changed: the easing roles take the smoother curves, so every component's motion feels more polished with the same durations. `ease-enter` is now `ease-out-quart` (was `ease-out`), `ease-move` `ease-in-out-cubic` (was `ease-in-out`) and `ease-settle` `ease-out-expo` (was `ease-out`). `ease-exit` stays `ease-in`, which moves from the first frame, so closing never feels sluggish. Nothing to change in your code; set the role back on `:root` (for example `--ease-enter: var(--ease-out)`) to keep the old feel.
- `ease-fling` (`ease-out-cubic`), the curve for something the hand let go of mid-motion carrying on to rest. Changed: a flicked Drawer or Carousel now carries on at the finger's speed. Before, it switched to a speed of its own the moment you let go. The settle runs on `ease-fling` for three times the distance left divided by the finger's speed (between 150 and 400ms), so it starts exactly as fast as the finger was moving and slows to rest. A release from a standstill, or a flick back, returns briskly. Drawer and Carousel now share one gesture-speed helper, so a flick reads the same in both.
- `motion-release` (300ms), the time a press let go takes to spring back. Changed: a press now springs back. Button, Badge, Card, Checkbox, Radio, Switch, SegmentedControl and Stepper still shrink in 100ms while held (`motion-press` with `ease-settle`), and on release they spring back to size with a real spring (`ease-spring`, over `motion-release`) that overshoots a touch and settles, instead of easing straight back. Nothing to change in your code; `--button-press-duration` and `--badge-press-duration` still time the press itself. Under reduced motion nothing scales, as before.
- `motion-sequence` (50ms), the offset between the steps of one entrance. Changed: Dialog and a modal Drawer enter as a sequence. The backdrop starts fading in, and the panel follows `motion-sequence` later, so the page dims and the panel arrives on it. They still leave together. Changed: Menu's items arrive one after another as it opens. Each fades and drops 4px into place `motion-stagger` (50ms) after the one before, counted across groups and capped at `motion-enter-sm`, so a menu of any length is in within 300ms. Closing still fades the menu as one. ContextMenu and submenus do the same. Under reduced motion the items arrive with the menu.
- Toast: swipe to dismiss on touch screens. A toast dragged sideways follows the finger and fades as it goes. Let go past a third of its width, or flicked, it carries on at the finger's speed on `ease-fling` and closes. Otherwise it slides back. Its time stops while it's under the finger. Vertical drags still scroll the page, mouse drags do nothing, and the close button stays for everyone else. Under reduced motion a swiped-away toast fades instead of flying off.
- `withViewTransition(update, { types? })` runs a state change as a View Transition, so what it moves glides to its new place instead of jumping, like a list reordered or filtered, a card expanded, or a layout switched. React state set inside it is flushed before the browser takes its "after" picture. Where View Transitions are missing, the change just happens. Added: `base.css` times every View Transition with `motion-change-md` and `ease-move`, and under reduced motion only crossfades, so nothing travels. That covers your own `document.startViewTransition()` calls too. Added: the utility classes `view-transition-match` (`view-transition-name: match-element`, so each element travels as itself) and `view-transition-none`.
- Popover: the other HTML attributes (`id`, `data-*`, `aria-*`) and a ref now reach the panel, and the panel's `onKeyDown` runs first and can keep Escape from closing it.
- Public types: every component prop has its own description on hover (40 props had none, mostly the second of a pair such as `nextLabel`, `max` and `endLabel`, and pass-throughs such as `href`, `target` and `disabled`). Calendar's four props for DateRangePicker are no longer in the public types, so they don't autocomplete. `TabListProps`, `TableHeadProps`, `TableBodyProps`, `TableFootProps` and `MenuSeparatorProps` are exported like every other part's props. A new check, `tools/test/public-docs.mjs`, keeps all three that way.
- SortableList: a press on a handle without moving picks the row up, as Space does, and a press on another row's handle drops it in that row's place, so a row can be moved without dragging (WCAG 2.5.7).
- Splitter: a press on the handle without dragging, then a press anywhere else in the Splitter, puts the handle there, so the panes resize without dragging (WCAG 2.5.7). Pressing the handle again, Escape or leaving it cancels. New label `splitterPlace`, said after the first press.
- `withoutTransitions(change, element?)` does the same for apps that set `data-theme` on a section themselves.
- TimePicker: the list now enters like Menu, Popover and Combobox. It fades in and grows from the edge facing the field over `motion-enter-sm`, as a transition from `@starting-style`, so closing it mid-way never restarts the motion. Under reduced motion it only fades. The motion gate now opens a TimePicker too.
- Toast `autoDismiss` option. Every toast goes by itself after its duration unless `autoDismiss: false`, which keeps it until it's closed, for a message someone has to act on. `duration: 0` still keeps a toast up too.
- `<Toaster duration autoDismiss>` set the time and whether toasts go by themselves for the whole app; a toast's own options win.
- TypeToConfirm, a field and a destructive button for actions that can't be undone. The button works only once the person types the phrase (usually the name of what's deleted). Enter confirms, paste is allowed, case-insensitive matching is optional, and it has Indonesian labels.
- Input (and the fields built on it), Textarea, Select, Checkbox and Radio show the `invalid` border for a native constraint they fail (`required`, `type="email"`, `pattern`…), once people have edited the field or tried to send the form (`:user-invalid`), never on first paint.
- Input and Textarea can report a failed native constraint (`required`, `type`, `minLength`, `min`, `max`, `step`, `pattern`) in the provider's language rather than the browser's, through a new `invalidValue` label. `idLabels` has Indonesian messages. English keeps the browser's own, and a message set with `setCustomValidity` still wins.

### Changed

- Accordion no longer animates its height (grid-template-rows), which laid the page out on every frame. Opening, the content takes its height at once and unfolds over it with a fade and an opening clip (200ms, ease-enter); closing, it keeps its height while it fades and folds back (150ms, ease-exit), then gives it up. Both are transitions, so a quick second press turns back from where it is. With reduced motion it fades instead of opening at once.
- The README sends sets of ToggleButtons, such as text formatting, to Toolbar.
- Carousel's `label` is optional when the carousel is named another way, by `aria-label` or by `aria-labelledby` pointing at a visible heading.
- DatePicker's and DateRangePicker's calendar popup fades and shrinks back over 100ms when it closes, instead of vanishing (where the browser can keep it in the top layer: Chromium today), with the calendar kept, inert, until the fade ends. It enters with a transition rather than keyframes, so closing it mid-way turns back from where it is. Reduced motion: the fade alone.
- Dialog fades and shrinks out over 150ms when it closes, with its backdrop, instead of vanishing (where the browser can keep it in the top layer: Chromium today). It enters with a transition rather than keyframes, so closing it mid-way turns back from where it is, and a Dialog open on arrival is shown from the first frame instead of fading in. Reduced motion: the fade alone.
- Drawer slides back out to its edge over 200ms when it closes, with its backdrop fading, instead of vanishing (a modal drawer where the browser can keep it in the top layer, Chromium today; a non-modal one everywhere). It slides in with a transition rather than keyframes, so closing it mid-way turns back from where it is, and a Drawer open on arrival is shown from the first frame. Reduced motion: the panel fades instead of sliding.
- The focus ring of Input, Textarea, Select and PinInput now shows at once instead of fading in over 100ms, and still fades out on blur. Focus is never late, PinInput's ring moves straight to the next box as you type, and a field focused as a Popover opens no longer animates on its first frame. That was the last mount motion the motion gate knew of.
- Each locale and set of options builds its Intl.NumberFormat once, so a table of 1,000 numbers re-renders in a fraction of the time.
- Pagination, Breadcrumb, Calendar and Menu draw one chevron that flips, instead of a hidden pair for each direction.
- The generated icon table (`dist/js/material/icons.js`) ships without a source map. The map was 3 MB of the package and had nothing to step through.
- Image's loading placeholder no longer pulses the whole frame's opacity (which also faded the remove button). A lighter band sweeps through the placeholder fill every 2s with `ease-move` (ease-in-out), the same look and timing as Loader's skeleton, on `translate`, which the compositor runs. Right to left it sweeps from the right. With reduced motion or forced colors the fill is still. New token: `--image-shine` (default `surface`).
- Image respects a reader who is saving data (Data Saver or `prefers-reduced-data: reduce`). Only `priority` pictures load at once, and each `srcSet` loads its smallest version.
- With no `fullSrc`, the viewer shows the largest `srcSet` candidate instead of `src`, which is often the smallest.
- The package now says it is not open source: package.json has "license": "UNLICENSED", and a LICENSE file (all rights reserved) ships with it. The open-source works it includes keep their own licenses, in licenses/.
- Loader's text shine and skeleton shimmer now move on `translate`, which the compositor runs, instead of `background-position`, which repainted every frame. They look the same: the same 2s `ease-in-out` sweep, the same stops and colors, and plain text or a still fill under reduced motion and forced colors. The skeleton's bone gets `overflow: hidden` and a `::after` layer three bones wide that slides through it. The text variant's label gets a `.dk-loader__glint` child: a window holding a full-color copy of the words (generated content, so it isn't read and `textContent` is unchanged). In browsers without `color-mix()` the words are plain text, as before. Right to left, both sweep from right to left.
- Menu, ContextMenu and MenuSub's submenus fade and shrink back over 100ms when they close, instead of vanishing (where the browser can keep them in the top layer: Chromium today), with their items kept, inert, until the fade ends; a submenu open when its menu closes now closes with it. They enter with a transition rather than keyframes, so closing one mid-way turns back from where it is, and a Menu open on arrival is shown from the first frame. Reduced motion: the fade alone.
- A Menu opens as its button is pressed with a mouse, so the pointer can be dragged onto an item and let go there to choose it. A quick click still opens it and leaves it open; touch, pen and keys are as before, and a trigger with its own `onClick` still opens on the click.
- One spinner across the library. Loader's ring is now a quarter arc on its track that turns once a second (`motion-loop-spinner`, `ease-linear`), instead of an arc that grew and shrank as it turned every 2s. Only the drawing turns, so nothing is repainted on each frame. Button, IconButton, Fab, Badge and SearchInput use it. Switch's pending ring now looks the same (a quarter arc on a faint track of its color) and turns at the same speed, as the indeterminate circular Progress already did.
- Under reduced motion, spinners no longer turn. Loader's ring and spokes, Switch's pending ring and the indeterminate circular Progress stand still and breathe between full and half strength over 2s. Button's and Badge's spinner only fades in, without growing.
- Popover fades and shrinks back over 100ms when it closes, instead of vanishing (where the browser can keep it in the top layer: Chromium today), with its content kept, inert, until the fade ends. It enters with a transition rather than keyframes, so closing it mid-way turns back from where it is, and a Popover open on arrival is shown from the first frame. Reduced motion: the fade alone.
- A toast with an action now goes after 5 seconds like any other, rather than staying until closed. Its time still stops while it's hovered or focused (F8 reaches it). Pass `autoDismiss: false` to keep the old behaviour.
- A closing toast fades and slides back toward its edge over 150ms instead of vanishing, inert while it goes, and the toasts left glide to their new place over 200ms instead of jumping (FLIP, on translate; at once with reduced motion). Toasts enter with a transition rather than keyframes, and ones there as the Toaster arrives are shown from the first frame. Reduced motion: toasts only fade.
- A toast pushed into the waiting line shrinks and fades toward the "+N more" line instead of sliding off like a closed one. That line now fades in and out and glides with the toasts, rather than appearing at once and jumping when the pushed-out toast goes.
- Tooltip fades and slides back toward its element over 100ms as it hides, instead of vanishing (where the browser can keep it in the top layer: Chromium today). One handed over to the next tooltip during the warm-up still goes at once, so two never show together. Reduced motion: the fade alone.
- On touch screens (`pointer: coarse`), Checkbox, Radio, Switch, Slider, SegmentedControl and Breadcrumb take a press 44px high, as Apple and Material ask, without moving anything. In a CheckboxGroup or RadioGroup the press area stops halfway into the gap, so two never overlap. The Splitter's 8px handle takes a 24px-wide press. With a mouse they keep the 24px of WCAG 2.5.8.
- Link's and BreadcrumbItem's `as` is typed. Their props and `ref` are those of the element `as` names, so `<Link as={RouterLink} to="/settings">` type-checks with RouterLink's own props (a missing or misspelled `to` is an error). Without `as`, they are an `<a>`'s, as before. `LinkProps` and `BreadcrumbItemProps` are now generic types (`LinkProps<typeof RouterLink>`), with the own props in the new `LinkOwnProps` and `BreadcrumbItemOwnProps`.

  **Migration.** Only TypeScript is affected; nothing changes at runtime.
  - Remove the casts or spreads that got router props past the old types. Before: `<Link as={RouterLink} {...{ to: "/x" }}>`. After: `<Link as={RouterLink} to="/x">`.
  - Props that the `as` component doesn't take are now errors. Pass only the props that component accepts. Without `as`, pass only `<a>` props.
  - `interface MyLinkProps extends LinkProps` still works for the `<a>` case. To extend a router link's props, use a type: `type MyLinkProps = LinkProps<typeof RouterLink> & { … }`.
- `@types/react` (19) is an optional peer dependency. The package's types import React's, so npm now tells a TypeScript project with the wrong major, while a JavaScript project still installs nothing extra.

### Fixed

- In Safari, a closing Accordion item could lose its height as the fold began. It now keeps its height until the fold ends, as in Chrome and Firefox.
- Accordion: opening or closing an item no longer makes everything below it jump. The panel's height now grows and shrinks over the same 200ms (150ms closing) as its fade and unfold, so the content below slides. A second press mid-way turns back from where it is. Under reduced motion the height still changes at once, with the fade alone.
- Announcements from Button, Badge, Loader and toasts are no longer held back for as long as the system clock was set back; the wait before the next message is at most 500ms.
- Pressing Pagination's next arrow on the second-to-last page, or Calendar's month arrow into the month holding `min` or `max` (in DatePicker and DateRangePicker too), disabled the arrow under focus, so focus fell to the top of the page and keyboard and screen reader users lost their place. Focus now moves to the other arrow, as Carousel's arrows do.
- Badge's cut label is now readable. When a text label is cut with an ellipsis, the full label shows as the badge's `title` on hover, as Button's does. It updates when the badge is resized. A badge with its own `title`, `aria-label` or `aria-labelledby`, and a count badge, get none.
- Base.css: under reduced motion, the page-wide rule that makes transitions instant now leaves components alone, so their own short reduced-motion fades (a Combobox or TimePicker popup appearing) work with base.css loaded too. Before, it turned them into a hard pop.
- A rejected promise from Button's `onClick` was marked handled by Button, so it never reached `window`'s `unhandledrejection`, Sentry or other error reporting. Button now rethrows it after ending the loading, so it's reported once, as it would be without Button.
- In an attached ButtonGroup or ToggleGroup, a small icon-only button showed less than its 24px target, under the WCAG 2.2 minimum (2.5.8). The buttons on either side overlap it by 1px, the one before it too when it's pressed, hovered or focused. It's now wider by both overlaps in a row, and a small button is taller by them in a column.
- An attached ButtonGroup wider than its container wraps as separate buttons (with `data-wrapped`) instead of scrolling the page sideways, and joins again once there's room. ButtonGroup is now a client component.
- A Calendar left open past midnight now moves today to the new day by itself.
- Card with `href`: a Ctrl, Cmd or Shift click, or a middle click, on the card's body text now opens the link in a new tab. Before, a modified click navigated the current tab away, and a middle click did nothing.
- Carousel kept no name when given `aria-label` instead of `label`, because its own `label` overwrote it with nothing; the region was read with only its role and the missing-name warning fired. `aria-label` now names it when there's no `label`.
- Carousel: the current dot widens by letting go of a clip instead of growing its width, so it moves on the compositor, keeps its round ends, and the other dots no longer shift when it changes.
- Carousel: a flick changes the slide though it's short of 40px, a drag past the first or last slide (without loop) meets resistance, the slide settles at the finger's speed, and a loop carries on past the last slide to the first (and back) instead of rewinding across every slide.
- Checkbox: an indeterminate box, and a select-all box with some boxes checked, show their dash in server-rendered markup before the script runs (data-indeterminate), instead of a plain empty box.
- ColorPicker's hex field no longer flashes invalid while a code is typed (only a code that can't be a color, or a short one on Enter), and a pasted code with spaces round it is trimmed before it's cut to length.
- ColorPicker's browser color well shows empty with nothing picked, and picking black there now chooses it.
- An invalid ColorPicker (in a Field with an error, with `invalid`, or a required one submitted with nothing picked) now shows it on the swatches: their border takes the danger color, overridable with the new `--color-picker-invalid` token. Before, only the Field's message said so.
- A press on Combobox's box outside the text field (the left icon, the side padding, a tag) left focus where it was, though the box shows a text cursor. It now focuses the field with the caret at the end, as Input does.
- Combobox: the list fades and shrinks out on close, as Menu, Popover and DatePicker do, instead of vanishing in one frame.
- Container: the maximum width is the content's, with the side padding outside it, so `size="prose"` keeps a 672px line at every screen width (each size's box is now up to 64px wider on large screens). The side padding is never less than the screen's safe area, so content stays clear of a notch in landscape.
- CopyButton with a `value` that returns a promise hands the copy to the clipboard within the press (a ClipboardItem holding the promise), so Safari no longer refuses it once a fetch outlasts the press. Browsers without ClipboardItem write the text once it's there, as before.
- FormattedNumber and NumberInput write a currency with the same decimals in every browser. Safari and Firefox ship older CLDR data than Node and Chromium, so "Rp 150.000" from the server became "Rp 150.000,00" in the browser and failed hydration. The decimals now come from a table, unless your options set the rounding.
- A press on DatePicker's box outside the text field (its side padding, past the calendar button) left focus where it was, though the box shows a text cursor. It now focuses the field with the caret at the end, as Input does. A press inside an open calendar is still the calendar's.
- DatePicker and DateRangePicker: the calendar scales in from the point facing the field instead of its centre.
- Dialog no longer jumps to the top-left corner as it closes. It was centered only while open, so for the 150ms fade out the panel sat in the corner; it now shrinks and fades where it stood. The dialog also clips rather than hides its overflow, so focusing the panel's first control can't scroll it.
- Breadcrumb, Calendar, Pagination, Progress, List and Table follow the nearest `dir`, so a `dir="ltr"` block on a right-to-left page no longer shows backwards chevrons, an indeterminate bar running the wrong way, or the selected bar on the wrong edge.
- Drawer slides in and out smoothly from every side. A right or bottom drawer was placed against its edge only while open, so as it began to close the panel jumped to the opposite edge and slid from there. Opening, focusing the first control while the panel was still off-screen scrolled the drawer, so the panel appeared most of the way in on the first frame and the slide played out of view; the drawer now clips rather than scrolls its overflow.
- Drawer: swipe to close reads the finger's speed over the last 100ms, so a slow drag that ends in a flick closes it and a flick back keeps it open; let go, the panel carries on from under the finger (back into place, or out past its edge before it closes) instead of jumping.
- After ErrorBoundary's Try again (or a custom fallback's `reset()`, or a `resetKeys` change while focus was in the fallback), the fallback went with focus in it and focus fell to `<body>`, so keyboard and screen reader users were sent back to the top of the page. Focus now moves to the first focusable part of the recovered content, or, when it has none, to its first element for that one move.
- A required Field group was not read as required. The `*` is hidden from screen readers and a fieldset can't carry `aria-required`, so `<Field group required label="Contact by">` was announced with no mention of it. The legend now says "Required" in words, hidden from sight (the `required` label), so the set is read as "Contact by, Required" whatever it holds.
- A file dropped just outside a FileUpload no longer opens in the tab, replacing the page and losing the form. While a FileUpload can take files, a file drop that nothing else handled is stopped on the document.
- Removing a file moves focus to the next file's remove button, or the one before it, rather than back to the choose button. A keyboard user clearing several files stays in the list.
- FormattedNumber and `formatNumber` no longer throw on options Intl rejects (a currency like "US", a unit like "km/h", or minimumFractionDigits above maximumFractionDigits), which unmounted the page. They write the plain number, with a `number-options` warning in development.
- `bytes` sizes that round up to 1024 take the next unit: 1,048,575 is "1 MB", not "1,024 kB", and 1023.9 is "1 kB". Fractional bytes round to whole ones.
- A Grid inside another took the outer Grid's `gap` and `minColumnWidth` when it had none of its own. It now starts from its own defaults.
- Highlight no longer shifts option text as you type. Inside an option or menu item a match keeps the text's weight and is underlined instead of turning semibold, so the letters don't widen on each keystroke and the ellipsis stays put. Elsewhere it's still semibold.
- Icons drawn by name now recover from a failed load. Before, if the icon chunk failed once (a network blip, or a deploy that removed the old chunk), every Icon given a `name` stayed empty for the rest of the visit, with no message. Now the failure is forgotten, so the next Icon loads again. An Icon left empty tries again when the browser is back online. In development, it warns once with the reason (`icon-load`).
- `<Icon name="arrow_forward">` and `<Button rightIcon="arrow_forward">Next</Button>` pointed the wrong way on a right-to-left page.
- Icon's `size` given as a number in a string (`size="20"`) is now 20px. It used to set an invalid font size, so the icon silently stayed 24px.
- IconButton inside a Tooltip no longer sets its own `title`, so the native tooltip doesn't show on top of the Tooltip. IconButton now leaves out the title whenever the button has `aria-describedby` or `aria-labelledby`, which is what a wrapping Tooltip adds, so `noTitle` isn't needed there. The README now points to `role="label"` for a Tooltip that repeats the label, so the name isn't read twice.
- A server-rendered Image still loading when the page hydrated was hidden and then faded in. A large picture that had already painted in part disappeared and came back. Pictures that hydrate from server HTML now stay shown; only ones that mount on the client fade in.
- A server-rendered Image was invisible until React hydrated, and never appeared without JavaScript, so a hero picture's Largest Contentful Paint waited for the script. Server HTML now shows the picture as soon as it arrives. Once the script runs, a lazy picture still loading fades in when it arrives, and a `priority` one is never hidden.
- Image's viewer had no loading state and no fallback. A large full-size picture showed an empty dialog while it loaded, and the browser's broken-image icon if it failed. It now has the frame's placeholder, in the picture's shape, and the frame's fallback.
- The viewer's picture has `alt=""`, since the Dialog's title already names it, so screen readers don't read the alt text twice.
- Bundling serupa-ds with esbuild (and the tools built on it) no longer prints ten "Ignoring this import because … marked as having no side effects" warnings. Ten modules imported only types as `import { type X }`, which left a bare `import "…"` in the build. They now use `import type`, and lint keeps it that way.
- InlineEdit no longer pulls focus back after an async `validate`. If you press Enter and then Tab away while the check runs, focus stays where you went when it settles. Focus returns to the button only if it was still in the field, or nowhere.
- An InlineEdit with an empty value and no `placeholder` now always shows its pencil, so the button can be found on devices with hover. Before, it was an empty, invisible button until hovered or focused.
- Input: a press anywhere on the box (an icon, the side padding, the count or the gap by a prefix) focuses the field with the caret at the end. Before, about 40px on each side of a large Input with icons showed a text cursor but did nothing.
- Kbd: Home, End, Page Up, Page Down, Caps Lock, Insert and Fn are named keys, with symbols on Apple devices (↖ ↘ ⇞ ⇟ ⇪) and spoken names everywhere. A name can be written with spaces, `_` or `-`, so `page_up` and `Page Up` both work.
- A component's bundle now carries only its own built-in words and the shared ones, not every component's: importing only Button ships about 1.9 KiB gzipped less. `useSerupa().labels` and `enLabels` still hold every word.
- Link: an external link's new-tab icon stays on the line of the last word. In a narrow column the icon could wrap onto a line of its own; now the last word of a text label and the icon sit in a `white-space: nowrap` span.
- List: an `aria-current` in a ListItem's `linkProps` is kept. Before, the item always set its own (`"true"` when `selected`, none otherwise), so `linkProps={{ 'aria-current': 'page' }}` never reached the link.
- Lists without bullets keep their list role in Safari. WebKit drops list semantics from a `<ul>` or `<ol>` styled `list-style: none` outside a `<nav>`, so VoiceOver stopped saying "list, 6 items". List, SortableList, Timeline, Grid and Stack as `ul`/`ol`, the Toaster, FileUpload's chosen files and AvatarGroup's "more" popover now set `role="list"`; your own `role` still wins on Grid, Stack and List.
- A link or button row in List shaded as a whole on hover, but a press on its trailing meta ("3 days ago") did nothing. The row's link or button now covers the whole row; trailing actions still take their own presses.
- Loader: right to left, the pixel grid is mirrored, so its patterns start from the inline start like the glint and the skeleton sweep. The drawing also sets max-width: none, so base.css's svg rule no longer takes a pixel off a Button's loading ring.
- A malformed locale no longer unmounts the page. Intl throws on a tag like `en_US` (common from a server's `LANG` or Java), so `<SerupaProvider locale="en_US">` broke every component that writes a date, number or relative time. Underscores are now read as hyphens, and a tag Intl can't read at all is skipped for the provider's or the browser's locale, with a `bad-locale` warning in development. `formatNumber`, `relativeTime` and `useLocale` mend the locale the same way.
- Meter: the fill is the track's full length and slides on translate to a new value, instead of growing its width, so it moves on the compositor and its rounded end keeps its shape; right to left it fills from the right.
- Meter: with showValue and the default words, the shown value now says the zone outside the best one ("92%, high"), the same words as the read-out, so the warning isn't only the bar's color (WCAG 1.4.1).
- Motion roles in components: hover and focus color changes use `motion-hover` with `ease-move`, and popups, toasts and drawers use the enter roles with `ease-enter`, at the same speeds as before, so changing a role now moves them. Switch, Checkbox and Radio answer a toggle in 100ms (`motion-press`) instead of 150ms, as the Motion page asks for feedback.
- Navbar: on small screens the brand shrinks and ends in an ellipsis when the actions are wide, so the menu button always stays on screen and the page never scrolls sideways (WCAG 1.4.10). The README lists the 'prose' size and says to keep actions compact below 768px.
- Navbar: with `sticky`, a field reached with Tab is no longer left a few pixels under the bar in Safari (WCAG 2.4.11).
- NumberInput: a press anywhere on the box (the icon, the side padding, the gap by a prefix) focuses the field with the caret at the end, as Input's box does. The − and + buttons work as before.
- Pagination: the row stays on one line. When it's wider than its box (the defaults need about 340px, so a 320px phone column wrapped the next arrow onto its own line), it shows fewer siblings and then fewer boundaries until it fits, and goes back to what you asked when there's room again.
- PasswordInput: a press anywhere on the box (the icon, the side padding) focuses the field with the caret at the end, as Input's box does. The reveal button works as before.
- PasswordInput: showing or hiding a long password keeps the caret in view, instead of scrolling the field back to its start.
- PhoneInput: a country picked from the menu cuts the number to its length from the digits as typed, not from what the last country left. Before, arrowing through the menu (each arrow is a change) left the number cut to the shortest country passed on the way.
- A press on PhoneInput's box past the number field left focus where it was, though the box shows a text cursor. It now focuses the field with the caret at the end, as Input does.
- In forced-colors mode (Windows high contrast), focusing a PinInput painted the whole selected code in HighlightText over the first box and hid its digit. The hidden field now stays transparent there too.
- PinInput: in a narrow container the boxes shrink together and stay square, down to 24px each, so six lg or eight md boxes fit a 320px screen instead of running into the gutter.
- Popover: scales in from the point facing its trigger instead of its centre.
- Menus, popovers, tooltips and other anchored layers read fewer styles while they follow their trigger: a scroll re-places an open layer with one style read instead of four, since the gap and the page's direction are read when it opens or resizes.
- Menu, Select and other anchored layers line up with their trigger at rest when it opens them while pressed (a Button shrinks on press), so a menu opened by a mouse press in Firefox no longer sits a few pixels off once the button is let go.
- Progress: the fill is the track's full length and slides on translate to a new value, instead of growing its width, so it moves on the compositor and its rounded end keeps its shape; right to left it fills from the right.
- Progress: in forced colors the ring's track is GrayText, so the Highlight arc stands apart from it in every high-contrast theme.
- A bundler that doesn't read the package's `"sideEffects"` now leaves out every part of Serupa a project doesn't import. Before this, an empty `import "serupa-ds"` kept about 48 modules: the label text, the phone country table and the currency table. The cause was top-level calls without `/*#__PURE__*/`. Webpack, Rollup with its resolve plugin, Vite and esbuild already left them out.
- RadioGroup: the arrow keys now wrap from the last radio to the first and back in Safari too, as the radio group pattern asks. Safari stopped at the ends.
- Rating: in a box narrower than the row, the stars shrink alike to fit, down to the sm size, so ten lg stars no longer push a phone screen sideways.
- Rating: with base.css loaded, a fractional or half star is drawn whole and clipped to its share, instead of shrunk to a tiny star by base.css's svg max-width.
- An invalid Rating (in a Field with an error, or with `invalid`) now shows it on the stars: the empty ones take the danger color, overridable with the new `--rating-invalid` token. Before, only the Field's message said so.
- Rating: with `clearable`, Space on the picked star clears the rating, as its keyboard table says. A browser clicks a radio on Space only when it isn't checked yet, so this did nothing before.
- SearchInput: a press anywhere on the box (the search icon, the side padding) focuses the field with the caret at the end, as Input's box does. The clear button works as before.
- SegmentedControl: the selection no longer stretches while it slides between segments of different widths. Its border used to grow up to 2.5 times thicker and its corners went oval, because it changed size by `scale`. It now slides by `clip-path`, which the compositor still runs, cut to the selection's shape with its 1px border and round corners all the way. At rest it looks exactly as before.
- SegmentedControl: the indicator slides on translate and scale instead of left and width, so the move runs on the compositor. Before the script runs, the selected segment shows the indicator's surface itself, so a server-rendered page shows the choice from the first paint.
- SegmentedControl: when the segments don't all fit, they share the width by content, so short labels stay whole and only the long ones end in an ellipsis; a cut label shows in full as its segment's title on hover.
- Under a strict Content Security Policy (no `'unsafe-inline'` in `style-src-attr`), server-rendered Progress, Meter, Slider, ColorPicker and the other style-setting components now show their values after hydration in Firefox too. Firefox empties a style attribute it blocks, so there was nothing to apply again; the styles now come from what React hydrated the element with.
- In Firefox, on a page whose Content Security Policy blocks style attributes, server-rendered Progress and Meter fills, Slider thumbs and the other styles set on the server now apply once the page hydrates. Before, they stayed ignored until the value changed.
- Sidebar: collapsing or expanding keeps focus in the item it was in, such as a nested link's group button in the rail, instead of dropping it to the page.
- SortableList drops a dragged row where the pointer is let go. A release that came right after a move, before that move had rendered, dropped it at the earlier place, or not at all.
- SortableList: rows that change place while you drag or move one with the keyboard glide to their new slot, and a dropped row settles into its slot, instead of jumping. Reduced motion moves them at once.
- Splitter: a press whose pointer has already ended (Firefox throws on capturing it) no longer throws from the handler, and the drag still follows the pointer.
- A Splitter pane whose content overflows takes Tab focus, so it can be scrolled from the keyboard when nothing inside it is focusable (WCAG 2.1.1), as Dialog's and Drawer's bodies already do. It shows the focus ring while focused.
- Switch: the thumb slides on translate instead of inset-inline-start, so it moves on the compositor without laying out the row each frame; right to left still ends on the left.
- Table: with `stickyHeader`, a link or control reached with Shift+Tab is no longer left partly under the header in Firefox (WCAG 2.4.11).
- Tabs: the selected tab's line (and the pill's fill) slides and stretches from the tab selected before instead of jumping, over 200ms; at once with reduced motion.
- Textarea: a press anywhere on the box (the count row, the border) focuses the field with the caret at the end, as Input's box does.
- Switching theme with theme.js no longer starts a transition on every control. A page of 20 rows started about 200 of them while the page surface switched at once, so the page changed color unevenly. The switch now finishes each color transition at once, so every color changes together, while motion runs on: a menu picked from fades out and a dark-mode Switch slides.
- A press on TimePicker's box outside the text field (its start padding, past the clock button) left focus where it was, though the box shows a text cursor. It now focuses the field with the caret at the end, as Input does.
- TimePicker: the list fades and shrinks out on close, as Menu, Popover and DatePicker do, instead of vanishing in one frame.
- Toast stacks no longer jump when a toast is pushed into the waiting line. At the top of the screen, the toast that was pushed out was put back at its old place in the list, ahead of the one it had been under; that toast faded in again and dropped below it, then jumped back. Each leaving toast now stays after the one it followed.
- Toasts close in the order they came. A toast that had been shown and was pushed into the waiting line started its whole duration again when it came back, so the oldest closed last. Its time now keeps running while it waits; one that was never shown still waits with its time stopped.
- Closing a toast with the mouse no longer moves focus to the toast next to it. That focus stopped the other toast's time, so it stayed until you clicked elsewhere. Closing with the keyboard still hands focus on.
- Toast: a new toast arriving in a full stack no longer stutters. The toasts below now make room on the same curve and time as the arriving toast (`ease-enter`, not the slow-starting `ease-move`), so it no longer sits over the next one before that one has moved. A closing toast, or one pushed into the waiting line, leaves the flow at once, so the rest and the "+N more" line close up in the same glide, rather than in a second one after its fade.
- Tooltip: fades in and slides 4px away from its trigger with a transition instead of a keyframe fade; reduced motion keeps only the fade.

## [9.7.0] - 2026-10-25

### Added

- Accordion: a title held down fills with the `pressed` color, as rows, tabs and days do, so a press registers at once. New token `--accordion-trigger-bg-pressed`.
- A development warning when a controlled `value` holds several items under `type="single"`.
- AvatarGroup `showMore` makes "+N" a button that opens a popover listing the people not shown, and `onMore` makes it a button that calls your handler. Before, "+N" couldn't be reached by keyboard or touch, so those users could never see who was behind it.
- The `--avatar-group-more-hover-bg` and `--avatar-group-focus-ring` component tokens, for the "+N" button's hover background and focus ring.
- An icon-only BreadcrumbItem with no `aria-label` warns once in development.
- Button: a new `wrap` prop lets a long label take more than one line, and the button grows from its size's height instead of cutting the label with an ellipsis. Without `wrap`, a text label that's cut now shows in full as the button's `title` on hover. Two new tokens, `--button-padding-y-wrap` and `--button-padding-y-wrap-sm`.
- Card: a card with `href` shrinks to 97% while held and springs back (scale, `motion-press` with ease-out), like a Button, so a press registers at once. Not while a button or link inside it is the thing pressed, and off under reduced motion. New token `--card-press-scale`.
- Checkbox: `onCheckedChange(checked, event)`, called after `onChange` with the new state, so an on/off setting has the same shape as ToggleButton's `onPressedChange` and MenuCheckboxItem's `onCheckedChange`. `onChange` stays as it was.
- Checkbox: while the row is held down (pointer, or Space on the box), the box shrinks to 90% and springs back (scale only, `motion-press` with ease-out), so a press registers at once. Not when read-only or disabled, and off under reduced motion. New token `--checkbox-press-scale`.
- Combobox: the list now enters like Menu and Popover. It fades in and grows from the edge facing the field over `motion-enter-sm`, as a transition from `@starting-style` (not keyframes), so closing it mid-way never restarts the motion. Under reduced motion it only fades. The motion gate now opens a Combobox too.
- Combobox: `loadOptions(text, { signal })` loads options from a server as people type. It waits for typing to pause (`debounce`, 250ms by default), aborts the request before each new one and drops any answer that isn't for the latest text, so a slow answer for "ca" can't replace the one for "can". The list shows the loading row while it waits and the new `loadFailed` label when the promise rejects. A picked option keeps its label when later answers leave it out. `options` is now optional.
- Combobox: `multiple` picks any number of options. Each picked option is a removable tag (a Badge) before the text, the listbox is `aria-multiselectable`, picking toggles an option and keeps the list open, Backspace in the empty field removes the last tag, each pick and removal is read out (the new `valueAdded` and `valueRemoved` labels), and `name` sends one hidden input per value. `value`, `defaultValue` and `onValueChange` use `string[]` with `multiple`. `ComboboxProps` is now `ComboboxSingleProps | ComboboxMultipleProps`; for Storybook's `Meta`, type the component as `ComboboxSingleProps` (as Button's stories do).
- DatePicker's `value`, `defaultValue`, `min` and `max` take plain `"yyyy-mm-dd"` strings as that local day, and `onValueChange` gets the day as `"yyyy-mm-dd"` too, as its second argument. A Date at UTC midnight west of Greenwich, such as `new Date("2026-10-24")`, which shows the day before there, gives a console warning to pass the string instead.
- DatePicker, DateRangePicker and TimePicker describe their fields with the format to type ("Format: mm/dd/yyyy"), after a Field hint, so screen readers say it even once the placeholder is gone. The words are a new `formatHint` label, in English and Indonesian.
- Dialog: onOpenChange gets `{ reason }` as its second argument: `'escape'`, `'close'` (the ×), `'outside'` (the backdrop) or `'api'` (the browser closed it, as `dialog.close()` or a `method="dialog"` form do). `OpenChangeReason` gains `'api'`.
- Drawer: `modal={false}` opens it as a side panel beside the page (`show()` instead of `showModal()`): no backdrop, the page stays usable and scrolls, and focus can leave it. Escape inside it and the × still close it.
- Drawer: onOpenChange gets `{ reason }` as its second argument, as Dialog's does: `'escape'`, `'close'` (the ×), `'outside'` (the backdrop) or `'api'` (the browser closed it).
- Drawer: swipe to close. On a touch screen, dragging it toward its edge past a third of its size (or flicking it) asks to close with `reason: 'swipe'`; a shorter drag springs back. Top and bottom drawers are dragged by the header or footer so the body still scrolls. `swipeToClose={false}` turns it off. `OpenChangeReason` gains `'swipe'`.
- Editor autocomplete: the package now carries VS Code custom data, `serupa-ds/vscode/serupa.html-data.json` and `serupa-ds/vscode/serupa.css-data.json`. Point `html.customData` and `css.customData` at them, and VS Code offers every utility class in `class="…"` with what it sets, the themes in `data-theme`, and every token where a stylesheet sets one. The README's "Editor autocomplete" section has the settings.
- `TreeViewItem`, `SliderMark` and `CarouselPerView`, the types of TreeView's `items`, Slider's `marks` and Carousel's `perView`, are exported from the package (TreeView's README already imported `TreeViewItem` from it).
- InlineEdit's `validate` can return a Promise, for a check on the server. The field stays open and `aria-busy` until it settles, and only the latest check counts: typing or Escape drops the one running.
- `prefix` and `suffix` on Input and NumberInput, for fixed text around what's typed ("https://", "@", "kg"). The text sits in the box in `text-muted`, is added to the field's `aria-describedby` so screen readers say it, and a press on it focuses the field.
- SerupaProvider: `platform` (`"apple"` or `"other"`). Set it on the server from the User-Agent or `Sec-CH-UA-Platform` and Kbd shows ⌘ or Ctrl from the first render, so server-rendered pages no longer flash the wrong keys. Without it, Kbd still reads the device after mount.
- Loader `loading`. Keep the Loader mounted and pass `loading={false}` when the work ends. Once shown, it now stays at least 500ms, then renders nothing.
- Menu and ContextMenu: onOpenChange gets `{ reason }` as its second argument: `'trigger'` (the button, its arrow keys, a right-click, Shift+F10 or the Menu key), `'select'` (an item chosen), `'escape'`, `'blur'` (Tab) or `'outside'`. `OpenChangeReason` gains `'select'`.
- Textarea, NumberInput, PasswordInput, SearchInput, PhoneInput, PinInput, TimePicker, Popover (without a `title`) and TreeView warn once in the console when they mount with no accessible name, as Input, Slider and Dialog already do.
- Motion role tokens. They name what moves rather than how long it takes: `--motion-press`, `--motion-hover`, `--motion-enter-sm`/`-md`/`-lg`, `--motion-exit-sm`/`-md`/`-lg`, `--motion-loop-spinner` and `--motion-loop-placeholder`, plus the easings `--ease-enter`, `--ease-exit` and `--ease-move`. Each points at a step of the duration or easing scale and starts at the values the components use today. They're also in the W3C Design Tokens export, as references.
- Navbar: a link held down fills with the `pressed` color at once, one step past hover, so a press registers within a frame; letting go fades back. New token `--navbar-link-bg-pressed`.
- NumberInput's − and + repeat while held (one step, then after 400ms one every 50ms), stopping on release, on leaving the button, on Escape or at the limit.
- NumberInput `onInvalidInput(text, reason)`: "range" when a typed number is brought back within min and max, "unreadable" when typed text isn't a number.
- `useLocale(own?)` and `announce(text, { assertive })` are exported, so your own components use the same locale and live regions as Serupa's. README has a "For your own components" section for them and `useSerupa`.
- Radio: while the row is held down (pointer, or Space on it), the circle shrinks to 90% and springs back (scale only, `motion-press` with ease-out), as Checkbox's box does. Not when disabled, and off under reduced motion. New token `--radio-press-scale`.
- DateRangePicker and Calendar take plain `"yyyy-mm-dd"` strings for their value, default value, min and max, as DatePicker does. `onValueChange` also gets the day or range as `"yyyy-mm-dd"` in its second argument. A new type, `DateRangeInput`, is the range they take.
- Rating, stars to pick a score or to show one. Interactive, it's a `role="radiogroup"` of native radios (one per star, or two with `allowHalf`) named "3 stars", so arrow keys, forms and screen readers work as in any radio group. `clearable` clears on a second pick, Backspace or Delete. `readOnly` draws any fraction as one image named "4.3 out of 5". It takes `value`/`defaultValue`/`onValueChange`, `max`, `size`, `name`, `required`, `disabled`, `invalid`, works in a Field, and supports right to left. New labels: `ratingStars` and `ratingValue`.
- SegmentedControl: a held segment shrinks to 95% and springs back (scale, `motion-press` with ease-out), like a Button, so a press registers at once. Not when read-only or disabled, and off under reduced motion. New token `--segmented-control-press-scale`.
- A warning, once on the server, when a component that writes dates, times or numbers renders without a locale from its prop or a `SerupaProvider`: its HTML is en-US and changes to the browser's locale after hydration.
- SidebarItem: a group's open state can be controlled with `open` and `onOpenChange(open, { reason })`, like every other component that opens and closes. `defaultOpen` still works, and a group holding the active page still starts open.
- Splitter, two panes with a handle between them that resizes the first, following the WAI-ARIA window splitter pattern (a focusable `role="separator"` with `aria-valuenow`, arrow keys, Home and End, and Enter to collapse with `collapsible`). Sizes are percent, with `min`, `max`, `step`, `size`/`defaultSize`/`onSizeChange`, `direction="vertical"`, right-to-left support and an optional `storageKey` that keeps the layout for the next visit. New label: `resizePanes`.
- Stepper: while a clickable step's head is held down, its indicator shrinks to 95% (scale only, `motion-press` with ease-out) and springs back, so a press registers at once; off under reduced motion. New token `--stepper-press-scale`.
- Switch: `onCheckedChange(checked, event)`, called after `onChange` with the new state, as Checkbox's is. Not while read-only or pending. `onChange` stays as it was.
- Switch: while the row is held down (pointer, or Space on the switch), the thumb shrinks to 90% and springs back (scale, `motion-press` with ease-out), so a press registers at once. Not when read-only, pending or disabled, and off under reduced motion. New token `--switch-press-scale`.
- Table: a sortable header held down fills with the `pressed` color, so a press registers at once. New token `--table-sort-bg-pressed`.
- Timeline and TimelineItem, an ordered list of events (a dot or icon marker on a joining line, a title, a `<time>` and content) for activity feeds and order history. `align="alternate"` puts events on both sides of a centered line from 768px up.
- `toast.promise(work, { loading, success, error })` shows a loading toast while the work runs and replaces it with the success or error message when it settles, each a title, options, or a function of the result or error.
- Tooltip: onOpenChange gets `{ reason }` as its second argument: `'hover'`, `'focus'`, `'blur'`, `'trigger'` (a press on the element), `'escape'` or `'outside'`. `OpenChangeReason` gains `'hover'` and `'focus'`.
- Tooltip: a shared warm-up. Once a tooltip has shown, the next one opens at once and without a fade, and the open one closes, until the pointer has been off every tooltip for 300ms. Scanning a toolbar of icon buttons no longer waits 400ms per button. The `delay` prop still sets the cold start.
- TreeView: a row held down fills with the `pressed` color, one step past hover, so a press registers at once. Not on the picked row or a disabled one. New token `--tree-view-item-bg-pressed`.
- `useCollator(options?)`: an `Intl.Collator` for the locale the components use (its own `locale` option, else SerupaProvider's, else the browser's), made once per locale and options. Sorting options and table rows with its `compare` puts "Äpfel" beside "Apfel" in German and "Item 2" before "Item 10". PhoneInput's country list now sorts with the same Collator.

### Changed

- TimePicker's placeholder follows the locale's order, separator and AM/PM words, worked out with formatToParts: "hh:mm AM/PM" in en-US, "hh.mm" in id-ID, "오전/오후 hh:mm" in ko. It was "hh:mm am" or "hh:mm" everywhere.
- The Motion foundations page covers when to animate, the roles, timing, easing, sequencing, performance and reduced motion.
- Textarea's `autoResize` uses CSS `field-sizing: content` where the browser has it (Chromium 123+, Safari 26+), with `rows` and `maxRows` as its least and most height. Nothing is measured while typing, and there's no frame at `height: auto` that could jump the page. Other browsers keep the measuring path.
- Popover, Menu, ContextMenu and Tooltip given a text, several elements or a Fragment as the trigger throw an error that names the component, instead of React's "expected to receive a single React element child". A trigger that doesn't forward its ref warns once.

### Fixed

- Closed Accordion items are no longer empty region landmarks: only an open item's content is a region, and none is with `type="multiple"` and more than six items.
- Dismissing an Alert with its focused × moves focus to the next focusable element after the alert, or the one before it, instead of dropping it on the page.
- Avatar's four statuses differed only by color, and looked the same in forced-colors mode. Each now has its own shape: online a filled dot, busy a dot with a bar, away a ring with a dot, offline an empty ring.
- An Avatar with `alt=""` and a status hid the status from screen readers. The dot is now read on its own ("online").
- A Badge whose `loading` ended a moment after it started flashed the ring for a frame or two. Once shown, the ring now stays at least 500ms.
- A Loader with `delay={0}` now shows in the same render that turns `loading` on, not one frame later.
- Removing a tag with its × (Badge `onRemove`) moves focus to the next tag's ×, or the one before it, instead of dropping it on the page.
- A long unbroken Breadcrumb label ran past a 320px screen (WCAG 1.4.10). It now wraps inside the trail.
- The "…" button now takes a press over 24×24px, like the links.
- A Breadcrumb with no items rendered an empty nav landmark. It now renders nothing.
- A Button whose `onClick` promise settled just after 300ms flashed its spinner for a frame or two, cut off mid fade-in. Once shown, the spinner now stays at least 500ms, and the `successText` check follows it.
- Carousel: the slides not shown are inert from the first paint, server HTML included, instead of once an effect ran after hydration. React 19 takes `inert` as a prop, so the workaround for React 18 is gone.
- ColorPicker's swatch edge and native color well used `border`, at 1.27:1 on the page, so a white swatch on a white page (or a black one on a dark page) had no visible edge. The `--color-picker-swatch-border` default is now `field-border`, which keeps 3:1 in all six themes (WCAG 1.4.11).
- Console warnings are for development only. Every warning a component gives (an icon-only Button with no label, a Tabs value that matches no tab, a Field label with no control, and the rest) now sits behind `process.env.NODE_ENV !== "production"`, so your bundler's production build drops the warnings and their text. `serupa.iife.js` keeps them, since a plain page has no build step.
- Icon: hydrating draws only the icons the server could draw (passed or registered). An icon this page had already loaded by name, for example in an island hydrated after another, used to show during hydration, which React reported as a mismatch and rendered again. It now appears right after hydration.
- Icon draws your custom icons as elements instead of writing their markup as HTML, so a page with Trusted Types on (`require-trusted-types-for 'script'`) needs no policy for Serupa. Nothing else in the package writes HTML either, and a new story-wide test keeps it that way.
- Serupa.iife.js is minified (3.4 MB to 3.0 MB) and ships with serupa.iife.js.map, so a stack trace on a plain page points to the source files.
- InlineEdit said nothing when `validate` kept the field open. Focus stays in the field, and screen readers don't read a focused field's description again, so the message was only shown. It's now announced politely on each failed try, as Field announces its errors.
- Work that ended just after the 300ms delay flashed the loader for a frame or two, cut off mid fade-in.
- Menu: scales in from the point facing its trigger instead of its centre. `placeLayer` now sets `--dk-layer-origin` on every positioned layer.
- The duration tokens' descriptions now match how the components use them. Tooltips, popovers and menus enter in 150ms, dialogs and toasts in 200ms, and drawers in 300ms.
- The focus ring's width and offset tokens are exported to design-tokens/ as references to the outline scale. They used to be CSS-only values that held a literal `{…}`.
- NumberInput tells screen readers when typed text that isn't a number is replaced by the previous number, as the date and time pickers do.
- With two Toasters mounted at once, each toast showed twice. Now only the newest Toaster shows toasts, with a console warning once, and the older one takes over when it unmounts.
- Pagination size sm keeps the current page a 24px square with two digits in any font. Its semibold "88" in DejaVu Sans (common on Linux, where Inter isn't installed) is 16.7px, and with 4px sides the page was 24.7px wide. The sides are 2px now (`--pagination-padding-x-sm`, `spacing-0.5`); a one-digit page looks the same, since the square's 24px minimum still sets its width.
- PhoneInput no longer rebuilds its 244 country options on every keystroke; a keystroke's render goes from about 5.5 ms to under 1 ms.
- PhoneInput: hydrating no longer fails when the server words a country name differently from the browser, for example Node's "Falkland Islands (Islas Malvinas)". The server's options stay in place during hydration and are drawn again in the browser's words right after.
- `SerupaProvider` with `labels` or `icons` written inline no longer re-renders every component under it each time its parent renders; only new contents do.
- Collapsing or expanding Sidebar animated its width, so the page beside it was laid out again on every frame and stuttered on heavy pages. Now the width changes once, and only a clip and the edge line slide, which the compositor runs alone. Toggling again mid-way turns back from where it is.
- Tabs: the selected tab is scrolled into view again once the web fonts load. Tabs that widen when the real font arrives no longer leave it part way past the end of an overflowing list.
- `theme.js` loaded twice (an inline copy plus the file, or two bundles) made two independent copies. The first one's `onChange` subscribers missed later changes, its `get()` went stale, and on a system light/dark switch it could write its own theme over the visitor's choice. A second copy now does nothing.
- `localStorage.clear()` in another tab left this tab on the old choice until a reload. It now goes back to the page default, as with `reset()`.
- TreeView: a focus move, a pick or opening and closing one item now redraws only the rows it changes. With 3,060 items in view, an arrow key used to redraw all of them. Open and picked ids are kept in Sets, so Ctrl+A on a big tree is no longer quadratic, and focus finds its item by id.
- Every console warning now ends with a code and a link to its section in docs/warnings.md, which says why it shows and how to fix it, such as `(Serupa warning tabs-value: https://github.com/diki-stwn/serupa-ds/blob/main/docs/warnings.md#tabs-value)`. Button's icon-only warning is now `button-icon-label`.

## [9.6.0] - 2026-10-25

### Added

- `initialFocus` on Dialog, a ref to the element that takes focus when the dialog opens, such as Cancel in a confirmation. It wins over `data-autofocus`. A ref to something outside the dialog is ignored, so focus never leaves the modal.
- `MenuCheckboxItem` (role `menuitemcheckbox`) for on/off settings in a Menu, and `MenuRadioGroup` with `MenuRadioItem` (role `menuitemradio`) for one of a set, each with `aria-checked` and a check before the label. You hold the state (`checked` with `onCheckedChange`, `value` with `onValueChange`). The arrow keys, Home, End and typeahead reach them like any item.
- Popover: onOpenChange gets a second argument, `{ reason }`, saying why it opened or closed: `'trigger'`, `'escape'`, `'outside'`, `'blur'` or `'close'` (the close() its children function gets). The `OpenChangeReason` and `OpenChangeDetails` types are exported for the other overlays to use next.

## [9.5.0] - 2026-10-25

### Added

- `defaultOpen` on Dialog and Drawer, so they can be open on arrival without a state of their own. `open` is now optional: without it, Escape, the × and the backdrop close them by themselves, and `onOpenChange(false)` still comes. Menu, Popover and Tooltip already had `defaultOpen`; their tests now cover it.

### Changed

- IconButton's ref type is now declared as `IconButtonElement` (`HTMLButtonElement | HTMLAnchorElement`, the same type as before). The type declarations then print it the same way on every build, so index.d.ts no longer changes from one build to the next.

### Fixed

- CheckboxGroup's `selectAll` box rendered disabled and unchecked on the server, and so until hydration, even when `defaultValue` checked some or all boxes. It now counts the Checkboxes among the group's children until they register, so it is enabled and checked or mixed from the first paint.

## [9.4.0] - 2026-10-25

### Added

- `perView` on Carousel, to show two or three slides side by side, 16px apart (`--carousel-slide-gap`). It takes a number or one per screen width, `{ base, sm, md, lg }`. The buttons and swipe still move one slide and stop when the last one is in view, and the dots count pages, named "1–3 of 7" (new `slidesOf` label, in English and Indonesian). All the slides in view are reachable; the rest stay inert.
- `orientation="vertical"` on Tabs. The tabs form a column at the start of the panels, with `aria-orientation="vertical"` and ↑ ↓ between them, and the line variant's line on the column's end side.
- ToggleGroup, a set of ToggleButtons that share one value. With `type="single"` (the default) one is on at a time, and `required` keeps one on. With `"multiple"` any number can be on. `value`, `defaultValue` and `onValueChange` hold the values of the buttons that are on. `size`, `variant` and `disabled` reach every button that doesn't set its own. It looks like a ButtonGroup and has its `attached` and `orientation` props.
- TreeView, nested items that open and close, such as folders and files. It follows the WAI-ARIA tree pattern: one Tab stop, the arrow keys, Home and End, `*`, and typeahead. `selectionMode` is 'single', 'multiple' (with Shift ranges and Ctrl+A) or 'none'. `value` and `expanded` can be controlled or uncontrolled, closed items' children aren't in the page, and every value has its own token.

### Fixed

- A tab row with more tabs than fit gave no sign of the rest, and a selected tab past the edge stayed out of sight. The edge with more tabs past it now fades out over 32px (new `--tabs-fade-size` token), and the selected tab is scrolled into view whenever it changes, without scrolling the page.

## [9.3.0] - 2026-10-25

### Added

- `collapse="menu"` on Breadcrumb. With `maxItems`, "…" opens a Menu of the hidden pages, as links, instead of putting them back in the trail, so a deep trail stays on one line on a phone. The default, `'inline'`, works as before. New `morePages` label ("More pages"), in English and Indonesian.
- ContextMenu, a Menu opened from an area instead of a button.

- A right-click (or a long press on touch) opens it at the pointer. Shift+F10 or the Menu key opens it at the focused element.
- It has Menu's items, keys, top layer and closing. Escape or a choice puts focus back where it was.
- `aria-label` names it, and `disabled` leaves the browser's own menu in place.

`<ContextMenu aria-label="File actions" target={<Card tabIndex={0}>…</Card>}>…</ContextMenu>`

### Changed

- Breadcrumb's separators sit inside the item after them, not in `<li>`s of their own, so the list has one item per page and screen readers count the levels right. A separator now wraps with its item, never ending a line on its own.
- Combobox draws at most 100 option rows at once, so typing into lists of thousands stays quick. A muted "Keep typing to narrow N more" line shows how many more match. It uses the new `moreResults` label, with English and Indonesian text. Every row's `aria-posinset` and `aria-setsize` still count all the matches, and the picked option is drawn even when it's further down.

### Fixed

- DatePicker, DateRangePicker and TimePicker work out the locale's date order, typing pattern and 12-hour clock once per locale instead of on every render and keystroke. NumberInput works out its percent scale once per locale and format.
- Toaster starts empty and reads the toast queue after it mounts, as it already did on a server render. A `toast()` called during a server render can no longer show up in another request's HTML.

## [9.2.0] - 2026-10-25

### Added

- Find-in-page reaches closed Accordion items. Ctrl+F (⌘F) used to skip them; now the browser finds the text and opens the item it's in, through `hidden="until-found"` (idea 186). Closed content is still out of the tab order and hidden from screen readers.
- `showExpandAll` on Accordion with `type="multiple"`: an "Expand all" button above the items, which becomes "Collapse all" once every item is open. New `expandAll` and `collapseAll` labels, in English and Indonesian (idea 52).
- `keepMounted` on AccordionItem, as on TabPanel. `keepMounted={false}` renders an item's content only while it's open (and while it closes), for heavy content such as a chart. By default closed content stays in the page and keeps its state.
- Avatar:
- The picture now loads lazily and decodes async by default, so a long list of people doesn't fetch every avatar at once. A new `imgProps` prop passes props to the `<img>`, such as `loading="eager"` for one above the fold.
- A name of only spaces now counts as no name. The avatar is hidden like one with no name, instead of being an image named with spaces.
- Initials are one character a person sees per word, taken from its first letter, digit or pictograph: "ßen Müller" gives "SM" (it gave "SSM"), a name in quotes no longer gets a quote mark, and a joined or skin-toned emoji stays whole.
- A `type="submit"` Button inside a `<form action={fn}>` (React 19 form actions) now shows `loading` while that form is being sent, using React's `useFormStatus`. You don't need your own state, and a second click can't send it twice. Set `loading` yourself to override it.
- `disabledReason` on Button. With `disabled`, the button stays focusable (`aria-disabled`) so keyboard and screen reader users can reach it and hear why, and a Tooltip around it now shows on hover and focus, which a disabled button never could (idea 214).
- An `onClick` that returns a promise makes the Button load until it settles, so a slow request can't be sent twice without your own loading state (idea 199).
- `successText` on Button: after that promise resolves, a check replaces the label for 2 seconds and the text ("Saved") is announced (idea 16).
- `CheckboxGroup`, which holds a list of checked values (`value`, `defaultValue`, `onValueChange`) for a set of Checkboxes. It names them and passes `size`, `invalid`, `disabled` and `required` down. Here `required` means at least one box. Add `<Checkbox selectAll>` to check or clear the rest: it's checked when all are, and indeterminate when some are.
- ColorPicker takes `required` and `invalid`. A required picker with no color stops the form submitting, marks the swatches invalid and focuses them.
- With `contrastWith`, every swatch says its contrast ratio before it's picked, and one under `minContrast` is struck through and has `data-low-contrast`, so people see which colors are hard to read before choosing (idea 208).
- `onValueCommit` on ColorPicker, called once a color is chosen (a swatch, the browser's picker closing, or leaving the hex field), not on every drag step like `onValueChange`.
- `form` submits the color with a form the picker sits outside of, and that form's reset puts the first color back.
- Combobox:
- PageDown and PageUp move by what the list shows at once (about seven options), as the ARIA pattern describes. Before, they jumped to the last and first option, the same as End and Home.
- The list is at most 28rem wide unless the field is wider, and long labels wrap. Before, one long label could stretch it to the width of the window. New token `--combobox-listbox-max-width`.
- When typing stops, the number of matching options is announced ("3 results"). New label `resultsCount`, in English and Indonesian.
- An option's text `description` is now its `aria-description`, so its name is the label alone. `aria-controls` is set only while the list is open.
- `configure({ link })` now reaches every component that renders a link. Link, NavbarLink, BreadcrumbItem and ListItem use it as their default `as`, and Pagination's page links (with `getHref`) use it too. Before, only Button, IconButton, Badge, Card and MenuItem did, though the README promised it for all of them. An item's own `as` still wins. Pagination has a new `linkAs` prop for one pagination. Nothing changes until `configure({ link })` is called.
- Menu, Popover and Tooltip take `defaultOpen`, and InlineEdit takes `defaultEditing`: open at first without controlling it, then opened and closed by the person as usual.
- Dialog: `fullScreen` fills the screen, either always (`true`) or only under 640px wide (`"mobile"`), with square corners, the footer at the bottom and padding that clears a phone's notch and home bar. Fixed: under `<React.StrictMode>`, a Dialog or Drawer that was open on its first render dropped off the modal stack, so toasts and announcements stayed behind it on the inert page.
- New component: ErrorBoundary. It catches an error thrown while rendering anything inside it and shows a danger Alert with "Try again" in its place, so one broken widget doesn't take the page down (idea 198). Focus moves to the message when the crash took it away; `onError` reports the error, `resetKeys` clears it on a route change, and `fallback` replaces the message. New `errorTitle`, `errorDescription` and `tryAgain` labels, in English and Indonesian.
- In a Field with an error, the control also points at the message with `aria-errormessage`. This covers a direct child and any Serupa control at any depth, including both inputs of a DateRangePicker and FileUpload's choose button. The message stays in `aria-describedby` too.
- Field warns once in the console when nothing on the page has its control's id, so the label names nothing.
- FileUpload takes `form`, the id of the form its files submit with when it sits outside that form, as a native input does.
- `form` on Slider, SegmentedControl and DateRangePicker, which render no input of their own to take it.
- New component: Highlight. It marks the parts of a text that match a search in `<mark>`, ignoring case, accents and width the way Combobox matches ("lodz" marks "Łódź", "strasse" marks "Straße"), for search results, options and command palettes (idea 42). `words` marks each word of a query on its own, and `highlightRanges()` returns the matches as offsets.
- Input: `showCount` adds a character count at the end of the field, and `maxLength` is now counted in characters as people see them (an emoji is one) and applied by Input, as Textarea does. Input and Textarea read the count out only near the limit: once when a few characters are left and once when it's reached (new `charactersLeft` label, English and Indonesian). Email, URL, username and one-time-code inputs turn off autocapitalize, autocorrect and spellcheck unless you set them. Fixed: a form reset now puts Textarea's count back to the default text's.
- A MenuItem's `shortcut` is now given to screen readers as `aria-keyshortcuts` ("⌘⇧K" becomes `Meta+Shift+K`), and the shown keys are left out of the item's name, so it reads "Edit" instead of "Edit command E" (idea 197). Pass `aria-keyshortcuts` to set it yourself.
- Menu: a menu is at most 20rem (320px) wide, and longer labels wrap onto a second line. Before, one long label could stretch a menu under a 70px button to the width of the window. New token `--menu-max-width`.
- Menu: new `MenuSub`, an item that opens a submenu at its end edge (the left in rtl, flipping when there's no room). → (← in rtl), Enter or Space opens it on its first item; ← (→ in rtl) or Escape closes it back on the item; ↑ ↓ Home End and letters stay inside it. Hovering opens it after 150ms, and it closes 150ms after the pointer settles on another item. Choosing an item in it closes every level. New token `--menu-sub-offset`.
- Meter says the zone out loud. Outside the best zone, screen readers hear "92%, high", "12%, low" or "45%, medium", so the warning the bar's color gives isn't only visual. The words come from the new `meterZone` label (English and Indonesian built in). A meter with `formatValue` reads your words as they are (idea 206).
- Fifteen components now warn in the console, once, when they render with no accessible name: Dialog, Drawer, Slider, Switch, Checkbox, Combobox, Select, Input, SegmentedControl, Progress, Meter, RadioGroup, DatePicker, ColorPicker and Carousel. A screen reader would announce only their role. Each warning says how to name the component. Tabs also warns when its value or defaultValue matches no Tab.
- `--pagination-padding-x-sm` token (4px), the side padding of a page at size sm.
- PasswordInput: while Caps Lock is on, "Caps Lock is on" shows in the field, joins its description and is read out once (new `capsLockOn` label and `--password-input-caps` token; `capsLockHint={false}` turns it off). The README now says pasting is never blocked (WCAG 3.3.8), and a test checks it.
- PhoneInput knows every calling code in the world (244 countries and territories, up from 51). `+94 77…` is Sri Lanka now, where the digits used to be read as a number in the picked country.
- Where countries share a calling code, the area picks one. `+1 416…` is Canada and `+1 684…` American Samoa (both read as the US before), `+7 7…` is Kazakhstan, and `+44 1481…` is Guernsey. `PhoneCountry` has optional `areas` and `patterns`.
- `countries` takes your own `PhoneCountry` rows as well as ISO codes; a row replaces the built-in one with the same code. `parsePhone` takes the list as a third argument.
- A `+` code PhoneInput doesn't know warns once in the console.
- PinInput, for a one-time code or PIN shown as one box per character (`length`, default 6).

- It's one native field under the boxes, so a phone's texted-code suggestion (`autocomplete="one-time-code"`), a paste and a password manager fill every box at once. A form submits the code by `name`, and labels, Field and screen readers treat it as an Input.
- `type="numeric"` (digits and a number keypad, the default) or `"alphanumeric"`. Other characters are dropped, so "123-456" fills six boxes.
- `value`, `defaultValue`, `onValueChange` and `onComplete`, plus `mask`, `size` (24, 32 and 44px boxes) and `invalid`.

Tokens: `--pin-input-*`.
- `headingLevel` on Popover sets the title's level (2–6) to fit the page's outline.
- `announceComplete` on Progress says "Upload: complete" (or your own words) to screen readers when the value reaches max, and `onComplete` is called then. A bar that starts full doesn't speak.
- The `progressComplete` label, in English and Indonesian.
- RadioGroup: `onValueChange(value, event)` is the new name for `onChange`, so every composite (SegmentedControl, Tabs, Slider, Select) uses the same one. `onChange` still works and gets the same arguments after `onValueChange`, but it's deprecated: it warns once in the console and goes in the next major. Migration: rename `onChange` to `onValueChange` on each RadioGroup. Nothing else changes. The `onChange` of a single Radio is the native input event and stays.
- `onInvalidInput(text, reason)` on DatePicker, DateRangePicker and TimePicker. Typed text that isn't a date or time ("unreadable"), or is one that can't be chosen ("unavailable"), used to be put back on blur without a word. Now the app hears why, and screen readers hear that it wasn't accepted (the `inputNotAccepted` label, Indonesian in `idLabels`).
- The `--dialog-focus-ring` and `--drawer-focus-ring` tokens.
- SegmentedControl: a `size="lg"` (44px), so it lines up with lg Inputs, Selects and Buttons. It has a base-size label, 16px label padding (`--segmented-control-padding-x-lg`) and 20px icons. Its height is `--segmented-control-height-lg`.
- The `--sidebar-dot` token (default `primary`) for that dot's color.
- `MenuItem` takes `as`, a link component of its own in place of the `configure({ link })` one.
- Slider `marks`, with ticks on the track (`true` for every step) and optional labels under them. Also `showValue`, which shows the formatted value over the thumb while it's focused, hovered or dragged. Both are visual only, and come with the tokens `--slider-mark`, `--slider-mark-label`, `--slider-value-bg` and `--slider-value-text`.
- `clickable="all"` on Stepper, for a form people can fill in any order. With `onStepClick`, every step but the current one becomes a button, upcoming ones too; the default, `'completed'`, keeps only the steps before the current one.
- `status: 'warning'` on a Stepper step, for a softer problem than `'error'`: a warning-subtle circle with a warning mark, read as ", needs attention" (new `hasWarning` label, in English and Indonesian). New tokens `--stepper-warning-bg`, `--stepper-warning-border` and `--stepper-warning-text`.
- Switch `pending`, for while a flip is being saved. A small ring turns on the thumb, `aria-busy` is set, and clicks and Space don't flip it again until it's done. It stays focusable and is still submitted.
- Table: a sortable column's new order is read out ("Sorted by Amount, ascending.", new `tableSorted` label in English and Indonesian). In print, Table shows the whole table, repeats its header row on every page and keeps rows whole, and a Card isn't split across pages.
- Tabs: the browser's find-in-page now finds text on other tabs. A kept panel of another tab is `hidden="until-found"`, so a match selects its tab (calling `onValueChange`) and shows it, as Accordion opens an item. Browsers without `until-found` keep it plainly hidden, as before.
- The `toastRepeated` label, in English and Indonesian.
- Toolbar, a `role="toolbar"` around a set of controls (an editor's formatting buttons, the tools beside a canvas) that takes one Tab stop instead of one per control. It follows the WAI-ARIA toolbar pattern:

- The arrow keys move between the controls: Left and Right in a row (mirrored right to left), Up and Down with `orientation="vertical"`. Home and End go to the first and last, and the keys wrap.
- Tab comes back to the control used last.
- Disabled controls, a Menu's items and text editing inside an Input are left alone.

Tokens: `--toolbar-bg`, `--toolbar-text`, `--toolbar-radius`, `--toolbar-padding` and `--toolbar-gap`.
- Input, NumberInput, PasswordInput, PhoneInput, SearchInput, Combobox, DatePicker, TimePicker, Textarea, Image and Divider no longer accept `children` in their types. They render an element that can't hold children (an `<input>`, `<img>` or `<hr>`; a `<textarea>` takes its text from `value`), so `<Input>text</Input>` type-checked and then threw in React. If your code passed children to one of these, move that text to `value`, `defaultValue`, `label` or a wrapper.

### Changed

- DatePicker places its calendar with the same shared code as the other popups. It looks and behaves the same.
- Calendar builds its date formats once per locale, not on every render.
- A ColorPicker swatch given as a bare hex string is now read out by a name from its color ("Dark blue", "Light gray") instead of its code ("#1e3a8a"), with the code as its tooltip. The words come from the new `colorName` label, in English and Indonesian (idea 207).
- `components.css`, `utilities.css`, `bundle.css` and `base.css` ship without the source comments, which made up about 40% of `components.css`. It drops from 42.8 to 26.6 KiB gzipped, and `bundle.css` from 208 to 186 KiB. The rules are the same and keep their layout; the commented source stays in `src/`.
- Popover's title is now an `<h2>`, as in Dialog, so screen reader users can jump to it by heading. It looks the same.
- Textarea's `maxLength` counts the same characters as the count, so typing stops where the count says it's full. Text pasted past it is cut at the end of the paste, and an input method's text once it's confirmed. The `<textarea>` no longer carries the browser's `maxlength`.

### Removed

- `--button-focus-gap-color`, `--checkbox-focus-gap-color`, `--radio-focus-gap-color`, `--switch-focus-gap-color` and `--badge-focus-gap-color`, which 9.0.0 deprecated and said were removed. They have had no effect since 9.0.0 (the focus ring is an outline, so its gap is transparent on any background), but they still shipped in the five usage guides, the components' tokens.json files and `design-tokens/components/`. A project that sets one can delete it: nothing changes on screen. `--tabs-focus-gap-color` stays, because the selected pill's inset ring uses it.

### Fixed

- Tab past an open DatePicker or DateRangePicker calendar left it open over the page. Focus moving past it closes it now.
- On a touch screen, a finger that started a scroll outside an open Menu, Popover, TimePicker list or date picker calendar closed it at once. It now waits for the tap: a scroll leaves it open, a tap outside closes it.
- On a phone, a Combobox list, Menu, Popover or date picker opened from a field near the bottom of the screen went under the on-screen keyboard, and pinch-zoom left it behind. Popups are placed within the visible part of the page (the visual viewport) and follow it as it changes.
- When several announcements came at once, they were joined with an extra period, so SortableList said "position 1 of 3.. Apollo" and screen readers paused oddly. Messages that end in their own stop are now joined with a space (idea 212).
- Added a test over every built-in label in English and Indonesian: none is empty, has doubled punctuation or spaces, or is left in English in the Indonesian set.
- DatePicker, TimePicker and Combobox keep an `autoComplete` you pass, such as `bday` for a date of birth or `country-name` for a country, so browsers can fill them (WCAG 1.3.5). They wrote `off` over it. `off` stays the default.
- `autoFocus` on ColorPicker, InlineEdit and SortableList focuses the control inside (the picked swatch, the edit button, the first handle) instead of landing on the wrapper and doing nothing.
- Badge: a count past `max` still shows "99+", and now screen readers hear the real count ("150") and the tooltip shows it. Before, "99+" was all anyone could learn. Your own `title` wins.
- A loading Button or Badge, or a disabled Button with a `disabledReason`, swallowed the click for everything above it, so a parent's onClick, an analytics wrapper or a Card's stretched link never heard it. It still does nothing itself (no submit, no navigation), and the click now bubbles.
- README.md and the Foundations guide name the oldest browsers that get the whole system (`light-dark()` behind `data-brand` / `data-mode`: Chrome and Edge 123, Safari 17.5, Firefox 120; the `popover` top layer: Chrome and Edge 114, Safari 17, Firefox 125) and what an older browser loses.
- Button: `onClick`'s type accepts a handler that returns a promise (or anything else), matching what the button already does with it: no second click until the promise settles, loading while it takes a while, then `successText`.
- Calendar's arrow keys, Home, End, PageUp and PageDown stop at `min` and `max`, as the native date field does. A Shift+PageUp could leave focus on a day a year outside the range, in a month the buttons wouldn't show.
- Calendar's weekday headers give screen readers the full name ("Monday") as text, not only in `abbr`, which some don't read.
- Carousel: what a screen reader calls the carousel and its slides ("carousel", "slide") was English in every language. It comes from the new `carouselRole` and `slideRole` labels now ("korsel" and "slide" in `idLabels`).
- The README's checklist for a new component now names its size budgets file, `tools/test/baseline-size/<Name>.json` (`node tools/test/size.mjs --update <Name>`).
- A ColorPicker in a Field gave the Field's id to both its outer element and its hex field, and put `aria-describedby` and `aria-required` on an element with no role. The radiogroup now carries the description, `aria-required`, `aria-invalid` and `aria-errormessage`, and the hex field stays a separate field named "Hex code".
- A form reset left ColorPicker on the last color and submitted it. It goes back to `defaultValue` now.
- A controlled ColorPicker whose parent turned down a typed color kept the rejected text in its hex field. On blur the field shows the color it kept.
- Typing an option's full label in Combobox ("Brazil") and then leaving the field emptied it and picked nothing. Text that is exactly one enabled option's label (any case, with or without accents) now picks that option when focus leaves.
- Combobox's chevron and × names ("Show options", "Clear Country") and a range Slider's thumb names ("Minimum", "Maximum") were English in every language. They're labels now (`showOptions`, `clearValue`, `sliderMinimum`, `sliderMaximum`), Indonesian in `idLabels`.
- Combobox handles long option lists. Its options are in the page only while the list is open, so a closed Combobox with 2,000 options has no option nodes. Each label is folded for matching once per `options` array instead of on every render, and the option rows are memoised, so moving the highlight redraws two rows instead of every row.
- Server-rendered pages under a strict Content Security Policy (no `'unsafe-inline'` for style attributes): Progress, Meter, Slider, ColorPicker, AvatarGroup, Icon, Carousel and Image apply their `style` attributes again right after hydration, through the DOM, so a Progress bar, a Slider thumb, and swatch colours show as they should. A render in the browser is unchanged.
- `autoFocus` on a child of a Dialog or Drawer never took effect, because React focuses it while the dialog is still hidden. Focus always landed on the ×. Put `data-autofocus` (or the HTML `autofocus` attribute) on the child, and opening focuses it.
- A press on the backdrop of a Dialog or Drawer while a Menu or Popover was open inside closed both at once. It now closes only the popup, and the next press closes the dialog.
- A Dialog or Drawer whose parent kept `open` true after Escape was closed by Chromium on the second Escape (a page can refuse it only once per click), and then stayed closed while `open` was still true, with the page behind no longer inert. It now opens again, so `open` stays the truth.
- Words some display components say were English in every language. Avatar's status ("online"), AvatarGroup's "N more", an external Link's "(opens in a new tab)" and Kbd's key names ("Up arrow") come from labels now (`avatarStatus`, `avatarMore`, `opensInNewTab`, `keyName`), in Indonesian in `idLabels`. `statusLabel` and `moreLabel` still win, and Link is still a Server Component.
- Divider: a text `label` now names the separator through `aria-label`. A separator's content is presentational, so screen readers skipped the "or". A label that isn't text stays as normal content, and the divider then has no separator role.
- Card: in a linked card, body text and the header's description can be selected and copied with the mouse. Before, the link's area covered them. A plain click on that text still follows the link.
- In a right-to-left page, `side="right"` placed the Drawer on the left while it slid in from the right, crossing the whole screen, and `side="left"` did the opposite. `side` is physical, so each drawer now opens on the edge it names and slides in from. The safe-area padding follows the same edge.
- Textarea with `autoResize` and Stepper no longer measure after every render of a parent. Textarea refits when its value, size, row count or text changes, and Stepper measures again only when its steps' text or orientation changes, not each time an inline `steps` array is passed.
- Clicking the label of a Field holding a Slider, SegmentedControl or ColorPicker focused nothing, because a label can't focus their `<div>` root. It now focuses the thumb or the checked option.
- A native `<select>` as Field's direct child got no id, hint, error or invalid state, and the label pointed at an id nothing had, because its options made Field treat it as a wrapper. Labelable elements (select, button, meter, output, progress, textarea) are always the control now.
- Field's "(optional)" was English in every language. It's the new `fieldOptional` label now ("(opsional)" in `idLabels`).
- An error that appears on a Field after mount (after a submit, say) wasn't announced, since a description is only read on focus. Field now says it politely when it appears or changes.
- The shared screen reader announcer relied on the `sr-only` utility class, so without `utilities.css` its text showed on the page. It's hidden with inline styles now.
- Textarea, Select, ColorPicker and InlineEdit look disabled inside a `<fieldset disabled>`, as Input does. The native controls were already disabled, but the boxes kept their enabled look and hover border, and InlineEdit kept its pointer and pencil.
- Input and the fields built on it look disabled inside a `<fieldset disabled>`. The native field was already disabled, but the box kept its enabled look and hover border.
- Submitting a form without a required FileUpload focused its hidden input and pointed the browser's bubble at nothing. It now says "Choose a file." in its own alert area, marks the button invalid and focuses it.
- FileUpload's refusal messages were English in every language. They're labels now (`fileWrongType`, `fileTooLarge`, `fileTooMany`, `fileOnlyOne`, `fileMissing`), Indonesian in `idLabels`, with the accepted types joined by `Intl.ListFormat`.
- Dragging text or a link across a FileUpload highlighted it as a drop target. Only drags that carry files do now.
- In forced colors (Windows High Contrast), FileUpload's drag-over state was lost with the primary fill. The area now gets a solid `Highlight` border while files are dragged over it.
- Clicking a `<label for>` that points at a FileUpload opened the picker but left focus on its hidden input, with no focus ring and a screen reader on a hidden element. Focus now goes to the choose button.
- Docs: every component guide now says where `id` goes in its Props table: the root element, the native field inside (so a `<label htmlFor>` works), or nowhere (Menu, Popover, ErrorBoundary take none; Tooltip passes it to its trigger). The guides check requires the row from now on.
- Combobox, DatePicker, DateRangePicker, PhoneInput, SegmentedControl, Slider and TimePicker placed outside their form with `form="…"` sent nothing, because their hidden inputs didn't carry the form attribute. They do now, and a reset of that form puts their defaults back.
- At size `sm`, the buttons inside a field (SearchInput's clear, PasswordInput's show/hide, NumberInput's steppers) were 22px with nothing around them to press, short of WCAG 2.5.8's 24px. Each now takes presses over 24px, through a box behind it, without changing the layout.
- On iPhone and iPad, focusing a small or medium Input, Textarea or Select (and the fields built on Input) zoomed the page, because Safari zooms into text under 16px. On iOS their text is now 16px at every size, with the box height unchanged.
- DatePicker and DateRangePicker didn't read digits typed without separators, though their fields open a number keypad on phones, where separators are hard to type. Now 6 or 8 digits are read in the locale's order (`11222001` or `112201` in en-US, `22112001` in de-DE), or as ISO `20011122`. When both readings make a date, the one nearer today wins.
- Link: `tone="neutral"` with `underline="hover"` now warns once in the console, since such a link looks like plain text until it's hovered. The guide gives the numbers for why color alone doesn't mark a link in a sentence: the primary color is 3.1–3.4:1 against body text in the light themes and 1.8–2.6:1 in the dark ones.
- In forced colors (Windows high contrast) a skeleton Loader was blank, because the browser drops its background fill. The bones now keep a still `GrayText` fill.
- Text written in a component's own `locale` (Calendar, DatePicker, DateRangePicker's calendars, TimePicker, NumberInput, FormattedNumber, RelativeTime) carries `lang` when that locale differs from the provider's, so screen readers read "Januari" in an Indonesian voice on an English page. Words from the labels (buttons, names) keep the page's language, and a `lang` you pass wins.
- A long word, URL or id no longer runs out of its box: Checkbox, Radio and Switch labels, Field's label, hint and error, EmptyState, Loader's text, FileUpload's title and hint wrap it anywhere, and Heading, Text and Link wrap it where nothing else fits. Kbd still keeps a key on one line.
- A word longer than the line (a German compound, a URL) pushed Alert, Card, Dialog, Drawer, Menu and Toast wider than their box, and an Alert in a narrow column made the page scroll sideways. It wraps inside them now.
- A Button with a long label grew past its container. It stops at the container's width, and the label ends in an ellipsis.
- Input and Textarea keep the native `maxlength` in server-rendered HTML, so the limit holds before hydration or without JavaScript. It comes off right after hydration, when the components count characters as people see them.
- Menu: `shortcut` spellings that came out wrong as `aria-keyshortcuts` now come out right. "Ctrl++" is `Control+Plus` (the key was lost), "Cmd-K" and "Ctrl-S" are split at the hyphen, and "G then I" is two presses, `G I`.
- Printing a page with `data-mode="dark"` gave light text on white paper, since printers drop backgrounds. `base.css` now prints `data-mode` pages and sections in their light colors, and a flat `*-dark` theme keeps its backgrounds when printed.
- A nested `data-mode`, `data-brand` or `data-theme` section switched the components inside it but its own plain text kept the page's color on a transparent background. With `base.css` it now takes its theme's `text` color and `surface` background, with no specificity, so a class on the section still wins.
- With a sticky Navbar, a field reached with Tab, or the target of a `#link`, could scroll into view under the bar and stay hidden (WCAG 2.4.11 Focus Not Obscured). The page's `scroll-padding-top` now follows the bar's height, so they land just below it.
- On a small screen, a Navbar menu with more links than fit below the bar ran off the bottom of the screen. With a sticky bar, the lower links could not be reached. The panel now ends at the bottom of the screen and scrolls inside, without scrolling the page behind it.
- A project on Node 22 or 24 no longer gets an engines warning (`engines.node` is `>=22`; only working on this repository needs Node 26, in `devEngines`), and CommonJS code can `require("serupa-ds")` and `require("serupa-ds/icons")` on Node 22.12+ through new `"default"` export conditions.
- A controlled NumberInput whose parent kept its value (or changed it) after onValueChange still showed the stepped or typed number. After a step, Enter or blur the field now shows the `value` prop. A new `value` from outside also shows while the field has focus, as long as people aren't typing in it.
- NumberInput submitted the text it shows ("Rp 1.500.000", "1.234,5"), which a server can't read as a number. With `name`, it now submits the number from a hidden input (whole cents with `minorUnits`), and `form` reaches it too.
- A form reset left NumberInput showing and sending the old number. It puts `defaultValue` back now.
- NumberInput: from a typed value between steps, the arrows, buttons and Page keys first go to the nearest step in that direction, as the native field and Slider do. 0.1 and ↑ with `step={0.25}` is now 0.25, not 0.35. Money shown with finer decimals than its step keeps them, so $19.99 and ↑ with a step of $1 is still $20.99.
- NumberInput read an accounting negative, "(Rp 1.500)" from `currencySign: "accounting"`, or a trailing minus ("1234.5-") back as a positive number on blur, a silent sign flip. Both are negative now.
- With `style: "unit"`, Thai, Nepali and Tamil unit abbreviations hold dots ("กม."), and NumberInput refused the text it had just written. Dots in the text around the number are fine now.
- Chinese numerals (`zh-u-nu-hanidec`, 二〇二五) typed into number, date and time fields are read.
- Pagination size sm stays a 24px square in any font. With 8px sides there was 8px left for the number, so a "1" in DejaVu Sans (common on Linux, where Inter isn't installed) made the page 24.36px wide.
- PasswordInput: showing or hiding the password keeps the caret and selection where they were. Before, the caret jumped to the start, so the next letter typed went in front of the password.
- A calling code typed without `+` ("62 812…" with Indonesia picked) was written twice (+6262…). It's dropped once the number is too long to be a national one.
- German numbers are grouped by their area code. "030 123456" is "30 123456", not "301 23456". Tokyo, Osaka and London group by their area code too.
- A Tooltip, Popover or Menu placed on the left or right that was wider than the room beside its trigger ran off the screen. It now gets a max width of that room, so its text wraps and it stays in view.
- In forced colors (Windows High Contrast), Navbar's current page lost its only cue, the shading. It gets an outline now, like Sidebar's.
- A Fab printed on every page, since it's fixed to the viewport. It's left out of print, like toasts and open menus.
- Navbar's small-screen menu now closes on a press outside the bar, as Popover does.
- After a form reset, a RadioGroup still held the old choice, so the next click on that radio did nothing. It follows the reset now, and a controlled one shows its value again.
- In DateRangePicker, an end date typed before the start vanished on blur with no word. It's now put back and reported like a date outside `min`..`max`: `onInvalidInput(text, "unavailable")`, and screen readers hear that it wasn't accepted.
- PhoneInput ignored `form.reset()`, so the form kept sending, and the field kept showing, the changed number. A reset now puts `defaultValue` and `defaultCountry` back.
- RelativeTime rendered on a long-running server wrote the time the server started for every request ("5 minutes ago" hours later). Each request now uses the current time, kept the same for every RelativeTime rendered within the same second.
- The README gave components.css as about 90 KB; it is about 250 KB (45 KB gzipped).
- If making the GitHub release failed after the version's tag was pushed, re-running the Release workflow said the version was already released and never made the release. It now makes the release from the tag.
- Dialog and Drawer: a body that scrolls takes Tab focus, with a focus ring, so it can be scrolled from the keyboard in every browser when nothing inside is focusable. It's a region named by the title.
- A fixed Fab no longer covers what the keyboard focuses. While it's in a corner, the page keeps scroll padding at that edge, so a focused link scrolls into view clear of it.
- Table with `stickyHeader` no longer hides focused cells behind its header. The frame measures the header into scroll padding at the top.
- After a form reset, SearchInput emptied but kept showing its × (and pressing it sent another empty change). The × now follows the field: gone when it's empty, kept when the reset puts `defaultValue` back.
- After a form reset, an uncontrolled Select with a placeholder went back to the placeholder but showed it in the text color, as if it were a choice. It now looks like a placeholder again.
- Sidebar: in the collapsed rail, an item's badge is read again. The tooltip names the item ("Inbox"), which replaced the link's own text, so its count was lost; the badge is now the item's description ("4").
- A collapsed Sidebar dropped items' badges, so screen readers lost "Inbox 4" and nothing on screen showed there was news. The badge now stays for screen readers, hidden on screen like the label, and an 8px dot on the icon's corner shows there is one.
- In a collapsed Sidebar, a group's button now shows its label as a tooltip on hover and focus, as the links do. Before, an icon-only group gave sighted users no name.
- `ref` on a group SidebarItem was dropped. It now reaches the group's button, both expanded and in the rail, as the guide says.
- SidebarItem links now use the link component set with `configure({ link })`, as Button and MenuItem already do. `as` still wins for one item (BL1, Sidebar part).
- In a collapsed Sidebar, a group's menu dropped each item's `as` (a router's Link fell back to a full page load), its other link props and the current page. They're kept now, and the current page has `aria-current="page"`.
- A Sidebar group opened, and showed as active, only when a direct child was the current page. A grandchild counts too now.
- Dragging a SortableList row couldn't scroll the list or the page, so a long list couldn't be reordered past the screen. Held near the top or bottom edge of what scrolls, it now scrolls that way, faster nearer the edge.
- SortableList rendered without `items` (from plain JavaScript) threw a TypeError. It renders an empty list now.
- In an attached ButtonGroup, a button that was a Menu trigger or sat in a Tooltip lost its outer corners, because the popup that follows it made it not the last child. The first and last buttons are now found among the buttons, so a split button's menu button is rounded on its end.
- An `aria-label` in Table's `containerProps` landed on the frame even when the table fit and the frame had no role, which axe reports as a prohibited attribute. The frame is named only while it scrolls and is a region.
- Tabs: a kept panel of another tab (`keepMounted`) is no longer in the Tab order. It's hidden until found, so Tab used to land on an invisible, zero-size panel; only the shown panel takes focus now.
- Tabs whose controlled `value` matches no tab kept every tab out of the Tab order, so keyboard users skipped the whole list. The first enabled tab now takes the Tab stop until a tab is selected.
- Checkbox, Radio and Switch rows, a bare Checkbox, Slider, small SegmentedControl options and Breadcrumb links take a press over at least 24px (WCAG 2.5.8). They were drawn and pressable at 16–20px. Nothing moves or looks different: a box behind each one reaches past its edges.
- Textarea's count counted hidden code units, so 👨‍👩‍👧🇮🇩 showed as "12 / 10". It counts characters as people see them now ("2 / 10").
- `dist/theme.js` works pasted into an inline `<script>` in `<head>`, the usual way a server-rendered page avoids a flash of the wrong theme. Its usage comment held a closing script tag, which ended an inline script there, so the browser threw "Invalid or unexpected token" and no theme was set. Loading it with `src` always worked. The README says how to inline it (with a nonce under a strict Content Security Policy).
- `dist/serupa-icons.iife.js`'s first line says the file is empty since 6.1 and can be removed from the page, instead of "every Material Symbol by name".
- Theme.js replaced a page's own `data-theme="violet-dark"` with blue-light (or blue-dark) before the first paint. A `data-theme` on `<html>` with no `data-brand` or `data-mode` is now the page default, and `reset()` goes back to it.
- TimePicker docs: `step` is in minutes, while `<input type="time">` counts its step in seconds, so a native `step={900}` is `step={15}` here.
- The Toaster set the F8 hint while rendering and never cleared it, so after the Toaster unmounted a toast with an action still told screen readers to press F8, which did nothing. The hint is set once the Toaster mounts and cleared when it goes.
- A toast that closed with focus in it (its ×, its action, `toast.dismiss()`) dropped focus on the page body. Focus now goes back where F8 came from, or else to the toast next to it.
- Toast's repeat count reaches screen readers. When a burst of the same message stops, it's read once more with the count ("Network error. 12 times."), and the count reads as "12 times" with the title, not "×12".
- Toolbar: a comment says why its tab-stop sync runs after every render (the effects check). Behaviour is unchanged.
- Tapping an element with a Tooltip on a touch screen showed the tooltip 400ms later and left it open, because the tap's mouseenter came with no mouseleave. Tooltip listens to pointer events and ignores touch, and a press outside hides an open tooltip.
- A Tooltip used as the `trigger` of a Menu or Popover passes the props and ref they add (`aria-haspopup`, `aria-expanded`, `onClick` and the rest) on to its element, so a tooltipped icon button opens the menu. The element's own handlers run first and its own id is kept.
- Touch and scrolling, everywhere: every control that shows a pointer cursor (checkboxes, switches, tabs, menu items, options, calendar days, pagination and more) now sets `touch-action: manipulation`, so a tap responds without the double-tap-zoom wait. Menu, Popover, the tab list, the table and the Sidebar body no longer scroll the page once you reach their end. Drawer pads for a phone's notch and home bar, and Fab's offset is measured from the safe area. A new test checks both touch and scroll rules for every component. With more contrast (`data-contrast="more"`, or the system's setting), the focus ring is 3px instead of 2px. With base.css, bare native controls (a plain checkbox, range or progress bar) and the text caret take the theme's brand color, a nested theme included.
- DatePicker and DateRangePicker read a typed two-digit year as 20xx, so a birth date typed as 1/2/85 became 2085. A one- or two-digit year is now the one within 50 years of today (in 2026, `85` is 1985 and `30` is 2030). A year typed with four digits, even 0085, stays as typed.
- Menu, Popover, Combobox, DatePicker and TimePicker panels, Toast and Tooltip take their stacking level from the named layers (`z-popover`, `z-toast`, `z-tooltip`) instead of `z-50`. This only matters where the browser has no top layer: there a menu or picker opened inside a dialog now sits above it, and toasts and tooltips stay above both.

## [9.1.1] - 2026-10-24

### Changed

- Each component's words now come from its own folder (`src/components/<Name>/labels.ts`), and the package's export list, CSS imports and label sets are built from the component folders. `SerupaLabels`, `enLabels`, `idLabels`, `window.Serupa` and the CSS order are unchanged, and projects that import only some components still don't ship the Indonesian words.

## [9.1.0] - 2026-10-24

### Added

- ColorPicker, a radio group of named swatches (arrow keys, Home and End move and pick), then a hex field and the browser's color picker for any other color. With `contrastWith` it shows the WCAG contrast ratio against that color, rounded down and in the locale's numbers, and warns below `minContrast` (4.5 by default) in a polite live region. The picked swatch has a ring and a white or black check, whichever stands out. It takes `swatches`, `value`/`defaultValue`/`onValueChange`, `custom`, `size`, `disabled` and `name`, with 12 `--color-picker-*` tokens.
- The labels `customColor`, `hexCode`, `contrast` and `lowContrast`, in English and Indonesian.
- CopyButton, a Button that copies `value` (text, or a function that returns it) to the clipboard. It then shows a check and "Copied" for two seconds without changing width, and says "Copied" to screen readers. If the browser refuses, it says "Couldn't copy…" and calls `onCopyError`. It has `iconOnly`, `copiedLabel`, `timeout` and `onCopy`, falls back to `execCommand("copy")` where the Clipboard API isn't available, and has the token `--copy-button-done-color`. New labels `copy`, `copied` and `copyFailed`, in English and Indonesian.
- FormattedNumber, a `<data value>` that writes a number the way the locale does, with its digits: plain (`1.234,5` in Indonesian), compact (`1.2K`, with the full number as its tooltip), percent, currency, bytes (`1.5 MB`, in steps of 1024 like `formatFileSize`) and units (`50 km/h`). `options` takes any other `Intl.NumberFormat` option, and `formatNumber(value, locale, options)` gives the same words outside React and in Server Components.
- InlineEdit, text that opens into a field in place. A click, Enter or Space opens it with the text selected; Enter or leaving the field saves, Escape cancels (without closing a surrounding Dialog), and keyboard saves and cancels put focus back. It has `value`/`defaultValue`/`onValueChange`, `validate` (a message keeps it open and describes the field), `placeholder`, `size`, `editing`/`onEditingChange`, `disabled`, `readOnly` and `inputProps`, with 8 `--inline-edit-*` tokens. Both modes share Input's height and padding, so opening it moves nothing.
- The `edit` label ("Edit", "Ubah" in `idLabels`).
- `PhoneInput`, a phone number field with a country menu. It groups the number the way the country writes it as people type, drops a typed trunk `0`, picks the country from a pasted `+…` number, and reports E.164 through `onValueChange` (with `complete` for the length check). `name` submits E.164. 51 countries, named in the locale's words.
- `formatPhone` and `parsePhone`, for showing and reading E.164 numbers outside the field.
- The `country` label ("Country" / "Negara").
- RelativeTime, a `<time datetime>` that says how long ago or how far ahead a moment is, in the locale's words ("3 minutes ago", "yesterday", "in 2 hours"), with the exact date as its tooltip. Every RelativeTime on a page updates on one shared 15-second clock, and server-rendered ones hydrate without a mismatch. It has `format`, `numeric`, `titleFormat` and `locale`, and `relativeTime(date, now, locale)` gives the same words outside React.
- SortableList, a list people reorder by dragging a handle or from the keyboard (Space or Enter to pick up, the arrow keys, Home and End to move, Space or Enter to drop, Escape to put back). Each step is announced ("Gemini, position 3 of 4"), focus stays on the handle, and `onReorder(items, { from, to })` is called once, on drop. It takes `items`, `getKey`, `getLabel`, `renderItem`, `disabled` and `reorderLabel`, with 16 `--sortable-list-*` tokens.
- The labels `reorder`, `reorderInstructions`, `reorderGrabbed`, `reorderMoved`, `reorderDropped` and `reorderCancelled`, in English and Indonesian.
- `limit` on Toaster (default 3). The newest toasts show, and older ones wait under a "+2 more" line until there's room (`labels.moreToasts`).

### Changed

- The same message again (same words and tone, with no `id` or `action`) adds a count to the toast that's showing ("Network error ×12") and starts its time over, instead of adding a toast. It isn't announced again.

### Fixed

- With a Dialog or Drawer opened from inside another, Escape also asked the outer one to close, so the page closed underneath the dialog people were looking at. Now only the top one closes, and the next Escape closes the one below.
- A burst of toasts stacked past the edge of the screen, where they couldn't be read or closed (12 in a row put the first at -80px). At most 3 show now.
- The Toaster stays clear of a phone's notch and home indicator (the safe area).

## [9.0.0] - 2026-10-24

### Added

- Calendar (and the DatePicker and DateRangePicker calendars): a day held down fills with `pressed`, one step past its hover, so a click shows before it selects. New token `--calendar-day-bg-pressed`.
- Checkbox: `readOnly` now works. The browser's `readonly` does nothing on a checkbox, so a click or Space used to toggle it anyway; now the box stays as it is, `onChange` doesn't run, and it says `aria-readonly`. It stays focusable, and a checked read-only box is still submitted with a form.
- Two more theme axes (ADR-0011). `data-contrast="more"` gives 7:1 text, including muted text and placeholders, and stronger borders and field outlines in every theme; it also applies when the system asks for more contrast (`prefers-contrast: more`) unless the page sets `data-contrast="normal"`. `data-density="compact"` makes `md` controls 28px and `lg` 36px (`sm` stays 24px); `data-density="comfortable"` restores the defaults for a section. In `tokens.json`, seven alias colors gain a `contrastMore` pair and the three `control-height` tokens a `compact` value; no token is renamed or removed. `tokens.css` now also sets `color-scheme` for `data-theme`, as `base.css` already did.
- Elevation tokens `surface-raised`, `surface-overlay`, `border-raised` and `border-overlay`. In light themes they match `surface` (and `border` for the overlay edge). In dark themes the surfaces step up to zinc-900 and the edges to zinc-800 and zinc-700, because a shadow doesn't show on zinc-950.
- DateRangePicker: `required`. Both fields get `required` and `aria-required`, so a form won't submit until each end has a date, as with a required `<input>`. Before, the prop wasn't typed and went to the root `<span>`, where it did nothing.
- Docs: an Accessibility foundation page. It names the target, WCAG 2.2 AA, and splits the work: what the components guarantee (contrast, keyboard, focus, names and states, announcements, target size, reflow, motion, forced colors and RTL, dragging alternatives) and what the app must do (page language, title and landmarks, headings, names, errors, color, focus after route changes, media and timeouts, consistent help, testing).
- Docs: a Content and voice foundation page: sentence case, verbs on buttons, labels and hints, errors that say what happened and how to fix it, empty states, and how to write numbers, dates and units. It ends with a table of every word the components say on their own, in English and Indonesian, read from the label set so it can't drift.
- Docs: an Elevation and layers foundation page: the five levels from page to modal with the surface, edge and shadow each uses, drawn in light and dark; why dark themes lift with the surface instead of the shadow; and how the top layer, the named z-index layers and stacking contexts fit together.
- Docs: a Layout foundation page: what changes at each breakpoint, which Container size fits which content, and the spacing rhythm between a page's parts, with a typical app page.
- Field now wires up its control at any depth, including one inside a Tooltip, your own wrapper component or a form library's component. The control gets the id the label points to, the hint and error in `aria-describedby`, `aria-required`, `invalid` and `disabled`. Before this change only a direct child was wired, and a wrapped control lost its label silently. A Combobox's list of options is now named by the Field label too. Input is now a client module (`"use client"`), since it reads the Field around it; it still renders on the server.
- FileUpload: `invalid` (a solid danger outline, and `aria-invalid` on the choose button), `required` (on the native input, and a hidden "Required" in the button's description) and `readOnly` (the files are listed and submitted, but the button opens no picker, drops are ignored and there are no remove buttons). New token `--file-upload-zone-border-invalid` and label `required`. Inside a Field with an error or `required`, the button now says so, and Field's `invalid` and `aria-required` no longer reach the wrapper `<div>` (React warned about `invalid`).
- `focus-ring-width` (2px) and `focus-ring-offset` (2px) tokens, used by every component's focus ring and by the base `:focus-visible` style.
- A contract check fails on a box-shadow focus ring in component CSS. Inset rings are allowed where an outline would be clipped (Tabs).
- A `highlight` color token (zinc-200 light, zinc-700 dark) for the highlighted row in a list.
- Native Select options are drawn by the browser and can't use the token.
- Image: `priority`, for the main picture at the top of a page. It loads at once with `fetchpriority="high"` instead of lazily. Images now default to `decoding="async"`.
- List: a link or button item held down fills with `pressed`, one step past its hover, so a click shows. Pressing the item's trailing action doesn't press the row. New token `--list-bg-pressed`.
- Menu: an item held down fills with `pressed`, one step past its highlight, so a click shows. A destructive item keeps its danger tint. New token `--menu-item-bg-pressed`.
- Meter, a measurement within a known range (storage used, a strength, a battery level) with `role="meter"`. `low`, `high` and `optimum` color it by zone as HTML's `<meter>` does: success in the best zone, warning in the next, danger in the worst. It has `min`, `max`, `size`, `label`, `showValue` and `formatValue`, and the value follows the locale. `meterState()` returns the same zone for text that goes with it. Fourteen `--meter-*` tokens for its colors, sizes, spacing and motion.
- NumberInput `currency`, an ISO 4217 code that shows the amount as money with the symbol where the locale puts it ("$19.99", "19,99 €"), short for `formatOptions={{ style: "currency", currency }}`.
- NumberInput `minorUnits`: with `currency`, `value`, `defaultValue`, `onValueChange`, `min`, `max` and `step` are whole minor units from ISO 4217 (1999 is $19.99, 0 decimals for JPY, 3 for KWD), so money can be stored as integers.
- NumberInput `locale`, which sets the marks that are read and written. The default is the nearest `SerupaProvider`'s locale, else the browser's.
- NumberInput `formatOptions`, which takes Intl.NumberFormat options for display, such as currency (`{ style: "currency", currency: "IDR" }` shows "Rp 1.500"), grouping, or percent. It also sets `aria-valuetext`.
- An `opacity-disabled` token (50%) and `opacity-disabled` class. Every disabled control and item uses it, and so does `--pagination-disabled`'s default, instead of writing out `opacity-50` in 20 places, so you can change how disabled looks in one place. It renders the same as before.
- Pagination: a page or arrow held down fills with `pressed`, one step past its hover, so a click shows. New token `--pagination-bg-pressed`.
- A `pressed` color token (zinc-300 light, zinc-600 dark) for the fill while a row, tab, day or page button is held down, one step past its hover. `text` keeps 7:1 or better on it. Components start using it in the following changes.
- Docs: a States section in the foundations that sets one state model (rest, hover, pressed, focus, selected, disabled, invalid) with the tokens for each.
- `serupa-purge --components` also drops the styles of components your code never names, keeping the components they need (IconButton brings Button and Icon). An app that only uses Button gets about 48 KB of CSS instead of 189 KB. The map it reads ships as `serupa-ds/components.json`.
- SegmentedControl: `invalid` (a danger outline and `aria-invalid`), `required` (`aria-required`) and `readOnly` (`aria-readonly`; the arrows move focus so every option can be heard, but nothing changes the selection, and a form still gets the value). New token `--segmented-control-invalid`. Inside a Field with an error the control turns invalid; before, Field's `invalid` reached the root `<div>` and React warned.
- `<SerupaProvider>` sets the locale, the built-in words and extra icons for every component inside it (ADR-0010). It's React context, so it reaches client components from a server layout, stays separate between concurrent server requests, and can change for one part of a page; nested providers change only what they set. `idLabels` has every built-in word in Indonesian, `enLabels` the English defaults, and the `SerupaLabels` type lists the keys. A component's own prop (`dismissLabel`, `locale`, …) still wins. `useSerupa()` reads the settings in your own components. Stepper is now a client component (`"use client"`), since it reads the provider's words; it still renders on the server as before.
- Sidebar: an item held down fills with `pressed`, one step past its hover, so a click shows. New token `--sidebar-item-bg-pressed`.
- Slider: `invalid` (a danger fill and thumb ring, and `aria-invalid` on the thumbs) and `readOnly` (focusable and read out with `aria-readonly`, but keys and presses don't move it, and a form still gets the value). New token `--slider-invalid`. Inside a Field with an error the slider turns invalid, and Field's `invalid` and `aria-required` no longer reach the root `<div>` (React warned about `invalid`; a slider always has a value, so `required` has no effect).
- `success-text`, `warning-text` and `info-text` color tokens, with `text-success-text`, `text-warning-text` and `text-info-text` classes. Each one keeps 4.5:1 or better on `surface`, `surface-muted` and its own `*-subtle` tint in all six themes, like `danger-text`. Use them for status text: `success` (3.30:1) and `warning` (3.19:1) fail AA as text on light surfaces, so they're for icons and fills.
- Switch: `readOnly` now works. The browser's `readonly` does nothing on a checkbox, so a click or Space used to flip it anyway; now it stays as it is, `onChange` doesn't run, and it says `aria-readonly`. It stays focusable, and an on read-only switch is still submitted with a form.
- Table: `TableSelectCell`, a checkbox cell for selecting a row ("Select Ada"), or with `header` all rows (with `indeterminate`). Its checkbox tells screen readers which rows are selected, and a row whose checkbox is checked is shaded like a selected one.
- Tabs: an unselected pill tab held down fills with `pressed`, one step past its hover, until the click selects it. New token `--tabs-pill-bg-pressed`. Line tabs, which have no fill, are unchanged.
- Dark mode without JavaScript: `data-brand` and `data-mode` now work on their own, on `<html>` or any element (ADR-0011). Every color that differs between themes is also written as a `light-dark()` pair, and `data-mode` sets `color-scheme` (`auto` is `light dark`), so `<html data-brand="violet" data-mode="auto">` follows the operating system from the first paint with no `theme.js`, a `data-mode="dark"` section works inside a light page, and a `data-brand` section takes its own brand. Badge's tone colors follow too. `data-theme` and `theme.js` work exactly as before, and a page with neither attribute stays light.
- Type roles, text styles named for what they're for: `type-display`, `type-heading-1` to `type-heading-4`, `type-title`, `type-body`, `type-body-sm`, `type-label`, `type-caption`, `type-overline` and `type-code`. Each is a class in `tokens.css`, a `--text-type-*` font shorthand, and a typography token in `design-tokens/`. `<Heading>` levels 1 to 4 render the heading roles exactly, so a class and the component match. `type-display` has a line height of 1.1, so two-line headlines don't touch. The `type-xs` to `type-9xl` size styles are unchanged.

### Changed

- Breadcrumb: the "…" button is named "Show all pages", which says what pressing it does. `expandLabel` still sets your own. In `idLabels` it's "Tampilkan semua halaman".
- Tooling: component CSS can't use physical left and right properties (`padding-left`, `left`, `float: right`…); Stylelint asks for the logical ones (`padding-inline-start`, `inset-inline`, `float: inline-start`…), so every component keeps working in right-to-left text. Navbar's mobile menu, the centered Toast stack and Field's group label move to the logical properties, with no visible change.
- Docs: Storybook's toolbar has a Direction switch (left to right, right to left), so any story can be checked mirrored.
- **Breaking.** Changed: Card: a linked card (`href`) is no longer one `<a>`. It was invalid HTML with buttons inside (a `<button>` nested in an `<a>`, which also broke hydration), pressing such a button followed the link too, and screen readers read the whole card as one long link. Now the card stays a `<div>` (or `as`, which `href` no longer ignores), and the link wraps the `CardHeader` title, named by it, with its clickable area stretched over the card. Buttons and links inside work on their own. Without a `CardHeader` title, an empty link over the card is named by the card's text. **Migrating:** `ref` now points at the card element, not the link (reach the link with `.querySelector('.dk-card__link')`). `href`, `target`, `rel` and `aria-label` go to the link, and everything else, `onClick` included, stays on the card. CSS for `a.dk-card` or `.dk-card--link:focus-visible` should target `.dk-card--link` and `.dk-card--link:has(.dk-card__link:focus-visible)`.
- Carousel: the default slide and dot names ("2 of 5") come from a new `slideOf` label, so `SerupaProvider labels` translates them. `idLabels` has "2 dari 5". `slideLabel` still wins.
- Combobox: the × button is named after the field, "Clear Country" for a field labelled "Country", so a screen reader says what it clears. A field with no label keeps "Clear", and `clearLabel` still sets your own words.
- Menu, Popover, Dialog, Drawer, Toast and the Combobox, DatePicker and TimePicker lists use `surface-overlay`, and the ones with a border use `border-overlay`, so in dark themes they stand off the page.
- DatePicker: the calendar button and its popup are named "Choose a date", in full words like FileUpload's "Choose a file". `buttonLabel` still sets your own.
- The JavaScript (`dist/index.js`, `serupa.iife.js` and the plain-page React files) is built for ES2022 instead of ES2019, so optional chaining, `??` and class fields ship as written instead of rewritten. Every browser the README supports (current Chrome, Edge, Safari and Firefox), and every browser React 19 runs in, has ES2022, so nothing changes for visitors. The files are slightly smaller.
- FileUpload: a file of the wrong type says what the field takes, in words from `accept`: "photo.heic isn't a PNG or JPG." or "notes.txt isn't an image or PDF." A type with no short name (`application/vnd.ms-excel`) keeps the general message.
- Tooling: component tests can turn on real forced colors with `forcedColors(during)` from `tools/test/vitest/helpers.ts`.
- Menu, Combobox, TimePicker and Sidebar use `highlight` for the hovered, focused, active or current row, so they look the same. Before, Menu and Sidebar used `secondary` and Combobox and TimePicker used `surface-muted`.
- From the keyboard, the highlighted Menu item, Combobox option and TimePicker time also get a 2px primary bar at their start (a danger-colored bar on a destructive Menu item). New tokens: `--menu-item-indicator`, `--combobox-option-indicator`, `--time-picker-option-indicator`.
- On the highlighted Combobox option, the muted second line turns to `text`, which keeps 4.5:1 on `highlight`.
- Icon: each component imports the icons it draws, so a bundle keeps only the icons of the components it uses. Button alone drops from 11.9 to 5.1 KiB gzipped, Dialog alone from 13.0 to 6.2 KiB, and all components from 50.8 to 46.8 KiB. Before, any component that drew an icon shipped all 73 icons the components use.
- Icon: a name drawn as a string (`<Icon name="close" />`, `leftIcon="close"`) now loads in the browser the first time a page draws it: the components' own icons come from a small file (about 14 KB), and any other name from the full set, as before. If you render on the server and draw icons by name, they show an empty box until the page loads. To draw them on the server, pass the imported icon (`icon={Close}` with `import { Close } from "serupa-ds/icons"`) or call `registerIcons(Close)` once before rendering. The components' own icons still draw on the server. `getIcon(name)` returns an icon once it is registered or loaded.
- Loader: the default label is "Loading…", with an ellipsis, like Combobox's loading row. The text variant shows it, and screen readers hear the same word. In `idLabels` it's "Memuat…".
- Button: screen readers hear "Loading…" when a button starts loading, the same words as Loader. `loadingText` still sets your own.
- Badge: screen readers hear "Loading…" when a badge starts loading, the same words as Loader. `loadingText` still sets your own.
- `font-mono` is the system's monospace font (`ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`) instead of Courier New, which was thin, wide and hard to tell 0 from O in. The token keeps its name.
- With `base.css`, a bare `<kbd>` uses `font-sans`, like the `<Kbd>` component. `code`, `samp` and `pre` keep `font-mono`.
- Base.css: print styles. Browsers drop backgrounds when printing, so a primary Button printed as faint text on white and filled Badges lost their color. Now, when printing, filled controls (Button, Badge, Progress, Switch, checked Checkbox and Radio, Avatar, Stepper, SegmentedControl, Alert, Slider, Calendar, Pagination, Tabs) keep their colors. The toast stack, tooltips, menus, popovers and open pickers don't print. Put `data-print-urls` on a container to print each outside link's address after its text.
- An invalid Switch keeps its grey (off) or brand (on) track and gets a 2px danger edge, like Checkbox and Radio's danger border. Before, an off invalid Switch filled its track red, so it looked switched on. The focus ring stays danger. `--switch-invalid` now colors the edge.
- Table: `TableRow`'s `selected` no longer sets `aria-selected`. Browsers ignore it on a plain table's rows, so it told screen readers nothing; use `TableSelectCell` for that.
- TimePicker: the list and the clock button are named "Choose a time", in full words like DatePicker's "Choose a date". `listLabel` still sets your own.
- Tooling: a foundation check fails if a `:hover` rule sits outside `@media (hover: hover)`, and `tools/test/touch-hover.mjs` taps Buttons on an emulated phone and checks they go back to rest. Headless Firefox in the component tests gets a hovering pointer, as the other scripts already did.

### Deprecated

- `--button-focus-gap-color`, `--checkbox-focus-gap-color`, `--radio-focus-gap-color`, `--switch-focus-gap-color` and `--badge-focus-gap-color`. They have no effect now and are removed in 9.0.0.

### Fixed

- Badge: a count is written in the locale's digits, as Calendar writes its days (٧ and ٩٩+ in Egyptian Arabic, ۱۲ in Persian).
- Button: in right-to-left text, a button with an icon puts its extra 4px of padding on the text side, as it does in left-to-right text. Before, it landed next to the icon.
- Combobox: matching "ignoring case and accents" missed letters that don't split into a letter and an accent: "lodz" didn't find Łódź, "da nang" didn't find Đà Nẵng, and "orsted", "aeon", "strasse" and "hal far" didn't find Ørsted, Æon, Straße and Ħal Far. Full-width text typed with Japanese input ("ｔｏｋｙｏ") and half-width kana didn't match either. Labels and typed text are now folded the same way: compatibility decomposition, accents removed, and a short table for ł, đ, ø, æ, œ, ß, ħ, ı, þ and similar letters.
- An `elevated` Card is visible in dark themes. Before, its border was transparent and its shadow black on black, so its text floated on the page. New tokens `--card-bg-elevated` and `--card-border-elevated`. `--card-bg` now sets only the outline card's background; set `--card-bg-elevated` for elevated cards.
- DatePicker and DateRangePicker: in locales with another calendar or other digits (th, ja-u-ca-japanese, fa, ar-EG, bn and others), leaving the field moved the date. Thai wrote the Buddhist year 2568, which read back as the year 2568; Persian and Arabic digits weren't read at all, so the value was lost. The field now always writes Gregorian years with Latin digits, and reads digits typed in any script. Month and weekday names in the calendar stay localized.
- Calendar: in those locales the title and each day's label named the month and year in the locale's own calendar ("พฤศจิกายน 2568", "آبان ۱۴۰۴"), while the grid showed Gregorian days. They now name the Gregorian month shown, still in the locale's language.
- DateRangePicker: `ref.current.focus()` and `autoFocus` focus the start field. Before, they focused nothing, so a form library that focuses the first invalid field after a failed submit (React Hook Form, Formik) left people where they were. The ref is still the `role="group"` box.
- FileUpload: in a Field, the button is named by the label and its own text ("Due date, Choose a file") and described by the Field's hint and error. Before, a screen reader heard only "Choose a file". `aria-describedby` now goes to the button, not the wrapper.
- FileUpload: `ref.current.focus()` and `autoFocus` focus the choose button. Before, they focused nothing, so a form library that focuses the first invalid field after a failed submit (React Hook Form, Formik) left people where they were. The ref is still the root `<div>`.
- The focus ring on Button (and IconButton, Fab), Checkbox, Radio, Switch and clickable Badges painted its 2px gap in `surface`. On a tinted background it showed as a band: white on light Alerts, black on dark ones, and the same on muted Navbar, Sidebar and Card backgrounds. These components now use the recipe every other component uses, an outline with `outline-offset`. Its gap is transparent and it follows the corner radius.
- Calendar, SegmentedControl, Stepper: in Windows high contrast (forced colors), the selected day, the checked segment's label and the current step's number show again. The browser put a Canvas-colored backplate behind the text, the same color as the HighlightText it was drawn in, so it vanished. DatePicker's and DateRangePicker's calendars are fixed with Calendar.
- Combobox, DatePicker, DateRangePicker, TimePicker, Slider and SegmentedControl now go back to their defaultValue when their form is reset. That includes `form.reset()`, a reset button, and React 19 resetting a form after its action. Before this fix they kept submitting and showing the last choice. Controlled ones are left to the app, as with a native field.
- Accordion, AvatarGroup, Breadcrumb, Carousel, Navbar, Sidebar: items wrapped in a Fragment (`<>…</>`, or a list returned from a map inside one) are items of their own, so they get their own separator, slide, list item or count. Before, the Fragment counted as one item.
- DatePicker, DateRangePicker, TimePicker, Calendar and NumberInput no longer break server-rendered pages when no `locale` is set. The server and the first client render agree on `en-US`, so React reports no hydration mismatch, and the components switch to the browser's locale right after hydrating, placeholder included. Before, a server in `en-US` and a browser in `id-ID` gave a mm/dd/yyyy placeholder next to 23/10/2026, and typing 03/04/2026 the way it asked gave 3 April. For the visitor's format from the first paint, set `<SerupaProvider locale>` from the request (see the Localization guide).
- Image: with `ratio="auto"`, `width` and `height` now shape the frame before the picture arrives, so the page no longer jumps when it loads. Without them, Image warns once in the console.
- Typing with an input method (Japanese, Chinese, Korean) triggered actions. Enter confirms a composition and Escape cancels it, but the components acted on those keys:
  - Combobox picked the highlighted option while "Ja" was still being composed.
  - SearchInput cleared the field on Escape and searched with half-typed text on Enter.
  - TimePicker, DatePicker, DateRangePicker and NumberInput read the half-typed text.
  - Menu, Popover, Tooltip and Navbar closed on Escape.

  Key handlers now ignore keydowns that belong to a composition (`isComposing`, or keyCode 229).
- Link: `autoFocus` focuses the link once it mounts, also with `as`. React only autofocuses form controls, so before it did nothing.
- DatePicker: in Kyrgyz (`ky`), which writes dates year-day-month, typing the date the field shows read it as year-month-day (2026-05-01 for 5 January became 1 May). A leading 4-digit year now reads as ISO only when the locale doesn't write its year first. DateRangePicker reads dates the same way.
- TimePicker: times that some locales write didn't read back when typed: Bulgarian's 12-hour form (the "ч." after the time), Assamese ("AM ৯.০৫", with AM first), the Japanese calendar's 12-hour clock ("午前0:00", which starts at 0) and Dzongkha (words for "hour" and "minute"). The parser now reads AM and PM before or after the time, drops the locale's own words around a time, and takes 0 as the first hour of a half. A new test checks round trips in 104 locales, in the browser and in Node.
- Menu: typing more than one letter now goes to the item starting with the whole word ("de" finds Delete, past Duplicate), and the same letter again steps through the items starting with it. Accents and case are ignored, so "e" finds "Éditer" and "lo" finds "Łódź".
- Toasts and screen-reader announcements now work while a Dialog or Drawer is open. The Toaster and the shared live regions move into the open modal, since the page behind it is inert, and move back when it closes. Danger toasts are announced assertively. Two announcements in quick succession are both said, instead of the second replacing the first.
- A `<section data-mode="dark">` stayed light unless `<html>` had `data-brand` or `data-mode`, which included every page that uses `data-theme`. Its `color-scheme` turned dark, so native controls and scrollbars went dark on a white background. A nested `data-mode` element now carries the full set of light-dark() colors, keeps the brand of the page or section around it (or takes its own `data-brand`), and keeps `data-contrast="more"` from the page.
- Navbar: with the small-screen menu open, Tab goes from the menu button into the links. Before, the links came before the button in the DOM, so Tab went on into the page with the menu still open over it (WCAG 2.4.3). Focus leaving the bar now closes the menu.
- NumberInput with a currency format keeps the currency's decimals with a whole-number step: 12.5 stays $12.50 instead of rounding to $13.00.
- NumberInput misread thousands separators. "1,500" became 2 (read as 1.5, then rounded to the step), "1.000" in Indonesian or German became 1, and "1 000" was rejected. It now reads the locale's decimal and group marks. A group mark counts as grouping only when the digits are grouped in threes, so "9.5" and "9,5" are still 9.5 everywhere. Digits in other scripts, a currency symbol and % are accepted.
- NumberInput shows the number with the locale's decimal mark: "9,5" in de-DE and id-ID, where it used to show "9.5".
- Pagination: page numbers are written in the locale's digits, as Calendar writes its days (١ ٢ ٣ in Egyptian Arabic, ۱ ۲ ۳ in Persian).
- Menu, Popover, Combobox, DatePicker, DateRangePicker, TimePicker and Tooltip: when neither side of the trigger has room (a short window, a phone held sideways, a trigger in a sticky header), the pop-up opens on the roomier side, gets as tall as the room it has and scrolls inside, so all of it stays on screen. Before, it kept its side and ran off the screen, and its last items couldn't be reached.
- Progress: the percentage, shown and read out, is written the way the locale writes it, in its own digits, like Calendar's days: "%45" in Turkish, "45 %" in French, "٤٥٪" in Egyptian Arabic. English is still "45%".
- Serupa-purge keeps `sr-only` and the other utility classes the components add at run time; it used to drop them, which made the screen-reader announcer visible.
- Dialog, Drawer: opening one no longer shifts the page behind it 15px sideways with classic scrollbars (Windows, Linux, and macOS set to always show them). While scrolling is locked, a page that had a scrollbar keeps its space (`scrollbar-gutter: stable`); a page without one gets none.
- SegmentedControl: your `onKeyDown` runs before the control's own key handling, so `preventDefault()` in it stops that key, as on the other inputs. `onFocus` and `onBlur` fire only when focus enters or leaves the control, not as the arrow keys move between segments.
- SegmentedControl: in a Field, the label names it. Before, a SegmentedControl in a Field had no name; only the hint and error reached it.
- SegmentedControl: `ref.current.focus()` and `autoFocus` focus the selected segment, or else the first one that isn't disabled. Before, they focused nothing, so a form library that focuses the first invalid field after a failed submit (React Hook Form, Formik) left people where they were. The ref is still the root `<div>`.
- SegmentedControl: in forced colors (Windows high contrast), hovering the selected segment no longer turns its label dark on the Highlight selection. It stays HighlightText.
- SegmentedControl: in `size="sm"`, icon-only segments were 18px wide with their centers 18px apart, which fails WCAG 2.2's target size minimum (2.5.8). They're now at least 24px wide. The control is still 24px tall, and md segments don't change.
- Importing serupa-ds from a React Server Component (the Next.js App Router) failed with "createContext is not a function", because the whole package was one module. Each source file is now its own module under `dist/js/`, and the 44 interactive components start with `"use client"`. Layout and text components still render on the server, and `buttonClass`, `paginationRange`, `formatFileSize` and `initials` can be called there. Imports, exports and types are unchanged, and a bundler still drops the components you don't use.
- Slider: your `onKeyDown` runs before the slider's own key handling, so `preventDefault()` in it stops that key, as on the other inputs. `onFocus` and `onBlur` fire only when focus enters or leaves the slider, not when Tab moves between a range's two thumbs.
- Slider: in a Field, the label names it and the hint and error describe it. Before, a Slider in a Field had no name, so a screen reader said only "slider, 50". A single slider's `aria-describedby` now goes to the thumb, which is what screen readers read.
- Slider: inside a disabled `<fieldset>` it is disabled too, as native inputs are. Before, its thumbs stayed in the Tab order, weren't announced as disabled, and the arrow keys still changed the value and called onValueChange. It follows the fieldset as it is enabled and disabled.
- Slider: `ref.current.focus()` and `autoFocus` focus the first thumb. Before, they focused nothing, so a form library that focuses the first invalid field after a failed submit (React Hook Form, Formik) left people where they were. The ref is still the root `<div>`.
- Slider and NumberInput landed off the grid when `min` had decimals that `step` didn't. With `min={0.5}` and `step={1}`, Slider showed a default of 2.5 as 3, and NumberInput's ArrowUp went from 2.5 to 4. Values now keep the decimals of both `min` and `step`, so they stay on 0.5, 1.5, 2.5 and so on. A step written in exponent form (`1e-7`) no longer rounds every value to a whole number.
- Stepper: step numbers are written in the locale's digits, as Calendar writes its days (٣ in Egyptian Arabic).
- Stepper: a horizontal Stepper too narrow for its titles side by side (below about 560px for four steps, on a phone or at 400% zoom) no longer overlaps itself or scrolls the page sideways. It keeps the circles and lines and shows one line under them, "Step 2 of 4: Profile". Screen readers still read every step. The words come from the new `stepOf` label (`labels.stepOf` on Stepper or SerupaProvider).
- Docs: Combobox's page shows its sizes, its states (empty, chosen and clearable, with an icon, invalid, disabled) and a field with an error as stories, so each is checked in all six themes.
- Docs: Drawer's page shows the top side, the small and large sizes, a drawer without a close button and one that stays open on a backdrop press.
- Docs: IconButton's page shows disabled and loading buttons in each variant, and icon buttons that are links.
- Docs: Breadcrumb's page shows long labels and a two-level trail; Container's shows the full width and no side padding; EmptyState's shows the small size, a text-only state and a small dashed one.
- Tabs: removing the selected tab in uncontrolled Tabs (a closable tab, say) left no tab selected and no panel showing. Every tab had `tabindex="-1"`, so the tab list couldn't be reached with the keyboard. The next enabled tab, or else the previous one, is now selected and `onValueChange` is called. Controlled Tabs warn in the console instead.
- Tabs: a `defaultValue` that matches no tab now selects the first enabled tab.
- Tabs without `defaultValue` now pick their first enabled tab while rendering, so server-rendered HTML already has a selected tab, a visible panel and a tab that can be reached with the keyboard. Before this fix every panel was hidden until JavaScript ran, and then the content jumped in.
- Textarea: the `showCount` numbers are written in the locale's digits, as Calendar writes its days ("١٢ / ٢٠٠" in Egyptian Arabic).
- TimePicker couldn't read the times it writes in some locales. In Korean ("오후 2:05"), Egyptian Arabic ("٢:٠٥ م") and Persian ("۱۴:۰۵"), a typed time, or a blur on the time the field had just written, was rejected and the field put back the last value. It now reads digits in any script and the locale's own words for AM and PM.
- Toast: a toast with an `action` (such as Undo) stays until it's closed, unless you give it a `duration`. Before, it went after 5 seconds, usually before keyboard and screen reader users could reach the button (WCAG 2.2.1). F8 now moves focus to the newest toast and back (Escape goes back too), and the first toast with an action adds "Press F8 to reach it." to its announcement. New label `toastShortcut` (Indonesian in `idLabels`) and component token `--toast-focus-ring` for the focused toast's ring.
- Components: hover colors no longer stick after a tap on phones and tablets. A touch screen keeps hover on the last element tapped, so a tapped secondary Button stayed tinted as if still selected. Every component's hover styles (and base.css's link hover) now apply only on devices that hover, inside `@media (hover: hover)`. Press feedback (`:active`, the ripple) is unchanged.

## [8.0.0] - 2026-10-23

### Added

- `npx serupa-purge src -o public/bundle.min.css` trims `bundle.css` to the classes your code uses, straight from the installed package. It replaces `tools/purge.py`, which only ran from a clone with Python, and gives the same output.

### Changed

- **Breaking.** React 19 is required. The peer dependency is `react` and `react-dom` `^19.0.0` (was `^18.0.0 || ^19.0.0`). To upgrade a project on React 18, move it to React 19 first (`npm install react@19 react-dom@19 @types/react@19 @types/react-dom@19`) and follow React's upgrade guide; the components themselves need no change.
- **Breaking.** Node 26 or later is required (`engines.node` is `>=26`, was `>=20`). It applies to installing the package and running `serupa-purge`. Move the project's Node, its CI and its `.nvmrc` to 26.
- Plain pages get React 19.3.1 instead of 18.3.1. `dist/lib/react.production.min.js` and `dist/lib/react-dom.production.min.js` keep their names and still set `window.React` and `window.ReactDOM`, so a page set up as the README shows needs no change. A page whose own code calls APIs React 19 removed, such as `ReactDOM.render` or `ReactDOM.hydrate`, should switch to `ReactDOM.createRoot(el).render(…)` and `ReactDOM.hydrateRoot(el, …)`. Projects with a bundler use their own React.
- A bundler now keeps only the components a project imports. Before, `import { Divider } from "serupa-ds"` brought every component along (about 48 KB gzipped); now it's under 1 KB, and Button with its icons and loader is about 11 KB. Components are made with a pure-marked helper instead of a separate `displayName` statement, and the icon list, contexts and the toast store no longer run code when the module loads. Display names in React DevTools are unchanged.
- Popover, Menu, Tooltip and Combobox place themselves with the shared anchored-layer helper that TimePicker and DateRangePicker use, so all of them follow the same rules for placing, flipping and closing on an outside press. Nothing changes for people using them, except that changing `placement` while a Popover or Menu is open no longer moves focus back to its first control.
- The utility classes are generated from the tokens. `src/styles/utilities.template.css` (347 KB, 5,900 lines) replaces the 1.8 MB hand-kept `utilities.css`; its `@each` loops repeat each color, spacing and other token-scaled class once per token, and `@responsive` makes the `sm:` … `2xl:` variants from the `screen-*` tokens. A new token now gets its classes without editing the CSS. `dist/utilities.css` has the same 25,560 classes with the same declarations, one rule per line.
- The color tokens `field`, `field-border`, `field-border-hover`, `placeholder` and `overlay` sit after `surface-muted` in `tokens.json`, the order the utility classes already had. No token changed name or value.
- VisuallyHidden, the FileUpload input and Sidebar's hidden label hide with `clip-path: inset(var(--sizing-1-2))` (50%) instead of the deprecated `clip`, as the `sr-only` class already did. Nothing changes on screen or for screen readers.
- Tooling: the custom icon build is `node tools/icons/build.mjs` (it was `python3 tools/icons/build.py`), with the same rules and output; `node tools/icons/builtin.mjs` keeps the built-in icons in step. Building, testing and releasing no longer need Python.
- Tooling: `node tools/test/run.mjs` finds the component suites in `tools/test/` itself, so a new suite runs without a line in `run.mjs`. `--list` prints the steps it would run.
- Tooling: CI runs the visual snapshots as three parallel shards, so they no longer set how long a run takes. `SERUPA_SHARD=2/3 node tools/test/visual.mjs` checks one shard locally.
- Tests: Combobox, Menu, Popover and Tooltip's tests moved next to each component, into `<Name>.test.tsx` (Vitest). Tooltip gained a check that new text while open is placed again.

### Removed

- **Breaking.** `dist/bundle.js` and the `serupa-ds/bundle.js` export, the old name of the browser script. Load `dist/serupa.iife.js` (`serupa-ds/serupa.iife.js`) instead; it is the same file.
- The `.justify-baseline` utility. `justify-content: baseline` does nothing in flex or grid layouts, so no page changes; delete the class where it's used, or use `items-baseline` to line items up on their text.

### Fixed

- Combobox: when the value changes from outside, the field shows the new label in the same frame instead of one frame later.
- Calendar: when the shown month changes, the keyboard focus target moves into the new month in the same render instead of one render later.
- Badge, Button, Loader, TimePicker and Toast: no visible change; their effects now declare everything they read, which clears the last React hook lint warnings. Badge and Button still announce `loadingText` once, when loading starts; Loader still waits the delay it mounted with; a replaced toast still starts its time again.
- Docs: the Checkbox, Field and Input guides named test scripts that no longer exist; they now point to each component's `.test.tsx`. The usage-guide check now fails when a guide names a file that isn't there.

## [7.1.3] - 2026-10-19

### Changed

- the release script is Node (`node tools/release.mjs`), so releasing no longer needs Python.

### Fixed

- the README and Getting Started install line pinned v5.0.0; it now names the latest release, and every release updates it.

## [7.1.2] - 2026-10-18

### Fixed

- Tooling: `eslint`, `@eslint/js` and `eslint-plugin-react-hooks` are pinned to exact versions in package.json, like every other dev dependency. Nothing in the published package changes.

## [7.1.1] - 2026-10-18

### Fixed

- Tooling: ESLint is upgraded from 9 to 10 (with `@eslint/js` 10 and `eslint-plugin-react-hooks` 7), so `npm ci` no longer warns that `eslint@9` is unsupported. Lint reports the same results as before; nothing in the published package changes.

## 7.1.0 - 2026-10-18

### Added

- Performance: the main bundle no longer carries every icon. It's about 58 KB gzipped again (it was about 577 KB in 7.0.0). The icons the components use are built in. The full set is a separate file that loads the first time a page draws another name, and that icon appears once it has loaded. Apps that only use the built-in icons never download it. Every name still works, and nothing changes in how you use icons.
- Server rendering: built-in icons render on the server; other names render their empty box until the page loads in the browser. To render every icon on the server, call `registerIcons(await import("serupa-ds/icons"))` first.
- `getIcon(name)` returns an icon outside the built-in set only once the full set has loaded (or you registered it).
- Docs: Storybook loads the full set up front, so the Icons page and every icon control draw at once.

### Security

- The Release workflow runs `changesets/action` pinned to a commit (v1.9.0) instead of the moving `v1` tag, since it can write to the repository.
- CI runs with read-only access to the repository.
- Link and Button guides say to check `href` values that come from people, because React still renders `javascript:` links.

## [7.0.0] - 2026-10-18

### Changed

- Every Material Symbol (all 3,776) now works by name: `<Icon name="category" />`, `leftIcon="category"`. Names autocomplete in TypeScript through the new `MaterialIconName` type. Imported icons (`icon={Category}`) still work.
- **Breaking.** Removed: the `CommonIconName` type and the "everyday icons" list (`docs/icon-names.json`). Every name works now, so there's nothing to pick from. Migration: use `IconName` or `MaterialIconName` instead of `CommonIconName`.
- Size: the package's main entry now carries every icon, about 520 KB more gzipped.
- `serupa-icons.iife.js` is no longer needed on plain pages; it's kept, empty, so pages that include it keep working.
- Docs: every icon control in Storybook (Button, Badge, Input, Select, EmptyState, Icon) is a list of every icon name instead of a text box, and the Foundations/Icons page shows all of them with search; a click copies the name. The icon test now checks every icon against the 5.x font, not only the everyday ones.

### Security

- tsup and Storybook now build with esbuild 0.28.2, which clears the one low `npm audit` warning (a file read through esbuild's dev server on Windows, GHSA-g7r4-m6w7-qqqr). Vite keeps its own esbuild 0.25, which the warning never covered. The ES module build is byte-for-byte the same; `serupa.iife.js` and `bundle.js` differ only in esbuild's small CommonJS wrapper helper.

## [6.0.1] - 2026-10-18

### Fixed

- Docs: Menu's page shows the bottom-end, top-start, top-end and right-start placements, a menu without icons, one with shortcuts, disabled items, groups with separators, link items and long labels as stories, so each is checked in all six themes.
- Docs: Popover's page shows the bottom, top, right, left, bottom-end and top-start placements, a popover without a title, one with checkboxes and actions, and one with long content as stories, so each is checked in all six themes.
- Docs: Tooltip's page shows the bottom, left, right, top-start and bottom-end placements, a tooltip on a text button, long text, one explaining an unavailable action and a disabled tooltip as stories, so each is checked in all six themes.
- Docs: Fab's page shows the small, extended, extended small, disabled, loading and destructive FABs and the four corner positions (inside a frame) as stories, so each is checked in all six themes.
- Tests: Fab has a preview page, so its sizes, extended look, states and four corner positions are checked in all six themes.
- Tests: The visual check hovers and focuses the element a preview marks with `data-visual-target`, not only the first button. Slider, Switch, Checkbox, Radio, Input, Textarea, Select, Link, Tabs and Accordion now have hover and focus snapshots too.

## 6.0.0 - 2026-10-18

### Added

- Component tokens for the colors that read a shared color directly, so each one can now be overridden per component. Unset, each one uses the same color as before, so nothing looks different. Card: `--card-text`, `--card-focus-ring`. Badge: `--badge-neutral-subtle-bg`, `--badge-neutral-subtle-text`, `--badge-neutral-solid-bg`, `--badge-neutral-solid-text`, `--badge-neutral-outline-text`, `--badge-neutral-outline-border`, `--badge-primary-subtle-bg`, `--badge-primary-subtle-text`, `--badge-primary-solid-bg`, `--badge-primary-solid-text`, `--badge-primary-outline-text`, `--badge-primary-outline-border`, `--badge-indicator-ring-color`, `--badge-focus-gap-color`. Button, Checkbox, Radio and Switch: `--button-focus-gap-color`, `--checkbox-focus-gap-color`, `--radio-focus-gap-color`, `--switch-focus-gap-color` (the 2px gap between the control and its focus ring; set it to the color the control sits on). Combobox: `--combobox-chevron-hover`, `--combobox-chevron-bg-hover`. DatePicker: `--date-picker-button-hover`, `--date-picker-button-bg-hover`, `--date-picker-focus-ring`, `--date-picker-popup-text`. TimePicker: `--time-picker-button-hover`, `--time-picker-button-bg-hover`. Dialog: `--dialog-text`. Drawer: `--drawer-text`. Field: `--field-text`. Input: `--input-text`, `--input-icon-color`. Navbar: `--navbar-brand-text`. Select: `--select-text`. Textarea: `--textarea-text`, `--textarea-count-full`. Tabs: `--tabs-focus-ring`, `--tabs-focus-gap-color`.
- Tests: the foundation audit checks that every width in a media query (the component CSS, the utilities and `matchMedia()` in the components) is a `screen-*` value; a `max-width` may end just below one (`767.98px`). CSS variables don't work inside `@media`, so these values are written out and now can't drift from the tokens.
- Tests: the brand list comes from `tokens.json` (`color.themes`). The foundation audit checks that `theme.js` (`BRANDS`, its default and its header), the `ThemeBrand` type and the theme lists in the tests name the same brands and themes, and that each brand has a light and a dark theme (ADR-0003).
- Icons: `serupa-ds/icons`, one named export per Material Symbol (`add` is `Add`, `arrow_forward` is `ArrowForward`, `10k` is `Icon10k`); Icon's `icon` prop; `registerIcons()` and `getIcon()`; the `IconData`, `IconSource` and `CommonIconName` types. Every icon prop (Button, IconButton, Fab, Input, Select, Menu, Tabs, Alert, Badge, Breadcrumb, Sidebar, List, EmptyState, SegmentedControl…) takes a name, an imported icon or an element.

### Changed

- Docs: Storybook's Brand toolbar reads the brands from `tokens.json` instead of its own list. It shows the same three brands.
- Icons: Material Symbols are now inline SVGs instead of an icon font (ADR-0009). Icons show at once with no font to load, nothing flashes while a file loads, and a page carries only the icons it uses: the icon font (990 KB) is gone. Every icon looks the same as before: each SVG is drawn from the 5.x font's own outlines, and the test suite checks them pixel by pixel.
- Icons by name (`<Icon name="add" />`, `leftIcon="add"`) work for the **everyday icons**, about 270 of them: every icon on the Foundations/Icons page and every icon the components use. Any other Material Symbol is an import: `import { RocketLaunch } from "serupa-ds/icons"`, then `<Icon icon={RocketLaunch} />` or `leftIcon={RocketLaunch}`. Only the icons you import ship. **Migrating:** search your code for icon names outside the everyday set. The console warns about each one (`Icon: "rocket_launch" isn't an everyday icon…`). Either import those icons or register them once at startup with `registerIcons(RocketLaunch, …)`, and then their names keep working. To keep every name working with no changes, call `registerIcons(await import("serupa-ds/icons"))` (this adds about 3 MB), or on a plain page add `serupa-icons.iife.js` after `serupa.iife.js`.
- Icon's `<span>` has no text any more; its name is in `data-icon`. `translate="no"` is gone, because there's no name to protect from translation. All sizes use the 24px design scaled, where the font picked an optical size between 20 and 48.

### Removed

- `fonts/MaterialSymbolsRounded-Filled.woff2`, its `@font-face` in `tokens.css`, and the `--font-icon` token. If your own CSS used `var(--font-icon)` to write icon names as text, use `<Icon>` instead.
- Text's `--text-tone-default`, `--text-tone-muted`, `--text-tone-primary` and `--text-tone-danger`, added in 5.1.0. Text's tokens are named `--text-color`, `--text-color-muted`, `--text-color-primary` and `--text-color-danger` again, in line with the theme's color names. **Migrating:** if you set a `--text-tone-*` variable, rename it to the matching `--text-color*` one; the values are the same.

### Fixed

- Badge's remove button (×) takes its focus ring from `--badge-focus-ring`, like the rest of the badge.
- Dialog and Drawer now call `onOpenChange(false)` when the browser closes the `<dialog>` on its own (`dialog.close()`, a form with `method="dialog"`, or an Escape the browser doesn't let them cancel), so `open` no longer stays true while nothing is on screen, and the button that opened it opens it again.
- Tooltip takes the Escape that hides it, so inside a Dialog, Drawer or Menu one Escape hides only the tooltip and the next one closes the Dialog.
- Dialog, Drawer, Image and SegmentedControl set a forwarded ref through the shared helper, like the other components. Function refs and object refs both keep working.

## [5.1.0] - 2026-10-18

### Added

- Text: new names for its four component tokens, so they no longer read like the shared text tokens (`--text-muted`, `--text-xs`): `--text-tone-default`, `--text-tone-muted`, `--text-tone-primary` and `--text-tone-danger` (one per `tone`). The old names (`--text-color`, `--text-color-muted`, `--text-color-primary`, `--text-color-danger`) keep working; when both are set, the new name wins. The old names will be removed in 6.0.0.

### Changed

- `package.json` lists esbuild and fsevents under `allowScripts` as not needing their install scripts, so npm 11's "install scripts not yet covered by allowScripts" warning goes away. Both already worked without them.
- in `text.tokens.json`, `$extensions["com.serupa"].cssVar` gives the new name and the old one is in `deprecatedCssVar`, so Style Dictionary and Figma exports use the new names.
- The neutral colors in every theme (surfaces, text, borders, fields, the secondary fill and the overlay) now come from the `zinc` palette instead of `gray`, so they read as neutral rather than blue-tinted. The token names don't change; every pair still meets WCAG 2.1 AA in all six themes. If you set a color next to the system's, such as `bg-gray-100` beside a `surface-muted` panel, switch it to `zinc` to match.

### Fixed

- Docs: The AvatarGroup usage guide follows the guide template: when to use it, when not to (and what to use instead), usage, accessibility, props and component tokens. Existing content is kept and moved under the new headings.
- Docs: The Carousel usage guide follows the guide template: when to use it, when not to (and what to use instead), usage, accessibility with its keys, props and component tokens. Existing content is kept and moved under the new headings. Every guide now follows the template.
- Dialog no longer closes when a press starts inside it and ends on the backdrop, such as when selecting text in a field and letting go outside the panel. Only a press that starts and ends on the backdrop closes it.
- Docs: Dialog's page shows the small and large sizes and a dialog with no close button as stories.
- Drawer no longer closes when a press starts inside it and ends on the backdrop, such as when selecting text in a field and letting go outside the panel. Only a press that starts and ends on the backdrop closes it.
- theme.js moves a theme chosen on 4.x (saved as `diki-theme`) to `serupa-theme` the first time it runs, so `Serupa.theme.reset()` now forgets it for good instead of the old choice coming back on the next page load.

### Security

- Cleared 4 of the 22 `npm audit` warnings (the `sprintf-js` denial-of-service advisory, reached through Changesets' YAML reader) by pointing that old YAML library at a newer `argparse`. These were all in release tooling; nothing in the installed package changed.

## [5.0.2] - 2026-10-18

### Fixed

- A toast no longer closes while keyboard focus is inside it after the mouse passes over and off it, or after switching back from another tab while it's hovered. Hover, focus and a background tab each stop its time on their own.
- Docs: Toast's page shows every tone, a toast with an action and a top-center Toaster as stories, so each is checked in all six themes.

## [5.0.1] - 2026-10-18

### Changed

- Storybook's sidebar groups the components under Components into Actions, Content, Feedback, Forms, Layout and type, Navigation and Overlays, and sorts the groups and the components in them A-Z; the docs and Foundations pages keep their order. Links to a component's page now include its group (`?path=/docs/components-forms-input--docs`), so old bookmarks to component pages land on Storybook's "not found" page.

## [5.0.0] - 2026-10-18

### Added

- React 19 support. CI type-checks, runs the component tests and server-renders every component on React 19 as well as 18. The peer dependency is now `^18.0.0 || ^19.0.0`.

### Changed

- Cleared out what was left from the artifact era. The README no longer carries the generated "Consuming this system" and index sections (the foundations moved to docs/foundations.md, which Storybook's Foundations pages read), the Cover preview page is gone, and serupa.iife.js no longer starts with the `@ds-bundle` manifest comment.
- The styles now sit in cascade layers, declared in this order at the top of every file: `dk.tokens`, `dk.base`, `dk.components`, `dk.utilities`. Your own CSS outside a layer now wins over the system's whatever order the files load in, so overrides need no `!important` or extra specificity. A page rule that used to lose to a component style on specificity now wins; check pages that style `.dk-*` elements. `@property` rules stay outside the layers.
- Components and utilities read shared tokens as `var(--token)` with no fallback value, so `tokens.css` must load (it always had to for themes). The CSS files are smaller.
- `design-tokens/` is generated by Node (`npm run tokens`), so the project no longer needs Python for its tokens. Whole numbers are written as `1` instead of `1.0`; the values are the same.
- `RadioGroup`'s `onChange` and `Slider`'s `onValueChange` and `onValueCommit` are typed instead of `any`. RadioGroup takes the value type from `value` or `onChange` (`string | number` unless you say), and Slider gives `number` for one thumb or `[number, number]` for a range. Code that relied on `any`, such as passing the value straight to a `useState<string>` setter without a typed `value`, may need a type now. `SliderValue` is exported.
- Release tags are prebuilt. Each tag points at a release commit made off `main` that carries `dist/` and a `package.json` without scripts or devDependencies, so `npm install github:diki-stwn/serupa-ds#vX.Y.Z` copies files and builds nothing.
- The system is now **Serupa**, by Diki. The package is `serupa-ds` and the repository is `diki-stwn/serupa-ds`. To update a project:

  | Before (4.x) | Now (5.0) |
  | --- | --- |
  | `npm install github:diki-stwn/design-system#v4.8.0` | `npm install github:diki-stwn/serupa-ds#v5.0.0` |
  | `import { Button } from '@diki/design-system'` and `'@diki/design-system/tokens.css'` | `import { Button } from 'serupa-ds'` and `'serupa-ds/tokens.css'` |
  | `dist/diki.iife.js`, `window.Diki` (`Diki.configure`, `Diki.theme`) | `dist/serupa.iife.js`, `window.Serupa` (`Serupa.configure`, `Serupa.theme`) |
  | `DikiConfig`, `DikiTheme` types | `SerupaConfig`, `SerupaTheme` |
  | `design-tokens/diki.tokens.json`, `$extensions["com.diki"]` | `design-tokens/serupa.tokens.json`, `$extensions["com.serupa"]` |

  Class names (`dk-*`), CSS variables, tokens and the `dk.*` cascade layers keep their names. The saved theme choice moves from `diki-theme` to `serupa-theme` in localStorage, and the old value is read once so visitors keep their theme.

### Removed

- The 23 old component token names that kept working since they were renamed (`--link-color`, `--card-border-color`, `--heading-color` and the rest in the 4.x notes). Use the new names: `--link-text`, `--card-border`, `--heading-text`.

### Fixed

- A Badge whose `count` goes from 0 to a number (or back) no longer crashes with React's "rendered more hooks" error.
- Menu, Popover and Tooltip no longer warn on React 19 when their trigger has a ref (they read it as a prop there).
- The components' own code no longer uses `any`. Props passed through to the DOM keep their real types, so the type checker catches mistakes inside the system. Nothing changes for projects; `List`'s `linkProps` is now typed `Record<string, unknown>` (any object still works).

## 4.8.1 - 2026-10-17

### Changed

- The documentation runs on Storybook 10.6 (from 8.6). Nothing in the package changes; `npm run storybook` and `npm run build-storybook` work as before. The Essentials addon is gone (its parts are now built into Storybook), and the Docs addon takes its place.

### Fixed

- Avatar falls back to initials when its picture fails to load quickly (as in Safari), instead of keeping the broken picture.
- Calendar, DatePicker and DateRangePicker start the week on the locale's day in Firefox too (Monday for de-DE, for example); Firefox has no Intl.Locale week info, so they always started on Sunday.
- Textarea with `autoResize` no longer raises "ResizeObserver loop completed with undelivered notifications" on the window when its width changes.

## 4.8.0 - 2026-10-17

### Added

- Storybook is the documentation: `npm run storybook`. A toolbar switches the brand and light or dark (the six themes), the Accessibility tab checks each story, and there's a page per component (props, every state as a story, and its guidelines) plus introduction, getting started, foundations (colors and the palette, themes and every alias, typography, spacing, radius, effects, motion, utility classes), versioning and the changelog. The pages read `tokens.json` and the guidelines, so they can't drift.
- 55 stories, one per state and variant, and a Storybook test: every page and story renders without errors, and every story passes WCAG 2.1 AA (axe) in all six themes. CI builds Storybook.
- The components install as a package: `import { Button } from '@diki/design-system'` works in Vite, Next.js, Remix and Storybook. ES modules with types (`dist/index.js`, `dist/index.d.ts`); React 18 or later is a peer dependency, so the app and the system share one React; the components render on the server (nothing touches `window` or `document` until they run in the browser, and no React warnings).
- `components.css` (the `dk-*` component styles, about 90 KB) and `utilities.css` (the utility classes), beside `bundle.css`, which is still both in one file.
- `diki.iife.js`: the browser script under its new name. `bundle.js` is the same file.
- `version` is exported from the package, as `Diki.version` is on plain pages.
- `npm run build`, `npm run typecheck`, and a Package test: every export exists, every component renders on the server, the types declare every component, and `bundle.css` is `components.css` + `utilities.css`.
- Accordion and AccordionItem components (single or multiple, collapsible, controlled, plain or card, keyboard navigation), with 15 component tokens.
- Alert component: info, success, warning, danger and neutral tones, a title, actions and a close button, with 20 component tokens.
- AvatarGroup component (avatars in an overlapping row, each in a surface ring, with `max` folding the rest into a "+N" avatar, `total` for counts beyond the avatars passed, and one `size` for all), with 7 component tokens.
- Avatar: a picture with initials or a person icon as fallback (also when the picture fails to load), five sizes, circle or square, and a status dot, with 15 component tokens. `initials(name)` is exported too.
- Breadcrumb and BreadcrumbItem components (chevron or slash separators, icons, router links, `maxItems` to collapse the middle), with 11 component tokens.
- ToggleButton component (a Button with aria-pressed; outline or ghost), with 3 component tokens.
- ButtonGroup component (attached or spaced, horizontal or vertical), with 2 component tokens.
- Card component (`Card`, `CardHeader`, `CardBody`, `CardFooter`): outline, elevated and filled variants, four paddings, and a whole-card link with `href`, with 16 component tokens.
- Carousel component (one slide at a time with previous and next buttons, a dot per slide, swipe, `loop`, controlled or uncontrolled `index`, RTL; slides not shown are inert, and it never moves on its own), with 10 component tokens.
- Combobox component (a text field with a list that narrows as you type; descriptions, clearable, loading, your own filtering for server results), with 16 component tokens.
- Calendar component (a month grid to pick a day from, with arrow, Home/End and PageUp/PageDown keys, min, max, disabled days and the locale's names and first day of the week), with 14 component tokens.
- DatePicker component (a date field people type in the locale's order or fill from a Calendar popup; a hidden yyyy-mm-dd input with `name`), with 8 component tokens.
- DateRangePicker component (start and end date fields with a two-month calendar popup; pick the start then the end, with a preview of the range), with 4 component tokens.
- Calendar tokens `--calendar-range-bg` and `--calendar-range-color` for the days inside a range.
- Dialog: a modal on the native `<dialog>` (focus kept inside and returned, page inert and not scrolling, top layer), with a title, description, footer, three sizes, Escape, × and backdrop closing, and an alert mode for confirmations, with 13 component tokens.
- Drawer component (a modal panel that slides in from the right, left, top or bottom; title, description, a pinned footer, three widths), with 15 component tokens.
- EmptyState component (icon or illustration, title, description, actions; md or sm; plain or dashed), with 17 component tokens.
- FileUpload component (a drop area and a button for choosing files, with type, size and count checks and the chosen files listed with remove buttons), with 15 component tokens, and `formatFileSize()`.
- IconButton (an icon-only Button with a required label, ghost by default, square or round) and Fab (a floating action button: round, raised and fixed to a corner, 56 or 40px, optionally extended with its label), with 1 and 9 component tokens.
- Image component (a picture in a frame with a ratio, cover or contain, rounded corners, lazy loading, a placeholder while loading and a fallback on error; `viewable` opens it full size in a Dialog and `onRemove` adds a remove button), with 8 component tokens.
- Kbd component (keyboard keys and shortcuts as keycaps; named keys like `mod`, `shift` and arrows show as symbols on Apple devices and words elsewhere), with 9 component tokens.
- Stack, Grid, Container and Divider layout components, with 11 component tokens. Stack and Grid take `gap` as a step of the spacing scale.
- Link component (inline text link; primary or neutral; external links open a new tab and say so; `as` for router links), with 8 component tokens.
- VisuallyHidden component (screen-reader-only content; `focusable` for skip links).
- List and ListItem components (plain or card, dividers, leading and trailing slots, link and button rows, selected and disabled), with 17 component tokens.
- Menu (`Menu`, `MenuItem`, `MenuGroup`, `MenuSeparator`): the WAI-ARIA menu button with arrow, Home, End, letter and Escape keys, icons, shortcuts, disabled, destructive and link items, and groups, in the top layer, with 19 component tokens.
- Navbar and NavbarLink components (brand, links, actions; sticky; folds into a menu button below 768px), with 18 component tokens.
- NumberInput component (a number field with − and + buttons, arrow keys, min, max and step; clamps and rounds on blur), with 6 component tokens.
- Pagination component (buttons or links, siblings and boundaries, md or sm) and `paginationRange()`, with 14 component tokens.
- PasswordInput component (Input with a show/hide button; controlled or not; sizes and states like Input), with 6 component tokens.
- Popover component (a non-modal dialog next to its trigger; title, placement, close() for buttons inside, controlled or not), with 15 component tokens.
- Progress component (a bar or a ring showing how far along a task is; label, value, four tones, three sizes, indeterminate), with 18 component tokens.
- SearchInput component (a search field with a clear button, Escape to clear, Enter to search, and a loading state), with 7 component tokens.
- SegmentedControl component (picks one of a few options shown side by side; a radio group with a sliding selection, icons, full width, two sizes), with 18 component tokens.
- Sidebar, SidebarSection and SidebarItem components (header and footer, sections, icons, badges, nested groups, a collapsed icon rail with tooltips), with 23 component tokens.
- Slider component (one value or a range with two thumbs; drag, press or keys; step, commit events, form inputs), with 12 component tokens.
- Stepper component (numbered steps joined by lines, horizontal or vertical; complete, current, upcoming and error states; completed steps can be clickable), with 19 component tokens.
- Releases with Changesets. Each pull request carries a short note (`npx changeset`); on `main` a Release pull request gathers them into the next version and `CHANGELOG.md`, and merging it tags the version and makes a GitHub release with the package attached.
- Projects can install a released version straight from GitHub (`npm install github:diki-stwn/design-system#v4.8.0`); the package builds itself on install.
- Table, TableHead, TableBody, TableFoot, TableRow, TableHeaderCell and TableCell components (sizes, stripes, selected rows, sortable columns, sticky header, a scrolling frame), with 17 component tokens.
- Tabs (`Tabs`, `TabList`, `Tab`, `TabPanel`): the WAI-ARIA tabs pattern with arrow, Home and End keys (right-to-left aware), automatic or manual activation, line and pill variants and two sizes, with 17 component tokens.
- Heading (h1 to h6, with the look set apart from the level) and Text (size, tone and weight, each inherited when unset, and truncate), with 8 and 4 component tokens.
- TimePicker component (a time field people type in, such as "2:30 pm" or "1430", or fill from a list every `step` minutes between `min` and `max`; values are "HH:mm"), with 14 component tokens.
- Toast: `toast()` messages in a `<Toaster>` (six positions), with tones, an action, a close button, replacing by id, auto-dismiss that pauses on hover, focus and in the background, and polite announcements, with 18 component tokens.
- consistent names for 23 component tokens, so one pattern works everywhere: a component's text color is `-text`, a part's color is `-<part>-color`, and a border color is `-border`. The old names keep working (when both are set, the new name wins) and will be removed in 5.0.0. Rename any you override:

  | Old name | New name |
  | --- | --- |
  | `--accordion-title`, `--accordion-content`, `--accordion-icon` | `--accordion-title-color`, `--accordion-content-color`, `--accordion-icon-color` |
  | `--alert-text-color` | `--alert-text` |
  | `--avatar-color` | `--avatar-text` |
  | `--card-border-color`, `--card-hover-border-color` | `--card-border`, `--card-border-hover` |
  | `--empty-state-icon`, `--empty-state-title`, `--empty-state-description` | `--empty-state-icon-color`, `--empty-state-title-color`, `--empty-state-description-color` |
  | `--file-upload-icon` | `--file-upload-icon-color` |
  | `--heading-color` | `--heading-text` |
  | `--link-color`, `--link-color-hover` | `--link-text`, `--link-text-hover` |
  | `--list-title`, `--list-description` | `--list-title-color`, `--list-description-color` |
  | `--menu-border-color`, `--menu-item-color` | `--menu-border`, `--menu-item-text` |
  | `--popover-title` | `--popover-title-color` |
  | `--search-input-icon` | `--search-input-icon-color` |
  | `--sidebar-section-title` | `--sidebar-section-title-color` |
  | `--toast-border-color` | `--toast-border` |
  | `--tooltip-color` | `--tooltip-text` |

- Tooltip: a short hint shown on hover (after a delay) and keyboard focus, in the top layer, with 12 placements that flip and stay on screen, Escape to dismiss and a hoverable body (WCAG 1.4.13), with 9 component tokens.

### Changed

- The source moved to `src/`: each component is a folder in `src/components/<Name>/` with its TypeScript source, its CSS, its component tokens, its guidelines and its preview. The types are generated from the code, so they can't drift from it. Every component behaves and looks exactly as before (all 90 screenshots and 25,561 utility classes match 4.7.0).
- The built files are in `dist/` (not committed): `bundle.css`, `bundle.js`, `base.css`, `theme.js` and React (`dist/lib/`). Package imports such as `@diki/design-system/bundle.css` keep working; only direct file paths change (`components/bundle.css` is now `dist/bundle.css`).
- The browser script is built for ES2019 browsers (all current ones) instead of being hand-written ES5.
- `tools/icons/build.py` writes custom icons into `src/icons.ts`; `npm run build` puts them in the components.
- in the token files, `$extensions["com.diki"].cssVar` now gives the new name, and the old one is in `deprecatedCssVar`. Style Dictionary and Figma exports use the new names.

### Removed

- The generated docs site (`tools/docs/`, `npm run docs` and its test): Storybook replaces it.

### Fixed

- `window.Diki`'s TypeScript type now lists every component on it (Accordion, ButtonGroup, Drawer, EmptyState, List, Navbar, Pagination, PasswordInput, Popover, Sidebar, ToggleButton and their parts were missing).
- Docs: The usage guides for Button, IconButton, Fab, ButtonGroup, ToggleButton, Link now follow the guide template: when to use each one, when not to (and what to use instead), usage, accessibility, props and component tokens. Existing content is kept and moved under the new headings.
- Docs: The usage guides for Card, Table, List, Accordion, Avatar, Image, Icon, Kbd, Stack, Grid, Container, Divider, Heading, Text, VisuallyHidden now follow the guide template: when to use each one, when not to (and what to use instead), usage, accessibility, props and component tokens. Existing content is kept and moved under the new headings.
- Docs: The usage guides for Alert, Toast, Loader, Progress, Badge, EmptyState now follow the guide template: when to use each one, when not to (and what to use instead), usage, accessibility, props and component tokens. Existing content is kept and moved under the new headings.
- Docs: The usage guides for Field, Input, Textarea, Select, Combobox, Checkbox, Radio, Switch, Slider now follow the guide template: when to use each one, when not to (and what to use instead), usage, accessibility, props and component tokens. Existing content is kept and moved under the new headings.
- Docs: The usage guides for NumberInput, PasswordInput, SearchInput, SegmentedControl, DatePicker, DateRangePicker, TimePicker, Calendar, FileUpload now follow the guide template: when to use each one, when not to (and what to use instead), usage, accessibility, props and component tokens. Existing content is kept and moved under the new headings.
- Docs: The usage guides for Dialog, Drawer, Popover, Tooltip, Menu, Navbar, Sidebar, Tabs, Breadcrumb, Pagination, Stepper now follow the guide template: when to use each one, when not to (and what to use instead), usage, accessibility, props and component tokens. Existing content is kept and moved under the new headings.
- Docs: The README now opens with what the system is, how to install a pinned version from GitHub, how to pick a theme and what to do before shipping, and lists every component by group. The Getting started page adds the install, update and before-you-ship steps.
- Docs: One outline for every component's usage guide (`docs/usage-guide-template.md`): When to use, When not to use, Usage, Accessibility, Props and Component tokens. A new test (`tools/test/guides.mjs`) checks the headings; guides still in the old outline are listed in it and move over in the next docs releases.
- TimePicker keeps typed text on Enter while the list is open (the highlight follows the typing), the clock button no longer blurs the field, the list is at least as wide as the field, steps count from `min` like `<input type="time">`, a step under one minute falls back to 30, and a new `locale` or `hour12` rewrites the field.
- `tokens.css` is now generated from `tokens.json` in the repository (`npm run tokens`, also run by `npm run build`) instead of by the frozen design system page, so token changes can pass CI again. The file's contents are unchanged.

## 4.7.0 - 2026-10-16

### Added

- Switch component: an on/off setting that applies at once, a native checkbox with `role="switch"` drawn as a track and thumb. Sizes `sm`, `md` and `lg` (28×16, 36×20 and 44×24 tracks on the label's first line), a `description`, `labelPosition` `end` or `start`, `invalid` and disabled. The thumb slides in 150ms (not with reduced motion), follows the text direction and uses system colors in forced-colors mode. 21 component tokens (`--switch-*`), its own docs page and `tools/test/switch.mjs`.

## 4.6.0 - 2026-10-16

### Added

- Radio and RadioGroup components: native radios with labels, in a `RadioGroup` (`role="radiogroup"`) that gives them a name, holds `value` or `defaultValue`, calls `onChange(value, event)`, lays them out `vertical` or `horizontal`, and passes `size`, `invalid`, `disabled` and `required` down. Sizes `sm`, `md` and `lg` (14, 16 and 20px circles on the label's first line) and a `description`. Arrow keys move the choice natively; Field group labels it and sets `invalid` from its error. 21 component tokens (`--radio-*`), its own docs page and `tools/test/radio.mjs`.

### Changed

- Field's preview and docs show a group of radios.

## 4.5.0 - 2026-10-16

### Added

- Checkbox component: a native checkbox and its label, with sizes `sm`, `md` and `lg` (14, 16 and 20px boxes on the label's first line), a `description` linked with `aria-describedby`, `indeterminate` (a dash, announced as mixed), `invalid` and disabled (also inside a disabled `Field group`). The whole label toggles it. 20 component tokens (`--checkbox-*`), its own docs page and `tools/test/checkbox.mjs`.

## 4.4.0 - 2026-10-16

### Added

- Select component: a native `<select>` styled like Input, with sizes `sm`, `md` and `lg` at the control heights, a chevron, an optional `leftIcon`, a `placeholder` (an empty first option in the placeholder color until something is picked), `options` as strings, `{ value, label, disabled }` or groups (or `<option>` children), and focus, `invalid` and disabled states. It keeps the browser's picker, keyboard and screen-reader support. `multiple` isn't supported and is ignored with a warning. 20 component tokens (`--select-*`), its own docs page and `tools/test/select.mjs`.

## 4.3.0 - 2026-10-16

### Added

- Field component: a label, an optional `hint` and an `error` message around one form control, wired up for screen readers. It links the label to the control (its own `id` or a generated one), adds the hint and error to the control's `aria-describedby`, makes it invalid with an error, marks `required` (a hidden `*` and `aria-required`) or `optional`, and passes `disabled`. `group` renders a `<fieldset>` and `<legend>` for a set of choices. 8 component tokens (`--field-*`), its own docs page and `tools/test/field.mjs`.

## 4.2.0 - 2026-10-16

### Added

- Textarea component: a multi-line text field, Input's sibling (a native `<textarea>` in a box). Sizes `sm`, `md` and `lg` with Input's text sizes and side padding; `rows` (default 3); a vertical resize handle, or `resize="none"`; `autoResize`, which grows with the text from `rows` up to `maxRows` and then scrolls; `showCount`, a character count under the text ("32 / 280" with `maxLength`, linked by `aria-describedby`); focus, `invalid`, read-only and disabled like Input. 16 component tokens (`--textarea-*`), its own docs page and `tools/test/textarea.mjs`.

## 4.1.1 - 2026-10-11

### Fixed

- Docs: the Button page's hand-written loading spinners (the playground and the loading demo) were missing the Loader's inner wrapper, so the ring only grew and shrank without turning and looked laggy. The Button component itself was never affected. The docs test now checks that every ring on the docs pages turns.

## 4.1.0 - 2026-10-11

### Added

- Input component: a single-line text field (a native `<input>` in a box) with sizes `sm`, `md` and `lg` at the control heights (24, 32, 44px, like Button), optional `leftIcon` and `rightIcon`, a focus ring, and `invalid`, read-only and disabled states. Field colors come from the `field`, `field-border` and `placeholder` aliases. 19 component tokens (`--input-*`), its own docs page and `tools/test/input.mjs`.

## 4.0.0 - 2026-10-10

### Removed

- **Badge sizes.** Badges now come in one size: 20px tall, `text-xs`, 12px icons (the old `sm`). The `size` prop is gone: it's ignored, with a console warning, and never reaches the DOM. Badges that used the old default (`md`, 24px, `text-sm`, 14px icons) are now smaller. The indicator dot is 8px.
  - Component tokens renamed: `--badge-height-sm` / `-md` → `--badge-height`; `--badge-icon-size-sm` / `-md` → `--badge-icon-size`; `--badge-padding-x-sm` / `-md` → `--badge-padding-x`; `--badge-indicator-size-sm` / `-md` → `--badge-indicator-size`.
  - The `dk-badge--size-sm` / `dk-badge--size-md` classes and the `data-size` attribute are gone.
  - To migrate: remove `size` from your badges. To keep the old 24px look somewhere, set `--badge-height: var(--spacing-6)`, `--badge-padding-x: var(--spacing-2)` and `--badge-icon-size: var(--spacing-3\.5)` on a container, plus `text-sm` for the type.
- **Loader `tone="current"`**, deprecated in 3.8.0, is removed as announced. It now falls back to `neutral` (the same look) like any unknown tone, without the warning. Use `tone="neutral"`.

### Changed

- Badge's remove × keeps a 24×24 target (the WCAG 2.2 minimum, as on a small Button): its hit area reaches 2px past the badge's top and bottom, and its focus ring goes round all of it.

## 3.17.0 - 2026-10-10

### Added

- Badge `ping` (off by default): with `dot`, in a label or as the indicator, the dot pings with the system's `ping` animation (the `--animate-ping` token behind `animate-ping`): a copy grows to twice its size and fades every second, for live states. Off under reduced motion and in forced-colors mode.

## 3.16.1 - 2026-10-10

### Changed

- Badge: the status dot's box is 2px narrower than an icon box, 12×14px at md and 10×12px at sm (was 14×14 and 12×12), so the dot gets a little less room than an icon. Dot badges are 2px narrower.

## 3.16.0 - 2026-10-10

### Added

- Badge indicator: `<Badge dot />` with no label, icon or count renders a lone dot for "something new" without a number, on the corner of an icon or avatar. A solid circle in the tone (10px md, 8px sm) with a 2px ring in the surface color; decorative unless given `aria-label`; not clickable or removable. New component tokens `--badge-indicator-size-sm`, `--badge-indicator-size-md` and `--badge-indicator-ring`.

## 3.15.1 - 2026-10-10

### Changed

- Badge: the status dot sits centered in an icon-sized box (14px at md, 12px at sm), so it takes the same space as a leading icon and dot badges line up with icon badges. Dot badges are 8px (md) or 6px (sm) wider.

## 3.15.0 - 2026-10-10

### Changed

- Badge: optical balance like Button's. With an icon on one side only, the text side gets 2px more padding: a leading icon or dot pads the end, a remove × pads the start; icons on both sides, or none, stay even. New component token `--badge-icon-offset` (`spacing-0.5`); right-to-left mirrors it.

## 3.14.3 - 2026-10-10

### Fixed

- Badge: the remove × now mirrors a leading icon, so a badge with an icon, a label and a × is balanced (about 11 / 6 / 6 / 11px of visible space at md, 9 / 6 / 6 / 9 at sm; before, the × side was looser). The × sits in an icon-sized box with the badge's gap and end padding, nudged 2px in to make up for the glyph's built-in space; the button keeps a 24×24 target and its focus ring goes round all of it. Removable badges are 2px narrower.

## 3.14.2 - 2026-10-10

### Fixed

- Badge: the remove × sat too far from the label (about 14px, versus 10px at the badge's start). The × button now sits right against the label and the badge's end, so the × is about 10px from both at md, matching the start; removable badges are 6px narrower. The button keeps its 24×24 target.

## 3.14.1 - 2026-10-10

### Fixed

- Docs: the Badge page shows the disabled state (in States, the props table and a playground toggle); before, it was only in the Badge README.

## 3.14.0 - 2026-10-10

### Added

- Badge micro-interactions, the same as Button's: clickable badges shrink to 97% while held (pointer, Space or Enter) and ripple from the press point in the text color; loading cross-fades the content into a ring that grows in. New component tokens `--badge-press-scale`, `--badge-press-duration`, `--badge-ripple-opacity`, `--badge-ripple-duration`, `--badge-ripple-fade-duration` and `--badge-loading-duration`; reduced motion turns press and ripple off.

## 3.13.0 - 2026-10-10

### Added

- Badge states. With `onClick` a badge renders a `<button>`, and with `href` a link (through `Diki.configure`), with hover (a 10% layer), active (15%) and focus (the 2px focus ring) states; the layer always moves away from the text, so every tone and style keeps 4.5:1. `loading` (any badge) puts a ring over the hidden content, keeps the width, sets `aria-busy`, announces `loadingText` and, on a clickable badge, blocks clicks while keeping focus. `disabled` works on clickable badges. New component tokens `--badge-hover-layer`, `--badge-active-layer`, `--badge-state-text` and `--badge-focus-ring`.

## 3.12.0 - 2026-10-10

### Changed

- Badge: the subtle style has a 1px outline in its text color at 20%, so it follows every tone and theme. New component token `--badge-subtle-border` (`opacity-20`); set it to `0%` for the previous borderless look.

## 3.11.0 - 2026-10-10

### Added

- **Badge** component: a short label for status, counts and categories. Styles `subtle` (default), `solid` and `outline`; tones `neutral` and `primary` (alias colors), `success` (green), `warning` (amber), `danger` (red), `info` (sky) and the 17 chromatic palette families for categories and tags. Palette and status tones use fixed steps per style (light: 100 fill and 700 text, 600 or 700 solid with white, 700 outline; dark: 950 fill and 300 text, 400 solid with 950, 300 outline on a 400 border), each keeping 4.5:1 text in all six themes and following the nearest theme. Sizes `sm` (20px) and `md` (24px). Extras: a status `dot`, a `leftIcon`, a `count` (a round pill, with `max` and `showZero`) and `onRemove` (a real × button named "Remove" + the label). Component tokens in `components/Badge/badge.tokens.json`.
- Docs site: a Badge page with a playground, all tones and styles, the extras, props, accessibility notes and component tokens.
- Tests: `tools/test/badge.mjs`, including contrast for all 69 tone and style combinations in every theme.

## 3.10.0 - 2026-10-10

### Changed

- Button `variant="secondary"` is now an outline in the brand color: `primary` border and text on `surface`, with a `primary-subtle` tint on hover as the text and border darken to `primary-hover` (was a solid `secondary` gray fill with `text`). Destructive secondary matches: a solid `danger` border with `danger-text` on `surface` and a `danger-subtle` tint on hover (was a `danger-subtle` fill). Component tokens: `--button-secondary-bg`, `-bg-hover` and `-text` take new defaults; new `--button-secondary-text-hover`, `--button-secondary-border`, `--button-secondary-border-hover` and `--button-destructive-secondary-border`.
- The contrast audit checks the new pairs: `primary` text on `surface` (4.5:1), `primary-hover` on `primary-subtle` (4.5:1) and the `danger` border on `surface` (3:1), in all six themes.

## 3.9.1 - 2026-10-10

### Changed

- Loader `variant="spokes"`: closer to iOS proportions. Spokes are thicker and shorter, about 10% of the loader's size wide (was 8%) and 25% long (was 27%), round a larger empty middle, about 40% across (was 33%). `--loader-spokes-width` now defaults to `stroke-width-4` in a drawing at 5/8 scale (2.5 of the 24 units).

## 3.9.0 - 2026-10-10

### Added

- Loader `variant="spokes"`, like the current iOS activity indicator: eight rounded spokes round a circle, the lead one at full strength and the rest fading behind it to 25%, ticking a spoke at a time (45°, every 125ms: a turn a second). Same sizes, tones and delay as the ring; half speed under reduced motion. Component tokens `--loader-spokes-width` (`stroke-width-2`) and `--loader-spokes-duration` (`duration-1000`).
- Docs site: spokes in the Loader playground, demos and props.

## 3.8.0 - 2026-10-10

### Changed

- Loader: the default tone is now called `neutral` (was `current`). It looks the same: the text color around it. The docs, playground and types use the new name.

### Deprecated

- Loader `tone="current"`: use `tone="neutral"`. It still works, the same as `neutral`, with a console warning, and will be removed in 4.0.0.

## 3.7.2 - 2026-10-10

### Changed

- Pixel loader `pattern="random"`: calmer, with each square's clock now 1.5s to 2.2s (was 1.2s to 1.9s), so it reads as thinking rather than flicker. Under reduced motion its squares share a 4s clock and keep their scattered starts.

## 3.7.1 - 2026-10-10

### Changed

- Pixel loader loop lengths per pattern: `snake` and `spiral` now loop in 1.5s and `cross` and `checker` in 1s (all were 1.2s). `wave`, `sweep`, `fall` and `rise` stay at 1.2s (`--loader-pixel-duration`). Under reduced motion each runs at half speed (3s, 2s, 2.4s).

## 3.7.0 - 2026-10-10

### Added

- Token `duration-1200` (1200ms) and its `duration-1200` class, for long decorative loops.

### Changed

- Pixel loader: one loop now takes 1.2s in every pattern (was 1s): `--loader-pixel-duration` now defaults to `duration-1200`. Steps stay 75ms apart; `random`'s clocks run 1.2s to 1.9s; under reduced motion every pattern runs at half speed (2.4s).

## 3.6.0 - 2026-10-10

### Changed

- Pixel loader: one loop now takes 1s in every pattern (was 1.5s to 2.4s), set by the new component token `--loader-pixel-duration` (`duration-1000`). Steps are 75ms apart (`--loader-pixel-stagger`, now `delay-75`, was `delay-100`); `cross` and `checker` light their second group half a loop later; `random`'s clocks run 1s to 1.7s. The rise and fade keep the wave's smooth curve. Under reduced motion every pattern runs at half speed (2s, was 3s).

## 3.5.1 - 2026-10-10

### Changed

- Pixel loader patterns `random`, `sweep`, `fall`, `rise`, `snake`, `spiral`, `cross` and `checker` now move as smoothly as `wave`: each square rises, holds and fades with the wave's curve (30% of its cycle to rise, 30% to fade, `ease-in-out`), not the quick snap of before. `random`'s clocks are longer to match (1.5s to 2.4s, were 1s to 1.9s). Orders and cycle lengths are unchanged otherwise.

## 3.5.0 - 2026-10-10

### Added

- Seven more pixel loader patterns: `sweep` (columns, left to right), `fall` (rows, top to bottom), `rise` (rows, bottom to top), `snake` (square by square, left to right then back), `spiral` (clockwise round the edge, then the center), `cross` (the corners, then the plus) and `checker` (the X, then the edges). Each fills the grid and empties it in the same order (`ease-in-out`, steps of `--loader-pixel-stagger`), and slows to 3s under reduced motion.
- Loader `glow` prop (pixel only): a soft halo of the loader's color round the lit squares, off by default. Its size is the new component token `--loader-pixel-glow-size` (`spacing-0.5`, 2px). Setting `--loader-pixel-glow` yourself still works.
- Docs site: a Pixel patterns gallery and table, all nine patterns and a glow toggle in the Loader playground.

### Changed

- Under reduced motion every pixel pattern now slows to 3s (the wave and random did already).

## 3.4.0 - 2026-10-10

### Added

- Loader `pattern="random"` for `variant="pixel"`: the squares light up at random instead of in a diagonal wave. Each twinkles on its own clock (1s to 1.9s, sums of the duration tokens, starting 0 to 1s in), so they drift apart and the grid shows an ever-changing order with no visible loop. Same dim, divider, tone and glow as the wave; under reduced motion each square slows to 3s. `pattern="wave"` stays the default.
- Docs site: a pattern control in the Loader playground (for pixel), a random demo and the prop in the table.

## 3.3.2 - 2026-10-10

### Changed

- Loader `variant="pixel"`: lighter, thinner dividers. They're now hairlines, half a unit of the 24-unit grid (0.5px at 24px, was 1px), at 10% of the loader's color (`--loader-pixel-divider`, was `opacity-30`). They still look the same next to lit and dim squares.

## 3.3.1 - 2026-10-10

### Changed

- Loader `variant="pixel"`: the dividers now look the same whether the squares beside them are lit or dim. They're cut out of the squares and drawn in the loader's color at a fixed strength, `--loader-pixel-divider` (now `opacity-30`, was a 50% cut that faded with the squares).

## 3.3.0 - 2026-10-10

### Changed

- Loader `variant="pixel"`: the squares are now square pixels, edge to edge with no rounded corners and no gaps, split by subtle dividers (1 unit of the 24-unit drawing, letting half of the background through). New component tokens `--loader-pixel-divider` (`opacity-50`; 0 hides the dividers) and `--loader-pixel-divider-width` (`stroke-width-1`).

## 3.2.0 - 2026-10-10

### Added

- Loader `variant="pixel"`: a 3×3 grid of rounded squares in one color (the loader's tone) with a wave of light running along the diagonals from the top-left corner: each square rises from 15% to full and fades again, 100ms after the diagonal before it, every 1.5s with `ease-in-out`. Sizes 16, 24 and 40px like the ring; `primary`, `muted` and `inverse` tones. Opacity only, so it keeps running under reduced motion, at half speed.
- Loader component tokens `--loader-pixel-dim` (`opacity-15`), `--loader-pixel-stagger` (`delay-100`) and `--loader-pixel-glow` (`spacing-0`: off; a small spacing step adds a soft halo of the same color, for dark surfaces).
- Docs site: pixel in the Loader playground, demos and props.

## 3.1.0 - 2026-10-10

### Changed

- The neutral aliases in all six themes now use `gray` instead of `slate`, the same steps as before: `secondary`, `secondary-hover`, `surface` (dark), `surface-muted`, `surface-inverse`, `text`, `text-muted`, `text-inverse`, `border`, `border-strong`, `field` (dark), `field-border`, `field-border-hover` and `placeholder`. `overlay` is now `gray-900` at 50% (light) and `gray-950` at 70% (dark). Every contrast pair still passes. The `slate` palette is unchanged and still available.

## 3.0.0 - 2026-10-10

### Changed (breaking)

- Spinner is now **Loader**, as it covers more than spinners. Everything named after it moved; nothing else about the ring, dots or text changed.

  | Before (2.x) | Now (3.0.0) |
  | --- | --- |
  | `<Spinner>`, `Diki.Spinner` | `<Loader>`, `Diki.Loader` |
  | `SpinnerProps`, `SpinnerVariant`, `SpinnerTone` (TypeScript) | `LoaderProps`, `LoaderVariant`, `LoaderTone` |
  | `--spinner-*` component tokens | `--loader-*` (same names after the prefix) |
  | `dk-spinner`, `dk-spinner--*`, `dk-spinner__*` classes | `dk-loader`, `dk-loader--*`, `dk-loader__*` |
  | `data-component="spinner"` | `data-component="loader"` |
  | `components/Spinner/`, `design-tokens/components/spinner.tokens.json` | `components/Loader/`, `design-tokens/components/loader.tokens.json` |
  | `showLabel` (deprecated in 2.8.0) | removed: use `variant="text"`, or a Text loader beside a decorative ring |

  To upgrade, rename `Spinner` to `Loader` and `--spinner-` to `--loader-` in your code. Button's `loading` already uses the Loader; its `dk-btn__spinner` class keeps its name.

### Added

- Loader `variant="skeleton"`: gray placeholder shapes where the content will be, so nothing jumps when it arrives. `shape="text"` (default) draws `lines` (1 to 20) as tall as the size's text line, the last of several 60% wide; `"circle"` is an avatar at the loader's size; `"rect"` is an image or card, full width and 96px tall. Set other sizes with `className` (`size-12`, `h-40`, `w-48 h-32`). The fill is the text color at 10%, with a lighter band sweeping through it every 2s (`ease-in-out`, like the text variant); a still fill under reduced motion. Lines and rects shrink beside an avatar in a row. While it waits out the delay its shapes keep their space.
- Loader component tokens `--loader-skeleton-fill` (`opacity-10`), `--loader-skeleton-shine` (`opacity-5`), `--loader-skeleton-rect-height` (`spacing-24`), `--loader-skeleton-radius` (`rounded-md`) and `--loader-skeleton-text-radius` (`rounded-sm`).
- Docs site: the Loader page (was Spinner) with skeleton demos, and `shape` and `lines` in the playground. The old `spinner.html` link takes you there.

## 2.8.3 - 2026-10-10

### Changed

- Spinner text variant: the shine now uses `ease-in-out` (was `ease-in` in 2.8.1), easing in at the start of the words and out at the end. Same 2s cycle.

## 2.8.2 - 2026-10-10

### Added

- Docs site: a Spinner playground, like Button's. Pick the variant, size, tone, delay and label, see it live in the sidebar's theme (on a dark stage for `inverse`), copy the code, and press Replay to watch the show-after delay. Notes explain decorative spinners and why the text variant keeps the text color. The docs test drives it.

## 2.8.1 - 2026-10-10

### Changed

- Spinner text variant: the shine now uses `ease-in` instead of `linear`, so it starts slow and speeds through the words. Same 2s cycle.

## 2.8.0 - 2026-10-10

### Added

- Spinner `variant="text"`: a loader made of words, the label with a shine sweeping through it every 2s. It rests at 65% of the text color (4.5:1 on `surface` in every theme), stays in the text color (only `inverse` changes it), sizes with the type scale (`text-xs`, `text-sm`, `text-base`), is named and announced by its label, and is plain text under reduced motion.

### Deprecated

- Spinner `showLabel`: use `variant="text"` instead. It still writes the label beside a ring or dots, with a console warning, and will be removed in 3.0.0.

## 2.7.0 - 2026-10-10

### Added

- Spinner `showLabel` (off by default): writes the label beside the spinner, with a shine sweeping through the words every 2s. The words rest at 65% of the text color (`--spinner-label-dim`, `opacity-65`), which keeps 4.5:1 on `surface` in every theme; the visible text is hidden from screen readers, which already hear it as the spinner's name; plain text under reduced motion. The label follows the spinner's size.
- Spinner `tone="inverse"`: a white ring or dots and label in every theme, for dark scrims, overlays and media (`--spinner-inverse`, `white`).
- Tests for both, including the label's contrast in all six themes.

### Changed

- Spinner tones `primary` and `muted` now color the ring or dots only, so a visible label stays in the text color around it. A spinner without a label looks the same as before. Its markup gains an inner `.dk-spinner__art` element around the drawing.

## 2.6.0 - 2026-10-10

### Changed

- The Spinner's ring is livelier: while it turns (now 2s a turn), its arc stretches from a dot to most of the ring and shrinks again every 1.5s, its tail chasing its head, so each stretch starts somewhere new. Colors, sizes and tokens are unchanged. Under reduced motion the arc stays a steady quarter and turns at `animate-spin-reduced` (3s). Button's loading spinner follows.

## 2.5.0 - 2026-10-10

### Added

- `Spinner` component: shows that something is loading when progress is unknown. Two variants, `ring` (an arc turning on a faint track) and `dots` (three pulsing dots); sizes `sm` 16px, `md` 24px, `lg` 40px; `tone` `current` (the text color), `primary` or `muted`. It waits `delay` ms (300) before showing, so fast requests don't flash it, keeping its space meanwhile; then it is a `role="progressbar"` named by `label` ("Loading") and announced once through the shared status region. `label=""` makes it decorative. Ring turns with `animate-spin`; under reduced motion it turns slower and the dots only fade.
- Spinner component tokens (`components/Spinner/spinner.tokens.json`, also in `design-tokens/components/`): colors, sizes, ring thickness, track and dot strength, dot timing.
- Docs site: a Spinner page with every variant, size and tone, a live demo of the show-after delay, props, accessibility and tokens.
- Tests: `tools/test/spinner.mjs`, and a Button test that unmounts Buttons and Spinners.

### Changed

- Button's loading spinner is now the Spinner ring (decorative, at the button's icon size) instead of the `progress_activity` icon, so there's one spinner across the system.

### Fixed

- Removing a Button from the page (unmounting it) threw an error in React: an effect returned the shared status region instead of a cleanup function. Buttons and Spinners now unmount cleanly.

## 2.4.0 - 2026-10-10

### Changed

- Button's icon nudge is off by default: a right icon no longer slides on hover unless you turn it on with `--button-icon-nudge: var(--spacing-0\.5)` (2px), on the page, a container or one button. It suits forward arrows, but every right icon moved, including chevrons and "open in new" icons. The token's default is now `spacing-0`.

## 2.3.3 - 2026-10-10

### Added

- Docs site: a Changelog page (under Start) built from `CHANGELOG.md`, with a link to each release. It shows released versions only; changes waiting for the next release stay under Unreleased in `CHANGELOG.md`.

### Fixed

- Docs site: the Button playground and the hand-written demo buttons had no ripple, because they're plain HTML without the ripple layer the Button component renders. They now get it, and the docs test presses them to check.

## 2.3.2 - 2026-10-10

### Fixed

- Button's ripple still didn't show on a normal click: a click lasts about a tenth of a second, so the ripple started fading while it was a small circle under the mouse pointer. It now always spreads across the whole button before it fades, over `duration-500` (was 700ms in 2.3.1), so every click shows the full wave.

## 2.3.1 - 2026-10-10

### Fixed

- Button's ripple was hard to see: on a button-sized area it spread almost instantly (front-loaded `ease-out` over 500ms) at 15%, so a click read as a brief flash rather than a ripple. It now spreads evenly (`ease-in-out`) over `duration-700` at `opacity-20`, so the wave from the press point is visible on a normal click. `--button-ripple-opacity` and `--button-ripple-duration` default to the new values.

## 2.3.0 - 2026-10-10

### Added

- Button micro-interactions: press feedback (shrinks to 97% while held by pointer, Space or Enter), a ripple from the press point in the text color, a 2px nudge of a right icon on hover (mirrored in right-to-left text), and a cross-fade between the content and the loading spinner. They move only `scale`, `translate` and `opacity`, skip disabled, loading and `link`-variant buttons, and turn off under reduced motion (loading keeps its fade).
- Eight motion component tokens to tune or turn them off: `--button-press-scale`, `--button-press-duration`, `--button-icon-nudge`, `--button-icon-nudge-duration`, `--button-loading-duration`, `--button-ripple-opacity`, `--button-ripple-duration`, `--button-ripple-fade-duration`.
- Token `scale-97` (pressed buttons and small controls) with its utility classes (`scale-97`, `scale-x-97`, `scale-y-97`, `scale-z-97` and negatives): 25,560 classes.
- Tests: `tools/test/button-motion.mjs` (38 checks).

### Changed

- Button transitions name the properties it changes (background, text and border color, text decoration, the focus ring, and scale) instead of the whole `transition-colors` set, so the press can run at its own speed. Nothing changes visually.
- `scale-95` is now described for pressed cards and large surfaces; buttons use `scale-97`.

## 2.2.0 - 2026-10-10

### Added

- Custom icons: draw your own SVGs on the 24×24 grid, put them in `assets/Icons/` and run `python3 tools/icons/build.py`. `<Icon name="…">` and Button's `leftIcon`, `rightIcon` and `icon` take their names, with the same sizes, colors, alignment and accessibility as Material Symbols. The build keeps only shapes in `currentColor` and refuses anything unsafe or off-system with the reason.
- `Diki.customIcons` lists the custom icons; TypeScript gets `CustomIconName` and `IconName`, so custom names autocomplete.
- Tests: `tools/test/icons.py` (the build) and `tools/test/icons.mjs` (custom icons in Icon and Button).

## 2.1.0 - 2026-10-10

### Added

- Button component tokens: 44 `--button-*` tokens for its colors, spacing, sizes and borders (`components/Button/button.tokens.json`). Each is an optional override, set on the page, a container or one button; unset, Button looks exactly as before. Also in the W3C Design Tokens files as `design-tokens/components/button.tokens.json`.
- Tests: every component token refers to a shared token, the CSS uses exactly the defaults in the tokens file, and overrides and nested themes work.

## 2.0.0 - 2026-10-10

Button's API is now the system's own: the names that came from shadcn/ui and Radix are gone.

### Added

- `<Button href="…">` renders a link (`<a>`) that looks like a button, for navigation. With `target="_blank"` it adds `rel="noopener noreferrer"`. A disabled link Button renders without `href` (with `role="link"` and `aria-disabled`), so it can't be focused or followed and isn't listed as a link.
- `Diki.configure({ link })` registers a router's link component (Next.js `Link`, React Router `Link`…) for every Button with `href`.
- TypeScript: a Button with `href` takes link attributes, one without takes button attributes; mixing them (a link with `type="submit"`) is a type error.

### Changed

- Variant `default` is now `primary`, and size `default` is now `md`. Their classes are `dk-btn--primary` and `dk-btn--size-md`.
- `buttonVariants()` is now `buttonClass()`.
- The `data-slot="button"` attribute is now `data-component="button"`.

### Removed

- `asChild`: use `href` for links, or `buttonClass()` to style any other element as a button.
- The names deprecated in 1.0.0: `window.TailwindPalette` (use `window.Diki`), `variant="destructive"` (use `destructive`), `size="icon"` (use `icon`).

### Upgrading from 1.x

| 1.x | 2.0 |
| --- | --- |
| `<Button asChild><a href="/x">Go</a></Button>` | `<Button href="/x">Go</Button>` |
| `<Button asChild><Link to="/x">Go</Link></Button>` | `Diki.configure({ link: … })` once, then `<Button href="/x">Go</Button>` |
| `<Button>` (variant `default`) | unchanged: `primary` is the default |
| `variant="default"` | `variant="primary"` |
| `size="default"` | `size="md"`, or leave it out |
| `buttonVariants({ … })` | `buttonClass({ … })` |
| `[data-slot="button"]` | `[data-component="button"]` |
| `.dk-btn--default`, `.dk-btn--size-default` | `.dk-btn--primary`, `.dk-btn--size-md` |
| `window.TailwindPalette` | `window.Diki` |
| `variant="destructive"` / `size="icon"` | `destructive` / `icon="…"` |

## 1.0.0 - 2026-10-10

The first versioned release. It collects everything built before versioning started; the "Changed" and "Deprecated" sections list what differs from the earlier unversioned builds, for anyone who used them.

### Added

- **Color.** 22 palette families with 11 shades each (`50`–`950`) plus `white` and `black`: 244 colors. 33 role-based alias colors (`primary`, `surface`, `text`, `border`, `focus-ring`, status colors, `field`, `field-border`, `field-border-hover`, `placeholder`, `overlay`…) in six themes: Blue, Violet and Emerald, each light and dark. Contrast checked for 21 text, control and focus pairs in every theme (WCAG 2.2).
- **Tokens.** Spacing (35 steps on a 4px grid), radius, shadows, borders and outlines, typography (families, weights, tracking, leading), font sizes with line heights (`fontSize`), type styles (`type-xs` … `type-9xl`), transitions (durations, delays, easings, transition properties, animations, `animate-spin-reduced`), layout (breakpoints, numbered and named z-index layers, aspect ratios, column widths), sizing (containers, fractions, viewport units, `control-height-sm/md/lg`), flexbox and grid, filters, transforms and opacity.
- **Utility classes.** 25,552 classes in `components/bundle.css`, every value read from its token. Responsive versions (`sm:` `md:` `lg:` `xl:` `2xl:`) of the 524 classes that shape a layout.
- **Components.** `Button` (five variants plus `destructive`, three sizes, left, right and icon-only icons, `loading` with a centered spinner and a screen-reader announcement, `asChild`, `type="button"` by default, data attributes for tests) and `Icon` (Material Symbols Rounded, filled, the font's own optical sizing), with TypeScript types in `components/index.d.ts`.
- **Pages.** `components/base.css` (optional page defaults from tokens), `components/theme.js` (automatic dark mode that follows the system setting and remembers a visitor's choice; `Diki.theme`).
- **Self-contained.** Inter, Material Symbols Rounded and React 18.3.1 ship with the system; nothing loads from another server. Licenses in `licenses/`, credits in the README.
- **Design tokens export.** `design-tokens/` holds the tokens in the W3C Design Tokens format (2025.10) for design tools and token pipelines, kept in step with `tokens.json` by the tests.
- **Tools.** `tools/test/` (foundation audit, all utility classes against a baseline, Button behaviour, visual snapshots, page groundwork, docs site, cross-browser comparison through WebDriver for Safari, Firefox and WebKit), `tools/docs/` (documentation site generator), `tools/purge.py` (trims `bundle.css` to the classes a product uses), `tools/tokens/export.py`, `tools/release.py`.

### Changed

- The namespace is `window.Diki` (was `window.TailwindPalette`), and component classes and internal variables use the `dk-` prefix (were `tw-`).
- Type styles are named `type-*` (were `text-*`), so the classes `tokens.css` generates never clash with the `text-*` utilities.
- Motion tokens are one `transitions` group (were `duration`, `easing`, `transitionProperty` and `animation`).
- Shadow names follow the current scale: `shadow-2xs`, `shadow-xs`, `shadow-sm`…; `shadow` and `shadow-inner` still work.
- Numbered z-index steps (`z-0` … `z-50`) are for local stacking inside a component; page layers use the named layers (`z-sticky` … `z-tooltip`).
- `border-strong` is for emphasised dividers; form fields use `field-border`, which meets the 3:1 a control's boundary needs.

### Deprecated

These still work and will be removed in 2.0.0:

- `window.TailwindPalette`: use `window.Diki`.
- `<Button variant="destructive">`: use `<Button destructive>`.
- `<Button size="icon">`: use `<Button icon="…" aria-label="…">`.

[Unreleased]: https://github.com/dsgn-space/serupa-ds/compare/v21.5.0...HEAD
[21.5.0]: https://github.com/dsgn-space/serupa-ds/compare/v21.4.0...v21.5.0
[21.4.0]: https://github.com/dsgn-space/serupa-ds/compare/v21.3.0...v21.4.0
[21.3.0]: https://github.com/dsgn-space/serupa-ds/compare/v21.2.3...v21.3.0
[21.2.3]: https://github.com/dsgn-space/serupa-ds/compare/v21.2.2...v21.2.3
[21.2.2]: https://github.com/dsgn-space/serupa-ds/compare/v21.2.1...v21.2.2
[21.2.1]: https://github.com/dsgn-space/serupa-ds/compare/v21.2.0...v21.2.1
[21.2.0]: https://github.com/dsgn-space/serupa-ds/compare/v21.1.0...v21.2.0
[21.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v21.0.0...v21.1.0
[21.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v20.1.0...v21.0.0
[20.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v20.0.0...v20.1.0
[20.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v19.2.0...v20.0.0
[19.2.0]: https://github.com/dsgn-space/serupa-ds/compare/v19.1.0...v19.2.0
[19.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v19.0.1...v19.1.0
[19.0.1]: https://github.com/dsgn-space/serupa-ds/compare/v19.0.0...v19.0.1
[19.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v18.0.0...v19.0.0
[18.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v17.1.0...v18.0.0
[17.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v17.0.0...v17.1.0
[17.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v16.1.0...v17.0.0
[16.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v16.0.0...v16.1.0
[16.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v15.1.0...v16.0.0
[15.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v15.0.0...v15.1.0
[15.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v14.7.0...v15.0.0
[14.7.0]: https://github.com/dsgn-space/serupa-ds/compare/v14.6.0...v14.7.0
[14.6.0]: https://github.com/dsgn-space/serupa-ds/compare/v14.5.0...v14.6.0
[14.5.0]: https://github.com/dsgn-space/serupa-ds/compare/v14.4.0...v14.5.0
[14.4.0]: https://github.com/dsgn-space/serupa-ds/compare/v14.3.0...v14.4.0
[14.3.0]: https://github.com/dsgn-space/serupa-ds/compare/v14.2.0...v14.3.0
[14.2.0]: https://github.com/dsgn-space/serupa-ds/compare/v14.1.0...v14.2.0
[14.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v14.0.0...v14.1.0
[14.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v13.0.0...v14.0.0
[13.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v12.0.0...v13.0.0
[12.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v11.0.0...v12.0.0
[11.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v10.1.0...v11.0.0
[10.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v10.0.0...v10.1.0
[10.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v9.7.0...v10.0.0
[9.7.0]: https://github.com/dsgn-space/serupa-ds/compare/v9.6.0...v9.7.0
[9.6.0]: https://github.com/dsgn-space/serupa-ds/compare/v9.5.0...v9.6.0
[9.5.0]: https://github.com/dsgn-space/serupa-ds/compare/v9.4.0...v9.5.0
[9.4.0]: https://github.com/dsgn-space/serupa-ds/compare/v9.3.0...v9.4.0
[9.3.0]: https://github.com/dsgn-space/serupa-ds/compare/v9.2.0...v9.3.0
[9.2.0]: https://github.com/dsgn-space/serupa-ds/compare/v9.1.1...v9.2.0
[9.1.1]: https://github.com/dsgn-space/serupa-ds/compare/v9.1.0...v9.1.1
[9.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v9.0.0...v9.1.0
[9.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v8.0.0...v9.0.0
[8.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v7.1.3...v8.0.0
[7.1.3]: https://github.com/dsgn-space/serupa-ds/compare/v7.1.2...v7.1.3
[7.1.2]: https://github.com/dsgn-space/serupa-ds/compare/v7.1.1...v7.1.2
[7.1.1]: https://github.com/dsgn-space/serupa-ds/compare/v7.0.0...v7.1.1
[7.0.0]: https://github.com/dsgn-space/serupa-ds/compare/v6.0.1...v7.0.0
[6.0.1]: https://github.com/dsgn-space/serupa-ds/compare/v5.1.0...v6.0.1
[5.1.0]: https://github.com/dsgn-space/serupa-ds/compare/v5.0.2...v5.1.0
[5.0.2]: https://github.com/dsgn-space/serupa-ds/compare/v5.0.1...v5.0.2
[5.0.1]: https://github.com/dsgn-space/serupa-ds/compare/v5.0.0...v5.0.1
[5.0.0]: https://github.com/dsgn-space/serupa-ds/releases/tag/v5.0.0
