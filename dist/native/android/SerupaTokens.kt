// Serupa 21.1.0: design tokens for native apps, generated from design-tokens/ (tools/build/native-tokens.mjs). Don't edit.

package com.serupa.tokens

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Sizes in dp (a rem is 16), font sizes in sp, durations in milliseconds, opacities from 0 to 1. */
object SerupaTokens {
    /** `0` (`p-0`, `m-0`, `gap-0`…): 0px. */
    val spacing0 = 0.dp
    /** `px` (`p-px`, `m-px`, `gap-px`…): 1px. */
    val spacingPx = 1.dp
    /** `0.5` (`p-0.5`, `m-0.5`, `gap-0.5`…): 2px. */
    val spacing0_5 = 2.dp
    /** `1` (`p-1`, `m-1`, `gap-1`…): 4px. Icon-to-label gaps. */
    val spacing1 = 4.dp
    /** `1.5` (`p-1.5`, `m-1.5`, `gap-1.5`…): 6px. */
    val spacing1_5 = 6.dp
    /** `2` (`p-2`, `m-2`, `gap-2`…): 8px. Tight gaps inside controls. */
    val spacing2 = 8.dp
    /** `2.5` (`p-2.5`, `m-2.5`, `gap-2.5`…): 10px. */
    val spacing2_5 = 10.dp
    /** `3` (`p-3`, `m-3`, `gap-3`…): 12px. */
    val spacing3 = 12.dp
    /** `3.5` (`p-3.5`, `m-3.5`, `gap-3.5`…): 14px. */
    val spacing3_5 = 14.dp
    /** `4` (`p-4`, `m-4`, `gap-4`…): 16px. Default padding and gaps. */
    val spacing4 = 16.dp
    /** `5` (`p-5`, `m-5`, `gap-5`…): 20px. */
    val spacing5 = 20.dp
    /** `6` (`p-6`, `m-6`, `gap-6`…): 24px. Dialog and drawer padding. */
    val spacing6 = 24.dp
    /** `7` (`p-7`, `m-7`, `gap-7`…): 28px. */
    val spacing7 = 28.dp
    /** `8` (`p-8`, `m-8`, `gap-8`…): 32px. Gaps between groups. */
    val spacing8 = 32.dp
    /** `9` (`p-9`, `m-9`, `gap-9`…): 36px. */
    val spacing9 = 36.dp
    /** `10` (`p-10`, `m-10`, `gap-10`…): 40px. */
    val spacing10 = 40.dp
    /** `11` (`p-11`, `m-11`, `gap-11`…): 44px. */
    val spacing11 = 44.dp
    /** `12` (`p-12`, `m-12`, `gap-12`…): 48px. Section spacing. */
    val spacing12 = 48.dp
    /** `14` (`p-14`, `m-14`, `gap-14`…): 56px. */
    val spacing14 = 56.dp
    /** `16` (`p-16`, `m-16`, `gap-16`…): 64px. Large section spacing. */
    val spacing16 = 64.dp
    /** `20` (`p-20`, `m-20`, `gap-20`…): 80px. */
    val spacing20 = 80.dp
    /** `24` (`p-24`, `m-24`, `gap-24`…): 96px. */
    val spacing24 = 96.dp
    /** `28` (`p-28`, `m-28`, `gap-28`…): 112px. */
    val spacing28 = 112.dp
    /** `32` (`p-32`, `m-32`, `gap-32`…): 128px. */
    val spacing32 = 128.dp
    /** `36` (`p-36`, `m-36`, `gap-36`…): 144px. */
    val spacing36 = 144.dp
    /** `40` (`p-40`, `m-40`, `gap-40`…): 160px. */
    val spacing40 = 160.dp
    /** `44` (`p-44`, `m-44`, `gap-44`…): 176px. */
    val spacing44 = 176.dp
    /** `48` (`p-48`, `m-48`, `gap-48`…): 192px. */
    val spacing48 = 192.dp
    /** `52` (`p-52`, `m-52`, `gap-52`…): 208px. */
    val spacing52 = 208.dp
    /** `56` (`p-56`, `m-56`, `gap-56`…): 224px. */
    val spacing56 = 224.dp
    /** `60` (`p-60`, `m-60`, `gap-60`…): 240px. */
    val spacing60 = 240.dp
    /** `64` (`p-64`, `m-64`, `gap-64`…): 256px. */
    val spacing64 = 256.dp
    /** `72` (`p-72`, `m-72`, `gap-72`…): 288px. */
    val spacing72 = 288.dp
    /** `80` (`p-80`, `m-80`, `gap-80`…): 320px. */
    val spacing80 = 320.dp
    /** `96` (`p-96`, `m-96`, `gap-96`…): 384px. */
    val spacing96 = 384.dp
    /** Between an icon and its label, or a mark and its text. 4px. */
    val spaceInline = 4.dp
    /** Between the parts of one control, or items that belong together: a field's label and input, buttons in a group. 8px. */
    val spaceRelated = 8.dp
    /** The default padding and gap: inside a popover, between fields of a form. Popover, HoverCard, Tour and Accordion read it for their padding. 16px; 12px in the compact density. */
    val spaceContent = 16.dp
    /** The padding of a card at its default size (Card padding md). 20px; 12px in the compact density. */
    val spaceCard = 20.dp
    /** The block padding of a row in a table or a list (Table, List). 12px; 6px in the compact density. */
    val spaceRow = 12.dp
    /** The block padding of a denser row: a data grid's cell, a small table's row, a sidebar's item. 8px; 4px in the compact density. */
    val spaceItem = 8.dp
    /** The padding of a dialog, a drawer or a large card (Card padding lg), which read it for theirs. 24px; 16px in the compact density. */
    val spaceSurface = 24.dp
    /** Between the sections of a long-form or marketing page. 32px. */
    val spaceSection = 32.dp
    /** On an app screen: between the page header, the sections and the cards. 24px. */
    val spacePage = 24.dp
    /** On a long-form or marketing page: after the page header and between bands. 64px. */
    val spaceBand = 64.dp
    /** `rounded-none`: Square corners. */
    val roundedNone = 0.dp
    /** `rounded-xs`: 2px. Tags, small chips, focus outlines. */
    val roundedXs = 2.dp
    /** `rounded-sm`: 4px. Inputs, small buttons, checkboxes. */
    val roundedSm = 4.dp
    /** `rounded-md`: 6px. Buttons, inputs (Button uses it). */
    val roundedMd = 6.dp
    /** `rounded-lg`: 8px. Cards, menus, popovers. */
    val roundedLg = 8.dp
    /** `rounded-xl`: 12px. Large cards, panels. */
    val roundedXl = 12.dp
    /** `rounded-2xl`: 16px. Modals, feature cards. */
    val rounded2xl = 16.dp
    /** `rounded-3xl`: 24px. Hero blocks, large surfaces. */
    val rounded3xl = 24.dp
    /** `rounded-4xl`: 32px. Very large surfaces, marketing blocks. */
    val rounded4xl = 32.dp
    /** `rounded-full`: Pills and circles: avatars, badges, toggles. */
    val roundedFull = 9999.dp
    /** A small part inside or beside a control: a checkbox, a key, a clear or stepper button, the indicator of a segmented control, the focus ring of a link in text, inline code. 4px. */
    val radiusInner = 4.dp
    /** A control or an item people press or type in: buttons, inputs, selects, tabs, badges, tooltips, and the items of a menu, list box, sidebar or tree. 6px. */
    val radiusControl = 6.dp
    /** A surface that holds content or floats over the page: alerts, tables, lists, accordions, drop zones, and menus, popovers, list boxes and toasts. 8px. */
    val radiusSurface = 8.dp
    /** A large container: cards, dialogs, drawers and carousels. 12px. */
    val radiusContainer = 12.dp
    /** A pill or a circle: tracks and thumbs, steps, round buttons and swatches. */
    val radiusPill = 9999.dp
    /** `border-0`. */
    val borderWidth0 = 0.dp
    /** `border-1` (`border`): the default hairline. */
    val borderWidth1 = 1.dp
    /** `border-2`. Focus and selected states. */
    val borderWidth2 = 2.dp
    /** `border-4`. */
    val borderWidth4 = 4.dp
    /** `border-8`. */
    val borderWidth8 = 8.dp
    /** `outline-0`. */
    val outlineWidth0 = 0.dp
    /** `outline-1` (`outline`). */
    val outlineWidth1 = 1.dp
    /** `outline-2`. Focus outlines. */
    val outlineWidth2 = 2.dp
    /** `outline-4`. */
    val outlineWidth4 = 4.dp
    /** `outline-8`. */
    val outlineWidth8 = 8.dp
    /** `outline-offset-0`. */
    val outlineOffset0 = 0.dp
    /** `outline-offset-1`. */
    val outlineOffset1 = 1.dp
    /** `outline-offset-2`. Gap between an element and its focus outline. */
    val outlineOffset2 = 2.dp
    /** `outline-offset-4`. */
    val outlineOffset4 = 4.dp
    /** `outline-offset-8`. */
    val outlineOffset8 = 8.dp
    /** The focus ring's width: `outline: var(--focus-ring-width) solid var(--fg-accent)`. Every component's focus ring uses it. A third thicker (3px) with more contrast. */
    val focusRingWidth = 2.dp
    /** The width of the bar at the start of a current, selected or highlighted item, colored by the component's indicator token (`fg` by default): Sidebar's current page, Navbar's current link, the selected row of List, TreeView and Table, and the highlighted option of Menu, Select, Combobox and the other lists. 0 by default, so no bar is drawn and the fill alone marks the item, whatever fill it has (hovered, pressed or a component's own). 2px with more contrast (`data-contrast="more"` or the system setting), where the bar is `fg`-dark. */
    val highlightIndicatorWidth = 0.dp
    /** The transparent gap between an element and its focus ring (`outline-offset`). Inset rings, where an outline would be clipped, use 0. */
    val focusRingOffset = 2.dp
    /** 256px, used by `w-3xs`, `min-w-3xs`, `max-w-3xs`, `inline-3xs`, `min-inline-3xs`, `max-inline-3xs`. Narrow popovers, sidebars. */
    val container3xs = 256.dp
    /** 288px, used by `w-2xs`, `min-w-2xs`, `max-w-2xs`, `inline-2xs`, `min-inline-2xs`, `max-inline-2xs`. Sidebars, filter panels. */
    val container2xs = 288.dp
    /** 320px, used by `w-xs`, `min-w-xs`, `max-w-xs`, `inline-xs`, `min-inline-xs`, `max-inline-xs`. Small dialogs, popover cards. */
    val containerXs = 320.dp
    /** 384px, used by `w-sm`, `min-w-sm`, `max-w-sm`, `inline-sm`, `min-inline-sm`, `max-inline-sm`. Sign-in forms, narrow dialogs. */
    val containerSm = 384.dp
    /** 448px, used by `w-md`, `min-w-md`, `max-w-md`, `inline-md`, `min-inline-md`, `max-inline-md`. Standard dialogs. */
    val containerMd = 448.dp
    /** 512px, used by `w-lg`, `min-w-lg`, `max-w-lg`, `inline-lg`, `min-inline-lg`, `max-inline-lg`. Wide dialogs, forms. */
    val containerLg = 512.dp
    /** 576px, used by `w-xl`, `min-w-xl`, `max-w-xl`, `inline-xl`, `min-inline-xl`, `max-inline-xl`. Side panels, form pages. */
    val containerXl = 576.dp
    /** 672px, used by `w-2xl`, `min-w-2xl`, `max-w-2xl`, `inline-2xl`, `min-inline-2xl`, `max-inline-2xl`. Settings pages, long forms. */
    val container2xl = 672.dp
    /** 768px, used by `w-3xl`, `min-w-3xl`, `max-w-3xl`, `inline-3xl`, `min-inline-3xl`, `max-inline-3xl`. Article and document bodies with images. */
    val container3xl = 768.dp
    /** 896px, used by `w-4xl`, `min-w-4xl`, `max-w-4xl`, `inline-4xl`, `min-inline-4xl`, `max-inline-4xl`. Content pages. */
    val container4xl = 896.dp
    /** 1024px, used by `w-5xl`, `min-w-5xl`, `max-w-5xl`, `inline-5xl`, `min-inline-5xl`, `max-inline-5xl`. Dashboards with a sidebar. */
    val container5xl = 1024.dp
    /** 1152px, used by `w-6xl`, `min-w-6xl`, `max-w-6xl`, `inline-6xl`, `min-inline-6xl`, `max-inline-6xl`. Wide app layouts. */
    val container6xl = 1152.dp
    /** 1280px, used by `w-7xl`, `min-w-7xl`, `max-w-7xl`, `inline-7xl`, `min-inline-7xl`, `max-inline-7xl`. Marketing and full app shells. */
    val container7xl = 1280.dp
    /** 14px. Icons in `sm` buttons and next to `text-xs`: `<Icon size="xs">`. */
    val iconSizeXs = 14.dp
    /** 16px. Icons in `md` buttons and next to `text-sm`: `<Icon size="sm">`. */
    val iconSizeSm = 16.dp
    /** 20px. Icons in `lg` buttons, list rows and inputs, and next to `text-base`: `<Icon size="md">`. */
    val iconSizeMd = 20.dp
    /** 24px, the Icon default: toolbars, navigation, icons on their own: `<Icon size="lg">`. */
    val iconSizeLg = 24.dp
    /** 40px. Empty states and illustrations: `<Icon size="xl">`. */
    val iconSizeXl = 40.dp
    /** One pixel: hairlines. */
    val sizingPx = 1.dp
    /** Height of small controls (24px): `sm` buttons, compact inputs. The WCAG 2.2 AA minimum target size. */
    val controlHeightSm = 24.dp
    /** Height of default controls (32px): buttons, inputs and selects line up at this height. */
    val controlHeightMd = 32.dp
    /** Height of large controls (44px), the comfortable touch target (WCAG 2.5.5). */
    val controlHeightLg = 44.dp
    /** Instant: no transition. */
    const val duration0 = 0L
    /** Micro feedback: checkbox ticks, toggles. */
    const val duration75 = 75L
    /** Presses and small exits: a button held down, a tooltip leaving. */
    const val duration100 = 100L
    /** Default: hover and focus colors, and small surfaces entering (tooltips, popovers, menus, date pickers). */
    const val duration150 = 150L
    /** Medium surfaces entering: dialogs and toasts. */
    const val duration200 = 200L
    /** Large surfaces entering: drawers and sheets. */
    const val duration300 = 300L
    /** Large surfaces or page-level changes. */
    const val duration500 = 500L
    /** Slow, deliberate emphasis. Use rarely. */
    const val duration700 = 700L
    /** Decorative or attention animations only. */
    const val duration1000 = 1000L
    /** Long loops (1.2s). Decorative only. */
    const val duration1200 = 1200L
    /** No wait: `delay-0` cancels a delay set elsewhere. */
    const val delay0 = 0L
    /** One step of a stagger: the gap between list items arriving (`motion-stagger`). */
    const val delay50 = 50L
    /** A short offset between items that start one after another (75ms). */
    const val delay75 = 75L
    /** Short: a tooltip waits this long to close once the pointer leaves it. */
    const val delay100 = 100L
    /** The gap between the dots Loader's dots (`--loader-dots-stagger`). */
    const val delay150 = 150L
    /** An offset between items that start one after another. */
    const val delay200 = 200L
    /** A loading indicator waits this long before it shows, so a quick wait doesn't flash one. */
    const val delay300 = 300L
    /** A HoverCard waits this long before it opens; a loading indicator, once shown, stays at least this long. */
    const val delay500 = 500L
    /** An offset between items that start one after another. */
    const val delay700 = 700L
    /** An offset between items that start one after another; the longest wait (1s). */
    const val delay1000 = 1000L
    /** A press: a control answering while it's held down (Button scales down). */
    const val motionPress = 100L
    /** A press let go: the control springing back to its size with `ease-spring`. Longer than the press, because a spring spends its end settling; it is back in place in about a third of this. */
    const val motionRelease = 300L
    /** Hover and focus changes: colors, borders and shadows on a control that stays put. */
    const val motionHover = 150L
    /** A small surface appearing: tooltips, popovers, menus, date pickers. */
    const val motionEnterSm = 150L
    /** A medium surface appearing: dialogs and toasts. */
    const val motionEnterMd = 200L
    /** A large surface appearing: drawers and sheets. */
    const val motionEnterLg = 300L
    /** A small surface leaving. An exit takes about two thirds of its enter, so what was closed gets out of the way. */
    const val motionExitSm = 100L
    /** A medium surface leaving: dialogs and toasts. */
    const val motionExitMd = 150L
    /** A large surface leaving: drawers and sheets. */
    const val motionExitLg = 200L
    /** A small part changing in place: a chevron turning, a slider thumb growing, a dot widening, a row gliding to its place. */
    const val motionChangeSm = 150L
    /** A panel opening or collapsing in place, or an indicator sliding to the selected option: Accordion, Sidebar, SegmentedControl, Tabs. */
    const val motionChangeMd = 200L
    /** Something travelling far on screen: a progress or meter fill moving to its value, a carousel slide. */
    const val motionChangeLg = 300L
    /** One turn of a spinner, the one spinner speed: Loader's ring (and so Button, Badge and SearchInput), Switch and the circular Progress while they load. Under reduced motion they stand still and breathe over twice this. */
    const val motionLoopSpinner = 700L
    /** One pass of a loading placeholder's pulse: Image while it loads. */
    const val motionLoopPlaceholder = 1000L
    /** One blink of a text caret: PinInput. */
    const val motionLoopBlink = 1000L
    /** One pass of an indeterminate progress bar. */
    const val motionLoopProgress = 1200L
    /** The gap between items of a group arriving one after another, for a group seen now and then (a page's cards, a first list of results), never one opened over and over (menu items, toasts). Each item waits its index times this. */
    const val motionStagger = 50L
    /** The longest any item of a staggered group waits, so a long list still arrives within a moment: items past the sixth arrive together. */
    const val motionStaggerLimit = 300L
    /** The offset between the steps of one entrance, so they read as a sequence: a dialog or drawer’s backdrop starts, then its panel. Exits don’t sequence; everything leaves together. */
    const val motionSequence = 50L
    /** `text-xs` font size (12px). */
    val textXs = 12.sp
    /** `text-sm` font size (14px). */
    val textSm = 14.sp
    /** `text-base` font size (16px). */
    val textBase = 16.sp
    /** `text-lg` font size (18px). */
    val textLg = 18.sp
    /** `text-xl` font size (20px). */
    val textXl = 20.sp
    /** `text-2xl` font size (24px). */
    val text2xl = 24.sp
    /** `text-3xl` font size (30px). */
    val text3xl = 30.sp
    /** `text-4xl` font size (36px). */
    val text4xl = 36.sp
    /** `text-5xl` font size (48px). */
    val text5xl = 48.sp
    /** `text-6xl` font size (60px). */
    val text6xl = 60.sp
    /** `text-7xl` font size (72px). */
    val text7xl = 72.sp
    /** `text-8xl` font size (96px). */
    val text8xl = 96.sp
    /** `text-9xl` font size (128px). */
    val text9xl = 128.sp
    /** The line height that goes with `text-xs`. */
    val textXsLineHeight = 16.sp
    /** The line height that goes with `text-sm`. */
    val textSmLineHeight = 20.sp
    /** The line height that goes with `text-base`. */
    val textBaseLineHeight = 24.sp
    /** The line height that goes with `text-lg`. */
    val textLgLineHeight = 28.sp
    /** The line height that goes with `text-xl`. */
    val textXlLineHeight = 28.sp
    /** The line height that goes with `text-2xl`. */
    val text2xlLineHeight = 32.sp
    /** The line height that goes with `text-3xl`. */
    val text3xlLineHeight = 36.sp
    /** The line height that goes with `text-4xl`. */
    val text4xlLineHeight = 40.sp
}

