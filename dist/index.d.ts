import * as React from 'react';

/** A shipped brand, or one made with serupa-brand and named in the page's data-brands. */
type ThemeBrand = 'blue' | 'red' | 'orange' | 'amber' | 'yellow' | 'lime' | 'green' | 'emerald' | 'teal' | 'cyan' | 'sky' | 'indigo' | 'violet' | 'purple' | 'fuchsia' | 'pink' | 'rose' | (string & {});
type ThemeMode = 'auto' | 'light' | 'dark';
interface ThemeInfo {
    brand: ThemeBrand; /** What was asked for. */
    mode: ThemeMode; /** What is applied, e.g. "violet-dark". */
    theme: string;
}
/** theme.js (standalone, no React): picks the page theme and follows the system's light/dark setting. */
interface SerupaTheme {
    get(): ThemeInfo;
    /** Change and remember the choice in this browser. Unknown values are ignored. */
    set(choice: {
        brand?: ThemeBrand;
        mode?: ThemeMode;
    }): ThemeInfo;
    /** Forget the choice; back to the page's data-brand / data-mode. */
    reset(): ThemeInfo;
    /** Called after every change; returns an unsubscribe function. */
    onChange(fn: (info: ThemeInfo) => void): () => void;
}

type Space = 0 | 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 14 | 16 | 20 | 24;
/** One value per screen width, { base, sm, md, lg }: the object half of Responsive. */
interface ByWidth<T> {
    base?: T | undefined;
    sm?: T | undefined;
    md?: T | undefined;
    lg?: T | undefined;
}

type Side = 'top' | 'bottom' | 'left' | 'right';
type Placement = Side | `${Side}-${'start' | 'end'}`;

/** Why an overlay asks to open or close, passed to onOpenChange as { reason }.
    'trigger': its trigger was pressed. 'escape': Escape was pressed. 'outside': a press outside it.
    'blur': focus moved somewhere else. 'close': its close button, or a close() it handed you, such as a Done button's.
    'api': the browser closed it itself, as dialog.close() or a form with method="dialog" do.
    'select': an item in it was chosen, as a MenuItem is.
    'hover': the pointer came onto its element or left it. 'focus': its element took focus from the keyboard.
    'swipe': a touch drag flung it back toward its edge, as on a Drawer. */
type OpenChangeReason = 'trigger' | 'escape' | 'outside' | 'blur' | 'close' | 'api' | 'select' | 'hover' | 'focus' | 'swipe';
/** The second argument of onOpenChange. */
interface OpenChangeDetails {
    reason: OpenChangeReason;
}

interface SerupaConfig {
    /** Renders a Button with href, such as a router's Link (Next.js: Link; React Router: a component that maps href to to). Receives href, className, ref, event handlers and children. Default: 'a'. */
    link?: React.ElementType;
}
/** Set once at startup; returns the current settings. */
declare function configure(opts?: SerupaConfig): Required<SerupaConfig>;

interface AccordionLabels {
    /** Accordion with showExpandAll: the button that opens every item, and the one that closes them all. */
    expandAll: string;
    collapseAll: string;
}

interface AttachmentLabels {
    /** Attachment: the kind of file, shown before its size ("PDF · 1.5 MB") and read with the name. */
    attachmentPdf: string;
    attachmentImage: string;
    attachmentSheet: string;
    attachmentDoc: string;
    attachmentSlides: string;
    attachmentArchive: string;
    attachmentCode: string;
    attachmentAudio: string;
    attachmentVideo: string;
    attachmentOther: string;
}

interface AvatarLabels {
    /** Avatar: the status read after the name ("Ana Lim, online"). */
    avatarStatus: (status: 'online' | 'busy' | 'away' | 'offline') => string;
}

interface AvatarGroupLabels {
    /** AvatarGroup: the name of the "+N" avatar. `formatted` is the count in the locale's digits and grouping; `count`
     *  is there for plural rules. */
    avatarMore: (count: number, formatted: string) => string;
}

interface BreadcrumbLabels {
    /** Breadcrumb, and its "…" button. */
    breadcrumb: string;
    showHiddenPages: string;
    /** Breadcrumb with collapse="menu": the "…" button and the menu it opens. */
    morePages: string;
}

interface CalendarLabels {
    /** Calendar month buttons. */
    previousMonth: string;
    nextMonth: string;
    /** Calendar, DatePicker and DateRangePicker with presets: the name of the list of shortcuts beside the days. */
    presets: string;
    /** Preset shortcuts in Calendar, DatePicker and DateRangePicker. */
    today: string;
    /** Preset shortcuts in Calendar and DatePicker: tomorrow, and the day a week from today. */
    tomorrow: string;
    inAWeek: string;
    /** Calendar with weekNumbers: the column's name, said before each week's number ("Week 12"), and its short heading. */
    week: string;
    weekShort: string;
}

interface CarouselLabels {
    /** Carousel arrows. */
    previousSlide: string;
    nextSlide: string;
    /** Carousel: each slide's name, and its dot's ("2 of 5"). */
    slideOf: (slide: number, total: number) => string;
    /** Carousel with perView: a dot's name, the slides its page shows ("1–3 of 7"). */
    slidesOf: (first: number, last: number, total: number) => string;
    /** What a screen reader calls the carousel and each slide (aria-roledescription). */
    carouselRole: string;
    slideRole: string;
}

interface CascadeSelectLabels {
    /** CascadeSelect: shown on the button with nothing chosen. */
    cascadePlaceholder: string;
    /** CascadeSelect: the chosen path as text ("Jawa Barat › Bandung › Coblong"). */
    cascadePath: (labels: string[]) => string;
    /** CascadeSelect: a column's name when levels doesn't give one (level counts from 1). */
    cascadeLevel: (level: number, formatted: string) => string;
    /** CascadeSelect: on an option that has options under it, for screen readers, and the hint on how to reach them. */
    cascadeHasMore: (rtl: boolean) => string;
    /** CascadeSelect: the button that goes back a column on a narrow screen, a column while it loads, and an empty one. */
    cascadeBack: string;
    cascadeLoading: string;
    cascadeEmpty: string;
    /** CascadeSelect: a column whose options failed to load, and the way to try again (opening its parent again). */
    cascadeFailed: string;
}

interface ChartLabels {
    /** Chart: what kind of chart it is, read before its summary ("Line chart"). */
    chartKind: (type: 'line' | 'bar' | 'area' | 'donut' | 'heatmap') => string;
    /** Chart: the summary a screen reader hears first: the kind, how many series and points, and the first and last
        category ("Line chart, 2 series, 12 points from Jan to Dec."). */
    chartSummary: (kind: string, series: number, points: number, first: string, last: string) => string;
    /** Chart: one series' lowest and highest value, after the summary ("Visitors: lowest 80 in Feb, highest 300 in Nov."). */
    chartRange: (series: string, low: string, lowAt: string, high: string, highAt: string) => string;
    /** Chart: a point's name, read when it has focus ("Visitors, Jan: 120"). series is null when there's one series. */
    chartPoint: (series: string | null, category: string, value: string) => string;
    /** Chart: a missing value, in the table. */
    chartNoValue: string;
    /** Chart: a donut's slice that holds the categories past the seventh, so it keeps to the eight chart colors. */
    chartOther: string;
    /** Chart: a donut slice's value with its share of the whole ("120 (25%)"); percent is already formatted. */
    chartShare: (value: string, percent: string) => string;
    /** Chart: a donut's total, in its middle and after its summary ("Total: 480"). */
    chartTotal: (total: string) => string;
    /** Chart: the first column's heading in the table, when categoryLabel isn't given. */
    chartCategory: string;
    /** Chart: the button that shows the same numbers as a table. */
    chartShowTable: string;
    /** Chart: the button that goes back to the chart from the table. */
    chartShowChart: string;
}

interface ChatLabels {
    /** Chat: the button that jumps to the newest messages while the reader is further up, given how many arrived. */
    chatNewMessages: (count: number, formatted: string) => string;
    /** Chat: the button at the top that loads earlier messages, and what it says while they load. */
    chatLoadOlder: string;
    chatLoadingOlder: string;
    /** ChatMessage: under an own message on its way, and under one that didn't go, with its retry button. */
    chatSending: string;
    chatNotSent: string;
    chatRetry: string;
    /** ChatMessage: said before a message's text for screen readers when its author is "you". */
    chatYou: string;
    /** ChatComposer: the field's name, its send button and its stop button while a reply streams. */
    chatMessage: string;
    chatSend: string;
    chatStop: string;
    /** ChatMessage: the status line while a reply hasn't started, said once by screen readers. */
    chatThinking: string;
    /** ChatMessage: the reasoning section's toggle, given how many seconds it took, or without a time. */
    chatThoughtFor: (seconds: number) => string;
    chatReasoning: string;
    /** ChatSteps: each step's state in words, after its name. */
    chatStepRunning: string;
    chatStepDone: string;
    chatStepFailed: string;
    /** ChatApproval: its two buttons, and the record it leaves once the person answers. */
    chatApprove: string;
    chatDeny: string;
    chatApproved: string;
    chatDenied: string;
    /** ChatMessage: which of a regenerated reply's versions shows, given its number and how many, and the buttons between them. */
    chatResponseOf: (index: number, count: number) => string;
    chatPreviousResponse: string;
    chatNextResponse: string;
    /** ChatReplyActions: the row's name, its Regenerate button, its two feedback toggles, and what's said when a rating is given or taken back. */
    chatReplyActions: string;
    chatRegenerate: string;
    chatHelpful: string;
    chatNotHelpful: string;
    chatFeedbackNoted: string;
    chatFeedbackRemoved: string;
}

interface CheckboxLabels {
    /** CheckboxGroup with required: what the browser says when the form is sent with no box checked. */
    selectAtLeastOne: string;
}

interface CodeBlockLabels {
    /** CodeBlock: the copy button's name. */
    codeCopy: string;
    /** CodeBlock: the name of the code's scroll area when it has no title or language. */
    codeName: string;
}

type ColorHue = 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'purple' | 'pink' | 'brown' | 'gray' | 'black' | 'white';
type ColorTone = 'light' | 'dark' | '';

interface ColorPickerLabels {
    /** ColorPicker: the name of a swatch given only as a hex code ("Dark blue"), from its hue and tone. */
    colorName: (hue: ColorHue, tone: ColorTone) => string;
    /** ColorPicker: the native picker's name, the hex field's name, and the contrast line under them. */
    customColor: string;
    hexCode: string;
    contrast: (ratio: string) => string;
    lowContrast: (minimum: string) => string;
}

interface ComboboxLabels {
    /** Combobox while loading options. */
    loadingResults: string;
    /** Combobox when loadOptions rejects. */
    loadFailed: string;
    /** Combobox when nothing matches. */
    noResults: string;
    /** Combobox, said once typing stops: how many options match. `formatted` is the count in the locale's digits and
     *  grouping; `count` is there for plural rules. */
    resultsCount: (count: number, formatted: string) => string;
    /** Combobox chevron button. */
    showOptions: string;
    /** Combobox × button, with the field's label when it has one ("Clear Country"). The same words as Input's clearValue. */
    clearValue: (label: string) => string;
    /** Combobox with onCreate: the row at the end of the list that adds the typed text as an option. */
    createOption: (text: string) => string;
    /** Combobox with limit: under the list when more options match than it shows. `formatted` as in resultsCount. */
    moreResults: (count: number, formatted: string) => string;
    /** Combobox with multiple, read out when an option is picked and its tag added ("Design added"). */
    valueAdded: (label: string) => string;
    /** Combobox with multiple, read out when a tag is removed ("Design removed"). */
    valueRemoved: (label: string) => string;
}

interface CommandPaletteLabels {
    /** CommandPalette: the dialog's name, and what its shortcut does in <KeyboardShortcuts>. */
    commandPalette: string;
    /** CommandPalette: the search field's placeholder and name. */
    searchCommands: string;
    /** CommandPalette: shown, and said, when nothing matches what was typed. */
    noCommands: string;
    /** CommandPalette: said once typing stops, with how many commands match. `formatted` is the count in the locale's
     *  digits and grouping; `count` is there for plural rules. */
    commandsCount: (count: number, formatted: string) => string;
    /** CommandPalette: the group for commands given no group. */
    otherCommands: string;
}

interface ContextualHelpLabels {
    /** ContextualHelp: its button's name when it has no label, for variant "help" and variant "info". */
    contextualHelp: string;
    contextualInfo: string;
}

interface CopyButtonLabels {
    /** CopyButton: its label, what it says once it has copied, and when copying fails: copyFailed is announced,
        copyFailedShort shows on the button (and names an icon-only one) for the same time "Copied" would. */
    copied: string;
    copyFailed: string;
    copyFailedShort: string;
}

interface DataGridLabels {
    /** DataGrid: the name of the field a cell is edited in ("Edit Quantity"). */
    dataGridEdit: (column: string) => string;
    /** DataGrid: said after a copy ("3 cells copied"). */
    dataGridCopied: (count: number, formatted: string) => string;
    /** DataGrid: said after a paste ("6 cells pasted"). */
    dataGridPasted: (count: number, formatted: string) => string;
    /** DataGrid: the grid's description: how to edit, once, for screen readers. */
    dataGridHint: string;
}

interface DateFieldLabels {
    /** DateField: the day box's name, and the order's words in the line under the boxes. */
    dateFieldDay: string;
    /** DateField: the month box's name, and the month menu's placeholder. */
    dateFieldMonth: string;
    /** DateField: the year box's name. */
    dateFieldYear: string;
    /** DateField: the boxes' placeholders, day, month and year, with a space between: "DD MM YYYY". */
    dateFieldPlaceholders: string;
    /** DateField: the line under the boxes. parts: the boxes' names in their order ("Day, month, year"); example: a date
     *  written as the boxes take it ("27 3 2007"). */
    dateFieldHint: (parts: string, example: string) => string;
    /** DateField: what's wrong, shown under the boxes once focus leaves them or the form is sent. what: a box out of
     *  range ("day", "month"), a year of fewer than 4 digits ("year"), an empty box ("missing-day"…), a date that doesn't
     *  exist ("not-real": detail is the month and year in words, days how many it has), or one outside min or max
     *  ("before-min", "after-max": detail is that date in words). */
    dateFieldError: (what: DateFieldMessage, detail?: string, days?: number) => string;
}
/** Which message DateField shows. */
type DateFieldMessage = 'day' | 'month' | 'year' | 'missing-day' | 'missing-month' | 'missing-year' | 'not-real' | 'before-min' | 'after-max';

interface DatePickerLabels {
    /** DatePicker, DateRangePicker and TimePicker. */
    chooseDate: string;
    /** DatePicker, DateRangePicker and TimePicker: said when typed text is put back because it isn't a value the field takes. */
    inputNotAccepted: (text: string) => string;
    /** DatePicker, DateRangePicker and TimePicker: the format to type, read after the field's name ("dd/mm/yyyy", "hh:mm"). */
    formatHint: (pattern: string) => string;
}

interface DateRangePickerLabels {
    /** DatePicker, DateRangePicker and TimePicker. */
    chooseDates: string;
    startDate: string;
    endDate: string;
    chooseStartDate: string;
    chooseEndDate: string;
    /** DateRangePicker's preset shortcuts: yesterday alone, the last 7 and 30 days up to today, and this and last
        calendar month. */
    yesterday: string;
    last7Days: string;
    last30Days: string;
    thisMonth: string;
    lastMonth: string;
}

interface DialogLabels {
    /** Dialog with unsaved: the question asked before it closes, the line under it, and its two buttons. */
    discardTitle: string;
    discardDescription: string;
    discard: string;
    keepEditing: string;
}

interface DrawerLabels {
    /** Drawer with snapPoints: the handle at its top, when a press makes it taller. */
    drawerExpand: string;
    /** Drawer with snapPoints: the handle at its top, at its tallest, when a press takes it back to the shortest. */
    drawerCollapse: string;
}

interface EmptyStateLabels {
    /** EmptyState with suggestions: the words before the searches to try instead ("Did you mean: mars"). */
    didYouMean: string;
    /** EmptyState with onClearFilters: the button that clears the search and filters. */
    clearFilters: string;
}

interface ErrorBoundaryLabels {
    /** ErrorBoundary: the default fallback's title, its message and its retry button. */
    errorTitle: string;
    errorDescription: string;
    tryAgain: string;
}

interface ErrorSummaryLabels {
    /** ErrorSummary: its heading, from how many errors it lists. `formatted` is the count in the locale's digits and
     *  grouping; `count` is there for plural rules. */
    errorSummaryTitle: (count: number, formatted: string) => string;
}

interface EventCalendarLabels {
    /** EventCalendar: the button that shows the month with today in it. */
    goToToday: string;
    /** EventCalendar: the view switch's name and its options. */
    calendarView: string;
    monthView: string;
    weekView: string;
    dayView: string;
    agendaView: string;
    /** EventCalendar: Previous and Next in the week and day views (the month view says "Previous month"). */
    previousWeek: string;
    nextWeek: string;
    previousDay: string;
    nextDay: string;
    /** EventCalendar: how many events a day holds, read with the day ("Tuesday, March 4, 2025, 3 events"). */
    eventCount: (count: number, formatted: string) => string;
    /** EventCalendar: the button for the events a day has no room for ("+2 more"). */
    moreEvents: (count: number, formatted: string) => string;
    /** EventCalendar: an event that takes the whole day, in place of its time. */
    allDay: string;
    /** EventCalendar: an event's time, from start to end ("10:00 AM to 10:30 AM"). */
    eventTime: (from: string, to: string) => string;
    /** EventCalendar: said after a repeating event's time. */
    repeats: string;
    /** EventCalendar's agenda view when the month has no events. */
    noEvents: string;
    /** EventCalendar: said when an event is moved or resized ("Design review, now Wednesday, March 5, 2:00 PM to 3:00 PM"). */
    eventChanged: (title: string, when: string) => string;
}

interface FieldLabels {
    /** Field: after the label with optional. */
    fieldOptional: string;
}

interface FieldListLabels {
    /** FieldList: why Add is unavailable once the list has max rows, with the limit in the locale's digits. */
    fieldListLimit: (max: string) => string;
}

interface FileUploadLabels {
    /** FileUpload. */
    dragFiles: string;
    dragFile: string;
    chooseFiles: string;
    chooseFile: string;
    chosenFiles: string;
    chosenFile: string;
    /** FileUpload's messages for a refused file. types: what accept allows, in short names ("image", "PDF"), or null
        when a type has no short name. */
    fileWrongType: (name: string, types: string[] | null) => string;
    fileTooLarge: (name: string, limit: string) => string;
    fileTooMany: (name: string, max: number) => string;
    fileOnlyOne: (name: string) => string;
    /** FileUpload: shown when a form is submitted without a required file. */
    fileMissing: (multiple: boolean) => string;
    /** FileUpload: a dropped folder (only files can be added), and a file that's already in the list. */
    fileFolder: (name: string) => string;
    fileAlreadyAdded: (name: string) => string;
    /** FileUpload: said to screen readers as files are added (their names) and removed. */
    filesAdded: (names: string[]) => string;
    fileRemoved: (name: string) => string;
    /** FileUpload: shown under a file whose upload failed (fileStatus), unless you pass a message, and said as it fails.
        A finished one says Progress's progressComplete, and the retry button ErrorBoundary's tryAgain. */
    fileError: string;
}

interface FilterBarLabels {
    /** FilterBar: the bar's name for screen readers, without aria-label. */
    filterBar: string;
    /** FilterBar: the button that opens the menu of fields, and the one that removes every filter. */
    filterAdd: string;
    filterClear: string;
    /** FilterBar: a chip: a field and its chosen values ("Status is Open or Closed"), already joined in the locale's words. */
    filterIs: (field: string, values: string) => string;
    /** FilterBar: a text filter's chip ("Name contains "ana""). */
    filterContains: (field: string, text: string) => string;
    /** FilterBar: a date range with only a start ("Due: from Nov 2, 2026") or only an end ("Due: until Nov 8, 2026"). */
    filterFrom: (field: string, date: string) => string;
    filterUntil: (field: string, date: string) => string;
    /** FilterBar: a chip whose filter has nothing chosen yet. */
    filterAny: (field: string) => string;
    /** FilterBar: the button that removes one filter ("Remove filter: Status"). */
    filterRemove: (field: string) => string;
    /** FilterBar: the button that closes a filter's editor. */
    filterDone: string;
    /** FilterBar: how many results the filters leave, shown and announced. `formatted` is the count in the locale's
     *  digits and grouping; `count` is there for plural rules. */
    filterResults: (count: number, formatted: string) => string;
}

interface FormLabels {
    /** Form: the page's title while a failed submit's errors show, so the tab and a screen reader's first words say so. */
    formErrorTitle: (title: string) => string;
    /** Form: under a field while its answer is checked, often on the server (a check from the checks prop). */
    formChecking: string;
    /** FormSteps: the button to the next step. */
    formNext: string;
    /** FormSteps: the button back to the step before. */
    formBack: string;
}

interface ImageLabels {
    /** Image view and remove buttons, and the viewer's name when the image has no alt text. */
    viewImage: string;
    removeImage: string;
}

interface ImageCropperLabels {
    /** ImageCropper: the frame's name; arrow keys move the picture in it. */
    cropArea: string;
    /** ImageCropper: the frame's description: how to move and zoom the picture. */
    cropHint: string;
    /** ImageCropper: the zoom slider's name. */
    cropZoom: string;
    /** ImageCropper: the button that zooms out a step. */
    cropZoomOut: string;
    /** ImageCropper: the button that zooms in a step. */
    cropZoomIn: string;
    /** ImageCropper: in the frame when the picture can't be loaded. */
    cropFailed: string;
}

interface InlineEditLabels {
    /** InlineEdit: after the text in its button's name ("Project name: Apollo, Edit"). */
    edit: string;
}

/** A native constraint an Input's or a Textarea's value fails, for the invalidValue label: which one (the
    ValidityState flag that is set), and what the field asks for. */
interface ValidityProblem {
    reason: 'valueMissing' | 'typeMismatch' | 'badInput' | 'tooShort' | 'tooLong' | 'rangeUnderflow' | 'rangeOverflow' | 'stepMismatch' | 'patternMismatch';
    /** The field's type ("email", "number", "text"…; "textarea" for a Textarea). */
    type: string;
    /** How many characters the value has now. */
    length: number;
    minLength?: number;
    maxLength?: number;
    min?: string;
    max?: string;
    step?: string;
    /** The field's title, which browsers add to a pattern message. */
    title?: string;
}
interface InputLabels {
    /** Input and Textarea with showCount and maxLength: read out when few characters are left, and at the limit
        (left is 0). Not on every keystroke. */
    charactersLeft: (left: number) => string;
    /** Input and Textarea: the message the browser shows for a native constraint the value fails (required, type,
        minLength, maxLength, min, max, step, pattern), in the provider's language rather than the browser's. ""
        keeps the browser's own message, which English does, since the browser already speaks its user's language. */
    invalidValue: (problem: ValidityProblem) => string;
    /** The × of a clearable field (Input, Select, Combobox, the pickers), with the field's label when it has one ("Clear Country"). */
    clearValue: (label: string) => string;
}

interface KanbanLabels {
    /** Kanban: before a card's name on its handle ("Move Fix login"), and the handle's instructions. */
    kanbanMove: string;
    kanbanInstructions: string;
    /** Kanban: the "Move to…" menu button's name, given the card ("Move Fix login to…"), and the menu's heading. */
    kanbanMoveTo: (card: string) => string;
    /** Kanban: a column's count against its limit ("3 of 5"), both already written in the locale's digits. A column without a limit shows its count alone. */
    kanbanCount: (count: string, limit: string) => string;
    kanbanOverLimit: string;
    /** Kanban: what's said as a card is picked up, moved, dropped or put back. */
    kanbanGrabbed: (card: string, column: string, position: number, total: number) => string;
    kanbanMoved: (card: string, column: string, position: number, total: number) => string;
    kanbanDropped: (card: string, column: string, position: number, total: number) => string;
    kanbanCancelled: (card: string, column: string, position: number, total: number) => string;
    /** Kanban: an empty column. */
    kanbanEmpty: string;
}

interface KbdLabels {
    /** Kbd: what screen readers hear for a named key, from its English name ("Up arrow", "Command", "Space"). */
    keyName: (name: string) => string;
}

interface KeyboardShortcutsLabels {
    /** KeyboardShortcuts: the help dialog's title. */
    keyboardShortcuts: string;
    /** KeyboardShortcuts: the group for shortcuts given no group. */
    generalShortcuts: string;
    /** KeyboardShortcuts: what "?" does, listed in the dialog. */
    showShortcuts: string;
    /** KeyboardShortcuts: the switch at the foot of the dialog that turns one-key shortcuts on and off. */
    singleKeyShortcuts: string;
    /** KeyboardShortcuts: the switch's second line, saying what it covers and why to turn it off. */
    singleKeyHint: string;
}

interface LightboxLabels {
    /** Lightbox arrows. */
    previousImage: string;
    nextImage: string;
    /** Lightbox: where the shown picture is in the set ("2 of 5"). */
    imageOf: (image: number, total: number) => string;
}

interface LinkLabels {
    /** Link with external: read after the link text. */
    opensInNewTab: string;
}

interface ListLabels {
    /** ListSelectAll's label, the box that picks every row of a List with selectionMode. */
    listSelectAll: string;
}

interface LoadMoreLabels {
    /** LoadMore: the button. */
    loadMore: string;
    /** LoadMore with count and total: how many are shown ("Showing 20 of 134"); the numbers come formatted. */
    showingOf: (shown: string, total: string) => string;
    /** LoadMore: announced when a load adds items, with how many ("20 more loaded"). */
    loadedMore: (added: string) => string;
    /** LoadMore without count: announced when a load finishes. */
    moreLoaded: string;
    /** LoadMore: shown in place of the button once there's nothing more. */
    allLoaded: string;
}

interface MaskedValueLabels {
    /** MaskedValue: what screen readers hear while it's masked with an end kept ("Card number ending in 1208"). */
    maskedEnding: (label: string, end: string) => string;
    /** MaskedValue: what screen readers hear while it's masked with nothing kept ("Balance, hidden"). */
    maskedHidden: (label: string) => string;
    /** MaskedValue with revealable: the Show button's name ("Show card number"); it's pressed while the value shows. */
    showValue: (label: string) => string;
}

type MeterZone = 'low' | 'medium' | 'high';
interface MeterLabels {
    /** Meter: read out after the value when it's outside the best zone, so the warning the color gives is heard too
        ("92%, high"). zone is where the value falls: under low, between low and high, or over high. */
    meterZone: (value: string, zone: MeterZone) => string;
}

interface NotificationCenterLabels {
    /** NotificationCenter: the drawer's title. */
    notificationCenter: string;
    /** NotificationCenter: what shows when there are none. */
    noNotifications: string;
    /** NotificationCenter: read before an unread one's title. */
    unreadNotification: string;
    /** NotificationCenter: the button on an unread one. */
    markRead: string;
    /** NotificationCenter: the footer button that marks every one read. */
    markAllRead: string;
    /** NotificationCenter: the footer button that empties the list, and the one that confirms it. */
    clearNotifications: string;
    /** NotificationCenter: the question "Clear all" asks before it empties the list, and the button that keeps them. */
    clearNotificationsConfirm: string;
    keepNotifications: string;
    /** NotificationCenter: the footer link to where people choose which notifications they get (settingsHref). */
    notificationSettings: string;
    /** NotificationCenter: a name for the button that opens it, with the unread count in words. Hide the count Badge. */
    notificationsUnread: (count: number) => string;
}

interface NumberInputLabels {
    /** NumberInput step buttons. */
    decrease: string;
    increase: string;
}

interface OfflineBannerLabels {
    /** OfflineBanner: shown and said when the connection drops. */
    offline: string;
    /** OfflineBanner: shown for a moment and said when it comes back. */
    backOnline: string;
}

interface PaginationLabels {
    /** Pagination. */
    pagination: string;
    previousPage: string;
    nextPage: string;
    /** The summary with total and pageSize: "21–30 of 245" (the numbers come in the locale's digits and grouping). */
    itemsOf: (first: string, last: string, total: string) => string;
    /** The page-size select's label, with pageSizeOptions. */
    perPage: string;
    /** The page number field, with jump. */
    goToPage: string;
}

interface PasswordInputLabels {
    /** PasswordInput show/hide button. */
    showPassword: string;
    /** PasswordInput: shown in the field and read out while Caps Lock is on. */
    capsLockOn: string;
}

interface PeriodPickerLabels {
    /** PeriodPicker: shown on the button with nothing chosen, and the popup's name: "Choose a month". */
    periodPlaceholder: (unit: 'month' | 'quarter' | 'year') => string;
    /** PeriodPicker: the buttons to the page before and after: a year earlier for months and quarters, twelve years for years. */
    periodPrevious: (unit: 'month' | 'quarter' | 'year') => string;
    periodNext: (unit: 'month' | 'quarter' | 'year') => string;
    /** PeriodPicker: a quarter (1 to 4), alone in the grid ("Q4"), or with its year, already written in the locale ("Q4 2026"). */
    periodQuarter: (quarter: number, year?: string) => string;
}

interface PhoneInputLabels {
    /** PhoneInput's country menu. */
    country: string;
    /** PhoneInput's country menu: the placeholder of its search field. */
    search: string;
}

interface ProgressLabels {
    /** Progress with announceComplete: said when it reaches max. name is its label or aria-label, or "" without one. */
    progressComplete: (name: string) => string;
}

interface QRCodeLabels {
    /** QRCode with status="expired": over the code, and said when it changes. */
    qrExpired: string;
    /** QRCode with status="expired" and onRefresh: the button that makes a new code. */
    qrRefresh: string;
    /** QRCode with status="scanned": over the code, and said when it changes. */
    qrScanned: string;
}

interface RangeCalendarLabels {
    /** RangeCalendar: added to the name of a day between the start and the end ("Wednesday, November 4, 2026, in the range"). */
    inRange: string;
    /** RangeCalendar: said once both ends are picked, with the range as the locale writes it ("Nov 3 – 8, 2026"). */
    rangeSelected: (range: string) => string;
}

interface RatingLabels {
    /** Each Rating choice's name, for a value: "1 star", "3.5 stars". formatted is the value in the locale's digits. */
    ratingStars: (value: number, formatted: string) => string;
    /** A read-only Rating's name: "4.5 out of 5". formatted and formattedMax are the two in the locale's digits. */
    ratingValue: (value: number, max: number, formatted: string, formattedMax: string) => string;
}

interface SaveStatusLabels {
    /** SaveStatus: while changes are being saved. */
    saving: string;
    /** SaveStatus: once they're saved, shown before how long ago ("Saved 2 minutes ago") and announced alone. */
    saved: string;
    /** SaveStatus: when saving failed. */
    saveFailed: string;
    /** SaveStatus: the button that tries saving again. */
    retrySave: string;
}

interface ScrollAreaLabels {
    /** ScrollArea: the scrolling box's name while it scrolls, when it's given no aria-label or aria-labelledby. */
    scrollArea: string;
}

interface SearchInputLabels {
    /** SearchInput while loading. */
    searching: string;
    /** SearchInput clear button. */
    clearSearch: string;
}

interface ShowMoreLabels {
    /** ShowMore: the button that shows the rest of the text. */
    showMore: string;
    /** ShowMore: the same button once the text is open. */
    showLess: string;
}

interface SignaturePadLabels {
    /** SignaturePad: the name of the switch between drawing and typing. */
    signatureMethod: string;
    /** SignaturePad: the switch's drawing choice. */
    signatureDraw: string;
    /** SignaturePad: the switch's typing choice. */
    signatureType: string;
    /** SignaturePad: under the switch while drawing; it points keyboard users to Type. */
    signatureDrawHint: string;
    /** SignaturePad: under the switch while typing. */
    signatureTypeHint: string;
    /** SignaturePad: the drawing box's name while it's empty. */
    signatureEmpty: string;
    /** SignaturePad: the drawing box's name once something is drawn. */
    signatureDrawn: string;
    /** SignaturePad: the button that takes the last stroke away. */
    signatureUndo: string;
    /** SignaturePad: the button that takes every stroke away. */
    signatureClear: string;
    /** SignaturePad: the typing field's label. */
    signatureName: string;
}

interface SkipLinkLabels {
    /** SkipLink: the link's text when it has no children. */
    skipToContent: string;
}

interface SliderLabels {
    /** A range Slider's thumb names. */
    sliderMinimum: string;
    sliderMaximum: string;
}

interface SortableListLabels {
    /** SortableList: before an item's name on its handle ("Reorder Apollo"), the handle's instructions, and what it
        says as an item is picked up, moved, dropped or put back ("Apollo, position 2 of 5"). */
    reorder: string;
    reorderInstructions: string;
    reorderGrabbed: (item: string, position: number, total: number) => string;
    reorderMoved: (item: string, position: number, total: number) => string;
    reorderDropped: (item: string, position: number, total: number) => string;
    reorderCancelled: (item: string, position: number, total: number) => string;
}

interface SparklineLabels {
    /** Sparkline: its accessible name, from what it measures and its numbers, already formatted ("Revenue: from 12 to 18, low 9, high 21"). */
    sparklineSummary: (label: string, first: string, last: string, min: string, max: string) => string;
}

interface SplitterLabels {
    /** Splitter's handle, when it has no separatorLabel. */
    resizePanes: string;
    /** Said after a press on the handle that didn't drag it: the next press in the Splitter puts the handle there. */
    splitterPlace: string;
}

interface StatTileLabels {
    /** StatTile: the change badge for a rise, from the amount already formatted ("Up 12%"). */
    statTileUp: (amount: string) => string;
    /** StatTile: the change badge for a fall ("Down 4%"). */
    statTileDown: (amount: string) => string;
    /** StatTile: the change badge when nothing changed. */
    statTileFlat: string;
    /** StatTile: the trend line's name, from the label and how many values it has ("Revenue, last 8 periods"). */
    statTileTrend: (label: string, count: number) => string;
}

interface StatusTrackerLabels {
    /** StatusTracker: each state's word, said for a day and shown in the legend. */
    statusUp: string;
    statusDegraded: string;
    statusDown: string;
    statusNone: string;
    /** StatusTracker: the summary under the strip: percent already in the locale's format ("99.8%"), days and incidents counted. */
    statusSummary: (percent: string, days: number, incidents: number) => string;
    /** StatusTracker: one day, for screen readers and the caption: its date (in the locale's words) and its state. */
    statusDay: (date: string, state: string) => string;
}

interface StepperLabels {
    /** Stepper: its name, and the words read out or shown for a step. */
    completed: string;
    hasError: string;
    /** Stepper: read after the title of a step with status "warning". */
    hasWarning: string;
    /** Stepper, when the steps don't fit side by side and it shows only the current step's title, and Tour's count:
     *  "Step 2 of 4". `stepText` and `totalText` are the numbers in the locale's digits; `step` and `total` are there
     *  for anything that needs the numbers themselves. */
    stepOf: (step: number, total: number, stepText: string, totalText: string) => string;
}

interface TableLabels {
    /** Table's scroll region when it has no caption. */
    table: string;
    /** Table: read out when a sortable column's order changes ("Sorted by Amount, ascending"). */
    tableSorted: (column: string, direction: 'ascending' | 'descending') => string;
    /** TableActionBar: how many rows are selected, shown and read out ("3 selected"). `formatted` is the count in the
     *  locale's digits and grouping; `count` is there for plural rules. */
    tableSelected: (count: number, formatted: string) => string;
    /** TableActionBar: the button that clears the selection. */
    clearSelection: string;
    /** TableActionBar with total: the button that selects every matching row, on every page ("Select all 1,240"). */
    tableSelectAll: (count: number, formatted: string) => string;
    /** TableActionBar with total: the count once every matching row is selected ("All 1,240 selected"). */
    tableAllSelected: (count: number, formatted: string) => string;
    /** TableHeaderCell resizable: the handle's name, given the column's name ("Resize Name column"). */
    tableResizeColumn: (column: string) => string;
    /** Table: the buttons in a resizable column's width popover, opened by a click or Enter on its handle. */
    tableNarrower: string;
    tableWider: string;
    /** Table: fits the column to its widest content. */
    tableFitColumn: string;
    /** Table: a resize handle's description, saying how to reach the width buttons. */
    tableResizeHint: string;
    /** TableColumnsMenu: the button that opens the choice of columns, and its panel's title. */
    tableColumns: string;
    /** TableExpandCell header: the expand column's heading, read only (it shows nothing). */
    tableDetails: string;
    /** TableExpandCell: the button that shows or hides a row's details, given the row's name ("Details, Order 1001"); aria-expanded says which. */
    tableRowDetails: (row: string) => string;
}

interface TableOfContentsLabels {
    /** TableOfContents: its title, and its navigation landmark's name. */
    tocTitle: string;
}

interface TabsLabels {
    /** Tabs: the description of a tab that can be closed, since its × is for the pointer only. */
    tabCloseHint: string;
}

interface TagGroupLabels {
    /** TagGroup: the name of a tag's × button, with the tag's own words. */
    tagRemove: (name: string) => string;
}

interface TimePickerLabels {
    /** DatePicker, DateRangePicker and TimePicker. */
    chooseTime: string;
}

interface TimeZonePickerLabels {
    /** TimeZonePicker: after the offset of the reader's own zone, at the top of the list ("UTC+07:00 · Your time zone"). */
    timeZoneYours: string;
    /** TimeZonePicker: in the empty field, until a zone is chosen (a placeholder you pass wins). */
    timeZonePlaceholder: string;
}

interface TimelineLabels {
    /** A horizontal Timeline's scrolling box, while it scrolls, when it has no aria-label or aria-labelledby. */
    timeline: string;
}

interface ToastLabels {
    /** Toaster region. */
    notifications: string;
    /** Toaster: said once, after the first toast with an action, so keyboard and screen reader users know how to reach it. */
    toastShortcut: (key: string) => string;
    /** Toaster: the line for toasts waiting past the limit. */
    moreToasts: (count: number, formatted: string) => string;
    /** A toast shown again while it was still up: the count read with it and said once the burst stops ("12 times"). */
    toastRepeated: (count: number, formatted: string) => string;
    /** toast.undo: the button that takes the action back. */
    undo: string;
}

interface ToolbarLabels {
    /** Toolbar with overflow: the button at the end that opens the controls with no room. */
    toolbarMore: string;
}

interface TourLabels {
    /** Tour: the button to the step before. */
    tourBack: string;
    /** Tour: the button to the next step. */
    tourNext: string;
    /** Tour: the button on the last step, which ends the tour. */
    tourDone: string;
}

interface TransferListLabels {
    /** TransferList: the two lists' names, the move buttons, and the box that checks every one in a list. */
    transferAvailable: string;
    transferChosen: string;
    transferAdd: string;
    transferRemove: string;
    transferAll: string;
    /** Why Add or Remove does nothing yet: the move buttons stay reachable and say this. */
    transferAddReason: string;
    transferRemoveReason: string;
    /** In a list with nothing in it. */
    transferEmpty: string;
    /** Said after a move: items is the moved ones' names as a list ("Email and Phone"), list the list they went to. */
    transferMoved: (items: string, list: string) => string;
}

interface TypeToConfirmLabels {
    /** TypeToConfirm: the words before the phrase in its label ("To confirm, type" acme/web). */
    typeToConfirm: string;
    /** TypeToConfirm: why the button can't be pressed yet, its description until the phrase is typed. */
    typePhraseFirst: (phrase: string) => string;
}

/** The words each component brings, from its own labels.ts. */
type ComponentLabels = AccordionLabels & AttachmentLabels & AvatarLabels & AvatarGroupLabels & BreadcrumbLabels & CalendarLabels & CarouselLabels & CascadeSelectLabels & ChartLabels & ChatLabels & CheckboxLabels & CodeBlockLabels & ColorPickerLabels & ComboboxLabels & CommandPaletteLabels & ContextualHelpLabels & CopyButtonLabels & DataGridLabels & DateFieldLabels & DatePickerLabels & DateRangePickerLabels & DialogLabels & DrawerLabels & EmptyStateLabels & ErrorBoundaryLabels & ErrorSummaryLabels & EventCalendarLabels & FieldLabels & FieldListLabels & FileUploadLabels & FilterBarLabels & FormLabels & ImageLabels & ImageCropperLabels & InlineEditLabels & InputLabels & KanbanLabels & KbdLabels & KeyboardShortcutsLabels & LightboxLabels & LinkLabels & ListLabels & LoadMoreLabels & MaskedValueLabels & MeterLabels & NotificationCenterLabels & NumberInputLabels & OfflineBannerLabels & PaginationLabels & PasswordInputLabels & PeriodPickerLabels & PhoneInputLabels & ProgressLabels & QRCodeLabels & RangeCalendarLabels & RatingLabels & SaveStatusLabels & ScrollAreaLabels & SearchInputLabels & ShowMoreLabels & SignaturePadLabels & SkipLinkLabels & SliderLabels & SortableListLabels & SparklineLabels & SplitterLabels & StatTileLabels & StatusTrackerLabels & StepperLabels & TableLabels & TableOfContentsLabels & TabsLabels & TagGroupLabels & TimePickerLabels & TimeZonePickerLabels & TimelineLabels & ToastLabels & ToolbarLabels & TourLabels & TransferListLabels & TypeToConfirmLabels;

/** The words the components say or show on their own: button names, region names, empty and loading text.
    <SerupaProvider labels> changes them for a subtree; a component's own prop (closeLabel, dismissLabel, …)
    still wins for that one instance. */
interface SerupaLabels extends ComponentLabels {
    /** Dialog and Drawer × button. */
    close: string;
    /** Alert and Toast close button. */
    dismiss: string;
    /** Loader, and Button and Badge while loading. */
    loading: string;
    /** CopyButton: its label, what it says once it has copied, and when copying fails. */
    copy: string;
    /** Before the name on a remove button: Badge ("Remove Design"), FileUpload ("Remove report.pdf"). */
    remove: string;
    /** Image view and remove buttons, and the viewer's name when the image has no alt text. */
    image: string;
    /** Pagination. */
    page: (page: number) => string;
    /** Stepper: its name, and the words read out or shown for a step. */
    progress: string;
    optional: string;
    /** Sidebar and Navbar nav, and the Navbar menu button. */
    mainNavigation: string;
    menu: string;
    /** FileUpload: read out with the choose button when the upload is required (a button can't carry aria-required). */
    required: string;
}
/** Every English word, shared and each component's (enLabels). */
declare const DEFAULT_LABELS: SerupaLabels;
/** The same words in Indonesian: `<SerupaProvider locale="id-ID" labels={idLabels}>`. */
declare const idLabels: SerupaLabels;

/** One Material Symbols icon: its name and its outline, one SVG path on the font's 960-unit grid
 * (viewBox "0 -960 960 960"). Import them from serupa-ds/icons: `import { Add } from "@diki-stwn/serupa-ds/icons"`. */
interface IconData {
    readonly name: string;
    readonly d: string;
}

interface SerupaProviderProps {
    /** A BCP 47 locale (such as "id-ID") for Calendar, DatePicker, DateRangePicker, TimePicker and NumberInput: how dates, times and numbers
     *  are written and typed, month and weekday names, and the first day of the week. Default: the browser's.
     *  "en_US" is read as "en-US"; one Intl can't read is skipped, with a warning in development. */
    locale?: string;
    /** Replaces some or all of the words the components say on their own, such as { close: "Tutup" }, or a whole
     *  set (idLabels). Keys left out keep the outer provider's words, else English. */
    labels?: Partial<SerupaLabels>;
    /** Language packs to choose the words from by `locale`, so one setting switches the words with the dates, numbers
     *  and direction: languages={[en, id]} with `import * as id from "@diki-stwn/serupa-ds/labels/id"`. The pack whose
     *  locale matches (the whole tag, else its language: "id-ID" takes id) gives every word; `labels` still wins over
     *  it. Nested providers inherit the list, so an inner locale picks from it too. Include en to switch back to English. */
    languages?: readonly LanguagePack[];
    /** Icons that work by name inside this provider, in the shape registerIcons takes: one icon, or a module of them. */
    icons?: Array<IconData | Readonly<Record<string, IconData>>> | IconData | Readonly<Record<string, IconData>>;
    /** The device's platform, for Kbd's key names (⌘ or Ctrl): 'apple' or 'other'. Set it from the request (the
     *  User-Agent or Sec-CH-UA-Platform header) so the server writes the right keys and nothing changes on hydration.
     *  Default: found on the device after it mounts. */
    platform?: 'apple' | 'other';
    /** The size of every control inside that doesn't set its own: Buttons and the fields (Input, Select, Checkbox,
     *  DatePicker …), as on a dense admin screen or one form. A control's own size, or a group's, still wins. Put it on
     *  a provider around a form for that form only. Default: each control's own default, md. */
    size?: 'sm' | 'md' | 'lg';
    /** The part of the page these settings apply to. */
    children?: React.ReactNode;
}
/** A language pack, as each serupa-ds/labels/<language> entry exports it: the words and the locale they're written for. */
interface LanguagePack {
    locale: string;
    labels: Partial<SerupaLabels>;
}
/** What the components read: the nearest provider's settings, merged with the outer ones. */
interface SerupaSettings {
    locale: string | undefined;
    labels: SerupaLabels;
    icons: ReadonlyMap<string, IconData>;
    platform: 'apple' | 'other' | undefined;
}
/** Locale, built-in words and extra icons for every component inside it. A component's own prop still wins. */
declare function SerupaProvider(props: SerupaProviderProps): React.ReactElement;
declare namespace SerupaProvider {
    var displayName: string;
}
/** The nearest SerupaProvider's settings, or the defaults (browser locale, English words) without one. */
declare function useSerupa(): SerupaSettings;
/** The locale a component uses: its own prop, else the nearest SerupaProvider's, else the browser's (en-US until hydrated).
 *  A malformed one is mended ("en_US" to "en-US") or skipped, never passed to Intl to throw. */
declare function useLocale(own?: string): string;

/** Says text to screen readers through the live regions the components use, which move into an open Dialog or Drawer
 *  so they're heard there too. A burst is said as one message. assertive interrupts what's being read: only for errors. */
declare function announce(text: string, options?: {
    assertive?: boolean;
}): void;

/** What announcePage takes: the title to say (default: document.title), and where focus goes (default: the h1 in
 * <main>, else the first h1, else <main>; an element or a selector; false leaves focus where it is). */
interface AnnouncePageOptions {
    title?: string;
    focus?: Element | string | false;
}
/** After a client-side route change: focuses the new page's main heading and says its title to screen readers. */
declare function announcePage(options?: AnnouncePageOptions): void;

/** An `Intl.Collator` for the locale the components use (the given one, else the nearest SerupaProvider's, else the
 *  browser's), for sorting options and table rows the way people expect: "Äpfel" beside "Apfel" in German,
 *  "Item 2" before "Item 10". `rows.sort((a, b) => compare(a.name, b.name))` with `const { compare } = useCollator()`.
 *  Pass `sensitivity: "base"` to treat "a", "A" and "á" as the same, or `numeric: false` to compare digits one by one. */
declare function useCollator(options?: Intl.CollatorOptions & {
    locale?: string;
}): Intl.Collator;

/** The words for a count in each plural category a language has (CLDR: zero, one, two, few, many, other). Only
 *  `other` is required; a category left out falls back to it. A `#` stands for the count, written the locale's way. */
interface PluralForms {
    zero?: string;
    one?: string;
    two?: string;
    few?: string;
    many?: string;
    other: string;
}
/** The words for `count` in `locale`'s plural rules (Intl.PluralRules), with `#` replaced by the count. For labels whose
 *  words change with a number, in languages with more than "1" and "the rest":
 *  `resultsCount: (n) => plural("ru", n, { one: "# результат", few: "# результата", many: "# результатов", other: "# результата" })`.
 *  A locale Intl can't read is treated as English. */
declare function plural(locale: string, count: number, forms: PluralForms): string;

/** Runs `change` (such as setting data-theme on a section) and finishes the color transitions it starts in `element` and
 *  everything inside it, so the new theme's colors arrive at once instead of fading control by control. Motion (opacity,
 *  scale, translate) runs on. theme.js does this for the page. */
declare function withoutTransitions(change: () => void, element?: HTMLElement): void;

/** Runs `update` (a state change, a DOM change) as a View Transition, so what it moves glides to its new place instead of
 *  jumping: a list reordered or filtered, a card expanded, a layout switched. Give each element that should travel a
 *  `view-transition-name` (or the `view-transition-match` utility class). React state set inside `update` is flushed
 *  synchronously, so the new layout is in place when the browser takes its "after" picture. `types` are View Transition
 *  types for your own `:active-view-transition-type()` styles. Resolves when the transition has finished (at once
 *  without one). */
declare function withViewTransition(update: () => void, options?: {
    types?: string[];
}): Promise<void>;

/** The screen widths of the `screen-*` tokens and the `sm:` … `2xl:` utility prefixes, in px (min-width, mobile first). */
declare const BREAKPOINTS: {
    readonly sm: 640;
    readonly md: 768;
    readonly lg: 1024;
    readonly xl: 1280;
    readonly '2xl': 1536;
};
/** A breakpoint's name: `'sm'` (640px), `'md'` (768px), `'lg'` (1024px), `'xl'` (1280px) or `'2xl'` (1536px). */
type Breakpoint = keyof typeof BREAKPOINTS;
/** Whether a CSS media query matches now, kept up to date as it changes (the window resized, the phone turned, a
 *  setting switched). `useMediaQuery('(hover: hover)')`. Server HTML and hydration use `serverValue` (default
 *  false), and the browser's answer follows right after, so the first render never mismatches. For the widths of
 *  the tokens use `useBreakpoint`, and for motion `useReducedMotion`. Prefer CSS (`md:` utilities, container
 *  queries) where it can do the job: a hook is for when the markup itself has to change. */
declare function useMediaQuery(query: string, options?: {
    serverValue?: boolean | undefined;
}): boolean;
/** Whether the screen is at least a breakpoint wide (`useBreakpoint('md')` is true from 768px up), at the same
 *  widths as the `screen-*` tokens and the `md:` utilities, so a layout the hook picks switches at the same width
 *  as the CSS around it. Server HTML and hydration use `serverValue` (default false: mobile first). */
declare function useBreakpoint(name: Breakpoint, options?: {
    serverValue?: boolean | undefined;
}): boolean;
/** Whether motion should be reduced now: the system asks for it (`prefers-reduced-motion: reduce`), or the app's own
 *  setting does (`data-motion="reduce"` on `<html>`, or on a section around `el`). For a one-off check in an event
 *  handler or effect; render with `useReducedMotion`. False on the server. */
declare function prefersReducedMotion(el?: Element | null): boolean;
/** Whether to show less motion: the visitor asked for it (`prefers-reduced-motion: reduce`), or the app's own
 *  "Reduce motion" setting put `data-motion="reduce"` on `<html>`. Use it to skip a JavaScript animation (scrolling
 *  smoothly, a count going up, a confetti burst): CSS transitions already follow both through the motion tokens and
 *  base.css. False in server HTML and until hydrated. */
declare function useReducedMotion(): boolean;

interface CopyToClipboardOptions {
    /** What it announces once it has copied. Default: "Copied" (labels.copied). */
    copiedLabel?: string | undefined;
    /** Says "Copied", or labels.copyFailed when the browser refuses, to screen readers. Turn it off when your own UI
     *  says so in a live region already, such as a toast. Default: true. */
    announce?: boolean | undefined;
    /** How long `copied` stays true, in ms. Default: 2000. */
    timeout?: number | undefined;
}
interface CopyToClipboard {
    /** Copies the text, or what a function returns (or a promise of it, written within the press so Safari takes it).
     *  Call it from the press itself, with nothing awaited first. Resolves true once it's on the clipboard, false when
     *  the browser refused. */
    copy: (value: string | (() => string | Promise<string>)) => Promise<boolean>;
    /** True for `timeout` ms after a copy worked: show "Copied" or a check while it is. */
    copied: boolean;
    /** What the last copy that failed threw, until the next copy. */
    error: unknown;
}
/** Copies text the way CopyButton does, for a control that isn't a CopyButton: a "Copy link" menu item, a table
 *  row's action, a keyboard shortcut. It falls back to the old route where the clipboard API is refused, works
 *  inside a modal Dialog, and says "Copied" (or why it couldn't) to screen readers. For a plain button, use
 *  CopyButton. */
declare function useCopyToClipboard(options?: CopyToClipboardOptions): CopyToClipboard;

/** A token's value where `element` sits (default: the page), as CSS resolves it there now: `tokenValue('accent')` is
 *  the brand fill of the theme in force (a color comes back as CSS computes it, such as `rgb(29, 78, 216)`, with
 *  light or dark already chosen), and inside a section with its own `data-theme`, that section's. Takes the
 *  token's name with or without `--`. '' on the server, or for a name no theme defines. For a one-off read in an
 *  event handler; to draw with it, use `useTokenValue`, which follows theme changes. */
declare function tokenValue(name: string, element?: Element | null): string;
/** A token's value as CSS resolves it now, kept up to date when the theme, mode, contrast, roundness or density
 *  changes (on the page or on a section around `ref`), or the system switches to dark or more contrast. For code that
 *  draws without CSS: `const line = useTokenValue('accent')` for a canvas chart. With `ref`, the value where that
 *  element sits, so a section with its own theme gets its own. '' in server HTML and until hydrated. Prefer CSS
 *  (`var(--accent)`) wherever the thing drawn can take it: it follows the theme with no re-render. */
declare function useTokenValue(name: string, ref?: React.RefObject<Element | null>): string;

/** Which way a locale's text runs, so an element in its own locale carries the direction with its lang: "rtl" for
 *  ar-EG or he, "ltr" for en or id, undefined when Intl can't use the locale. */
declare function localeDir(locale: string): 'ltr' | 'rtl' | undefined;

/** Names of the custom icons (tools/icons/build.mjs). Empty (never) until you add some. */
type CustomIconName = never;
/** Names of your custom icons, sorted. */
declare const customIcons: readonly CustomIconName[];
/** Adds icons that work by name. Every Material Symbol already does; use this for an icon of your own in the same shape
 * (`{ name, d }`, drawn on Material's 960-unit grid): `registerIcons(MyIcon)` or a whole module. To draw every icon on
 * the first render (server rendering, say), register the full set first: `registerIcons(await import("@diki-stwn/serupa-ds/icons"))`. */
declare function registerIcons(...icons: Array<IconData | Readonly<Record<string, IconData>>>): void;
/** The Material Symbol for a name, if it is registered or already loaded. */
declare function getIcon(name: string): IconData | undefined;

/** Every Material Symbol name, for autocomplete. */
type MaterialIconName = "10k" | "10mp" | "11mp" | "123" | "12mp" | "13mp" | "14mp" | "15mp" | "16mp" | "17mp" | "18_up_rating" | "18mp" | "19mp" | "1k" | "1k_plus" | "1x_mobiledata" | "1x_mobiledata_badge" | "20mp" | "21mp" | "22mp" | "23mp" | "24fps_select" | "24mp" | "2d" | "2k" | "2k_plus" | "2mp" | "30fps" | "30fps_select" | "360" | "3d_rotation" | "3g_mobiledata" | "3g_mobiledata_badge" | "3k" | "3k_plus" | "3mp" | "3p" | "4g_mobiledata" | "4g_mobiledata_badge" | "4g_plus_mobiledata" | "4k" | "4k_plus" | "4mp" | "50mp" | "5g" | "5g_mobiledata_badge" | "5k" | "5k_plus" | "5mp" | "60fps" | "60fps_select" | "6_ft_apart" | "6k" | "6k_plus" | "6mp" | "7k" | "7k_plus" | "7mp" | "8k" | "8k_plus" | "8mp" | "9k" | "9k_plus" | "9mp" | "abc" | "ac_unit" | "access_alarm" | "access_alarms" | "access_time" | "access_time_filled" | "accessibility" | "accessibility_new" | "accessible" | "accessible_forward" | "account_balance" | "account_balance_wallet" | "account_box" | "account_child" | "account_child_invert" | "account_circle" | "account_circle_filled" | "account_circle_off" | "account_tree" | "action_key" | "activity_zone" | "acute" | "ad" | "ad_group" | "ad_group_off" | "ad_off" | "ad_units" | "adaptive_audio_mic" | "adaptive_audio_mic_off" | "adb" | "add" | "add_2" | "add_a_photo" | "add_ad" | "add_alarm" | "add_alert" | "add_box" | "add_business" | "add_call" | "add_card" | "add_chart" | "add_circle" | "add_circle_outline" | "add_column_left" | "add_column_right" | "add_comment" | "add_diamond" | "add_home" | "add_home_work" | "add_ic_call" | "add_link" | "add_location" | "add_location_alt" | "add_moderator" | "add_notes" | "add_photo_alternate" | "add_reaction" | "add_road" | "add_row_above" | "add_row_below" | "add_shopping_cart" | "add_task" | "add_to_drive" | "add_to_home_screen" | "add_to_photos" | "add_to_queue" | "add_triangle" | "addchart" | "adf_scanner" | "adjust" | "admin_meds" | "admin_panel_settings" | "ads_click" | "agender" | "agriculture" | "air" | "air_freshener" | "air_purifier" | "air_purifier_gen" | "airline_seat_flat" | "airline_seat_flat_angled" | "airline_seat_individual_suite" | "airline_seat_legroom_extra" | "airline_seat_legroom_normal" | "airline_seat_legroom_reduced" | "airline_seat_recline_extra" | "airline_seat_recline_normal" | "airline_stops" | "airlines" | "airplane_ticket" | "airplanemode_active" | "airplanemode_inactive" | "airplay" | "airport_shuttle" | "airware" | "airwave" | "alarm" | "alarm_add" | "alarm_off" | "alarm_on" | "alarm_smart_wake" | "album" | "align_center" | "align_end" | "align_flex_center" | "align_flex_end" | "align_flex_start" | "align_horizontal_center" | "align_horizontal_left" | "align_horizontal_right" | "align_items_stretch" | "align_justify_center" | "align_justify_flex_end" | "align_justify_flex_start" | "align_justify_space_around" | "align_justify_space_between" | "align_justify_space_even" | "align_justify_stretch" | "align_self_stretch" | "align_space_around" | "align_space_between" | "align_space_even" | "align_start" | "align_stretch" | "align_vertical_bottom" | "align_vertical_center" | "align_vertical_top" | "all_inbox" | "all_inclusive" | "all_match" | "all_out" | "allergies" | "allergy" | "alt_route" | "alternate_email" | "altitude" | "ambient_screen" | "ambulance" | "amend" | "amp_stories" | "analytics" | "anchor" | "android" | "animated_images" | "animation" | "announcement" | "aod" | "aod_tablet" | "aod_watch" | "apartment" | "api" | "apk_document" | "apk_install" | "app_badging" | "app_blocking" | "app_promo" | "app_registration" | "app_settings_alt" | "app_shortcut" | "apparel" | "approval" | "approval_delegation" | "apps" | "apps_outage" | "aq" | "aq_indoor" | "ar_on_you" | "ar_stickers" | "architecture" | "archive" | "area_chart" | "arming_countdown" | "arrow_and_edge" | "arrow_back" | "arrow_back_2" | "arrow_back_ios" | "arrow_back_ios_new" | "arrow_circle_down" | "arrow_circle_left" | "arrow_circle_right" | "arrow_circle_up" | "arrow_cool_down" | "arrow_downward" | "arrow_downward_alt" | "arrow_drop_down" | "arrow_drop_down_circle" | "arrow_drop_up" | "arrow_forward" | "arrow_forward_ios" | "arrow_insert" | "arrow_left" | "arrow_left_alt" | "arrow_menu_close" | "arrow_menu_open" | "arrow_or_edge" | "arrow_outward" | "arrow_range" | "arrow_right" | "arrow_right_alt" | "arrow_selector_tool" | "arrow_split" | "arrow_top_left" | "arrow_top_right" | "arrow_upload_progress" | "arrow_upload_ready" | "arrow_upward" | "arrow_upward_alt" | "arrow_warm_up" | "arrows_input" | "arrows_more_down" | "arrows_more_up" | "arrows_output" | "arrows_outward" | "art_track" | "article" | "article_shortcut" | "artist" | "aspect_ratio" | "assessment" | "assignment" | "assignment_add" | "assignment_ind" | "assignment_late" | "assignment_return" | "assignment_returned" | "assignment_turned_in" | "assist_walker" | "assistant" | "assistant_device" | "assistant_direction" | "assistant_navigation" | "assistant_on_hub" | "assistant_photo" | "assured_workload" | "asterisk" | "astrophotography_auto" | "astrophotography_off" | "atm" | "atr" | "attach_email" | "attach_file" | "attach_file_add" | "attach_file_off" | "attach_money" | "attachment" | "attractions" | "attribution" | "audio_description" | "audio_file" | "audio_video_receiver" | "audiotrack" | "auto_activity_zone" | "auto_awesome" | "auto_awesome_mosaic" | "auto_awesome_motion" | "auto_delete" | "auto_detect_voice" | "auto_draw_solid" | "auto_fix" | "auto_fix_high" | "auto_fix_normal" | "auto_fix_off" | "auto_graph" | "auto_label" | "auto_meeting_room" | "auto_mode" | "auto_read_pause" | "auto_read_play" | "auto_schedule" | "auto_stories" | "auto_timer" | "auto_towing" | "auto_transmission" | "auto_videocam" | "autofps_select" | "automation" | "autopause" | "autopay" | "autoplay" | "autorenew" | "autostop" | "av1" | "av_timer" | "avc" | "avg_pace" | "avg_time" | "award_star" | "azm" | "baby_changing_station" | "back_hand" | "back_to_tab" | "background_dot_large" | "background_dot_small" | "background_grid_small" | "background_replace" | "backlight_high" | "backlight_high_off" | "backlight_low" | "backpack" | "backspace" | "backup" | "backup_table" | "badge" | "badge_critical_battery" | "bakery_dining" | "balance" | "balcony" | "ballot" | "bar_chart" | "bar_chart_4_bars" | "bar_chart_off" | "barcode" | "barcode_reader" | "barcode_scanner" | "barefoot" | "batch_prediction" | "bath_outdoor" | "bath_private" | "bath_public_large" | "bathroom" | "bathtub" | "battery_0_bar" | "battery_1_bar" | "battery_20" | "battery_2_bar" | "battery_30" | "battery_3_bar" | "battery_4_bar" | "battery_50" | "battery_5_bar" | "battery_60" | "battery_6_bar" | "battery_80" | "battery_90" | "battery_alert" | "battery_change" | "battery_charging_20" | "battery_charging_30" | "battery_charging_50" | "battery_charging_60" | "battery_charging_80" | "battery_charging_90" | "battery_charging_full" | "battery_error" | "battery_full" | "battery_full_alt" | "battery_horiz_000" | "battery_horiz_050" | "battery_horiz_075" | "battery_low" | "battery_plus" | "battery_profile" | "battery_saver" | "battery_share" | "battery_status_good" | "battery_std" | "battery_unknown" | "battery_vert_005" | "battery_vert_020" | "battery_vert_050" | "battery_very_low" | "beach_access" | "bed" | "bedroom_baby" | "bedroom_child" | "bedroom_parent" | "bedtime" | "bedtime_off" | "beenhere" | "bento" | "bia" | "bid_landscape" | "bid_landscape_disabled" | "bigtop_updates" | "bike_dock" | "bike_lane" | "bike_scooter" | "biotech" | "blanket" | "blender" | "blind" | "blinds" | "blinds_closed" | "block" | "blood_pressure" | "bloodtype" | "bluetooth" | "bluetooth_audio" | "bluetooth_connected" | "bluetooth_disabled" | "bluetooth_drive" | "bluetooth_searching" | "blur_circular" | "blur_linear" | "blur_medium" | "blur_off" | "blur_on" | "blur_short" | "body_fat" | "body_system" | "bolt" | "bomb" | "book" | "book_2" | "book_3" | "book_4" | "book_4_spark" | "book_5" | "book_6" | "book_online" | "book_ribbon" | "bookmark" | "bookmark_add" | "bookmark_added" | "bookmark_bag" | "bookmark_border" | "bookmark_check" | "bookmark_flag" | "bookmark_heart" | "bookmark_manager" | "bookmark_remove" | "bookmark_star" | "bookmarks" | "books_movies_and_music" | "border_all" | "border_bottom" | "border_clear" | "border_color" | "border_horizontal" | "border_inner" | "border_left" | "border_outer" | "border_right" | "border_style" | "border_top" | "border_vertical" | "borg" | "bottom_app_bar" | "bottom_drawer" | "bottom_navigation" | "bottom_panel_close" | "bottom_panel_open" | "bottom_right_click" | "bottom_sheets" | "box" | "box_add" | "box_edit" | "boy" | "brand_awareness" | "brand_family" | "branding_watermark" | "breakfast_dining" | "breaking_news" | "breaking_news_alt_1" | "breastfeeding" | "brightness_1" | "brightness_2" | "brightness_3" | "brightness_4" | "brightness_5" | "brightness_6" | "brightness_7" | "brightness_alert" | "brightness_auto" | "brightness_empty" | "brightness_high" | "brightness_low" | "brightness_medium" | "bring_your_own_ip" | "broadcast_on_home" | "broadcast_on_personal" | "broken_image" | "browse" | "browse_activity" | "browse_gallery" | "browser_not_supported" | "browser_updated" | "brunch_dining" | "brush" | "bubble" | "bubble_chart" | "bubbles" | "bug_report" | "build" | "build_circle" | "bungalow" | "burst_mode" | "bus_alert" | "business" | "business_center" | "business_chip" | "business_messages" | "buttons_alt" | "cabin" | "cable" | "cable_car" | "cached" | "cadence" | "cake" | "cake_add" | "calculate" | "calendar_add_on" | "calendar_apps_script" | "calendar_clock" | "calendar_month" | "calendar_today" | "calendar_view_day" | "calendar_view_month" | "calendar_view_week" | "call" | "call_end" | "call_end_alt" | "call_log" | "call_made" | "call_merge" | "call_missed" | "call_missed_outgoing" | "call_quality" | "call_received" | "call_split" | "call_to_action" | "camera" | "camera_alt" | "camera_enhance" | "camera_front" | "camera_indoor" | "camera_outdoor" | "camera_rear" | "camera_roll" | "camera_video" | "cameraswitch" | "campaign" | "camping" | "cancel" | "cancel_presentation" | "cancel_schedule_send" | "candle" | "candlestick_chart" | "captive_portal" | "capture" | "car_crash" | "car_rental" | "car_repair" | "car_tag" | "card_giftcard" | "card_membership" | "card_travel" | "cardio_load" | "cardiology" | "cards" | "cards_star" | "carpenter" | "carry_on_bag" | "carry_on_bag_checked" | "carry_on_bag_inactive" | "carry_on_bag_question" | "cases" | "casino" | "cast" | "cast_connected" | "cast_for_education" | "cast_pause" | "cast_warning" | "castle" | "category" | "category_search" | "celebration" | "cell_merge" | "cell_tower" | "cell_wifi" | "center_focus_strong" | "center_focus_weak" | "chair" | "chair_alt" | "chalet" | "change_circle" | "change_history" | "charger" | "charging_station" | "chart_data" | "chat" | "chat_add_on" | "chat_apps_script" | "chat_bubble" | "chat_bubble_outline" | "chat_error" | "chat_info" | "chat_paste_go" | "chat_paste_go_2" | "check" | "check_box" | "check_box_outline_blank" | "check_circle" | "check_circle_filled" | "check_circle_outline" | "check_in_out" | "check_indeterminate_small" | "check_small" | "checkbook" | "checked_bag" | "checked_bag_question" | "checklist" | "checklist_rtl" | "checkroom" | "cheer" | "chess" | "chess_pawn" | "chevron_backward" | "chevron_forward" | "chevron_left" | "chevron_right" | "child_care" | "child_friendly" | "chip_extraction" | "chips" | "chrome_reader_mode" | "chromecast_2" | "chromecast_device" | "chronic" | "church" | "cinematic_blur" | "circle" | "circle_notifications" | "circles" | "circles_ext" | "clarify" | "class" | "clean_hands" | "cleaning" | "cleaning_bucket" | "cleaning_services" | "clear" | "clear_all" | "clear_day" | "clear_night" | "climate_mini_split" | "clinical_notes" | "clock_arrow_down" | "clock_arrow_up" | "clock_loader_10" | "clock_loader_20" | "clock_loader_40" | "clock_loader_60" | "clock_loader_80" | "clock_loader_90" | "close" | "close_fullscreen" | "close_small" | "closed_caption" | "closed_caption_add" | "closed_caption_disabled" | "closed_caption_off" | "cloud" | "cloud_alert" | "cloud_circle" | "cloud_done" | "cloud_download" | "cloud_off" | "cloud_queue" | "cloud_sync" | "cloud_upload" | "cloudy" | "cloudy_filled" | "cloudy_snowing" | "co2" | "co_present" | "code" | "code_blocks" | "code_off" | "coffee" | "coffee_maker" | "cognition" | "cognition_2" | "collapse_all" | "collapse_content" | "collections" | "collections_bookmark" | "color_lens" | "colorize" | "colors" | "combine_columns" | "comedy_mask" | "comic_bubble" | "comment" | "comment_bank" | "comments_disabled" | "commit" | "communication" | "communities" | "communities_filled" | "commute" | "compare" | "compare_arrows" | "compass_calibration" | "component_exchange" | "compost" | "compress" | "computer" | "concierge" | "conditions" | "confirmation_number" | "congenital" | "connect_without_contact" | "connected_tv" | "connecting_airports" | "construction" | "contact_emergency" | "contact_mail" | "contact_page" | "contact_phone" | "contact_phone_filled" | "contact_support" | "contactless" | "contactless_off" | "contacts" | "contacts_product" | "content_copy" | "content_cut" | "content_paste" | "content_paste_go" | "content_paste_off" | "content_paste_search" | "contextual_token" | "contextual_token_add" | "contract" | "contract_delete" | "contract_edit" | "contrast" | "contrast_circle" | "contrast_rtl_off" | "contrast_square" | "control_camera" | "control_point" | "control_point_duplicate" | "controller_gen" | "conversion_path" | "conversion_path_off" | "convert_to_text" | "conveyor_belt" | "cookie" | "cookie_off" | "cooking" | "cool_to_dry" | "copy_all" | "copyright" | "coronavirus" | "corporate_fare" | "cottage" | "counter_0" | "counter_1" | "counter_2" | "counter_3" | "counter_4" | "counter_5" | "counter_6" | "counter_7" | "counter_8" | "counter_9" | "countertops" | "create" | "create_new_folder" | "credit_card" | "credit_card_clock" | "credit_card_gear" | "credit_card_heart" | "credit_card_off" | "credit_score" | "crib" | "crisis_alert" | "crop" | "crop_16_9" | "crop_3_2" | "crop_5_4" | "crop_7_5" | "crop_9_16" | "crop_din" | "crop_free" | "crop_landscape" | "crop_original" | "crop_portrait" | "crop_rotate" | "crop_square" | "crossword" | "crowdsource" | "cruelty_free" | "css" | "csv" | "currency_bitcoin" | "currency_exchange" | "currency_franc" | "currency_lira" | "currency_pound" | "currency_ruble" | "currency_rupee" | "currency_rupee_circle" | "currency_yen" | "currency_yuan" | "curtains" | "curtains_closed" | "custom_typography" | "cut" | "cycle" | "cyclone" | "dangerous" | "dark_mode" | "dashboard" | "dashboard_2" | "dashboard_customize" | "data_alert" | "data_array" | "data_check" | "data_exploration" | "data_info_alert" | "data_loss_prevention" | "data_object" | "data_saver_off" | "data_saver_on" | "data_table" | "data_thresholding" | "data_usage" | "database" | "database_off" | "database_upload" | "dataset" | "dataset_linked" | "date_range" | "deblur" | "deceased" | "decimal_decrease" | "decimal_increase" | "deck" | "dehaze" | "delete" | "delete_forever" | "delete_history" | "delete_outline" | "delete_sweep" | "delivery_dining" | "delivery_truck_bolt" | "delivery_truck_speed" | "demography" | "density_large" | "density_medium" | "density_small" | "dentistry" | "departure_board" | "deployed_code" | "deployed_code_account" | "deployed_code_alert" | "deployed_code_history" | "deployed_code_update" | "dermatology" | "description" | "deselect" | "design_services" | "desk" | "deskphone" | "desktop_access_disabled" | "desktop_cloud" | "desktop_cloud_stack" | "desktop_landscape" | "desktop_landscape_add" | "desktop_mac" | "desktop_portrait" | "desktop_windows" | "destruction" | "details" | "detection_and_zone" | "detector" | "detector_alarm" | "detector_battery" | "detector_co" | "detector_offline" | "detector_smoke" | "detector_status" | "developer_board" | "developer_board_off" | "developer_guide" | "developer_mode" | "developer_mode_tv" | "device_hub" | "device_reset" | "device_thermostat" | "device_unknown" | "devices" | "devices_fold" | "devices_fold_2" | "devices_off" | "devices_other" | "devices_wearables" | "dew_point" | "diagnosis" | "diagonal_line" | "dialer_sip" | "dialogs" | "dialpad" | "diamond" | "dictionary" | "difference" | "digital_out_of_home" | "digital_wellbeing" | "dining" | "dinner_dining" | "directions" | "directions_alt" | "directions_alt_off" | "directions_bike" | "directions_boat" | "directions_boat_filled" | "directions_bus" | "directions_bus_filled" | "directions_car" | "directions_car_filled" | "directions_off" | "directions_railway" | "directions_railway_2" | "directions_railway_filled" | "directions_run" | "directions_subway" | "directions_subway_filled" | "directions_transit" | "directions_transit_filled" | "directions_walk" | "directory_sync" | "dirty_lens" | "disabled_by_default" | "disabled_visible" | "disc_full" | "discover_tune" | "dishwasher" | "dishwasher_gen" | "display_external_input" | "display_settings" | "distance" | "diversity_1" | "diversity_2" | "diversity_3" | "diversity_4" | "dns" | "do_disturb" | "do_disturb_alt" | "do_disturb_off" | "do_disturb_on" | "do_not_disturb" | "do_not_disturb_alt" | "do_not_disturb_off" | "do_not_disturb_on" | "do_not_disturb_on_total_silence" | "do_not_step" | "do_not_touch" | "dock" | "dock_to_bottom" | "dock_to_left" | "dock_to_right" | "docs" | "docs_add_on" | "docs_apps_script" | "document_scanner" | "domain" | "domain_add" | "domain_disabled" | "domain_verification" | "domain_verification_off" | "domino_mask" | "done" | "done_all" | "done_outline" | "donut_large" | "donut_small" | "door_back" | "door_front" | "door_open" | "door_sensor" | "door_sliding" | "doorbell" | "doorbell_3p" | "doorbell_chime" | "double_arrow" | "downhill_skiing" | "download" | "download_2" | "download_done" | "download_for_offline" | "downloading" | "draft" | "draft_orders" | "drafts" | "drag_click" | "drag_handle" | "drag_indicator" | "drag_pan" | "draw" | "draw_abstract" | "draw_collage" | "drawing_recognition" | "dresser" | "drive_eta" | "drive_export" | "drive_file_move" | "drive_file_move_outline" | "drive_file_move_rtl" | "drive_file_rename_outline" | "drive_folder_upload" | "drive_fusiontable" | "dropdown" | "dry" | "dry_cleaning" | "dual_screen" | "duo" | "dvr" | "dynamic_feed" | "dynamic_form" | "e911_avatar" | "e911_emergency" | "e_mobiledata" | "e_mobiledata_badge" | "earbuds" | "earbuds_battery" | "early_on" | "earthquake" | "east" | "ecg" | "ecg_heart" | "eco" | "eda" | "edgesensor_high" | "edgesensor_low" | "edit" | "edit_arrow_up" | "edit_attributes" | "edit_audio" | "edit_calendar" | "edit_document" | "edit_location" | "edit_location_alt" | "edit_note" | "edit_notifications" | "edit_off" | "edit_road" | "edit_square" | "editor_choice" | "egg" | "egg_alt" | "eject" | "elderly" | "elderly_woman" | "electric_bike" | "electric_bolt" | "electric_car" | "electric_meter" | "electric_moped" | "electric_rickshaw" | "electric_scooter" | "electrical_services" | "elevation" | "elevator" | "email" | "emergency" | "emergency_heat" | "emergency_heat_2" | "emergency_home" | "emergency_recording" | "emergency_share" | "emergency_share_off" | "emoji_emotions" | "emoji_events" | "emoji_flags" | "emoji_food_beverage" | "emoji_language" | "emoji_nature" | "emoji_objects" | "emoji_people" | "emoji_symbols" | "emoji_transportation" | "emoticon" | "empty_dashboard" | "enable" | "encrypted" | "encrypted_add" | "encrypted_add_circle" | "encrypted_minus_circle" | "encrypted_off" | "endocrinology" | "energy" | "energy_program_saving" | "energy_program_time_used" | "energy_savings_leaf" | "engineering" | "enhanced_encryption" | "ent" | "enterprise" | "enterprise_off" | "equal" | "equalizer" | "eraser_size_1" | "eraser_size_2" | "eraser_size_3" | "eraser_size_4" | "eraser_size_5" | "error" | "error_circle_rounded" | "error_med" | "error_outline" | "escalator" | "escalator_warning" | "euro" | "euro_symbol" | "ev_charger" | "ev_mobiledata_badge" | "ev_shadow" | "ev_shadow_add" | "ev_shadow_minus" | "ev_station" | "event" | "event_available" | "event_busy" | "event_list" | "event_note" | "event_repeat" | "event_seat" | "event_upcoming" | "exclamation" | "exercise" | "exit_to_app" | "expand" | "expand_all" | "expand_circle_down" | "expand_circle_right" | "expand_circle_up" | "expand_content" | "expand_less" | "expand_more" | "expansion_panels" | "expension_panels" | "experiment" | "explicit" | "explore" | "explore_nearby" | "explore_off" | "explosion" | "export_notes" | "exposure" | "exposure_neg_1" | "exposure_neg_2" | "exposure_plus_1" | "exposure_plus_2" | "exposure_zero" | "extension" | "extension_off" | "eye_tracking" | "eyeglasses" | "face" | "face_2" | "face_3" | "face_4" | "face_5" | "face_6" | "face_down" | "face_left" | "face_nod" | "face_retouching_natural" | "face_retouching_off" | "face_right" | "face_shake" | "face_unlock" | "face_up" | "fact_check" | "factory" | "falling" | "familiar_face_and_zone" | "family_history" | "family_home" | "family_link" | "family_restroom" | "family_star" | "farsight_digital" | "fast_forward" | "fast_rewind" | "fastfood" | "faucet" | "favorite" | "favorite_border" | "fax" | "feature_search" | "featured_play_list" | "featured_seasonal_and_gifts" | "featured_video" | "feed" | "feedback" | "female" | "femur" | "femur_alt" | "fence" | "fertile" | "festival" | "fiber_dvr" | "fiber_manual_record" | "fiber_new" | "fiber_pin" | "fiber_smart_record" | "file_copy" | "file_copy_off" | "file_download" | "file_download_done" | "file_download_off" | "file_export" | "file_json" | "file_map" | "file_map_stack" | "file_open" | "file_png" | "file_present" | "file_save" | "file_save_off" | "file_upload" | "file_upload_off" | "files" | "filter" | "filter_1" | "filter_2" | "filter_3" | "filter_4" | "filter_5" | "filter_6" | "filter_7" | "filter_8" | "filter_9" | "filter_9_plus" | "filter_alt" | "filter_alt_off" | "filter_arrow_right" | "filter_b_and_w" | "filter_center_focus" | "filter_drama" | "filter_frames" | "filter_hdr" | "filter_list" | "filter_list_alt" | "filter_list_off" | "filter_none" | "filter_retrolux" | "filter_tilt_shift" | "filter_vintage" | "finance" | "finance_chip" | "finance_mode" | "find_in_page" | "find_replace" | "fingerprint" | "fingerprint_off" | "fire_extinguisher" | "fire_hydrant" | "fire_truck" | "fireplace" | "first_page" | "fit_page" | "fit_page_height" | "fit_screen" | "fit_width" | "fitness_center" | "fitness_tracker" | "flag" | "flag_2" | "flag_check" | "flag_circle" | "flag_filled" | "flaky" | "flare" | "flash_auto" | "flash_off" | "flash_on" | "flashlight_off" | "flashlight_on" | "flatware" | "flex_direction" | "flex_no_wrap" | "flex_wrap" | "flight" | "flight_class" | "flight_land" | "flight_takeoff" | "flights_and_hotels" | "flightsmode" | "flip" | "flip_camera_android" | "flip_camera_ios" | "flip_to_back" | "flip_to_front" | "float_landscape_2" | "float_portrait_2" | "flood" | "floor" | "floor_lamp" | "flourescent" | "flowchart" | "flowsheet" | "fluid" | "fluid_balance" | "fluid_med" | "fluorescent" | "flutter" | "flutter_dash" | "flyover" | "fmd_bad" | "fmd_good" | "foggy" | "folded_hands" | "folder" | "folder_check" | "folder_check_2" | "folder_code" | "folder_copy" | "folder_data" | "folder_delete" | "folder_eye" | "folder_limited" | "folder_managed" | "folder_match" | "folder_off" | "folder_open" | "folder_shared" | "folder_special" | "folder_supervised" | "folder_zip" | "follow_the_signs" | "font_download" | "font_download_off" | "food_bank" | "foot_bones" | "footprint" | "for_you" | "forest" | "fork_left" | "fork_right" | "fork_spoon" | "forklift" | "format_align_center" | "format_align_justify" | "format_align_left" | "format_align_right" | "format_bold" | "format_clear" | "format_color_fill" | "format_color_reset" | "format_color_text" | "format_h1" | "format_h2" | "format_h3" | "format_h4" | "format_h5" | "format_h6" | "format_image_left" | "format_image_right" | "format_indent_decrease" | "format_indent_increase" | "format_ink_highlighter" | "format_italic" | "format_letter_spacing" | "format_letter_spacing_2" | "format_letter_spacing_standard" | "format_letter_spacing_wide" | "format_letter_spacing_wider" | "format_line_spacing" | "format_list_bulleted" | "format_list_bulleted_add" | "format_list_numbered" | "format_list_numbered_rtl" | "format_overline" | "format_paint" | "format_paragraph" | "format_quote" | "format_quote_off" | "format_shapes" | "format_size" | "format_strikethrough" | "format_text_clip" | "format_text_overflow" | "format_text_wrap" | "format_textdirection_l_to_r" | "format_textdirection_r_to_l" | "format_textdirection_vertical" | "format_underlined" | "format_underlined_squiggle" | "forms_add_on" | "forms_apps_script" | "fort" | "forum" | "forward" | "forward_10" | "forward_30" | "forward_5" | "forward_circle" | "forward_media" | "forward_to_inbox" | "foundation" | "frame_inspect" | "frame_person" | "frame_person_mic" | "frame_person_off" | "frame_reload" | "frame_source" | "free_breakfast" | "free_cancellation" | "front_hand" | "front_loader" | "full_coverage" | "full_hd" | "full_stacked_bar_chart" | "fullscreen" | "fullscreen_exit" | "fullscreen_portrait" | "function" | "functions" | "funicular" | "g_mobiledata" | "g_mobiledata_badge" | "g_translate" | "gallery_thumbnail" | "gamepad" | "games" | "garage" | "garage_door" | "garage_home" | "garden_cart" | "gas_meter" | "gastroenterology" | "gate" | "gavel" | "general_device" | "generating_tokens" | "genetics" | "genres" | "gesture" | "gesture_select" | "get_app" | "gif" | "gif_2" | "gif_box" | "girl" | "gite" | "glass_cup" | "globe" | "globe_asia" | "globe_book" | "globe_uk" | "glucose" | "glyphs" | "go_to_line" | "golf_course" | "gondola_lift" | "google_home_devices" | "google_plus_reshare" | "google_tv_remote" | "google_wifi" | "gpp_bad" | "gpp_good" | "gpp_maybe" | "gps_fixed" | "gps_not_fixed" | "gps_off" | "grade" | "gradient" | "grading" | "grain" | "graph_1" | "graph_2" | "graph_3" | "graph_4" | "graph_5" | "graph_6" | "graphic_eq" | "grass" | "grid_3x3" | "grid_3x3_off" | "grid_4x4" | "grid_goldenratio" | "grid_guides" | "grid_off" | "grid_on" | "grid_view" | "grocery" | "group" | "group_add" | "group_off" | "group_remove" | "group_search" | "group_work" | "grouped_bar_chart" | "groups" | "groups_2" | "groups_3" | "guardian" | "gynecology" | "h_mobiledata" | "h_mobiledata_badge" | "h_plus_mobiledata" | "h_plus_mobiledata_badge" | "hail" | "hallway" | "hand_bones" | "hand_gesture" | "hand_gesture_off" | "handheld_controller" | "handshake" | "handwriting_recognition" | "handyman" | "hangout_video" | "hangout_video_off" | "hard_disk" | "hard_drive" | "hard_drive_2" | "hardware" | "hd" | "hdr_auto" | "hdr_auto_select" | "hdr_enhanced_select" | "hdr_off" | "hdr_off_select" | "hdr_on" | "hdr_on_select" | "hdr_plus" | "hdr_plus_off" | "hdr_strong" | "hdr_weak" | "head_mounted_device" | "headphones" | "headphones_battery" | "headset" | "headset_mic" | "headset_off" | "healing" | "health_and_beauty" | "health_and_safety" | "health_metrics" | "heap_snapshot_large" | "heap_snapshot_multiple" | "heap_snapshot_thumbnail" | "hearing" | "hearing_aid" | "hearing_aid_disabled" | "hearing_disabled" | "heart_broken" | "heart_check" | "heart_minus" | "heart_plus" | "heat" | "heat_pump" | "heat_pump_balance" | "height" | "helicopter" | "help" | "help_center" | "help_clinic" | "help_outline" | "hematology" | "hevc" | "hexagon" | "hide" | "hide_image" | "hide_source" | "high_density" | "high_quality" | "high_res" | "highlight" | "highlight_alt" | "highlight_keyboard_focus" | "highlight_mouse_cursor" | "highlight_off" | "highlight_text_cursor" | "highlighter_size_1" | "highlighter_size_2" | "highlighter_size_3" | "highlighter_size_4" | "highlighter_size_5" | "hiking" | "history" | "history_2" | "history_edu" | "history_off" | "history_toggle_off" | "hive" | "hls" | "hls_off" | "holiday_village" | "home" | "home_and_garden" | "home_app_logo" | "home_filled" | "home_health" | "home_improvement_and_tools" | "home_iot_device" | "home_max" | "home_max_dots" | "home_mini" | "home_pin" | "home_repair_service" | "home_speaker" | "home_storage" | "home_work" | "horizontal_distribute" | "horizontal_rule" | "horizontal_split" | "host" | "hot_tub" | "hotel" | "hotel_class" | "hourglass" | "hourglass_bottom" | "hourglass_disabled" | "hourglass_empty" | "hourglass_full" | "hourglass_top" | "house" | "house_siding" | "house_with_shield" | "houseboat" | "household_supplies" | "hov" | "how_to_reg" | "how_to_vote" | "hr_resting" | "html" | "http" | "https" | "hub" | "humerus" | "humerus_alt" | "humidity_high" | "humidity_indoor" | "humidity_low" | "humidity_mid" | "humidity_percentage" | "hvac" | "ice_skating" | "icecream" | "id_card" | "identity_aware_proxy" | "identity_platform" | "ifl" | "iframe" | "iframe_off" | "image" | "image_aspect_ratio" | "image_not_supported" | "image_search" | "imagesearch_roller" | "imagesmode" | "immunology" | "import_contacts" | "import_export" | "important_devices" | "in_home_mode" | "inactive_order" | "inbox" | "inbox_customize" | "inbox_text" | "incomplete_circle" | "indeterminate_check_box" | "indeterminate_question_box" | "info" | "info_i" | "infrared" | "ink_eraser" | "ink_eraser_off" | "ink_highlighter" | "ink_highlighter_move" | "ink_marker" | "ink_pen" | "ink_selection" | "inpatient" | "input" | "input_circle" | "insert_chart" | "insert_chart_filled" | "insert_chart_outlined" | "insert_comment" | "insert_drive_file" | "insert_emoticon" | "insert_invitation" | "insert_link" | "insert_page_break" | "insert_photo" | "insert_text" | "insights" | "install_desktop" | "install_mobile" | "instant_mix" | "integration_instructions" | "interactive_space" | "interests" | "interpreter_mode" | "inventory" | "inventory_2" | "invert_colors" | "invert_colors_off" | "ios" | "ios_share" | "iron" | "iso" | "jamboard_kiosk" | "javascript" | "join" | "join_full" | "join_inner" | "join_left" | "join_right" | "joystick" | "jump_to_element" | "kayaking" | "kebab_dining" | "keep" | "keep_off" | "keep_pin" | "keep_public" | "kettle" | "key" | "key_off" | "key_vertical" | "key_visualizer" | "keyboard" | "keyboard_alt" | "keyboard_arrow_down" | "keyboard_arrow_left" | "keyboard_arrow_right" | "keyboard_arrow_up" | "keyboard_backspace" | "keyboard_capslock" | "keyboard_capslock_badge" | "keyboard_command_key" | "keyboard_control_key" | "keyboard_double_arrow_down" | "keyboard_double_arrow_left" | "keyboard_double_arrow_right" | "keyboard_double_arrow_up" | "keyboard_external_input" | "keyboard_full" | "keyboard_hide" | "keyboard_keys" | "keyboard_lock" | "keyboard_lock_off" | "keyboard_off" | "keyboard_onscreen" | "keyboard_option_key" | "keyboard_previous_language" | "keyboard_return" | "keyboard_tab" | "keyboard_tab_rtl" | "keyboard_voice" | "kid_star" | "king_bed" | "kitchen" | "kitesurfing" | "lab_panel" | "lab_profile" | "lab_research" | "label" | "label_important" | "label_important_outline" | "label_off" | "label_outline" | "labs" | "lan" | "landscape" | "landscape_2" | "landscape_2_off" | "landslide" | "language" | "language_chinese_array" | "language_chinese_cangjie" | "language_chinese_dayi" | "language_chinese_pinyin" | "language_chinese_quick" | "language_chinese_wubi" | "language_french" | "language_gb_english" | "language_international" | "language_japanese_kana" | "language_korean_latin" | "language_pinyin" | "language_spanish" | "language_us" | "language_us_colemak" | "language_us_dvorak" | "laps" | "laptop" | "laptop_car" | "laptop_chromebook" | "laptop_mac" | "laptop_windows" | "lasso_select" | "last_page" | "launch" | "laundry" | "layers" | "layers_clear" | "lda" | "leaderboard" | "leak_add" | "leak_remove" | "left_click" | "left_panel_close" | "left_panel_open" | "legend_toggle" | "lens" | "lens_blur" | "letter_switch" | "library_add" | "library_add_check" | "library_books" | "library_music" | "license" | "lift_to_talk" | "light" | "light_group" | "light_mode" | "light_off" | "lightbulb" | "lightbulb_2" | "lightbulb_circle" | "lightbulb_outline" | "lightning_stand" | "line_axis" | "line_curve" | "line_end" | "line_end_arrow" | "line_end_arrow_notch" | "line_end_circle" | "line_end_diamond" | "line_end_square" | "line_start" | "line_start_arrow" | "line_start_arrow_notch" | "line_start_circle" | "line_start_diamond" | "line_start_square" | "line_style" | "line_weight" | "linear_scale" | "link" | "link_off" | "linked_camera" | "linked_services" | "liquor" | "list" | "list_alt" | "list_alt_add" | "list_alt_check" | "lists" | "live_help" | "live_tv" | "living" | "local_activity" | "local_airport" | "local_atm" | "local_bar" | "local_cafe" | "local_car_wash" | "local_convenience_store" | "local_dining" | "local_drink" | "local_fire_department" | "local_florist" | "local_gas_station" | "local_grocery_store" | "local_hospital" | "local_hotel" | "local_laundry_service" | "local_library" | "local_mall" | "local_movies" | "local_offer" | "local_parking" | "local_pharmacy" | "local_phone" | "local_pizza" | "local_play" | "local_police" | "local_post_office" | "local_printshop" | "local_see" | "local_shipping" | "local_taxi" | "location_automation" | "location_away" | "location_chip" | "location_city" | "location_disabled" | "location_home" | "location_off" | "location_on" | "location_pin" | "location_searching" | "locator_tag" | "lock" | "lock_clock" | "lock_open" | "lock_open_right" | "lock_outline" | "lock_person" | "lock_reset" | "login" | "logo_dev" | "logout" | "looks" | "looks_3" | "looks_4" | "looks_5" | "looks_6" | "looks_one" | "looks_two" | "loop" | "loupe" | "low_density" | "low_priority" | "lowercase" | "loyalty" | "lte_mobiledata" | "lte_mobiledata_badge" | "lte_plus_mobiledata" | "lte_plus_mobiledata_badge" | "luggage" | "lunch_dining" | "lyrics" | "macro_auto" | "macro_off" | "magic_button" | "magic_exchange" | "magic_tether" | "magnification_large" | "magnification_small" | "magnify_docked" | "magnify_fullscreen" | "mail" | "mail_lock" | "mail_off" | "mail_outline" | "male" | "man" | "man_2" | "man_3" | "man_4" | "manage_accounts" | "manage_history" | "manage_search" | "manga" | "manufacturing" | "map" | "map_search" | "maps_home_work" | "maps_ugc" | "margin" | "mark_as_unread" | "mark_chat_read" | "mark_chat_unread" | "mark_email_read" | "mark_email_unread" | "mark_unread_chat_alt" | "markdown" | "markdown_copy" | "markdown_paste" | "markunread" | "markunread_mailbox" | "masked_transitions" | "masked_transitions_add" | "masks" | "match_case" | "match_word" | "matter" | "maximize" | "measuring_tape" | "media_bluetooth_off" | "media_bluetooth_on" | "media_link" | "media_output" | "media_output_off" | "mediation" | "medical_information" | "medical_mask" | "medical_services" | "medication" | "medication_liquid" | "meeting_room" | "memory" | "memory_alt" | "menstrual_health" | "menu" | "menu_book" | "menu_open" | "merge" | "merge_type" | "message" | "metabolism" | "metro" | "mfg_nest_yale_lock" | "mic" | "mic_alert" | "mic_double" | "mic_external_off" | "mic_external_on" | "mic_none" | "mic_off" | "microbiology" | "microwave" | "microwave_gen" | "military_tech" | "mimo" | "mimo_disconnect" | "mindfulness" | "minimize" | "minor_crash" | "mintmark" | "missed_video_call" | "missed_video_call_filled" | "missing_controller" | "mist" | "mitre" | "mixture_med" | "mms" | "mobile_friendly" | "mobile_off" | "mobile_screen_share" | "mobiledata_off" | "mode" | "mode_comment" | "mode_cool" | "mode_cool_off" | "mode_dual" | "mode_edit" | "mode_edit_outline" | "mode_fan" | "mode_fan_off" | "mode_heat" | "mode_heat_cool" | "mode_heat_off" | "mode_night" | "mode_of_travel" | "mode_off_on" | "mode_standby" | "model_training" | "modeling" | "monetization_on" | "money" | "money_bag" | "money_off" | "money_off_csred" | "monitor" | "monitor_heart" | "monitor_weight" | "monitor_weight_gain" | "monitor_weight_loss" | "monitoring" | "monochrome_photos" | "monorail" | "mood" | "mood_bad" | "mop" | "moped" | "more" | "more_down" | "more_horiz" | "more_time" | "more_up" | "more_vert" | "mosque" | "motion_blur" | "motion_mode" | "motion_photos_auto" | "motion_photos_off" | "motion_photos_on" | "motion_photos_pause" | "motion_photos_paused" | "motion_play" | "motion_sensor_active" | "motion_sensor_alert" | "motion_sensor_idle" | "motion_sensor_urgent" | "motorcycle" | "mountain_flag" | "mouse" | "mouse_lock" | "mouse_lock_off" | "move" | "move_down" | "move_group" | "move_item" | "move_location" | "move_selection_down" | "move_selection_left" | "move_selection_right" | "move_selection_up" | "move_to_inbox" | "move_up" | "moved_location" | "movie" | "movie_creation" | "movie_edit" | "movie_filter" | "movie_info" | "movie_off" | "moving" | "moving_beds" | "moving_ministry" | "mp" | "multicooker" | "multiline_chart" | "multimodal_hand_eye" | "multiple_airports" | "multiple_stop" | "museum" | "music_cast" | "music_note" | "music_note_add" | "music_off" | "music_video" | "my_location" | "mystery" | "nat" | "nature" | "nature_people" | "navigate_before" | "navigate_next" | "navigation" | "near_me" | "near_me_disabled" | "nearby" | "nearby_error" | "nearby_off" | "nephrology" | "nest_audio" | "nest_cam_floodlight" | "nest_cam_indoor" | "nest_cam_iq" | "nest_cam_iq_outdoor" | "nest_cam_magnet_mount" | "nest_cam_outdoor" | "nest_cam_stand" | "nest_cam_wall_mount" | "nest_cam_wired_stand" | "nest_clock_farsight_analog" | "nest_clock_farsight_digital" | "nest_connect" | "nest_detect" | "nest_display" | "nest_display_max" | "nest_doorbell_visitor" | "nest_eco_leaf" | "nest_farsight_weather" | "nest_found_savings" | "nest_gale_wifi" | "nest_heat_link_e" | "nest_heat_link_gen_3" | "nest_hello_doorbell" | "nest_locator_tag" | "nest_mini" | "nest_multi_room" | "nest_protect" | "nest_remote" | "nest_remote_comfort_sensor" | "nest_secure_alarm" | "nest_sunblock" | "nest_tag" | "nest_thermostat" | "nest_thermostat_e_eu" | "nest_thermostat_gen_3" | "nest_thermostat_sensor" | "nest_thermostat_sensor_eu" | "nest_thermostat_zirconium_eu" | "nest_true_radiant" | "nest_wake_on_approach" | "nest_wake_on_press" | "nest_wifi_gale" | "nest_wifi_mistral" | "nest_wifi_point" | "nest_wifi_point_vento" | "nest_wifi_pro" | "nest_wifi_pro_2" | "nest_wifi_router" | "network_cell" | "network_check" | "network_intelligence" | "network_intelligence_history" | "network_intelligence_update" | "network_locked" | "network_manage" | "network_node" | "network_ping" | "network_wifi" | "network_wifi_1_bar" | "network_wifi_1_bar_locked" | "network_wifi_2_bar" | "network_wifi_2_bar_locked" | "network_wifi_3_bar" | "network_wifi_3_bar_locked" | "network_wifi_locked" | "neurology" | "new_label" | "new_releases" | "new_window" | "news" | "newsmode" | "newspaper" | "newsstand" | "next_plan" | "next_week" | "nfc" | "night_shelter" | "night_sight_auto" | "night_sight_auto_off" | "night_sight_max" | "nightlife" | "nightlight" | "nightlight_round" | "nights_stay" | "no_accounts" | "no_adult_content" | "no_backpack" | "no_crash" | "no_drinks" | "no_encryption" | "no_encryption_gmailerrorred" | "no_flash" | "no_food" | "no_luggage" | "no_meals" | "no_meeting_room" | "no_photography" | "no_sim" | "no_sound" | "no_stroller" | "no_transfer" | "noise_aware" | "noise_control_off" | "noise_control_on" | "nordic_walking" | "north" | "north_east" | "north_west" | "not_accessible" | "not_accessible_forward" | "not_interested" | "not_listed_location" | "not_started" | "note" | "note_add" | "note_alt" | "note_stack" | "note_stack_add" | "notes" | "notification_add" | "notification_important" | "notification_multiple" | "notifications" | "notifications_active" | "notifications_none" | "notifications_off" | "notifications_paused" | "notifications_unread" | "numbers" | "nutrition" | "ods" | "odt" | "offline_bolt" | "offline_pin" | "offline_pin_off" | "offline_share" | "oil_barrel" | "on_device_training" | "on_hub_device" | "oncology" | "ondemand_video" | "online_prediction" | "onsen" | "opacity" | "open_in_browser" | "open_in_full" | "open_in_new" | "open_in_new_down" | "open_in_new_off" | "open_in_phone" | "open_jam" | "open_run" | "open_with" | "ophthalmology" | "oral_disease" | "orbit" | "order_approve" | "order_play" | "orders" | "orthopedics" | "other_admission" | "other_houses" | "outbound" | "outbox" | "outbox_alt" | "outdoor_garden" | "outdoor_grill" | "outgoing_mail" | "outlet" | "outlined_flag" | "outpatient" | "outpatient_med" | "output" | "output_circle" | "oven" | "oven_gen" | "overview" | "overview_key" | "owl" | "oxygen_saturation" | "p2p" | "pace" | "pacemaker" | "package" | "package_2" | "padding" | "page_control" | "page_info" | "pageless" | "pages" | "pageview" | "paid" | "palette" | "pallet" | "pan_tool" | "pan_tool_alt" | "pan_zoom" | "panorama" | "panorama_fish_eye" | "panorama_horizontal" | "panorama_photosphere" | "panorama_vertical" | "panorama_wide_angle" | "paragliding" | "park" | "partly_cloudy_day" | "partly_cloudy_night" | "partner_exchange" | "partner_reports" | "party_mode" | "passkey" | "password" | "password_2" | "password_2_off" | "patient_list" | "pattern" | "pause" | "pause_circle" | "pause_circle_filled" | "pause_circle_outline" | "pause_presentation" | "payment" | "payments" | "pedal_bike" | "pediatrics" | "pen_size_1" | "pen_size_2" | "pen_size_3" | "pen_size_4" | "pen_size_5" | "pending" | "pending_actions" | "pentagon" | "people" | "people_alt" | "people_outline" | "percent" | "performance_max" | "pergola" | "perm_camera_mic" | "perm_contact_calendar" | "perm_data_setting" | "perm_device_information" | "perm_identity" | "perm_media" | "perm_phone_msg" | "perm_scan_wifi" | "person" | "person_2" | "person_3" | "person_4" | "person_add" | "person_add_alt" | "person_add_disabled" | "person_alert" | "person_apron" | "person_book" | "person_cancel" | "person_celebrate" | "person_check" | "person_edit" | "person_filled" | "person_off" | "person_outline" | "person_pin" | "person_pin_circle" | "person_play" | "person_raised_hand" | "person_remove" | "person_search" | "personal_bag" | "personal_bag_off" | "personal_bag_question" | "personal_injury" | "personal_places" | "personal_video" | "pest_control" | "pest_control_rodent" | "pet_supplies" | "pets" | "phishing" | "phone" | "phone_alt" | "phone_android" | "phone_bluetooth_speaker" | "phone_callback" | "phone_disabled" | "phone_enabled" | "phone_forwarded" | "phone_in_talk" | "phone_iphone" | "phone_locked" | "phone_missed" | "phone_paused" | "phonelink" | "phonelink_erase" | "phonelink_lock" | "phonelink_off" | "phonelink_ring" | "phonelink_ring_off" | "phonelink_setup" | "photo" | "photo_album" | "photo_auto_merge" | "photo_camera" | "photo_camera_back" | "photo_camera_front" | "photo_filter" | "photo_frame" | "photo_library" | "photo_prints" | "photo_size_select_actual" | "photo_size_select_large" | "photo_size_select_small" | "php" | "physical_therapy" | "piano" | "piano_off" | "picture_as_pdf" | "picture_in_picture" | "picture_in_picture_alt" | "picture_in_picture_center" | "picture_in_picture_large" | "picture_in_picture_medium" | "picture_in_picture_mobile" | "picture_in_picture_off" | "picture_in_picture_small" | "pie_chart" | "pie_chart_filled" | "pie_chart_outline" | "pie_chart_outlined" | "pill" | "pill_off" | "pin" | "pin_drop" | "pin_end" | "pin_invoke" | "pinboard" | "pinboard_unread" | "pinch" | "pinch_zoom_in" | "pinch_zoom_out" | "pip" | "pip_exit" | "pivot_table_chart" | "place" | "place_item" | "plagiarism" | "planet" | "planner_banner_ad_pt" | "planner_review" | "play_arrow" | "play_circle" | "play_disabled" | "play_for_work" | "play_lesson" | "play_music" | "play_pause" | "play_shapes" | "playing_cards" | "playlist_add" | "playlist_add_check" | "playlist_add_check_circle" | "playlist_add_circle" | "playlist_play" | "playlist_remove" | "plumbing" | "plus_one" | "podcasts" | "podiatry" | "podium" | "point_of_sale" | "point_scan" | "poker_chip" | "policy" | "policy_alert" | "poll" | "polyline" | "polymer" | "pool" | "portable_wifi_off" | "portrait" | "position_bottom_left" | "position_bottom_right" | "position_top_right" | "post" | "post_add" | "potted_plant" | "power" | "power_input" | "power_off" | "power_rounded" | "power_settings_circle" | "power_settings_new" | "prayer_times" | "precision_manufacturing" | "pregnancy" | "pregnant_woman" | "preliminary" | "prescriptions" | "present_to_all" | "preview" | "preview_off" | "price_change" | "price_check" | "print" | "print_add" | "print_connect" | "print_disabled" | "print_error" | "print_lock" | "priority" | "priority_high" | "privacy" | "privacy_tip" | "private_connectivity" | "problem" | "procedure" | "process_chart" | "production_quantity_limits" | "productivity" | "progress_activity" | "prompt_suggestion" | "propane" | "propane_tank" | "psychiatry" | "psychology" | "psychology_alt" | "public" | "public_off" | "publish" | "published_with_changes" | "pulmonology" | "pulse_alert" | "punch_clock" | "push_pin" | "qr_code" | "qr_code_2" | "qr_code_2_add" | "qr_code_scanner" | "query_builder" | "query_stats" | "question_answer" | "question_exchange" | "question_mark" | "queue" | "queue_music" | "queue_play_next" | "quick_phrases" | "quick_reference" | "quick_reference_all" | "quick_reorder" | "quickreply" | "quiet_time" | "quiet_time_active" | "quiz" | "r_mobiledata" | "radar" | "radio" | "radio_button_checked" | "radio_button_partial" | "radio_button_unchecked" | "radiology" | "railway_alert" | "railway_alert_2" | "rainy" | "rainy_heavy" | "rainy_light" | "rainy_snow" | "ramen_dining" | "ramp_left" | "ramp_right" | "range_hood" | "rate_review" | "rate_review_rtl" | "raven" | "raw_off" | "raw_on" | "read_more" | "readiness_score" | "real_estate_agent" | "rear_camera" | "rebase" | "rebase_edit" | "receipt" | "receipt_long" | "receipt_long_off" | "recent_actors" | "recent_patient" | "recenter" | "recommend" | "record_voice_over" | "rectangle" | "recycling" | "redeem" | "redo" | "reduce_capacity" | "refresh" | "regular_expression" | "relax" | "release_alert" | "remember_me" | "reminder" | "reminders_alt" | "remote_gen" | "remove" | "remove_circle" | "remove_circle_outline" | "remove_done" | "remove_from_queue" | "remove_moderator" | "remove_red_eye" | "remove_road" | "remove_selection" | "remove_shopping_cart" | "reopen_window" | "reorder" | "repartition" | "repeat" | "repeat_on" | "repeat_one" | "repeat_one_on" | "replace_audio" | "replace_image" | "replace_video" | "replay" | "replay_10" | "replay_30" | "replay_5" | "replay_circle_filled" | "reply" | "reply_all" | "report" | "report_gmailerrorred" | "report_off" | "report_problem" | "request_page" | "request_quote" | "reset_brightness" | "reset_focus" | "reset_image" | "reset_iso" | "reset_settings" | "reset_shadow" | "reset_shutter_speed" | "reset_tv" | "reset_white_balance" | "reset_wrench" | "resize" | "respiratory_rate" | "responsive_layout" | "restart_alt" | "restaurant" | "restaurant_menu" | "restore" | "restore_from_trash" | "restore_page" | "resume" | "reviews" | "rewarded_ads" | "rheumatology" | "rib_cage" | "rice_bowl" | "right_click" | "right_panel_close" | "right_panel_open" | "ring_volume" | "ring_volume_filled" | "ripples" | "road" | "robot" | "robot_2" | "rocket" | "rocket_launch" | "roller_shades" | "roller_shades_closed" | "roller_skating" | "roofing" | "room" | "room_preferences" | "room_service" | "rotate_90_degrees_ccw" | "rotate_90_degrees_cw" | "rotate_auto" | "rotate_left" | "rotate_right" | "roundabout_left" | "roundabout_right" | "rounded_corner" | "route" | "router" | "routine" | "rowing" | "rss_feed" | "rsvp" | "rtt" | "rubric" | "rule" | "rule_folder" | "rule_settings" | "run_circle" | "running_with_errors" | "rv_hookup" | "safety_check" | "safety_check_off" | "safety_divider" | "sailing" | "salinity" | "sanitizer" | "satellite" | "satellite_alt" | "sauna" | "save" | "save_alt" | "save_as" | "save_clock" | "saved_search" | "savings" | "scale" | "scan" | "scan_delete" | "scanner" | "scatter_plot" | "scene" | "schedule" | "schedule_send" | "schema" | "school" | "science" | "science_off" | "scooter" | "score" | "scoreboard" | "screen_lock_landscape" | "screen_lock_portrait" | "screen_lock_rotation" | "screen_record" | "screen_rotation" | "screen_rotation_alt" | "screen_rotation_up" | "screen_search_desktop" | "screen_share" | "screenshot" | "screenshot_frame" | "screenshot_keyboard" | "screenshot_monitor" | "screenshot_region" | "screenshot_tablet" | "script" | "scrollable_header" | "scuba_diving" | "sd" | "sd_card" | "sd_card_alert" | "sd_storage" | "sdk" | "search" | "search_activity" | "search_check" | "search_check_2" | "search_hands_free" | "search_insights" | "search_off" | "security" | "security_key" | "security_update" | "security_update_good" | "security_update_warning" | "segment" | "select" | "select_all" | "select_check_box" | "select_to_speak" | "select_window" | "select_window_2" | "select_window_off" | "self_care" | "self_improvement" | "sell" | "send" | "send_and_archive" | "send_money" | "send_time_extension" | "send_to_mobile" | "sensor_door" | "sensor_occupied" | "sensor_window" | "sensors" | "sensors_krx" | "sensors_krx_off" | "sensors_off" | "sentiment_calm" | "sentiment_content" | "sentiment_dissatisfied" | "sentiment_excited" | "sentiment_extremely_dissatisfied" | "sentiment_frustrated" | "sentiment_neutral" | "sentiment_sad" | "sentiment_satisfied" | "sentiment_satisfied_alt" | "sentiment_stressed" | "sentiment_very_dissatisfied" | "sentiment_very_satisfied" | "sentiment_worried" | "serif" | "server_person" | "service_toolbox" | "set_meal" | "settings" | "settings_accessibility" | "settings_account_box" | "settings_alert" | "settings_applications" | "settings_b_roll" | "settings_backup_restore" | "settings_bluetooth" | "settings_brightness" | "settings_cell" | "settings_cinematic_blur" | "settings_ethernet" | "settings_heart" | "settings_input_antenna" | "settings_input_component" | "settings_input_composite" | "settings_input_hdmi" | "settings_input_svideo" | "settings_motion_mode" | "settings_night_sight" | "settings_overscan" | "settings_panorama" | "settings_phone" | "settings_photo_camera" | "settings_power" | "settings_remote" | "settings_slow_motion" | "settings_suggest" | "settings_system_daydream" | "settings_timelapse" | "settings_video_camera" | "settings_voice" | "settop_component" | "severe_cold" | "shadow" | "shadow_add" | "shadow_minus" | "shape_line" | "shape_recognition" | "shapes" | "share" | "share_eta" | "share_location" | "share_off" | "share_reviews" | "share_windows" | "sheets_rtl" | "shelf_auto_hide" | "shelf_position" | "shelves" | "shield" | "shield_lock" | "shield_locked" | "shield_moon" | "shield_person" | "shield_question" | "shield_with_heart" | "shield_with_house" | "shift" | "shift_lock" | "shift_lock_off" | "shop" | "shop_2" | "shop_two" | "shopping_bag" | "shopping_bag_speed" | "shopping_basket" | "shopping_cart" | "shopping_cart_checkout" | "shopping_cart_off" | "shoppingmode" | "short_stay" | "short_text" | "shortcut" | "show_chart" | "shower" | "shuffle" | "shuffle_on" | "shutter_speed" | "shutter_speed_add" | "shutter_speed_minus" | "sick" | "side_navigation" | "sign_language" | "signal_cellular_0_bar" | "signal_cellular_1_bar" | "signal_cellular_2_bar" | "signal_cellular_3_bar" | "signal_cellular_4_bar" | "signal_cellular_add" | "signal_cellular_alt" | "signal_cellular_alt_1_bar" | "signal_cellular_alt_2_bar" | "signal_cellular_connected_no_internet_0_bar" | "signal_cellular_connected_no_internet_4_bar" | "signal_cellular_no_sim" | "signal_cellular_nodata" | "signal_cellular_null" | "signal_cellular_off" | "signal_cellular_pause" | "signal_disconnected" | "signal_wifi_0_bar" | "signal_wifi_4_bar" | "signal_wifi_4_bar_lock" | "signal_wifi_bad" | "signal_wifi_connected_no_internet_4" | "signal_wifi_off" | "signal_wifi_statusbar_4_bar" | "signal_wifi_statusbar_not_connected" | "signal_wifi_statusbar_null" | "signature" | "signpost" | "sim_card" | "sim_card_alert" | "sim_card_download" | "simulation" | "single_bed" | "sip" | "siren" | "siren_check" | "siren_open" | "siren_question" | "skateboarding" | "skeleton" | "skillet" | "skillet_cooktop" | "skip_next" | "skip_previous" | "skull" | "slab_serif" | "sledding" | "sleep" | "sleep_score" | "slide_library" | "sliders" | "slideshow" | "slow_motion_video" | "smart_button" | "smart_card_reader" | "smart_card_reader_off" | "smart_display" | "smart_outlet" | "smart_screen" | "smart_toy" | "smartphone" | "smartphone_camera" | "smb_share" | "smoke_free" | "smoking_rooms" | "sms" | "sms_failed" | "snippet_folder" | "snooze" | "snowboarding" | "snowing" | "snowing_heavy" | "snowmobile" | "snowshoeing" | "soap" | "social_distance" | "social_leaderboard" | "solar_power" | "sort" | "sort_by_alpha" | "sos" | "sound_detection_dog_barking" | "sound_detection_glass_break" | "sound_detection_loud_sound" | "sound_sampler" | "soup_kitchen" | "source" | "source_environment" | "source_notes" | "south" | "south_america" | "south_east" | "south_west" | "spa" | "space_bar" | "space_dashboard" | "spatial_audio" | "spatial_audio_off" | "spatial_speaker" | "spatial_tracking" | "speaker" | "speaker_group" | "speaker_notes" | "speaker_notes_off" | "speaker_phone" | "special_character" | "specific_gravity" | "speech_to_text" | "speed" | "speed_0_25" | "speed_0_2x" | "speed_0_5" | "speed_0_5x" | "speed_0_75" | "speed_0_7x" | "speed_1_2" | "speed_1_25" | "speed_1_2x" | "speed_1_5" | "speed_1_5x" | "speed_1_75" | "speed_1_7x" | "speed_2x" | "speed_camera" | "spellcheck" | "split_scene" | "splitscreen" | "splitscreen_add" | "splitscreen_bottom" | "splitscreen_landscape" | "splitscreen_left" | "splitscreen_portrait" | "splitscreen_right" | "splitscreen_top" | "splitscreen_vertical_add" | "spo2" | "spoke" | "sports" | "sports_and_outdoors" | "sports_bar" | "sports_baseball" | "sports_basketball" | "sports_cricket" | "sports_esports" | "sports_football" | "sports_golf" | "sports_gymnastics" | "sports_handball" | "sports_hockey" | "sports_kabaddi" | "sports_martial_arts" | "sports_mma" | "sports_motorsports" | "sports_rugby" | "sports_score" | "sports_soccer" | "sports_tennis" | "sports_volleyball" | "sprinkler" | "sprint" | "square" | "square_dot" | "square_foot" | "ssid_chart" | "stack" | "stack_hexagon" | "stack_off" | "stack_star" | "stacked_bar_chart" | "stacked_email" | "stacked_inbox" | "stacked_line_chart" | "stacks" | "stadia_controller" | "stadium" | "stairs" | "stairs_2" | "star" | "star_border" | "star_border_purple500" | "star_half" | "star_outline" | "star_purple500" | "star_rate" | "star_rate_half" | "stars" | "start" | "stat_0" | "stat_1" | "stat_2" | "stat_3" | "stat_minus_1" | "stat_minus_2" | "stat_minus_3" | "stay_current_landscape" | "stay_current_portrait" | "stay_primary_landscape" | "stay_primary_portrait" | "step" | "step_into" | "step_out" | "step_over" | "steppers" | "steps" | "stethoscope" | "stethoscope_arrow" | "stethoscope_check" | "sticky_note" | "sticky_note_2" | "stock_media" | "stockpot" | "stop" | "stop_circle" | "stop_screen_share" | "storage" | "store" | "store_mall_directory" | "storefront" | "storm" | "straight" | "straighten" | "strategy" | "stream" | "stream_apps" | "streetview" | "stress_management" | "strikethrough_s" | "stroke_full" | "stroke_partial" | "stroller" | "style" | "styler" | "stylus" | "stylus_laser_pointer" | "stylus_note" | "subdirectory_arrow_left" | "subdirectory_arrow_right" | "subheader" | "subject" | "subscript" | "subscriptions" | "subtitles" | "subtitles_off" | "subway" | "summarize" | "sunny" | "sunny_snowing" | "superscript" | "supervised_user_circle" | "supervised_user_circle_off" | "supervisor_account" | "support" | "support_agent" | "surfing" | "surgical" | "surround_sound" | "swap_calls" | "swap_driving_apps" | "swap_driving_apps_wheel" | "swap_horiz" | "swap_horizontal_circle" | "swap_vert" | "swap_vertical_circle" | "sweep" | "swipe" | "swipe_down" | "swipe_down_alt" | "swipe_left" | "swipe_left_alt" | "swipe_right" | "swipe_right_alt" | "swipe_up" | "swipe_up_alt" | "swipe_vertical" | "switch" | "switch_access" | "switch_access_2" | "switch_access_shortcut" | "switch_access_shortcut_add" | "switch_account" | "switch_camera" | "switch_left" | "switch_right" | "switch_video" | "switches" | "sword_rose" | "swords" | "symptoms" | "synagogue" | "sync" | "sync_alt" | "sync_arrow_down" | "sync_arrow_up" | "sync_desktop" | "sync_disabled" | "sync_lock" | "sync_problem" | "sync_saved_locally" | "syringe" | "system_security_update" | "system_security_update_good" | "system_security_update_warning" | "system_update" | "system_update_alt" | "tab" | "tab_close" | "tab_close_inactive" | "tab_close_right" | "tab_duplicate" | "tab_group" | "tab_inactive" | "tab_move" | "tab_new_right" | "tab_recent" | "tab_unselected" | "table" | "table_bar" | "table_chart" | "table_chart_view" | "table_convert" | "table_edit" | "table_eye" | "table_lamp" | "table_restaurant" | "table_rows" | "table_rows_narrow" | "table_view" | "tablet" | "tablet_android" | "tablet_camera" | "tablet_mac" | "tabs" | "tactic" | "tag" | "tag_faces" | "takeout_dining" | "tamper_detection_off" | "tamper_detection_on" | "tap_and_play" | "tapas" | "target" | "task" | "task_alt" | "taunt" | "taxi_alert" | "team_dashboard" | "temp_preferences_custom" | "temp_preferences_eco" | "temple_buddhist" | "temple_hindu" | "tenancy" | "terminal" | "terrain" | "text_ad" | "text_compare" | "text_decrease" | "text_fields" | "text_fields_alt" | "text_format" | "text_increase" | "text_rotate_up" | "text_rotate_vertical" | "text_rotation_angledown" | "text_rotation_angleup" | "text_rotation_down" | "text_rotation_none" | "text_select_end" | "text_select_jump_to_beginning" | "text_select_jump_to_end" | "text_select_move_back_character" | "text_select_move_back_word" | "text_select_move_down" | "text_select_move_forward_character" | "text_select_move_forward_word" | "text_select_move_up" | "text_select_start" | "text_snippet" | "text_to_speech" | "text_up" | "textsms" | "texture" | "texture_add" | "texture_minus" | "theater_comedy" | "theaters" | "thermometer" | "thermometer_add" | "thermometer_gain" | "thermometer_loss" | "thermometer_minus" | "thermostat" | "thermostat_auto" | "thermostat_carbon" | "things_to_do" | "thread_unread" | "threat_intelligence" | "thumb_down" | "thumb_down_alt" | "thumb_down_filled" | "thumb_down_off" | "thumb_down_off_alt" | "thumb_up" | "thumb_up_alt" | "thumb_up_filled" | "thumb_up_off" | "thumb_up_off_alt" | "thumbnail_bar" | "thumbs_up_down" | "thunderstorm" | "tibia" | "tibia_alt" | "tile_large" | "tile_medium" | "tile_small" | "time_auto" | "time_to_leave" | "timelapse" | "timeline" | "timer" | "timer_10" | "timer_10_alt_1" | "timer_10_select" | "timer_3" | "timer_3_alt_1" | "timer_3_select" | "timer_5" | "timer_5_shutter" | "timer_arrow_down" | "timer_arrow_up" | "timer_off" | "timer_pause" | "timer_play" | "tips_and_updates" | "tire_repair" | "title" | "titlecase" | "toast" | "toc" | "today" | "toggle_off" | "toggle_on" | "token" | "toll" | "tonality" | "toolbar" | "tools_flat_head" | "tools_installation_kit" | "tools_ladder" | "tools_level" | "tools_phillips" | "tools_pliers_wire_stripper" | "tools_power_drill" | "tools_wrench" | "tooltip" | "tooltip_2" | "top_panel_close" | "top_panel_open" | "topic" | "tornado" | "total_dissolved_solids" | "touch_app" | "touch_double" | "touch_long" | "touch_triple" | "touchpad_mouse" | "touchpad_mouse_off" | "tour" | "toys" | "toys_and_games" | "toys_fan" | "track_changes" | "trackpad_input" | "trackpad_input_2" | "trackpad_input_3" | "traffic" | "traffic_jam" | "trail_length" | "trail_length_medium" | "trail_length_short" | "train" | "tram" | "transcribe" | "transfer_within_a_station" | "transform" | "transgender" | "transit_enterexit" | "transit_ticket" | "transition_chop" | "transition_dissolve" | "transition_fade" | "transition_push" | "transition_slide" | "translate" | "transportation" | "travel" | "travel_explore" | "travel_luggage_and_bags" | "trending_down" | "trending_flat" | "trending_up" | "trip" | "trip_origin" | "trolley" | "trolley_cable_car" | "trophy" | "troubleshoot" | "try" | "tsunami" | "tsv" | "tty" | "tune" | "tungsten" | "turn_left" | "turn_right" | "turn_sharp_left" | "turn_sharp_right" | "turn_slight_left" | "turn_slight_right" | "turned_in" | "turned_in_not" | "tv" | "tv_displays" | "tv_gen" | "tv_guide" | "tv_next" | "tv_off" | "tv_options_edit_channels" | "tv_options_input_settings" | "tv_remote" | "tv_signin" | "tv_with_assistant" | "two_pager" | "two_pager_store" | "two_wheeler" | "type_specimen" | "u_turn_left" | "u_turn_right" | "ulna_radius" | "ulna_radius_alt" | "umbrella" | "unarchive" | "undo" | "unfold_less" | "unfold_less_double" | "unfold_more" | "unfold_more_double" | "ungroup" | "universal_currency" | "universal_currency_alt" | "universal_local" | "unknown_2" | "unknown_5" | "unknown_7" | "unknown_document" | "unknown_med" | "unlicense" | "unpaved_road" | "unpin" | "unpublished" | "unsubscribe" | "upcoming" | "update" | "update_disabled" | "upgrade" | "upi_pay" | "upload" | "upload_2" | "upload_file" | "uppercase" | "urology" | "usb" | "usb_off" | "user_attributes" | "vaccines" | "vacuum" | "valve" | "vape_free" | "vaping_rooms" | "variable_add" | "variable_insert" | "variable_remove" | "variables" | "ventilator" | "verified" | "verified_user" | "vertical_align_bottom" | "vertical_align_center" | "vertical_align_top" | "vertical_distribute" | "vertical_shades" | "vertical_shades_closed" | "vertical_split" | "vibration" | "video_call" | "video_camera_back" | "video_camera_back_add" | "video_camera_front" | "video_camera_front_off" | "video_chat" | "video_file" | "video_label" | "video_library" | "video_search" | "video_settings" | "video_stable" | "videocam" | "videocam_alert" | "videocam_off" | "videogame_asset" | "videogame_asset_off" | "view_agenda" | "view_array" | "view_carousel" | "view_column" | "view_column_2" | "view_comfy" | "view_comfy_alt" | "view_compact" | "view_compact_alt" | "view_cozy" | "view_day" | "view_headline" | "view_in_ar" | "view_in_ar_new" | "view_in_ar_off" | "view_kanban" | "view_list" | "view_module" | "view_object_track" | "view_quilt" | "view_real_size" | "view_sidebar" | "view_stream" | "view_timeline" | "view_week" | "vignette" | "villa" | "visibility" | "visibility_lock" | "visibility_off" | "vital_signs" | "vitals" | "vo2_max" | "voice_chat" | "voice_over_off" | "voice_selection" | "voice_selection_off" | "voicemail" | "volcano" | "volume_down" | "volume_down_alt" | "volume_mute" | "volume_off" | "volume_up" | "volunteer_activism" | "voting_chip" | "vpn_key" | "vpn_key_alert" | "vpn_key_off" | "vpn_lock" | "vr180_create2d" | "vr180_create2d_off" | "vrpano" | "wall_art" | "wall_lamp" | "wallet" | "wallpaper" | "wallpaper_slideshow" | "ward" | "warehouse" | "warning" | "warning_amber" | "warning_off" | "wash" | "watch" | "watch_button_press" | "watch_check" | "watch_later" | "watch_off" | "watch_screentime" | "watch_vibration" | "watch_wake" | "water" | "water_bottle" | "water_bottle_large" | "water_damage" | "water_do" | "water_drop" | "water_ec" | "water_full" | "water_heater" | "water_lock" | "water_loss" | "water_lux" | "water_medium" | "water_orp" | "water_ph" | "water_pump" | "water_voc" | "waterfall_chart" | "waves" | "waving_hand" | "wb_auto" | "wb_cloudy" | "wb_incandescent" | "wb_iridescent" | "wb_shade" | "wb_sunny" | "wb_twilight" | "wc" | "weather_hail" | "weather_mix" | "weather_snowy" | "web" | "web_asset" | "web_asset_off" | "web_stories" | "web_traffic" | "webhook" | "weekend" | "weight" | "west" | "whatshot" | "wheelchair_pickup" | "where_to_vote" | "widget_medium" | "widget_small" | "widget_width" | "widgets" | "width" | "width_full" | "width_normal" | "width_wide" | "wifi" | "wifi_1_bar" | "wifi_2_bar" | "wifi_add" | "wifi_calling" | "wifi_calling_1" | "wifi_calling_2" | "wifi_calling_3" | "wifi_calling_bar_1" | "wifi_calling_bar_2" | "wifi_calling_bar_3" | "wifi_channel" | "wifi_find" | "wifi_home" | "wifi_lock" | "wifi_notification" | "wifi_off" | "wifi_password" | "wifi_protected_setup" | "wifi_proxy" | "wifi_tethering" | "wifi_tethering_error" | "wifi_tethering_off" | "wind_power" | "window" | "window_closed" | "window_open" | "window_sensor" | "wine_bar" | "woman" | "woman_2" | "work" | "work_alert" | "work_history" | "work_off" | "work_outline" | "work_update" | "workflow" | "workspace_premium" | "workspaces" | "workspaces_outline" | "wounds_injuries" | "wrap_text" | "wrist" | "wrong_location" | "wysiwyg" | "yard" | "your_trips" | "youtube_activity" | "youtube_searched_for" | "zone_person_alert" | "zone_person_idle" | "zone_person_urgent" | "zoom_in" | "zoom_in_map" | "zoom_out" | "zoom_out_map";

interface AccordionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
    /** 'multiple' (default): any number can be open, so people can compare them. 'single': opening one closes the others. */
    selectionMode?: 'single' | 'multiple' | undefined;
    /** The open items' values (controlled). Use with onValueChange. */
    value?: string[] | undefined;
    /** The items open at first (uncontrolled). Default: none. */
    defaultValue?: string[] | undefined;
    /** Called with the open items' values when one opens or closes. */
    onValueChange?: ((value: string[]) => void) | undefined;
    /** With selectionMode="single": lets the open item close again, leaving none open. Default: true. */
    collapsible?: boolean | undefined;
    /** 'plain' (default): lines between items. 'card': a bordered, rounded frame. */
    variant?: 'plain' | 'card' | undefined;
    /** The heading level of the titles, to fit the page's outline. Default: 3. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
    /** With selectionMode="multiple": an "Expand all" button above the items, which becomes "Collapse all" once every item
        is open. Disabled items stay as they are. Default: false. */
    showExpandAll?: boolean | undefined;
}
interface AccordionItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** Identifies the item in value. Default: its position ("0", "1"…). */
    value?: string | undefined;
    /** The title: what the heading button says. */
    title: React.ReactNode;
    /** Can't be opened or closed. Default: false. */
    disabled?: boolean | undefined;
    /** The content shown when it's open. */
    children?: React.ReactNode | undefined;
    /** Closed content stays in the page, keeping its state, and find-in-page searches it. false renders the content
        only while the item is open (and while it closes), for heavy content; find-in-page can't find it then. Default: true. */
    keepMounted?: boolean | undefined;
}
/** Items that show and hide their content under heading buttons; one open at a time, or several. */
declare const Accordion: React.FC<AccordionProps & React.RefAttributes<HTMLDivElement>>;
/** One item in an Accordion: a title button and the content it shows and hides. */
declare const AccordionItem: React.FC<AccordionItemProps & React.RefAttributes<HTMLDivElement>>;

/** Any Material Symbol's name, a custom icon's name, or a name you registered with registerIcons. */
type IconName = CustomIconName | MaterialIconName | (string & {});
/** What icon props (Button's startIcon, IconButton's icon…) take: an icon name, an icon from serupa-ds/icons
 * (`startIcon={Add}`), or any element. */
type IconSource = IconName | IconData | React.ReactNode;
interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
    /** Any Material Symbols name (search them on Foundations/Icons), a custom icon's name, or one you registered with
     * registerIcons. A custom icon with the same name wins. Give `name` or `icon`. */
    name?: IconName | undefined;
    /** A Material Symbols icon imported from serupa-ds/icons: `icon={ArrowForward}`. Give `name` or `icon`. */
    icon?: IconData | undefined;
    /** A step of the icon scale ("xs" 14px, "sm" 16px, "md" 20px, "lg" 24px, "xl" 40px: the icon-size tokens), px (a
     * number, or a string of one: "20") or any CSS length. Default: 24px, or the button's icon size inside a Button. */
    size?: IconSize | number | (string & {}) | undefined;
    /** How heavy a Material Symbol's lines are, to go with the text beside it: "regular" (default, the drawing as it is),
     * "semibold" for font-semibold text, "bold" for bold text and headings (the icon-weight tokens). Custom icons keep
     * their own drawing. */
    weight?: IconWeight | undefined;
    /** Flips the icon in right-to-left text (dir="rtl"), so an arrow points the way reading goes. 'auto' (default) flips
     * Material Symbols' directional icons (arrow_forward, chevron_right, send, undo…); true flips any icon, false none. */
    mirror?: boolean | 'auto' | undefined;
}
/** The steps of the icon scale, the icon-size tokens. */
type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** An icon's weight, the icon-weight tokens. */
type IconWeight = 'regular' | 'semibold' | 'bold';
/** An icon: Material Symbols Rounded (filled) or one of your custom SVG icons. Sized by font-size, drawn in the text color. Decorative by default (aria-hidden); pass aria-label to make it meaningful. */
declare const Icon: React.FC<IconProps & React.RefAttributes<HTMLSpanElement>>;

type AlertTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';
interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** 'info' (default), 'success', 'warning', 'danger' or 'neutral'. Sets the background, the border tint and the icon. */
    tone?: AlertTone | undefined;
    /** A short bold first line. */
    title?: React.ReactNode | undefined;
    /** The icon before the content: an icon name or element, or false for none. Default: each tone's own (info, check_circle, warning, error). */
    icon?: IconSource | false | undefined;
    /** Buttons or links under the message. */
    actions?: React.ReactNode | undefined;
    /** Shows a close button that calls this. Hide or remove the alert yourself. */
    onDismiss?: (() => void) | undefined;
    /** The close button's name. Default: 'Dismiss'. */
    dismissLabel?: string | undefined;
}
/** A message about the page or a task: a tinted box with an icon, an optional title, actions and a close button. */
declare const Alert: React.FC<AlertProps & React.RefAttributes<HTMLDivElement>>;

interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
    /** The bar across the top: a Navbar, sticky or not. */
    header?: React.ReactNode | undefined;
    /** Beside main, on the start side: a Sidebar. It stays put while the page scrolls, below a sticky Navbar. */
    sidebar?: React.ReactNode | undefined;
    /** The width the sidebar shows from: 'sm' 640px (default), 'md' 768px or 'lg' 1024px. Below it, it's gone, so put
        its links in the Navbar's menu or a BottomNav. */
    sidebarFrom?: 'sm' | 'md' | 'lg' | undefined;
    /** The page's content: it goes in main, which holds the page's one h1. */
    children?: React.ReactNode | undefined;
    /** Below main, beside the sidebar: its content goes in the page's <footer>, with a line above it, in small muted text. */
    footer?: React.ReactNode | undefined;
    /** A BottomNav for phones, last in the page. Give it hideFrom to match sidebarFrom. */
    bottomNav?: React.ReactNode | undefined;
    /** main's background. 'plain' (default) for a page people read or fill in; 'muted', a step below, for a page built
        from Cards or panels, so their edges stand off it. The header, sidebar and footer stay plain either way. */
    background?: 'plain' | 'muted' | undefined;
    /** Padding around main's content: 16px, 24px from 640px and 32px from 1024px. Default: true; false for content that brings its own. */
    padded?: boolean | undefined;
    /** A "Skip to content" link first in the page, which moves focus into main. Default: true. */
    skipLink?: boolean | undefined;
    /** main's id, the skip link's target. Default: "main". */
    mainId?: string | undefined;
}
/** The frame around an app's pages: skip link, header, sidebar, main, footer and bottom navigation.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const AppShell: React.FC<AppShellProps & React.RefAttributes<HTMLDivElement>>;

/** The kinds of file Attachment draws its own icon and word for. */
type AttachmentKind = 'pdf' | 'image' | 'sheet' | 'doc' | 'slides' | 'archive' | 'code' | 'audio' | 'video' | 'other';
/** The kind of a file, from its MIME type first and its extension after: attachmentKind("Q3.xlsx") is "sheet",
 *  attachmentKind("scan", "application/pdf") is "pdf". A file neither tells apart is "other". */
declare function attachmentKind(name: string, type?: string): AttachmentKind;

interface AttachmentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** The file's name, with its extension: "Invoice March 2026.pdf". A long one is cut in the middle, so the extension and the last characters stay. */
    name: string;
    /** The file's size in bytes, shown in the locale's units ("1.5 MB", "1,5 MB" in id-ID). Leave it out when you don't know it. */
    bytes?: number | undefined;
    /** The file's MIME type, which picks its icon and kind before the extension does: "application/pdf". */
    type?: string | undefined;
    /** The kind of file, when neither the type nor the extension tells: its icon and the word before the size. Default: from type and name (attachmentKind). */
    kind?: AttachmentKind | undefined;
    /** Makes the name a link that opens or downloads the file. */
    href?: string | undefined;
    /** With href, downloads the file in place of opening it, as the link's download attribute: true, or the name to save it under. */
    download?: boolean | string | undefined;
    /** While the file uploads, how far along, from 0 to 100, as a bar under the name; null when you can't tell (the bar moves on its own). Leave it out once it's done. */
    progress?: number | null | undefined;
    /** Shown in place of the kind's icon, such as a small picture of an image file. Keep it 40px or under. */
    thumbnail?: React.ReactNode | undefined;
    /** The upload finished: "Complete" with a check after the size. Default: false. */
    done?: boolean | undefined;
    /** The upload failed: a danger outline and this message under the name; true shows "Couldn’t upload". */
    error?: React.ReactNode | boolean | undefined;
    /** Called by the "Try again" button, shown only with error. */
    onRetry?: (() => void) | undefined;
    /** Called by the remove button. Without it, there is no remove button. */
    onRemove?: (() => void) | undefined;
    /** The remove button's name, given the file name. Default: (name) => `Remove ${name}`. */
    removeLabel?: ((name: string) => string) | undefined;
    /** Turns the link, the remove and the retry buttons off. Default: false. */
    disabled?: boolean | undefined;
}
/** A file as a compact item: its type icon, name, kind and size, with upload progress, an error and a remove button.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Attachment: React.FC<AttachmentProps & React.RefAttributes<HTMLDivElement>>;

/** The initials of a name: the first letters of the first and last words ("Ada Lovelace" → "AL"), or one letter.
    Words with no letter, digit or pictograph ("—"), and leading titles or trailing suffixes when other words remain,
    are left out. In a joining script they're kept apart ("م‌ع"). */
declare function initials(name?: string, locale?: string): string;

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type AvatarStatus = 'online' | 'busy' | 'away' | 'offline';
interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
    /** The picture's URL. Without one, or when it fails to load, the initials (or the person icon) show instead. */
    src?: string | undefined;
    /** The person's or thing's name: the initials come from it, and it's the accessible name. */
    name?: string | undefined;
    /** The accessible name, when it isn't the name. Pass alt="" when the name is already written next to it. */
    alt?: string | undefined;
    /** 'xs' 24px, 'sm' 32px, 'md' 40px (default), 'lg' 48px or 'xl' 64px. */
    size?: AvatarSize | undefined;
    /** 'circle' (default, people) or 'square' (teams, projects, organizations). */
    shape?: 'circle' | 'square' | undefined;
    /** A dot at the bottom end: 'online', 'busy', 'away' or 'offline'. Added to the accessible name. */
    status?: AvatarStatus | undefined;
    /** What a screen reader hears for the status. Default: the avatarStatus label ("online", "daring" in idLabels). */
    statusLabel?: string | undefined;
    /** Props for the <img>, such as loading="eager" for an avatar above the fold, or referrerPolicy. Default: loading="lazy", decoding="async". */
    imgProps?: React.ImgHTMLAttributes<HTMLImageElement> | undefined;
}
/** A picture of a person, team or project, with initials or an icon when there's no picture. */
declare const Avatar: React.FC<AvatarProps & React.RefAttributes<HTMLSpanElement>>;

interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    /** The avatars: <Avatar> elements, or elements around them such as a Tooltip or a link. */
    children?: React.ReactNode | undefined;
    /** The most avatars to show. The rest fold into a "+N" avatar at the end. Default: all of them. */
    max?: number | undefined;
    /** How many there are in all, when you pass only some (e.g. the first 5 of 120 members). Default: the number of children. */
    total?: number | undefined;
    /** One size for every avatar in the group: 'xs', 'sm', 'md' (default), 'lg' or 'xl'. */
    size?: AvatarSize | undefined;
    /** What a screen reader hears for the "+N" avatar, and the last line of the showMore list. Default: the avatarMore
     *  label ("N more"). `formatted` is the count in the locale's digits and grouping ("1,234", "١٬٢٣٤"); `count` is
     *  there for plural rules. */
    moreLabel?: ((count: number, formatted: string) => string) | undefined;
    /** Makes "+N" a button that opens a popover listing the people not shown, so keyboard and touch users can see them too. */
    showMore?: boolean | undefined;
    /** Makes "+N" a button that calls this, to show the rest your own way (a Dialog, a page). Wins over showMore. */
    onMore?: ((event: React.MouseEvent<HTMLButtonElement>) => void) | undefined;
}
/** Avatars in an overlapping row, with "+N" for the rest. */
declare const AvatarGroup: React.FC<AvatarGroupProps & React.RefAttributes<HTMLDivElement>>;

type BadgeVariant = 'subtle' | 'solid' | 'outline';
type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'red' | 'orange' | 'amber' | 'yellow' | 'lime' | 'green' | 'emerald' | 'teal' | 'cyan' | 'sky' | 'blue' | 'indigo' | 'violet' | 'purple' | 'fuchsia' | 'pink' | 'rose';
interface BadgeProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onClick'> {
    /** 'subtle' (default): a tint with colored text. 'solid': a full fill, for strong emphasis. 'outline': a colored border and text. */
    variant?: BadgeVariant | undefined;
    /** 'neutral' (default) and 'primary' use the alias colors; 'success' (green), 'warning' (amber), 'danger' (red) and 'info' (sky) are statuses; the palette families are for categories and tags. Every tone and variant keeps 4.5:1 text in light and dark. */
    tone?: BadgeTone | undefined;
    /** A small status dot before the label, in the badge's text color. Ignored with startIcon or count. With no label, icon or count, renders a lone indicator dot ("something new"): decorative unless given aria-label. */
    dot?: boolean | undefined;
    /** With dot (in a label or the lone indicator): a copy of the dot grows and fades every second (the system's ping animation), for live states. Off under reduced motion. Ignored without a dot. Default false. */
    ping?: boolean | undefined;
    /** A Material Symbols (or custom) icon name, or an element, before the label. Decorative. */
    startIcon?: IconSource | undefined;
    /** Makes it a count badge: a round pill with the number. 0 renders nothing unless showZero. */
    count?: number | undefined;
    /** With count: above this, shows "max+" (default 99: "99+"). */
    max?: number | undefined;
    /** With count: show the badge at 0. */
    showZero?: boolean | undefined;
    /** Adds a remove (×) button at the end that calls this. */
    onRemove?: ((event: React.MouseEvent<HTMLButtonElement>) => void) | undefined;
    /** The remove button's accessible name, before the label: "Remove" (default) → "Remove Design". */
    removeLabel?: string | undefined;
    /** Makes it interactive: renders a <button type="button"> with hover, focus and active states. onRemove is ignored then. */
    onClick?: React.MouseEventHandler<HTMLElement> | undefined;
    /** Makes it a link (the component set with Serupa.configure({ link }), <a> by default), with hover, focus and active states. */
    href?: string | undefined;
    /** Where the link opens, as on <a>; with "_blank", rel defaults to "noopener noreferrer". */
    target?: string | undefined;
    /** The link's relation to the page, as on <a>. */
    rel?: string | undefined;
    /** Turns an interactive badge off. A link has no disabled state in HTML: a disabled link badge renders without href, with role="link" and aria-disabled, and can't be focused or followed. */
    disabled?: boolean | undefined;
    /** 'button' (default, never submits by accident), 'submit' or 'reset', when interactive. */
    type?: 'button' | 'submit' | 'reset' | undefined;
    /** A ring replaces the content (the width stays); aria-busy, and an interactive badge ignores clicks but keeps focus. */
    loading?: boolean | undefined;
    /** Said to screen readers when loading starts, not shown. Default: "Loading…" (labels.loading); "" says nothing. */
    loadingLabel?: string | undefined;
}
/** A short label for status, counts and categories. A <span>; a <button> with onClick, a link with href. */
declare const Badge: React.FC<BadgeProps & React.RefAttributes<HTMLElement>>;

interface BottomNavProps extends React.HTMLAttributes<HTMLElement> {
    /** The navigation's name for screen readers ("Main"), so it's told apart from the Navbar and other landmarks. */
    'aria-label': string;
    /** From which width up it hides, when the Navbar or a Sidebar takes over: 'sm' (640px), 'md' (768px, the
     *  default, where Navbar shows its links), 'lg' (1024px), or false to show it at every width. */
    hideFrom?: 'sm' | 'md' | 'lg' | false | undefined;
    /** Three to five BottomNavLink elements. */
    children?: React.ReactNode;
}
/** A bar of three to five main destinations along the bottom of a phone screen.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const BottomNav: React.FC<BottomNavProps & React.RefAttributes<HTMLElement>>;
/** BottomNavLink's own props, beside those of the element it renders. */
interface BottomNavLinkOwnProps {
    /** The icon over the label: an icon name (Material Symbols) or element. */
    icon: IconSource;
    /** The current page: in the brand color, with aria-current="page". Default: false. */
    current?: boolean | undefined;
    /** The label: one or two short words. */
    children: React.ReactNode;
    /** A count or dot on the icon's top-end corner, such as <Badge count={4} /> for unread items. Screen readers read
     *  it after the link's name ("Inbox", then "4"). */
    badge?: React.ReactNode | undefined;
}
/** BottomNavLink's props: its own, `as`, and the props of the element `as` names (an <a>'s by default), so
 *  <BottomNavLink as={RouterLink} to="/inbox"> takes RouterLink's `to`, and its ref is that element's. */
type BottomNavLinkProps<C extends React.ElementType = 'a'> = BottomNavLinkOwnProps & {
    /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a'. */
    as?: C | undefined;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof BottomNavLinkOwnProps | 'as'>;
/** A destination in a BottomNav: an icon over a short label. current marks the current page. `as` renders your router's link, typed with its props. */
declare const BottomNavLink: {
    <C extends React.ElementType = "a">(props: BottomNavLinkProps<C> & React.RefAttributes<React.ComponentRef<C>>): React.ReactElement | null;
    displayName?: string | undefined;
};

interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
    /** BreadcrumbItems, from the top level down to the current page (the last one). */
    children?: React.ReactNode | undefined;
    /** 'chevron' (default) or 'slash' between items. */
    separator?: 'chevron' | 'slash' | undefined;
    /** Shows at most this many items: the first, a "…" button that shows the rest, and the last ones. Default: no limit. */
    maxItems?: number | undefined;
    /** What the "…" button does. 'inline' (default): shows the hidden items in the trail. 'menu': opens a Menu of
        them, so a long trail stays on one line on a phone. */
    collapse?: 'inline' | 'menu' | undefined;
    /** The nav's accessible name. Default: "Breadcrumb". */
    'aria-label'?: string | undefined;
    /** The "…" button's accessible name. Default: "Show all pages", or "More pages" with collapse="menu". */
    expandLabel?: string | undefined;
}
/** BreadcrumbItem's own props, beside those of the element it renders. */
interface BreadcrumbItemOwnProps {
    /** Where it goes. The last item is the current page: it's text, not a link, whatever href says. */
    href?: string | undefined;
    /** An icon before the label: a Material Symbols or custom name, or an element. */
    icon?: IconSource | undefined;
    /** Set by Breadcrumb on the last item. */
    current?: boolean | undefined;
}
/** BreadcrumbItem's props: its own, `as`, and the props of the element `as` names (an <a>'s by default), so
 *  <BreadcrumbItem as={RouterLink} to="/projects"> takes RouterLink's `to`. */
type BreadcrumbItemProps<C extends React.ElementType = 'a'> = BreadcrumbItemOwnProps & {
    /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a'. */
    as?: C | undefined;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof BreadcrumbItemOwnProps | 'as'>;
/** One page in a Breadcrumb: a link, or the current page when it's the last. `as` renders your router's link, typed with its props. */
declare const BreadcrumbItem: {
    <C extends React.ElementType = "a">(props: BreadcrumbItemProps<C> & React.RefAttributes<React.ComponentRef<C>>): React.ReactElement | null;
    displayName?: string | undefined;
};
/** Where the current page sits: links to the pages above it, separated by chevrons. maxItems collapses the middle. */
declare const Breadcrumb: React.FC<BreadcrumbProps & React.RefAttributes<HTMLElement>>;

/** The button's class names, for styling any other element as a button. iconPosition adds the optical padding for one icon beside a label; wrap lets the label take more than one line. */
declare function buttonClass(opts?: {
    variant?: ButtonVariant;
    destructive?: boolean;
    size?: ButtonSize;
    iconOnly?: boolean;
    iconPosition?: 'start' | 'end';
    wrap?: boolean;
    className?: string;
}): string;

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'link';
type ButtonSize = 'sm' | 'md' | 'lg';
/** What every Button takes, as a <button> or as a link. */
interface ButtonOwnProps {
    /** Visual style. Default: 'primary' (solid brand color). */
    variant?: ButtonVariant | undefined;
    /** Danger colors on any variant, for deleting or irreversible actions. Default: false. */
    destructive?: boolean | undefined;
    /** Over a photo, a video or a colored panel: 'dark' draws the button in white for dark media, 'light' in black for
        light media, the same in every theme. Put a scrim on the media so the button keeps its contrast at the media's
        lightest (or darkest) point. */
    surface?: 'dark' | 'light' | undefined;
    /** Height: sm 24px, md 32px, lg 44px (the control-height tokens). Default: 'md'. */
    size?: ButtonSize | undefined;
    /** Icon before the label: an icon name (custom or Material Symbols, "add") or any element. */
    startIcon?: IconSource | undefined;
    /** Icon after the label: an icon name (custom or Material Symbols, "arrow_forward") or any element. */
    endIcon?: IconSource | undefined;
    /** Shows a centered Loader (ring) and blocks clicks, keys and Enter-key form submission while an action runs, so a request can't be sent twice. Keeps size, colors and keyboard focus; sets aria-busy, aria-disabled and data-loading. Default: false, except that a type="submit" button inside a `<form action={fn}>` is loading while that form is being sent. Set it to override. */
    loading?: boolean | undefined;
    /** Said to screen readers (polite status region) when loading starts, not shown. Default: "Loading…" (labels.loading). Pass '' to stay silent. */
    loadingLabel?: string | undefined;
    /** Why it's disabled ("Enter your name first"). With disabled, the button stays focusable (aria-disabled, so
        keyboard and screen reader users can reach it and hear why) and this is its description; clicks still do
        nothing. Wrap it in a Tooltip with the same words to show them on hover and focus too. */
    disabledReason?: string | undefined;
    /** Shown with a check in place of the label for 2 seconds, and announced, after an onClick that returned a
        promise resolves ("Saved"). For actions that don't move people elsewhere. Default: none. */
    successText?: string | undefined;
    /** Lets a long label take more than one line: the button grows from its size's height instead of cutting the
        label with an ellipsis. Without it, a text label that's cut shows in full as the button's title on hover.
        Default: false. */
    wrap?: boolean | undefined;
}
/** A Button without href: a native <button>. */
interface ButtonAsButtonProps extends ButtonOwnProps, Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'onClick'> {
    /** Without href it's a <button>; give it href to make it a link. */
    href?: undefined;
    /** Can return a promise: the button then takes no second click until it settles, shows loading if it takes a while, and shows successText once it resolves. */
    onClick?: ((event: React.MouseEvent<HTMLButtonElement>) => unknown) | undefined;
    /** 'button' (default, never submits by accident), 'submit' or 'reset'. */
    type?: 'button' | 'submit' | 'reset' | undefined;
    /** Opens, closes or toggles a [popover] element by id (native HTML). */
    popoverTarget?: string | undefined;
    /** What a press does to the popoverTarget element: 'show', 'hide' or 'toggle' (default). */
    popoverTargetAction?: 'show' | 'hide' | 'toggle' | undefined;
    /** Invoker commands: the id of the element to act on, and the action ('show-modal', 'close', 'request-close', 'show-popover', 'hide-popover', 'toggle-popover', or a custom '--name'). */
    commandfor?: string | undefined;
    /** The action for the commandfor element: 'show-modal', 'close', 'request-close', 'show-popover', 'hide-popover', 'toggle-popover', or a custom '--name'. */
    command?: string | undefined;
}
/** A Button with href: a link (<a>, or the component set with Serupa.configure({ link })), for navigation. */
interface ButtonAsLinkProps extends ButtonOwnProps, Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'type' | 'onClick'> {
    /** Can return a promise, as on a button. */
    onClick?: ((event: React.MouseEvent<HTMLAnchorElement>) => unknown) | undefined;
    /** Where the link goes. With target="_blank", rel defaults to "noopener noreferrer". */
    href: string;
    /** A link has no disabled state in HTML: a disabled link Button renders without href, with aria-disabled, and can't be focused or followed. */
    disabled?: boolean | undefined;
}
type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;
/** A <button> for actions; pass href for navigation and it renders a link. Built-in micro-interactions: press and a loading cross-fade, plus an opt-in right-icon nudge (--button-icon-nudge); off under reduced motion. Colors, spacing, sizes, borders and motion can be overridden with the --button-* component tokens (button.tokens.json) on the page, a container or one button. */
declare const Button: {
    (props: ButtonAsButtonProps & React.RefAttributes<HTMLButtonElement>): React.ReactElement | null;
    (props: ButtonAsLinkProps & React.RefAttributes<HTMLAnchorElement>): React.ReactElement | null;
    displayName?: string | undefined;
};

interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Buttons, IconButtons or ToggleButtons. */
    children?: React.ReactNode | undefined;
    /** Joins them into one control: shared borders, outer corners only. Default: true. */
    attached?: boolean | undefined;
    /** 'horizontal' (default) or 'vertical'. */
    orientation?: 'horizontal' | 'vertical' | undefined;
    /** The size of every Button, IconButton and ToggleButton in it that doesn't set its own: 'sm', 'md' or 'lg'.
        Default: none, so each button keeps its own (md unless set). */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** What the group is for ("Text formatting"), for screen readers. */
    'aria-label'?: string | undefined;
}
/** Related buttons in a row or a column, joined into one control or spaced apart. */
declare const ButtonGroup: React.FC<ButtonGroupProps & React.RefAttributes<HTMLDivElement>>;

/** A calendar system the date grids can draw: Gregorian (the default), or one an app's people date things in. Each
 *  has twelve months. buddhist, japanese and roc share the Gregorian months and count years their own way; persian,
 *  the islamic ones and indian have months of their own. Values stay Dates either way. */
type CalendarSystem = 'gregory' | 'buddhist' | 'japanese' | 'roc' | 'persian' | 'islamic-umalqura' | 'islamic-civil' | 'islamic-tbla' | 'indian';

/** A shortcut beside the days (Calendar and DatePicker presets): its name and the day it picks, as a Date, a
    "yyyy-mm-dd" string, or a function that gives one when the list draws (so "Next Monday" follows today). */
interface DatePreset {
    label: string;
    value: Date | string | (() => Date | string);
}
interface CalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** The selected day (controlled), or null. Use with onValueChange. A Date, or a plain "yyyy-mm-dd" string for that local day. */
    value?: Date | string | null | undefined;
    /** The selected day at first (uncontrolled), as a Date or "yyyy-mm-dd". */
    defaultValue?: Date | string | null | undefined;
    /** Called with the day people pick (local midnight), and details: iso is the same day as "yyyy-mm-dd". */
    onValueChange?: ((value: Date, details: {
        iso: string;
    }) => void) | undefined;
    /** The month shown (controlled): any day in it. Use with onMonthChange. */
    month?: Date | undefined;
    /** The month shown at first. Default: the selected day's, or today's (min's or max's when today is outside them). */
    defaultMonth?: Date | undefined;
    /** Called when the shown month changes. */
    onMonthChange?: ((month: Date) => void) | undefined;
    /** The earliest day that can be picked, as a Date or "yyyy-mm-dd". */
    min?: Date | string | undefined;
    /** The latest day that can be picked, as a Date or "yyyy-mm-dd". */
    max?: Date | string | undefined;
    /** Days that can't be picked, such as weekends. */
    isDateDisabled?: ((date: Date) => boolean) | undefined;
    /** A BCP 47 locale for month and weekday names and the first day of the week. Default: the nearest SerupaProvider's locale, else the browser's. */
    locale?: string | undefined;
    /** The calendar system the months follow: "persian" or "islamic-umalqura" draw their own months, "buddhist",
        "japanese" and "roc" count the years their way. Values stay Dates. Default: "gregory", also for a locale
        with a -u-ca- extension. */
    calendar?: CalendarSystem | undefined;
    /** 0 Sunday … 6 Saturday. Default: the locale's. */
    weekStartsOn?: number | undefined;
    /** A column of week numbers before the days (ISO 8601: the week holding the row's Thursday), for planning by week.
        Each is the row's header, so a screen reader says "Week 12" with the days. Default: false. */
    weekNumbers?: boolean | undefined;
    /** Moves focus to the selected day (or today) when the calendar appears. Default: false. */
    autoFocus?: boolean | undefined;
    /** Names for the month buttons. Default: "Previous month" and "Next month". */
    previousLabel?: string | undefined;
    /** The next month button's name. Default: "Next month". */
    nextLabel?: string | undefined;
    /** Shortcuts in a list at the start of the days, before them in reading order: true for "Today", "Tomorrow" and "In a week",
        or your own. Picking one picks its day and shows its month. One whose day can't be picked is disabled. */
    presets?: boolean | DatePreset[] | undefined;
    /** The month title's heading level, 2 (default) to 6, to fit the page's outline where the calendar sits inline. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
}
/** A month of days to pick one from, with keyboard navigation; used by DatePicker. */
declare const Calendar: React.FC<CalendarProps & React.RefAttributes<HTMLDivElement>>;

type CardVariant = 'outline' | 'elevated' | 'filled';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';
interface CardProps extends React.HTMLAttributes<HTMLElement> {
    /** 'outline' (default): surface, a border and a hairline shadow. 'elevated': a raised shadow, for content that floats over the page. 'filled': surface-muted and flat, for panels inside another surface. */
    variant?: CardVariant | undefined;
    /** Inner padding: 'none' (for full-bleed media; pad the parts yourself), 'sm' 12px, 'md' 20px (default) or 'lg' 24px. */
    padding?: CardPadding | undefined;
    /** The element: 'div' (default), 'section', 'article' or 'li'. */
    as?: 'div' | 'section' | 'article' | 'li' | undefined;
    /** Makes the whole card clickable, with a hover border and a focus ring. The link (the component set with
        configure({ link }), <a> by default) goes around the CardHeader's title and is named by it; its area is
        stretched over the card. Buttons and links inside still work on their own. Without a CardHeader title, the
        link is named by the card's text. */
    href?: string | undefined;
    /** The link's target. "_blank" adds rel="noopener noreferrer". */
    target?: string | undefined;
    /** The link's rel. */
    rel?: string | undefined;
}
/** A surface that groups related content and actions: CardHeader, CardBody and CardFooter inside. With href, the whole card is a link. */
declare const Card: React.FC<CardProps & React.RefAttributes<HTMLElement>>;
interface CardHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** The card's title, as a heading. */
    title?: React.ReactNode | undefined;
    /** A muted line (or a few) under the title. */
    description?: React.ReactNode | undefined;
    /** Something at the end of the header: a Badge, a menu button. */
    action?: React.ReactNode | undefined;
    /** The title's heading level: 2 to 6, default 3. Pick the level that fits the page's outline. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
}
/** The card's title, an optional description and an optional action at the end. Any children come after the description. */
declare const CardHeader: React.FC<CardHeaderProps & React.RefAttributes<HTMLDivElement>>;
type CardBodyProps = React.HTMLAttributes<HTMLDivElement>;
/** The card's main content. */
declare const CardBody: React.FC<CardBodyProps & React.RefAttributes<HTMLDivElement>>;
interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Where the actions sit: 'end' (default), 'start' or 'between' (the first at the start, the rest at the end: give them a wrapper). */
    justify?: 'start' | 'end' | 'between' | undefined;
}
/** The card's actions, in a wrapping row at the end. */
declare const CardFooter: React.FC<CardFooterProps & React.RefAttributes<HTMLDivElement>>;

interface CarouselProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
    /** The slides, one per child (pictures, cards, anything). */
    children?: React.ReactNode | undefined;
    /** The slide shown (from 0), when you control it. */
    index?: number | undefined;
    /** The first slide shown when you don't control it. Default: 0. */
    defaultIndex?: number | undefined;
    /** Called with the new slide's index when the person moves to it. */
    onIndexChange?: ((index: number) => void) | undefined;
    /** Past the last slide comes the first, and before the first the last. Default: false (the buttons stop at the ends). */
    loop?: boolean | undefined;
    /** The previous and next buttons on the sides. Default: true. */
    arrows?: boolean | undefined;
    /** A dot for each slide under the carousel. Default: true. */
    dots?: boolean | undefined;
    /** The previous button's name. Default: "Previous slide". */
    previousLabel?: string | undefined;
    /** The next button's name. Default: "Next slide". */
    nextLabel?: string | undefined;
    /** Each slide's name, and its dot's, from the index (from 0) and the count. Default: the slideOf label, "2 of 5". */
    slideLabel?: ((index: number, count: number) => string) | undefined;
    /** How many slides show side by side: a number, or one per screen width, { base, sm, md, lg } (from 640, 768
        and 1024px up; each one holds until the next is set). Default: 1. Previous and next still move one slide,
        and with more than one the dots count pages. */
    perView?: number | CarouselPerView | undefined;
    /** Shows the edge of the next slide (48px, the carousel-peek token) so people can see there is more. The slide
        that peeks stays out of the tab order and screen readers' view until it is moved to. On the last slide the
        previous one peeks instead. Default: false. */
    peek?: boolean | undefined;
}
interface CarouselPerView {
    base?: number;
    sm?: number;
    md?: number;
    lg?: number;
}
declare const Carousel: React.FC<CarouselProps & React.RefAttributes<HTMLElement>>;

/** One choice in a CascadeSelect, with the choices under it. */
interface CascadeOption {
    /** What it submits and what value holds. Unique among its siblings. */
    value: string;
    /** What people read. */
    label: string;
    /** The choices under it. Leave it out, with loadOptions, to load them when it's opened; an empty list makes it a last step. */
    children?: CascadeOption[] | undefined;
    /** It has nothing under it, even with loadOptions. */
    isLeaf?: boolean | undefined;
    /** Can't be chosen. */
    disabled?: boolean | undefined;
}
interface CascadeSelectProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange' | 'children' | 'type'> {
    /** The first column's choices, with their children. */
    options: CascadeOption[];
    /** The chosen path, as values from the first column down (controlled). */
    value?: string[] | undefined;
    /** The path it starts with (uncontrolled). */
    defaultValue?: string[] | undefined;
    /** Called with the new path and its options when a choice is made; with [] when a clearable one is cleared. */
    onValueChange?: ((value: string[], details: {
        options: CascadeOption[];
    }) => void) | undefined;
    /** Loads the children of the last option of path, when it has none yet: return them (a promise). */
    loadOptions?: ((path: CascadeOption[]) => Promise<CascadeOption[]>) | undefined;
    /** Each column's name, from the first: ["Provinsi", "Kabupaten/Kota", "Kecamatan"]. Default: "Level 1", "Level 2"… */
    levels?: string[] | undefined;
    /** Lets a choice that has children be chosen too (Enter on it), not only a last step. Default: false. */
    selectParents?: boolean | undefined;
    /** Shows a × that goes back to the placeholder once a path is chosen. Not while it's disabled or read-only. Default: false. */
    clearable?: boolean | undefined;
    /** Shown on the button with nothing chosen. Default: "Choose…". */
    placeholder?: string | undefined;
    /** 'sm', 'md' (default) or 'lg', at the control heights 24, 32 and 44px. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** A danger outline, and aria-invalid. In a Field with an error, it's set for you. */
    invalid?: boolean | undefined;
    /** A path must be chosen: aria-required on the button, and a form isn't sent without one (the button is marked
     *  invalid and takes focus). In a required Field, aria-required is set for you. */
    required?: boolean | undefined;
    /** Shows the chosen path without letting it change: focusable and read out (aria-readonly), and a form still sends the value, unlike disabled. It doesn't open. */
    readOnly?: boolean | undefined;
    /** Submits the last value of the path with a form, under this name. */
    name?: string | undefined;
    /** Whether the panel is open (controlled). Use with onOpenChange. */
    open?: boolean | undefined;
    /** Whether the panel is open at first (uncontrolled). Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when the panel asks to open or close, with why: 'trigger' (the button or ArrowDown/ArrowUp on it),
     *  'select' (a choice was made), 'escape', 'outside' (a click outside), 'blur' (focus moved outside) or 'reset' (the form was reset). */
    onOpenChange?: ((open: boolean, details: {
        reason: 'trigger' | 'select' | 'escape' | 'outside' | 'blur' | 'reset';
    }) => void) | undefined;
}
/** A choice made through a hierarchy, such as Provinsi › Kabupaten/Kota › Kecamatan, in side-by-side columns.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const CascadeSelect: React.FC<CascadeSelectProps & React.RefAttributes<HTMLButtonElement>>;

interface CenterProps extends React.HTMLAttributes<HTMLElement> {
    /** The widest the content gets: a sizing token name ('container-md', 448px, the default; 'container-sm' 384px;
        'container-2xl' 672px) or a CSS length. The side padding is outside it. */
    maxWidth?: string | undefined;
    /** Also centers it from top to bottom, in a box at least as tall as the screen: a sign-in card, an error page. Default: false. */
    vertical?: boolean | undefined;
    /** Centers each child at its own width, instead of stretching it across: a logo, a button, a short heading. Default: false. */
    intrinsic?: boolean | undefined;
    /** Centers the lines of text too. Default: false. */
    centerText?: boolean | undefined;
    /** Side padding (16px), so the content keeps off the screen's edges on a phone; with vertical, 32px above and below as well. Default: true. */
    padded?: boolean | undefined;
    /** The element. Default: 'div'. */
    as?: 'div' | 'main' | 'section' | 'article' | undefined;
}
/** Centers content at a maximum width, and with vertical, in the middle of the screen's height.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Center: React.FC<CenterProps & React.RefAttributes<HTMLElement>>;

type ChartType = 'line' | 'bar' | 'area' | 'donut' | 'heatmap';
type ChartScale = 'sequential' | 'diverging';
type ChartView = 'chart' | 'table';
interface ChartSeries {
    /** The series' name: in the legend, the table's heading and each point's name. */
    name: string;
    /** One value per category, in the same order. null (or a missing one) leaves a gap: no point, no bar. */
    values: ReadonlyArray<number | null | undefined>;
}
interface ChartProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'title'> {
    /** 'line' (default): a line per series with a marker at each point, for a change over time. 'bar': bars side by
        side in each category, for comparing amounts. 'area': a line with the space under it filled, stacked with
        `stacked`, for amounts over time that add up. 'donut': the first series' values as slices of a ring, for the
        shares of one whole; categories past the seventh go into one "Other" slice, so it keeps to the eight chart colors.
        'heatmap': a grid with a row per series and a column per category, each cell shaded by its value on the
        sequential or diverging scale (`scale`), for patterns across two dimensions, such as visits by weekday and hour. */
    type?: ChartType | undefined;
    /** With type 'heatmap': 'sequential' (default) shades from light (low) to dark (high), for amounts; 'diverging'
        shades away from `midpoint` in two hues, orange below and blue above, for change from a baseline. */
    scale?: ChartScale | undefined;
    /** With type 'heatmap' and scale 'diverging': the value in the middle of the scale, shaded neutral. Default: 0. */
    midpoint?: number | undefined;
    /** With type 'area': each series stands on the one before it, so the top line is the total. Default: false. */
    stacked?: boolean | undefined;
    /** A visible title above the chart, which also names it. Without one, give it an aria-label. */
    title?: React.ReactNode | undefined;
    /** The categories along the bottom, in order (months, regions, …): the labels of the points. */
    categories: ReadonlyArray<string>;
    /** Up to eight series (a heatmap's rows: up to 64), each with a value per category. Each gets a series color (eight system colors, in Chart's order) and, so color
        isn't the only difference, its own marker shape (line) or pattern (bar), in the legend too. */
    series: ReadonlyArray<ChartSeries>;
    /** Turns a value into words, on the axis, in the tooltip, the table and what's read out: (value) => "Rp 1,2 jt".
        Default: the locale's number. */
    formatValue?: ((value: number) => string) | undefined;
    /** The heading of the categories' column in the table. Default: "Category" (labels.chartCategory). */
    categoryLabel?: string | undefined;
    /** The plot's height in pixels; the width is the box's. Default: 240, or for a heatmap 32 a row plus 32 for the top edge and the axis, at least 80. */
    height?: number | undefined;
    /** Hides the legend under the chart: with a single series, or when the title already names each one. Default: false. */
    hideLegend?: boolean | undefined;
    /** Shows the chart or the same numbers as a table, controlled. */
    view?: ChartView | undefined;
    /** The view it starts in, uncontrolled. Default: 'chart'. */
    defaultView?: ChartView | undefined;
    /** Called when the "Show as table" or "Show as chart" button is pressed, with the view it asks for. */
    onViewChange?: ((view: ChartView) => void) | undefined;
    /** The numbers are on their way: sets aria-busy. Before the first ones arrive (no categories yet), the plot is a
        placeholder at its height (the table button disabled, the legend's line kept), and `loadingLabel` is said once, after the loader's delay. With numbers already
        shown, they stay until the new ones arrive. Default: false. */
    loading?: boolean | undefined;
    /** Said once as the placeholder appears ("Loading visitors"). Default: "Loading…" (labels.loading). */
    loadingLabel?: string | undefined;
}
/** A line, bar or area chart of a few series over the same categories, a donut of one series' shares, or a heatmap of a grid of values, drawn as SVG, with a summary, keyboard focus on each point and the same numbers as a table.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Chart: React.FC<ChartProps & React.RefAttributes<HTMLElement>>;

interface ChatProps extends React.HTMLAttributes<HTMLDivElement> {
    /** The messages, oldest first: ChatMessage and ChatDivider elements, each with a key. */
    children?: React.ReactNode;
    /** There are earlier messages to load: a "Load earlier messages" button at the top calls onLoadOlder. */
    hasOlder?: boolean | undefined;
    /** Called by the "Load earlier messages" button. Prepend the messages it brings: the reader stays where they were. */
    onLoadOlder?: (() => void) | undefined;
    /** Earlier messages are on their way: the button says so and is busy. Default: false. */
    loadingOlder?: boolean | undefined;
}
/** A conversation that stays at its newest message while the reader is there, with day dividers and earlier messages loaded on request.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Chat: React.FC<ChatProps & React.RefAttributes<HTMLDivElement>>;
interface ChatMessageProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** What the message says. Text keeps its line breaks. */
    children?: React.ReactNode;
    /** Who wrote it, shown above the text: a name, or a node. */
    author?: React.ReactNode | undefined;
    /** A picture of the author, such as <Avatar size="sm" />, beside the message. Decorative: the name says who it is. */
    avatar?: React.ReactNode | undefined;
    /** When it was sent: relative time today ("5 minutes ago"), the time of day after that ("9:41 AM"), since the day
     *  divider above says which day. The full date is on hover. */
    time?: Date | number | string | undefined;
    /** Written by the person reading: it sits at the end, in the primary tint, and is read as "You". Default: false. */
    own?: boolean | undefined;
    /** Leaves out the author and avatar, for the second and later messages in a row from the same person (the avatar's space stays). Default: false. */
    hideAuthor?: boolean | undefined;
    /** An own message on its way ('sending', "Sending…" under it) or one that didn't go ('failed', "Not sent" and a Retry button with onRetry). */
    status?: 'sending' | 'failed' | undefined;
    /** Called by the "Try again" button of a failed message. */
    onRetry?: (() => void) | undefined;
    /** Files sent with it, under the text: Attachment elements. */
    attachments?: React.ReactNode | undefined;
    /** The text is still arriving (a streamed reply): marked aria-busy, so screen readers wait for it whole. Default: false. */
    streaming?: boolean | undefined;
    /** A reply that hasn't started yet: "Thinking…" in place of the text, said once by screen readers. Its words replace it when they come. Default: false. */
    thinking?: boolean | undefined;
    /** How the reply was reached (an assistant's reasoning), in a section closed by default above the text. */
    reasoning?: React.ReactNode | undefined;
    /** How long the reasoning took, in seconds, for the section's toggle: "Thought for 12 seconds". Without it, "Reasoning". */
    reasoningTime?: number | undefined;
    /** Which version of a regenerated reply this is, from 1, with branches (how many) and onBranchChange: shows
     *  "2 / 3" between previous and next buttons under the text. */
    branch?: number | undefined;
    /** How many versions of the reply there are; 2 or more shows the switcher. */
    branches?: number | undefined;
    /** Called with the version to show, from 1, when previous or next is pressed. */
    onBranchChange?: ((branch: number) => void) | undefined;
    /** The steps taken on the way to the reply (tools called, searches), above the text: a ChatSteps list. */
    steps?: readonly ChatStep[] | undefined;
}
/** One message in a Chat: author, avatar, time, text and attachments, with sending and failed states.
 *  @beta */
declare const ChatMessage: React.FC<ChatMessageProps & React.RefAttributes<HTMLDivElement>>;
type ChatStepStatus = 'running' | 'done' | 'failed';
interface ChatStep {
    /** Kept across renders, so a step keeps its place as the list grows. */
    id: string;
    /** What the step does, in words: "Searching the help center". */
    label: React.ReactNode;
    status: ChatStepStatus;
    /** One line more, such as what it found or why it failed. */
    detail?: React.ReactNode | undefined;
}
interface ChatStepsProps extends React.HTMLAttributes<HTMLOListElement> {
    /** The steps an assistant takes on its way to a reply (tool calls, searches), in order. */
    steps: readonly ChatStep[];
}
/** An assistant's steps on its way to a reply, such as the tools it calls, each in progress, done or failed, in words
 *  as well as by its icon. Put it in a ChatMessage, above the text.
 *  @beta */
declare const ChatSteps: React.FC<ChatStepsProps & React.RefAttributes<HTMLOListElement>>;
type ChatApprovalStatus = 'pending' | 'approved' | 'denied';
interface ChatApprovalProps extends React.HTMLAttributes<HTMLDivElement> {
    /** What the assistant will do, in words: "Refund order 1042 ($24.00)". It names the card, and stays as its record. */
    children: React.ReactNode;
    /** More about it, such as the command it will run or the fields it will change. */
    detail?: React.ReactNode | undefined;
    /** 'pending' (default) asks; 'approved' and 'denied' leave a one-line record of the answer. */
    status?: ChatApprovalStatus | undefined;
    /** Called by Approve: do the thing, then set status to 'approved'. */
    onApprove?: (() => void) | undefined;
    /** Called by Deny: set status to 'denied'. */
    onDeny?: (() => void) | undefined;
}
/** An assistant asks before it acts: what it will do, in words, with Approve and Deny. Once answered (status), it
 *  becomes a one-line record, said to screen readers, and focus moves to it from the button that was pressed.
 *  @beta */
declare const ChatApproval: React.FC<ChatApprovalProps & React.RefAttributes<HTMLDivElement>>;
type ChatFeedback = 'good' | 'bad';
interface ChatReplyActionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** The reply's text, for a Copy button: or a function that returns it when pressed. Without it, no Copy. */
    copyText?: string | (() => string | Promise<string>) | undefined;
    /** Called by a Regenerate button (ask for another version; show it with ChatMessage's branch). Without it, no Regenerate. */
    onRegenerate?: (() => void) | undefined;
    /** What the person said of this reply: 'good', 'bad', or null for nothing (controlled). Use with onFeedback. */
    feedback?: ChatFeedback | null | undefined;
    /** Called with 'good' or 'bad' when Helpful or Not helpful is pressed, or null when the pressed one is pressed again
     *  to take it back. Without it, no feedback buttons. */
    onFeedback?: ((feedback: ChatFeedback | null) => void) | undefined;
}
/** The row under an assistant's reply: Copy, Regenerate, and Helpful / Not helpful, each there only when given. A
 *  rating is a toggle, said back to screen readers ("Thanks, noted"), and pressing it again takes it back. Put it in
 *  ChatMessage's children, after the text.
 *  @beta */
declare const ChatReplyActions: React.FC<ChatReplyActionsProps & React.RefAttributes<HTMLDivElement>>;
interface ChatCitationProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    /** Where the source is. */
    href: string;
    /** Its number in the reply, from 1. */
    index: number;
    /** The source's name; its host ("docs.example.com") when left out. */
    children?: React.ReactNode;
}
/** A numbered source in an assistant's reply ("1 docs.example.com"), as a real link. Wrap it in a HoverCard for a
 *  preview of the page.
 *  @beta */
declare const ChatCitation: React.FC<ChatCitationProps & React.RefAttributes<HTMLAnchorElement>>;
interface ChatDividerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** The day the messages after it were sent: "Today", "Yesterday", or the date in the locale's words. */
    date?: Date | number | string | undefined;
    /** Your own words in place of the date, such as "New messages". */
    children?: React.ReactNode;
}
/** A line between messages that names the day they were sent, or says what follows.
 *  @beta */
declare const ChatDivider: React.FC<ChatDividerProps & React.RefAttributes<HTMLDivElement>>;
interface ChatComposerProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'defaultValue' | 'children'> {
    /** The text in the field (controlled). Use with onValueChange. */
    value?: string | undefined;
    /** The text it starts with (uncontrolled). */
    defaultValue?: string | undefined;
    /** Called as the text changes. */
    onValueChange?: ((value: string) => void) | undefined;
    /** Called with the text when it's sent, by the send button or Enter (Shift+Enter starts a new line). Uncontrolled, the field then empties. */
    onSend?: ((text: string) => void) | undefined;
    /** A reply is streaming: the send button becomes a stop button that calls onStop (without onStop, Send stays, off until
     *  the reply is done). Typing stays possible. Default: false. */
    streaming?: boolean | undefined;
    /** Called by the stop button while streaming. */
    onStop?: (() => void) | undefined;
    /** The field's placeholder. Its name stays "Message" (or aria-label). */
    placeholder?: string | undefined;
    /** Turns the field and buttons off. Default: false. */
    disabled?: boolean | undefined;
    /** Above the field: the files about to be sent, as Attachment elements. */
    attachments?: React.ReactNode | undefined;
    /** Before the send button: more buttons, such as one that attaches a file. */
    actions?: React.ReactNode | undefined;
    /** The longest the field grows before it scrolls, in lines. Default: 6. */
    maxRows?: number | undefined;
}
/** The field and send button under a Chat: Enter sends, Shift+Enter starts a new line, and a stop button while a reply streams.
 *  @beta */
declare const ChatComposer: React.FC<ChatComposerProps & React.RefAttributes<HTMLFormElement>>;

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
    /** 'sm' (14px box, text-xs), 'md' (16px, text-sm, default) or 'lg' (20px, text-base). */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** The label, next to the box; a click on it toggles the box. Without one, give the checkbox an aria-label. */
    children?: React.ReactNode | undefined;
    /** A second, muted line under the label, linked to the checkbox with aria-describedby. */
    description?: React.ReactNode | undefined;
    /** The "some" state, such as a select-all box when only some rows are picked: a dash, announced as mixed. Set it from your state; a click clears it natively. */
    indeterminate?: boolean | undefined;
    /** A danger border (while unchecked) and focus ring, and aria-invalid. */
    invalid?: boolean | undefined;
    /** 'plain' or 'card': the box, label and description in a bordered card that's pressed as a whole, with a 2px
     *  primary border once checked. In a CheckboxGroup, the group's variant by default. */
    variant?: 'plain' | 'card' | undefined;
    /** 'end' (the label after the box, default) or 'start' (the box at the end of the row or card). In a CheckboxGroup, the group's by default. */
    labelPlacement?: 'start' | 'end' | undefined;
    /** An icon before the label, in a column of its own, so the label and description share one edge: an Icon's icon,
     *  or any element, such as a logo. Decoration only: the label says it too. */
    icon?: IconSource | undefined;
    /** Focusable and read out (aria-readonly), but a click or Space doesn't change it; a checked box is still submitted. */
    readOnly?: boolean | undefined;
    /** In a CheckboxGroup: the box that checks or clears every other box. It's checked when all are, and indeterminate when some are. Leave out value. */
    selectAll?: boolean | undefined;
    /** Called with the new checked state and details (event: the change event), after onChange: the same shape as ToggleButton's onPressedChange. */
    onCheckedChange?: ((checked: boolean, details: {
        event: React.ChangeEvent<HTMLInputElement>;
    }) => void) | undefined;
}
/** V is the boxes' value type: string (or number) as you use them, inferred from value, defaultValue or onValueChange. */
interface CheckboxGroupProps<V extends string | number = string | number> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
    /** The checked boxes' values (controlled). Use with onValueChange. */
    value?: readonly V[] | undefined;
    /** The values checked at first (uncontrolled). Default: none. */
    defaultValue?: readonly V[] | undefined;
    /** Called with the new list of checked values (in the boxes' order) and details (event: the change event). */
    onValueChange?: ((value: V[], details: {
        event: React.ChangeEvent<HTMLInputElement>;
    }) => void) | undefined;
    /** The boxes' name, so each checked one is submitted with its value; a generated one by default. */
    name?: string | undefined;
    /** 'vertical' (stacked, default) or 'horizontal' (a wrapping row). */
    orientation?: 'vertical' | 'horizontal' | undefined;
    /** The boxes' size, unless a Checkbox sets its own. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** 'plain' (a box beside its label) or 'card' (each box a bordered card, for add-ons, features and other choices
     *  with a description), unless a Checkbox sets its own. Default: 'plain'. */
    variant?: 'plain' | 'card' | undefined;
    /** 'end' (each label after its box, default) or 'start' (the box at the end of the row or card, every one in
     *  a line at the edge), unless a Checkbox sets its own. */
    labelPlacement?: 'start' | 'end' | undefined;
    /** A danger border on every unchecked box, and aria-invalid on the group. Field sets it from its error. */
    invalid?: boolean | undefined;
    /** Disables every box. */
    disabled?: boolean | undefined;
    /** At least one box must be checked: aria-required on the group, and the browser won't submit the form until one is. */
    required?: boolean | undefined;
    /** Every box shows its state without letting it change: focusable and read out (aria-readonly), and a form still
     *  sends the checked ones, unlike disabled. */
    readOnly?: boolean | undefined;
    /** The Checkbox elements, at any depth. */
    children?: React.ReactNode | undefined;
}
/** Any number of choices from a set of Checkboxes: a <div role="group"> that names them, holds the checked values and passes size, invalid, disabled and required down. A Checkbox with selectAll checks or clears the rest. */
declare const CheckboxGroup: (<V extends string | number = string | number>(props: CheckboxGroupProps<V> & React.RefAttributes<HTMLDivElement>) => React.ReactElement | null) & {
    displayName?: string;
};
/** A native checkbox with its label (ref, checked, onChange and every input attribute go to the <input>); className and style go to the <label> around it. */
declare const Checkbox: React.FC<CheckboxProps & React.RefAttributes<HTMLInputElement>>;

interface CodeBlockProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
    /** The code, as text. A last line break is left out. */
    code: string;
    /** The language, shown in the header when there's no title ("tsx", "sh"), and set as data-language and a
        language-* class on the <code>, for a highlighter to find. */
    language?: string | undefined;
    /** A title or file name in the header ("App.tsx"). It also names the code's scroll area. */
    title?: React.ReactNode | undefined;
    /** Numbers each line, at the start, out of the text you select and copy. Default: false. */
    lineNumbers?: boolean | undefined;
    /** The first line's number, with lineNumbers. Default: 1. */
    startLine?: number | undefined;
    /** Lines to mark, by number: single lines and [from, to] ranges, such as [2, [5, 7]]. Each is a <mark>, with a bar
        at its start as well as a tint. */
    highlight?: ReadonlyArray<number | readonly [number, number]> | undefined;
    /** Wraps long lines instead of scrolling sideways. Default: false. */
    wrap?: boolean | undefined;
    /** Shows the copy button in the header, which copies the whole code. Default: true. */
    copyable?: boolean | undefined;
}
/** Code to read and copy: a <pre> in a framed box with an optional title, line numbers, marked lines and a copy button. Scrolls sideways (with the keyboard too) or wraps.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const CodeBlock: React.FC<CodeBlockProps & React.RefAttributes<HTMLDivElement>>;

/** A swatch: its color as hex, and its name in words ("Ocean"), which is what screen readers say. */
interface ColorSwatch {
    value: string;
    label: string;
}
interface ColorPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** The colors to pick from: { value: "#1d4ed8", label: "Ocean" }, or a hex string, which gets a rough name from
        its color ("Dark blue", the colorName label) and its code as a tooltip. */
    swatches: ReadonlyArray<ColorSwatch | string>;
    /** The color, as #rrggbb (controlled). Use with onValueChange. null: none picked. */
    value?: string | null | undefined;
    /** The color at first (uncontrolled). */
    defaultValue?: string | null | undefined;
    /** Called with the new color, always lowercase #rrggbb, as it changes: also on every step while dragging in the
        browser's color picker, and as a hex code is typed. */
    onValueChange?: ((value: string) => void) | undefined;
    /** Called with the color once it's chosen: a swatch picked, the browser's color picker closed, or the hex field
        left or Enter pressed. Not while dragging or typing, so it fits saving or other costly work. */
    onValueCommit?: ((value: string) => void) | undefined;
    /** A hex field and the browser's color picker after the swatches, for any color. Default: true. */
    custom?: boolean | undefined;
    /** A color to check the picked one against (the background it goes on, or the text on it): shows the WCAG ratio. */
    contrastWith?: string | undefined;
    /** The ratio below which it warns. Default: 4.5 (text); 3 for large text and icons. */
    minContrast?: number | undefined;
    /** 'sm' (24px swatches), 'md' (32px, default) or 'lg' (44px swatches, a large hex field and 16px text: the touch-target size, beside lg fields and buttons). */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** Turns every swatch and the hex field off, as a disabled native control. */
    disabled?: boolean | undefined;
    /** Shows the color without letting it change: the swatches stay focusable and the group says it (aria-readonly), the hex field is read-only, the browser's color picker doesn't open, and a form still sends the color, unlike disabled. */
    readOnly?: boolean | undefined;
    /** Submits the color with a form, in a hidden input. */
    name?: string | undefined;
    /** The id of the form the color submits with, when the picker sits outside it (like an input's form attribute). */
    form?: string | undefined;
    /** A color must be picked: aria-required on the swatches, and a form isn't submitted without one. In a required Field, it's set for you. */
    required?: boolean | undefined;
    /** Marks the swatches invalid (aria-invalid). In a Field with an error, it's set for you. */
    invalid?: boolean | undefined;
}
/** Swatches to pick a color from, a hex field for any other, and a contrast check against a background. */
declare const ColorPicker: React.FC<ColorPickerProps & React.RefAttributes<HTMLDivElement>>;

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'children' | 'prefix'> {
    /** 'sm' (24px, text-xs), 'md' (32px, text-sm, default) or 'lg' (44px, text-base): the control heights, like Button. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** A danger border and focus ring, and aria-invalid. Say what's wrong in text next to it, linked with aria-describedby. */
    invalid?: boolean | undefined;
    /** A decorative icon inside the field, before the text: an icon name or an element. */
    startIcon?: IconSource | undefined;
    /** A decorative icon inside the field, after the text. */
    endIcon?: IconSource | undefined;
    /** Text inside the field, before what's typed, such as "https://" or "@". It's added to the field's description, so it's heard too. */
    prefix?: React.ReactNode | undefined;
    /** Text inside the field, after what's typed, such as "kg" or ".com". It's added to the field's description too. */
    suffix?: React.ReactNode | undefined;
    /** A character count at the end of the field, "12 / 50" with maxLength (text-colored once it's reached), read out
        only when few characters are left and at the limit. Linked to the field with aria-describedby. Default: false. */
    showCount?: boolean | undefined;
    /** Keeps the text in a pattern as people type, paste or delete, with the caret where they left it: 9 takes a digit,
        a a letter, A a letter in capitals, * a letter or digit; \ makes the next character plain; the rest shows as it is
        ("9999 9999 9999 9999", "99/99/9999", "AA99 **** **** ****"). value, defaultValue and onChange's
        event.target.value are the masked text. A digits-only mask gets the number keyboard on phones. */
    mask?: string | undefined;
    /** Buttons at the end of the field, inside its box: InputAction elements (copy, clear, show, "Apply" for a coupon).
        They come after the field in the Tab order, and are disabled with it. */
    actions?: React.ReactNode | undefined;
    /** Shows a × that empties the field once something is typed, and puts focus in it; onChange gets the empty value. Not while it's disabled or read-only. Default: false. */
    clearable?: boolean | undefined;
}
interface InputActionProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
    /** An icon for an icon-only action: an icon name or an element. Name it with label. */
    icon?: IconSource | undefined;
    /** The action's name. With an icon it's the button's accessible name; without one it's the
        words on the button, such as "Apply". */
    label: string;
}
/** A single-line text field: a native <input> (ref, value, onChange and every input attribute go to it) in a box that holds the icons; className and style go to the box. Label it with <label htmlFor> or aria-label. */
declare const Input: React.FC<InputProps & React.RefAttributes<HTMLInputElement>>;
/** A button inside an Input, at the end of its box: copy, clear, show or "Apply". Pass it in Input's actions.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const InputAction: React.FC<InputActionProps & React.RefAttributes<HTMLButtonElement>>;

/** V is the options' values, inferred from options or given, such as Combobox<"red" | "green">. */
type ComboboxOption<V extends string = string> = V | {
    value: V;
    label: string;
    description?: React.ReactNode;
    disabled?: boolean;
};
/** Options under a heading, as Select's optgroup: { label, options }. disabled turns off every option in it. */
interface ComboboxOptionGroup<V extends string = string> {
    label: string;
    options: readonly ComboboxOption<V>[];
    disabled?: boolean;
}
interface ComboboxBaseProps<V extends string = string> extends Omit<InputProps, 'type' | 'actions' | 'showCount' | 'prefix' | 'suffix' | 'value' | 'defaultValue' | 'endIcon' | 'onChange'> {
    /** The choices: strings, or { value, label, description, disabled }. The label is what's typed to find it and shown once picked.
        Groups { label, options } put options under a heading; a group with no match left hides its heading.
        With loadOptions, the ones shown before anything has loaded (or leave it out). */
    options?: readonly (ComboboxOption<V> | ComboboxOptionGroup<V>)[] | undefined;
    /** Loads the options for the typed text, such as from a server: called after typing pauses (debounce), and with ""
        when the list first opens. The signal aborts when newer text is typed or the field goes away, so a slow answer
        for "ca" never replaces the one for "can". The list shows the loading row while it waits and the loadFailed
        message if it rejects; filtering is then yours (filter is ignored). */
    loadOptions?: ((text: string, context: {
        signal: AbortSignal;
    }) => Promise<readonly (ComboboxOption<V> | ComboboxOptionGroup<V>)[]>) | undefined;
    /** With loadOptions, how long typing must pause before loading, in ms. Default: 250. */
    debounce?: number | undefined;
    /** The text in the field (controlled). Use with onInputValueChange, which is called with every change to it. */
    inputValue?: string | undefined;
    /** The text in the field at first (uncontrolled). Default: the picked option's label, or "". */
    defaultInputValue?: string | undefined;
    /** Called whenever the field's text changes: as it's typed, and when picking, clearing, Escape or leaving the
        field puts a label back. For loading options from a server (with filter={false} and loading), or with inputValue. */
    onInputValueChange?: ((text: string) => void) | undefined;
    /** How typing narrows the list. Default: options whose label contains the text, ignoring case, accents and width ("lodz" finds "Łódź", "strasse" finds "Straße"). false shows every option (filter them yourself). */
    filter?: (false | ((option: {
        value: V;
        label: string;
    }, text: string) => boolean)) | undefined;
    /** Whether the list is open (controlled). Use with onOpenChange. */
    open?: boolean | undefined;
    /** Whether the list is open at first (uncontrolled). Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when the list asks to open or close, with why: { reason: 'trigger' (typing, the arrow keys, a click or the
        chevron) | 'escape' | 'blur' (focus left the field) | 'select' (an option was picked, or Enter with none) | 'api' (the form was reset) }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
    /** Shows a × that clears the selection once something is picked. Default: false. */
    clearable?: boolean | undefined;
    /** Shows a loading row in the list. Default: false. */
    loading?: boolean | undefined;
    /** Shown when nothing matches. Default: "No results". */
    emptyText?: React.ReactNode | undefined;
    /** Shown while loading. Default: "Loading…". */
    loadingText?: string | undefined;
    /** The chevron button's name. Default: the showOptions label ("Show options"). */
    toggleLabel?: string | undefined;
    /** The × button's name. Default: the clearValue label, "Clear" and the field's label ("Clear Country"), or "Clear" when it has none. */
    clearLabel?: string | undefined;
    /** Lets people add an option that isn't listed: while the typed text isn't an option's label, the list ends with
        'Add "text"' (the createOption label). Picking it calls onCreate with the text (trimmed); return the new option's
        value to pick it (and add the option to options), or nothing to leave the pick to you. */
    onCreate?: ((text: string) => V | void) | undefined;
    /** Shows at most this many matching options, with "+12 more, keep typing" under them (the moreResults label), said
        with the count once typing stops. For long lists where the first few matches are enough. Default: every match. */
    limit?: number | undefined;
}
/** Picks one option. */
interface ComboboxSingleProps<V extends string = string> extends ComboboxBaseProps<V> {
    /** Picks one option (default); true picks any number, as tags. */
    multiple?: false | undefined;
    /** true: the typed text is the value and the options only suggest (see ComboboxFreeTextProps). */
    freeText?: false | undefined;
    /** The selected value (controlled), or null. Use with onValueChange. */
    value?: V | null | undefined;
    /** The value selected at first (uncontrolled). */
    defaultValue?: V | null | undefined;
    /** Called with the picked value, or null when the field is emptied or cleared. */
    onValueChange?: ((value: V | null) => void) | undefined;
}
/** Free text is the value; the options only suggest. */
interface ComboboxFreeTextProps<V extends string = string> extends ComboboxBaseProps<V> {
    /** The typed text is the value, and the options are suggestions: picking one puts its label in the field, Escape
        and leaving the field keep what's typed, and Enter with no suggestion active sends the form. For a search box, a
        city or a job title where anything may be typed. */
    freeText: true;
    /** Completes the text in the field with the first suggestion that starts with it, the added part selected, so
        typing on replaces it and Delete removes it (aria-autocomplete="both"). Default: false. */
    inlineComplete?: boolean | undefined;
    /** Free text is one value: multiple doesn't apply. */
    multiple?: false | undefined;
    /** The text (controlled), or null when the field is empty. Use with onValueChange. */
    value?: string | null | undefined;
    /** The text at first (uncontrolled). */
    defaultValue?: string | null | undefined;
    /** Called with the text as it's typed or a suggestion is picked, or null when the field is emptied. */
    onValueChange?: ((value: string | null) => void) | undefined;
}
/** Picks any number of options, each shown as a tag in the field. */
interface ComboboxMultipleProps<V extends string = string> extends ComboboxBaseProps<V> {
    /** Picks any number of options: each shows as a removable tag before the text, picking toggles an option and keeps
        the list open, and Backspace in the empty field removes the last tag. */
    multiple: true;
    /** Tags are picked options: freeText doesn't apply. */
    freeText?: false | undefined;
    /** The selected values in order (controlled). Use with onValueChange. */
    value?: readonly V[] | undefined;
    /** The values selected at first (uncontrolled). */
    defaultValue?: readonly V[] | undefined;
    /** Called with every selected value, in the order they were picked. */
    onValueChange?: ((value: V[]) => void) | undefined;
}
type ComboboxProps<V extends string = string> = ComboboxSingleProps<V> | ComboboxMultipleProps<V> | ComboboxFreeTextProps<V>;
/** A text field with a list of options that narrows as you type; picks one listed option. */
declare const Combobox: (<V extends string = string>(props: ComboboxProps<V> & React.RefAttributes<HTMLInputElement>) => React.ReactElement | null) & {
    displayName?: string;
};

interface DialogProps extends Omit<React.DialogHTMLAttributes<HTMLDialogElement>, 'title' | 'open'> {
    /** Whether it's open. Controlled: close it yourself in onOpenChange. */
    open?: boolean | undefined;
    /** Open at first, then it closes itself (uncontrolled), for one shown on arrival. Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called with false when people ask to close it, and why: { reason: 'escape' | 'close' (the ×) | 'outside' (the backdrop) | 'api' (the browser closed it) }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
    /** The heading, which also names the dialog. */
    title?: React.ReactNode | undefined;
    /** A muted line under the title, read when the dialog opens. */
    description?: React.ReactNode | undefined;
    /** Buttons at the bottom end: the main action last. */
    footer?: React.ReactNode | undefined;
    /** 'sm' 384px, 'md' 512px (default) or 'lg' 672px wide, at most the screen less 16px each side. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** An alert dialog (role="alertdialog") for a confirmation that needs an answer: no close button, and the backdrop doesn't close it. Escape still does. */
    alert?: boolean | undefined;
    /** Shows the × in the corner. Default: true (false for alert). */
    closeButton?: boolean | undefined;
    /** The × button's name. Default: 'Close'. */
    closeLabel?: string | undefined;
    /** Whether a click on the backdrop closes it. Default: true (false for alert). */
    closeOnBackdrop?: boolean | undefined;
    /** Fills the screen: true always, 'mobile' under 640px wide (a long form on a phone). Default: false. */
    fullScreen?: boolean | 'mobile' | undefined;
    /** The element that takes focus when it opens, instead of the first that can (the ×) or one marked data-autofocus: the safe choice in a confirmation (Cancel), or the field people came to fill. */
    initialFocus?: React.RefObject<HTMLElement | null> | undefined;
    /** Where focus goes when it closes, instead of back to what opened it: the next row after deleting one, whose own button is gone. Used when it's on the page then; otherwise focus goes back to the opener. */
    finalFocus?: React.RefObject<HTMLElement | null> | undefined;
    /** There are changes that would be lost: Escape, the ×, the backdrop or the browser closing it first ask "Discard changes?" (an alert dialog, Keep editing focused), and onOpenChange(false) comes only after Discard. Leaving the page asks too (beforeunload). Your own Cancel button closes it directly, so ask there yourself if it should. Default: false. */
    unsaved?: boolean | undefined;
}
/** A modal dialog on the native <dialog>: a title, content and actions, over a dimmed page. */
declare const Dialog: React.FC<DialogProps & React.RefAttributes<HTMLDialogElement>>;
/** Asks "Discard changes?" before a form or page with unsaved changes is left: the browser asks on leaving the page, and `await confirm()` before moving away inside the app. Render `dialog`. */
declare function useUnsavedChanges(unsaved: boolean): {
    confirm: () => Promise<boolean>;
    dialog: React.ReactElement | null;
};

/** One command or page in the palette. */
interface Command {
    /** Unique among the commands. */
    id: string;
    /** What it does or where it goes, in a few words ("New project", "Settings"). What's typed is matched against it. */
    label: string;
    /** The heading it's listed under ("Pages", "Actions"), in the order groups first appear. Default: "Commands". */
    group?: string | undefined;
    /** A line under the label saying more ("Color scheme, density and language"). Shown muted, read after the label and matched like keywords. */
    description?: string | undefined;
    /** More words that find it, not shown ("preferences" for Settings). */
    keywords?: string[] | undefined;
    /** An icon before the label: a name or an icon from serupa-ds/icons. */
    icon?: React.ReactNode | IconData | undefined;
    /** Keys shown after the label in Kbd (["mod", "N"]). Shown only: set the shortcut itself up with useShortcut. */
    shortcut?: string[] | undefined;
    /** A page to go to when it's chosen, with no onSelect. */
    href?: string | undefined;
    /** Shown but can't be chosen. */
    disabled?: boolean | undefined;
    /** Runs when it's chosen, after the palette has closed. */
    onSelect?: (() => void) | undefined;
}
interface CommandPaletteProps extends Omit<DialogProps, 'title' | 'description' | 'footer' | 'alert' | 'children' | 'size' | 'fullScreen' | 'initialFocus' | 'closeButton' | 'closeLabel' | 'onSelect' | 'unsaved'> {
    /** The commands and pages it searches, in the order they're listed before anything is typed. */
    commands: Command[];
    /** Runs for any command chosen, after the palette has closed and after the command's own onSelect. */
    onSelect?: ((command: Command) => void) | undefined;
    /** The keys that open it anywhere on the page (default ["mod", "K"]: ⌘K on Apple devices, Ctrl+K elsewhere); false for none. */
    hotkey?: string[] | false | undefined;
    /** The search field's placeholder and name. Default: "Search commands and pages" (labels.searchCommands). */
    placeholder?: string | undefined;
    /** Shown when nothing matches. Default: "No matching commands" (labels.noCommands). */
    emptyText?: React.ReactNode | undefined;
    /** How many it lists at most while searching, the best matches first. Default: 50. */
    limit?: number | undefined;
    /** What's in the search field (controlled): an opening then keeps it, selected so typing replaces it, so you can open
     *  the palette on a search or on the last one. Use with onQueryChange. */
    query?: string | undefined;
    /** Called with what's typed, as it changes (and with "" when an opening clears it): to fetch the commands that match
     *  from a server, with filter={false} and loading. */
    onQueryChange?: ((query: string) => void) | undefined;
    /** false: lists the commands as given, in their order, as the ones your search found (what was typed is still marked
     *  in them). Default: true, it filters and sorts them itself. */
    filter?: boolean | undefined;
    /** Shows a loading row under what's listed and marks the list busy; "nothing matches" waits until it ends. Default: false. */
    loading?: boolean | undefined;
    /** Shown while loading. Default: "Loading…" (labels.loading). */
    loadingText?: string | undefined;
}
/** A ⌘K search over commands and pages in a dialog: type to filter, arrows to move, Enter to run.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const CommandPalette: React.FC<CommandPaletteProps & React.RefAttributes<HTMLDialogElement>>;

type ContainerSize = 'prose' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
    /** The widest the content gets: 'prose' 672px (reading), 'md' 768, 'lg' 1024, 'xl' 1280 (default), '2xl' 1536 or 'full'. */
    size?: ContainerSize | undefined;
    /** Side padding that grows with the screen (16, 24 from 640px, 32 from 1024px), outside the maximum width and never
     *  less than the screen's safe area (a notch). It follows the screen's width, not the space the Container is in.
     *  Default: true. */
    padded?: boolean | undefined;
    /** The element. Default: 'div'. */
    as?: 'div' | 'main' | 'section' | 'header' | 'footer' | 'article' | undefined;
}
/** Centers content with a maximum width and responsive side padding. */
declare const Container: React.FC<ContainerProps & React.RefAttributes<HTMLElement>>;

interface PopoverProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'title' | 'role'> {
    /** The element that opens it: one element that can take focus, such as a Button. It gets aria-expanded and aria-controls. */
    trigger: React.ReactElement;
    /** What's inside: text, a form, links, buttons. A function gets close(), for a Cancel or Done button. */
    children: React.ReactNode | ((close: () => void) => React.ReactNode);
    /** A heading at the top that names the popover. */
    title?: React.ReactNode | undefined;
    /** The title's heading level, to fit the page's outline. Default: 2, as in Dialog. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
    /** Where it goes: 'bottom' (default), 'top', 'left', 'right', with '-start' or '-end'. It flips when there's no room. */
    placement?: Placement | undefined;
    /** Open it yourself (controlled), with onOpenChange. */
    open?: boolean | undefined;
    /** Open at first (uncontrolled). Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when it asks to open or close, with why: { reason: 'trigger' | 'escape' | 'outside' | 'blur' | 'close' }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
    /** Its name for screen readers when it has no title. */
    'aria-label'?: string | undefined;
    /** Show it as a sheet along the bottom of the screen, full width, instead of next to its trigger: true always,
        'mobile' under 640px (the sm breakpoint), where a panel by a button is small to tap and covers what's around it. */
    sheet?: boolean | 'mobile' | undefined;
    /** Where focus goes when it opens: 'first' (default: the first control inside, or the panel), 'panel', or a ref to
        an element inside, as Dialog's initialFocus takes. */
    initialFocus?: 'first' | 'panel' | React.RefObject<HTMLElement | null> | undefined;
    /** Where focus goes when Escape or close() closes it, as Dialog's finalFocus: this element if it's still on the
        page, else the trigger. */
    finalFocus?: React.RefObject<HTMLElement | null> | undefined;
    /** Classes on the panel. The other HTML attributes (id, data-*, aria-*) and the ref go on the panel too. */
    className?: string | undefined;
    /** Styles on the panel. */
    style?: React.CSSProperties | undefined;
}
/** A small non-modal dialog next to its trigger, for interactive content: a form, filters, details. */
declare const Popover: React.FC<PopoverProps & React.RefAttributes<HTMLDivElement>>;

interface ContextualHelpProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'title' | 'role'> {
    /** What the help says: a sentence or two, and a link to more if there is more. */
    children: React.ReactNode;
    /** A short heading at the top of the panel ("What's a workspace?"). */
    title?: React.ReactNode | undefined;
    /** The title's heading level, to fit the page's outline. Default: 3. */
    headingLevel?: PopoverProps['headingLevel'];
    /** `help` (default): a question mark, for how something works. `info`: an "i", for extra facts about a value. */
    variant?: 'help' | 'info' | undefined;
    /** The button's name for screen readers. Default: labels.contextualHelp ("Help") or labels.contextualInfo
        ("Information"); name the topic when several share a page ("Help: billing address"). */
    label?: string | undefined;
    /** Where the panel goes beside the button. Default: 'bottom-start'. It flips when there's no room. */
    placement?: PopoverProps['placement'];
    /** Open it yourself (controlled), with onOpenChange. */
    open?: boolean | undefined;
    /** Open at first (uncontrolled). Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when it asks to open or close, with why. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
}
/** A small "?" or "i" button beside a label or value that opens a short explanation in a non-modal popover.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const ContextualHelp: React.FC<ContextualHelpProps & React.RefAttributes<HTMLDivElement>>;

interface CopyButtonProps extends Omit<ButtonAsButtonProps, 'value' | 'onCopy' | 'icon' | 'startIcon' | 'endIcon' | 'loading' | 'loadingLabel' | 'loadingText'> {
    /** What to copy: the text, or a function that returns it (or a promise of it) when the button is pressed. */
    value: string | (() => string | Promise<string>);
    /** The button's text. Default: "Copy" (labels.copy). */
    children?: React.ReactNode | undefined;
    /** What it shows and announces once it has copied. Default: "Copied" (labels.copied). */
    copiedLabel?: string | undefined;
    /** Shows only the icon, named by children (or "Copy") as its aria-label and tooltip. Default: false. */
    iconOnly?: boolean | undefined;
    /** How long it shows "Copied", in ms. Default: 2000. */
    timeout?: number | undefined;
    /** Called with the text once it's on the clipboard. */
    onCopy?: ((text: string) => void) | undefined;
    /** Called when the browser refuses (no permission, an insecure page). The button also announces labels.copyFailed. */
    onCopyError?: ((error: unknown) => void) | undefined;
}
/** A button that copies text to the clipboard, then shows "Copied" with a check and says so to screen readers. */
declare const CopyButton: React.FC<CopyButtonProps & React.RefAttributes<HTMLButtonElement>>;

interface CountdownProps extends Omit<React.TimeHTMLAttributes<HTMLTimeElement>, 'children' | 'dateTime'> {
    /** When it ends: a Date, a timestamp in ms, or a string Date can read ("2026-11-14T18:00:00Z"). It keeps its own
        clock from there. Pass this or `seconds`. */
    to?: Date | number | string | undefined;
    /** The time left, in seconds, when your app keeps the clock: a timer the server owns, or one that's paused. It shows
        this and doesn't tick; pass a new value as it changes, and it says the steps it crosses as `to` does. */
    seconds?: number | undefined;
    /** What it counts down to, in the page's language: "Offer ends in", "Time left". It names the timer, and starts
        each announcement ("Offer ends in: 5 minutes"). */
    label: string;
    /** 'clock' (default): "4:59", "1:04:59". 'words': "4 minutes, 59 seconds". */
    format?: 'clock' | 'words' | undefined;
    /** The times left, in seconds, at which it's said aloud, once each. Default: an hour, 30, 10, 5, 2 and 1 minutes,
        30 and 10 seconds. [] says nothing until it ends; the time left is always there to read. */
    announceAt?: readonly number[] | undefined;
    /** Shown in place of the time once it ends, and said aloud: "The offer has ended". Default: the time at zero. */
    endText?: string | undefined;
    /** Called once when it reaches zero, or as it mounts when `to` has already passed. */
    onEnd?: (() => void) | undefined;
    /** A locale for this one; otherwise the SerupaProvider's, else the browser's. */
    locale?: string | undefined;
}
/** The time left as a clock, in the locale's digits: "4:59", "1:04:59", "50:00:00" (hours past a day keep counting). */
declare function countdownClock(seconds: number, locale?: string): string;
/** The time left in words, in the locale's language: "4 minutes, 59 seconds", "2 days, 3 hours", "0 seconds". */
declare function countdownWords(seconds: number, locale?: string): string;
/** The time left until a moment, as a clock or in words; said aloud at a few steps, not every second. */
declare const Countdown: React.FC<CountdownProps & React.RefAttributes<HTMLTimeElement>>;

/** A row of data: any object; its id is read from the `rowKey` field ("id" by default). */
type DataGridRow = Record<string, unknown>;
/** One column of rows of type R: its key must be one of R's fields, and format gets an R. */
interface DataGridColumn<R extends object = DataGridRow> {
    /** The row field it shows, and its id in a change. */
    key: Extract<keyof R, string>;
    /** The column's header text. */
    header: string;
    /** Whether its cells can be edited and pasted into. Default: false. */
    editable?: boolean | undefined;
    /** Where its text sits: "start" (the default), "center", or "end" for numbers (tabular figures). */
    align?: 'start' | 'center' | 'end' | undefined;
    /** Its width, as CSS (120, "8rem", "20%"). Default: as wide as its content needs. */
    width?: number | string | undefined;
    /** The cell's text from the row: what's shown, edited, copied and searched. Default: the field as a string. */
    format?: ((row: R) => string) | undefined;
}
/** One cell changed: by an edit, a paste, or Delete. `value` is the text typed or pasted; parse it yourself. */
interface DataGridCellChange {
    rowId: string;
    column: string;
    value: string;
}
/** What onRowsChange says besides the new rows: each cell that changed. */
interface DataGridRowsChangeDetails {
    changes: DataGridCellChange[];
}
/** Typed by its rows: `<DataGrid rows={people} columns={…} />` checks each column's key against a person's fields. */
interface DataGridProps<R extends object = DataGridRow> extends Omit<React.TableHTMLAttributes<HTMLTableElement>, 'rows'> {
    /** The columns, in order. */
    columns: DataGridColumn<R>[];
    /** The rows, in order. */
    rows: R[];
    /** The field that holds each row's id. Default: "id". */
    rowKey?: Extract<keyof R, string> | undefined;
    /** Called with the new rows after an edit, a paste or Delete over a range, each changed field set to the text
     *  typed or pasted, and every cell that changed in `details.changes`. Set rows from it, or parse the changes
     *  yourself; a change you don't take shows the old text again. Without it, nothing is editable. */
    onRowsChange?: ((rows: R[], details: DataGridRowsChangeDetails) => void) | undefined;
    /** The cells' size: "sm", "md" (the default) or "lg" (16px text, rows at least 44px, for touch). */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** Keeps the header row in view while the grid scrolls inside a frame with a height (give it one with
     *  containerProps), so the column names stay in sight far down a long grid. The cell the keyboard moves to scrolls
     *  in below the header, not under it. Default: false. */
    stickyHeader?: boolean | undefined;
    /** Props for the scrolling frame around the grid, such as `style={{ maxHeight: 480 }}` for stickyHeader. */
    containerProps?: React.HTMLAttributes<HTMLDivElement> | undefined;
    /** Its rows are loading (or reloading): sets aria-busy, and while there are no rows yet, shows placeholder rows
     *  the height of real ones. Default: false. */
    loading?: boolean | undefined;
    /** How many placeholder rows show while loading with no rows: about as many as will load. Default: 3. */
    loadingRows?: number | undefined;
    /** Said once as the placeholders appear ("Loading timesheet"), after the loader's delay. Default: "Loading…" (labels.loading). */
    loadingLabel?: string | undefined;
    /** Shown in one row across every column when there are no rows and it isn't loading: an EmptyState when there are
     *  none, or an Alert with Retry when they didn't load. */
    message?: React.ReactNode;
}
/** A grid of cells to move through with the arrow keys, edit in place, select, copy and paste, like a spreadsheet.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const DataGrid: <R extends object = DataGridRow>(props: DataGridProps<R> & {
    ref?: React.Ref<HTMLTableElement> | undefined;
}) => React.ReactElement;

/** One of the three boxes. */
type DatePart = 'day' | 'month' | 'year';
/** What's wrong with what's typed, for the app's error message, or null when it's a real date within min and max.
 *  "empty": nothing typed. "missing-day", "missing-month", "missing-year": that box is empty, or the year has fewer
 *  than 4 digits. "not-a-date": every box is filled but they don't make a date (31 April, month 13, a letter).
 *  "before-min", "after-max": a real date outside min or max. */
type DateFieldProblem = 'empty' | 'missing-day' | 'missing-month' | 'missing-year' | 'not-a-date' | 'before-min' | 'after-max';
/** What onValueChange tells besides the value. */
interface DateFieldChangeDetails {
    /** What's in each box, as typed (digits in any script are read as 0–9). */
    day: string;
    month: string;
    year: string;
    /** What's wrong, or null for a real date within min and max. */
    problem: DateFieldProblem | null;
    /** The boxes the problem is in, for marking only those (all three for a date that's out of range). */
    parts: DatePart[];
    /** What changed it: typing in a box, a whole date pasted into one, the × of a clearable one, or the form's reset. */
    reason: 'type' | 'paste' | 'clear' | 'reset';
}
interface DateFieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** The date (controlled), as YYYY-MM-DD, or "" while the boxes don't make a date. Use with onValueChange. Setting ""
     *  empties the boxes only when they held a date: a part typed so far stays. */
    value?: string | undefined;
    /** The date at first (uncontrolled), as YYYY-MM-DD, such as one saved before; form.reset() goes back to it. */
    defaultValue?: string | undefined;
    /** Called on every change with the date as YYYY-MM-DD ("" until the boxes make a real date), and what's typed and
     *  what's wrong, so the app can word its error. A date outside min or max still comes as its value, with a problem. */
    onValueChange?: ((value: string, details: DateFieldChangeDetails) => void) | undefined;
    /** The earliest date that's right, as YYYY-MM-DD. Earlier ones say "before-min"; nothing stops them being typed. */
    min?: string | undefined;
    /** The latest date that's right, as YYYY-MM-DD. Later ones say "after-max". */
    max?: string | undefined;
    /** The boxes' order. Default: the locale's (day month year for id-ID and en-GB, month day year for en-US). */
    order?: 'dmy' | 'mdy' | 'ymd' | undefined;
    /** "bday" for a date of birth: the boxes ask the browser for bday-day, bday-month and bday-year, so it can fill
     *  them. Default: "off", as no other date has autofill fields. */
    autoComplete?: 'bday' | 'off' | undefined;
    /** Sends the date as YYYY-MM-DD with a form, in a hidden input ("" while the boxes don't make a date). */
    name?: string | undefined;
    /** The id of a form elsewhere on the page that the hidden input belongs to. */
    form?: string | undefined;
    /** A date must be given: aria-required on the boxes, and a form isn't sent while they're empty (they're marked and
     *  the first takes focus; a Field's error says why). In a required Field, aria-required is set for you. */
    required?: boolean | undefined;
    /** Turns the three boxes off. */
    disabled?: boolean | undefined;
    /** Shows the date without letting it change: the boxes stay focusable and read out as read-only, and a form still sends the date, unlike disabled. A pasted date changes nothing either. */
    readOnly?: boolean | undefined;
    /** Marks the date invalid: aria-invalid and the danger border on the first box that's wrong, or on all three
     *  when it's about the whole date.
     *  Field sets it from its error. */
    invalid?: boolean | undefined;
    /** Shows a × after the boxes that empties all three once something is typed, and puts focus in the first. Not while it's disabled or read-only. Default: false. */
    clearable?: boolean | undefined;
    /** The boxes' size, as Input's. Default: "md". */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** The month as a number box ("number", the default) or a menu of the locale's month names ("select"), for people
     *  who know the month by name. The value is the same either way. */
    monthInput?: 'number' | 'select' | undefined;
}
/** A date typed as day, month and year in three boxes, for dates people know: a date of birth, a document's dates.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const DateField: React.FC<DateFieldProps & React.RefAttributes<HTMLDivElement>>;

interface DatePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'children'> {
    /** The chosen day (controlled), or null. Use with onValueChange. A "yyyy-mm-dd" string is that day, wherever the
        browser is (a Date made from one is UTC midnight, the day before west of Greenwich). */
    value?: Date | string | null | undefined;
    /** The chosen day at first (uncontrolled), as a Date or "yyyy-mm-dd". */
    defaultValue?: Date | string | null | undefined;
    /** Called with the new day (local midnight) and details (iso: the same day as "yyyy-mm-dd"), or null and iso null when the field is cleared. */
    onValueChange?: ((value: Date | null, details: {
        iso: string | null;
    }) => void) | undefined;
    /** Called when typed text is put back on blur or Enter: "unreadable" when it isn't a date, "unavailable" when it
        is one that can't be chosen (outside min..max, or isDateDisabled). The field also says so to screen readers. */
    onInvalidInput?: ((text: string, reason: 'unreadable' | 'unavailable') => void) | undefined;
    /** The earliest and latest days that can be chosen, as Dates or "yyyy-mm-dd". */
    min?: Date | string | undefined;
    /** The latest day that can be chosen, as a Date or "yyyy-mm-dd". */
    max?: Date | string | undefined;
    /** Days that can't be chosen, such as weekends. */
    isDateDisabled?: ((date: Date) => boolean) | undefined;
    /** A BCP 47 locale for the typed format, names and first day of the week. Default: the nearest SerupaProvider's locale, else the browser's. */
    locale?: string | undefined;
    /** The calendar system the popup's months follow, as Calendar's calendar: "persian", "islamic-umalqura",
        "buddhist", "japanese" or "roc". The typed date stays Gregorian, so it reads back as the same day. Default:
        "gregory". */
    calendar?: CalendarSystem | undefined;
    /** 0 Sunday … 6 Saturday. Default: the locale's. */
    weekStartsOn?: number | undefined;
    /** A column of week numbers before the days (ISO 8601), as Calendar's weekNumbers. Default: false. */
    weekNumbers?: boolean | undefined;
    /** 'sm', 'md' (default) or 'lg', like Input. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** A danger border and aria-invalid, like Input. */
    invalid?: boolean | undefined;
    /** Shows a × that empties the field once a date is in it, and puts focus in it. Not while it's disabled or read-only. Default: false. */
    clearable?: boolean | undefined;
    /** The calendar button's name. Default: "Choose a date". */
    buttonLabel?: string | undefined;
    /** Shortcuts beside the calendar in the popup: true for "Today", "Tomorrow" and "In a week", or your own, as on
        Calendar. Picking one picks its day and closes the popup. */
    presets?: boolean | DatePreset[] | undefined;
    /** Whether the calendar popup shows (controlled). Use with onOpenChange. Opened this way, focus stays where it is. */
    open?: boolean | undefined;
    /** Shows the calendar popup at first (uncontrolled), without moving focus into it. Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when the popup asks to open or close, with why: { reason: 'trigger' | 'escape' | 'outside' | 'blur' | 'select' | 'api' }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
}
/** A date field: type a date or pick one from a calendar popover. */
declare const DatePicker: React.FC<DatePickerProps & React.RefAttributes<HTMLInputElement>>;

/** A range of days; either end can be empty while it's being chosen. */
interface DateRange {
    start: Date | null;
    end: Date | null;
}
/** A range as given to DateRangePicker: each end a Date, a plain "yyyy-mm-dd" string for that local day, or null. */
interface DateRangeInput {
    start: Date | string | null;
    end: Date | string | null;
}
/** A shortcut beside the months (DateRangePicker presets): its name and the range it picks, each end a Date or
    "yyyy-mm-dd", or a function that gives one when the list draws (so "This quarter" follows today). */
interface DateRangePreset {
    label: string;
    value: DateRangeInput | (() => DateRangeInput);
}
interface DateRangePickerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'defaultValue' | 'onChange'> {
    /** The chosen range (controlled). Use with onValueChange. Each end a Date or a plain "yyyy-mm-dd" string. */
    value?: DateRangeInput | undefined;
    /** The chosen range at first (uncontrolled). */
    defaultValue?: DateRangeInput | undefined;
    /** Called with the new range whenever either end changes (local midnights), and details (iso: the same range as "yyyy-mm-dd" strings). */
    onValueChange?: ((value: DateRange, details: {
        iso: {
            start: string | null;
            end: string | null;
        };
    }) => void) | undefined;
    /** Called when typed text is put back on blur or Enter: "unreadable" when it isn't a date, "unavailable" when it
        is one that can't be chosen (outside min..max, or isDateDisabled). The field also says so to screen readers. */
    onInvalidInput?: ((text: string, reason: 'unreadable' | 'unavailable') => void) | undefined;
    /** The earliest and latest days that can be chosen, as Dates or "yyyy-mm-dd". */
    min?: Date | string | undefined;
    /** The latest day that can be chosen, as a Date or "yyyy-mm-dd". */
    max?: Date | string | undefined;
    /** Days that can't be the start or end, such as holidays. They can sit inside a range. */
    isDateDisabled?: ((date: Date) => boolean) | undefined;
    /** A BCP 47 locale for the typed format, names and first day of the week. Default: the nearest SerupaProvider's locale, else the browser's. */
    locale?: string | undefined;
    /** The calendar system the popup's months follow, as Calendar's calendar: "persian", "islamic-umalqura",
        "buddhist", "japanese" or "roc". The typed date stays Gregorian, so it reads back as the same day. Default:
        "gregory". */
    calendar?: CalendarSystem | undefined;
    /** 0 Sunday … 6 Saturday. Default: the locale's. */
    weekStartsOn?: number | undefined;
    /** A column of week numbers before the days (ISO 8601), as Calendar's weekNumbers. Default: false. */
    weekNumbers?: boolean | undefined;
    /** 'sm', 'md' (default) or 'lg', like Input. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** Marks both fields invalid (aria-invalid and the error border), as on Input. */
    invalid?: boolean | undefined;
    /** Turns both fields and the calendar button off, as a disabled native control. */
    disabled?: boolean | undefined;
    /** Shows the dates without letting them change, as a read-only <input>. */
    readOnly?: boolean | undefined;
    /** Both fields are required: a form won't submit until each end has a date, as with a required <input>. */
    required?: boolean | undefined;
    /** The start field's id, so a Field or <label htmlFor> focuses it. */
    id?: string | undefined;
    /** Names for the two fields. Default: "Start date" and "End date". */
    startLabel?: string | undefined;
    /** The end field's name. Default: "End date". */
    endLabel?: string | undefined;
    /** Form names: hidden inputs send each end as yyyy-mm-dd. */
    startName?: string | undefined;
    /** The form name the end date is sent under, as yyyy-mm-dd. */
    endName?: string | undefined;
    /** The id of a form to submit and reset with, when it isn't inside one, as the form attribute of an input. */
    form?: string | undefined;
    /** Shows a × that empties the field (both ends) once a date is in it, and puts focus in the start. Not while it's disabled or read-only. Default: false. */
    clearable?: boolean | undefined;
    /** The calendar button's name. Default: "Choose dates". */
    buttonLabel?: string | undefined;
    /** Months shown side by side in the popup: 1 or 2 (default). A screen under 640px shows one either way. */
    months?: 1 | 2 | undefined;
    /** Shortcuts beside the months in the popup: true for "Today", "Yesterday", "Last 7 days", "Last 30 days", "This
        month" and "Last month", or your own. Picking one sets the range and closes the popup, as DatePicker's do. One whose start or end can't be chosen is disabled. */
    presets?: boolean | DateRangePreset[] | undefined;
    /** Whether the calendar popup shows (controlled). Use with onOpenChange. Opened this way, focus stays where it is. */
    open?: boolean | undefined;
    /** Shows the calendar popup at first (uncontrolled), without moving focus into it. Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when the popup asks to open or close, with why: { reason: 'trigger' | 'escape' | 'outside' | 'blur' | 'select' | 'api' }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
}
/** Two date fields for a start and end, with a two-month calendar popup to pick the range. */
declare const DateRangePicker: React.FC<DateRangePickerProps & React.RefAttributes<HTMLSpanElement>>;

/** How a term sits beside its details. */
type DescriptionListLayout = 'stacked' | 'inline' | 'split';
interface DescriptionListProps extends React.HTMLAttributes<HTMLDListElement> {
    /** `inline` (default): the term in a column beside its details, stacked when the list is narrower than 480px.
     *  `stacked`: the term above its details. `split`: the term at the start and the details at the end of one row,
     *  wrapping under it when both don't fit (totals, settings, shortcuts). */
    layout?: DescriptionListLayout | undefined;
    /** A hairline between items. */
    dividers?: boolean | undefined;
    /** DescriptionItem children. */
    children?: React.ReactNode | undefined;
}
/** A list of terms and their details: a record's fields, an order's totals, a set of shortcuts. A `<dl>` whose items
 *  are DescriptionItem.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const DescriptionList: React.FC<DescriptionListProps & React.RefAttributes<HTMLDListElement>>;
interface DescriptionItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** The term: what the details describe ("Owner", "Subtotal"). */
    term: React.ReactNode;
    /** The details. Several values can go in one item; long ones wrap anywhere rather than widen the list. */
    children?: React.ReactNode | undefined;
    /** A stronger row, such as an order's total. */
    emphasis?: boolean | undefined;
}
/** One term and its details in a DescriptionList: a `<div>` holding a `<dt>` and a `<dd>`. */
declare const DescriptionItem: React.FC<DescriptionItemProps & React.RefAttributes<HTMLDivElement>>;

interface DividerProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
    /** 'horizontal' (default) or 'vertical' (between items in a row: it takes the row's height). */
    orientation?: 'horizontal' | 'vertical' | undefined;
    /** Text in the middle of a horizontal line, such as "or". */
    label?: React.ReactNode | undefined;
    /** Leaves it out of the accessibility tree, when it's only decoration. Default: false. */
    decorative?: boolean | undefined;
    /** Over a photo or a colored panel: 'dark' draws the line and label in white for dark media, 'light' in black for
        light media, the same in every theme. */
    surface?: 'dark' | 'light' | undefined;
}
/** A line between content, horizontal or vertical, with an optional label such as "or". */
declare const Divider: React.FC<DividerProps & React.RefAttributes<HTMLElement>>;

/** Where a Drawer sits: a physical edge, or the edge the reading starts or ends at. */
type DrawerPlacement = 'start' | 'end' | 'top' | 'bottom';
interface DrawerProps extends Omit<React.DialogHTMLAttributes<HTMLDialogElement>, 'title' | 'open'> {
    /** Whether it's open. Controlled: close it yourself in onOpenChange. */
    open?: boolean | undefined;
    /** Open at first, then it closes itself (uncontrolled), for one shown on arrival. Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called with false when people ask to close it, and why: { reason: 'escape' | 'close' (the ×) | 'outside' (the backdrop) | 'swipe' | 'api' (the browser closed it) }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
    /** The edge it slides in from: 'end' (default), 'start', 'top' or 'bottom'. Start and end are the edges the reading
        starts and ends at: 'end' is the right in a left-to-right page and the left in a right-to-left one. */
    placement?: DrawerPlacement | undefined;
    /** The width of a left or right drawer: 'sm' 320px, 'md' 384px (default) or 'lg' 512px, at most the screen. Top and bottom drawers fit their content. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** The heading, which also names the drawer. */
    title?: React.ReactNode | undefined;
    /** A muted line under the title, read when it opens. */
    description?: React.ReactNode | undefined;
    /** Buttons pinned to the bottom, under a line: the main action last. */
    footer?: React.ReactNode | undefined;
    /** Shows the × in the corner. Default: true. */
    closeButton?: boolean | undefined;
    /** The × button's name. Default: 'Close'. */
    closeLabel?: string | undefined;
    /** Whether a click on the backdrop closes it. Default: true. */
    closeOnBackdrop?: boolean | undefined;
    /** false: a side panel next to the page instead of over it. No backdrop, the page stays usable and scrolls, and
        focus can leave it; Escape inside it and the × still close it. Default: true. */
    modal?: boolean | undefined;
    /** A touch drag toward its edge closes it (onOpenChange(false, { reason: 'swipe' })). Top and bottom drawers
        are dragged by the header or footer, so the body still scrolls. Default: true. */
    swipeToClose?: boolean | undefined;
    /** The element that takes focus when it opens, instead of the first that can (the ×) or one marked data-autofocus: the field people came to fill. */
    initialFocus?: React.RefObject<HTMLElement | null> | undefined;
    /** Where focus goes when it closes, instead of back to what had it before (taken when that's gone): the next row after the one it deleted, say. */
    finalFocus?: React.RefObject<HTMLElement | null> | undefined;
    /** There are changes that would be lost: Escape, the ×, the backdrop, a swipe or the browser closing it first ask "Discard changes?" (an alert dialog, Keep editing focused), and onOpenChange(false) comes only after Discard. Leaving the page asks too (beforeunload). Your own Cancel button closes it directly, so ask there yourself if it should. Default: false. */
    unsaved?: boolean | undefined;
    /** A bottom drawer as a sheet that stops at these heights, as shares of the screen's height from the shortest
        ([0.5, 0.9]): a drag on its handle or header moves it between them, a press on the handle goes to the next
        (back to the shortest from the tallest), and a drag down from the shortest closes it. Bottom drawers only. */
    snapPoints?: readonly number[] | undefined;
    /** Which snap point it's at, from 0 (controlled). Use with onSnapChange. */
    snap?: number | undefined;
    /** Which snap point it opens at, from 0 (uncontrolled). Default: 0, the shortest. */
    defaultSnap?: number | undefined;
    /** Called with the snap point it moves to, from a drag or the handle. */
    onSnapChange?: ((snap: number) => void) | undefined;
}
/** A modal panel that slides in from an edge: navigation, filters, details. */
declare const Drawer: React.FC<DrawerProps & React.RefAttributes<HTMLDialogElement>>;

/** A unit a duration is given in or written down to. */
type DurationUnit = 'millisecond' | 'second' | 'minute' | 'hour' | 'day';
/** How it's written: 'long' ("1 hour, 30 minutes"), 'short' ("1 hr, 30 min"), 'narrow' ("1h 30m") or 'digital' ("1:30:00"). */
type DurationDisplay = 'long' | 'short' | 'narrow' | 'digital';
interface FormatDurationOptions {
    /** The unit `value` is in. Default: 'second'. */
    unit?: DurationUnit | undefined;
    /** Default: 'short'. */
    display?: DurationDisplay | undefined;
    /** The finest unit shown; the rest is rounded to it. Default: the unit given ('second' for milliseconds, 'minute' for hours and days, so 1.5 hours is "1 hr, 30 min"). */
    smallest?: Exclude<DurationUnit, 'millisecond'> | undefined;
    /** The biggest unit shown; more of it keeps counting ("36 hours" with 'hour'). Default: 'day'; with 'digital', 'hour',
     *  left out under an hour ("0:45"), and said outright it's kept ("0:00:45"). */
    largest?: Exclude<DurationUnit, 'millisecond'> | undefined;
}
interface DurationProps extends Omit<React.TimeHTMLAttributes<HTMLTimeElement>, 'children' | 'dateTime'>, FormatDurationOptions {
    /** How long, in `unit` (seconds unless said otherwise). A negative one is written as its size; NaN renders an empty element. */
    value: number;
    /** A locale for this one; otherwise the SerupaProvider's, else the browser's. */
    locale?: string | undefined;
}
/** A duration in the locale's words or as a clock: formatDuration(5400) is "1 hr, 30 min", { display: 'long' }
 *  "1 hour, 30 minutes", { display: 'digital' } "1:30:00". Units that are 0 are left out of the words; a duration
 *  of 0 is "0" of the smallest unit. "" for a value that isn't a number.
 *  @beta New with Duration. */
declare function formatDuration(value: number, locale?: string, options?: FormatDurationOptions): string;
/** The same duration for machines: an ISO 8601 duration, "PT1H30M", "P2DT3H", "PT0S". */
declare function isoDuration(value: number, options?: Pick<FormatDurationOptions, 'unit' | 'smallest'>): string;
/** How long something takes or took, written the way the reader's locale writes it: a recipe's prep, a lesson, a video, a timesheet's total. */
declare const Duration: React.FC<DurationProps & React.RefAttributes<HTMLTimeElement>>;

interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** A picture of what's missing: an icon name ('inbox', 'search_off') or an element (an illustration). */
    icon?: IconSource | undefined;
    /** What's empty, in a few words: "No projects yet". */
    title: React.ReactNode;
    /** What it means or what to do next. */
    description?: React.ReactNode | undefined;
    /** One or two Buttons: the way out ("New project"). */
    actions?: React.ReactNode | undefined;
    /** 'md' (default) or 'sm' (inside a card, a table or a menu). */
    size?: 'sm' | 'md' | undefined;
    /** 'plain' (default) or 'dashed': a dashed frame, for a drop zone or a slot to fill. */
    variant?: 'plain' | 'dashed' | undefined;
    /** The title's heading level, to fit the page outline: 1 when it is the whole page, such as an error page. Default: 3. */
    headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
    /** Says the title and description to screen readers once, politely, as it appears: for a result shown after a search
        or a filter ("No results for “mars”"), which would otherwise appear in silence. Not for an empty page on arrival. Default: false. */
    announce?: boolean | undefined;
    /** After a search that found nothing: searches to try instead, such as a spelling fix ("Did you mean: mars").
        Each is a link-style button that calls onSuggestion; without onSuggestion they're plain text. */
    suggestions?: string[] | undefined;
    /** Called with the suggestion picked: run that search. */
    onSuggestion?: ((suggestion: string) => void) | undefined;
    /** Adds a "Clear filters" button after the actions, which calls this: the usual way out of no results. */
    onClearFilters?: (() => void) | undefined;
}
/** What to show when there's nothing yet: an icon, a title, a description and the action that fills it. */
declare const EmptyState: React.FC<EmptyStateProps & React.RefAttributes<HTMLDivElement>>;

interface ErrorBoundaryFallbackProps {
    /** What was thrown. */
    error: unknown;
    /** Clears the error and renders the children again. */
    reset: () => void;
}
interface ErrorBoundaryProps {
    /** The part of the page to guard. */
    children?: React.ReactNode | undefined;
    /** What to show instead when something inside throws while rendering. Default: a danger Alert with a title, a
        description and a "Try again" button. A function gets { error, reset }. */
    fallback?: (React.ReactNode | ((props: ErrorBoundaryFallbackProps) => React.ReactNode)) | undefined;
    /** The default fallback's title. Default: "Something went wrong" (the errorTitle label). */
    title?: React.ReactNode | undefined;
    /** The default fallback's message. Default: "This part of the page couldn’t load." (errorDescription). */
    description?: React.ReactNode | undefined;
    /** Called with the error and React's component stack, for logging or reporting. */
    onError?: ((error: unknown, info: React.ErrorInfo) => void) | undefined;
    /** Called when the error is cleared: Try again, reset(), or a change in resetKeys. */
    onReset?: (() => void) | undefined;
    /** Values that, when one changes, clear the error and render the children again (a route, an id). */
    resetKeys?: ReadonlyArray<unknown> | undefined;
    /** A class for the default fallback's box. */
    className?: string | undefined;
}
/** Catches a render error in its children and shows a fallback with "Try again", so one broken part doesn't take the page down. */
declare const ErrorBoundary: React.FC<ErrorBoundaryProps>;

/** One error in the summary: the field it's about and what's wrong. */
interface ErrorSummaryItem {
    /** The id of the field (the <input>, <select> or <textarea>, or a group's first control) the error is about. */
    field: string;
    /** What's wrong and how to fix it, as the field's own error says it ("Enter your email address"). */
    message: React.ReactNode;
}
interface ErrorSummaryProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** The errors, in the order of the fields on the page. With none, nothing renders. Inside FormErrors, leave it out to
     *  list the form's messages still showing, each linking to its field. */
    errors?: readonly ErrorSummaryItem[] | undefined;
    /** The heading. Default: "There is a problem", or "There are N problems". */
    title?: React.ReactNode | undefined;
    /** The heading's level, h2 to h6, to fit the page's outline. Default: 2. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
    /** Text under the heading, before the list. */
    description?: React.ReactNode | undefined;
    /** Moves focus to the summary when it appears (a submit that failed), so it's read out and seen first. Default: true. */
    autoFocus?: boolean | undefined;
}
/** After a failed submit: a heading and a list of the form's errors, each a link that moves focus to its field. */
declare const ErrorSummary: React.FC<ErrorSummaryProps & React.RefAttributes<HTMLDivElement>>;

/** One event. The app expands repeating events into their occurrences and marks them with repeating. */
interface CalendarEvent {
    /** Unique among the events: the key, and what onEventClick hands back with the event. */
    id: string;
    /** What it is, shown on the day and read first. */
    title: string;
    /** When it starts: a Date, or an ISO string ("2025-03-04T10:00", or "2025-03-04" for a whole day). */
    start: Date | string;
    /** When it ends, as start. An event that runs past midnight shows on each of its days. Default: start. */
    end?: Date | string | undefined;
    /** Takes the whole day (or days): shown first, without a time. A "yyyy-mm-dd" start is all day too. */
    allDay?: boolean | undefined;
    /** One occurrence of a repeating event: "Repeats" is said after its time, and a mark shows it. */
    repeating?: boolean | undefined;
    /** Its color, beside its title (the meaning is in the title, never the color alone). Default: 'primary'. */
    tone?: 'primary' | 'info' | 'success' | 'warning' | 'danger' | undefined;
}
/** EventCalendar's views. */
type EventCalendarView = 'month' | 'week' | 'day' | 'agenda';
interface EventCalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'onChange' | 'defaultValue'> {
    /** The events to show. Those in the shown month (or week, or day) are drawn. */
    events: readonly CalendarEvent[];
    /** Called when an event is clicked, or pressed with Enter or Space, with the event: open its details from here. */
    onEventClick?: ((event: CalendarEvent) => void) | undefined;
    /** The month shown (controlled): any day in it. Use with onMonthChange. */
    month?: Date | undefined;
    /** The month shown at first: any day in it. The week and day views open on that day's week, or that day. Default: today's. */
    defaultMonth?: Date | undefined;
    /** Called with the month's first day when Previous, Next, Today or the keyboard changes it. */
    onMonthChange?: ((month: Date) => void) | undefined;
    /** 'month' (a grid of weeks), 'week' or 'day' (the days' hours, with the events placed at their times) or 'agenda'
     *  (a list of the days with events), controlled. Use with onViewChange. */
    view?: EventCalendarView | undefined;
    /** The view at first. Default: 'month'. Below 640px wide the month and the week show as the agenda, which fits a phone; the day stays. */
    defaultView?: EventCalendarView | undefined;
    /** Called when the view switch changes the view. */
    onViewChange?: ((view: EventCalendarView) => void) | undefined;
    /** The most a day shows; past it, the last place shows "+N more", which opens all of them. Default: 3. */
    maxPerDay?: number | undefined;
    /** A BCP 47 locale for month, weekday and time names and the first day of the week. Default: the nearest SerupaProvider's locale, else the browser's. */
    locale?: string | undefined;
    /** 0 Sunday … 6 Saturday. Default: the locale's. */
    weekStartsOn?: number | undefined;
    /** The month title's heading level, 2 (default) to 6, to fit the page's outline. The agenda's days are one below it. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
    /** Called when an empty time is chosen to add an event: a press on a day's empty space (in the month, the whole
     *  day; in the week and day views, the hour from the half hour pressed), a drag down a day's hours (by quarter
     *  hours), or Enter or Space on a day (the whole day). Open your form for a new event from here. */
    onSlotSelect?: ((slot: CalendarSlot) => void) | undefined;
    /** Called when an event is dragged to another day or time, its end dragged in the week and day views, or it's moved
     *  with Shift and the arrow keys, with the event and its new times. Given, events can be moved: update events with
     *  the new times, or they go back. A press without a drag stays onEventClick, the form alternative to dragging. */
    onEventMove?: ((event: CalendarEvent, change: CalendarSlot) => void) | undefined;
}
/** A span of time on the calendar: an empty one chosen (onSlotSelect), or an event's new times (onEventMove). As
 *  a CalendarEvent's dates: a whole day (allDay) is its midnight at both ends, and days run from start's to end's. */
interface CalendarSlot {
    start: Date;
    end: Date;
    allDay: boolean;
}
/** A month of events, in a grid or as an agenda, with keyboard navigation by day.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const EventCalendar: React.FC<EventCalendarProps & React.RefAttributes<HTMLDivElement>>;

type FabPlacement = 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start' | 'static';
interface FabProps extends Omit<ButtonAsButtonProps, 'icon' | 'startIcon' | 'endIcon' | 'children' | 'variant' | 'size' | 'aria-label'> {
    /** The icon: a custom or Material Symbols name ("add") or any element. */
    icon: IconSource;
    /** What the button does. Shown next to the icon when extended; otherwise its aria-label, and a Tooltip on hover and keyboard focus. */
    label: string;
    /** Shows the label next to the icon (an extended FAB). 'auto': extended, and while the page scrolls down it
     *  shrinks to its icon, so it covers less of what people read; scrolling up, or back to the top, brings the label
     *  back. Its name stays the label either way. Default: false. */
    extended?: boolean | 'auto' | undefined;
    /** 'md' (default, 56px) or 'sm' (40px). */
    size?: 'sm' | 'md' | undefined;
    /** Where it's fixed on the screen: 'bottom-end' (default), 'bottom-start', 'top-end' or 'top-start', 24px from the corner; 'static' leaves the placing to you. */
    placement?: FabPlacement | undefined;
}
/** A floating action button: the screen's main action, round and raised, fixed to a corner. */
declare const Fab: React.FC<FabProps & React.RefAttributes<HTMLButtonElement>>;

/** One of a FabMenu's actions: its words (always shown), an icon, and what it does. */
interface FabMenuAction {
    /** The action's words, shown in the menu: "New folder". */
    label: string;
    /** An icon before the words: a Material Symbols name or any element. */
    icon?: IconSource | undefined;
    /** Called when it's picked (a press, Enter or Space); the menu then closes. */
    onSelect: () => void;
    /** Still reachable with the keys, but can't be picked. */
    disabled?: boolean | undefined;
    /** Danger colors, for deleting. */
    destructive?: boolean | undefined;
}
interface FabMenuProps extends Omit<FabProps, 'onClick'> {
    /** The actions the button opens, 3 to 6, each with its words shown: "New document", "New folder", "Upload". */
    actions: readonly FabMenuAction[];
    /** Open it yourself (controlled), with onOpenChange. */
    open?: boolean | undefined;
    /** Called when it opens or closes. */
    onOpenChange?: ((open: boolean) => void) | undefined;
}
/** A floating action button that opens a few related actions, each with its words shown.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const FabMenu: React.FC<FabMenuProps & React.RefAttributes<HTMLButtonElement>>;

interface FieldProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
    /** The label: a <label> linked to the control, or with group, the fieldset's <legend>. */
    label?: React.ReactNode | undefined;
    /** Help text under the control (text-muted); added to the control's aria-describedby. An error takes its place
     *  while there is one, so write the error to say again what the hint asks for ("Use 12 characters or more"). */
    hint?: React.ReactNode | undefined;
    /** An error message under the control (danger-text, with an icon); makes the control invalid and is added to its aria-describedby. */
    error?: React.ReactNode | undefined;
    /** Advice that doesn't block: a message under the control (warning-text, with an icon), such as "A project with
     *  this name was archived last year". The control stays valid and the form can be sent. Added to its
     *  aria-describedby and said politely when it appears. An error takes its place while there is one. */
    warning?: React.ReactNode | undefined;
    /** While the answer is being checked, often on the server: the words that say so ("Checking the address…"), with a
     *  small spinner, under the control. Added to its aria-describedby and said politely; the field has aria-busy. It
     *  takes the place of a warning, and an error takes its place. */
    checking?: React.ReactNode | undefined;
    /** A * after the label (hidden from screen readers) and aria-required on the control; with group, "Required" in words in the legend for screen readers. Add the control's own required for the browser's check. */
    required?: boolean | undefined;
    /** "(optional)" after the label, or your own words. Ignored with required. */
    optional?: boolean | string | undefined;
    /** Disables the control (with group, every control in the fieldset) and draws the label and hint in disabled-text. */
    disabled?: boolean | undefined;
    /** A <fieldset> with a <legend> for a set of checkboxes or radios; the hint and error describe the fieldset. */
    group?: boolean | undefined;
    /** 'vertical' (default): label, control, hint and error stacked. 'horizontal': the label in a column at the start
     *  (--field-label-width) on the control's first line, with the control, hint and error beside it, for dense
     *  settings forms; it stacks again when the field is too narrow for both. Not with group. */
    orientation?: 'vertical' | 'horizontal' | undefined;
    /** The control's name in the form, which picks its message from a surrounding FormErrors. Default: the name of the
     *  control passed as the Field's child. */
    name?: string | undefined;
    /** The control's id; by default the control's own id, or a generated one. */
    id?: string | undefined;
    /** One control (Input, Textarea, Select or any element), or with group, the set. */
    children?: React.ReactNode | undefined;
}
/** A label, an optional hint and an error message around one form control, wired up for screen readers. className, ref and other attributes go to the outer element (a <fieldset> with group). */
declare const Field: React.FC<FieldProps & React.RefAttributes<HTMLElement>>;
interface FormErrorsProps {
    /** The form's errors by field name, as the server sent them after a submit: { email: "That email is taken" }. Each
     *  Field inside shows its own, and an ErrorSummary inside with no errors of its own lists them all. A new object
     *  (the next submit) shows them all again; null or {} clears them. */
    errors?: Readonly<Record<string, React.ReactNode>> | null | undefined;
    /** The form, or the part of it the errors are about. */
    children?: React.ReactNode | undefined;
}
/** A form's errors by field name, from the server: each Field inside shows its own, and an ErrorSummary lists them. */
declare function FormErrors(props: FormErrorsProps): React.ReactElement;

/** What each row's render function gets beside the row's value. */
interface FieldListRow<T> {
    /** The row's place, from 0. */
    index: number;
    /** The row's name, from itemLabel ("Phone 2"). */
    label: string;
    /** A native form name for one of the row's fields: name("number") is "phones[1].number", and name() is
     *  "phones[1]". Undefined without the list's name. */
    name: (field?: string) => string | undefined;
    /** Changes the row's value: a new value, or a function of the current one. */
    update: (next: T | ((row: T) => T)) => void;
    /** The error of the whole row, from errors, so its fields can show it as invalid. Undefined when errors names fields. */
    error: React.ReactNode;
    /** One field's error, from an errors entry that names it: `<Field label="Number" error={errorFor('number')}>` shows
     *  it under that field. */
    errorFor: (field: string) => React.ReactNode;
}
/** A row's errors by field: `{ number: 'Enter a number with its area code' }`. */
type FieldListRowErrors = Readonly<Record<string, React.ReactNode>>;
interface FieldListProps<T> extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, 'children' | 'onChange' | 'defaultValue'> {
    /** The list's name, its legend: "Phone numbers". */
    label: React.ReactNode;
    /** Words under the legend: what the list is for, or its limits. The list's error takes its place while there is one. */
    hint?: React.ReactNode | undefined;
    /** Each row's name, from its place (counted from 0): `(i) => 'Phone ' + (i + 1)`. Rows are groups with this name,
     *  their Remove buttons say it ("Remove Phone 2"), and adding or removing one is announced with it. */
    itemLabel: (index: number) => string;
    /** The rows' values, controlled. Use with onValueChange. */
    value?: readonly T[] | undefined;
    /** The rows' values to start with, uncontrolled. Default: min rows made by newItem. */
    defaultValue?: readonly T[] | undefined;
    /** Called with the new rows when one is added, removed, changed or moved. */
    onValueChange?: ((rows: T[]) => void) | undefined;
    /** Makes the value of a row people add: `() => ({ number: '' })`. */
    newItem: () => T;
    /** One row's fields, up to three side by side: `(row, { name, update }) => <Field …><Input …/></Field>`. */
    children: (row: T, state: FieldListRow<T>) => React.ReactNode;
    /** The Add button's words: "Add phone". */
    addLabel: string;
    /** The fewest rows: Remove is hidden while the list has this many. Default 0. */
    min?: number | undefined;
    /** The most rows: at this many, Add stays focusable but does nothing, and says why ("Limit reached: 5."). */
    max?: number | undefined;
    /** The start of each field's native form name ("phones"), so a plain form submit sends phones[0].number and so on. */
    name?: string | undefined;
    /** An error for the whole list ("Add at least one phone"), under the legend, where the hint goes. The hint is hidden while it shows, so say
     *  again what the hint asked for. */
    error?: React.ReactNode | undefined;
    /** An error for each row, by place. Name the field it's about, `{ number: 'Enter a number with its area code' }`, and
     *  the row's errorFor('number') gives it to that Field. Words alone are about the whole row, and show under it. */
    errors?: readonly (React.ReactNode | FieldListRowErrors)[] | undefined;
    /** People can put the rows in their own order, with a handle on each (SortableList). */
    reorderable?: boolean | undefined;
    /** Disables every field, Add and Remove (the fieldset's own disabled). */
    disabled?: boolean | undefined;
}
/** Rows people add and remove in a form, such as phone numbers or invoice lines, each a named group of a few fields.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const FieldList: <T>(props: FieldListProps<T> & {
    ref?: React.Ref<HTMLFieldSetElement> | undefined;
}) => React.ReactElement;

/** A file size for people: 1.5 MB, 820 kB, 12 bytes, in steps of 1000 (1 MB is 1,000,000 bytes, as macOS, iOS and
 *  Android count, so a maxSize of 5_000_000 is "5 MB"), with the names Intl gives every locale. In that locale's digits and units, en-US without one, the same as
 *  FormattedNumber format="bytes": formatFileSize(1_500_000, "id-ID") is "1,5 MB" (GR20). */
declare function formatFileSize(bytes: number, locale?: string): string;

/** Where a file's upload has got to, from fileStatus. */
interface FileUploadStatus {
    /** 'uploading': a bar under the name. 'done': "Complete" after the size. 'error': a danger message under the name, and a retry button with onRetry. */
    state: 'uploading' | 'done' | 'error';
    /** While uploading, how far along, from 0 to 100. Leave it out when you can't tell: the bar then moves on its own. */
    progress?: number | undefined;
    /** With 'error', what went wrong. Default: "Couldn’t upload". */
    message?: React.ReactNode | undefined;
}
type FileRejection = {
    file: File;
    reason: 'type' | 'size' | 'count' | 'folder' | 'duplicate';
    message: string;
};
interface FileUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'title'> {
    /** The chosen files (controlled). Use with onFilesChange. */
    files?: File[] | undefined;
    /** Called with the new list when files are added or removed. */
    onFilesChange?: ((files: File[]) => void) | undefined;
    /** Called with the files that weren't added and why. They're also listed under the drop area. */
    onReject?: ((rejections: FileRejection[]) => void) | undefined;
    /** File types to allow, as for <input accept>: "image/*,.pdf". */
    accept?: string | undefined;
    /** Allows several files. Default: false (a new file replaces the old one). */
    multiple?: boolean | undefined;
    /** The largest file allowed, in bytes. */
    maxSize?: number | undefined;
    /** The most files allowed, with multiple. */
    maxFiles?: number | undefined;
    /** Turns the drop area and its button off, as a disabled native control. */
    disabled?: boolean | undefined;
    /** A danger outline on the drop area, and aria-invalid on the native input; the choose button is described by the error (a button supports neither aria-invalid nor aria-errormessage). In a Field with an error, it's set for you. */
    invalid?: boolean | undefined;
    /** Required for the form's check (on the native input), and a hidden "Required" describing the choose button (a button can't carry aria-required). A required Field adds the hidden "Required" for you, but not the form's check: set required here too for that, as for any control in a Field. */
    required?: boolean | undefined;
    /** The chosen files are shown and submitted, but can't be changed: the choose button stays focusable (aria-disabled) and doesn't open the picker, dropped files are ignored and there are no remove buttons. */
    readOnly?: boolean | undefined;
    /** Submits the files with a form, through the native file input. */
    name?: string | undefined;
    /** The id of the form the files submit with, when the FileUpload sits outside it (like an input's form attribute). */
    form?: string | undefined;
    /** The drop area's title. Default: "Drag files here" ("Drag a file here" without multiple). */
    title?: React.ReactNode | undefined;
    /** The button's text. Default: "Choose files" ("Choose a file"). */
    buttonLabel?: string | undefined;
    /** A muted line, such as "PNG or JPG, up to 5 MB". */
    hint?: React.ReactNode | undefined;
    /** The remove buttons' names, given the file name. Default: (name) => `Remove ${name}`. */
    removeLabel?: ((name: string) => string) | undefined;
    /** Each chosen file's upload, when you upload as files are added: return { state, progress, message } for a file, or
        nothing when it isn't uploading. Screen readers hear when one finishes or fails. */
    fileStatus?: ((file: File) => FileUploadStatus | null | undefined) | undefined;
    /** Called by a failed file's retry button. Without it, a failed file has no retry button. */
    onRetry?: ((file: File) => void) | undefined;
    /** Shows a small picture of each image file in place of its type icon. Default: false. */
    thumbnails?: boolean | undefined;
}
/** A drop area and a button for choosing files, with the chosen files listed under it. */
declare const FileUpload: React.FC<FileUploadProps & React.RefAttributes<HTMLDivElement>>;

/** One choice in a select filter: a string is both its value and its label. */
type FilterOption = string | {
    value: string;
    label: string;
};
/** A field people can filter by, and the editor its chip opens. */
type FilterField = {
    id: string;
    label: string;
    type: 'select';
    options: FilterOption[];
    multiple?: boolean | undefined;
} | {
    id: string;
    label: string;
    type: 'date-range';
} | {
    id: string;
    label: string;
    type: 'boolean';
} | {
    id: string;
    label: string;
    type: 'text';
    placeholder?: string | undefined;
};
/** A filter's value: the chosen option(s), a date range ("yyyy-mm-dd" ends, either may be null), true, or a text. */
type FilterValue = string | string[] | boolean | {
    start: string | null;
    end: string | null;
};
/** Every active filter, by field id: plain data, so it can live in the URL. */
type FilterValues = Record<string, FilterValue>;
interface FilterBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'> {
    /** The fields people can filter by, in the order the "Add filter" menu lists them. */
    fields: FilterField[];
    /** The active filters (controlled). Use with onValueChange. */
    value?: FilterValues | undefined;
    /** The filters it starts with (uncontrolled). */
    defaultValue?: FilterValues | undefined;
    /** Called with every active filter when one is added, changed, removed or cleared. */
    onValueChange?: ((value: FilterValues) => void) | undefined;
    /** How many results the filters leave: shown at the end and announced when it changes. Leave it out to show nothing. */
    resultsCount?: number | undefined;
    /** Anything after the chips and before the count, such as a sort Select or a view switch. */
    actions?: React.ReactNode | undefined;
}
/** A row of removable filter chips, each opening its own editor, with "Add filter", "Clear all" and a results count.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const FilterBar: React.FC<FilterBarProps & React.RefAttributes<HTMLDivElement>>;

/** A schema from any library that follows Standard Schema v1: Zod, Valibot, ArkType and others. */
interface StandardSchemaV1<Input = unknown, Output = Input> {
    /** The library's own Standard Schema properties. */
    readonly '~standard': StandardSchemaProps<Input, Output>;
}
/** What a schema gives under "~standard". */
interface StandardSchemaProps<Input = unknown, Output = Input> {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (value: unknown) => StandardSchemaResult<Output> | Promise<StandardSchemaResult<Output>>;
    readonly types?: {
        readonly input: Input;
        readonly output: Output;
    } | undefined;
}
/** The value, or what's wrong with it. */
type StandardSchemaResult<Output> = {
    readonly value: Output;
    readonly issues?: undefined;
} | {
    readonly issues: ReadonlyArray<StandardSchemaIssue>;
};
/** One problem, and where in the value it is. */
interface StandardSchemaIssue {
    readonly message: string;
    readonly path?: ReadonlyArray<PropertyKey | {
        readonly key: PropertyKey;
    }> | undefined;
}
/** The type a schema takes. */
type InferInput<Schema extends StandardSchemaV1> = NonNullable<Schema['~standard']['types']>['input'];
/** The type a schema gives back once the value passes. */
type InferOutput<Schema extends StandardSchemaV1> = NonNullable<Schema['~standard']['types']>['output'];

/** What onSubmit can answer when the server turns the values down: messages by field name, and one for the whole form. */
interface FormSubmitResult {
    /** Messages by field name ("email", "addresses.1.city"), as the server sent them. Each shows on its field and in the summary. */
    errors?: Readonly<Record<string, React.ReactNode>> | null | undefined;
    /** A problem that isn't one field's ("The payment was declined"), in an alert at the top of the form. */
    message?: React.ReactNode;
}
/** A check that runs after the schema passes, often on the server: the message when the answer won't do, else null. */
type FormCheck = (value: unknown, context: {
    values: Record<string, unknown>;
    signal: AbortSignal;
}) => React.ReactNode | Promise<React.ReactNode>;
/** The form, for code inside it (useForm) and for onSubmit. */
interface FormHandle {
    /** The values now, as the fields hold them, before the schema checks them. */
    values: () => Record<string, unknown>;
    /** The values the form started with: defaultValues, with a restored draft laid over them. */
    defaults: Record<string, unknown>;
    /** Shows messages on fields by name, as a failed submit does (the summary lists them and takes focus); null clears them. */
    setErrors: (errors: Readonly<Record<string, React.ReactNode>> | null, message?: React.ReactNode) => void;
    /** Checks the fields with these names (all, without names) and shows what's wrong with them. True when they pass. */
    validate: (names?: readonly string[]) => Promise<boolean>;
    /** Submits the form, as its submit button does. */
    submit: () => void;
    /** Puts every field back as it started, and clears the messages. */
    reset: () => void;
    /** Forgets the saved draft and puts the fields back to defaultValues. */
    discardDraft: () => void;
    /** Something differs from how the form started, or from what was last sent. */
    dirty: boolean;
    /** onSubmit is running. */
    submitting: boolean;
    /** How many times the form was submitted, whether or not it passed. */
    submitCount: number;
    /** With draft: when the draft was last saved (ms since 1970), or null. */
    draftSavedAt: number | null;
    /** With draft: the fields were filled from a saved draft. */
    draftRestored: boolean;
}
type In<S> = S extends StandardSchemaV1 ? InferInput<S> : Record<string, unknown>;
type Out<S> = S extends StandardSchemaV1 ? InferOutput<S> : Record<string, unknown>;
type DeepPartial<T> = T extends readonly (infer U)[] ? readonly DeepPartial<U>[] : T extends object ? {
    [K in keyof T]?: DeepPartial<T[K]>;
} : T;
interface FormProps<S extends StandardSchemaV1 | undefined = undefined> extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'action' | 'children' | 'defaultValue'> {
    /** The rules, as a Zod, Valibot or ArkType schema (any Standard Schema). Its messages are the fields' errors, and
     *  onSubmit gets its output, typed. Without one, the controls' own constraints (required, type="email") are checked. */
    schema?: S | undefined;
    /** The values the fields start with, by name: { email: 'ani@example.com', address: { city: 'Bandung' } }. A field
     *  whose control has its own value or defaultValue keeps it. */
    defaultValues?: DeepPartial<In<S>> | undefined;
    /** Called with the checked values when the form is submitted and passes. Return or resolve { errors, message } when
     *  the server turns them down; a promise keeps the submit button loading until it settles. */
    onSubmit?: ((values: Out<S>, form: FormHandle) => void | FormSubmitResult | Promise<void | FormSubmitResult | undefined>) | undefined;
    /** Checks that run once a field passes the schema, by field name, such as whether a username is taken: each gets
     *  the value and a `signal`, and returns the field's message, or null. The field says "Checking…" meanwhile; a newer
     *  answer cancels the older check. */
    checks?: Readonly<Record<string, FormCheck>> | undefined;
    /** Messages by field name from a server, such as a form action's answer: a new object shows them all again. */
    errors?: Readonly<Record<string, React.ReactNode>> | null | undefined;
    /** A message from a server that isn't one field's ("The payment was declined"), such as a form action's answer: an
     *  alert at the top of the form. */
    message?: React.ReactNode;
    /** Saves the answers in the browser under this key as people type, and fills them back in when the form comes back.
     *  Passwords and card numbers are never saved. The draft is forgotten when the form is sent. */
    draft?: string | undefined;
    /** Asks before the page is closed or reloaded while there are changes that weren't sent. */
    warnUnsaved?: boolean | undefined;
    /** An ErrorSummary at the top when a submit fails. false: none (place your own, or focus moves to the first field
     *  with an error). Default: true. */
    summary?: boolean | undefined;
    /** Called when the form gets changes that weren't sent, and when it has none again: a Dialog around it takes this as
     *  its unsaved prop, so closing it asks first. */
    onUnsavedChanges?: ((unsaved: boolean) => void) | undefined;
    /** Called with the values (unchecked) whenever a field changes. */
    onEdit?: ((values: Record<string, unknown>) => void) | undefined;
    /** The fields and the submit button. */
    children?: React.ReactNode | undefined;
}
/** A form checked against one schema: messages on each field when it's left, everything on submit with a summary at
 *  the top, the server's errors by name, async checks, drafts and an unsaved-changes warning.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Form: <S extends StandardSchemaV1 | undefined = undefined>(props: FormProps<S> & {
    ref?: React.Ref<HTMLFormElement> | undefined;
}) => React.ReactElement;
/** The Form around this component: its values, state (dirty, submitting) and actions (validate, setErrors, reset).
 *  Throws outside a Form. */
declare function useForm(): FormHandle;
/** A field's value as it changes, by name, for fields that depend on it: show "State" only when the country has states. */
declare function useFormValue<T = unknown>(name: string): T;

interface FormStepProps {
    /** The step's name: in the progress bar, and the heading above its fields. */
    title: React.ReactNode;
    /** A muted line under the title in the progress bar. */
    description?: React.ReactNode | undefined;
    /** Says "Optional" under the title in the progress bar. */
    optional?: boolean | undefined;
    /** The step's fields. */
    children?: React.ReactNode | undefined;
}
/** One step of FormSteps: its title and its fields. It renders through FormSteps, never on its own. */
declare function FormStep(props: FormStepProps): React.ReactElement;
interface FormStepsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** The steps, in order: FormStep elements. */
    children: React.ReactNode;
    /** The last step's button, which submits the form: "Create account". */
    submitLabel: React.ReactNode;
    /** The step showing, from 0, controlled. Use with onStepChange. */
    step?: number | undefined;
    /** The step to start on, uncontrolled. Default: 0. */
    defaultStep?: number | undefined;
    /** Called with the step people move to: after Next passes, Back, or a step in the progress bar. */
    onStepChange?: ((step: number) => void) | undefined;
    /** The level of each step's heading, to fit the page's outline. Default: 2. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
}
/** One Form in steps, with a progress bar: Next checks only the step's own fields, and the last step submits. */
declare const FormSteps: React.FC<FormStepsProps & React.RefAttributes<HTMLDivElement>>;

/** A moment or a day: a Date, a timestamp in ms, an ISO date and time ("2026-11-20T09:30:00Z"), or a plain
 *  "yyyy-mm-dd" day, which is that calendar day wherever it's read. */
type DateValue = Date | number | string;
interface FormatDateOptions {
    /** Where it ends: written as a range with the parts both share said once ("Nov 20 – 22, 2026"). */
    to?: DateValue | undefined;
    /** How much of the date: 'full' ("Friday, November 20, 2026"), 'long' ("November 20, 2026"), 'medium' (default,
     *  "Nov 20, 2026"), 'short' ("11/20/26"), or false for none (a time on its own). */
    dateStyle?: 'full' | 'long' | 'medium' | 'short' | false | undefined;
    /** The time of day too: 'short' ("9:30 AM"), 'medium' ("9:30:00 AM"), 'long' and 'full' (with the time zone).
     *  None by default. A "yyyy-mm-dd" day has no time, so it's left out there. */
    timeStyle?: 'full' | 'long' | 'medium' | 'short' | undefined;
    /** The IANA time zone it's written in ("Asia/Jakarta"). Default: the reader's. */
    timeZone?: string | undefined;
    /** Any other Intl.DateTimeFormat option. With one of the parts (weekday, year, month, day, hour, minute, second…),
     *  these write it alone and dateStyle and timeStyle are left out, as Intl asks. */
    options?: Intl.DateTimeFormatOptions | undefined;
}
interface FormattedDateProps extends Omit<React.TimeHTMLAttributes<HTMLTimeElement>, 'children' | 'dateTime'>, FormatDateOptions {
    /** The moment or the day. One that can't be read renders an empty element, with a warning in development. */
    value: DateValue;
    /** A locale for this one; otherwise the SerupaProvider's, else the browser's. */
    locale?: string | undefined;
}
/** A date, a time or a range in the locale's words: formatDate("2026-11-20") is "Nov 20, 2026",
 *  { dateStyle: 'long', timeStyle: 'short' } "November 20, 2026 at 9:30 AM", { to: "2026-11-22" } "Nov 20 – 22, 2026".
 *  A "yyyy-mm-dd" day is that day in every time zone. "" for a value it can't read.
 *  @beta New with FormattedDate. */
declare function formatDate(value: DateValue, locale?: string, options?: FormatDateOptions): string;
/** A date, a time or a range of them, written the way the reader's locale writes it: a due date, an order's day, an event's dates. */
declare const FormattedDate: React.FC<FormattedDateProps & React.RefAttributes<HTMLElement>>;

/** How FormattedNumber writes a number: as is, short (1.2K), a share (45%), money, a file size or a unit. */
type NumberFormat = 'decimal' | 'compact' | 'percent' | 'currency' | 'bytes' | 'unit';
interface FormatNumberOptions extends Intl.NumberFormatOptions {
    /** 'decimal' (default), 'compact', 'percent' (0.45 is 45%), 'currency' (with currency), 'bytes' or 'unit' (with unit). */
    format?: NumberFormat | undefined;
}
/** A number in the locale's words: formatNumber(1234, "id-ID") is "1.234"; { format: "compact" } "1,2 rb"; "bytes" "1,5 MB". */
declare function formatNumber(value: number | bigint, locale?: string, options?: FormatNumberOptions): string;

interface FormattedNumberProps extends Omit<React.DataHTMLAttributes<HTMLDataElement>, 'children' | 'value'> {
    /** The number. NaN renders an empty element. */
    value: number | bigint;
    /** 'decimal' (default), 'compact' (1.2K), 'percent' (0.45 is 45%), 'currency' (with currency), 'bytes' (1.5 MB) or 'unit' (with unit). */
    format?: NumberFormat | undefined;
    /** With format="currency": an ISO 4217 code, "IDR", "USD", "EUR". */
    currency?: string | undefined;
    /** With format="unit": a unit Intl knows, "kilometer-per-hour", "celsius", "liter". */
    unit?: string | undefined;
    /** Any other Intl.NumberFormat options (maximumFractionDigits, signDisplay, currencyDisplay...); these win. */
    options?: Intl.NumberFormatOptions | undefined;
    /** A locale for this one; otherwise the SerupaProvider's, else the browser's. */
    locale?: string | undefined;
    /** When the value changes, the characters that changed fade in out of a slight blur, so a reader sees what moved. */
    animate?: boolean | undefined;
}
/** A number written the way the reader's locale writes it: plain, compact, a percentage, money, a size or a unit. */
declare const FormattedNumber: React.FC<FormattedNumberProps & React.RefAttributes<HTMLDataElement>>;

interface GridProps extends React.HTMLAttributes<HTMLElement> {
    /** A number of equal columns (1 to 12), or 'auto' (default): as many columns as fit, each at least minColumnWidth.
        A number with minColumnWidth is "up to": that many on a wide screen, fewer as columns would get narrower than minColumnWidth.
        Or a number per screen width, such as { base: 1, sm: 2, lg: 4 }: one column on a phone, two from 640px, four from 1024px. */
    columns?: number | 'auto' | GridColumns | undefined;
    /** The narrowest a column gets, a CSS length or a sizing token name ('container-3xs'). Default: 256px (container-3xs) with columns="auto"; none with a number. */
    minColumnWidth?: string | undefined;
    /** With columns="auto" or "up to": a short last row's cells stretch across the empty columns (auto-fit), so two cards on a wide screen share the width. Default: false (empty columns stay, so cells line up with the rows above). */
    fill?: boolean | undefined;
    /** The space between cells, a step of the spacing scale, or one per screen width ({ base: 3, md: 6 }). Default: 4 (16px). */
    gap?: Space | ByWidth<Space> | undefined;
    /** The element. Default: 'div'. */
    as?: 'div' | 'section' | 'ul' | 'ol' | undefined;
}
/** Grid's columns per screen width: { base, sm, md, lg } (from 640, 768 and 1024px up; each holds until the next one set). */
interface GridColumns {
    base?: number | undefined;
    sm?: number | undefined;
    md?: number | undefined;
    lg?: number | undefined;
}
/** Equal columns, or as many as fit, with even space from the spacing scale between cells. */
declare const Grid: React.FC<GridProps & React.RefAttributes<HTMLElement>>;

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
type HeadingSize = 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
    /** The heading element, h1 to h6: pick the level that fits the page's outline. Default: 2. */
    level?: HeadingLevel | undefined;
    /** The look, from the type scale, separate from the level. Default: the level's own (1: 3xl, 2: 2xl, 3: lg, 4: base, 5: sm, 6: xs). */
    size?: HeadingSize | undefined;
}
/** A heading (h1 to h6) in the system's type: level sets the element, size the look. */
declare const Heading: React.FC<HeadingProps & React.RefAttributes<HTMLHeadingElement>>;

interface HighlightProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
    /** The text to show. */
    children: string;
    /** What to mark in it: a search ("lod"), or several terms. Matched ignoring case, accents and width, as
        Combobox matches: "lodz" marks "Łódź". Empty: nothing is marked. */
    query: string | ReadonlyArray<string>;
    /** Marks every word of a query on its own ("new york" marks "New" and "York" wherever they are). Default: false,
        the query as one phrase. */
    words?: boolean | undefined;
}
/** Where query matches text, as [start, end) offsets into text (UTF-16), in order and not overlapping. Matched as
    fold() matches: case, accents and width ignored. */
declare function highlightRanges(text: string, query: string | ReadonlyArray<string>, words?: boolean): Array<[number, number]>;
/** Text with the parts that match a search marked, ignoring case and accents. */
declare const Highlight: React.FC<HighlightProps & React.RefAttributes<HTMLSpanElement>>;

interface HoverCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'content'> {
    /** The element it previews: one element that can take focus, usually a link to the page with the full details. */
    trigger: React.ReactElement;
    /** What the card shows: a person's name, photo and role, a page's title and summary. Links and buttons are fine. */
    children: React.ReactNode;
    /** Where it goes: 'bottom' (default), 'top', 'left', 'right', with '-start' or '-end'. It flips when there's no room. */
    placement?: Placement | undefined;
    /** Milliseconds the pointer rests on the trigger, or keyboard focus stays on it, before the card opens. Default: 500. */
    openDelay?: number | undefined;
    /** Milliseconds after the pointer leaves the trigger and the card (or focus leaves both) before it closes. Default: 300. */
    closeDelay?: number | undefined;
    /** Open it yourself (controlled), with onOpenChange. */
    open?: boolean | undefined;
    /** Open at first (uncontrolled). Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when it asks to open or close, with why: { reason: 'hover' | 'focus' | 'blur' | 'escape' | 'outside' }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
    /** Never opens, for example while the trigger is disabled. */
    disabled?: boolean | undefined;
    /** Classes on the card. The other HTML attributes (id, data-*, aria-*) and the ref go on the card too. */
    className?: string | undefined;
    /** Styles on the card. */
    style?: React.CSSProperties | undefined;
}
/** A preview card for a link, shown on hover and keyboard focus, that may hold links of its own. */
declare const HoverCard: React.FC<HoverCardProps & React.RefAttributes<HTMLDivElement>>;

type Without<T> = T extends unknown ? Omit<T, 'icon' | 'startIcon' | 'endIcon' | 'children' | 'aria-label'> : never;
interface IconButtonOwnProps {
    /** The icon: a custom or Material Symbols name ("more_vert") or any element. */
    icon: IconSource;
    /** What the button does: its name for screen readers (aria-label), and a Tooltip on hover and keyboard focus. Required: an icon alone has no name. */
    label: string;
    /** 'square' (default, the Button's corners) or 'circle', as Avatar and Skeleton name it. 'round' is the old name for
     *  'circle': it still works, with a warning in development, until the next major release. */
    shape?: 'square' | 'circle' | 'round' | undefined;
    /** Leaves out the tooltip, for when visible text next to it already shows the label. A Tooltip of your own around it (aria-describedby or aria-labelledby) replaces it by itself. Default: false. */
    hideTitle?: boolean | undefined;
}
type IconButtonProps = Without<ButtonAsButtonProps> & IconButtonOwnProps | Without<ButtonAsLinkProps> & IconButtonOwnProps;
type IconButtonElement = HTMLButtonElement | HTMLAnchorElement;
/** A Button that shows only an icon, with a required label for screen readers. Default variant: ghost. */
declare const IconButton: React.FC<IconButtonProps & React.RefAttributes<IconButtonElement>>;

type IconTileTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
type IconTileSize = 'sm' | 'md' | 'lg' | 'xl';
interface IconTileProps extends React.HTMLAttributes<HTMLSpanElement> {
    /** The icon: a custom or Material Symbols name ("bolt") or any element. */
    icon: IconSource;
    /** 'neutral' (default), 'primary', or a status: 'success', 'warning', 'danger', 'info'. A tint with the icon in the
        tone's color, at 3:1 or more in every theme. */
    tone?: IconTileTone | undefined;
    /** 'sm' 32px (16px icon), 'md' 40px (20px icon, default), 'lg' 48px (24px icon), 'xl' 64px (32px icon). */
    size?: IconTileSize | undefined;
    /** 'square' (default): rounded corners. 'circle'. */
    shape?: 'square' | 'circle' | undefined;
    /** What the icon means, when it says something the text beside it doesn't: the tile becomes role="img" with this
        name. Without it the tile is decorative (aria-hidden), as it usually sits next to a title that says it all. */
    label?: string | undefined;
}
/** An icon in a tinted rounded square, at the shared sizes and tones. Decorative by default. */
declare const IconTile: React.FC<IconTileProps & React.RefAttributes<HTMLSpanElement>>;

declare const NAMES: readonly ["empty", "search", "error", "offline", "no-access", "success"];
type IllustrationName = (typeof NAMES)[number];
interface IllustrationProps extends Omit<React.SVGAttributes<SVGSVGElement>, 'name'> {
    /** Which picture: 'empty' (default, an open box), 'search' (a page under a lens, nothing found), 'error'
        (a computer that broke), 'offline' (a cloud and an unplugged cable), 'no-access' (a lock) or 'success' (a rosette
        with a check). */
    name?: IllustrationName | undefined;
    /** 'sm' (80px wide), 'md' (default, 160px) or 'lg' (240px): one, two or three pixels a dot. The height is three
        quarters of the width. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** What the picture says, for a screen reader, when it adds something the text beside it doesn't. Without one
        (the usual case, next to an EmptyState title) it's hidden from screen readers. */
    label?: string | undefined;
}
/** A small themed drawing for an empty state: empty, search, error, offline, no-access or success.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Illustration: React.FC<IllustrationProps & React.RefAttributes<SVGSVGElement>>;

type ImageRatio = 'auto' | 'square' | '4:3' | 'video' | number;
interface ImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'alt' | 'src' | 'placeholder' | 'children'> {
    /** The picture's address. */
    src: string;
    /** What the picture shows, for people who can't see it. Required: use "" only for a decorative picture. */
    alt: string;
    /** The frame's shape: 'auto' (the picture's own, default), 'square' (1:1), '4:3', 'video' (16:9) or a number (width / height). */
    ratio?: ImageRatio | undefined;
    /** How the picture fills a fixed ratio: 'cover' (fills and crops, default) or 'contain' (fits whole). */
    fit?: 'cover' | 'contain' | undefined;
    /** Rounded corners (--image-radius). Default: true. */
    rounded?: boolean | undefined;
    /** What shows if the picture fails to load. Default: a muted broken-image icon. */
    fallback?: React.ReactNode | undefined;
    /** Makes it a button that opens the picture full size in a viewer. Default: false. */
    viewable?: boolean | undefined;
    /** A larger version for the viewer. Default: src. */
    fullSrc?: string | undefined;
    /** The view button's name. Default: "View image" plus the alt text. */
    viewLabel?: string | undefined;
    /** Shows a remove button in the corner; called when it's pressed. */
    onRemove?: (() => void) | undefined;
    /** The remove button's name. Default: "Remove image" plus the alt text. */
    removeLabel?: string | undefined;
    /** The main picture at the top of a page (a hero): loads at once with high priority instead of lazily, so it
     *  shows sooner (Largest Contentful Paint). Default: false. */
    priority?: boolean | undefined;
    /** Other versions of the picture for some screens or formats (art direction, AVIF or WebP), tried in order before
     *  src: each one becomes a <source> in a <picture> around the <img>. */
    sources?: ImageSource[] | undefined;
    /** A version for a dark color scheme (a chart or logo drawn on dark): shown when the page's theme is dark (a *-dark
     *  data-theme or data-mode), or, where the theme follows the screen, when the screen prefers dark. */
    darkSrc?: string | undefined;
    /** Dims a photo a shade in a dark color scheme, so a bright one doesn't glare on a dark page (--image-dim). Default: false. */
    dim?: boolean | undefined;
    /** Props for the outer frame, such as style for its width. */
    frameProps?: React.HTMLAttributes<HTMLSpanElement> | undefined;
}
/** One <source> of a picture: srcSet, and the media query or type it's for. */
interface ImageSource {
    srcSet: string;
    /** A media query this version is for, such as "(max-width: 640px)". */
    media?: string | undefined;
    /** Its format, such as "image/avif": a browser that can't show it moves on. */
    type?: string | undefined;
    /** How wide it shows, for w descriptors in its srcSet. Default: the frame's width when lazy, as for the <img>. */
    sizes?: string | undefined;
    /** Its own size, when it has another shape than src (a cropped phone version). */
    width?: number | undefined;
    height?: number | undefined;
}
/** A picture in a frame with a ratio, a loading placeholder and an error fallback; optionally opens full size or can be removed. */
declare const Image: React.FC<ImageProps & React.RefAttributes<HTMLImageElement>>;

/** The part of the picture to keep, in the picture's own pixels from its top left corner. */
interface CropArea {
    x: number;
    y: number;
    width: number;
    height: number;
}
interface ImageCropperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
    /** The picture's address: a URL, or an object URL of a file someone picked (URL.createObjectURL). A new src starts
     *  over, centered at the first zoom. */
    src: string;
    /** The crop's shape as width over height: 1 for a square or circle (default), 16 / 9 for a cover, 3 / 4 for a portrait. */
    aspect?: number | undefined;
    /** 'rect' (default), or 'circle' for a profile photo: the picture outside a circle (an ellipse, with another aspect)
     *  is dimmed. The crop itself is still the rectangle around it, as a round avatar is drawn from a square picture.
     *  'round' is the old name for 'circle': it still works, with a warning in development, until the next major release. */
    shape?: 'rect' | 'circle' | 'round' | undefined;
    /** The zoom at first: 1 (default) is the whole width or height of the picture in the frame, 2 is half of it. */
    defaultZoom?: number | undefined;
    /** How far in it zooms. Default: 4. */
    maxZoom?: number | undefined;
    /** The crop (controlled), in the picture's own pixels: one onCropChange gave, or one saved before. The picture is
     *  moved and zoomed to show it (kept inside the picture and the zoom range). Use with onCropChange. */
    crop?: CropArea | null | undefined;
    /** The crop at first (uncontrolled), such as one saved before, in place of the centered one; a new src drops it. */
    defaultCrop?: CropArea | null | undefined;
    /** Called with the crop once the picture loads and after every move or zoom, in the picture's own whole pixels.
     *  Give it to cropImage for the cropped picture, or send it with the original for the server to crop. */
    onCropChange?: ((area: CropArea) => void) | undefined;
    /** For a picture from another site, so cropImage can read it: 'anonymous' asks it for CORS, as on an <img>. */
    crossOrigin?: '' | 'anonymous' | 'use-credentials' | undefined;
    /** Turns moving and zooming off. */
    disabled?: boolean | undefined;
}
/** The part `area` of the picture at `src`, drawn on a canvas `width` pixels wide (default: the area's own width),
 *  as a Blob of `type` (default 'image/png'; 'image/jpeg' or 'image/webp' take `quality`, 0 to 1). Resolves to null
 *  on the server, or when the picture can't be loaded or read (another site's picture without CORS).
 *  @beta New with ImageCropper. */
declare function cropImage(src: string, area: CropArea, options?: {
    width?: number;
    type?: string;
    quality?: number;
    crossOrigin?: '' | 'anonymous' | 'use-credentials';
}): Promise<Blob | null>;
/** A picture in a frame of a fixed shape, moved and zoomed to choose the part to keep, such as a profile photo.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const ImageCropper: React.FC<ImageCropperProps & React.RefAttributes<HTMLDivElement>>;

interface InlineEditProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'onChange'> {
    /** What the text is ("Project name"): the field's name while editing, and part of the button's name ("Project name: Apollo, Edit"). */
    label: string;
    /** The text (controlled). Use with onValueChange. */
    value?: string | undefined;
    /** The text at first (uncontrolled). */
    defaultValue?: string | undefined;
    /** Called with the new text when it's saved (Enter, or leaving the field) and has changed. */
    onValueChange?: ((value: string) => void) | undefined;
    /** Called when editing ends without saving (Escape). */
    onCancel?: (() => void) | undefined;
    /** Checks the text before it's saved: return an error message to keep the field open and show it, or nothing to save. It can return a Promise for a check on the server: the field stays open, aria-busy, until it settles. Leaving the field with a failing text keeps it open with the message, which is said, and leaves focus where it went. */
    validate?: ((value: string) => React.ReactNode | Promise<React.ReactNode>) | undefined;
    /** Shown (in the muted color) when the text is empty. */
    placeholder?: string | undefined;
    /** 'sm', 'md' (default) or 'lg': Input's heights and text sizes, in both modes, so nothing moves when it opens. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** Whether the field is open (controlled). Use with onEditingChange. */
    editing?: boolean | undefined;
    /** Open at first (uncontrolled), with the field focused, such as a new row's name. Default: false. */
    defaultEditing?: boolean | undefined;
    /** Called with true when it opens and false when it closes. */
    onEditingChange?: ((editing: boolean) => void) | undefined;
    /** Shows the text without an edit button. */
    disabled?: boolean | undefined;
    /** Shows the text without an edit button, in the full text color. */
    readOnly?: boolean | undefined;
    /** The word after the text in the button's name. Default: "Edit" (from SerupaProvider labels). */
    editLabel?: string | undefined;
    /** Props for the <input> while editing: maxLength, autoComplete, spellCheck, inputMode… */
    inputProps?: Omit<InputProps, 'value' | 'defaultValue' | 'size' | 'aria-label'> | undefined;
}
/** Text people can click to edit in place: Enter or leaving saves, Escape cancels. */
declare const InlineEdit: React.FC<InlineEditProps & React.RefAttributes<HTMLDivElement>>;

/** One column of a Kanban board. */
interface KanbanColumn<T> {
    /** A stable id for the column. */
    id: string;
    /** The column's name: its heading, and in what's said as cards move ("Done"). */
    title: string;
    /** The cards in the column, top to bottom. */
    items: readonly T[];
    /** The most cards the column should hold (a work-in-progress limit). Over it, the count says "Over limit" in danger. Cards can still be moved in. */
    limit?: number | undefined;
}
/** Where a card went: its column and position (from 0) before and after. */
interface KanbanMove<T> {
    item: T;
    from: {
        column: string;
        index: number;
    };
    to: {
        column: string;
        index: number;
    };
}
interface KanbanProps<T> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'onChange'> {
    /** The columns and their cards, in order. Controlled: pass the new columns back from onMove. */
    columns: readonly KanbanColumn<T>[];
    /** A stable key for each card (its id), so focus follows it as it moves. */
    getKey: (item: T) => string | number;
    /** The card's name in words ("Fix login"): on its buttons and in what's said as it moves. */
    getLabel: (item: T) => string;
    /** What each card shows, beside its handle. */
    renderCard: (item: T, state: {
        column: string;
        index: number;
        dragging: boolean;
    }) => React.ReactNode;
    /** Called with the new columns when a card is dropped somewhere new, and the move. */
    onMove: (columns: KanbanColumn<T>[], move: KanbanMove<T>) => void;
    /** What a card can be dragged by: "handle" (default), or "item", anywhere on the card as well as its handle, except its
     *  links, buttons and fields. A finger holds the card for a moment first, so a swipe on it still scrolls the page. */
    dragFrom?: 'handle' | 'item' | undefined;
    /** The column headings' level. Default: 3. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
    /** Shows the cards without handles or "Move to…" menus. Default: false. */
    disabled?: boolean | undefined;
    /** Its cards are loading (or reloading): sets aria-busy on the board, and while no column has cards yet, each
        shows its title and two placeholder cards, with no count. Default: false. */
    loading?: boolean | undefined;
    /** Said once as the placeholder cards appear ("Loading tasks"), after the loader's delay. Default: "Loading…" (labels.loading). */
    loadingLabel?: string | undefined;
}
/** A board of columns of cards that people move by dragging, by keyboard or from a "Move to…" menu, with every move announced.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Kanban: <T>(props: KanbanProps<T> & {
    ref?: React.Ref<HTMLDivElement> | undefined;
}) => React.ReactElement;

interface KbdProps extends React.HTMLAttributes<HTMLElement> {
    /** A combination, one key each: ['mod', 'K'], ['shift', 'enter']. Names below show as symbols on Apple devices. Or pass one key as children. */
    keys?: string[] | undefined;
    /** 'md' (20px, default) wherever text is around it; 'sm' (16px, quieter, no +) inside a control such as a search button. */
    size?: 'sm' | 'md' | undefined;
}
/** A keyboard key or shortcut, drawn as keycaps; "mod" follows the platform (⌘ or Ctrl). */
declare const Kbd: React.FC<KbdProps & React.RefAttributes<HTMLElement>>;

interface ShortcutOptions {
    /** What it does, listed in <KeyboardShortcuts>'s dialog. Without it, the shortcut works but isn't listed. */
    description?: string | undefined;
    /** The heading it's listed under. Default: "General". */
    group?: string | undefined;
    /** false turns it off for now (default true). */
    enabled?: boolean | undefined;
    /** Also fire while typing in a text field. Shortcuts with mod, ctrl or cmd always do; others don't by default,
     *  so "/" or "N" can still be typed. */
    inInputs?: boolean | undefined;
}
/** Runs handler when the keys are pressed (["mod", "K"]: one key and its modifiers), and lists it in <KeyboardShortcuts> when it has a description. */
declare function useShortcut(keys: string | string[], handler: (event: KeyboardEvent) => void, options?: ShortcutOptions): void;

/** One shortcut in the help dialog. */
interface Shortcut {
    /** The keys, pressed together, as Kbd takes them: ['mod', 'K'], ['?']. */
    keys: string[];
    /** What it does, in a few words ("Search", "New message"). */
    description: string;
    /** The heading it's listed under. Default: "General". */
    group?: string | undefined;
}

interface KeyboardShortcutsProps extends Omit<DialogProps, 'title' | 'description' | 'footer' | 'alert' | 'children' | 'size' | 'fullScreen' | 'initialFocus' | 'finalFocus' | 'closeButton' | 'closeOnBackdrop' | 'closeLabel' | 'unsaved'> {
    /** The dialog's title. Default: "Keyboard shortcuts" (labels.keyboardShortcuts). */
    title?: React.ReactNode | undefined;
    /** Shortcuts to list that aren't set up with useShortcut, such as the browser's or another library's. */
    shortcuts?: Shortcut[] | undefined;
    /** The keys that open it (default ['?']); false for none, when you open it yourself. */
    helpKeys?: string[] | false | undefined;
}
/** The help dialog listing the page's keyboard shortcuts in Kbd, opened with "?"; set them up with useShortcut. */
declare const KeyboardShortcuts: React.FC<KeyboardShortcutsProps & React.RefAttributes<HTMLDialogElement>>;

/** One picture in a Lightbox. */
interface LightboxItem {
    /** The full-size picture's address. */
    src: string;
    /** What it shows: the viewer's title while it's shown. Required; it names the picture for people who can't see it. */
    alt: string;
    /** A line under the picture, such as who took it or when. */
    caption?: React.ReactNode | undefined;
    /** Its size, so the stage has its shape before it loads. */
    width?: number | undefined;
    height?: number | undefined;
}
interface LightboxProps extends Omit<React.DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'title' | 'children'> {
    /** The pictures, in order. */
    items: readonly LightboxItem[];
    /** Whether it's open (controlled). */
    open?: boolean | undefined;
    /** Whether it's open at first (uncontrolled). Default: false. */
    defaultOpen?: boolean | undefined;
    /** Asked to open or close: Escape, the × or the backdrop. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
    /** The picture shown (controlled), from 0. */
    index?: number | undefined;
    /** The picture shown at first (uncontrolled). Default: 0. */
    defaultIndex?: number | undefined;
    /** Another picture was asked for: the arrows, the arrow keys, Home and End, or a swipe. */
    onIndexChange?: ((index: number) => void) | undefined;
    /** After the last picture comes the first again, and before the first the last. Default: false. */
    loop?: boolean | undefined;
}
/** A set of pictures shown full size one at a time, with arrows and a count, in a modal dialog. */
declare const Lightbox: React.FC<LightboxProps & React.RefAttributes<HTMLDialogElement>>;

/** Link's own props, beside those of the element it renders. */
interface LinkOwnProps {
    /** 'primary' (default): the primary color. 'neutral': the surrounding text's color, still underlined. */
    tone?: 'primary' | 'neutral' | undefined;
    /** Over a photo or a colored panel: 'dark' draws the link in white for dark media, 'light' in black for light media,
        the same in every theme. */
    surface?: 'dark' | 'light' | undefined;
    /** 'always' (default): underlined, so it's a link without relying on color. 'hover': only on hover and focus, for links whose place already says they're links (a nav bar, a footer); inside a paragraph it stays underlined. */
    underline?: 'always' | 'hover' | undefined;
    /** Opens in a new tab (target="_blank", rel="noopener noreferrer"), with a new-tab icon and "(opens in a new tab)" for screen readers (the opensInNewTab label). Default: false. */
    external?: boolean | undefined;
}
/** Link's props: its own, `as`, and the props of the element `as` names (an <a>'s by default), so
 *  <Link as={RouterLink} to="/settings"> takes RouterLink's `to`, and its ref is that element's. */
type LinkProps<C extends React.ElementType = 'a'> = LinkOwnProps & {
    /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a' (it gets href, className and the rest). */
    as?: C | undefined;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof LinkOwnProps | 'as'>;
/** An inline text link: underlined, primary or the text's color. external opens a new tab and says so. `as` renders your router's link, typed with its props. */
declare const Link: {
    <C extends React.ElementType = "a">(props: LinkProps<C> & React.RefAttributes<React.ComponentRef<C>>): React.ReactElement | null;
    displayName?: string | undefined;
};

interface ListProps extends React.HTMLAttributes<HTMLUListElement> {
    /** ListItems. */
    children?: React.ReactNode | undefined;
    /** 'plain' (default) or 'card': inside a bordered, rounded frame. */
    variant?: 'plain' | 'card' | undefined;
    /** Lines between items. 'inset': each line starts where the text starts, after the avatar or icon. Default: true. */
    divided?: boolean | 'inset' | undefined;
    /** 'ul' (default) or 'ol' when the order matters. */
    as?: 'ul' | 'ol' | undefined;
    /** Its rows are loading (or reloading): sets aria-busy on the list. Pair it with ListLoadingItems. Default: false. */
    loading?: boolean | undefined;
    /** 'multiple': each row gets a checkbox, and the list becomes a grid (a <div> of rows, as a <ul> can't be one) with one Tab stop: Space picks the focused row,
     *  Shift with an arrow or a click picks a run of rows, Ctrl or Cmd+A picks them all. 'single': a press or Space picks
     *  one row. Give each ListItem a value, and the list an aria-label. Default: 'none'. */
    selectionMode?: 'none' | 'single' | 'multiple' | undefined;
    /** The values of the picked rows (controlled). Use with onSelectedChange. */
    selected?: readonly string[] | undefined;
    /** The values picked at first (uncontrolled). */
    defaultSelected?: readonly string[] | undefined;
    /** Called with the picked rows' values, as they now are. */
    onSelectedChange?: ((values: string[]) => void) | undefined;
    /** The values of every row that can be picked, in order: the same list ListSelectAll takes. Give it when not
     *  every row is drawn (ListVirtualItems), so Ctrl or Cmd+A picks all of them and a Shift run reaches rows out of
     *  view. Without it, those go by the rows drawn. */
    values?: readonly string[] | undefined;
}
/** ListItem's own props; ListItemProps adds `as` and the linkProps that go with it. */
interface ListItemOwnProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'title' | 'onClick'> {
    /** The item's main line. */
    title: React.ReactNode;
    /** A second, muted line. */
    description?: React.ReactNode | undefined;
    /** Before the text: an Avatar, an icon name or an image. */
    leading?: IconSource | undefined;
    /** After the text: meta (a date, a Badge) or actions (an IconButton, a Menu). Stays outside the link or button. */
    trailing?: React.ReactNode | undefined;
    /** Makes the item's main area a link. */
    href?: string | undefined;
    /** Makes the item's main area a button (when there's no href). */
    onClick?: ((event: React.MouseEvent<HTMLElement>) => void) | undefined;
    /** Shaded (with a bar at its start with more contrast), and aria-current="true" (or aria-pressed for a button). For the current page in a nav list, also pass linkProps={{ "aria-current": "page" }}, which wins. Default: false. */
    selected?: boolean | undefined;
    /** Draws a link or button item in disabled-text and stops it. In a List with selectionMode, it can't be picked either. Default: false. */
    disabled?: boolean | undefined;
    /** In a List with selectionMode: what onSelectedChange reports for this row. Unique within the list. */
    value?: string | undefined;
}
/** ListItem's props: its own, `as`, and linkProps typed by the element `as` names (an <a>'s by default), so
 *  <ListItem as={RouterLink} linkProps={{ to: '/team' }}> checks `to` against RouterLink's props. */
type ListItemProps<C extends React.ElementType = 'a'> = ListItemOwnProps & {
    /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a'. Its props go in linkProps. */
    as?: C | undefined;
    /** Extra props for the link or button (to for a router link, target, aria-*, data-*). */
    linkProps?: (Partial<React.ComponentPropsWithoutRef<C>> & {
        [data: `data-${string}`]: string | number | boolean | undefined;
    }) | undefined;
};
/** Rows of related things: title, description, leading avatar or icon, trailing meta or actions; rows can be links. */
declare const List: React.FC<ListProps & React.RefAttributes<HTMLUListElement>>;
/** One row in a List. `as` renders your router's link, and linkProps are typed with its props. */
declare const ListItem: {
    <C extends React.ElementType = "a">(props: ListItemProps<C> & React.RefAttributes<HTMLLIElement>): React.ReactElement | null;
    displayName?: string | undefined;
};
interface ListLoadingItemsProps {
    /** How many placeholder rows: about as many as will load, up to a screenful. Default: 3. */
    rows?: number | undefined;
    /** The rows will have a description: each placeholder gets a second, shorter line. Default: false. */
    showDescription?: boolean | undefined;
    /** What the rows will start with: an icon (20px), or an Avatar of that size ('md' is 40px). Default: nothing. */
    leading?: 'icon' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | undefined;
    /** Said once as the rows appear ("Loading people"), after the loader's delay. Default: "Loading…" (labels.loading). */
    label?: string | undefined;
}
interface ListSelectAllProps extends Omit<CheckboxProps, 'checked' | 'defaultChecked' | 'indeterminate' | 'onChange' | 'onCheckedChange' | 'selectAll' | 'name' | 'value' | 'variant' | 'labelPlacement' | 'icon' | 'description' | 'invalid'> {
    /** The values of every row it picks: the List's enabled rows. */
    values: readonly string[];
    /** The values picked now: the List's selected. */
    selected: readonly string[];
    /** Called with every value when it's checked, or none of them when it's cleared: the List's onSelectedChange. */
    onSelectedChange: (values: string[]) => void;
    /** Its label. Default: "Select all" (labels.listSelectAll). */
    children?: React.ReactNode;
}
/** The "Select all" box for a List with selectionMode="multiple": checked when every row is picked, a dash when some are. */
declare const ListSelectAll: React.FC<ListSelectAllProps & React.RefAttributes<HTMLInputElement>>;
/** Placeholder rows (skeletons) the height of real ListItems, while a List's rows load. Put it inside the List and set its loading. */
declare function ListLoadingItems(props: ListLoadingItemsProps): React.ReactElement;
interface ListVirtualItemsProps {
    /** How many rows there are. */
    count: number;
    /** Draws row `index`: a ListItem (or another element that passes its props and style on to an <li>). */
    renderItem: (index: number) => React.ReactElement;
    /** A stable key for row `index` (its id), so a row keeps its state when rows are added or removed. Default: the index. */
    itemKey?: ((index: number) => React.Key) | undefined;
    /** A guess at a row's height in px, for rows not drawn yet. Rows are measured once drawn. Default: 56. */
    estimatedItemHeight?: number | undefined;
    /** Rows drawn beyond each edge of the view, so a fast scroll doesn't show a gap. Default: 4. */
    overscan?: number | undefined;
}
/** The rows of a List of thousands that draws only the ones in view: put it inside a List, which then scrolls. */
declare function ListVirtualItems(props: ListVirtualItemsProps): React.ReactElement;

interface LoadMoreProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Loads the next page. Return a promise: the button shows loading and takes no second press until it settles. */
    onLoadMore: () => void | PromiseLike<unknown>;
    /** false once there's nothing more: the button gives way to "You've reached the end" (endText). Default: true. */
    hasMore?: boolean | undefined;
    /** Loading from outside (your own fetch state), on top of a promise from onLoadMore. */
    loading?: boolean | undefined;
    /** How many items are shown now. When it grows, the number added is announced ("20 more loaded"). */
    count?: number | undefined;
    /** How many there are in all: with count, shows "Showing 20 of 134" and adds it to the announcement. */
    total?: number | undefined;
    /** Loads on its own when the button scrolls near the viewport (infinite scroll); the button stays for keyboard users
        and as the fallback. It loads once each time it comes near, and again only after count changes. Default: false. */
    infinite?: boolean | undefined;
    /** The button's text, in place of "Load more" ("Show 20 more"). */
    label?: React.ReactNode | undefined;
    /** Shown in place of the button once hasMore is false. Default: "You've reached the end"; null shows nothing. */
    endText?: React.ReactNode | undefined;
}
/** The end of a paged list: "Showing 20 of 134", a Load more button (or infinite scroll), and an announcement of what each load added. */
declare const LoadMore: React.FC<LoadMoreProps & React.RefAttributes<HTMLDivElement>>;

type LoaderVariant = 'ring' | 'dots' | 'text';
type LoaderTone = 'neutral' | 'primary' | 'muted' | 'inverse';
interface LoaderProps extends React.HTMLAttributes<HTMLSpanElement> {
    /** 'ring' (default): an arc that grows and shrinks as it turns on a faint track. 'dots': three pulsing dots, softer, for chat-like or inline waits. 'text': the label's words with a shine sweeping through them. For placeholder shapes where the content will be, use `<Skeleton>`. */
    variant?: LoaderVariant | undefined;
    /** sm 16px (inline, small controls), md 24px (default: cards, panels, lists), lg 40px (a page or empty area). The text variant's words: text-xs, text-sm, text-base. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** 'neutral' (default): the text color, so it fits any surface. 'primary' or 'muted' color the ring or dots with those aliases (the text variant stays in the text color). 'inverse': white in every theme, for dark scrims, overlays and media. */
    tone?: LoaderTone | undefined;
    /** Announced to screen readers when the loader appears, and its accessible name (role="progressbar"); the words the text variant shows. Default: 'Loading…'. Pass '' when something nearby already announces it (the loader is then decorative). */
    label?: string | undefined;
    /** Milliseconds to wait before showing, so fast requests don't flash a loader. Its space is kept meanwhile. Default: 300. 0 shows it at once. */
    delay?: number | undefined;
    /** Whether it's loading. Keep the Loader mounted and pass false when the work ends: once shown, it stays at least 500ms, so it never flashes, then renders nothing. Default: true. */
    loading?: boolean | undefined;
}
/** Shows that something is loading when you can't say how far along it is. Mark the area that's loading with aria-busy while it shows. */
declare const Loader: React.FC<LoaderProps & React.RefAttributes<HTMLSpanElement>>;

type LogoSize = 'sm' | 'md' | 'lg';
interface LogoProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'children'> {
    /** The full logo (mark and name), drawn for a light background. */
    src: string;
    /** The brand's name, which a screen reader reads ("Acme"). Inside a link home, name the link instead ("Acme home")
     *  and pass alt="" here. */
    alt: string;
    /** The full logo drawn for a dark background: shown when the page's theme is dark (a *-dark data-theme or a
     *  data-mode), or, where the theme follows the screen, when the screen prefers dark. */
    darkSrc?: string | undefined;
    /** The small mark alone (a square symbol), for narrow spaces: shown when variant is 'mark', or 'auto' on a narrow screen. */
    markSrc?: string | undefined;
    /** The small mark drawn for a dark background. */
    markDarkSrc?: string | undefined;
    /** 'full' (default) shows the full logo; 'mark' the small mark; 'auto' the mark below the `collapseBelow` breakpoint
     *  and the full logo from there up. Without markSrc it is always the full logo. */
    variant?: 'full' | 'mark' | 'auto' | undefined;
    /** With variant 'auto', the screen width below which the mark shows: 'sm' (640px), 'md' (768px, default, where
     *  Navbar folds its links) or 'lg' (1024px). */
    collapseBelow?: 'sm' | 'md' | 'lg' | undefined;
    /** Its height: 'sm' (24px), 'md' (32px, default) or 'lg' (40px). The width follows the picture's shape. */
    size?: LogoSize | undefined;
}
/** The product's logo: light and dark versions, and a small mark for narrow screens, at a set height.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Logo: React.FC<LogoProps & React.RefAttributes<HTMLImageElement>>;

interface MaskedValueProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
    /** The whole value: a card or account number, a phone number, an email address, a key. Only the characters kept
     *  are in the page until it's shown. */
    value: string;
    /** What the value is, as a noun ("Card number", "Phone", "API key"): screen readers hear "Card number ending in
     *  1208", and the Show button is named "Show Card number". */
    label: string;
    /** How many characters to keep at the end. Default: 4 ("•••• 1208"). 0 hides it all. */
    end?: number | undefined;
    /** How many characters to keep at the start, such as an email's first letter or a key's prefix. Default: 0. */
    start?: number | undefined;
    /** A Show button before it, for the person the value belongs to. Pressed, it shows the whole value; it hides again
     *  when they leave the page (another tab, the app in the background). Default: false. */
    revealable?: boolean | undefined;
    /** Whether the whole value shows (controlled). Use with onRevealedChange. */
    revealed?: boolean | undefined;
    /** Whether the whole value shows at first (uncontrolled), with revealable. Default: false. */
    defaultRevealed?: boolean | undefined;
    /** Called when the Show button is pressed, or the value hides because the page was left. */
    onRevealedChange?: ((revealed: boolean) => void) | undefined;
}
/** A value with most of it hidden behind bullets, keeping its ends ("•••• 1208"), read as "Card number ending in 1208"; optionally a Show button.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const MaskedValue: React.FC<MaskedValueProps & React.RefAttributes<HTMLSpanElement>>;
/** The value as shown while masked: the start kept, a fixed run of bullets (so it doesn't give away the length), and
 *  the end kept, counted in characters people see, not code units. Asking to keep more than half shows nothing but
 *  the bullets, since what's left wouldn't be hidden. */
declare function maskValue(value: string, start?: number, end?: number): string;

interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'rows' | 'children'> {
    /** 'sm' (text-xs), 'md' (text-sm, default) or 'lg' (text-base): Input's text sizes and side padding. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** Visible lines of text: the starting height, and the smallest one with autoResize. Default: 3. */
    rows?: number | undefined;
    /** Grows with the text, from rows up to maxRows, and scrolls past that. Turns off the resize handle. Default: false. */
    autoResize?: boolean | undefined;
    /** With autoResize: the most lines it grows to before it scrolls. Unset: no limit. */
    maxRows?: number | undefined;
    /** 'vertical' (default): a handle to drag the height. 'none': a fixed height. Read-only, disabled and autoResize textareas have none. */
    resize?: 'vertical' | 'none' | undefined;
    /** A danger border and focus ring, and aria-invalid. Say what's wrong in text next to it, linked with aria-describedby. */
    invalid?: boolean | undefined;
    /** A character count under the box, at its end, "12 / 200" with maxLength (text-colored once it's reached); in a
        Field it shares the row of the hint or error. Linked to the field with aria-describedby. Default: false. */
    showCount?: boolean | undefined;
    /** A row under the text, inside the box: buttons such as Send or Attach, at the end (a toolbar can start the row with
        className="me-auto"). They come after the field in the Tab order, and are disabled with it. With showCount, the
        count moves into this row, at the start. */
    actions?: React.ReactNode | undefined;
}
/** A multi-line text field: a native <textarea> (ref, value, onChange and every textarea attribute go to it) in a box, with the count under it; className and style go to the box. Label it with <label htmlFor> or aria-label. */
declare const Textarea: React.FC<TextareaProps & React.RefAttributes<HTMLTextAreaElement>>;

/** Someone (or something) that can be mentioned. */
interface MentionOption {
    /** A stable id: what mentionsIn gives back, for the app to notify. */
    id: string;
    /** The name as it's written into the text after the trigger: "Ayu Lestari" becomes "@Ayu Lestari". */
    label: string;
    /** A second line in the list, such as a role or an email address. */
    description?: React.ReactNode;
    /** A picture for the Avatar beside the name. Without it, the Avatar shows initials. */
    avatar?: string | undefined;
    /** Shown but can't be picked, such as someone who can't see this page. */
    disabled?: boolean | undefined;
}
interface MentionInputProps extends Omit<TextareaProps, 'value' | 'defaultValue'> {
    /** The people (or things) that can be mentioned. Pass all of them, or, for a large directory, the ones that match
        the query onSearch last gave (with filter={false}). */
    options: readonly MentionOption[];
    /** The text (controlled). Use with onValueChange, which picking a mention also calls. */
    value?: string | undefined;
    /** The text at first. Default: ''. */
    defaultValue?: string | undefined;
    /** Called with the new text on every change, typing or a mention put in. */
    onValueChange?: ((value: string) => void) | undefined;
    /** Called with what's typed after the trigger while the list is open, and with null when it closes: for loading
        matches from a server. */
    onSearch?: ((query: string | null) => void) | undefined;
    /** Called when a mention is put in. */
    onMention?: ((option: MentionOption) => void) | undefined;
    /** The character that starts a mention. Default: "@". */
    triggerChar?: string | undefined;
    /** Narrows options to those whose label holds the query, ignoring case and accents. Turn it off when the app
        filters (onSearch). Default: true. */
    filter?: boolean | undefined;
    /** The most options the list shows. Default: 8. */
    maxOptions?: number | undefined;
}
type Query = {
    start: number;
    text: string;
};
/** Where the open mention starts and what's typed after its trigger, or null. The trigger counts only at the start
    or after a space or an opening bracket, so an email address ("ayu@example.com") doesn't open the list, and a
    space at the caret ends the mention (one inside, "@Ayu L", doesn't). */
declare function mentionQuery(text: string, caret: number, trigger?: string): Query | null;
/** The options mentioned in a text: each one whose trigger and label ("@Ayu Lestari") appear in it, in the order
    they first appear. For the app to notify them when the text is sent. */
declare function mentionsIn(text: string, options: readonly MentionOption[], trigger?: string): MentionOption[];
/** A multi-line text field where typing "@" suggests people to mention, at the caret; picking one writes "@Name" into the text.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const MentionInput: React.FC<MentionInputProps & React.RefAttributes<HTMLTextAreaElement>>;

interface MenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'role'> {
    /** The button that opens the menu: one element, such as a Button or IconButton. It gets aria-haspopup, aria-expanded and the keys. */
    trigger: React.ReactElement;
    /** MenuItem, MenuGroup and MenuSeparator. */
    children: React.ReactNode;
    /** Where the menu goes: 'bottom-start' (default), 'bottom-end', 'top-start', 'top-end', or any Tooltip placement. It flips when there's no room. */
    placement?: Placement | undefined;
    /** Open it yourself (controlled), with onOpenChange. */
    open?: boolean | undefined;
    /** Open at first (uncontrolled), such as a menu a page returns to. Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when it asks to open or close, with why: { reason: 'trigger' | 'escape' | 'outside' | 'blur' (Tab) | 'select' (an item chosen) }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
    /** The menu's name for screen readers. Default: the trigger's text, by aria-labelledby. */
    'aria-label'?: string | undefined;
    /** Classes on the menu panel. The other HTML attributes (id, data-*, aria-*) and the ref go on the panel too. */
    className?: string | undefined;
    /** Styles on the menu panel. */
    style?: React.CSSProperties | undefined;
}
/** A list of actions behind a button: MenuItem, MenuGroup and MenuSeparator inside. */
declare const Menu: React.FC<MenuProps & React.RefAttributes<HTMLDivElement>>;
interface ContextMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'role'> {
    /** The area the menu belongs to: one element, such as a Card, a table row or a canvas. A right-click (a long
        press on touch), Shift+F10 or the Menu key in it opens the menu. */
    target: React.ReactElement;
    /** MenuItem, MenuGroup, MenuSub and MenuSeparator. */
    children: React.ReactNode;
    /** The menu's name for screen readers ("File actions"). Required: there's no button to take it from. */
    'aria-label': string;
    /** Open it yourself (controlled), with onOpenChange. It opens where it was last asked for, or at the target. */
    open?: boolean | undefined;
    /** Called when it asks to open or close, with why: { reason: 'trigger' | 'escape' | 'outside' | 'blur' (Tab) | 'select' (an item chosen) }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
    /** Leaves the browser's own menu in place: the target's right-click and keys do nothing. Default: false. */
    disabled?: boolean | undefined;
    /** Classes on the menu panel. The other HTML attributes (id, data-*, aria-*) and the ref go on the panel too. */
    className?: string | undefined;
    /** Styles on the menu panel. */
    style?: React.CSSProperties | undefined;
}
/** A Menu that opens at the pointer on a right-click, or at the focused element on Shift+F10 or the Menu key. */
declare const ContextMenu: React.FC<ContextMenuProps & React.RefAttributes<HTMLDivElement>>;
/** MenuItem's own props, beside those of the element it renders. */
interface MenuItemOwnProps {
    /** Called when the item is chosen (click, Enter or Space). The menu then closes, unless you call event.preventDefault(). */
    onSelect?: ((event: React.SyntheticEvent) => void) | undefined;
    /** An icon before the label: an icon name or any element. */
    icon?: IconSource | undefined;
    /** A keyboard shortcut shown at the end. Only a hint: wire the shortcut yourself. As keys, ["mod", "K"] follows the
        platform, as Kbd does: "⌘K" on an Apple device and "Ctrl+K" elsewhere. As text ("Ctrl+Shift+P") it shows as
        written. It's also given to assistive tech as aria-keyshortcuts ("Control+K", or "Meta+K" on an Apple device),
        worked out from it; pass aria-keyshortcuts to set that yourself. */
    shortcut?: string | readonly string[] | undefined;
    /** Danger colors, for deleting. */
    destructive?: boolean | undefined;
    /** Still reachable with the keys, but can't be chosen (aria-disabled). */
    disabled?: boolean | undefined;
}
interface MenuItemBaseProps extends MenuItemOwnProps, Omit<React.HTMLAttributes<HTMLElement>, 'onSelect'> {
    /** Makes it a link (the configure({ link }) component, <a> by default). */
    href?: string | undefined;
    /** Makes it a link with this component, in place of the configure({ link }) one: a router's Link, with its own props (to). */
    as?: React.ElementType | undefined;
    /** Where the link opens, as on <a>; with "_blank", rel defaults to "noopener noreferrer". */
    target?: string | undefined;
    /** The link's relation to the page, as on <a>. */
    rel?: string | undefined;
}
/** One action in a Menu, or with href a link. `as` renders your router's link, typed with its props. */
declare const MenuItem: {
    <C extends React.ElementType = "a">(props: MenuItemProps<C> & React.RefAttributes<HTMLElement>): React.ReactElement | null;
    displayName?: string | undefined;
};
/** MenuItem's props: its own, `as`, and the props of the element `as` names (an <a>'s by default, for href, target
 *  and rel), so <MenuItem as={RouterLink} to="/settings"> takes RouterLink's `to`. */
type MenuItemProps<C extends React.ElementType = 'a'> = MenuItemOwnProps & {
    /** Makes it a link with this component, in place of the configure({ link }) one: a router's Link, with its own props (to). */
    as?: C | undefined;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof MenuItemOwnProps | 'as'>;
type CheckableProps = Omit<MenuItemBaseProps, 'href' | 'as' | 'target' | 'rel' | 'destructive' | 'role' | 'aria-checked'>;
interface MenuCheckboxItemProps extends CheckableProps {
    /** Whether it's on. The menu's items unmount while it's closed, so the state lives with you: set it in onCheckedChange. */
    checked: boolean;
    /** Called with the new state when it's chosen (click, Enter or Space). */
    onCheckedChange?: ((checked: boolean) => void) | undefined;
}
/** A setting in a Menu that's on or off, such as "Show grid". */
declare const MenuCheckboxItem: React.FC<MenuCheckboxItemProps & React.RefAttributes<HTMLElement>>;
interface MenuRadioGroupProps extends Omit<MenuGroupProps, 'defaultValue' | 'onChange'> {
    /** The chosen item's value. The menu's items unmount while it's closed, so the state lives with you: set it in onValueChange. */
    value: string | undefined;
    /** Called with the item's value when one is chosen. */
    onValueChange?: ((value: string) => void) | undefined;
}
/** A group of MenuRadioItems, one of them chosen. */
declare const MenuRadioGroup: React.FC<MenuRadioGroupProps & React.RefAttributes<HTMLDivElement>>;
interface MenuRadioItemProps extends CheckableProps {
    /** The value MenuRadioGroup chooses with this item. */
    value: string;
}
/** One choice in a MenuRadioGroup. */
declare const MenuRadioItem: React.FC<MenuRadioItemProps & React.RefAttributes<HTMLElement>>;
interface MenuSubProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
    /** The item's label, which also names the submenu. */
    label: React.ReactNode;
    /** MenuItem, MenuGroup, MenuSeparator, and MenuSub again. */
    children: React.ReactNode;
    /** An icon before the label: an icon name or any element. */
    icon?: IconSource | undefined;
    /** Still reachable with the keys, but doesn't open (aria-disabled). */
    disabled?: boolean | undefined;
}
/** An item that opens a submenu of more items. */
declare const MenuSub: React.FC<MenuSubProps & React.RefAttributes<HTMLElement>>;
interface MenuGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    /** A small heading over the group, which also names it. */
    label?: React.ReactNode | undefined;
}
/** Items that belong together, with an optional heading. */
declare const MenuGroup: React.FC<MenuGroupProps & React.RefAttributes<HTMLDivElement>>;
type MenuSeparatorProps = React.HTMLAttributes<HTMLDivElement>;
/** A line between groups of items. */
declare const MenuSeparator: React.FC<MenuSeparatorProps & React.RefAttributes<HTMLDivElement>>;

interface MenubarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'role'> {
    /** The bar's name for screen readers ("Editor"): every menu bar needs one, by aria-label or aria-labelledby. */
    'aria-label'?: string | undefined;
    /** Its menus, in order: MenubarMenu elements. */
    children?: React.ReactNode;
}
interface MenubarMenuProps extends Omit<React.HTMLAttributes<HTMLButtonElement>, 'children' | 'role'> {
    /** The menu's name in the bar ("File"). */
    label: React.ReactNode;
    /** Its items: MenuItem, MenuSub, MenuGroup, MenuSeparator, MenuCheckboxItem and MenuRadioGroup, as in a Menu. */
    children?: React.ReactNode;
    /** Still reachable with the keys, but doesn't open (aria-disabled). */
    disabled?: boolean | undefined;
    /** Open on arrival, as Menu's defaultOpen (a walkthrough or a screenshot). */
    defaultOpen?: boolean | undefined;
}
/** An application's menu bar: File, Edit, View along the top, each opening a menu, with one Tab stop and the arrow keys across.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Menubar: React.FC<MenubarProps & React.RefAttributes<HTMLDivElement>>;
/** One menu in a Menubar: its name in the bar, and the items it opens. */
declare const MenubarMenu: React.FC<MenubarMenuProps & React.RefAttributes<HTMLButtonElement>>;

type MeterState = 'optimum' | 'suboptimal' | 'poor' | 'none';
interface MeterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** The measured value, between min and max. */
    value: number;
    /** The lowest possible value. Default: 0. */
    min?: number | undefined;
    /** The highest possible value. Default: 100. */
    max?: number | undefined;
    /** Values under this are low. With high, it sets the zones that color the bar. */
    low?: number | undefined;
    /** Values over this are high. */
    high?: number | undefined;
    /** The best value. Under low: low values are good (a fill rate). Over high: high values are good (a battery). In
        between, or left out: the middle zone is good and both ends are less good (a temperature). */
    optimum?: number | undefined;
    /** The bar's thickness: 'sm' 4px, 'md' 8px (default), 'lg' 12px. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** A visible name above the bar, which also names it. Without one, give it an aria-label. */
    label?: React.ReactNode | undefined;
    /** Shows the value at the end of the label row, in the same words as the read-out ("92%, high"). Default: false. */
    showValue?: boolean | undefined;
    /** Turns the value into words, shown and read out: (value, min, max) => "7.2 of 10 GB". Default: the share as the
        locale writes a percentage ("72%"). Say what a colored zone means here too, such as "92%, almost full". */
    formatValue?: ((value: number, min: number, max: number) => string) | undefined;
}
/** Which zone value is in, as HTML's <meter> works it out: optimum (success), suboptimal (warning) or poor (danger);
    'none' when there's no low or high, so no zones. */
declare function meterState(value: number, min: number, max: number, low?: number, high?: number, optimum?: number): MeterState;
/** A measurement within a known range (storage used, strength, a level): a bar with role="meter", colored by the low, high and optimum zones. */
declare const Meter: React.FC<MeterProps & React.RefAttributes<HTMLDivElement>>;

interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
    /** The logo or product name on the left, usually a link home. */
    brand?: React.ReactNode | undefined;
    /** NavbarLinks: the main pages. Below 768px, or when they don't fit beside the brand and the actions, they fold into a menu button. */
    children?: React.ReactNode | undefined;
    /** Controls on the right: a search, a user menu, a sign-in button. */
    actions?: React.ReactNode | undefined;
    /** Keeps the bar at the top while the page scrolls, and keeps what the keyboard focuses (or a #link jumps to)
     *  from scrolling under it. Default: false. */
    sticky?: boolean | undefined;
    /** On a sticky bar, the bar condenses to 48px (--navbar-height-condensed) as the page scrolls under it: its lower
     *  edge goes up with the page, then stays, and what's in it stays centered. Where scroll-driven animations aren't
     *  supported (Firefox), the bar keeps its height. Default: false. */
    condense?: boolean | undefined;
    /** The content's maximum width, like Container: 'prose', 'md', 'lg', 'xl' (default), '2xl' or 'full'. */
    size?: ContainerSize | undefined;
    /** The links' nav name. Default: "Main". */
    'aria-label'?: string | undefined;
    /** The menu button's name on small screens. Default: "Menu". */
    menuLabel?: string | undefined;
}
/** NavbarLink's own props, beside those of the element it renders. */
interface NavbarLinkOwnProps {
    /** The current page: shaded, with aria-current="page" (and a 2px fg bar with more contrast). Default: false. */
    current?: boolean | undefined;
}
/** NavbarLink's props: its own, `as`, and the props of the element `as` names (an <a>'s by default), so
 *  <NavbarLink as={RouterLink} to="/team"> takes RouterLink's `to`, and its ref is that element's. */
type NavbarLinkProps<C extends React.ElementType = 'a'> = NavbarLinkOwnProps & {
    /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a'. */
    as?: C | undefined;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof NavbarLinkOwnProps | 'as'>;
/** NavbarMenu's own props, beside a <div>'s. */
interface NavbarMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** The button's text: what its links are about ("Products"). */
    label: React.ReactNode;
    /** NavbarMenuGroups, each a titled list of links, or NavbarMenuLinks on their own. */
    children?: React.ReactNode | undefined;
    /** The current page is one of its links: the button is shaded and barred as the current page's link is, with aria-current="true". Default: false. */
    current?: boolean | undefined;
}
/** NavbarMenuGroup's own props, beside a <div>'s. */
interface NavbarMenuGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** The group's title above its links ("Analytics"), which also names the group. */
    title: React.ReactNode;
    /** NavbarMenuLinks. */
    children?: React.ReactNode | undefined;
}
/** NavbarMenuLink's own props, beside those of the element it renders. */
interface NavbarMenuLinkOwnProps {
    /** The current page: shaded, with aria-current="page" (and a 2px fg bar with more contrast). Default: false. */
    current?: boolean | undefined;
    /** A line under the link's text saying what's there; read after its name, as its description. */
    description?: React.ReactNode | undefined;
}
/** NavbarMenuLink's props: its own, `as`, and the props of the element `as` names (an <a>'s by default). */
type NavbarMenuLinkProps<C extends React.ElementType = 'a'> = NavbarMenuLinkOwnProps & {
    /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a'. */
    as?: C | undefined;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof NavbarMenuLinkOwnProps | 'as'>;
/** The bar across the top: brand, main links and actions. On small screens the links fold into a menu button. */
declare const Navbar: React.FC<NavbarProps & React.RefAttributes<HTMLElement>>;
/** A main page link in a Navbar. current marks the current page; following one closes the small-screen menu. `as` renders your router's link, typed with its props. */
declare const NavbarLink: {
    <C extends React.ElementType = "a">(props: NavbarLinkProps<C> & React.RefAttributes<React.ComponentRef<C>>): React.ReactElement | null;
    displayName?: string | undefined;
};
/** A nav item that opens a panel of grouped links with descriptions (a disclosure, not role=menu). */
declare const NavbarMenu: React.FC<NavbarMenuProps & React.RefAttributes<HTMLDivElement>>;
/** A titled list of links in a NavbarMenu's panel. */
declare const NavbarMenuGroup: React.FC<NavbarMenuGroupProps & React.RefAttributes<HTMLDivElement>>;
/** A link in a NavbarMenu's panel, with an optional line under it saying what's there. `as` renders your router's link, typed with its props. */
declare const NavbarMenuLink: {
    <C extends React.ElementType = "a">(props: NavbarMenuLinkProps<C> & React.RefAttributes<React.ComponentRef<C>>): React.ReactElement | null;
    displayName?: string | undefined;
};

type ToastTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
/** Where a Toaster shows its toasts. 'top' and 'bottom' are centered, as a Placement spells the middle. */
type ToasterPlacement = 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';
interface ToastOptions {
    /** The main line. */
    title: React.ReactNode;
    /** A muted line under it. */
    description?: React.ReactNode | undefined;
    /** 'neutral' (default, no icon), 'info', 'success', 'warning' or 'danger': an icon in the tone's color. */
    tone?: ToastTone | undefined;
    /** One button in the toast, such as Undo. Choosing it also closes the toast. */
    action?: ({
        label: string;
        onClick: () => void;
    }) | undefined;
    /** Milliseconds before it goes. Default: the Toaster's duration, 5000 unless set. 0 keeps it, as autoDismiss false does. The time stops while it's hovered or focused, or the window is in the background. */
    duration?: number | undefined;
    /** Whether it goes by itself after its duration. Default: the Toaster's autoDismiss, true unless set, with an action
     *  too (its time stops while it's hovered or focused, and F8 reaches it). false keeps it until it's closed: for a
     *  message someone has to act on, such as a failed upload with Retry. */
    autoDismiss?: boolean | undefined;
    /** What screen readers announce. Default: the title and description, when they're text. */
    announcement?: string | undefined;
    /** Reuse an id to replace a toast that's showing (say, "Saving…" → "Saved"). */
    id?: string | undefined;
}
/** Shows a toast in the page's <Toaster> and returns its id. */
declare function show(options: ToastOptions | string): string;
/** Closes one toast, or every toast with no id. */
declare function dismiss(id?: string): void;
/** What a toast.promise step shows: options, the text alone, or a function of the result (or the error) that returns either. */
type ToastMessage<A> = ToastOptions | string | ((arg: A) => ToastOptions | string);
interface ToastPromiseMessages<T> {
    /** While it's pending: neutral, and it stays until the promise settles. */
    loading: ToastOptions | string;
    /** Once it resolves, replacing the loading toast; success tone. A function gets the value. */
    success: ToastMessage<T>;
    /** Once it rejects, replacing the loading toast; danger tone, said at once. A function gets the reason. */
    error: ToastMessage<unknown>;
}
declare function promise<T>(work: Promise<T> | (() => Promise<T>), messages: ToastPromiseMessages<T>): Promise<T>;
interface ToastUndoOptions extends Omit<ToastOptions, 'action'> {
    /** Does the action for good. It runs once, when the toast closes without Undo: its time runs out, it's closed, or
     *  the page is left. */
    commit: () => void;
    /** Runs instead of commit when Undo is chosen: show things as they were. */
    onUndo?: (() => void) | undefined;
    /** The button's text. Default: "Undo" (labels.undo). */
    undoLabel?: string | undefined;
}
declare function undo(options: ToastUndoOptions): string;
/** Shows a toast in the page's <Toaster> and returns its id; toast.dismiss(id) closes it, toast.promise(p, { loading, success, error }) follows a promise, and toast.undo({ title, commit, onUndo }) does an action for good only if Undo isn't chosen. */
declare const toast: typeof show & {
    dismiss: typeof dismiss;
    promise: typeof promise;
    undo: typeof undo;
};
interface ToasterProps extends React.HTMLAttributes<HTMLElement> {
    /** Where toasts appear: 'bottom-end' (default), 'bottom-start', 'bottom', 'top-start', 'top' or 'top-end'. 'top' and 'bottom' are centered; start and end follow the text direction. */
    placement?: ToasterPlacement | undefined;
    /** The region's name for screen readers. Default: 'Notifications'. */
    'aria-label'?: string | undefined;
    /** The close button's name. Default: 'Dismiss'. */
    dismissLabel?: string | undefined;
    /** The most toasts shown at once; the newest show, and older ones wait under a "+2 more" line until there's room. Default: 3. */
    limit?: number | undefined;
    /** How long each toast stays, in milliseconds, unless it sets its own duration. Default: 5000. */
    duration?: number | undefined;
    /** Whether toasts go by themselves, unless one sets its own autoDismiss. Default: true. */
    autoDismiss?: boolean | undefined;
}
/** The place toast() messages appear: render one, once, near the root of the app. */
declare const Toaster: React.FC<ToasterProps & React.RefAttributes<HTMLElement>>;

/** One notification in the list. */
interface NotificationItem {
    /** Unique in the list; a toast's id when it came from one. */
    id: string;
    /** The main line. */
    title: React.ReactNode;
    /** A muted line under it. */
    description?: React.ReactNode | undefined;
    /** 'neutral' (default, no icon), 'info', 'success', 'warning' or 'danger', as a toast's. */
    tone?: ToastTone | undefined;
    /** When it happened, shown as "5 minutes ago". */
    time?: Date | number | undefined;
    /** Whether it's been read. Unread ones have a dot, bolder titles and a "Mark as read" button. */
    read?: boolean | undefined;
}
interface NotificationCenterProps extends DrawerProps {
    /** The drawer's title. Default: "Notifications" (labels.notificationCenter). */
    title?: React.ReactNode | undefined;
    /** Not taken: the list is the drawer's content. */
    description?: never | undefined;
    /** Not taken: the footer holds "Mark all as read" and "Clear all". */
    footer?: never | undefined;
    /** Not taken: the list is the drawer's content. */
    children?: never | undefined;
    /** Not taken: there's nothing to edit, so nothing to lose. */
    unsaved?: never | undefined;
    /** The notifications, newest first: useToastHistory().items, or your own. */
    items: NotificationItem[];
    /** Called with an unread one's id when its "Mark as read" is chosen. Without it, there's no button. */
    onMarkRead?: ((id: string) => void) | undefined;
    /** Called when "Mark all as read" in the footer is chosen; the button shows while one is unread. Without it, there's no button. */
    onMarkAllRead?: (() => void) | undefined;
    /** Called when "Clear all" in the footer is chosen; the button shows while the list has any. Without it, there's no button. */
    onClear?: (() => void) | undefined;
    /** What shows with no notifications. Default: "No notifications yet" (labels.noNotifications). */
    emptyText?: React.ReactNode | undefined;
    /** Where people choose which notifications they get. Given, the footer starts with a "Notification settings" link
     *  (labels.notificationSettings) to it, so someone who gets too many can turn some off from here. */
    settingsHref?: string | undefined;
}
interface ToastHistoryOptions {
    /** The most kept; older ones drop off the end. Default: 50. */
    limit?: number | undefined;
}
/** What useToastHistory returns. */
interface ToastHistory {
    /** The toasts shown since it mounted, newest first, unread until marked read. */
    items: NotificationItem[];
    /** How many are unread, for a badge on the button that opens the NotificationCenter. */
    unread: number;
    /** Marks one read, or every one with no id. */
    markRead: (id?: string) => void;
    /** Empties the list. */
    clear: () => void;
}
/** Records the toasts shown while it's mounted, for a NotificationCenter: { items, unread, markRead, clear }. */
declare function useToastHistory(options?: ToastHistoryOptions): ToastHistory;
/** A drawer of past notifications with read states: feed it useToastHistory() or your own list. */
declare const NotificationCenter: React.FC<NotificationCenterProps & React.RefAttributes<HTMLDialogElement>>;

interface NumberInputProps extends Omit<InputProps, 'type' | 'actions' | 'showCount' | 'value' | 'defaultValue' | 'endIcon' | 'min' | 'max' | 'step'> {
    /** The number (controlled), or null when the field is empty. Use with onValueChange. */
    value?: number | null | undefined;
    /** The number at first (uncontrolled). */
    defaultValue?: number | null | undefined;
    /** Called with the new number, or null when emptied: as people type (numbers within min..max), on blur (clamped), and from the arrow keys and buttons. */
    onValueChange?: ((value: number | null) => void) | undefined;
    /** Called when typed text isn't kept as it is, with the text and why: "range" when a number outside min..max is
        brought back within them (on blur or Enter), so a form can say "Quantity was reduced to 100"; "unreadable" when
        the text isn't a number and the previous one comes back, which is also said to screen readers. */
    onInvalidInput?: ((text: string, reason: 'range' | 'unreadable') => void) | undefined;
    /** The smallest allowed number. The field snaps to it when it loses focus. */
    min?: number | undefined;
    /** The largest allowed number. */
    max?: number | undefined;
    /** How much the arrow keys and buttons change it. Default: 1. Its decimals set how many the value keeps (step 0.25: two). */
    step?: number | undefined;
    /** How many steps PageUp, PageDown and Shift with an arrow move. Default: 10. */
    largeStep?: number | undefined;
    /** Shows the − and + buttons: both at the end (true), or − at the start and + at the end with the number centered
        between them ("split"), for a quantity. Default: true. */
    steppers?: boolean | 'split' | undefined;
    /** Shows a × that empties the field once something is in it, and puts focus in it; onValueChange gets null. Not while it's disabled or read-only. Default: false. */
    clearable?: boolean | undefined;
    /** The buttons' names. Default: "Decrease" and "Increase". */
    decrementLabel?: string | undefined;
    /** The increase button's name. Default: "Increase". */
    incrementLabel?: string | undefined;
    /** The locale whose decimal and group marks are read and written ("1.500,25" in id-ID). Default: the nearest SerupaProvider's locale, else the browser's. */
    locale?: string | undefined;
    /** How the number is shown, as Intl.NumberFormat options: `{ style: "currency", currency: "IDR" }`, `{ useGrouping: true }`,
        or the percent style (the value is the fraction: 0.15 shows 15%). Default: no grouping and every decimal the value has. */
    formatOptions?: Intl.NumberFormatOptions | undefined;
    /** The digits the value is written in. Default: the locale's own, as other components write numbers (١٬٢٥٠ in ar-EG,
        ۱۲۵۰ in fa-IR); "latn" for Latin digits. Typed digits are read in any script either way. */
    numberingSystem?: string | undefined;
    /** An ISO 4217 code ("IDR", "USD", "JPY"): shows the amount as money, with the symbol where the locale puts it, and keeps
        the currency's decimals (19.99, not 20). Short for formatOptions { style: "currency", currency }; formatOptions still wins. */
    currency?: string | undefined;
    /** With currency: value, defaultValue, onValueChange, min, max and step are whole minor units (cents), so 1999 is
        $19.99 and ¥1999 is ¥1,999. Store money this way to avoid floating-point sums. */
    minorUnits?: boolean | undefined;
}
/** A number field with − and + buttons, arrow keys, min, max and step. */
declare const NumberInput: React.FC<NumberInputProps & React.RefAttributes<HTMLInputElement>>;

/** How many minor units a currency has, as a power of ten: minorDigits("USD") is 2 (cents), "JPY" 0. */
declare const minorDigits: (currency: string) => number;

interface OfflineBannerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
    /** Whether the app can reach its server. Leave it out to follow the browser (navigator.onLine and its online and
        offline events); set it when the app knows better, such as when its requests fail on a network that's "online". */
    online?: boolean | undefined;
    /** 'bottom' (default) or 'top': fixed to that edge of the screen, in the middle. 'inline': where you put it. */
    placement?: 'bottom' | 'top' | 'inline' | undefined;
    /** More words after "You’re offline", such as what still works: "Changes are kept and sent when you're back." */
    children?: React.ReactNode | undefined;
    /** Called when the connection drops (false) or comes back (true). */
    onOnlineChange?: ((online: boolean) => void) | undefined;
}
/** Says when the connection drops and when it comes back, on screen and to screen readers.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const OfflineBanner: React.FC<OfflineBannerProps & React.RefAttributes<HTMLDivElement>>;

interface PageSectionProps extends React.HTMLAttributes<HTMLElement> {
    /** 'plain' (default): the page's own background. 'muted': a step below (surface-muted), to set one band apart from the next. */
    tone?: 'plain' | 'muted' | undefined;
    /** A line across the top, between this band and the one above. Default: false. */
    divider?: boolean | undefined;
    /** Space above and below: 'sm' 32px, 'md' 48px (64px from 768px, the default) or 'lg' 64px (96px from 768px), for a hero. */
    spacing?: 'sm' | 'md' | 'lg' | undefined;
    /** The content's width, a Container size: 'prose' 672px, 'md' 768, 'lg' 1024, 'xl' 1280 (default), '2xl' 1536 or 'full'.
        The band's background spans the page either way. */
    size?: ContainerSize | undefined;
    /** 'start' (default), or 'center': the content and its lines of text centered, for a hero or a closing call to action. */
    align?: 'start' | 'center' | undefined;
    /** The space between the children, a step of the spacing scale. Default: 8 (32px). */
    gap?: Space | undefined;
    /** The element. Default: 'section'; give it aria-labelledby pointing at its heading, so it's a named region. */
    as?: 'section' | 'div' | 'header' | 'footer' | 'aside' | undefined;
}
/** One full-width band of a long page: a background, space above and below, and the content in a Container.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const PageSection: React.FC<PageSectionProps & React.RefAttributes<HTMLElement>>;

type Entry = number | 'start-ellipsis' | 'end-ellipsis';
/** The pages to show: the boundaries at each end, siblings around the current one, and … where pages are skipped. Always the same length, so the arrows don't move. */
declare function paginationRange(page: number, count: number, siblings?: number, boundaries?: number): Entry[];

interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
    /** How many pages there are. */
    count: number;
    /** The current page, from 1 (controlled). Use with onPageChange. */
    page?: number | undefined;
    /** The page it starts on when uncontrolled. Default: 1. */
    defaultPage?: number | undefined;
    /** Called with the new page when someone picks one. */
    onPageChange?: ((page: number) => void) | undefined;
    /** Makes every page a link to this URL instead of a button (it still calls onPageChange on click). */
    getHref?: ((page: number) => string) | undefined;
    /** With getHref, what renders each page link: your router's link component, one that takes `href` (React Router's maps it to `to`). Default: the link set with configure({ link }), else 'a'. */
    linkAs?: React.ElementType<{
        href: string;
    }> | undefined;
    /** Pages shown on each side of the current one. Default: 1. Fewer show when the row wouldn't fit on one line. */
    siblings?: number | undefined;
    /** Pages always shown at the start and the end. Default: 1. Fewer show, after the siblings, when the row wouldn't fit. */
    boundaries?: number | undefined;
    /** 'md' (32px), 'sm' (24px) or 'lg' (44px with 16px text, the touch-target size, beside lg fields and buttons). Default: a SerupaProvider's size, else md. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** The nav's accessible name. Default: "Pagination". */
    'aria-label'?: string | undefined;
    /** Default: "Previous page". */
    previousLabel?: string | undefined;
    /** Default: "Next page". */
    nextLabel?: string | undefined;
    /** A page's accessible name. Default: (n) => "Page " + n. */
    pageLabel?: ((page: number) => string) | undefined;
    /** How many items there are in all. With pageSize, a summary before the pages says which ones show: "21–30 of 245". */
    total?: number | undefined;
    /** How many items a page holds. With total, shows the summary. */
    pageSize?: number | undefined;
    /** The page sizes to offer, as a select labeled "Items per page" after the summary: [10, 25, 50]. Needs pageSize (the one picked). */
    pageSizeOptions?: number[] | undefined;
    /** Called with the size picked in the select, and details (page: the page that keeps the first item shown in view (page 5 at 10 a page starts with item 41, which is on page 2 at 25 a page)). Set pageSize, and page when controlled; uncontrolled, the page moves by itself. */
    onPageSizeChange?: ((pageSize: number, details: {
        page: number;
    }) => void) | undefined;
    /** A "Go to page" number field after the pages, for long lists where the numbers shown are no help: Enter goes to
     *  the page typed (one out of range goes to the nearest end), and the page is said. With getHref and no
     *  onPageChange, it follows the page's link. Default: false. */
    jump?: boolean | undefined;
}
/** Moves through pages of results: previous, next, and page numbers with … where pages are skipped. */
declare const Pagination: React.FC<PaginationProps & React.RefAttributes<HTMLElement>>;

interface PasswordInputProps extends Omit<InputProps, 'type' | 'actions' | 'clearable' | 'showCount' | 'prefix' | 'suffix' | 'endIcon'> {
    /** Shows the password as text (controlled). Use with onRevealedChange. */
    revealed?: boolean | undefined;
    /** Shows it as text at first (uncontrolled). Default: false. */
    defaultRevealed?: boolean | undefined;
    /** Called with the new state when the show/hide button is pressed. */
    onRevealedChange?: ((revealed: boolean) => void) | undefined;
    /** The show/hide button's name. Default: "Show password" (its aria-pressed says whether it's shown). */
    toggleLabel?: string | undefined;
    /** While Caps Lock is on and the field has focus, a caps-lock icon shows at the end of the field, and "Caps Lock is on" is read out once. Default: true. */
    capsLockHint?: boolean | undefined;
}
/** A password field with a button that shows and hides what was typed. */
declare const PasswordInput: React.FC<PasswordInputProps & React.RefAttributes<HTMLInputElement>>;

/** What a PeriodPicker chooses: a month, a quarter or a year. */
type PeriodUnit = 'month' | 'quarter' | 'year';
interface PeriodPickerProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange' | 'children' | 'type'> {
    /** What is chosen: 'month' (default), 'quarter' or 'year'. */
    unit?: PeriodUnit | undefined;
    /** The chosen period (controlled), or null: "2026-11" for a month, "2026-Q4" for a quarter, "2026" for a year. */
    value?: string | null | undefined;
    /** The chosen period at first (uncontrolled), written as value is. */
    defaultValue?: string | null | undefined;
    /** Called with the period people pick, and details (range: its first and last days, local midnight); with "" and a
     *  null range when a clearable one is cleared. */
    onValueChange?: ((value: string, details: {
        range: {
            start: Date;
            end: Date;
        } | null;
    }) => void) | undefined;
    /** Shows a × that goes back to the placeholder once a period is chosen. Not while it's disabled or read-only. Default: false. */
    clearable?: boolean | undefined;
    /** The earliest period that can be chosen, written as value is. */
    min?: string | undefined;
    /** The latest period that can be chosen, written as value is. */
    max?: string | undefined;
    /** A BCP 47 locale for the month names and the digits. Default: the nearest SerupaProvider's locale, else the browser's. */
    locale?: string | undefined;
    /** Shown on the button with nothing chosen. Default: "Choose a month" (or quarter, or year). */
    placeholder?: string | undefined;
    /** 'sm', 'md' (default) or 'lg', at the control heights 24, 32 and 44px. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** A danger outline, and aria-invalid. In a Field with an error, it's set for you. */
    invalid?: boolean | undefined;
    /** A period must be chosen: aria-required on the button, and a form isn't sent without one (the button is marked
     *  invalid and takes focus). In a required Field, aria-required is set for you. */
    required?: boolean | undefined;
    /** Shows the period without letting it change: focusable and read out (aria-readonly), and a form still sends it, unlike disabled. It doesn't open. */
    readOnly?: boolean | undefined;
    /** Submits the value ("2026-11", "2026-Q4" or "2026") with a form, under this name. */
    name?: string | undefined;
    /** Whether the popup shows (controlled). Use with onOpenChange. Opened this way, focus stays where it is. */
    open?: boolean | undefined;
    /** Shows the popup open at first, without moving focus into it. Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when the popup asks to open or close, with why: { reason: 'trigger' | 'escape' | 'outside' | 'blur' | 'select' | 'api' }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
}
/** A month, a quarter or a year, picked from a grid in a popup: for reports, billing periods and dashboards.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const PeriodPicker: React.FC<PeriodPickerProps & React.RefAttributes<HTMLButtonElement>>;

/** One country PhoneInput knows: its ISO 3166 code, calling code, trunk prefix, grouping and national lengths. */
interface PhoneCountry {
    /** ISO 3166-1 alpha-2, such as "ID". */
    code: string;
    /** The calling code without "+", such as "62". */
    dial: string;
    /** The prefix dialled at home and dropped after the calling code ("0" in most places, "8" in Russia, "" where there is none). */
    trunk: string;
    /** The grouping, with # for a digit, such as "###-####-####". Digits past the last # follow it without a space. "#" leaves the digits ungrouped. */
    pattern: string;
    /** Groupings for national numbers that start with these digits, such as { "30": "## ########" } for Berlin; the longest match wins over pattern. */
    patterns?: Record<string, string> | undefined;
    /** For a calling code shared with another country: the starts of the national numbers that are this country's, such as ["416", "604"] for Canada in +1. */
    areas?: string[] | undefined;
    /** The shortest and longest national number, without the trunk prefix. */
    min: number;
    max: number;
}
/** The result of reading an international number. */
interface ParsedPhone {
    country: PhoneCountry;
    /** The national number, digits only, without the trunk prefix. */
    national: string;
}
/** Reads "+62 812-3456-7890" (or "0062…"): the country from its calling code and the national digits. Where countries share
   a calling code, the number's area picks one (+1 416 is Canada, +1 684 American Samoa), else `prefer`, else the main one.
   `countries` replaces the built-in list (PhoneInput passes its own). Undefined when no calling code matches. */
declare function parsePhone(value: string, prefer?: string, countries?: readonly PhoneCountry[]): ParsedPhone | undefined;
/** Formats an E.164 number for reading: "+6281234567890" is "+62 812-3456-7890". A number with no known calling code comes back as it was. */
declare function formatPhone(e164: string, prefer?: string): string;

/** What onValueChange reports with the E.164 number. */
interface PhoneValueDetails {
    /** The picked country's ISO code, such as "ID". */
    country: string;
    /** The national number, digits only, without the trunk prefix. */
    national: string;
    /** Whether the number has a length the country uses. */
    complete: boolean;
}
interface PhoneInputProps extends Omit<InputProps, 'type' | 'actions' | 'showCount' | 'prefix' | 'suffix' | 'value' | 'defaultValue' | 'onChange' | 'startIcon' | 'endIcon'> {
    /** The number in E.164, such as "+6281234567890", or "" (controlled). Use with onValueChange. */
    value?: string | undefined;
    /** The number at first (uncontrolled), in E.164. */
    defaultValue?: string | undefined;
    /** Called with the E.164 number ("" when empty) as people type, paste or change the country. */
    onValueChange?: ((value: string, details: PhoneValueDetails) => void) | undefined;
    /** The picked country, an ISO code such as "ID" (controlled). Use with onCountryChange. */
    country?: string | undefined;
    /** The country at first (uncontrolled). Default: the locale's region when it's known, else "US". */
    defaultCountry?: string | undefined;
    /** Called with the ISO code when the country changes, from the menu or a pasted "+…" number. */
    onCountryChange?: ((country: string) => void) | undefined;
    /** The countries in the menu, as ISO codes or your own PhoneCountry rows (which replace the built-in row with the same code); the menu sorts them by name. Default: every country PhoneInput knows. */
    countries?: Array<string | PhoneCountry> | undefined;
    /** The country menu's name. Default: "Country". */
    countryLabel?: string | undefined;
    /** Submits the E.164 number under this name in a hidden input. */
    name?: string | undefined;
    /** Shows a × that empties the number once something is typed, and puts focus in it; the country stays. Not while it's disabled or read-only. Default: false. */
    clearable?: boolean | undefined;
}
/** A phone number field: a country menu and a tel field that groups the number as people type, reporting E.164 ("+6281234567890"). */
declare const PhoneInput: React.FC<PhoneInputProps & React.RefAttributes<HTMLInputElement>>;

interface PinInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'onChange' | 'maxLength' | 'children'> {
    /** How many characters the code has, one box each, up to 32. Default: 6. */
    length?: number | undefined;
    /** The code typed so far (controlled). */
    value?: string | undefined;
    /** The code at first (uncontrolled). */
    defaultValue?: string | undefined;
    /** Called with the code as it changes, after characters that don't fit `type` are dropped. */
    onValueChange?: ((value: string) => void) | undefined;
    /** Called with the code once every box is filled, by typing, pasting or a one-time code the phone offers. */
    onComplete?: ((value: string) => void) | undefined;
    /** 'numeric' (digits only and a number keypad, default) or 'alphanumeric' (letters and digits). */
    type?: 'numeric' | 'alphanumeric' | undefined;
    /** Shows a dot in each filled box instead of the character, and makes the field a password field. Default: false. */
    mask?: boolean | undefined;
    /** 'sm', 'md' (default) or 'lg': square boxes at the control heights, 24, 32 and 44px. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** A danger border on every box, and aria-invalid. Say what's wrong in text next to it; Field's error does both. */
    invalid?: boolean | undefined;
}
/** A one-time code or PIN in one box per character, typed into one native field: paste, autofill and forms work as with an Input. */
declare const PinInput: React.FC<PinInputProps & React.RefAttributes<HTMLInputElement>>;

type ProgressTone = 'primary' | 'success' | 'warning' | 'danger';
interface ProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** How far along, from 0 to max. Leave it out (or null) when you can't tell: the bar then shows an animated segment. */
    value?: number | null | undefined;
    /** The value that means done. Default: 100. */
    max?: number | undefined;
    /** 'bar' (default): a horizontal bar, full width. 'circle': a ring. */
    variant?: 'bar' | 'circle' | undefined;
    /** The bar's thickness: 'sm' 4px, 'md' 8px (default), 'lg' 12px. The ring: 24, 40 or 64px. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** The fill color: 'primary' (default), 'success', 'warning' or 'danger'. */
    tone?: ProgressTone | undefined;
    /** A visible name above the bar, which also names it; a ring has no room to show it, so there it only names it.
        Without one, give it an aria-label. */
    label?: React.ReactNode | undefined;
    /** Shows the value: at the end of the label row, or inside the ring (md and lg). Default: false. */
    showValue?: boolean | undefined;
    /** Turns the value into words, shown and read out. Default: the percentage as the locale writes it: "45%", "%45" in
        Turkish, "45 %" in French, "٤٥٪" in Egyptian Arabic. */
    formatValue?: ((value: number, max: number) => string) | undefined;
    /** Says politely that it's done when the value reaches max: true says "Upload: complete" (the label or aria-label,
        then labels.progressComplete), or pass your own words. The bar's value changes aren't read out on their own. */
    announceComplete?: boolean | string | undefined;
    /** Called once each time the value reaches max (not when it starts there). */
    onComplete?: (() => void) | undefined;
}
/** How far along a task is: a bar or a ring with role="progressbar"; leave value out when you can't tell. */
declare const Progress: React.FC<ProgressProps & React.RefAttributes<HTMLDivElement>>;

interface ProseProps extends React.HTMLAttributes<HTMLElement> {
    /** The element. Default: 'div'. 'article' for a post or a help page that stands on its own. */
    as?: 'div' | 'article' | 'section' | undefined;
    /** The content: HTML from Markdown or a CMS (with dangerouslySetInnerHTML), or plain elements. */
    children?: React.ReactNode | undefined;
}
/** Styles for Markdown and CMS content: spacing between blocks, headings, lists, quotes, code, tables and images. */
declare const Prose: React.FC<ProseProps & React.RefAttributes<HTMLElement>>;

/** How much of the code can be damaged or covered and still read: about 7% (L), 15% (M), 25% (Q) or 30% (H). */
type QRErrorLevel = 'L' | 'M' | 'Q' | 'H';
/** Encodes text as a QR code at the error correction level asked (default M): rows of modules, true for dark, with no
 *  quiet zone. Throws a RangeError when the text is too long for the largest code (about 2,300 bytes at M). */
declare function encodeQR(text: string, level?: QRErrorLevel): boolean[][];

type QRCodeStatus = 'active' | 'loading' | 'expired' | 'scanned';
interface QRCodeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** What the code holds: a URL, a payment string, an otpauth:// link. Encoded as UTF-8. */
    value: string;
    /** What the code is for, as its accessible name: "QR code to pay order 1042". A code says nothing to someone who
     *  can't see it, or who is on the device that shows it: offer the value beside it as well (a link or a CopyButton). */
    label: string;
    /** 'sm' 96px, 'md' 160px (default) or 'lg' 240px, quiet zone included. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** How much of it can be damaged or covered and still scan: 'L' about 7%, 'M' 15% (default), 'Q' 25%, 'H' 30%.
     *  Higher means more modules, so a smaller code is harder to scan. Default 'H' with logo. */
    level?: QRErrorLevel | undefined;
    /** An image (URL or data URL) in the middle, such as a brand mark, on a light square. It covers about 4% of the
     *  modules, which the error correction makes up for. */
    logo?: string | undefined;
    /** 'active' (default) shows the code. 'loading' shows a Loader over a faded code; 'expired' says so, with a button
     *  that calls onRefresh; 'scanned' says so with a check. A change of status is said politely. */
    status?: QRCodeStatus | undefined;
    /** With status="expired": the "Get a new code" button calls it. */
    onRefresh?: (() => void) | undefined;
}
/** A QR code from a value, drawn in SVG dark on light in every theme, with a status (loading, expired, scanned) over it.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const QRCode: React.FC<QRCodeProps & React.RefAttributes<HTMLDivElement>>;

interface QuoteProps extends React.HTMLAttributes<HTMLElement> {
    /** The quoted words. A string becomes one paragraph; pass several <p> for more. */
    children?: React.ReactNode;
    /** Who said it: a person's name, or an organization's. */
    author?: React.ReactNode;
    /** Where or in what role they said it: a job title and company, a book, a talk. */
    source?: React.ReactNode;
    /** A picture next to who said it, such as an <Avatar size="sm">. Leave it out when there's no author. */
    avatar?: React.ReactNode;
    /** The URL of the quote's source, for the <blockquote cite>. Not shown: link to it in source when people should follow it. */
    cite?: string | undefined;
    /** 'md' (default) in running content, or 'lg' for a pull quote or a testimonial that leads a section. */
    size?: 'md' | 'lg' | undefined;
}
/** Quoted words with who said them: a testimonial, a pull quote or a quote outside Prose.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Quote: React.FC<QuoteProps & React.RefAttributes<HTMLElement>>;

/** V is the radios' value type: string (or number) as you use them, inferred from value or onValueChange. */
interface RadioGroupProps<V extends string | number = string | number> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** The radios' name; a generated one by default. */
    name?: string | undefined;
    /** The picked value (controlled); null or undefined for none. Use with onValueChange. */
    value?: V | null | undefined;
    /** The value picked at first (uncontrolled). */
    defaultValue?: V | undefined;
    /** Called with the picked radio's value, and details (event: the change event), like SegmentedControl, Tabs and Slider. */
    onValueChange?: ((value: V, details: {
        event: React.ChangeEvent<HTMLInputElement>;
    }) => void) | undefined;
    /** 'vertical' (stacked, default) or 'horizontal' (a wrapping row). */
    orientation?: 'vertical' | 'horizontal' | undefined;
    /** The radios' size, unless a Radio sets its own. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** 'plain' (a radio beside its label) or 'card' (each radio a bordered card, for plans, delivery options and
     *  other choices with a description), unless a Radio sets its own. Default: 'plain'. */
    variant?: 'plain' | 'card' | undefined;
    /** 'end' (each label after its circle, default) or 'start' (the circle at the end of the row or card, every one in
     *  a line at the edge), unless a Radio sets its own. */
    labelPlacement?: 'start' | 'end' | undefined;
    /** A danger border on every unchecked radio, and aria-invalid on the group. Field sets it from its error. */
    invalid?: boolean | undefined;
    /** Disables every radio. */
    disabled?: boolean | undefined;
    /** Marks the choice required (aria-required, and required on the radios). */
    required?: boolean | undefined;
    /** Shows the choice without letting it change: the radios stay focusable and the group says it (aria-readonly), and a form still sends the choice, unlike disabled. Arrows, Space and clicks don't change it, and onValueChange doesn't run. */
    readOnly?: boolean | undefined;
    /** The Radio elements, at any depth. */
    children?: React.ReactNode | undefined;
}
interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
    /** 'sm' (14px circle, text-xs), 'md' (16px, text-sm, default) or 'lg' (20px, text-base). In a RadioGroup, the group's size by default. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** The label, next to the circle; a click on it picks the radio. Without one, give the radio an aria-label. */
    children?: React.ReactNode | undefined;
    /** A second, muted line under the label, linked to the radio with aria-describedby. */
    description?: React.ReactNode | undefined;
    /** A danger border (while unchecked) and focus ring, and aria-invalid. In a group, set invalid on the RadioGroup. */
    invalid?: boolean | undefined;
    /** 'plain' or 'card': the radio, label and description in a bordered card that's pressed as a whole, with a
     *  primary border and tint once checked. In a RadioGroup, the group's variant by default. */
    variant?: 'plain' | 'card' | undefined;
    /** 'end' (the label after the circle, default) or 'start' (the circle at the end of the row or card). In a RadioGroup, the group's by default. */
    labelPlacement?: 'start' | 'end' | undefined;
    /** An icon before the label, in a column of its own, so the label and description share one edge: an Icon's icon,
     *  or any element, such as a logo. Decoration only: the label says it too. */
    icon?: IconSource | undefined;
}
/** One choice from a set of Radios: a <div role="radiogroup"> that names them, holds the value and passes size, invalid, disabled and required down. Label it with Field group, aria-label or aria-labelledby. */
declare const RadioGroup: (<V extends string | number = string | number>(props: RadioGroupProps<V> & React.RefAttributes<HTMLDivElement>) => React.ReactElement | null) & {
    displayName?: string;
};
/** A native radio with its label (ref, value and every input attribute go to the <input>); className and style go to the <label> around it. In a RadioGroup, the group sets name and checked. */
declare const Radio: React.FC<RadioProps & React.RefAttributes<HTMLInputElement>>;

interface RangeCalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** The picked range (controlled), or null. Use with onValueChange. Each end a Date or a plain "yyyy-mm-dd" string. */
    value?: DateRangeInput | null | undefined;
    /** The picked range at first (uncontrolled). */
    defaultValue?: DateRangeInput | null | undefined;
    /** Called once both ends are picked, with the range (local midnights, start first), and details: iso is the same range as "yyyy-mm-dd". */
    onValueChange?: ((value: {
        start: Date;
        end: Date;
    }, details: {
        iso: {
            start: string;
            end: string;
        };
    }) => void) | undefined;
    /** Months side by side: 1 (default) or 2. A screen under 640px shows one either way, and its arrows turn it. */
    months?: 1 | 2 | undefined;
    /** The month shown first (controlled): any day in it. Use with onMonthChange. */
    month?: Date | undefined;
    /** The month shown first at the start. Default: the range's start's, else today's (min's or max's when today is outside them). */
    defaultMonth?: Date | undefined;
    /** Called when the first month shown changes. */
    onMonthChange?: ((month: Date) => void) | undefined;
    /** The earliest day that can be an end, as a Date or "yyyy-mm-dd". */
    min?: Date | string | undefined;
    /** The latest day that can be an end, as a Date or "yyyy-mm-dd". */
    max?: Date | string | undefined;
    /** Days that can't be an end, such as days already booked. They're struck through, and can sit inside a range. */
    isDateDisabled?: ((date: Date) => boolean) | undefined;
    /** A BCP 47 locale for the names and the first day of the week. Default: the nearest SerupaProvider's locale, else the browser's. */
    locale?: string | undefined;
    /** The calendar system the months follow, as Calendar's calendar: "persian", "islamic-umalqura", "buddhist",
        "japanese" or "roc". Values stay Dates. Default: "gregory". */
    calendar?: CalendarSystem | undefined;
    /** 0 Sunday … 6 Saturday. Default: the locale's. */
    weekStartsOn?: number | undefined;
    /** A column of week numbers before the days (ISO 8601), as Calendar's weekNumbers. Default: false. */
    weekNumbers?: boolean | undefined;
    /** Each month title's heading level, 2 (default) to 6, to fit the page's outline. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
    /** Moves focus to the start day (or today) when the calendar appears. Default: false. */
    autoFocus?: boolean | undefined;
}
/** A calendar on the page that picks a range of days: a start and an end, with one or two months side by side.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const RangeCalendar: React.FC<RangeCalendarProps & React.RefAttributes<HTMLDivElement>>;

interface RatingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** The rating (controlled), or null for none. Use with onValueChange. */
    value?: number | null | undefined;
    /** The rating at first (uncontrolled). */
    defaultValue?: number | null | undefined;
    /** Called with the picked rating, or null when it's cleared. */
    onValueChange?: ((value: number | null) => void) | undefined;
    /** How many stars, up to 20. Default: 5. */
    max?: number | undefined;
    /** Half stars can be picked too (each star is two choices). Default: false. */
    allowHalf?: boolean | undefined;
    /** Picking the current rating again (a click, Space), Backspace or Delete clears it. Default: false. */
    clearable?: boolean | undefined;
    /** Shows the rating without choices: a role="img" named "4.5 out of 5", for reviews and averages. Any fraction is drawn. */
    readOnly?: boolean | undefined;
    /** Disables every choice. */
    disabled?: boolean | undefined;
    /** Sends the rating with a form (a native radio per choice; read-only, one hidden value). */
    name?: string | undefined;
    /** The id of a form elsewhere on the page that the radios belong to. */
    form?: string | undefined;
    /** Marks a rating required (on the radios). */
    required?: boolean | undefined;
    /** Marks the rating invalid (aria-invalid on the group). Field sets it from its error. */
    invalid?: boolean | undefined;
    /** 'sm' (20px stars), 'md' (24px, default) or 'lg' (32px). */
    size?: 'sm' | 'md' | 'lg' | undefined;
}
/** Stars to pick a rating (a radio group) or to show one (readOnly: an image named "4.5 out of 5"). */
declare const Rating: React.FC<RatingProps & React.RefAttributes<HTMLDivElement>>;

interface RelativeTimeProps extends Omit<React.TimeHTMLAttributes<HTMLTimeElement>, 'children' | 'dateTime'> {
    /** The moment: a Date, a timestamp in ms, or a string Date can read ("2026-10-24T09:30:00Z"). A day on its own,
        "2026-10-24", is that day on the viewer's calendar, in days: "today", "yesterday", "in 3 days". */
    date: Date | number | string;
    /** 'long' ("3 minutes ago", default), 'short' ("3 min. ago") or 'narrow' ("3m ago"), as Intl.RelativeTimeFormat writes them. */
    format?: 'long' | 'short' | 'narrow' | undefined;
    /** 'auto' (default): "yesterday", "now", "next week" where the language has a word. 'always': "1 day ago". */
    numeric?: 'auto' | 'always' | undefined;
    /** How the exact date in the tooltip (title) is written. Default: { dateStyle: "long", timeStyle: "short" }. false: no tooltip. */
    titleFormat?: Intl.DateTimeFormatOptions | false | undefined;
    /** After how many days, ago or ahead, it shows the date instead of words ("Oct 24, 2026" rather than "340 days
        ago"), as absoluteFormat writes it. Default 7. false: words however far. */
    absoluteAfter?: number | false | undefined;
    /** How that date is written. Default: { dateStyle: "medium" }. */
    absoluteFormat?: Intl.DateTimeFormatOptions | undefined;
    /** A locale for this one; otherwise the SerupaProvider's, else the browser's. */
    locale?: string | undefined;
}
/** The words for a moment relative to now, as RelativeTime writes them: "3 minutes ago", "in 2 days", "now". A day
    on its own ("2026-10-24") is counted in calendar days or more: "today", "yesterday", "in 3 days". */
declare function relativeTime(date: Date | number | string, now: number, locale?: string, options?: {
    format?: 'long' | 'short' | 'narrow';
    numeric?: 'auto' | 'always';
}): string;
/** How long ago a moment was, in words ("3 minutes ago"), kept up to date; the exact date in its tooltip. */
declare const RelativeTime: React.FC<RelativeTimeProps & React.RefAttributes<HTMLTimeElement>>;

type SaveState = 'idle' | 'saving' | 'saved' | 'error';
interface SaveStatusProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Where saving is: 'idle' (nothing to say, renders empty), 'saving', 'saved' or 'error'. */
    status: SaveState;
    /** When the last save finished, for "Saved 2 minutes ago" (kept up to date). Without it, just "Saved". */
    savedAt?: Date | number | undefined;
    /** Shows a Try again button after an error; called when it's pressed. */
    onRetry?: (() => void) | undefined;
    /** What went wrong, in place of "Couldn't save" ("Couldn't save: you're offline"). */
    errorText?: React.ReactNode | undefined;
}
/** Whether autosaved changes are saved: "Saving…", "Saved 2 minutes ago", or "Couldn't save" with Try again; announced politely. */
declare const SaveStatus: React.FC<SaveStatusProps & React.RefAttributes<HTMLDivElement>>;

interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Which way it scrolls: "vertical" (the default), "horizontal" or "both". Give it a height (style maxHeight or
     *  height) to scroll down, and its content a width past its own to scroll sideways. */
    orientation?: 'vertical' | 'horizontal' | 'both' | undefined;
    /** Fades the content at an edge while there's more past it, as a hint that it scrolls (with orientation="both", the top and bottom edges). Default: false. */
    fade?: boolean | undefined;
    /** Its name while it scrolls, as a region. Default: the scrollArea label ("Scrolling content"). */
    'aria-label'?: string | undefined;
}
/** A box whose content scrolls inside it, with themed thin scrollbars; focusable and named only while it scrolls.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const ScrollArea: React.FC<ScrollAreaProps & React.RefAttributes<HTMLDivElement>>;

interface SearchInputProps extends Omit<InputProps, 'type' | 'actions' | 'clearable' | 'showCount' | 'prefix' | 'suffix' | 'startIcon' | 'endIcon'> {
    /** Called with the text when Enter is pressed. */
    onSearch?: ((value: string) => void) | undefined;
    /** Called after the field is cleared, by the × or Escape. The field's onChange also gets an empty value. */
    onClear?: (() => void) | undefined;
    /** The clear button's name. Default: "Clear search". */
    clearLabel?: string | undefined;
    /** Shows a small loader in place of the search icon while results load. Default: false. */
    loading?: boolean | undefined;
    /** The loader's name, announced when it appears. Default: "Searching". */
    loadingLabel?: string | undefined;
}
/** A search field: a search icon, a clear button once something is typed, Escape to clear and Enter to search. */
declare const SearchInput: React.FC<SearchInputProps & React.RefAttributes<HTMLInputElement>>;

interface SegmentedControlOption<V extends string = string> {
    value: V;
    /** The segment's text. With only an icon, pass aria-label instead. */
    label?: React.ReactNode | undefined;
    /** An icon name or element before the label. */
    icon?: IconSource | undefined;
    /** The segment's name when it shows only an icon. */
    'aria-label'?: string | undefined;
    /** Turns this segment off. */
    disabled?: boolean | undefined;
}
/** V is the segments' values, inferred from options or given, such as SegmentedControl<'list' | 'board'>. */
interface SegmentedControlProps<V extends string = string> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** The segments, in order: 2 to about 5. */
    options: readonly SegmentedControlOption<V>[];
    /** The selected value (controlled). Use with onValueChange. */
    value?: V | undefined;
    /** The value selected at first (uncontrolled). Default: the first segment that isn't disabled. */
    defaultValue?: V | undefined;
    /** Called with the new value when a segment is chosen. */
    onValueChange?: ((value: V) => void) | undefined;
    /** 'sm' (24px), 'md' (32px, default) or 'lg' (44px): the control heights. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** Stretches to its container, with equal segments. Default: false. */
    fullWidth?: boolean | undefined;
    /** Turns every segment off, as a disabled native control. */
    disabled?: boolean | undefined;
    /** Submits the value with a form, in a hidden input. */
    name?: string | undefined;
    /** The id of a form to submit and reset with, when it isn't inside one, as the form attribute of an input. */
    form?: string | undefined;
    /** @deprecated Removed in 22.0.0: one segment is always chosen, so there's no wrong answer to mark. For a question that can go unanswered, use RadioGroup. */
    invalid?: boolean | undefined;
    /** Sets aria-required on the group. */
    required?: boolean | undefined;
    /** Focusable and read out, and arrows move focus, but nothing changes the selection; the value is still submitted. */
    readOnly?: boolean | undefined;
}
/** Picks one of a few options shown side by side: a radio group drawn as segments. */
declare const SegmentedControl: (<V extends string = string>(props: SegmentedControlProps<V> & React.RefAttributes<HTMLDivElement>) => React.ReactElement | null) & {
    displayName?: string;
};

type SelectOption = string | number | {
    value: string | number;
    label?: React.ReactNode;
    disabled?: boolean;
};
interface SelectOptionGroup {
    label: string;
    options: SelectOption[];
    disabled?: boolean;
}
interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'multiple'> {
    /** 'sm' (24px, text-xs), 'md' (32px, text-sm, default) or 'lg' (44px, text-base): the control heights, like Input. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** A danger border and focus ring, and aria-invalid. */
    invalid?: boolean | undefined;
    /** A decorative icon before the text: an icon name or an element. */
    startIcon?: IconSource | undefined;
    /** A first, empty option shown in the placeholder color until something is picked (it can't be picked back, but clearable goes back to it). An uncontrolled Select starts on it. */
    placeholder?: string | undefined;
    /** Shows a × that goes back to the placeholder once an option is picked; onChange gets the value "". Not while it's disabled or read-only. Default: false. */
    clearable?: boolean | undefined;
    /** The options: strings, { value, label, disabled }, or groups { label, options }. Or pass <option> and <optgroup> children (after these). */
    options?: Array<SelectOption | SelectOptionGroup> | undefined;
    /** Shows the value without letting it change: still focusable and read out (aria-readonly), and a form still sends it, unlike disabled. Keys, a press and the phone's picker don't change it, and onChange doesn't run. */
    readOnly?: boolean | undefined;
}
/** A native <select> styled like Input (ref, value, onChange and every select attribute go to it), with a chevron; className and style go to the box. Label it with <label htmlFor>, aria-label or Field. multiple isn't supported. */
declare const Select: React.FC<SelectProps & React.RefAttributes<HTMLSelectElement>>;

interface ShowMoreProps extends React.HTMLAttributes<HTMLDivElement> {
    /** How many lines show while it's closed (1 to 6); the last is cut with an ellipsis. Default: 3. */
    lines?: number | undefined;
    /** Open (controlled): all of it shows. Use with onExpandedChange. */
    expanded?: boolean | undefined;
    /** Open at first (uncontrolled). Default: false. */
    defaultExpanded?: boolean | undefined;
    /** Called with the new open state when the button is pressed. */
    onExpandedChange?: ((expanded: boolean) => void) | undefined;
    /** The long text: a string, or paragraphs. */
    children?: React.ReactNode;
}
/** Long text cut after a few lines, with a Show more button at the end of the last one that shows the rest.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const ShowMore: React.FC<ShowMoreProps & React.RefAttributes<HTMLDivElement>>;

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
    /** SidebarSections, or SidebarItems directly. */
    children?: React.ReactNode | undefined;
    /** Above the items: a logo, a workspace switcher. */
    header?: React.ReactNode | undefined;
    /** Pinned to the bottom: settings, the signed-in user. */
    footer?: React.ReactNode | undefined;
    /** Narrows it to icons only (64px). Labels show as tooltips, and groups open their items in a menu. Default: false. */
    collapsed?: boolean | undefined;
    /** The nav's accessible name. Default: "Main". */
    'aria-label'?: string | undefined;
}
interface SidebarSectionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** A small heading over the section's items. Hidden when the sidebar is collapsed. */
    title?: React.ReactNode | undefined;
    /** SidebarItems. */
    children?: React.ReactNode | undefined;
}
/** SidebarItem's own props, beside those of the element it renders. */
interface SidebarItemOwnProps {
    /** The item's text. */
    label: React.ReactNode;
    /** An icon before the label: a Material Symbols or custom name, or an element. Top-level items need one to show when collapsed. */
    icon?: IconSource | undefined;
    /** The current page: shaded, with aria-current="page" (and a 2px fg bar with more contrast). Default: false. */
    current?: boolean | undefined;
    /** Something at the end, such as a count Badge. Collapsed, a dot on the icon shows there is one, and screen readers still read it. */
    badge?: React.ReactNode | undefined;
    /** Nested SidebarItems: the item becomes a button that shows and hides them. */
    children?: React.ReactNode | undefined;
    /** With children: open at first. Default: open when one of them is active. */
    defaultOpen?: boolean | undefined;
    /** With children: whether the group is open, controlled. Pair it with onOpenChange. */
    open?: boolean | undefined;
    /** With children: called when the group's button asks to open or close it, with why: { reason: 'trigger' }. In the
     * collapsed rail the group is a menu, and this is called as that menu opens and closes, with its reason; open and
     * defaultOpen keep the group's own state for when the sidebar expands again. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
}
/** SidebarItem's props: its own, `as`, and the props of the element `as` names (an <a>'s by default), so
 *  <SidebarItem as={RouterLink} to="/inbox"> takes RouterLink's `to`. With children it renders a button, which
 *  gets those attributes and handlers too. */
type SidebarItemProps<C extends React.ElementType = 'a'> = SidebarItemOwnProps & {
    /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a'. */
    as?: C | undefined;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof SidebarItemOwnProps | 'as'>;
/** A vertical nav for an app's pages: sections of items with icons, badges and nested groups; collapses to an icon rail. */
declare const Sidebar: React.FC<SidebarProps & React.RefAttributes<HTMLElement>>;
/** A group of items in a Sidebar, with an optional small heading. */
declare const SidebarSection: React.FC<SidebarSectionProps & React.RefAttributes<HTMLDivElement>>;
/** An item in a Sidebar: a link, or a group of nested items. `as` renders your router's link, typed with its props. */
declare const SidebarItem: {
    <C extends React.ElementType = "a">(props: SidebarItemProps<C> & React.RefAttributes<HTMLElement>): React.ReactElement | null;
    displayName?: string | undefined;
};

interface SidebarLayoutProps extends React.HTMLAttributes<HTMLElement> {
    /** The narrow column: filters, a list to pick from, a page's sections, a summary. */
    sidebar: React.ReactNode;
    /** The wide column: the page's content. */
    children?: React.ReactNode | undefined;
    /** Which side the narrow column is on: 'start' (default; left in a left-to-right language) or 'end'. It comes in that
        order in the HTML too, so the reading and Tab order match what people see. */
    sidebarPlacement?: 'start' | 'end' | undefined;
    /** The narrow column's width while the two sit side by side: a sizing token name ('container-3xs', 256px, the default;
        'container-2xs' 288px; 'container-xs' 320px) or a CSS length. */
    sidebarWidth?: string | undefined;
    /** The narrowest the wide column gets, as a percentage of the whole (1 to 99). Below it, the narrow column moves
        above (or below, with sidebarPlacement="end") and both take the full width. Default: 50. */
    contentMin?: number | undefined;
    /** The space between the columns, and between them once stacked, a step of the spacing scale. Default: 6 (24px). */
    gap?: Space | undefined;
    /** 'stretch' (default): both columns as tall as the taller one, for panels side by side. 'start': each its own height. */
    align?: 'stretch' | 'start' | undefined;
    /** The element. Default: 'div'. */
    as?: 'div' | 'section' | 'main' | 'article' | undefined;
}
/** A narrow column beside a wide one, stacking when the space gets too narrow for both.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const SidebarLayout: React.FC<SidebarLayoutProps & React.RefAttributes<HTMLElement>>;

/** How the signature was given: drawn with a pointer, or typed as a name. */
type SignatureMethod = 'draw' | 'type';
/** A signature: how it was given, its picture as SVG markup, and the typed name (empty for a drawn one). */
interface SignatureValue {
    method: SignatureMethod;
    /** The signature as a standalone SVG document, sized to the pad: the strokes, or the typed name as text. */
    svg: string;
    /** The typed name, trimmed: the signature itself with method "type", "" with "draw". */
    name: string;
}
/** What changed the signature. */
interface SignatureChangeDetails {
    reason: 'draw' | 'undo' | 'clear' | 'type' | 'method' | 'reset';
}
interface SignaturePadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** The signature (controlled), or null for none: one onValueChange gave, or one saved before. A drawn one is read
     *  back from its SVG's paths, so give the SVG SignaturePad made. Use with onValueChange. */
    value?: SignatureValue | null | undefined;
    /** The signature at first (uncontrolled), such as one saved before; form.reset() goes back to it. */
    defaultValue?: SignatureValue | null | undefined;
    /** Called with the signature after each stroke, undo, clear, typed change or switch of method; null when it's empty. */
    onValueChange?: ((value: SignatureValue | null, details: SignatureChangeDetails) => void) | undefined;
    /** How it starts: drawing ("draw", the default) or typing a name ("type"). People can switch either way. */
    defaultMethod?: SignatureMethod | undefined;
    /** Sends the signature's SVG markup with a form, in a hidden input ("" while it's empty). */
    name?: string | undefined;
    /** The id of a form elsewhere on the page that the hidden input belongs to. */
    form?: string | undefined;
    /** Turns drawing, typing and every button off. */
    disabled?: boolean | undefined;
    /** Shows the signature without letting it change, such as one already given: nothing draws, the method switch and a typed name are read-only (still focusable and read out), Undo, Clear and the how-to text are left out, and a form still sends it, unlike disabled. */
    readOnly?: boolean | undefined;
    /** Marks the signature invalid: a danger outline, and aria-invalid on the method switch and the typed name (a group can't carry it). Field sets it from its error. */
    invalid?: boolean | undefined;
    /** A signature must be given: a form isn't sent without one (the pad is marked invalid and its first control takes
     *  focus), and the typed name is aria-required. A required Field's aria-required reaches the typed name too. */
    required?: boolean | undefined;
}
/** A signature's SVG markup as a PNG image, drawn in the browser at `scale` times its size (default 2), for an app
 *  that stores or prints pictures. Resolves to null where there's no canvas (on the server).
 *  @beta New with SignaturePad. */
declare function signatureToPng(svg: string, scale?: number): Promise<Blob | null>;
/** A signature drawn with a pointer or typed as a name: the value is its SVG and the typed name.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const SignaturePad: React.FC<SignaturePadProps & React.RefAttributes<HTMLDivElement>>;

type SkeletonShape = 'text' | 'circle' | 'rect';
interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
    /** 'text' (default): lines as tall as the size's text line, full width, the last of several shorter. 'circle': an
        avatar, the size's 24px by default. 'rect': an image or card, full width and 96px tall. Width and height follow
        utility classes (w-48, size-12, h-40, aspect-video). */
    shape?: SkeletonShape | undefined;
    /** With shape 'text': how many lines, 1 (default) to 20. */
    lines?: number | undefined;
    /** The text lines: sm text-xs, md text-sm (default), lg text-base. The circle: sm 16px, md 24px, lg 40px. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** 'neutral' (default): the text color, so it fits any surface. 'inverse': white, for dark scrims and media. */
    tone?: 'neutral' | 'inverse' | undefined;
    /** Announced to screen readers when it appears, and its accessible name (role="progressbar"). Default: 'Loading…'.
        Pass '' when something nearby already says it's loading (several skeletons on one screen: name one, or the
        region with aria-busy). */
    label?: string | undefined;
    /** Milliseconds to wait before showing, so fast requests don't flash it. Its shapes keep their space meanwhile.
        Default: 300. 0 shows it at once. */
    delay?: number | undefined;
    /** Whether it's loading. Keep it mounted and pass false when the content arrives: once shown, it stays at least
        500ms, so it never flashes, then renders nothing. Default: true. */
    loading?: boolean | undefined;
}
/** Placeholder shapes (lines, a circle, a rectangle) where content is loading, so the layout holds while it waits.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Skeleton: React.FC<SkeletonProps & React.RefAttributes<HTMLSpanElement>>;

interface SkipLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
    /** The id of the element it skips to: the page's main content. Default: "main". */
    target?: string | undefined;
    /** The link's text. Default: "Skip to content" (labels.skipToContent). */
    children?: React.ReactNode | undefined;
}
/** A "Skip to content" link, shown on keyboard focus, that moves focus to the page's main content. */
declare const SkipLink: React.FC<SkipLinkProps & React.RefAttributes<HTMLAnchorElement>>;

type SliderValue = number | [number, number];
/** A mark on a Slider's track: a value, and optional text shown under it. */
interface SliderMark {
    value: number;
    label?: React.ReactNode;
}
/** V is a number for one thumb or [low, high] for a range, inferred from value, defaultValue or the callbacks. */
interface SliderProps<V extends SliderValue = SliderValue> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
    /** The value (controlled): a number, or [low, high] for a range with two thumbs. Use with onValueChange. */
    value?: V | undefined;
    /** The value at first (uncontrolled). Default: min. */
    defaultValue?: V | undefined;
    /** Called with the new value as it moves (dragging, keys). */
    onValueChange?: ((value: V) => void) | undefined;
    /** Called once when a drag or key press that changed the value ends: for saving or fetching. */
    onValueCommit?: ((value: V) => void) | undefined;
    /** Default: 0. */
    min?: number | undefined;
    /** Default: 100. */
    max?: number | undefined;
    /** The smallest change. Default: 1. */
    step?: number | undefined;
    /** How many steps PageUp, PageDown and Shift with an arrow move. Default: 10. */
    largeStep?: number | undefined;
    /** 'sm' (4px track, 16px thumb), 'md' (6px, 20px, default) or 'lg' (a thick 24px track, 28px), for a slider that is the main thing on the screen. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** Turns the thumbs off, as a disabled native control. */
    disabled?: boolean | undefined;
    /** Turns a value into the words read out (aria-valuetext), such as "$40". Default: the number (shown by showValue in the locale's digits). */
    formatValue?: ((value: number) => string) | undefined;
    /** A range's thumb names. Default: the sliderMinimum and sliderMaximum labels ("Minimum", "Maximum"). A single thumb is named by aria-label or aria-labelledby. */
    thumbLabels?: [string, string] | undefined;
    /** Submits the value with a form: the thumb's range input takes it, or a range's two with the same name. */
    name?: string | undefined;
    /** The id of a form to submit and reset with, when it isn't inside one, as the form attribute of an input. */
    form?: string | undefined;
    /** A danger fill and thumb ring, and aria-invalid on the thumbs. Say what's wrong in text next to it (Field's error does). */
    invalid?: boolean | undefined;
    /** Focusable and read out, but keys and presses don't change it; the value is still submitted. */
    readOnly?: boolean | undefined;
    /** Accepted so Field's required doesn't reach the DOM. A slider always has a value, so it has no effect. */
    required?: boolean | undefined;
    /** Dots on the track: true for every step (every largeStep steps past 100 dots), or a list of values with optional text under each. Visual only; the thumb's value is what's read out. */
    marks?: boolean | SliderMark[] | undefined;
    /** Shows the value (formatValue's text) over a thumb while it's focused, dragged or hovered. Visual only, as aria-valuetext already says it. */
    showValue?: boolean | undefined;
    /** A number field beside each thumb, kept in step with it, for typing an exact value: after the track for one
        thumb, at either end for a range (the low one first). A typed number past the other thumb, min or max waits
        for Enter or leaving the field, which brings it back inside. */
    inputs?: boolean | undefined;
    /** A single thumb's fill runs from this value to the thumb, not from min: 0 for a -10 to +10 balance or offset,
        so the fill shows how far and which way from the middle. Ignored for a range. Default: min. */
    origin?: number | undefined;
    /** 'horizontal' (default) or 'vertical': the track runs bottom to top, min at the bottom, as a volume or level
        control in a narrow column. Up and Right raise it in either direction of text. Its length is --slider-length. */
    orientation?: 'horizontal' | 'vertical' | undefined;
}
declare const Slider: (<V extends SliderValue = SliderValue>(props: SliderProps<V> & React.RefAttributes<HTMLDivElement>) => React.ReactElement | null) & {
    displayName?: string;
};

interface SortableListProps<T> extends Omit<React.HTMLAttributes<HTMLUListElement>, 'children' | 'onChange'> {
    /** The items, in order. Controlled: pass the new order back from onReorder. */
    items: readonly T[];
    /** A stable key for each item (its id), so focus and React state follow it as it moves. */
    getKey: (item: T) => string | number;
    /** The item's name in words ("Apollo"): on its handle ("Reorder Apollo") and in what's announced as it moves. */
    getLabel: (item: T) => string;
    /** What each row shows, after its handle. dragging is true for the item being moved. */
    renderItem: (item: T, state: {
        index: number;
        dragging: boolean;
    }) => React.ReactNode;
    /** Called with the new order when an item is dropped somewhere new: the item, and the positions it moved between
     *  (from 0). The same shape as Kanban's onMove, whose from and to also name the column. */
    onReorder: (items: T[], move: {
        item: T;
        from: number;
        to: number;
    }) => void;
    /** Shows the items without handles. */
    disabled?: boolean | undefined;
    /** The word before an item's name on its handle. Default: "Reorder" (from SerupaProvider labels). */
    reorderLabel?: string | undefined;
    /** What a row can be dragged by: "handle" (default), or "item", anywhere on the row as well as its handle, except its
     *  links, buttons and fields. A finger holds the row for a moment first, so a swipe on it still scrolls the page. */
    dragFrom?: 'handle' | 'item' | undefined;
    /** Which way the items run: "vertical" (default), a column, or "horizontal", a row (tabs, chips, a board's columns)
     *  that drags and auto-scrolls sideways. In a row, Left and Right follow the reading direction, so in right-to-left
     *  ArrowLeft moves an item later. */
    orientation?: 'vertical' | 'horizontal' | undefined;
}
/** A list people reorder by dragging a handle or with the keyboard, with every move announced. */
declare const SortableList: <T>(props: SortableListProps<T> & {
    ref?: React.Ref<HTMLUListElement> | undefined;
}) => React.ReactElement;

interface SparklineProps extends Omit<React.SVGAttributes<SVGSVGElement>, 'min' | 'max' | 'format' | 'name'> {
    /** The numbers, oldest first. Anything that isn't a finite number is left out. */
    data: readonly number[];
    /** What it measures, in a few words ("Revenue, last 12 weeks"). Screen readers hear it before the numbers. */
    label: string;
    /** How the numbers read in the summary: Intl.NumberFormat options ({ style: 'currency', currency: 'EUR' }). */
    format?: Intl.NumberFormatOptions | undefined;
    /** Fills the space under the line. Default: false. */
    area?: boolean | undefined;
    /** The bottom of the scale. Default: the lowest number. Set min and max to compare several sparklines on one scale. */
    min?: number | undefined;
    /** The top of the scale. Default: the highest number. */
    max?: number | undefined;
}
/** A small inline trend line, named for screen readers by what it measures and its first, last, low and high values.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Sparkline: React.FC<SparklineProps & React.RefAttributes<SVGSVGElement>>;

interface SplitButtonProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onClick' | 'children'> {
    /** The main action's label ("Save"). */
    children: React.ReactNode;
    /** The main action, run by the main button. */
    onClick?: ((event: React.MouseEvent<HTMLButtonElement>) => unknown) | undefined;
    /** The other ways to do it: MenuItem, MenuGroup and MenuSeparator, shown by the arrow button. */
    menu: React.ReactNode;
    /** The arrow button's name, which says what the menu holds ("More save options"). Required: it shows only an icon. */
    menuLabel: string;
    /** 'primary' (default), 'secondary' or 'outline', for both halves. */
    variant?: 'primary' | 'secondary' | 'outline' | undefined;
    /** 'sm', 'md' or 'lg'. Default: the size around it (a ButtonGroup's or a SerupaProvider's), else md, as a Button's. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** The danger color, for a main action that deletes or can't be undone. */
    destructive?: boolean | undefined;
    /** An icon before the main label. */
    startIcon?: IconSource | undefined;
    /** Turns off both halves. */
    disabled?: boolean | undefined;
    /** While the main action runs: the main button shows a Loader and can't be pressed again. The menu stays usable. */
    loading?: boolean | undefined;
    /** Where the menu opens. Default: 'bottom-end', under the arrow, lined up with the group's end. */
    placement?: Placement | undefined;
    /** The menu's open state, controlled. */
    open?: boolean | undefined;
    /** Opens the menu on the first render. */
    defaultOpen?: boolean | undefined;
    /** Called when the menu opens or closes. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
}
/** A main action joined to an arrow button that opens a menu of other ways to do it.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const SplitButton: React.FC<SplitButtonProps & React.RefAttributes<HTMLDivElement>>;

interface SplitterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue'> {
    /** The two panes, first and second. The handle between them resizes the first; the second takes the rest. */
    children: [React.ReactNode, React.ReactNode];
    /** "horizontal" (default): the panes side by side, the first at the start (left, or right in rtl). "vertical": stacked, the first on top. */
    orientation?: 'horizontal' | 'vertical' | undefined;
    /** The first pane's size in percent of the Splitter (controlled). Use with onSizeChange. */
    size?: number | undefined;
    /** The first pane's size at first, in percent (uncontrolled); 0 starts it collapsed when collapsible. Default: 50. */
    defaultSize?: number | undefined;
    /** Called with the first pane's new size in percent while it's dragged or moved with the keys. */
    onSizeChange?: ((size: number) => void) | undefined;
    /** The first pane's least and largest size, in percent. Default: 10 and 90. */
    min?: number | undefined;
    /** The first pane's largest size, in percent. Default: 90. */
    max?: number | undefined;
    /** How far an arrow key moves the handle, in percent. Default: 5. */
    step?: number | undefined;
    /** Enter on the handle (or a double-click) collapses the first pane to 0, and again brings it back. Default: false. */
    collapsible?: boolean | undefined;
    /** Keeps an uncontrolled size in localStorage under this key, so the layout comes back on the next visit. */
    storageKey?: string | undefined;
    /** The handle's accessible name: say what it resizes ("Sidebar"). Default: the resizePanes label, "Resize panes". */
    separatorLabel?: string | undefined;
}
/** Two panes with a draggable, keyboard-operable handle between them: list and detail, sidebar and editor. */
declare const Splitter: React.FC<SplitterProps & React.RefAttributes<HTMLDivElement>>;

interface StackProps extends React.HTMLAttributes<HTMLElement> {
    /** 'column' (default): items one under another. 'row': side by side. Or one per screen width, such as
        { base: 'column', md: 'row' }: stacked on a phone, side by side from 768px up. */
    direction?: 'column' | 'row' | ByWidth<'column' | 'row'> | undefined;
    /** The space between items, a step of the spacing scale (4 → 16px), or one per screen width ({ base: 3, lg: 6 }). Default: 4. */
    gap?: Space | ByWidth<Space> | undefined;
    /** Cross-axis alignment: 'stretch' (default for columns), 'start', 'center' (default for rows), 'end' or 'baseline'.
        Or one per screen width; a width it leaves out follows that width's direction. */
    align?: 'stretch' | 'start' | 'center' | 'end' | 'baseline' | ByWidth<'stretch' | 'start' | 'center' | 'end' | 'baseline'> | undefined;
    /** Main-axis distribution: 'start' (default), 'center', 'end' or 'between'. */
    justify?: 'start' | 'center' | 'end' | 'between' | undefined;
    /** Lets a row wrap onto more lines. Default: false. */
    wrap?: boolean | undefined;
    /** The element. Default: 'div'. */
    as?: 'div' | 'section' | 'ul' | 'ol' | 'nav' | 'header' | 'footer' | 'form' | 'fieldset' | 'span' | undefined;
}
/** Lays children out in a column or a row, with even space from the spacing scale between them. */
declare const Stack: React.FC<StackProps & React.RefAttributes<HTMLElement>>;

/** How a number changed since the period before. */
interface StatTileChange {
    /** The size of the change, already formatted: "12%" or "€1,200". */
    amount: string;
    /** Which way it went. The badge says "Up", "Down" or "No change" in words, with an arrow. */
    direction: 'up' | 'down' | 'flat';
    /** Whether this direction is good news: green when it is, red when it isn't. Default: up is good, down is bad. Pass false for a rise in costs. */
    good?: boolean | undefined;
}
interface StatTileProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
    /** What the number is, in a few words: "Revenue". Read first, before the value. */
    label: string;
    /** The number, already formatted for the page: "€48,200". */
    value: React.ReactNode;
    /** How it changed since the period before, said in words as well as color. */
    change?: StatTileChange | undefined;
    /** What the change compares with: "vs last month". Shown beside the change. */
    period?: string | undefined;
    /** The values over time, oldest first: a Sparkline under the number. Two or more, or none is drawn. */
    trend?: readonly number[] | undefined;
    /** The trend's name for screen readers, before its numbers. Default: the label and how many periods ("Revenue, last 8 periods"). */
    trendLabel?: string | undefined;
    /** How the trend's numbers read in its name: Intl.NumberFormat options ({ style: 'currency', currency: 'EUR' }). */
    trendFormat?: Intl.NumberFormatOptions | undefined;
    /** Shows a placeholder in place of the number while it loads, and marks the tile busy. Default: false. */
    loading?: boolean | undefined;
    /** What the placeholder says to screen readers. Default: "Loading…". Pass "" when one name covers several tiles. */
    loadingLabel?: string | undefined;
    /** The element: 'div' (default), 'li' in a list of tiles, or 'article'. */
    as?: 'div' | 'li' | 'article' | undefined;
}
/** One key number on a card: its label, the value, how it changed in words, and an optional trend line.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const StatTile: React.FC<StatTileProps & React.RefAttributes<HTMLElement>>;

/** A day's state: up, degraded (partly working), down, or none (no data). */
type StatusState = 'up' | 'degraded' | 'down' | 'none';
/** One bar: a day (or any period) and how it went. */
interface StatusDay {
    /** The day: a Date or a "yyyy-mm-dd" string. */
    date: Date | string;
    state: StatusState;
    /** More about it, said after the state ("API slow for 40 minutes"). */
    note?: string | undefined;
}
interface StatusTrackerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** The days, oldest first. */
    days: StatusDay[];
    /** What it tracks ("API"): names the strip for screen readers. */
    label: string;
    /** The line under the strip. Default: "99.8% up over 90 days, 2 incidents", worked out from days; null for none. */
    summary?: React.ReactNode | null | undefined;
    /** A key to the four states under the strip. Default: true. */
    legend?: boolean | undefined;
}
/** A strip of day bars for uptime or job history, with each day in words and a summary.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const StatusTracker: React.FC<StatusTrackerProps & React.RefAttributes<HTMLDivElement>>;

interface StepperStep {
    title: React.ReactNode;
    /** A muted line under the title. */
    description?: React.ReactNode | undefined;
    /** Shows "Optional" under the title. */
    optional?: boolean | undefined;
    /** 'error': marks the step in danger, such as a step with a problem to fix. 'warning': amber, for a softer
        problem that doesn't block going on, such as a field left for later. 'loading': a spinner in place of its number
        or check, while its work runs (saving, checking a file). */
    status?: 'error' | 'warning' | 'loading' | undefined;
}
interface StepperProps extends React.HTMLAttributes<HTMLElement> {
    /** The steps, in order. */
    steps: StepperStep[];
    /** The current step's index, from 0. Steps before it are complete; steps.length marks them all complete. */
    current: number;
    /** 'circles' (default): a numbered circle for each step, joined by lines. 'bar': a thin bar over each title, all as
        wide as each other, with no numbers: quieter, for a few steps with short titles. Bars always stand side by side. */
    variant?: 'circles' | 'bar' | undefined;
    /** 'horizontal' (default): side by side, joined by lines. 'vertical': stacked, for narrow spaces or long descriptions. The bar variant is always horizontal. */
    orientation?: 'horizontal' | 'vertical' | undefined;
    /** 'sm' (24px circles, text-xs) or 'md' (32px, text-sm, default). */
    size?: 'sm' | 'md' | undefined;
    /** Makes steps buttons that go to them: the completed ones, or every one but the current with clickable="all". */
    onStepClick?: ((index: number) => void) | undefined;
    /** Which steps onStepClick makes buttons. 'completed' (default): the ones before the current step. 'all': every
        step but the current one, for a form people can fill in any order. */
    clickable?: 'completed' | 'all' | undefined;
    /** Words read out or shown: { completed: 'completed', error: 'has an error', warning: 'needs attention', loading: 'Loading…', optional: 'Optional', stepOf: (step, total, stepText, totalText) => `Step ${stepText} of ${totalText}` }; stepText and totalText are the numbers in the locale's digits. */
    labels?: ({
        completed?: string;
        error?: string;
        warning?: string;
        loading?: string;
        optional?: string;
        stepOf?: (step: number, total: number, stepText: string, totalText: string) => string;
    }) | undefined;
}
/** Where people are in a task split into steps: numbered circles joined by lines. */
declare const Stepper: React.FC<StepperProps & React.RefAttributes<HTMLElement>>;

interface UseStepsOptions {
    /** The steps, as Stepper takes them. A step's status from here is kept; a failed check adds 'error'. */
    steps: StepperStep[];
    /** Checks the step about to be left with next(), or every step before the one goTo() jumps forward to: true lets
        it go on, false keeps people there and marks it with an error. It may return a promise (a server check). */
    validate?: ((index: number) => boolean | Promise<boolean>) | undefined;
    /** Called by next() on the last step, once it passes its check: submit here. */
    onComplete?: (() => void) | undefined;
    /** The step to start on. Default: 0. */
    defaultStep?: number | undefined;
    /** Slides each step in from the way people are going, as a View Transition: forward from the end, back from the
        start (mirrored right to left). Under reduced motion the steps only crossfade; without View Transitions they
        swap at once. panelProps then names the open step for the transition. Default: false. */
    transition?: boolean | undefined;
}
interface UseSteps {
    /** The current step's index, from 0. */
    current: number;
    /** Checks the current step, then goes to the next one (or calls onComplete on the last). Resolves to whether it went on. */
    next: () => Promise<boolean>;
    /** Goes back one step, with no check: what was typed stays. */
    back: () => void;
    /** Goes to a step: back at once, forward only once every step in between passes its check. */
    goTo: (index: number) => Promise<boolean>;
    isFirst: boolean;
    isLast: boolean;
    /** Spread on Stepper: steps (with errors marked), current, and onStepClick going back to finished steps. */
    stepperProps: Pick<StepperProps, 'steps' | 'current' | 'onStepClick'>;
    /** Spread on each step's container: every step stays rendered, the others hidden, so what was typed in them stays. */
    panelProps: (index: number) => {
        id: string;
        hidden: boolean;
        'aria-labelledby': string;
        style?: React.CSSProperties;
    };
    /** Spread on each step's heading: focus moves to it when the step changes, so a screen reader says where people are. */
    headingProps: (index: number) => {
        id: string;
        tabIndex: -1;
        ref: (node: HTMLElement | null) => void;
    };
}
/** The state of a multi-step form for Stepper: which step is open, a check before each step forward, errors marked, focus moved to each step's heading, and every step kept rendered so nothing typed is lost. */
declare function useSteps(options: UseStepsOptions): UseSteps;

interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'role'> {
    /** 'sm' (28 by 16px track, text-xs), 'md' (36 by 20px, text-sm, default) or 'lg' (44 by 24px, text-base). */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** The label; a click on it flips the switch. Without one, give the switch an aria-label. */
    children?: React.ReactNode | undefined;
    /** A second, muted line under the label, linked to the switch with aria-describedby. */
    description?: React.ReactNode | undefined;
    /** 'end' (the label after the track, default) or 'start' (the label first, as in a settings list). */
    labelPlacement?: 'start' | 'end' | undefined;
    /** A danger track (while off) and focus ring, and aria-invalid. */
    invalid?: boolean | undefined;
    /** Focusable and read out (aria-readonly), but a click or Space doesn't flip it; an on switch is still submitted. */
    readOnly?: boolean | undefined;
    /** While a change is being saved: a small Loader turns on the thumb, aria-busy is set, and clicks and Space don't flip it, so it can't be sent twice. It stays focusable. Set checked when the save succeeds. */
    loading?: boolean | undefined;
    /** A check mark on the thumb while the switch is on, so on and off differ by shape as well as by color. Decorative: the switch still says on or off. */
    icon?: boolean | undefined;
    /** Called with the new state and details (event: the change event), after onChange: the same shape as ToggleButton's onPressedChange. */
    onCheckedChange?: ((checked: boolean, details: {
        event: React.ChangeEvent<HTMLInputElement>;
    }) => void) | undefined;
}
/** An on/off setting that applies at once: a native checkbox with role="switch" (ref, checked, onChange and every input attribute go to it), drawn as a track and thumb; className and style go to the <label> around it. */
declare const Switch: React.FC<SwitchProps & React.RefAttributes<HTMLInputElement>>;

type TabsVariant = 'line' | 'pill';
interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** The selected tab's value (controlled). Use with onValueChange. */
    value?: string | undefined;
    /** The tab selected at first (uncontrolled). Default: the first tab that isn't disabled. */
    defaultValue?: string | undefined;
    /** Called with the new value when a tab is chosen. */
    onValueChange?: ((value: string) => void) | undefined;
    /** 'line' (default): a line under the selected tab. 'pill': the selected tab filled in primary. */
    variant?: TabsVariant | undefined;
    /** 'sm' (32px tabs), 'md' (36px, default) or 'lg' (44px with 16px text, the touch-target size, beside lg fields and buttons). */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** 'auto' (default): arrow keys move and select at once. 'manual': arrow keys move, Enter or Space selects (for panels that are slow to show). */
    activation?: 'auto' | 'manual' | undefined;
    /** 'horizontal' (default): the tabs in a row over the panels. 'vertical': a column beside them, with ↑ ↓ between tabs. */
    orientation?: 'horizontal' | 'vertical' | undefined;
}
/** Switches between panels in one place: Tabs > TabList > Tab, and a TabPanel for each tab. */
declare const Tabs: React.FC<TabsProps & React.RefAttributes<HTMLDivElement>>;
type TabListProps = React.HTMLAttributes<HTMLDivElement> & ({
    /** Shows a + button after the tabs that calls this, for tabs people open (a new document, a new query). Select
     *  the new tab in it, and focus goes with the selection. Needs addLabel. */
    onAdd: () => void;
    /** The + button's words, shown beside the +: "New query". */
    addLabel: string;
} | {
    onAdd?: undefined;
    addLabel?: undefined;
});
/** The row of tabs. Give it an aria-label when the page doesn't already say what the tabs are for. */
declare const TabList: React.FC<TabListProps & React.RefAttributes<HTMLDivElement>>;
interface TabProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
    /** Ties the tab to the TabPanel with the same value. */
    value: string;
    /** An icon before the label: an icon name or any element. */
    icon?: IconSource | undefined;
    /** Makes the tab closable: a × at its end for the pointer, and the Delete key while it has focus, both call this.
     *  Remove the tab in it; when it was selected, the tab after it (or before) is selected and takes focus. */
    onClose?: (() => void) | undefined;
}
/** One tab: a button that selects its panel. */
declare const Tab: React.FC<TabProps & React.RefAttributes<HTMLButtonElement>>;
interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
    /** The value of the Tab that shows this panel. */
    value: string;
    /** Keeps the panel in the page while hidden (the default: hidden panels keep their state). false renders it only while selected. */
    keepMounted?: boolean | undefined;
}
/** The content for one tab, shown while its tab is selected. */
declare const TabPanel: React.FC<TabPanelProps & React.RefAttributes<HTMLDivElement>>;

interface TabNavProps extends React.HTMLAttributes<HTMLElement> {
    /** 'line' (default): a line under the current page's tab. 'pill': its tab filled in primary. As on Tabs. */
    variant?: TabsVariant | undefined;
    /** 'sm' (32px tabs), 'md' (36px, default) or 'lg' (44px with 16px text, the touch-target size). As on Tabs. */
    size?: 'sm' | 'md' | 'lg' | undefined;
}
/** Moves between the sub-pages of one thing, each at its own URL: a nav of links that looks like Tabs.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const TabNav: React.FC<TabNavProps & React.RefAttributes<HTMLElement>>;
/** TabNavLink's own props, beside those of the element it renders. */
interface TabNavLinkOwnProps {
    /** This link is the page you're on: aria-current="page", drawn as the selected tab. Give it to one link. */
    current?: boolean | undefined;
    /** An icon before the label: an icon name or any element. */
    icon?: IconSource | undefined;
}
/** TabNavLink's props: its own, `as`, and the props of the element `as` names (an <a>'s by default). */
type TabNavLinkProps<C extends React.ElementType = 'a'> = TabNavLinkOwnProps & {
    /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a'. */
    as?: C | undefined;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof TabNavLinkOwnProps | 'as'>;
/** One link in a TabNav. current marks the page you're on. `as` renders your router's link, typed with its props. */
declare const TabNavLink: {
    <C extends React.ElementType = "a">(props: TabNavLinkProps<C> & React.RefAttributes<React.ComponentRef<C>>): React.ReactElement | null;
    displayName?: string | undefined;
};

interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
    /** 'md' (default): 12px cell padding. 'sm': 8px top and bottom, for dense data. */
    size?: 'sm' | 'md' | undefined;
    /** Shades every other body row. Rows then don't change on hover. Default: false. */
    striped?: boolean | undefined;
    /** 'auto' (default): each column is as wide as its content needs, so widths change with the data. 'fixed': widths
        come from the header cells' width (the rest share what's left) and stay put as rows are sorted, filtered or paged;
        long cell text wraps. */
    layout?: 'auto' | 'fixed' | undefined;
    /** Keeps the header row in view while the table scrolls inside a container with a height. Default: false. */
    stickyHeader?: boolean | undefined;
    /** A title for the table, rendered as its <caption> (announced with it, and names the scroll area). */
    caption?: React.ReactNode | undefined;
    /** Hides the caption on screen; screen readers still announce it. Default: false. */
    hideCaption?: boolean | undefined;
    /** Props for the scrolling frame around the table (style with a maxHeight for stickyHeader). */
    containerProps?: React.HTMLAttributes<HTMLDivElement> | undefined;
    /** Keeps the first column in view while the table scrolls sideways, such as the column that names each row. Default: false. */
    pinStart?: boolean | undefined;
    /** Keeps the last column in view while the table scrolls sideways, such as a column of row actions. Default: false. */
    pinEnd?: boolean | undefined;
    /** Its rows are loading (or reloading): sets aria-busy on the table. Pair it with TableLoadingRows. Default: false. */
    loading?: boolean | undefined;
}
interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
    /** Marks a row as selected: a shaded background and a primary bar at its start. Screen readers can't tell from
        the shading (and ignore aria-selected in a table), so give the row a TableSelectCell, whose checkbox says it. */
    selected?: boolean | undefined;
    /** Makes the whole row a link to this URL: a real <a> in one cell (the first TableCell, or the one marked link)
        whose area is stretched over the row. Buttons, checkboxes and links in other cells sit above it and work on
        their own. Ctrl/Cmd-click and middle-click open it in a new tab, as any link does. */
    href?: string | undefined;
    /** The row link's target. "_blank" adds rel="noopener noreferrer". */
    target?: string | undefined;
    /** The row link's rel. */
    rel?: string | undefined;
}
interface TableSelectCellProps extends Omit<CheckboxProps, 'children' | 'description' | 'size' | 'variant' | 'labelPlacement' | 'icon'> {
    /** The checkbox's name for screen readers, such as "Select Alpha", or "Select all rows" in the header. */
    label: string;
    /** In the header row: renders a <th>, for a select-all checkbox (with indeterminate while some rows are). Default: false. */
    inHeader?: boolean | undefined;
    /** Props for the cell around the checkbox. */
    cellProps?: React.TdHTMLAttributes<HTMLTableCellElement> | undefined;
}
type SortDirection = 'ascending' | 'descending' | 'none';
interface TableHeaderCellProps extends Omit<React.ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
    /** Lines the text up: 'start' (default), 'center' or 'end' (numbers). */
    align?: 'start' | 'center' | 'end' | undefined;
    /** Makes the column sortable: the header becomes a button, and this is the current order. */
    sort?: SortDirection | undefined;
    /** Called when the sort button is pressed (decide the next order yourself). */
    onSort?: (() => void) | undefined;
    /** The column's width, for a Table with layout="fixed": a CSS length ("12rem", "30%") or a number of pixels. With
        resizable and onWidthChange, a number of pixels is the controlled width; else it's where the column starts. */
    width?: string | number | undefined;
    /** Adds a handle at the header's end edge that changes the column's width: drag it, use the arrow keys on it, or
        double-click it to fit the column's content. Best in a Table with layout="fixed". Default: false. */
    resizable?: boolean | undefined;
    /** The narrowest a resizable column gets, in pixels. Default: 48. */
    minWidth?: number | undefined;
    /** The widest a resizable column gets, in pixels. Default: 800. */
    maxWidth?: number | undefined;
    /** Called with the new width in pixels as the column is resized: keep it to remember widths, or to control them. */
    onWidthChange?: ((width: number) => void) | undefined;
}
interface TableCellProps extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
    /** Lines the text up: 'start' (default), 'center' or 'end' (numbers, which also get tabular digits). */
    align?: 'start' | 'center' | 'end' | undefined;
    /** In a TableRow with href: this cell holds the row's link (its text is the link's name). Default: the row's
        first TableCell. Mark one when that cell isn't a direct child of the row, or isn't the one that names it. */
    link?: boolean | undefined;
}
interface TableActionBarProps extends React.HTMLAttributes<HTMLDivElement> {
    /** How many rows are selected. The bar shows while it's more than 0, with "3 selected" at its start. */
    count: number;
    /** Called by its "Clear selection" button: clear the selection. Without it, there's no button. */
    onClear?: (() => void) | undefined;
    /** The clear button's text. Default: "Clear selection" (labels.clearSelection). */
    clearLabel?: string | undefined;
    /** How many rows match in all, across every page, when the table shows only some of them. With onSelectAll, the
        bar offers "Select all 1,240" while fewer are selected, and says "All 1,240 selected" once count reaches it.
        Leave it out when every row is on the page. */
    total?: number | undefined;
    /** Called by "Select all 1,240": select every matching row, on every page, then pass count={total}. */
    onSelectAll?: (() => void) | undefined;
    /** Stays in view at the top while the page scrolls, so the actions can be reached from the last row of a long
        table. The offset is the table.action-bar-top token, for a page with a sticky header of its own. Default: false. */
    sticky?: boolean | undefined;
    /** The actions for the selected rows: Buttons such as Delete or Export. */
    children?: React.ReactNode | undefined;
}
/** A data table: native table markup in a scrolling frame, with sizes, stripes, a sticky header and sortable columns. */
declare const Table: React.FC<TableProps & React.RefAttributes<HTMLTableElement>>;
type TableHeadProps = React.HTMLAttributes<HTMLTableSectionElement>;
type TableBodyProps = React.HTMLAttributes<HTMLTableSectionElement>;
type TableFootProps = React.HTMLAttributes<HTMLTableSectionElement>;
/** The header rows (<thead>). */
declare const TableHead: React.FC<TableHeadProps & React.RefAttributes<HTMLTableSectionElement>>;
/** The body rows (<tbody>). */
declare const TableBody: React.FC<TableBodyProps & React.RefAttributes<HTMLTableSectionElement>>;
interface TableVirtualBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {
    /** Not used: renderRow draws the rows. */
    children?: never | undefined;
    /** How many rows there are. */
    count: number;
    /** Draws row `index`: a TableRow. */
    renderRow: (index: number) => React.ReactElement;
    /** A stable key for row `index` (its id), so a row keeps its state when rows are added or removed. Default: the index. */
    itemKey?: ((index: number) => React.Key) | undefined;
    /** A guess at a row's height in px, for rows not drawn yet. Rows are measured once drawn. Default: 41 (36 with size="sm"). */
    estimatedRowHeight?: number | undefined;
    /** Rows drawn beyond each edge of the view, so a fast scroll doesn't show a gap. Default: 6. */
    overscan?: number | undefined;
}
/** A table body of thousands of rows that draws only the ones in view of the Table's scrolling frame.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const TableVirtualBody: React.FC<TableVirtualBodyProps & React.RefAttributes<HTMLTableSectionElement>>;
/** Footer rows such as totals (<tfoot>). */
declare const TableFoot: React.FC<TableFootProps & React.RefAttributes<HTMLTableSectionElement>>;
/** A row (<tr>). selected shades it, with a bar at its start; a TableSelectCell in it says so to screen readers. With href, the whole row is a link. */
declare const TableRow: React.FC<TableRowProps & React.RefAttributes<HTMLTableRowElement>>;
/** A cell with a checkbox for selecting its row (or, with inHeader, every row); the checkbox carries the selected state for screen readers. */
declare const TableSelectCell: React.FC<TableSelectCellProps & React.RefAttributes<HTMLInputElement>>;
/** A header cell (<th>, scope="col" unless you say otherwise). With sort, its text is a button and aria-sort says the order. With resizable, a handle at its end changes the column's width. */
declare const TableHeaderCell: React.FC<TableHeaderCellProps & React.RefAttributes<HTMLTableCellElement>>;
/** A data cell (<td>). align="end" for numbers. A number as its child is written in the locale's digits (ungrouped,
 *  as given: 1204 stays 1204 in en-US and is ١٢٠٤ in ar-EG); for grouping, currency or units, pass FormattedNumber. */
declare const TableCell: React.FC<TableCellProps & React.RefAttributes<HTMLTableCellElement>>;
/** The bar of actions for a table's selected rows: "3 selected", your buttons, and "Clear selection". */
declare const TableActionBar: React.FC<TableActionBarProps & React.RefAttributes<HTMLDivElement>>;
interface TableColumnOption {
    /** Your id for the column, passed back in onColumnsChange's details. */
    id: string;
    /** The column's name, as its header says it. */
    label: React.ReactNode;
    /** Shown now. */
    visible: boolean;
    /** Always shown, such as the column that names each row: its box is checked and can't be cleared. Default: false. */
    required?: boolean | undefined;
}
/** The rest of the props (className, style, data-*, aria-*, ref) reach the "Columns" button; children are ignored, as label names it. */
interface TableColumnsMenuProps extends React.HTMLAttributes<HTMLButtonElement> {
    /** Every column that can be shown, in the table's order. */
    columns: TableColumnOption[];
    /** Called when a column is checked or cleared, with the list as it now is (draw the table from it) and which
        column changed: { id, visible }. */
    onColumnsChange: (columns: TableColumnOption[], details: TableColumnsChangeDetails) => void;
    /** The button's text, and the panel's title. Default: "Columns" (labels.tableColumns). */
    label?: string | undefined;
}
/** onColumnsChange's details: the column that was checked or cleared, and whether it's shown now. */
interface TableColumnsChangeDetails {
    id: string;
    visible: boolean;
}
/** A "Columns" button with a checkbox for each of a table's columns, to show or hide them. */
declare const TableColumnsMenu: React.FC<TableColumnsMenuProps & React.RefAttributes<HTMLButtonElement>>;
interface TableExpandCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
    /** The row's details are open. */
    expanded?: boolean | undefined;
    /** Called with the new state when the button is pressed. */
    onExpandedChange?: ((expanded: boolean) => void) | undefined;
    /** The row's name, for the button's: "Details, Order 1001" (labels.tableRowDetails). */
    label?: string | undefined;
    /** The id of the row's TableDetailRow, for aria-controls. */
    controls?: string | undefined;
    /** In the header row: a <th> named "Details" for screen readers, with nothing shown. Default: false. */
    inHeader?: boolean | undefined;
}
/** A cell with a button that shows or hides its row's details (a TableDetailRow after it), or, with header, the heading of that column. */
declare const TableExpandCell: React.FC<TableExpandCellProps & React.RefAttributes<HTMLTableCellElement>>;
interface TableDetailRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
    /** Shown. Closed, the row stays in the page, hidden, so its id still answers the button's aria-controls. */
    open: boolean;
    /** How many columns it spans: all of the table's. */
    colSpan: number;
}
/** A full-width row under a TableRow with its details, shown while that row's TableExpandCell is expanded. */
declare const TableDetailRow: React.FC<TableDetailRowProps & React.RefAttributes<HTMLTableRowElement>>;
interface TableLoadingRowsProps extends React.HTMLAttributes<HTMLTableSectionElement> {
    /** How many columns: all of the table's, so each row has a placeholder in every cell. */
    columns: number;
    /** How many placeholder rows: about as many as will load, up to a screenful. Default: 3. */
    rows?: number | undefined;
    /** Said once as the rows appear ("Loading projects"), after the loader's delay. Default: "Loading…" (labels.loading). */
    label?: string | undefined;
}
/** Placeholder rows (a <tbody> of skeletons) the height of real rows, while the table's rows load. Set the Table's loading too. */
declare const TableLoadingRows: React.FC<TableLoadingRowsProps & React.RefAttributes<HTMLTableSectionElement>>;
interface TableMessageRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
    /** How many columns it spans: all of the table's. */
    colSpan: number;
}
/** One row across every column for a message in place of the rows: an EmptyState when there are none, or an Alert with Retry when they didn't load. */
declare const TableMessageRow: React.FC<TableMessageRowProps & React.RefAttributes<HTMLTableRowElement>>;

/** One entry: the id of the heading it goes to, its text, and its level (2 for an h2). */
interface TocItem {
    id: string;
    label: React.ReactNode;
    /** 2 (default) for a section, 3 for one under it, and so on: each step indents it. */
    level?: number | undefined;
}
interface TableOfContentsProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
    /** The entries. Leave it out to read them from the headings in `container`. */
    items?: TocItem[] | undefined;
    /** Where to find the headings when items is left out: an element, or a selector. Default: the page's <main>, else <body>. */
    container?: Element | string | null | undefined;
    /** Which headings it lists, as a selector. Default: "h2, h3". */
    headings?: string | undefined;
    /** The title over the list, and the landmark's name. Default: "On this page"; null for none (then name it with aria-label). */
    title?: React.ReactNode | null | undefined;
    /** How far from the top of the window a heading counts as reached, in pixels: past it, its section is the current one.
     *  Set it to a sticky header's height plus a little. Default: 96. */
    offset?: number | undefined;
    /** "list" (default): the title and the links. "rail": a narrow column of short dashes, one per heading, indented by
     *  level, the current section's in the accent color; pointing at it, focusing a link or tapping it shows the full
     *  list in a panel over the page. For a side column with little room. */
    variant?: 'list' | 'rail' | undefined;
}
/** An "On this page" list of links to the page's sections, marking the one being read.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const TableOfContents: React.FC<TableOfContentsProps & React.RefAttributes<HTMLElement>>;

/** One tag: its id, the words it shows, and whether it can be acted on. */
interface TagItem {
    id: string;
    /** The tag's words, which name it and its × button. */
    label: string;
    /** Shown but not removable or selectable. */
    disabled?: boolean | undefined;
    /** A small icon before the words, such as a label's kind. Decorative: the words name the tag. A selected tag shows
     *  its check here instead. */
    icon?: IconSource | undefined;
    /** A picture before the words, such as a recipient's <Avatar size="xs" />. Decorative: the words name the tag. */
    avatar?: React.ReactNode | undefined;
}
interface TagGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'> {
    /** The tags, in order. */
    items: readonly TagItem[];
    /** The group's visible label, above the tags. Without it, give aria-label or aria-labelledby. */
    label?: React.ReactNode;
    /** Called with a tag's id when its × is pressed, or Delete or Backspace on it. Each tag shows a × while this is set.
     *  Take the tag out of items: once it's gone, focus moves to the next one and "Design removed" is said (an app that
     *  asks first, or waits on a server, keeps the tag and focus on it until then). */
    onRemove?: ((id: string) => void) | undefined;
    /** 'single' or 'multiple': a press or Space picks tags, shown with a tick and said as selected. Default: 'none'. */
    selectionMode?: 'none' | 'single' | 'multiple' | undefined;
    /** The ids picked (controlled). Use with onSelectedChange. */
    selected?: readonly string[] | undefined;
    /** The ids picked at first (uncontrolled). */
    defaultSelected?: readonly string[] | undefined;
    /** Called with the ids picked, as they now are. */
    onSelectedChange?: ((ids: string[]) => void) | undefined;
    /** Shows the first this many, and a "Show more" button for the rest. Default: all of them. */
    max?: number | undefined;
    /** Shown in place of the tags when there are none, such as "No labels yet". Default: nothing. */
    emptyText?: React.ReactNode;
}
/** Short labels people remove or pick, such as the labels on a ticket or the skills on a profile, with one Tab stop and the arrow keys between them.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const TagGroup: React.FC<TagGroupProps & React.RefAttributes<HTMLDivElement>>;

type TextSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl';
type TextTone = 'neutral' | 'muted' | 'primary' | 'danger';
type TextWeight = 'normal' | 'medium' | 'semibold' | 'bold';
interface TextProps extends React.HTMLAttributes<HTMLElement> {
    /** The element: 'p' (default), 'span', 'div', 'label', 'strong', 'em', 'small', 'li' or 'figcaption'. */
    as?: 'p' | 'span' | 'div' | 'label' | 'strong' | 'em' | 'small' | 'li' | 'figcaption' | undefined;
    /** From the type scale, with its line height. Default: inherited from the parent. */
    size?: TextSize | undefined;
    /** 'neutral' (text), 'muted' (secondary), 'primary' or 'danger'. Each keeps 4.5:1 on surface. Default: inherited. */
    tone?: TextTone | undefined;
    /** Default: inherited. */
    weight?: TextWeight | undefined;
    /** Keeps it on one line, cut with an ellipsis. Give it a width (it's a block). */
    truncate?: boolean | undefined;
    /** Shows at most this many lines (1 to 6), cutting the last with an ellipsis (CSS line-clamp), for a preview of a
     *  long description or comment. The rest stays in the page for screen readers and find-in-page; give people a way to
     *  see it all (a link to the full item), or use ShowMore to open it in place. Ignored with truncate. */
    lines?: number | undefined;
    /** Caps the line at about 65 characters (`container-prose`), the comfortable length for running text: an
     *  article's paragraphs, a long description, help text on a wide page. Default: false. */
    measure?: boolean | undefined;
    /** For a label: the id of the control it names. */
    htmlFor?: string | undefined;
}
/** Body text in the system's type: size, tone and weight, each inherited when unset. */
declare const Text: React.FC<TextProps & React.RefAttributes<HTMLElement>>;

interface TimePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step' | 'children'> {
    /** The chosen time as "HH:mm" (24-hour, controlled), or null. Use with onValueChange. */
    value?: string | null | undefined;
    /** The chosen time at first (uncontrolled). */
    defaultValue?: string | null | undefined;
    /** Called with the new time as "HH:mm", or null when the field is cleared. */
    onValueChange?: ((value: string | null) => void) | undefined;
    /** Called when typed text is put back on blur or Enter: "unreadable" when it isn't a time, "unavailable" when it
        is one that can't be chosen (outside min..max). The field also says so to screen readers. */
    onInvalidInput?: ((text: string, reason: 'unreadable' | 'unavailable') => void) | undefined;
    /** The earliest and latest times, as "HH:mm". */
    min?: string | undefined;
    /** The latest time, as "HH:mm". */
    max?: string | undefined;
    /** Minutes between the times in the list (not seconds, as <input type="time"> counts its step: 15, not 900). Default: 30. Typed times don't have to fall on a step. */
    step?: number | undefined;
    /** A BCP 47 locale for how times are written. Default: the nearest SerupaProvider's locale, else the browser's. */
    locale?: string | undefined;
    /** 12-hour (AM/PM) or 24-hour. Default: the locale's. */
    hour12?: boolean | undefined;
    /** 'sm', 'md' (default) or 'lg', like Input. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** Marks the field invalid (aria-invalid and the error border), as on Input. */
    invalid?: boolean | undefined;
    /** Shows a × that empties the field once a time is in it, and puts focus in it. Not while it's disabled or read-only. Default: false. */
    clearable?: boolean | undefined;
    /** The list's name, and the button's. Default: "Choose a time". */
    listLabel?: string | undefined;
    /** Whether the list of times shows (controlled). Use with onOpenChange. */
    open?: boolean | undefined;
    /** Shows the list at first (uncontrolled). Focus stays where it is either way: the list is the field's. Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when the list asks to open or close, with why: { reason: 'trigger' | 'escape' | 'outside' | 'blur' | 'select' | 'api' }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
}
/** A time field: type a time or pick one from a list. Values are "HH:mm". */
declare const TimePicker: React.FC<TimePickerProps & React.RefAttributes<HTMLInputElement>>;

interface TimeZonePickerProps extends Omit<ComboboxSingleProps, 'options' | 'loadOptions' | 'debounce' | 'filter' | 'multiple'> {
    /** The time zones to offer, as IANA names ("Asia/Jakarta"). Default: every zone the browser knows, and "UTC". */
    zones?: readonly string[] | undefined;
    /** The moment the offsets are shown for, as they change with daylight saving time. Default: now. */
    at?: Date | number | undefined;
    /** The language of the zone names ("Waktu Indonesia Barat"); otherwise the SerupaProvider's, else the browser's. */
    locale?: string | undefined;
}
/** One time zone as TimeZonePicker shows it. */
interface TimeZoneInfo {
    /** The IANA name: "America/New_York". */
    zone: string;
    /** Its city, from the name: "New York". */
    city: string;
    /** Minutes ahead of UTC at the moment: 420 for UTC+07:00, -300 for UTC-05:00. */
    offset: number;
    /** "UTC+07:00". */
    offsetText: string;
    /** Its name in the locale's words, where the browser has one: "Western Indonesia Time", "Waktu Indonesia Barat". */
    name: string;
}
/** Every zone the browser knows (Intl.supportedValuesOf), with UTC, or a short list where it can't say. */
declare function allTimeZones(): string[];
declare function timeZoneInfo(zone: string, locale: string, at?: Date): TimeZoneInfo | null;
/** A searchable list of time zones, by city, with each one's offset now and its name in the reader's language.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const TimeZonePicker: React.FC<TimeZonePickerProps & React.RefAttributes<HTMLInputElement>>;

type TimelineAlign = 'start' | 'alternate';
type TimelineOrientation = 'vertical' | 'horizontal';
type TimelineTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
interface TimelineProps extends React.OlHTMLAttributes<HTMLOListElement> {
    /** 'start' (default): every event on one side of the line. 'alternate': from 768px up, events take turns on either side of a centered line; narrower, they stay on one side. */
    align?: TimelineAlign | undefined;
    /** 'vertical' (default): events down a line. 'horizontal': events along a line, left to right (right to left in
        right-to-left text), for milestones and order tracking; past the width it has, it scrolls sideways in its own box,
        which takes keyboard focus so arrow keys scroll it. align doesn't apply. */
    orientation?: TimelineOrientation | undefined;
    /** With orientation="horizontal": when the box it's in is under 480px wide (a phone, a narrow card), show the
        events down a line instead of scrolling sideways. Default: false. */
    stackWhenNarrow?: boolean | undefined;
    /** TimelineItems, in the order they happened (or newest first: the list keeps whatever order you give). */
    children?: React.ReactNode | undefined;
}
interface TimelineItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'title'> {
    /** What happened: "Order shipped". */
    title?: React.ReactNode | undefined;
    /** When it happened, as people read it: "12 Mar, 14:05" or "2 hours ago". */
    time?: React.ReactNode | undefined;
    /** The same moment for machines, on the <time> element: "2026-03-12T14:05". */
    dateTime?: string | undefined;
    /** An icon in the marker instead of a dot: a Material Symbols or custom name, or an element. */
    icon?: IconSource | undefined;
    /** The marker's color: 'neutral' (default), 'primary', 'success', 'warning', 'danger' or 'info'. It's decoration: say the status in the title too. */
    tone?: TimelineTone | undefined;
    /** More about the event, below the title and time. */
    children?: React.ReactNode | undefined;
}
/** An ordered list of events, for activity feeds and order history. */
declare const Timeline: React.FC<TimelineProps & React.RefAttributes<HTMLOListElement>>;
/** One event in a Timeline. */
declare const TimelineItem: React.FC<TimelineItemProps & React.RefAttributes<HTMLLIElement>>;

interface ToggleButtonProps extends Omit<ButtonAsButtonProps, 'variant' | 'destructive' | 'loading' | 'loadingLabel'> {
    /** Whether it's on (controlled). Use with onPressedChange. */
    pressed?: boolean | undefined;
    /** Whether it starts on (uncontrolled). Default: false. */
    defaultPressed?: boolean | undefined;
    /** Called with the new state when it's pressed. */
    onPressedChange?: ((pressed: boolean) => void) | undefined;
    /** 'outline' (default) or 'ghost' (for toolbars). */
    variant?: 'outline' | 'ghost' | undefined;
    /** Icon-only: an icon name (custom or Material Symbols) or element, in a square at the size's height, in place of children; give it an aria-label. */
    icon?: IconSource | undefined;
}
/** A Button that turns something on and off, with aria-pressed: bold, mute, show grid. */
declare const ToggleButton: React.FC<ToggleButtonProps & React.RefAttributes<HTMLButtonElement>>;

interface ToggleGroupProps extends Omit<ButtonGroupProps, 'defaultValue' | 'onChange'> {
    /** 'single' (default): turning one on turns the others off, and pressing the one that's on turns it off. 'multiple': each turns on and off by itself. */
    selectionMode?: 'single' | 'multiple' | undefined;
    /** The values of the buttons that are on (controlled). Use with onValueChange. */
    value?: string[] | undefined;
    /** The values of the buttons that are on at first (uncontrolled). */
    defaultValue?: string[] | undefined;
    /** Called with the values of the buttons that are on, when one is pressed. */
    onValueChange?: ((value: string[]) => void) | undefined;
    /** With selectionMode="single": one button always stays on, so pressing the one that's on does nothing. Default: false. */
    required?: boolean | undefined;
    /** Turns every button off and out of use. */
    disabled?: boolean | undefined;
    /** The buttons' size, for those that don't set their own. */
    size?: ToggleButtonProps['size'] | undefined;
    /** The buttons' variant, for those that don't set their own: 'outline' (default) or 'ghost'. */
    variant?: ToggleButtonProps['variant'] | undefined;
    /** ToggleButtons, each with a value ("bold", "left"). Other children render as they are. */
    children?: React.ReactNode | undefined;
}
/** ToggleButtons that share one value: one on at a time, or any number. */
declare const ToggleGroup: React.FC<ToggleGroupProps & React.RefAttributes<HTMLDivElement>>;

interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
    /** 'horizontal' (a wrapping row, default; Left and Right move focus) or 'vertical' (a column; Up and Down). */
    orientation?: 'horizontal' | 'vertical' | undefined;
    /** The size of every Button, IconButton and ToggleButton in it (in its ButtonGroups too) that doesn't set its own:
        'sm', 'md' or 'lg'. Default: none, so each keeps its own. */
    size?: 'sm' | 'md' | 'lg' | undefined;
    /** What the controls are for ("Text formatting"); needed when a page has more than one toolbar. */
    'aria-label'?: string | undefined;
    /** In a row, moves the controls that don't fit into a More menu at the end, instead of wrapping: the lowest
        data-priority first (default 0), and among equals the last first. Only buttons move (a ButtonGroup moves
        whole); fields, Selects and Menus stay. Default: false. */
    overflow?: boolean | undefined;
    /** The More button's name. Default: "More" (labels.toolbarMore). */
    moreLabel?: string | undefined;
    /** Buttons, IconButtons, ToggleButtons, ButtonGroups, Menus, Selects and Dividers, at any depth. */
    children?: React.ReactNode | undefined;
}
/** A set of controls with one Tab stop, where the arrow keys move between them. */
declare const Toolbar: React.FC<ToolbarProps & React.RefAttributes<HTMLDivElement>>;

interface TooltipProps {
    /** What the tooltip says: a short line of text. Keep links and buttons out (people can't reach them). */
    content: React.ReactNode;
    /** One element that can take focus (a Button, a link, an IconButton). The tooltip describes it. */
    children: React.ReactElement;
    /** 'top' (default), 'bottom', 'left', 'right', or with '-start' / '-end' ('bottom-start'). It flips when there's no room. */
    placement?: Placement | undefined;
    /** Milliseconds the pointer rests before it shows. Default: 400. Keyboard focus shows it at once, and so does the pointer while another tooltip is open or closed less than 300ms ago. */
    openDelay?: number | undefined;
    /** 'description' (default): adds to the element's name (aria-describedby). 'label': is its name (aria-labelledby), for an icon-only button with no other label. */
    role?: 'description' | 'label' | undefined;
    /** Open it yourself (controlled); with onOpenChange. */
    open?: boolean | undefined;
    /** Open at first (uncontrolled). Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when it asks to show or hide, with why: { reason: 'hover' | 'focus' | 'blur' | 'trigger' (a press on the element) | 'escape' | 'outside' }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
    /** Never shows it, for example while the element is disabled. */
    disabled?: boolean | undefined;
    /** Classes on the tooltip. */
    className?: string | undefined;
    /** Styles on the tooltip. */
    style?: React.CSSProperties | undefined;
}
/** A short hint about one element, shown on hover and keyboard focus. */
declare const Tooltip: React.FC<TooltipProps>;

/** One step of a Tour. */
interface TourStep {
    /** What the step points at: a CSS selector ("#new-project"), an element, or a ref to one. Leave it out (or give one
     *  not on the page) for a step in the middle of the screen, such as a welcome. */
    target?: string | Element | React.RefObject<Element | null> | null | undefined;
    /** The step's heading, which also names its panel for screen readers. */
    title: React.ReactNode;
    /** What the step says: a sentence or two. */
    content?: React.ReactNode | undefined;
    /** Where the panel goes next to the target: 'bottom' (default), 'top', 'left', 'right', with '-start' or '-end'. It flips when there's no room. */
    placement?: Placement | undefined;
}
interface TourProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'title' | 'role' | 'content'> {
    /** The steps, in order. */
    steps: readonly TourStep[];
    /** Show it yourself (controlled), with onOpenChange. */
    open?: boolean | undefined;
    /** Show it at first (uncontrolled). Default: false. */
    defaultOpen?: boolean | undefined;
    /** Called when it asks to close, with why: { reason: 'escape' (Escape) | 'close' (the close button, or Done) }. */
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
    /** The step shown, from 0 (controlled), with onStepChange. */
    step?: number | undefined;
    /** The step shown each time it opens, from 0 (uncontrolled). Default: 0. */
    defaultStep?: number | undefined;
    /** Called with the new step when Back or Next is pressed. */
    onStepChange?: ((step: number) => void) | undefined;
    /** Called when Done is pressed on the last step, before it closes: the tour was seen to the end. */
    onFinish?: (() => void) | undefined;
    /** The heading level of each step's title, to fit the page's outline. Default: 2. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
}
declare const Tour: React.FC<TourProps & React.RefAttributes<HTMLDivElement>>;

interface TransferListOption {
    /** What's submitted, and the key. */
    value: string;
    /** Its name in the lists. */
    label: string;
    /** A line under the name. */
    description?: string | undefined;
    /** It can't be checked, so it stays in the list it's in. */
    disabled?: boolean | undefined;
}
interface TransferListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    /** Everything there is to choose from, in the order the Available list shows them. */
    options: readonly TransferListOption[];
    /** The chosen values (controlled), in the order they were added. Use with onValueChange. */
    value?: readonly string[] | undefined;
    /** The chosen values at first (uncontrolled). */
    defaultValue?: readonly string[] | undefined;
    /** Called with the chosen values after each move. */
    onValueChange?: ((value: string[]) => void) | undefined;
    /** Sends the chosen values with a form, one hidden input each under this name. */
    name?: string | undefined;
    /** The id of a form elsewhere on the page that the values belong to. */
    form?: string | undefined;
    /** Disables both lists and the move buttons. */
    disabled?: boolean | undefined;
    /** Shows both lists without letting them change: the boxes are read-only (still focusable and read out), Add and
     *  Remove are left out, and a form still sends the chosen values, unlike disabled. */
    readOnly?: boolean | undefined;
    /** At least one value must be chosen: a form isn't sent while Chosen is empty (both lists are marked invalid and
     *  the first available box takes focus). role="group" can't carry aria-required, so say it in the label too. */
    required?: boolean | undefined;
    /** Marks it invalid (each box says so). Field sets it from its error. */
    invalid?: boolean | undefined;
    /** The first list's name. Default: "Available" (from SerupaProvider labels). */
    availableLabel?: string | undefined;
    /** The second list's name. Default: "Chosen". */
    chosenLabel?: string | undefined;
}
/** Two lists, Available and Chosen, with Add and Remove between them, to pick a set from many. */
declare const TransferList: React.FC<TransferListProps & React.RefAttributes<HTMLDivElement>>;

interface TreeViewItem {
    /** Identifies the item in value and expanded. Unique in the whole tree. */
    id: string;
    /** What the row shows. */
    label: React.ReactNode;
    /** The text typing finds it by, when label isn't a string. Default: label. */
    textValue?: string | undefined;
    /** An icon before the label, such as a folder or a file. */
    icon?: IconSource | undefined;
    /** The items inside it. An item with children (even an empty array) can open and close. */
    children?: TreeViewItem[] | undefined;
    /** Can be focused and read, but not picked, opened or closed. */
    disabled?: boolean | undefined;
}
interface TreeViewProps extends Omit<React.HTMLAttributes<HTMLUListElement>, 'defaultValue' | 'onChange'> {
    /** The items at the top level, each with its own children. */
    items: TreeViewItem[];
    /** aria-invalid on the tree, as a Field with an error sets it: a required choice that's missing. */
    invalid?: boolean | undefined;
    /** 'single' (default): one item is picked at a time. 'multiple': any number, toggled with Space or a click. 'none': items are only opened and closed. */
    selectionMode?: 'single' | 'multiple' | 'none' | undefined;
    /** The picked items' ids (controlled). Use with onValueChange. */
    value?: string[] | undefined;
    /** The picked items' ids at first (uncontrolled). */
    defaultValue?: string[] | undefined;
    /** Called with the picked items' ids when they change. */
    onValueChange?: ((value: string[]) => void) | undefined;
    /** The open items' ids (controlled). Use with onExpandedChange. */
    expanded?: string[] | undefined;
    /** The open items' ids at first (uncontrolled). */
    defaultExpanded?: string[] | undefined;
    /** Called with the open items' ids when one opens or closes. */
    onExpandedChange?: ((expanded: string[]) => void) | undefined;
    /** With selectionMode="multiple": each item gets a checkbox, and checking a folder checks everything in it. A
     *  folder with some of its items checked shows a dash (aria-checked="mixed"); Space or a click on it checks the
     *  whole branch, and again clears it. Disabled items keep their state. */
    cascade?: boolean | undefined;
    /** With cascade, what value lists: 'all' (default), every checked item, folders whose items are all checked
     *  included; or 'leaves', only items with no children. value given either way is read both ways: a folder's id
     *  in it checks everything in the folder. */
    cascadeValue?: 'all' | 'leaves' | undefined;
    /** What the tree holds ("Files"). Needed, unless aria-labelledby names it. */
    'aria-label'?: string | undefined;
}
/** Nested items that open and close, such as folders and files, with one item or many picked. */
declare const TreeView: React.FC<TreeViewProps & React.RefAttributes<HTMLUListElement>>;

interface TruncatedTextProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
    /** The text, as a string: a file name, an email address, a title. All of it stays in the page, so screen readers
     *  and find-in-page get the whole text whether or not it's cut. */
    children: string;
    /** How many lines it may take before it's cut with an ellipsis: 1 (default) to 6. */
    lines?: number | undefined;
    /** The element: 'span' (default), 'p' or 'div'. Whichever it is, it's a block as wide as its container. */
    as?: 'span' | 'p' | 'div' | undefined;
    /** Where the full text shows: 'top' (default), 'bottom', 'left', 'right', or with '-start' / '-end'. It flips when
     *  there's no room. */
    placement?: Placement | undefined;
    /** Where one line is cut: 'end' (default) or 'middle', which keeps the end in view ("quarterly-rep…2026.pdf"), for
     *  file names, ids and addresses told apart by their ends. Screen readers and copy still get the whole text once.
     *  With lines (2 or more) it's cut at the end. */
    mode?: 'end' | 'middle' | undefined;
}
/** Text cut with an ellipsis when it doesn't fit, with the full text on hover, keyboard focus and tap.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const TruncatedText: React.FC<TruncatedTextProps & React.RefAttributes<HTMLElement>>;

interface TypeToConfirmProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
    /** What to type to confirm, such as the name of what's deleted ("acme/web"). Spaces around what's typed don't count. */
    phrase: string;
    /** The button's label: the action, in words ("Delete this repository"). */
    confirmLabel: React.ReactNode;
    /** Runs when the button is pressed (or Enter is pressed in the field) with the phrase typed. Can return a promise:
     *  the button shows loading until it settles and takes no second press. */
    onConfirm: () => unknown;
    /** The field's label. Default: "To confirm, type" and the phrase in bold. */
    label?: React.ReactNode | undefined;
    /** Help under the label, such as what can't be undone. */
    hint?: React.ReactNode | undefined;
    /** Whether letter case must match too. Default: true. */
    caseSensitive?: boolean | undefined;
    /** Called when what's typed starts or stops matching the phrase. */
    onMatch?: ((matched: boolean) => void) | undefined;
    /** Disables the field and the button. */
    disabled?: boolean | undefined;
}
/** A field and a destructive button: the button works only once the phrase (a name) is typed, for actions that can't be undone. */
declare const TypeToConfirm: React.FC<TypeToConfirmProps & React.RefAttributes<HTMLDivElement>>;

interface VisuallyHiddenProps extends React.HTMLAttributes<HTMLElement> {
    /** Shows it while it (or something in it) has keyboard focus: for a "Skip to content" link. Default: false. */
    focusable?: boolean | undefined;
    /** The element. Default: 'span'. */
    as?: 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'label' | 'legend' | undefined;
}
/** Content for screen readers only: hidden on screen, still announced. focusable shows it on keyboard focus. */
declare const VisuallyHidden: React.FC<VisuallyHiddenProps & React.RefAttributes<HTMLElement>>;

interface WatermarkProps extends React.HTMLAttributes<HTMLDivElement> {
    /** The words repeated across the content: one line, or one line per item, such as a name and an email. */
    text: string | readonly string[];
    /** Room between the marks: 'md' (the default) or 'lg', a sparser mark. It grows with the mark's text size. */
    gap?: 'md' | 'lg' | undefined;
    /** The angle of the text in degrees, -90 to 90. Negative tilts it up to the right. Defaults to -22. */
    rotate?: number | undefined;
    /** Cover the whole window instead of its own box, for a shared screen. */
    fullPage?: boolean | undefined;
    /** The content the mark lies over. */
    children?: React.ReactNode;
}
/** Repeats a name or a word faintly across its content, or the whole window, so a screenshot or a printout shows
 *  where it came from. Decorative: screen readers, the pointer, selection and copy all pass through it.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
declare const Watermark: React.FC<WatermarkProps & React.RefAttributes<HTMLDivElement>>;

/** The components on plain pages: window.Serupa (serupa.iife.js) has each of them. */
interface ComponentGlobals {
    Accordion: typeof Accordion;
    AccordionItem: typeof AccordionItem;
    Alert: typeof Alert;
    AppShell: typeof AppShell;
    Attachment: typeof Attachment;
    attachmentKind: typeof attachmentKind;
    Avatar: typeof Avatar;
    initials: typeof initials;
    AvatarGroup: typeof AvatarGroup;
    Badge: typeof Badge;
    BottomNav: typeof BottomNav;
    BottomNavLink: typeof BottomNavLink;
    Breadcrumb: typeof Breadcrumb;
    BreadcrumbItem: typeof BreadcrumbItem;
    Button: typeof Button;
    buttonClass: typeof buttonClass;
    ButtonGroup: typeof ButtonGroup;
    Calendar: typeof Calendar;
    Card: typeof Card;
    CardBody: typeof CardBody;
    CardFooter: typeof CardFooter;
    CardHeader: typeof CardHeader;
    Carousel: typeof Carousel;
    CascadeSelect: typeof CascadeSelect;
    Center: typeof Center;
    Chart: typeof Chart;
    Chat: typeof Chat;
    ChatApproval: typeof ChatApproval;
    ChatCitation: typeof ChatCitation;
    ChatComposer: typeof ChatComposer;
    ChatDivider: typeof ChatDivider;
    ChatMessage: typeof ChatMessage;
    ChatReplyActions: typeof ChatReplyActions;
    ChatSteps: typeof ChatSteps;
    Checkbox: typeof Checkbox;
    CheckboxGroup: typeof CheckboxGroup;
    CodeBlock: typeof CodeBlock;
    ColorPicker: typeof ColorPicker;
    Combobox: typeof Combobox;
    CommandPalette: typeof CommandPalette;
    Container: typeof Container;
    ContextualHelp: typeof ContextualHelp;
    CopyButton: typeof CopyButton;
    Countdown: typeof Countdown;
    countdownClock: typeof countdownClock;
    countdownWords: typeof countdownWords;
    DataGrid: typeof DataGrid;
    DateField: typeof DateField;
    DatePicker: typeof DatePicker;
    DateRangePicker: typeof DateRangePicker;
    DescriptionList: typeof DescriptionList;
    DescriptionItem: typeof DescriptionItem;
    Dialog: typeof Dialog;
    useUnsavedChanges: typeof useUnsavedChanges;
    Divider: typeof Divider;
    Drawer: typeof Drawer;
    Duration: typeof Duration;
    formatDuration: typeof formatDuration;
    isoDuration: typeof isoDuration;
    EmptyState: typeof EmptyState;
    ErrorBoundary: typeof ErrorBoundary;
    ErrorSummary: typeof ErrorSummary;
    EventCalendar: typeof EventCalendar;
    Fab: typeof Fab;
    FabMenu: typeof FabMenu;
    Field: typeof Field;
    FormErrors: typeof FormErrors;
    FieldList: typeof FieldList;
    FileUpload: typeof FileUpload;
    formatFileSize: typeof formatFileSize;
    FilterBar: typeof FilterBar;
    Form: typeof Form;
    useForm: typeof useForm;
    useFormValue: typeof useFormValue;
    FormSteps: typeof FormSteps;
    FormStep: typeof FormStep;
    FormattedDate: typeof FormattedDate;
    formatDate: typeof formatDate;
    FormattedNumber: typeof FormattedNumber;
    formatNumber: typeof formatNumber;
    Grid: typeof Grid;
    Heading: typeof Heading;
    Highlight: typeof Highlight;
    highlightRanges: typeof highlightRanges;
    HoverCard: typeof HoverCard;
    Icon: typeof Icon;
    IconButton: typeof IconButton;
    IconTile: typeof IconTile;
    Illustration: typeof Illustration;
    Image: typeof Image;
    ImageCropper: typeof ImageCropper;
    cropImage: typeof cropImage;
    InlineEdit: typeof InlineEdit;
    Input: typeof Input;
    InputAction: typeof InputAction;
    Kanban: typeof Kanban;
    Kbd: typeof Kbd;
    KeyboardShortcuts: typeof KeyboardShortcuts;
    useShortcut: typeof useShortcut;
    Lightbox: typeof Lightbox;
    Link: typeof Link;
    List: typeof List;
    ListItem: typeof ListItem;
    ListLoadingItems: typeof ListLoadingItems;
    ListSelectAll: typeof ListSelectAll;
    ListVirtualItems: typeof ListVirtualItems;
    LoadMore: typeof LoadMore;
    Loader: typeof Loader;
    Logo: typeof Logo;
    MaskedValue: typeof MaskedValue;
    maskValue: typeof maskValue;
    MentionInput: typeof MentionInput;
    mentionQuery: typeof mentionQuery;
    mentionsIn: typeof mentionsIn;
    ContextMenu: typeof ContextMenu;
    Menu: typeof Menu;
    MenuCheckboxItem: typeof MenuCheckboxItem;
    MenuGroup: typeof MenuGroup;
    MenuItem: typeof MenuItem;
    MenuRadioGroup: typeof MenuRadioGroup;
    MenuRadioItem: typeof MenuRadioItem;
    MenuSeparator: typeof MenuSeparator;
    MenuSub: typeof MenuSub;
    Menubar: typeof Menubar;
    MenubarMenu: typeof MenubarMenu;
    Meter: typeof Meter;
    meterState: typeof meterState;
    Navbar: typeof Navbar;
    NavbarLink: typeof NavbarLink;
    NavbarMenu: typeof NavbarMenu;
    NavbarMenuGroup: typeof NavbarMenuGroup;
    NavbarMenuLink: typeof NavbarMenuLink;
    NotificationCenter: typeof NotificationCenter;
    useToastHistory: typeof useToastHistory;
    NumberInput: typeof NumberInput;
    minorDigits: typeof minorDigits;
    OfflineBanner: typeof OfflineBanner;
    PageSection: typeof PageSection;
    Pagination: typeof Pagination;
    paginationRange: typeof paginationRange;
    PasswordInput: typeof PasswordInput;
    PeriodPicker: typeof PeriodPicker;
    PhoneInput: typeof PhoneInput;
    formatPhone: typeof formatPhone;
    parsePhone: typeof parsePhone;
    PinInput: typeof PinInput;
    Popover: typeof Popover;
    Progress: typeof Progress;
    Prose: typeof Prose;
    QRCode: typeof QRCode;
    encodeQR: typeof encodeQR;
    Quote: typeof Quote;
    Radio: typeof Radio;
    RadioGroup: typeof RadioGroup;
    RangeCalendar: typeof RangeCalendar;
    Rating: typeof Rating;
    RelativeTime: typeof RelativeTime;
    relativeTime: typeof relativeTime;
    SaveStatus: typeof SaveStatus;
    ScrollArea: typeof ScrollArea;
    SearchInput: typeof SearchInput;
    SegmentedControl: typeof SegmentedControl;
    Select: typeof Select;
    ShowMore: typeof ShowMore;
    Sidebar: typeof Sidebar;
    SidebarItem: typeof SidebarItem;
    SidebarSection: typeof SidebarSection;
    SidebarLayout: typeof SidebarLayout;
    SignaturePad: typeof SignaturePad;
    signatureToPng: typeof signatureToPng;
    Skeleton: typeof Skeleton;
    SkipLink: typeof SkipLink;
    Slider: typeof Slider;
    SortableList: typeof SortableList;
    Sparkline: typeof Sparkline;
    SplitButton: typeof SplitButton;
    Splitter: typeof Splitter;
    Stack: typeof Stack;
    StatTile: typeof StatTile;
    StatusTracker: typeof StatusTracker;
    Stepper: typeof Stepper;
    useSteps: typeof useSteps;
    Switch: typeof Switch;
    TabNav: typeof TabNav;
    TabNavLink: typeof TabNavLink;
    Table: typeof Table;
    TableActionBar: typeof TableActionBar;
    TableBody: typeof TableBody;
    TableCell: typeof TableCell;
    TableColumnsMenu: typeof TableColumnsMenu;
    TableDetailRow: typeof TableDetailRow;
    TableExpandCell: typeof TableExpandCell;
    TableFoot: typeof TableFoot;
    TableHead: typeof TableHead;
    TableHeaderCell: typeof TableHeaderCell;
    TableLoadingRows: typeof TableLoadingRows;
    TableMessageRow: typeof TableMessageRow;
    TableRow: typeof TableRow;
    TableSelectCell: typeof TableSelectCell;
    TableVirtualBody: typeof TableVirtualBody;
    TableOfContents: typeof TableOfContents;
    Tab: typeof Tab;
    TabList: typeof TabList;
    TabPanel: typeof TabPanel;
    Tabs: typeof Tabs;
    TagGroup: typeof TagGroup;
    Text: typeof Text;
    Textarea: typeof Textarea;
    TimePicker: typeof TimePicker;
    TimeZonePicker: typeof TimeZonePicker;
    timeZoneInfo: typeof timeZoneInfo;
    allTimeZones: typeof allTimeZones;
    Timeline: typeof Timeline;
    TimelineItem: typeof TimelineItem;
    toast: typeof toast;
    Toaster: typeof Toaster;
    ToggleButton: typeof ToggleButton;
    ToggleGroup: typeof ToggleGroup;
    Toolbar: typeof Toolbar;
    Tooltip: typeof Tooltip;
    Tour: typeof Tour;
    TransferList: typeof TransferList;
    TreeView: typeof TreeView;
    TruncatedText: typeof TruncatedText;
    TypeToConfirm: typeof TypeToConfirm;
    VisuallyHidden: typeof VisuallyHidden;
    Watermark: typeof Watermark;
}

/** The system's version, e.g. "4.8.0" (semver). */
declare const version: string;
type ThemeApi = SerupaTheme;
declare global {
    interface Window {
        /** The components on plain pages (serupa.iife.js): everything the package exports, and theme when theme.js is loaded. */
        Serupa: ComponentGlobals & {
            /** The system's version, e.g. "4.8.0" (semver). */ version: string;
            announce: typeof announce;
            announcePage: typeof announcePage;
            configure: typeof configure;
            customIcons: typeof customIcons;
            enLabels: typeof DEFAULT_LABELS;
            getIcon: typeof getIcon;
            idLabels: typeof idLabels;
            localeDir: typeof localeDir;
            plural: typeof plural;
            prefersReducedMotion: typeof prefersReducedMotion;
            registerIcons: typeof registerIcons;
            SerupaProvider: typeof SerupaProvider;
            useCollator: typeof useCollator;
            useLocale: typeof useLocale;
            useSerupa: typeof useSerupa;
            useBreakpoint: typeof useBreakpoint;
            useCopyToClipboard: typeof useCopyToClipboard;
            useMediaQuery: typeof useMediaQuery;
            useReducedMotion: typeof useReducedMotion;
            tokenValue: typeof tokenValue;
            useTokenValue: typeof useTokenValue;
            withoutTransitions: typeof withoutTransitions;
            withViewTransition: typeof withViewTransition;
            /** Present when theme.js is loaded. */ theme?: ThemeApi;
        };
        /** Every Material Symbol, once serupa-icons.iife.js has run (serupa.iife.js adds it when an Icon needs it). */
        SerupaIcons?: Readonly<Record<string, unknown>>;
    }
}

export { Accordion, AccordionItem, Alert, AppShell, Attachment, Avatar, AvatarGroup, Badge, BottomNav, BottomNavLink, Breadcrumb, BreadcrumbItem, Button, ButtonGroup, Calendar, Card, CardBody, CardFooter, CardHeader, Carousel, CascadeSelect, Center, Chart, Chat, ChatApproval, ChatCitation, ChatComposer, ChatDivider, ChatMessage, ChatReplyActions, ChatSteps, Checkbox, CheckboxGroup, CodeBlock, ColorPicker, Combobox, CommandPalette, Container, ContextMenu, ContextualHelp, CopyButton, Countdown, DataGrid, DateField, DatePicker, DateRangePicker, DescriptionItem, DescriptionList, Dialog, Divider, Drawer, Duration, EmptyState, ErrorBoundary, ErrorSummary, EventCalendar, Fab, FabMenu, Field, FieldList, FileUpload, FilterBar, Form, FormErrors, FormStep, FormSteps, FormattedDate, FormattedNumber, Grid, Heading, Highlight, HoverCard, Icon, IconButton, IconTile, Illustration, Image, ImageCropper, InlineEdit, Input, InputAction, Kanban, Kbd, KeyboardShortcuts, Lightbox, Link, List, ListItem, ListLoadingItems, ListSelectAll, ListVirtualItems, LoadMore, Loader, Logo, MaskedValue, MentionInput, Menu, MenuCheckboxItem, MenuGroup, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuSub, Menubar, MenubarMenu, Meter, Navbar, NavbarLink, NavbarMenu, NavbarMenuGroup, NavbarMenuLink, NotificationCenter, NumberInput, OfflineBanner, PageSection, Pagination, PasswordInput, PeriodPicker, PhoneInput, PinInput, Popover, Progress, Prose, QRCode, Quote, Radio, RadioGroup, RangeCalendar, Rating, RelativeTime, SaveStatus, ScrollArea, SearchInput, SegmentedControl, Select, SerupaProvider, ShowMore, Sidebar, SidebarItem, SidebarLayout, SidebarSection, SignaturePad, Skeleton, SkipLink, Slider, SortableList, Sparkline, SplitButton, Splitter, Stack, StatTile, StatusTracker, Stepper, Switch, Tab, TabList, TabNav, TabNavLink, TabPanel, Table, TableActionBar, TableBody, TableCell, TableColumnsMenu, TableDetailRow, TableExpandCell, TableFoot, TableHead, TableHeaderCell, TableLoadingRows, TableMessageRow, TableOfContents, TableRow, TableSelectCell, TableVirtualBody, Tabs, TagGroup, Text, Textarea, TimePicker, TimeZonePicker, Timeline, TimelineItem, Toaster, ToggleButton, ToggleGroup, Toolbar, Tooltip, Tour, TransferList, TreeView, TruncatedText, TypeToConfirm, VisuallyHidden, Watermark, allTimeZones, announce, announcePage, attachmentKind, buttonClass, configure, countdownClock, countdownWords, cropImage, customIcons, DEFAULT_LABELS as enLabels, encodeQR, formatDate, formatDuration, formatFileSize, formatNumber, formatPhone, getIcon, highlightRanges, idLabels, initials, isoDuration, localeDir, maskValue, mentionQuery, mentionsIn, meterState, minorDigits, paginationRange, parsePhone, plural, prefersReducedMotion, registerIcons, relativeTime, signatureToPng, timeZoneInfo, toast, tokenValue, useBreakpoint, useCollator, useCopyToClipboard, useForm, useFormValue, useLocale, useMediaQuery, useReducedMotion, useSerupa, useShortcut, useSteps, useToastHistory, useTokenValue, useUnsavedChanges, version, withViewTransition, withoutTransitions };
export type { AccordionItemProps, AccordionProps, AlertProps, AlertTone, AnnouncePageOptions, AppShellProps, AttachmentKind, AttachmentProps, AvatarGroupProps, AvatarProps, AvatarSize, AvatarStatus, BadgeProps, BadgeTone, BadgeVariant, BottomNavLinkOwnProps, BottomNavLinkProps, BottomNavProps, BreadcrumbItemOwnProps, BreadcrumbItemProps, BreadcrumbProps, Breakpoint, ButtonAsButtonProps, ButtonAsLinkProps, ButtonGroupProps, ButtonProps, ButtonSize, ButtonVariant, CalendarEvent, CalendarProps, CalendarSlot, CalendarSystem, CardBodyProps, CardFooterProps, CardHeaderProps, CardPadding, CardProps, CardVariant, CarouselPerView, CarouselProps, CascadeOption, CascadeSelectProps, CenterProps, ChartProps, ChartScale, ChartSeries, ChartType, ChartView, ChatApprovalProps, ChatApprovalStatus, ChatCitationProps, ChatComposerProps, ChatDividerProps, ChatFeedback, ChatMessageProps, ChatProps, ChatReplyActionsProps, ChatStep, ChatStepStatus, ChatStepsProps, CheckboxGroupProps, CheckboxProps, CodeBlockProps, ColorHue, ColorPickerProps, ColorSwatch, ColorTone, ComboboxFreeTextProps, ComboboxMultipleProps, ComboboxOption, ComboboxOptionGroup, ComboboxProps, ComboboxSingleProps, Command, CommandPaletteProps, ContainerProps, ContainerSize, ContextMenuProps, ContextualHelpProps, CopyButtonProps, CopyToClipboard, CopyToClipboardOptions, CountdownProps, CropArea, CustomIconName, DataGridCellChange, DataGridColumn, DataGridProps, DataGridRow, DataGridRowsChangeDetails, DateFieldChangeDetails, DateFieldProblem, DateFieldProps, DatePart, DatePickerProps, DatePreset, DateRange, DateRangeInput, DateRangePickerProps, DateRangePreset, DateValue, DescriptionItemProps, DescriptionListLayout, DescriptionListProps, DialogProps, DividerProps, DrawerPlacement, DrawerProps, DurationDisplay, DurationProps, DurationUnit, EmptyStateProps, ErrorBoundaryFallbackProps, ErrorBoundaryProps, ErrorSummaryItem, ErrorSummaryProps, EventCalendarProps, EventCalendarView, FabMenuAction, FabMenuProps, FabPlacement, FabProps, FieldListProps, FieldListRow, FieldListRowErrors, FieldProps, FileRejection, FileUploadProps, FileUploadStatus, FilterBarProps, FilterField, FilterOption, FilterValue, FilterValues, FormCheck, FormErrorsProps, FormHandle, FormProps, FormStepProps, FormStepsProps, FormSubmitResult, FormatDateOptions, FormatDurationOptions, FormatNumberOptions, FormattedDateProps, FormattedNumberProps, GridColumns, GridProps, HeadingLevel, HeadingProps, HeadingSize, HighlightProps, HoverCardProps, IconButtonProps, IconData, IconName, IconProps, IconSize, IconSource, IconTileProps, IconTileSize, IconTileTone, IconWeight, IllustrationName, IllustrationProps, ImageCropperProps, ImageProps, ImageRatio, ImageSource, InlineEditProps, InputActionProps, InputProps, KanbanColumn, KanbanMove, KanbanProps, KbdProps, KeyboardShortcutsProps, LanguagePack, LightboxItem, LightboxProps, LinkOwnProps, LinkProps, ListItemOwnProps, ListItemProps, ListLoadingItemsProps, ListProps, ListSelectAllProps, ListVirtualItemsProps, LoadMoreProps, LoaderProps, LoaderTone, LoaderVariant, LogoProps, LogoSize, MaskedValueProps, MaterialIconName, MentionInputProps, MentionOption, MenuCheckboxItemProps, MenuGroupProps, MenuItemOwnProps, MenuItemProps, MenuProps, MenuRadioGroupProps, MenuRadioItemProps, MenuSeparatorProps, MenuSubProps, MenubarMenuProps, MenubarProps, MeterProps, MeterState, NavbarLinkOwnProps, NavbarLinkProps, NavbarMenuGroupProps, NavbarMenuLinkOwnProps, NavbarMenuLinkProps, NavbarMenuProps, NavbarProps, NotificationCenterProps, NotificationItem, NumberFormat, NumberInputProps, OfflineBannerProps, OpenChangeDetails, OpenChangeReason, PageSectionProps, PaginationProps, ParsedPhone, PasswordInputProps, PeriodPickerProps, PeriodUnit, PhoneCountry, PhoneInputProps, PhoneValueDetails, PinInputProps, Placement, PluralForms, PopoverProps, ProgressProps, ProgressTone, ProseProps, QRCodeProps, QRCodeStatus, QRErrorLevel, QuoteProps, RadioGroupProps, RadioProps, RangeCalendarProps, RatingProps, RelativeTimeProps, SaveState, SaveStatusProps, ScrollAreaProps, SearchInputProps, SegmentedControlOption, SegmentedControlProps, SelectOption, SelectOptionGroup, SelectProps, SerupaConfig, SerupaLabels, SerupaProviderProps, SerupaSettings, SerupaTheme, Shortcut, ShortcutOptions, ShowMoreProps, SidebarItemOwnProps, SidebarItemProps, SidebarLayoutProps, SidebarProps, SidebarSectionProps, SignatureChangeDetails, SignatureMethod, SignaturePadProps, SignatureValue, SkeletonProps, SkeletonShape, SkipLinkProps, SliderMark, SliderProps, SliderValue, SortDirection, SortableListProps, Space, SparklineProps, SplitButtonProps, SplitterProps, StackProps, StandardSchemaV1, StatTileChange, StatTileProps, StatusDay, StatusState, StatusTrackerProps, StepperProps, StepperStep, SwitchProps, TabListProps, TabNavLinkOwnProps, TabNavLinkProps, TabNavProps, TabPanelProps, TabProps, TableActionBarProps, TableBodyProps, TableCellProps, TableColumnOption, TableColumnsChangeDetails, TableColumnsMenuProps, TableDetailRowProps, TableExpandCellProps, TableFootProps, TableHeadProps, TableHeaderCellProps, TableLoadingRowsProps, TableMessageRowProps, TableOfContentsProps, TableProps, TableRowProps, TableSelectCellProps, TableVirtualBodyProps, TabsProps, TabsVariant, TagGroupProps, TagItem, TextProps, TextSize, TextTone, TextWeight, TextareaProps, ThemeBrand, ThemeInfo, ThemeMode, TimePickerProps, TimeZoneInfo, TimeZonePickerProps, TimelineAlign, TimelineItemProps, TimelineOrientation, TimelineProps, TimelineTone, ToastHistory, ToastHistoryOptions, ToastMessage, ToastOptions, ToastPromiseMessages, ToastTone, ToastUndoOptions, ToasterPlacement, ToasterProps, TocItem, ToggleButtonProps, ToggleGroupProps, ToolbarProps, TooltipProps, TourProps, TourStep, TransferListOption, TransferListProps, TreeViewItem, TreeViewProps, TruncatedTextProps, TypeToConfirmProps, UseSteps, UseStepsOptions, ValidityProblem, VisuallyHiddenProps, WatermarkProps };