/** Every color of the palette, the same in every theme. */
object SerupaPalette {
    /** Pure white. */
    val white = Color(0xFFFFFFFF)
    /** Pure black. */
    val black = Color(0xFF000000)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.1:1). */
    val slate50 = Color(0xFFF8FAFC)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.2:1). */
    val slate100 = Color(0xFFF1F5F9)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.0:1). */
    val slate200 = Color(0xFFE2E8F0)
    /** Borders, accents, decorative fills. Use dark text on it (black 14.1:1). */
    val slate300 = Color(0xFFCBD5E1)
    /** Borders, accents, decorative fills. Use dark text on it (black 8.2:1). */
    val slate400 = Color(0xFF94A3B8)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.8:1). */
    val slate500 = Color(0xFF64748B)
    /** Solid fills, buttons, brand accents. Text: white passes on it (7.6:1). */
    val slate600 = Color(0xFF475569)
    /** Text, dark surfaces. Text: white passes on it (10.4:1). */
    val slate700 = Color(0xFF334155)
    /** Text, dark surfaces. Text: white passes on it (14.6:1). */
    val slate800 = Color(0xFF1E293B)
    /** Text, dark surfaces. Text: white passes on it (17.9:1). */
    val slate900 = Color(0xFF0F172A)
    /** Text, dark surfaces. Text: white passes on it (20.2:1). */
    val slate950 = Color(0xFF020617)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.1:1). */
    val zinc50 = Color(0xFFFAFAFA)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.1:1). */
    val zinc100 = Color(0xFFF4F4F5)
    /** Tints, subtle backgrounds. Use dark text on it (black 16.6:1). */
    val zinc200 = Color(0xFFE4E4E7)
    /** Borders, accents, decorative fills. Use dark text on it (black 14.2:1). */
    val zinc300 = Color(0xFFD4D4D8)
    /** Borders, accents, decorative fills. Use dark text on it (black 8.2:1). */
    val zinc400 = Color(0xFFA1A1AA)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.8:1). */
    val zinc500 = Color(0xFF71717A)
    /** Solid fills, buttons, brand accents. Text: white passes on it (7.7:1). */
    val zinc600 = Color(0xFF52525B)
    /** Text, dark surfaces. Text: white passes on it (10.4:1). */
    val zinc700 = Color(0xFF3F3F46)
    /** Text, dark surfaces. Text: white passes on it (14.9:1). */
    val zinc800 = Color(0xFF27272A)
    /** Text, dark surfaces. Text: white passes on it (17.7:1). */
    val zinc900 = Color(0xFF18181B)
    /** Text, dark surfaces. Text: white passes on it (19.9:1). */
    val zinc950 = Color(0xFF09090B)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.2:1). */
    val red50 = Color(0xFFFEF2F2)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.2:1). */
    val red100 = Color(0xFFFEE2E2)
    /** Tints, subtle backgrounds. Use dark text on it (black 14.5:1). */
    val red200 = Color(0xFFFECACA)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.1:1). */
    val red300 = Color(0xFFFCA5A5)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.6:1). */
    val red400 = Color(0xFFF87171)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.8:1); black 5.6:1. */
    val red500 = Color(0xFFEF4444)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.8:1). */
    val red600 = Color(0xFFDC2626)
    /** Text, dark surfaces. Text: white passes on it (6.5:1). */
    val red700 = Color(0xFFB91C1C)
    /** Text, dark surfaces. Text: white passes on it (8.3:1). */
    val red800 = Color(0xFF991B1B)
    /** Text, dark surfaces. Text: white passes on it (10.0:1). */
    val red900 = Color(0xFF7F1D1D)
    /** Text, dark surfaces. Text: white passes on it (16.1:1). */
    val red950 = Color(0xFF450A0A)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.8:1). */
    val orange50 = Color(0xFFFFF7ED)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.3:1). */
    val orange100 = Color(0xFFFFEDD5)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.5:1). */
    val orange200 = Color(0xFFFED7AA)
    /** Borders, accents, decorative fills. Use dark text on it (black 12.5:1). */
    val orange300 = Color(0xFFFDBA74)
    /** Borders, accents, decorative fills. Use dark text on it (black 9.3:1). */
    val orange400 = Color(0xFFFB923C)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 7.5:1). */
    val orange500 = Color(0xFFF97316)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.6:1); black 5.9:1. */
    val orange600 = Color(0xFFEA580C)
    /** Text, dark surfaces. Text: white passes on it (5.2:1). */
    val orange700 = Color(0xFFC2410C)
    /** Text, dark surfaces. Text: white passes on it (7.3:1). */
    val orange800 = Color(0xFF9A3412)
    /** Text, dark surfaces. Text: white passes on it (9.4:1). */
    val orange900 = Color(0xFF7C2D12)
    /** Text, dark surfaces. Text: white passes on it (15.7:1). */
    val orange950 = Color(0xFF431407)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.3:1). */
    val amber50 = Color(0xFFFFFBEB)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.9:1). */
    val amber100 = Color(0xFFFEF3C7)
    /** Tints, subtle backgrounds. Use dark text on it (black 16.9:1). */
    val amber200 = Color(0xFFFDE68A)
    /** Borders, accents, decorative fills. Use dark text on it (black 14.6:1). */
    val amber300 = Color(0xFFFCD34D)
    /** Borders, accents, decorative fills. Use dark text on it (black 12.6:1). */
    val amber400 = Color(0xFFFBBF24)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 9.8:1). */
    val amber500 = Color(0xFFF59E0B)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.2:1); black 6.6:1. */
    val amber600 = Color(0xFFD97706)
    /** Text, dark surfaces. Text: white passes on it (5.0:1). */
    val amber700 = Color(0xFFB45309)
    /** Text, dark surfaces. Text: white passes on it (7.1:1). */
    val amber800 = Color(0xFF92400E)
    /** Text, dark surfaces. Text: white passes on it (9.1:1). */
    val amber900 = Color(0xFF78350F)
    /** Text, dark surfaces. Text: white passes on it (15.0:1). */
    val amber950 = Color(0xFF451A03)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.3:1). */
    val yellow50 = Color(0xFFFEFCE8)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.6:1). */
    val yellow100 = Color(0xFFFEF9C3)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.0:1). */
    val yellow200 = Color(0xFFFEF08A)
    /** Borders, accents, decorative fills. Use dark text on it (black 15.9:1). */
    val yellow300 = Color(0xFFFDE047)
    /** Borders, accents, decorative fills. Use dark text on it (black 13.7:1). */
    val yellow400 = Color(0xFFFACC15)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 11.0:1). */
    val yellow500 = Color(0xFFEAB308)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 7.1:1). */
    val yellow600 = Color(0xFFCA8A04)
    /** Text, dark surfaces. Text: white passes on it (4.9:1). */
    val yellow700 = Color(0xFFA16207)
    /** Text, dark surfaces. Text: white passes on it (6.9:1). */
    val yellow800 = Color(0xFF854D0E)
    /** Text, dark surfaces. Text: white passes on it (8.7:1). */
    val yellow900 = Color(0xFF713F12)
    /** Text, dark surfaces. Text: white passes on it (14.6:1). */
    val yellow950 = Color(0xFF422006)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.3:1). */
    val lime50 = Color(0xFFF7FEE7)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.4:1). */
    val lime100 = Color(0xFFECFCCB)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.0:1). */
    val lime200 = Color(0xFFD9F99D)
    /** Borders, accents, decorative fills. Use dark text on it (black 16.1:1). */
    val lime300 = Color(0xFFBEF264)
    /** Borders, accents, decorative fills. Use dark text on it (black 13.9:1). */
    val lime400 = Color(0xFFA3E635)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 10.6:1). */
    val lime500 = Color(0xFF84CC16)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.1:1); black 6.8:1. */
    val lime600 = Color(0xFF65A30D)
    /** Text, dark surfaces. Text: white passes on it (5.0:1). */
    val lime700 = Color(0xFF4D7C0F)
    /** Text, dark surfaces. Text: white passes on it (7.1:1). */
    val lime800 = Color(0xFF3F6212)
    /** Text, dark surfaces. Text: white passes on it (8.7:1). */
    val lime900 = Color(0xFF365314)
    /** Text, dark surfaces. Text: white passes on it (14.6:1). */
    val lime950 = Color(0xFF1A2E05)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.1:1). */
    val green50 = Color(0xFFF0FDF4)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.1:1). */
    val green100 = Color(0xFFDCFCE7)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.3:1). */
    val green200 = Color(0xFFBBF7D0)
    /** Borders, accents, decorative fills. Use dark text on it (black 15.0:1). */
    val green300 = Color(0xFF86EFAC)
    /** Borders, accents, decorative fills. Use dark text on it (black 12.1:1). */
    val green400 = Color(0xFF4ADE80)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 9.2:1). */
    val green500 = Color(0xFF22C55E)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.3:1); black 6.4:1. */
    val green600 = Color(0xFF16A34A)
    /** Text, dark surfaces. Text: white passes on it (5.0:1). */
    val green700 = Color(0xFF15803D)
    /** Text, dark surfaces. Text: white passes on it (7.1:1). */
    val green800 = Color(0xFF166534)
    /** Text, dark surfaces. Text: white passes on it (9.1:1). */
    val green900 = Color(0xFF14532D)
    /** Text, dark surfaces. Text: white passes on it (14.9:1). */
    val green950 = Color(0xFF052E16)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.9:1). */
    val emerald50 = Color(0xFFECFDF5)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.5:1). */
    val emerald100 = Color(0xFFD1FAE5)
    /** Tints, subtle backgrounds. Use dark text on it (black 16.4:1). */
    val emerald200 = Color(0xFFA7F3D0)
    /** Borders, accents, decorative fills. Use dark text on it (black 13.8:1). */
    val emerald300 = Color(0xFF6EE7B7)
    /** Borders, accents, decorative fills. Use dark text on it (black 10.9:1). */
    val emerald400 = Color(0xFF34D399)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 8.3:1). */
    val emerald500 = Color(0xFF10B981)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.8:1); black 5.6:1. */
    val emerald600 = Color(0xFF059669)
    /** Text, dark surfaces. Text: white passes on it (5.5:1). */
    val emerald700 = Color(0xFF047857)
    /** Text, dark surfaces. Text: white passes on it (7.7:1). */
    val emerald800 = Color(0xFF065F46)
    /** Text, dark surfaces. Text: white passes on it (9.7:1). */
    val emerald900 = Color(0xFF064E3B)
    /** Text, dark surfaces. Text: white passes on it (15.2:1). */
    val emerald950 = Color(0xFF022C22)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.1:1). */
    val teal50 = Color(0xFFF0FDFA)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.6:1). */
    val teal100 = Color(0xFFCCFBF1)
    /** Tints, subtle backgrounds. Use dark text on it (black 16.7:1). */
    val teal200 = Color(0xFF99F6E4)
    /** Borders, accents, decorative fills. Use dark text on it (black 14.2:1). */
    val teal300 = Color(0xFF5EEAD4)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.3:1). */
    val teal400 = Color(0xFF2DD4BF)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 8.4:1). */
    val teal500 = Color(0xFF14B8A6)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.7:1); black 5.6:1. */
    val teal600 = Color(0xFF0D9488)
    /** Text, dark surfaces. Text: white passes on it (5.5:1). */
    val teal700 = Color(0xFF0F766E)
    /** Text, dark surfaces. Text: white passes on it (7.6:1). */
    val teal800 = Color(0xFF115E59)
    /** Text, dark surfaces. Text: white passes on it (9.5:1). */
    val teal900 = Color(0xFF134E4A)
    /** Text, dark surfaces. Text: white passes on it (14.5:1). */
    val teal950 = Color(0xFF042F2E)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.2:1). */
    val cyan50 = Color(0xFFECFEFF)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.8:1). */
    val cyan100 = Color(0xFFCFFAFE)
    /** Tints, subtle backgrounds. Use dark text on it (black 16.8:1). */
    val cyan200 = Color(0xFFA5F3FC)
    /** Borders, accents, decorative fills. Use dark text on it (black 14.5:1). */
    val cyan300 = Color(0xFF67E8F9)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.6:1). */
    val cyan400 = Color(0xFF22D3EE)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 8.6:1). */
    val cyan500 = Color(0xFF06B6D4)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.7:1); black 5.7:1. */
    val cyan600 = Color(0xFF0891B2)
    /** Text, dark surfaces. Text: white passes on it (5.4:1). */
    val cyan700 = Color(0xFF0E7490)
    /** Text, dark surfaces. Text: white passes on it (7.3:1). */
    val cyan800 = Color(0xFF155E75)
    /** Text, dark surfaces. Text: white passes on it (9.1:1). */
    val cyan900 = Color(0xFF164E63)
    /** Text, dark surfaces. Text: white passes on it (13.4:1). */
    val cyan950 = Color(0xFF083344)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.7:1). */
    val sky50 = Color(0xFFF0F9FF)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.3:1). */
    val sky100 = Color(0xFFE0F2FE)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.8:1). */
    val sky200 = Color(0xFFBAE6FD)
    /** Borders, accents, decorative fills. Use dark text on it (black 12.6:1). */
    val sky300 = Color(0xFF7DD3FC)
    /** Borders, accents, decorative fills. Use dark text on it (black 9.8:1). */
    val sky400 = Color(0xFF38BDF8)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 7.6:1). */
    val sky500 = Color(0xFF0EA5E9)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (4.1:1); black 5.1:1. */
    val sky600 = Color(0xFF0284C7)
    /** Text, dark surfaces. Text: white passes on it (5.9:1). */
    val sky700 = Color(0xFF0369A1)
    /** Text, dark surfaces. Text: white passes on it (7.6:1). */
    val sky800 = Color(0xFF075985)
    /** Text, dark surfaces. Text: white passes on it (9.5:1). */
    val sky900 = Color(0xFF0C4A6E)
    /** Text, dark surfaces. Text: white passes on it (13.9:1). */
    val sky950 = Color(0xFF082F49)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.3:1). */
    val blue50 = Color(0xFFEFF6FF)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.2:1). */
    val blue100 = Color(0xFFDBEAFE)
    /** Tints, subtle backgrounds. Use dark text on it (black 14.8:1). */
    val blue200 = Color(0xFFBFDBFE)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.6:1). */
    val blue300 = Color(0xFF93C5FD)
    /** Borders, accents, decorative fills. Use dark text on it (black 8.3:1). */
    val blue400 = Color(0xFF60A5FA)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.7:1); black 5.7:1. */
    val blue500 = Color(0xFF3B82F6)
    /** Solid fills, buttons, brand accents. Text: white passes on it (5.2:1). */
    val blue600 = Color(0xFF2563EB)
    /** Text, dark surfaces. Text: white passes on it (6.7:1). */
    val blue700 = Color(0xFF1D4ED8)
    /** Text, dark surfaces. Text: white passes on it (8.7:1). */
    val blue800 = Color(0xFF1E40AF)
    /** Text, dark surfaces. Text: white passes on it (10.4:1). */
    val blue900 = Color(0xFF1E3A8A)
    /** Text, dark surfaces. Text: white passes on it (14.7:1). */
    val blue950 = Color(0xFF172554)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.8:1). */
    val indigo50 = Color(0xFFEEF2FF)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.0:1). */
    val indigo100 = Color(0xFFE0E7FF)
    /** Tints, subtle backgrounds. Use dark text on it (black 14.1:1). */
    val indigo200 = Color(0xFFC7D2FE)
    /** Borders, accents, decorative fills. Use dark text on it (black 10.5:1). */
    val indigo300 = Color(0xFFA5B4FC)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.0:1). */
    val indigo400 = Color(0xFF818CF8)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (4.5:1); black 4.7:1. */
    val indigo500 = Color(0xFF6366F1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (6.3:1). */
    val indigo600 = Color(0xFF4F46E5)
    /** Text, dark surfaces. Text: white passes on it (7.9:1). */
    val indigo700 = Color(0xFF4338CA)
    /** Text, dark surfaces. Text: white passes on it (9.9:1). */
    val indigo800 = Color(0xFF3730A3)
    /** Text, dark surfaces. Text: white passes on it (11.4:1). */
    val indigo900 = Color(0xFF312E81)
    /** Text, dark surfaces. Text: white passes on it (16.0:1). */
    val indigo950 = Color(0xFF1E1B4B)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.1:1). */
    val violet50 = Color(0xFFF5F3FF)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.7:1). */
    val violet100 = Color(0xFFEDE9FE)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.1:1). */
    val violet200 = Color(0xFFDDD6FE)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.4:1). */
    val violet300 = Color(0xFFC4B5FD)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.7:1). */
    val violet400 = Color(0xFFA78BFA)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (4.2:1); black 5.0:1. */
    val violet500 = Color(0xFF8B5CF6)
    /** Solid fills, buttons, brand accents. Text: white passes on it (5.7:1). */
    val violet600 = Color(0xFF7C3AED)
    /** Text, dark surfaces. Text: white passes on it (7.1:1). */
    val violet700 = Color(0xFF6D28D9)
    /** Text, dark surfaces. Text: white passes on it (9.0:1). */
    val violet800 = Color(0xFF5B21B6)
    /** Text, dark surfaces. Text: white passes on it (11.0:1). */
    val violet900 = Color(0xFF4C1D95)
    /** Text, dark surfaces. Text: white passes on it (15.2:1). */
    val violet950 = Color(0xFF2E1065)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.6:1). */
    val purple50 = Color(0xFFFAF5FF)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.8:1). */
    val purple100 = Color(0xFFF3E8FF)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.4:1). */
    val purple200 = Color(0xFFE9D5FF)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.9:1). */
    val purple300 = Color(0xFFD8B4FE)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.9:1). */
    val purple400 = Color(0xFFC084FC)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (4.0:1); black 5.3:1. */
    val purple500 = Color(0xFFA855F7)
    /** Solid fills, buttons, brand accents. Text: white passes on it (5.4:1). */
    val purple600 = Color(0xFF9333EA)
    /** Text, dark surfaces. Text: white passes on it (7.0:1). */
    val purple700 = Color(0xFF7E22CE)
    /** Text, dark surfaces. Text: white passes on it (8.7:1). */
    val purple800 = Color(0xFF6B21A8)
    /** Text, dark surfaces. Text: white passes on it (10.9:1). */
    val purple900 = Color(0xFF581C87)
    /** Text, dark surfaces. Text: white passes on it (15.0:1). */
    val purple950 = Color(0xFF3B0764)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.6:1). */
    val fuchsia50 = Color(0xFFFDF4FF)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.1:1). */
    val fuchsia100 = Color(0xFFFAE8FF)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.3:1). */
    val fuchsia200 = Color(0xFFF5D0FE)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.9:1). */
    val fuchsia300 = Color(0xFFF0ABFC)
    /** Borders, accents, decorative fills. Use dark text on it (black 8.5:1). */
    val fuchsia400 = Color(0xFFE879F9)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.5:1); black 6.1:1. */
    val fuchsia500 = Color(0xFFD946EF)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.7:1). */
    val fuchsia600 = Color(0xFFC026D3)
    /** Text, dark surfaces. Text: white passes on it (6.3:1). */
    val fuchsia700 = Color(0xFFA21CAF)
    /** Text, dark surfaces. Text: white passes on it (8.2:1). */
    val fuchsia800 = Color(0xFF86198F)
    /** Text, dark surfaces. Text: white passes on it (10.0:1). */
    val fuchsia900 = Color(0xFF701A75)
    /** Text, dark surfaces. Text: white passes on it (14.8:1). */
    val fuchsia950 = Color(0xFF4A044E)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.2:1). */
    val pink50 = Color(0xFFFDF2F8)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.9:1). */
    val pink100 = Color(0xFFFCE7F3)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.2:1). */
    val pink200 = Color(0xFFFBCFE8)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.6:1). */
    val pink300 = Color(0xFFF9A8D4)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.9:1). */
    val pink400 = Color(0xFFF472B6)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.5:1); black 6.0:1. */
    val pink500 = Color(0xFFEC4899)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.6:1). */
    val pink600 = Color(0xFFDB2777)
    /** Text, dark surfaces. Text: white passes on it (6.0:1). */
    val pink700 = Color(0xFFBE185D)
    /** Text, dark surfaces. Text: white passes on it (7.9:1). */
    val pink800 = Color(0xFF9D174D)
    /** Text, dark surfaces. Text: white passes on it (9.6:1). */
    val pink900 = Color(0xFF831843)
    /** Text, dark surfaces. Text: white passes on it (15.0:1). */
    val pink950 = Color(0xFF500724)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.1:1). */
    val rose50 = Color(0xFFFFF1F2)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.5:1). */
    val rose100 = Color(0xFFFFE4E6)
    /** Tints, subtle backgrounds. Use dark text on it (black 14.9:1). */
    val rose200 = Color(0xFFFECDD3)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.1:1). */
    val rose300 = Color(0xFFFDA4AF)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.8:1). */
    val rose400 = Color(0xFFFB7185)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.7:1); black 5.7:1. */
    val rose500 = Color(0xFFF43F5E)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.7:1). */
    val rose600 = Color(0xFFE11D48)
    /** Text, dark surfaces. Text: white passes on it (6.3:1). */
    val rose700 = Color(0xFFBE123C)
    /** Text, dark surfaces. Text: white passes on it (8.0:1). */
    val rose800 = Color(0xFF9F1239)
    /** Text, dark surfaces. Text: white passes on it (9.6:1). */
    val rose900 = Color(0xFF881337)
    /** Text, dark surfaces. Text: white passes on it (15.6:1). */
    val rose950 = Color(0xFF4C0519)
}

/** The alias colors, one set per theme: SerupaColors.AmberDark.accent. */
data class SerupaColors(
    /** Alias. Recessed areas inside the page or a surface: wells, filled Cards, sidebars (zinc-50 light, black dark). One step below `bg`. */
    val bgSunken: Color,
    /** Alias. The page (white light, zinc-950 dark). Cards and panels on it are `bg-raised`, recessed areas `bg-sunken`. */
    val bg: Color,
    /** Alias. Cards, panels and bars on the page, and everything that floats: menus, popovers, listboxes, dialogs, drawers and toasts (white light, zinc-900 dark, zinc-800 with more contrast). One step above `bg` in dark, with a border or shadow in light; what floats adds a separator hairline and its shadow. */
    val bgRaised: Color,
    /** Alias. The strongest fill: tracks (Switch, Slider, Progress, Meter), small shapes that must stand out, and the pressed layer. zinc-500 at 16% in light and 52% in dark, over whatever is behind it. */
    val fill: Color,
    /** Alias. The hover layer, and quiet fills: IconTile, Avatar's fallback, a disabled control's background. zinc-500 at 8% in light (about zinc-100 on white) and 28% in dark (about zinc-800 on the page). */
    val fillSecondary: Color,
    /** Alias. A large quiet area one step off what's behind it: Table and DataGrid headers, striped Table rows, the subtle gray Badge. zinc-500 at 4% in light (about zinc-50 on white) and 16% in dark (about zinc-900 on the page). */
    val fillTertiary: Color,
    /** Alias. What sits up off a surface, solid in light: fields, Checkbox and Radio boxes, the secondary Button, SegmentedControl's thumb. White in light; zinc-500 at 16% in dark. */
    val fillQuaternary: Color,
    /** Alias. A dark surface in light, light in dark: Tooltip, the inverse Toast. */
    val bgInverse: Color,
    /** Alias. The dimmed backdrop behind dialogs and drawers (zinc-900 at 50% in light themes, zinc-950 at 70% in dark). */
    val backdrop: Color,
    /** Alias. Body text and headings. */
    val fg: Color,
    /** Alias. Secondary text: descriptions, labels of less importance. */
    val fgSecondary: Color,
    /** Alias. On its way out: Serupa's components no longer use it. Use `fg-secondary` for text a person reads and `fg-tertiary` for placeholders, icons and disabled text. */
    val fgMuted: Color,
    /** Alias. The quietest text: placeholders, empty-state hints, icons, disabled text. zinc-900 at 52% in light and zinc-50 at 44% in dark: 3:1 or more on every surface, below 4.5:1 on purpose. */
    val fgTertiary: Color,
    /** Alias. Text on `bg-inverse`. */
    val fgInverse: Color,
    /** Alias. Success text: messages, the outline Badge's label, icons. */
    val fgSuccess: Color,
    /** Alias. Warning text: messages, the outline Badge's label, icons. */
    val fgWarning: Color,
    /** Alias. Danger text: messages, the outline Badge's label, icons. */
    val fgDanger: Color,
    /** Alias. Info text: messages, the outline Badge's label, icons. */
    val fgInfo: Color,
    /** Alias. The brand color as a fill: the primary Button, checked boxes, Slider's range. Each brand's own system color. Hover is it at 88%, pressed at 76%; a subtle tint is it at 8% in light and 20% in dark. */
    val accent: Color,
    /** Alias. The brand color as text and edges: links, the secondary Button's label, selected tabs, the focus ring, outline edges. */
    val fgAccent: Color,
    /** Alias. Text on `accent`: white, and yellow-950 on yellow. On the bright brands (orange, amber, lime, green, emerald, teal, cyan, sky, pink) white is under 4.5:1, an accepted exception, as Apple's filled buttons do; with more contrast it passes. */
    val fgOnAccent: Color,
    /** Alias. The accent laid over whatever is behind it: selection (a selected row, day, tag or cell, an on toggle) and the brand tint (a marked line, a mention, an icon tile). The accent at 8% in light and 20% in dark; text on it is fg-accent or fg. */
    val accentSubtle: Color,
    /** Alias. The danger fill: the same values as the red system color, so a status fill and a red Badge or chart series match. */
    val danger: Color,
    /** Alias. The success fill: the same values as the green system color, so a status fill and a green Badge or chart series match. */
    val success: Color,
    /** Alias. The warning fill: the same values as the amber system color, so a status fill and an amber Badge or chart series match. White text on it is under 4.5:1, an accepted exception. */
    val warning: Color,
    /** Alias. The info fill: the same values as the sky system color, so a status fill and a sky Badge or chart series match. White text on it is under 4.5:1 (2.77:1), an accepted exception. */
    val info: Color,
    /** Alias. The danger tint: a danger Alert, ErrorSummary, IconTile or event. danger at 8% in light and 20% in dark; text on it is fg-danger or fg. */
    val dangerSubtle: Color,
    /** Alias. The success tint: a success Alert, IconTile or event. success at 8% in light and 20% in dark; text on it is fg-success or fg. */
    val successSubtle: Color,
    /** Alias. The warning tint: a warning Alert, IconTile, event, Stepper step, and Highlight's mark. warning at 8% in light and 20% in dark; text on it is fg-warning or fg. */
    val warningSubtle: Color,
    /** Alias. The info tint: an info Alert, IconTile or event. info at 8% in light and 20% in dark; text on it is fg-info or fg. */
    val infoSubtle: Color,
    /** Alias. Dividers, card and menu hairlines, the picture edge. zinc-500 at 20% in light and 28% in dark. */
    val separator: Color,
    /** Alias. Quiet edges at rest: SegmentedControl's selection, a disabled outline Button. zinc-500 at 20% in light and 28% in dark, the same step as separator, named for an edge. */
    val borderSubtle: Color,
    /** Alias. Control and field edges at rest (the outline Button and ToggleGroup, card-style Checkbox and Radio), swatches, outline Badges, Kbd, blockquote bars, connector lines, the chart axis. zinc-500 at 32% in light and 52% in dark. With more contrast, 76% and 88%, 3:1 on the page. */
    val border: Color,
    /** Alias. An edge under the pointer: a field's, a card-style Checkbox's or Radio's, a swatch's ring. zinc-500 at 48% in light and 72% in dark; with more contrast a step past border. */
    val borderStrong: Color,
    /** System color. Red as a fill, light and dark, with white text on it at 4.5:1 or more. The red brand's accent, and a color Chart and the colored Badges pick. */
    val red: Color,
    /** System color. Orange as a fill, light and dark, with white text on it at 4.5:1 or more. The orange brand's accent, and a color Chart and the colored Badges pick. */
    val orange: Color,
    /** System color. Amber as a fill, light and dark, with white text on it at 4.5:1 or more. The amber brand's accent, and a color Chart and the colored Badges pick. */
    val amber: Color,
    /** System color. Yellow as a fill, light and dark, with dark text (#422006) on it at 4.5:1 or more. The yellow brand's accent, and a color Chart and the colored Badges pick. */
    val yellow: Color,
    /** System color. Lime as a fill, light and dark, with white text on it at 4.5:1 or more. The lime brand's accent, and a color Chart and the colored Badges pick. */
    val lime: Color,
    /** System color. Green as a fill, light and dark, with white text on it at 4.5:1 or more. The green brand's accent, and a color Chart and the colored Badges pick. */
    val green: Color,
    /** System color. Emerald as a fill, light and dark, with white text on it at 4.5:1 or more. The emerald brand's accent, and a color Chart and the colored Badges pick. */
    val emerald: Color,
    /** System color. Teal as a fill, light and dark, with white text on it at 4.5:1 or more. The teal brand's accent, and a color Chart and the colored Badges pick. */
    val teal: Color,
    /** System color. Cyan as a fill, light and dark, with white text on it at 4.5:1 or more. The cyan brand's accent, and a color Chart and the colored Badges pick. */
    val cyan: Color,
    /** System color. Sky as a fill, light and dark, with white text on it at 4.5:1 or more. The sky brand's accent, and a color Chart and the colored Badges pick. */
    val sky: Color,
    /** System color. Blue as a fill, light and dark, with white text on it at 4.5:1 or more. The blue brand's accent, and a color Chart and the colored Badges pick. */
    val blue: Color,
    /** System color. Indigo as a fill, light and dark, with white text on it at 4.5:1 or more. The indigo brand's accent, and a color Chart and the colored Badges pick. */
    val indigo: Color,
    /** System color. Violet as a fill, light and dark, with white text on it at 4.5:1 or more. The violet brand's accent, and a color Chart and the colored Badges pick. */
    val violet: Color,
    /** System color. Purple as a fill, light and dark, with white text on it at 4.5:1 or more. The purple brand's accent, and a color Chart and the colored Badges pick. */
    val purple: Color,
    /** System color. Fuchsia as a fill, light and dark, with white text on it at 4.5:1 or more. The fuchsia brand's accent, and a color Chart and the colored Badges pick. */
    val fuchsia: Color,
    /** System color. Pink as a fill, light and dark, with white text on it at 4.5:1 or more. The pink brand's accent, and a color Chart and the colored Badges pick. */
    val pink: Color,
    /** System color. Rose as a fill, light and dark, with white text on it at 4.5:1 or more. The rose brand's accent, and a color Chart and the colored Badges pick. */
    val rose: Color,
) {
    companion object {
        val AmberDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFFF59E0B),
            fgAccent = Color(0xFFFBBF24),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x33F59E0B),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val AmberLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFFF59E0B),
            fgAccent = Color(0xFFB45309),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x14F59E0B),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val BlueDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFF2B6AF2),
            fgAccent = Color(0xFF60A5FA),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x332B6AF2),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val BlueLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFF2563EB),
            fgAccent = Color(0xFF2563EB),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x142563EB),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val CyanDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFF06B6D4),
            fgAccent = Color(0xFF22D3EE),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x3306B6D4),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val CyanLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFF06B6D4),
            fgAccent = Color(0xFF0E7490),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x1406B6D4),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val EmeraldDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFF10B981),
            fgAccent = Color(0xFF34D399),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x3310B981),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val EmeraldLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFF10B981),
            fgAccent = Color(0xFF047857),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x1410B981),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val FuchsiaDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFFC026D3),
            fgAccent = Color(0xFFE879F9),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x33C026D3),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val FuchsiaLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFFC026D3),
            fgAccent = Color(0xFFA21CAF),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x14C026D3),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val GreenDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFF16A34A),
            fgAccent = Color(0xFF4ADE80),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x3316A34A),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val GreenLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFF16A34A),
            fgAccent = Color(0xFF15803D),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x1416A34A),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val IndigoDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFF5D5AFA),
            fgAccent = Color(0xFFA5B4FC),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x335D5AFA),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val IndigoLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFF4F46E5),
            fgAccent = Color(0xFF4F46E5),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x144F46E5),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val LimeDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFF84CC16),
            fgAccent = Color(0xFFA3E635),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x3384CC16),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val LimeLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFF84CC16),
            fgAccent = Color(0xFF4D7C0F),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x1484CC16),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val OrangeDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFFEA580C),
            fgAccent = Color(0xFFFB923C),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x33EA580C),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val OrangeLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFFEA580C),
            fgAccent = Color(0xFFC2410C),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x14EA580C),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val PinkDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFFEC4899),
            fgAccent = Color(0xFFF472B6),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x33EC4899),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val PinkLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFFEC4899),
            fgAccent = Color(0xFFBE185D),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x14EC4899),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val PurpleDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFF9A3CF2),
            fgAccent = Color(0xFFC084FC),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x339A3CF2),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val PurpleLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFF9333EA),
            fgAccent = Color(0xFF9333EA),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x149333EA),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val RedDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFFDC2626),
            fgAccent = Color(0xFFF87171),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x33DC2626),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val RedLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFFDC2626),
            fgAccent = Color(0xFFB91C1C),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x14DC2626),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val RoseDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFFE11D48),
            fgAccent = Color(0xFFFB7185),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x33E11D48),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val RoseLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFFE11D48),
            fgAccent = Color(0xFFBE123C),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x14E11D48),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val SkyDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFF0EA5E9),
            fgAccent = Color(0xFF38BDF8),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x330EA5E9),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val SkyLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFF0EA5E9),
            fgAccent = Color(0xFF0369A1),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x140EA5E9),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val TealDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFF14B8A6),
            fgAccent = Color(0xFF2DD4BF),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x3314B8A6),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val TealLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFF14B8A6),
            fgAccent = Color(0xFF0F766E),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x1414B8A6),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val VioletDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFF8648FA),
            fgAccent = Color(0xFFA78BFA),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x338648FA),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val VioletLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFF7C3AED),
            fgAccent = Color(0xFF7C3AED),
            fgOnAccent = Color(0xFFFFFFFF),
            accentSubtle = Color(0x147C3AED),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val YellowDark = SerupaColors(
            bgSunken = Color(0xFF000000),
            bg = Color(0xFF09090B),
            bgRaised = Color(0xFF18181B),
            fill = Color(0x8571717A),
            fillSecondary = Color(0x4771717A),
            fillTertiary = Color(0x2971717A),
            fillQuaternary = Color(0x2971717A),
            bgInverse = Color(0xFFFFFFFF),
            backdrop = Color(0xB309090B),
            fg = Color(0xFFFAFAFA),
            fgSecondary = Color(0xB8FAFAFA),
            fgMuted = Color(0xFFA1A1AA),
            fgTertiary = Color(0x70FAFAFA),
            fgInverse = Color(0xFF18181B),
            fgSuccess = Color(0xFF86EFAC),
            fgWarning = Color(0xFFFCD34D),
            fgDanger = Color(0xFFFCA5A5),
            fgInfo = Color(0xFF7DD3FC),
            accent = Color(0xFFFACC15),
            fgAccent = Color(0xFFFACC15),
            fgOnAccent = Color(0xFF422006),
            accentSubtle = Color(0x33FACC15),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x33DC2626),
            successSubtle = Color(0x3316A34A),
            warningSubtle = Color(0x33F59E0B),
            infoSubtle = Color(0x330EA5E9),
            separator = Color(0x4771717A),
            borderSubtle = Color(0x4771717A),
            border = Color(0x8571717A),
            borderStrong = Color(0xB871717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2B6AF2),
            indigo = Color(0xFF5D5AFA),
            violet = Color(0xFF8648FA),
            purple = Color(0xFF9A3CF2),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
        val YellowLight = SerupaColors(
            bgSunken = Color(0xFFFAFAFA),
            bg = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFFFFFFF),
            fill = Color(0x2971717A),
            fillSecondary = Color(0x1571717A),
            fillTertiary = Color(0x0A71717A),
            fillQuaternary = Color(0xFFFFFFFF),
            bgInverse = Color(0xFF18181B),
            backdrop = Color(0x8018181B),
            fg = Color(0xFF18181B),
            fgSecondary = Color(0xC218181B),
            fgMuted = Color(0xFF71717A),
            fgTertiary = Color(0x8518181B),
            fgInverse = Color(0xFFFAFAFA),
            fgSuccess = Color(0xFF15803D),
            fgWarning = Color(0xFFB45309),
            fgDanger = Color(0xFFB91C1C),
            fgInfo = Color(0xFF0369A1),
            accent = Color(0xFFFACC15),
            fgAccent = Color(0xFFA16207),
            fgOnAccent = Color(0xFF422006),
            accentSubtle = Color(0x14FACC15),
            danger = Color(0xFFDC2626),
            success = Color(0xFF16A34A),
            warning = Color(0xFFF59E0B),
            info = Color(0xFF0EA5E9),
            dangerSubtle = Color(0x14DC2626),
            successSubtle = Color(0x1416A34A),
            warningSubtle = Color(0x14F59E0B),
            infoSubtle = Color(0x140EA5E9),
            separator = Color(0x3371717A),
            borderSubtle = Color(0x3371717A),
            border = Color(0x5271717A),
            borderStrong = Color(0x7A71717A),
            red = Color(0xFFDC2626),
            orange = Color(0xFFEA580C),
            amber = Color(0xFFF59E0B),
            yellow = Color(0xFFFACC15),
            lime = Color(0xFF84CC16),
            green = Color(0xFF16A34A),
            emerald = Color(0xFF10B981),
            teal = Color(0xFF14B8A6),
            cyan = Color(0xFF06B6D4),
            sky = Color(0xFF0EA5E9),
            blue = Color(0xFF2563EB),
            indigo = Color(0xFF4F46E5),
            violet = Color(0xFF7C3AED),
            purple = Color(0xFF9333EA),
            fuchsia = Color(0xFFC026D3),
            pink = Color(0xFFEC4899),
            rose = Color(0xFFE11D48),
        )
    }
}

/** The easings, CSS's cubic-bezier(): tween(SerupaTokens.duration150.toInt(), easing = SerupaEasing.easeEnter). */
object SerupaEasing {
    /** Constant speed: spinners, progress bars. */
    val easeLinear = CubicBezierEasing(0f, 0f, 1f, 1f)
    /** Something appearing: quick off the mark, then a long smooth landing. */
    val easeEnter = CubicBezierEasing(0.25f, 1f, 0.5f, 1f)
    /** Something leaving: at full speed from the first frame, then easing off as it fades, so a closed surface is out of the way at once. An ease-in starts slowly, and the first frames after a close are the ones people watch. */
    val easeExit = CubicBezierEasing(0.25f, 1f, 0.5f, 1f)
    /** Something that stays on screen and changes: a thumb sliding, a panel resizing, a color changing. A smooth start and finish. */
    val easeMove = CubicBezierEasing(0.65f, 0f, 0.35f, 1f)
    /** Something arriving at a new value or let go by the hand: a fill, a slide, a drawer dropped. Most of the travel at once, then a long glide to rest. */
    val easeSettle = CubicBezierEasing(0.16f, 1f, 0.3f, 1f)
    /** Something small popping into place: a check mark, a count, a dot. Overshoots a touch, then settles. */
    val easePop = CubicBezierEasing(0.34f, 1.36f, 0.64f, 1f)
    /** Something the hand let go of mid-motion carrying on to rest: a drawer or carousel slide flicked. It starts at three times its average speed, so a settle timed as 3 × distance ÷ the hand’s speed starts exactly at that speed and slows from there (`settleTime()` in the components). */
    val easeFling = CubicBezierEasing(0.33f, 1f, 0.68f, 1f)
}

/** One layer of a drop shadow, as CSS draws it, in dp. */
data class SerupaShadowLayer(val color: Color, val x: Dp, val y: Dp, val blur: Dp, val spread: Dp)

/** The drop shadows, layer by layer, the first on top: Modifier.dropShadow(…) for each layer. */
object SerupaShadows {
    /** `shadow-2xs`. Hairline lift under flat controls. */
    val shadow2xs = listOf(SerupaShadowLayer(Color(0x0D000000), 0.dp, 1.dp, 0.dp, 0.dp))
    /** `shadow-xs`. Buttons and inputs (Button uses it). */
    val shadowXs = listOf(SerupaShadowLayer(Color(0x0D000000), 0.dp, 1.dp, 2.dp, 0.dp))
    /** `shadow-sm`. Cards at rest. */
    val shadowSm = listOf(SerupaShadowLayer(Color(0x1A000000), 0.dp, 1.dp, 3.dp, 0.dp), SerupaShadowLayer(Color(0x1A000000), 0.dp, 1.dp, 2.dp, -1.dp))
    /** `shadow-md`. Raised cards, hover states. */
    val shadowMd = listOf(SerupaShadowLayer(Color(0x1A000000), 0.dp, 4.dp, 6.dp, -1.dp), SerupaShadowLayer(Color(0x1A000000), 0.dp, 2.dp, 4.dp, -2.dp))
    /** `shadow-lg`. Dropdowns, popovers. */
    val shadowLg = listOf(SerupaShadowLayer(Color(0x1A000000), 0.dp, 10.dp, 15.dp, -3.dp), SerupaShadowLayer(Color(0x1A000000), 0.dp, 4.dp, 6.dp, -4.dp))
    /** `shadow-xl`. Dialogs, floating panels. */
    val shadowXl = listOf(SerupaShadowLayer(Color(0x1A000000), 0.dp, 20.dp, 25.dp, -5.dp), SerupaShadowLayer(Color(0x1A000000), 0.dp, 8.dp, 10.dp, -6.dp))
    /** `shadow-2xl`. Modals, the highest elevation. */
    val shadow2xl = listOf(SerupaShadowLayer(Color(0x40000000), 0.dp, 25.dp, 50.dp, -12.dp))
    /** `shadow-none`. Removes a shadow. */
    val shadowNone = listOf(SerupaShadowLayer(Color(0x00000000), 0.dp, 0.dp, 0.dp, 0.dp))
    /** Level 1, resting: something sitting on the page with a hairline lift, such as an outline card. */
    val elevationRest = listOf(SerupaShadowLayer(Color(0x0D000000), 0.dp, 1.dp, 2.dp, 0.dp))
    /** A part raised over the control or content it sits on: a slider thumb, the indicator of a segmented control, carousel arrows, a table head once the rows scroll under it. */
    val elevationPart = listOf(SerupaShadowLayer(Color(0x1A000000), 0.dp, 1.dp, 3.dp, 0.dp), SerupaShadowLayer(Color(0x1A000000), 0.dp, 1.dp, 2.dp, -1.dp))
    /** Level 2, raised: a card raised by hover or on purpose, an item being dragged, a navbar once the page scrolls under it, a tooltip. */
    val elevationRaised = listOf(SerupaShadowLayer(Color(0x1A000000), 0.dp, 4.dp, 6.dp, -1.dp), SerupaShadowLayer(Color(0x1A000000), 0.dp, 2.dp, 4.dp, -2.dp))
    /** Level 3, floating: menus, popovers, list boxes, date and time pickers, hover cards, toasts, a floating action button. */
    val elevationOverlay = listOf(SerupaShadowLayer(Color(0x1A000000), 0.dp, 10.dp, 15.dp, -3.dp), SerupaShadowLayer(Color(0x1A000000), 0.dp, 4.dp, 6.dp, -4.dp))
    /** Level 4, modal: dialogs and drawers, over the overlay backdrop. */
    val elevationModal = listOf(SerupaShadowLayer(Color(0x1A000000), 0.dp, 20.dp, 25.dp, -5.dp), SerupaShadowLayer(Color(0x1A000000), 0.dp, 8.dp, 10.dp, -6.dp))
    /** Level 4 for a panel against the bottom edge (a bottom sheet): `elevation-modal` cast upward, toward the page, from the same light. */
    val elevationModalUp = listOf(SerupaShadowLayer(Color(0x1A000000), 0.dp, -20.dp, 25.dp, -5.dp), SerupaShadowLayer(Color(0x1A000000), 0.dp, -8.dp, 10.dp, -6.dp))
    /** Level 4 for a panel against the right edge: `elevation-modal` cast to the left, toward the page. */
    val elevationModalLeft = listOf(SerupaShadowLayer(Color(0x1A000000), -20.dp, 0.dp, 25.dp, -5.dp), SerupaShadowLayer(Color(0x1A000000), -8.dp, 0.dp, 10.dp, -6.dp))
    /** Level 4 for a panel against the left edge: `elevation-modal` cast to the right, toward the page. */
    val elevationModalRight = listOf(SerupaShadowLayer(Color(0x1A000000), 20.dp, 0.dp, 25.dp, -5.dp), SerupaShadowLayer(Color(0x1A000000), 8.dp, 0.dp, 10.dp, -6.dp))
}

/** The type styles, in sp, without a font family: add the app's with .copy(fontFamily = …) (the web uses Inter). */
object SerupaType {
    /** `type-xs`: the whole 12px style in one class (Inter 400, line height 1rem). Same size as `text-xs`. */
    val typeXs = TextStyle(fontSize = 12.sp, lineHeight = 16.sp, fontWeight = FontWeight(400), letterSpacing = 0.sp)
    /** `type-sm`: the whole 14px style in one class (Inter 400, line height 1.25rem). Same size as `text-sm`. */
    val typeSm = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight(400), letterSpacing = 0.sp)
    /** `type-base`: the whole 16px style in one class (Inter 400, line height 1.5rem). Same size as `text-base`. */
    val typeBase = TextStyle(fontSize = 16.sp, lineHeight = 24.sp, fontWeight = FontWeight(400), letterSpacing = 0.sp)
    /** `type-lg`: the whole 18px style in one class (Inter 400, line height 1.75rem). Same size as `text-lg`. */
    val typeLg = TextStyle(fontSize = 18.sp, lineHeight = 28.sp, fontWeight = FontWeight(400), letterSpacing = 0.sp)
    /** `type-xl`: the whole 20px style in one class (Inter 400, line height 1.75rem). Same size as `text-xl`. */
    val typeXl = TextStyle(fontSize = 20.sp, lineHeight = 28.sp, fontWeight = FontWeight(400), letterSpacing = 0.sp)
    /** `type-2xl`: the whole 24px style in one class (Inter 400, line height 2rem). Same size as `text-2xl`. */
    val type2xl = TextStyle(fontSize = 24.sp, lineHeight = 32.sp, fontWeight = FontWeight(400), letterSpacing = -0.6.sp)
    /** `type-3xl`: the whole 30px style in one class (Inter 400, line height 2.25rem). Same size as `text-3xl`. */
    val type3xl = TextStyle(fontSize = 30.sp, lineHeight = 36.sp, fontWeight = FontWeight(400), letterSpacing = -0.7504.sp)
    /** `type-4xl`: the whole 36px style in one class (Inter 400, line height 2.5rem). Same size as `text-4xl`. */
    val type4xl = TextStyle(fontSize = 36.sp, lineHeight = 40.sp, fontWeight = FontWeight(400), letterSpacing = -0.9008.sp)
    /** `type-5xl`: the whole 48px style in one class (Inter 400, line height 1). Same size as `text-5xl`. */
    val type5xl = TextStyle(fontSize = 48.sp, lineHeight = 48.sp, fontWeight = FontWeight(400), letterSpacing = -1.2.sp)
    /** `type-6xl`: the whole 60px style in one class (Inter 400, line height 1). Same size as `text-6xl`. */
    val type6xl = TextStyle(fontSize = 60.sp, lineHeight = 60.sp, fontWeight = FontWeight(400), letterSpacing = -3.sp)
    /** `type-7xl`: the whole 72px style in one class (Inter 400, line height 1). Same size as `text-7xl`. */
    val type7xl = TextStyle(fontSize = 72.sp, lineHeight = 72.sp, fontWeight = FontWeight(400), letterSpacing = -3.6.sp)
    /** `type-8xl`: the whole 96px style in one class (Inter 400, line height 1). Same size as `text-8xl`. */
    val type8xl = TextStyle(fontSize = 96.sp, lineHeight = 96.sp, fontWeight = FontWeight(400), letterSpacing = -4.8.sp)
    /** `type-9xl`: the whole 128px style in one class (Inter 400, line height 1). Same size as `text-9xl`. */
    val type9xl = TextStyle(fontSize = 128.sp, lineHeight = 128.sp, fontWeight = FontWeight(400), letterSpacing = -6.4.sp)
    /** `type-display`: hero numbers and landing headlines (36px, bold, tracked tight). Pages only: no component uses it. */
    val typeDisplay = TextStyle(fontSize = 36.sp, lineHeight = 40.sp, fontWeight = FontWeight(700), letterSpacing = -0.9008.sp)
    /** `type-title-1`: a page title. What a level 1 `Heading` renders. Pages only. */
    val typeTitle1 = TextStyle(fontSize = 30.sp, lineHeight = 36.sp, fontWeight = FontWeight(600), letterSpacing = -0.7504.sp)
    /** `type-title-2`: a section title. What a level 2 `Heading` renders. Pages only. */
    val typeTitle2 = TextStyle(fontSize = 24.sp, lineHeight = 32.sp, fontWeight = FontWeight(600), letterSpacing = -0.6.sp)
    /** `type-title-3`: Dialog, Drawer and Sheet titles. What a level 3 `Heading` renders. */
    val typeTitle3 = TextStyle(fontSize = 18.sp, lineHeight = 28.sp, fontWeight = FontWeight(600), letterSpacing = 0.sp)
    /** `type-title-4`: Card, Popover, Accordion and EmptyState titles, a small section heading. What a level 4 `Heading` renders. In reading text, headings above `type-body-large` use `type-title-3` or `type-title-2` instead. */
    val typeTitle4 = TextStyle(fontSize = 16.sp, lineHeight = 24.sp, fontWeight = FontWeight(600), letterSpacing = 0.sp)
    /** `type-headline`: a row title or a label that leads, at the size of `type-body`. */
    val typeHeadline = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight(600), letterSpacing = 0.sp)
    /** `type-body`: UI text: controls, table cells, menus, descriptions. */
    val typeBody = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight(400), letterSpacing = 0.sp)
    /** `type-body-large`: reading text: articles, long descriptions, docs paragraphs. */
    val typeBodyLarge = TextStyle(fontSize = 16.sp, lineHeight = 26.sp, fontWeight = FontWeight(400), letterSpacing = 0.sp)
    /** `type-label`: a form label (Field), table headers, tabs. */
    val typeLabel = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight(500), letterSpacing = 0.sp)
    /** `type-caption`: hints, timestamps, help and meta text, and small labels. Regular; add `font-medium` or `font-semibold` for a label. */
    val typeCaption = TextStyle(fontSize = 12.sp, lineHeight = 16.sp, fontWeight = FontWeight(400), letterSpacing = 0.sp)
    /** `type-overline`: an eyebrow above a title. Uppercase and tracked widest. */
    val typeOverline = TextStyle(fontSize = 12.sp, lineHeight = 16.sp, fontWeight = FontWeight(600), letterSpacing = 1.2.sp)
    /** `type-code`: inline code and code blocks, in `font-mono`. */
    val typeCode = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight(400), letterSpacing = 0.sp)
}
