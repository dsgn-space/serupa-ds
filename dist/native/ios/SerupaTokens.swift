// Serupa 21.1.0: design tokens for native apps, generated from design-tokens/ (tools/build/native-tokens.mjs). Don't edit.

import SwiftUI

/// Sizes in points (a rem is 16), durations in seconds, opacities from 0 to 1.
public enum SerupaTokens {
    /** `0` (`p-0`, `m-0`, `gap-0`…): 0px. */
    public static let spacing0: CGFloat = 0
    /** `px` (`p-px`, `m-px`, `gap-px`…): 1px. */
    public static let spacingPx: CGFloat = 1
    /** `0.5` (`p-0.5`, `m-0.5`, `gap-0.5`…): 2px. */
    public static let spacing0_5: CGFloat = 2
    /** `1` (`p-1`, `m-1`, `gap-1`…): 4px. Icon-to-label gaps. */
    public static let spacing1: CGFloat = 4
    /** `1.5` (`p-1.5`, `m-1.5`, `gap-1.5`…): 6px. */
    public static let spacing1_5: CGFloat = 6
    /** `2` (`p-2`, `m-2`, `gap-2`…): 8px. Tight gaps inside controls. */
    public static let spacing2: CGFloat = 8
    /** `2.5` (`p-2.5`, `m-2.5`, `gap-2.5`…): 10px. */
    public static let spacing2_5: CGFloat = 10
    /** `3` (`p-3`, `m-3`, `gap-3`…): 12px. */
    public static let spacing3: CGFloat = 12
    /** `3.5` (`p-3.5`, `m-3.5`, `gap-3.5`…): 14px. */
    public static let spacing3_5: CGFloat = 14
    /** `4` (`p-4`, `m-4`, `gap-4`…): 16px. Default padding and gaps. */
    public static let spacing4: CGFloat = 16
    /** `5` (`p-5`, `m-5`, `gap-5`…): 20px. */
    public static let spacing5: CGFloat = 20
    /** `6` (`p-6`, `m-6`, `gap-6`…): 24px. Dialog and drawer padding. */
    public static let spacing6: CGFloat = 24
    /** `7` (`p-7`, `m-7`, `gap-7`…): 28px. */
    public static let spacing7: CGFloat = 28
    /** `8` (`p-8`, `m-8`, `gap-8`…): 32px. Gaps between groups. */
    public static let spacing8: CGFloat = 32
    /** `9` (`p-9`, `m-9`, `gap-9`…): 36px. */
    public static let spacing9: CGFloat = 36
    /** `10` (`p-10`, `m-10`, `gap-10`…): 40px. */
    public static let spacing10: CGFloat = 40
    /** `11` (`p-11`, `m-11`, `gap-11`…): 44px. */
    public static let spacing11: CGFloat = 44
    /** `12` (`p-12`, `m-12`, `gap-12`…): 48px. Section spacing. */
    public static let spacing12: CGFloat = 48
    /** `14` (`p-14`, `m-14`, `gap-14`…): 56px. */
    public static let spacing14: CGFloat = 56
    /** `16` (`p-16`, `m-16`, `gap-16`…): 64px. Large section spacing. */
    public static let spacing16: CGFloat = 64
    /** `20` (`p-20`, `m-20`, `gap-20`…): 80px. */
    public static let spacing20: CGFloat = 80
    /** `24` (`p-24`, `m-24`, `gap-24`…): 96px. */
    public static let spacing24: CGFloat = 96
    /** `28` (`p-28`, `m-28`, `gap-28`…): 112px. */
    public static let spacing28: CGFloat = 112
    /** `32` (`p-32`, `m-32`, `gap-32`…): 128px. */
    public static let spacing32: CGFloat = 128
    /** `36` (`p-36`, `m-36`, `gap-36`…): 144px. */
    public static let spacing36: CGFloat = 144
    /** `40` (`p-40`, `m-40`, `gap-40`…): 160px. */
    public static let spacing40: CGFloat = 160
    /** `44` (`p-44`, `m-44`, `gap-44`…): 176px. */
    public static let spacing44: CGFloat = 176
    /** `48` (`p-48`, `m-48`, `gap-48`…): 192px. */
    public static let spacing48: CGFloat = 192
    /** `52` (`p-52`, `m-52`, `gap-52`…): 208px. */
    public static let spacing52: CGFloat = 208
    /** `56` (`p-56`, `m-56`, `gap-56`…): 224px. */
    public static let spacing56: CGFloat = 224
    /** `60` (`p-60`, `m-60`, `gap-60`…): 240px. */
    public static let spacing60: CGFloat = 240
    /** `64` (`p-64`, `m-64`, `gap-64`…): 256px. */
    public static let spacing64: CGFloat = 256
    /** `72` (`p-72`, `m-72`, `gap-72`…): 288px. */
    public static let spacing72: CGFloat = 288
    /** `80` (`p-80`, `m-80`, `gap-80`…): 320px. */
    public static let spacing80: CGFloat = 320
    /** `96` (`p-96`, `m-96`, `gap-96`…): 384px. */
    public static let spacing96: CGFloat = 384
    /** Between an icon and its label, or a mark and its text. 4px. */
    public static let spaceInline: CGFloat = 4
    /** Between the parts of one control, or items that belong together: a field's label and input, buttons in a group. 8px. */
    public static let spaceRelated: CGFloat = 8
    /** The default padding and gap: inside a popover, between fields of a form. Popover, HoverCard, Tour and Accordion read it for their padding. 16px; 12px in the compact density. */
    public static let spaceContent: CGFloat = 16
    /** The padding of a card at its default size (Card padding md). 20px; 12px in the compact density. */
    public static let spaceCard: CGFloat = 20
    /** The block padding of a row in a table or a list (Table, List). 12px; 6px in the compact density. */
    public static let spaceRow: CGFloat = 12
    /** The block padding of a denser row: a data grid's cell, a small table's row, a sidebar's item. 8px; 4px in the compact density. */
    public static let spaceItem: CGFloat = 8
    /** The padding of a dialog, a drawer or a large card (Card padding lg), which read it for theirs. 24px; 16px in the compact density. */
    public static let spaceSurface: CGFloat = 24
    /** Between the sections of a long-form or marketing page. 32px. */
    public static let spaceSection: CGFloat = 32
    /** On an app screen: between the page header, the sections and the cards. 24px. */
    public static let spacePage: CGFloat = 24
    /** On a long-form or marketing page: after the page header and between bands. 64px. */
    public static let spaceBand: CGFloat = 64
    /** `rounded-none`: Square corners. */
    public static let roundedNone: CGFloat = 0
    /** `rounded-xs`: 2px. Tags, small chips, focus outlines. */
    public static let roundedXs: CGFloat = 2
    /** `rounded-sm`: 4px. Inputs, small buttons, checkboxes. */
    public static let roundedSm: CGFloat = 4
    /** `rounded-md`: 6px. Buttons, inputs (Button uses it). */
    public static let roundedMd: CGFloat = 6
    /** `rounded-lg`: 8px. Cards, menus, popovers. */
    public static let roundedLg: CGFloat = 8
    /** `rounded-xl`: 12px. Large cards, panels. */
    public static let roundedXl: CGFloat = 12
    /** `rounded-2xl`: 16px. Modals, feature cards. */
    public static let rounded2xl: CGFloat = 16
    /** `rounded-3xl`: 24px. Hero blocks, large surfaces. */
    public static let rounded3xl: CGFloat = 24
    /** `rounded-4xl`: 32px. Very large surfaces, marketing blocks. */
    public static let rounded4xl: CGFloat = 32
    /** `rounded-full`: Pills and circles: avatars, badges, toggles. */
    public static let roundedFull: CGFloat = 9999
    /** A small part inside or beside a control: a checkbox, a key, a clear or stepper button, the indicator of a segmented control, the focus ring of a link in text, inline code. 4px. */
    public static let radiusInner: CGFloat = 4
    /** A control or an item people press or type in: buttons, inputs, selects, tabs, badges, tooltips, and the items of a menu, list box, sidebar or tree. 6px. */
    public static let radiusControl: CGFloat = 6
    /** A surface that holds content or floats over the page: alerts, tables, lists, accordions, drop zones, and menus, popovers, list boxes and toasts. 8px. */
    public static let radiusSurface: CGFloat = 8
    /** A large container: cards, dialogs, drawers and carousels. 12px. */
    public static let radiusContainer: CGFloat = 12
    /** A pill or a circle: tracks and thumbs, steps, round buttons and swatches. */
    public static let radiusPill: CGFloat = 9999
    /** `border-0`. */
    public static let borderWidth0: CGFloat = 0
    /** `border-1` (`border`): the default hairline. */
    public static let borderWidth1: CGFloat = 1
    /** `border-2`. Focus and selected states. */
    public static let borderWidth2: CGFloat = 2
    /** `border-4`. */
    public static let borderWidth4: CGFloat = 4
    /** `border-8`. */
    public static let borderWidth8: CGFloat = 8
    /** `outline-0`. */
    public static let outlineWidth0: CGFloat = 0
    /** `outline-1` (`outline`). */
    public static let outlineWidth1: CGFloat = 1
    /** `outline-2`. Focus outlines. */
    public static let outlineWidth2: CGFloat = 2
    /** `outline-4`. */
    public static let outlineWidth4: CGFloat = 4
    /** `outline-8`. */
    public static let outlineWidth8: CGFloat = 8
    /** `outline-offset-0`. */
    public static let outlineOffset0: CGFloat = 0
    /** `outline-offset-1`. */
    public static let outlineOffset1: CGFloat = 1
    /** `outline-offset-2`. Gap between an element and its focus outline. */
    public static let outlineOffset2: CGFloat = 2
    /** `outline-offset-4`. */
    public static let outlineOffset4: CGFloat = 4
    /** `outline-offset-8`. */
    public static let outlineOffset8: CGFloat = 8
    /** The focus ring's width: `outline: var(--focus-ring-width) solid var(--fg-accent)`. Every component's focus ring uses it. A third thicker (3px) with more contrast. */
    public static let focusRingWidth: CGFloat = 2
    /** The width of the bar at the start of a current, selected or highlighted item, colored by the component's indicator token (`fg` by default): Sidebar's current page, Navbar's current link, the selected row of List, TreeView and Table, and the highlighted option of Menu, Select, Combobox and the other lists. 0 by default, so no bar is drawn and the fill alone marks the item, whatever fill it has (hovered, pressed or a component's own). 2px with more contrast (`data-contrast="more"` or the system setting), where the bar is `fg`-dark. */
    public static let highlightIndicatorWidth: CGFloat = 0
    /** The transparent gap between an element and its focus ring (`outline-offset`). Inset rings, where an outline would be clipped, use 0. */
    public static let focusRingOffset: CGFloat = 2
    /** 256px, used by `w-3xs`, `min-w-3xs`, `max-w-3xs`, `inline-3xs`, `min-inline-3xs`, `max-inline-3xs`. Narrow popovers, sidebars. */
    public static let container3xs: CGFloat = 256
    /** 288px, used by `w-2xs`, `min-w-2xs`, `max-w-2xs`, `inline-2xs`, `min-inline-2xs`, `max-inline-2xs`. Sidebars, filter panels. */
    public static let container2xs: CGFloat = 288
    /** 320px, used by `w-xs`, `min-w-xs`, `max-w-xs`, `inline-xs`, `min-inline-xs`, `max-inline-xs`. Small dialogs, popover cards. */
    public static let containerXs: CGFloat = 320
    /** 384px, used by `w-sm`, `min-w-sm`, `max-w-sm`, `inline-sm`, `min-inline-sm`, `max-inline-sm`. Sign-in forms, narrow dialogs. */
    public static let containerSm: CGFloat = 384
    /** 448px, used by `w-md`, `min-w-md`, `max-w-md`, `inline-md`, `min-inline-md`, `max-inline-md`. Standard dialogs. */
    public static let containerMd: CGFloat = 448
    /** 512px, used by `w-lg`, `min-w-lg`, `max-w-lg`, `inline-lg`, `min-inline-lg`, `max-inline-lg`. Wide dialogs, forms. */
    public static let containerLg: CGFloat = 512
    /** 576px, used by `w-xl`, `min-w-xl`, `max-w-xl`, `inline-xl`, `min-inline-xl`, `max-inline-xl`. Side panels, form pages. */
    public static let containerXl: CGFloat = 576
    /** 672px, used by `w-2xl`, `min-w-2xl`, `max-w-2xl`, `inline-2xl`, `min-inline-2xl`, `max-inline-2xl`. Settings pages, long forms. */
    public static let container2xl: CGFloat = 672
    /** 768px, used by `w-3xl`, `min-w-3xl`, `max-w-3xl`, `inline-3xl`, `min-inline-3xl`, `max-inline-3xl`. Article and document bodies with images. */
    public static let container3xl: CGFloat = 768
    /** 896px, used by `w-4xl`, `min-w-4xl`, `max-w-4xl`, `inline-4xl`, `min-inline-4xl`, `max-inline-4xl`. Content pages. */
    public static let container4xl: CGFloat = 896
    /** 1024px, used by `w-5xl`, `min-w-5xl`, `max-w-5xl`, `inline-5xl`, `min-inline-5xl`, `max-inline-5xl`. Dashboards with a sidebar. */
    public static let container5xl: CGFloat = 1024
    /** 1152px, used by `w-6xl`, `min-w-6xl`, `max-w-6xl`, `inline-6xl`, `min-inline-6xl`, `max-inline-6xl`. Wide app layouts. */
    public static let container6xl: CGFloat = 1152
    /** 1280px, used by `w-7xl`, `min-w-7xl`, `max-w-7xl`, `inline-7xl`, `min-inline-7xl`, `max-inline-7xl`. Marketing and full app shells. */
    public static let container7xl: CGFloat = 1280
    /** 14px. Icons in `sm` buttons and next to `text-xs`: `<Icon size="xs">`. */
    public static let iconSizeXs: CGFloat = 14
    /** 16px. Icons in `md` buttons and next to `text-sm`: `<Icon size="sm">`. */
    public static let iconSizeSm: CGFloat = 16
    /** 20px. Icons in `lg` buttons, list rows and inputs, and next to `text-base`: `<Icon size="md">`. */
    public static let iconSizeMd: CGFloat = 20
    /** 24px, the Icon default: toolbars, navigation, icons on their own: `<Icon size="lg">`. */
    public static let iconSizeLg: CGFloat = 24
    /** 40px. Empty states and illustrations: `<Icon size="xl">`. */
    public static let iconSizeXl: CGFloat = 40
    /** One pixel: hairlines. */
    public static let sizingPx: CGFloat = 1
    /** Height of small controls (24px): `sm` buttons, compact inputs. The WCAG 2.2 AA minimum target size. */
    public static let controlHeightSm: CGFloat = 24
    /** Height of default controls (32px): buttons, inputs and selects line up at this height. */
    public static let controlHeightMd: CGFloat = 32
    /** Height of large controls (44px), the comfortable touch target (WCAG 2.5.5). */
    public static let controlHeightLg: CGFloat = 44
    /** Instant: no transition. */
    public static let duration0: TimeInterval = 0
    /** Micro feedback: checkbox ticks, toggles. */
    public static let duration75: TimeInterval = 0.075
    /** Presses and small exits: a button held down, a tooltip leaving. */
    public static let duration100: TimeInterval = 0.1
    /** Default: hover and focus colors, and small surfaces entering (tooltips, popovers, menus, date pickers). */
    public static let duration150: TimeInterval = 0.15
    /** Medium surfaces entering: dialogs and toasts. */
    public static let duration200: TimeInterval = 0.2
    /** Large surfaces entering: drawers and sheets. */
    public static let duration300: TimeInterval = 0.3
    /** Large surfaces or page-level changes. */
    public static let duration500: TimeInterval = 0.5
    /** Slow, deliberate emphasis. Use rarely. */
    public static let duration700: TimeInterval = 0.7
    /** Decorative or attention animations only. */
    public static let duration1000: TimeInterval = 1
    /** Long loops (1.2s). Decorative only. */
    public static let duration1200: TimeInterval = 1.2
    /** No wait: `delay-0` cancels a delay set elsewhere. */
    public static let delay0: TimeInterval = 0
    /** One step of a stagger: the gap between list items arriving (`motion-stagger`). */
    public static let delay50: TimeInterval = 0.05
    /** A short offset between items that start one after another (75ms). */
    public static let delay75: TimeInterval = 0.075
    /** Short: a tooltip waits this long to close once the pointer leaves it. */
    public static let delay100: TimeInterval = 0.1
    /** The gap between the dots Loader's dots (`--loader-dots-stagger`). */
    public static let delay150: TimeInterval = 0.15
    /** An offset between items that start one after another. */
    public static let delay200: TimeInterval = 0.2
    /** A loading indicator waits this long before it shows, so a quick wait doesn't flash one. */
    public static let delay300: TimeInterval = 0.3
    /** A HoverCard waits this long before it opens; a loading indicator, once shown, stays at least this long. */
    public static let delay500: TimeInterval = 0.5
    /** An offset between items that start one after another. */
    public static let delay700: TimeInterval = 0.7
    /** An offset between items that start one after another; the longest wait (1s). */
    public static let delay1000: TimeInterval = 1
    /** A press: a control answering while it's held down (Button scales down). */
    public static let motionPress: TimeInterval = 0.1
    /** A press let go: the control springing back to its size with `ease-spring`. Longer than the press, because a spring spends its end settling; it is back in place in about a third of this. */
    public static let motionRelease: TimeInterval = 0.3
    /** Hover and focus changes: colors, borders and shadows on a control that stays put. */
    public static let motionHover: TimeInterval = 0.15
    /** A small surface appearing: tooltips, popovers, menus, date pickers. */
    public static let motionEnterSm: TimeInterval = 0.15
    /** A medium surface appearing: dialogs and toasts. */
    public static let motionEnterMd: TimeInterval = 0.2
    /** A large surface appearing: drawers and sheets. */
    public static let motionEnterLg: TimeInterval = 0.3
    /** A small surface leaving. An exit takes about two thirds of its enter, so what was closed gets out of the way. */
    public static let motionExitSm: TimeInterval = 0.1
    /** A medium surface leaving: dialogs and toasts. */
    public static let motionExitMd: TimeInterval = 0.15
    /** A large surface leaving: drawers and sheets. */
    public static let motionExitLg: TimeInterval = 0.2
    /** A small part changing in place: a chevron turning, a slider thumb growing, a dot widening, a row gliding to its place. */
    public static let motionChangeSm: TimeInterval = 0.15
    /** A panel opening or collapsing in place, or an indicator sliding to the selected option: Accordion, Sidebar, SegmentedControl, Tabs. */
    public static let motionChangeMd: TimeInterval = 0.2
    /** Something travelling far on screen: a progress or meter fill moving to its value, a carousel slide. */
    public static let motionChangeLg: TimeInterval = 0.3
    /** One turn of a spinner, the one spinner speed: Loader's ring (and so Button, Badge and SearchInput), Switch and the circular Progress while they load. Under reduced motion they stand still and breathe over twice this. */
    public static let motionLoopSpinner: TimeInterval = 0.7
    /** One pass of a loading placeholder's pulse: Image while it loads. */
    public static let motionLoopPlaceholder: TimeInterval = 1
    /** One blink of a text caret: PinInput. */
    public static let motionLoopBlink: TimeInterval = 1
    /** One pass of an indeterminate progress bar. */
    public static let motionLoopProgress: TimeInterval = 1.2
    /** The gap between items of a group arriving one after another, for a group seen now and then (a page's cards, a first list of results), never one opened over and over (menu items, toasts). Each item waits its index times this. */
    public static let motionStagger: TimeInterval = 0.05
    /** The longest any item of a staggered group waits, so a long list still arrives within a moment: items past the sixth arrive together. */
    public static let motionStaggerLimit: TimeInterval = 0.3
    /** The offset between the steps of one entrance, so they read as a sequence: a dialog or drawer’s backdrop starts, then its panel. Exits don’t sequence; everything leaves together. */
    public static let motionSequence: TimeInterval = 0.05
    /** `text-xs` font size (12px). */
    public static let textXs: CGFloat = 12
    /** `text-sm` font size (14px). */
    public static let textSm: CGFloat = 14
    /** `text-base` font size (16px). */
    public static let textBase: CGFloat = 16
    /** `text-lg` font size (18px). */
    public static let textLg: CGFloat = 18
    /** `text-xl` font size (20px). */
    public static let textXl: CGFloat = 20
    /** `text-2xl` font size (24px). */
    public static let text2xl: CGFloat = 24
    /** `text-3xl` font size (30px). */
    public static let text3xl: CGFloat = 30
    /** `text-4xl` font size (36px). */
    public static let text4xl: CGFloat = 36
    /** `text-5xl` font size (48px). */
    public static let text5xl: CGFloat = 48
    /** `text-6xl` font size (60px). */
    public static let text6xl: CGFloat = 60
    /** `text-7xl` font size (72px). */
    public static let text7xl: CGFloat = 72
    /** `text-8xl` font size (96px). */
    public static let text8xl: CGFloat = 96
    /** `text-9xl` font size (128px). */
    public static let text9xl: CGFloat = 128
    /** The line height that goes with `text-xs`. */
    public static let textXsLineHeight: CGFloat = 16
    /** The line height that goes with `text-sm`. */
    public static let textSmLineHeight: CGFloat = 20
    /** The line height that goes with `text-base`. */
    public static let textBaseLineHeight: CGFloat = 24
    /** The line height that goes with `text-lg`. */
    public static let textLgLineHeight: CGFloat = 28
    /** The line height that goes with `text-xl`. */
    public static let textXlLineHeight: CGFloat = 28
    /** The line height that goes with `text-2xl`. */
    public static let text2xlLineHeight: CGFloat = 32
    /** The line height that goes with `text-3xl`. */
    public static let text3xlLineHeight: CGFloat = 36
    /** The line height that goes with `text-4xl`. */
    public static let text4xlLineHeight: CGFloat = 40
}

/// Every color of the palette, the same in every theme.
public enum SerupaPalette {
    /** Pure white. */
    public static let white = Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1)
    /** Pure black. */
    public static let black = Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.1:1). */
    public static let slate50 = Color(.sRGB, red: 0.9725, green: 0.9804, blue: 0.9882, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.2:1). */
    public static let slate100 = Color(.sRGB, red: 0.9451, green: 0.9608, blue: 0.9765, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.0:1). */
    public static let slate200 = Color(.sRGB, red: 0.8863, green: 0.9098, blue: 0.9412, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 14.1:1). */
    public static let slate300 = Color(.sRGB, red: 0.7961, green: 0.8353, blue: 0.8824, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 8.2:1). */
    public static let slate400 = Color(.sRGB, red: 0.5804, green: 0.6392, blue: 0.7216, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.8:1). */
    public static let slate500 = Color(.sRGB, red: 0.3922, green: 0.4549, blue: 0.5451, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (7.6:1). */
    public static let slate600 = Color(.sRGB, red: 0.2784, green: 0.3333, blue: 0.4118, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (10.4:1). */
    public static let slate700 = Color(.sRGB, red: 0.2, green: 0.2549, blue: 0.3333, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (14.6:1). */
    public static let slate800 = Color(.sRGB, red: 0.1176, green: 0.1608, blue: 0.2314, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (17.9:1). */
    public static let slate900 = Color(.sRGB, red: 0.0588, green: 0.0902, blue: 0.1647, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (20.2:1). */
    public static let slate950 = Color(.sRGB, red: 0.0078, green: 0.0235, blue: 0.0902, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.1:1). */
    public static let zinc50 = Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.1:1). */
    public static let zinc100 = Color(.sRGB, red: 0.9569, green: 0.9569, blue: 0.9608, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 16.6:1). */
    public static let zinc200 = Color(.sRGB, red: 0.8941, green: 0.8941, blue: 0.9059, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 14.2:1). */
    public static let zinc300 = Color(.sRGB, red: 0.8314, green: 0.8314, blue: 0.8471, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 8.2:1). */
    public static let zinc400 = Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.8:1). */
    public static let zinc500 = Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (7.7:1). */
    public static let zinc600 = Color(.sRGB, red: 0.3216, green: 0.3216, blue: 0.3569, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (10.4:1). */
    public static let zinc700 = Color(.sRGB, red: 0.2471, green: 0.2471, blue: 0.2745, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (14.9:1). */
    public static let zinc800 = Color(.sRGB, red: 0.1529, green: 0.1529, blue: 0.1647, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (17.7:1). */
    public static let zinc900 = Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (19.9:1). */
    public static let zinc950 = Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.2:1). */
    public static let red50 = Color(.sRGB, red: 0.9961, green: 0.949, blue: 0.949, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.2:1). */
    public static let red100 = Color(.sRGB, red: 0.9961, green: 0.8863, blue: 0.8863, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 14.5:1). */
    public static let red200 = Color(.sRGB, red: 0.9961, green: 0.7922, blue: 0.7922, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.1:1). */
    public static let red300 = Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.6:1). */
    public static let red400 = Color(.sRGB, red: 0.9725, green: 0.4431, blue: 0.4431, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.8:1); black 5.6:1. */
    public static let red500 = Color(.sRGB, red: 0.9373, green: 0.2667, blue: 0.2667, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.8:1). */
    public static let red600 = Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (6.5:1). */
    public static let red700 = Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (8.3:1). */
    public static let red800 = Color(.sRGB, red: 0.6, green: 0.1059, blue: 0.1059, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (10.0:1). */
    public static let red900 = Color(.sRGB, red: 0.498, green: 0.1137, blue: 0.1137, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (16.1:1). */
    public static let red950 = Color(.sRGB, red: 0.2706, green: 0.0392, blue: 0.0392, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.8:1). */
    public static let orange50 = Color(.sRGB, red: 1, green: 0.9686, blue: 0.9294, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.3:1). */
    public static let orange100 = Color(.sRGB, red: 1, green: 0.9294, blue: 0.8353, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.5:1). */
    public static let orange200 = Color(.sRGB, red: 0.9961, green: 0.8431, blue: 0.6667, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 12.5:1). */
    public static let orange300 = Color(.sRGB, red: 0.9922, green: 0.7294, blue: 0.4549, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 9.3:1). */
    public static let orange400 = Color(.sRGB, red: 0.9843, green: 0.5725, blue: 0.2353, opacity: 1)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 7.5:1). */
    public static let orange500 = Color(.sRGB, red: 0.9765, green: 0.451, blue: 0.0863, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.6:1); black 5.9:1. */
    public static let orange600 = Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (5.2:1). */
    public static let orange700 = Color(.sRGB, red: 0.7608, green: 0.2549, blue: 0.0471, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.3:1). */
    public static let orange800 = Color(.sRGB, red: 0.6039, green: 0.2039, blue: 0.0706, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.4:1). */
    public static let orange900 = Color(.sRGB, red: 0.4863, green: 0.1765, blue: 0.0706, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (15.7:1). */
    public static let orange950 = Color(.sRGB, red: 0.2627, green: 0.0784, blue: 0.0275, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.3:1). */
    public static let amber50 = Color(.sRGB, red: 1, green: 0.9843, blue: 0.9216, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.9:1). */
    public static let amber100 = Color(.sRGB, red: 0.9961, green: 0.9529, blue: 0.7804, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 16.9:1). */
    public static let amber200 = Color(.sRGB, red: 0.9922, green: 0.902, blue: 0.5412, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 14.6:1). */
    public static let amber300 = Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 12.6:1). */
    public static let amber400 = Color(.sRGB, red: 0.9843, green: 0.749, blue: 0.1412, opacity: 1)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 9.8:1). */
    public static let amber500 = Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.2:1); black 6.6:1. */
    public static let amber600 = Color(.sRGB, red: 0.851, green: 0.4667, blue: 0.0235, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (5.0:1). */
    public static let amber700 = Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.1:1). */
    public static let amber800 = Color(.sRGB, red: 0.5725, green: 0.251, blue: 0.0549, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.1:1). */
    public static let amber900 = Color(.sRGB, red: 0.4706, green: 0.2078, blue: 0.0588, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (15.0:1). */
    public static let amber950 = Color(.sRGB, red: 0.2706, green: 0.102, blue: 0.0118, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.3:1). */
    public static let yellow50 = Color(.sRGB, red: 0.9961, green: 0.9882, blue: 0.9098, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.6:1). */
    public static let yellow100 = Color(.sRGB, red: 0.9961, green: 0.9765, blue: 0.7647, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.0:1). */
    public static let yellow200 = Color(.sRGB, red: 0.9961, green: 0.9412, blue: 0.5412, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 15.9:1). */
    public static let yellow300 = Color(.sRGB, red: 0.9922, green: 0.8784, blue: 0.2784, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 13.7:1). */
    public static let yellow400 = Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 11.0:1). */
    public static let yellow500 = Color(.sRGB, red: 0.9176, green: 0.702, blue: 0.0314, opacity: 1)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 7.1:1). */
    public static let yellow600 = Color(.sRGB, red: 0.7922, green: 0.5412, blue: 0.0157, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (4.9:1). */
    public static let yellow700 = Color(.sRGB, red: 0.6314, green: 0.3843, blue: 0.0275, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (6.9:1). */
    public static let yellow800 = Color(.sRGB, red: 0.5216, green: 0.302, blue: 0.0549, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (8.7:1). */
    public static let yellow900 = Color(.sRGB, red: 0.4431, green: 0.2471, blue: 0.0706, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (14.6:1). */
    public static let yellow950 = Color(.sRGB, red: 0.2588, green: 0.1255, blue: 0.0235, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.3:1). */
    public static let lime50 = Color(.sRGB, red: 0.9686, green: 0.9961, blue: 0.9059, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.4:1). */
    public static let lime100 = Color(.sRGB, red: 0.9255, green: 0.9882, blue: 0.7961, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.0:1). */
    public static let lime200 = Color(.sRGB, red: 0.851, green: 0.9765, blue: 0.6157, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 16.1:1). */
    public static let lime300 = Color(.sRGB, red: 0.7451, green: 0.949, blue: 0.3922, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 13.9:1). */
    public static let lime400 = Color(.sRGB, red: 0.6392, green: 0.902, blue: 0.2078, opacity: 1)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 10.6:1). */
    public static let lime500 = Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.1:1); black 6.8:1. */
    public static let lime600 = Color(.sRGB, red: 0.3961, green: 0.6392, blue: 0.051, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (5.0:1). */
    public static let lime700 = Color(.sRGB, red: 0.302, green: 0.4863, blue: 0.0588, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.1:1). */
    public static let lime800 = Color(.sRGB, red: 0.2471, green: 0.3843, blue: 0.0706, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (8.7:1). */
    public static let lime900 = Color(.sRGB, red: 0.2118, green: 0.3255, blue: 0.0784, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (14.6:1). */
    public static let lime950 = Color(.sRGB, red: 0.102, green: 0.1804, blue: 0.0196, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.1:1). */
    public static let green50 = Color(.sRGB, red: 0.9412, green: 0.9922, blue: 0.9569, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.1:1). */
    public static let green100 = Color(.sRGB, red: 0.8627, green: 0.9882, blue: 0.9059, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.3:1). */
    public static let green200 = Color(.sRGB, red: 0.7333, green: 0.9686, blue: 0.8157, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 15.0:1). */
    public static let green300 = Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 12.1:1). */
    public static let green400 = Color(.sRGB, red: 0.2902, green: 0.8706, blue: 0.502, opacity: 1)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 9.2:1). */
    public static let green500 = Color(.sRGB, red: 0.1333, green: 0.7725, blue: 0.3686, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.3:1); black 6.4:1. */
    public static let green600 = Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (5.0:1). */
    public static let green700 = Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.1:1). */
    public static let green800 = Color(.sRGB, red: 0.0863, green: 0.3961, blue: 0.2039, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.1:1). */
    public static let green900 = Color(.sRGB, red: 0.0784, green: 0.3255, blue: 0.1765, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (14.9:1). */
    public static let green950 = Color(.sRGB, red: 0.0196, green: 0.1804, blue: 0.0863, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.9:1). */
    public static let emerald50 = Color(.sRGB, red: 0.9255, green: 0.9922, blue: 0.9608, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.5:1). */
    public static let emerald100 = Color(.sRGB, red: 0.8196, green: 0.9804, blue: 0.898, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 16.4:1). */
    public static let emerald200 = Color(.sRGB, red: 0.6549, green: 0.9529, blue: 0.8157, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 13.8:1). */
    public static let emerald300 = Color(.sRGB, red: 0.4314, green: 0.9059, blue: 0.7176, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 10.9:1). */
    public static let emerald400 = Color(.sRGB, red: 0.2039, green: 0.8275, blue: 0.6, opacity: 1)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 8.3:1). */
    public static let emerald500 = Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.8:1); black 5.6:1. */
    public static let emerald600 = Color(.sRGB, red: 0.0196, green: 0.5882, blue: 0.4118, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (5.5:1). */
    public static let emerald700 = Color(.sRGB, red: 0.0157, green: 0.4706, blue: 0.3412, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.7:1). */
    public static let emerald800 = Color(.sRGB, red: 0.0235, green: 0.3725, blue: 0.2745, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.7:1). */
    public static let emerald900 = Color(.sRGB, red: 0.0235, green: 0.3059, blue: 0.2314, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (15.2:1). */
    public static let emerald950 = Color(.sRGB, red: 0.0078, green: 0.1725, blue: 0.1333, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.1:1). */
    public static let teal50 = Color(.sRGB, red: 0.9412, green: 0.9922, blue: 0.9804, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.6:1). */
    public static let teal100 = Color(.sRGB, red: 0.8, green: 0.9843, blue: 0.9451, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 16.7:1). */
    public static let teal200 = Color(.sRGB, red: 0.6, green: 0.9647, blue: 0.8941, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 14.2:1). */
    public static let teal300 = Color(.sRGB, red: 0.3686, green: 0.9176, blue: 0.8314, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.3:1). */
    public static let teal400 = Color(.sRGB, red: 0.1765, green: 0.8314, blue: 0.749, opacity: 1)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 8.4:1). */
    public static let teal500 = Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.7:1); black 5.6:1. */
    public static let teal600 = Color(.sRGB, red: 0.051, green: 0.5804, blue: 0.5333, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (5.5:1). */
    public static let teal700 = Color(.sRGB, red: 0.0588, green: 0.4627, blue: 0.4314, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.6:1). */
    public static let teal800 = Color(.sRGB, red: 0.0667, green: 0.3686, blue: 0.349, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.5:1). */
    public static let teal900 = Color(.sRGB, red: 0.0745, green: 0.3059, blue: 0.2902, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (14.5:1). */
    public static let teal950 = Color(.sRGB, red: 0.0157, green: 0.1843, blue: 0.1804, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 20.2:1). */
    public static let cyan50 = Color(.sRGB, red: 0.9255, green: 0.9961, blue: 1, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.8:1). */
    public static let cyan100 = Color(.sRGB, red: 0.8118, green: 0.9804, blue: 0.9961, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 16.8:1). */
    public static let cyan200 = Color(.sRGB, red: 0.6471, green: 0.9529, blue: 0.9882, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 14.5:1). */
    public static let cyan300 = Color(.sRGB, red: 0.4039, green: 0.9098, blue: 0.9765, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.6:1). */
    public static let cyan400 = Color(.sRGB, red: 0.1333, green: 0.8275, blue: 0.9333, opacity: 1)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 8.6:1). */
    public static let cyan500 = Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.7:1); black 5.7:1. */
    public static let cyan600 = Color(.sRGB, red: 0.0314, green: 0.5686, blue: 0.698, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (5.4:1). */
    public static let cyan700 = Color(.sRGB, red: 0.0549, green: 0.4549, blue: 0.5647, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.3:1). */
    public static let cyan800 = Color(.sRGB, red: 0.0824, green: 0.3686, blue: 0.4588, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.1:1). */
    public static let cyan900 = Color(.sRGB, red: 0.0863, green: 0.3059, blue: 0.3882, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (13.4:1). */
    public static let cyan950 = Color(.sRGB, red: 0.0314, green: 0.2, blue: 0.2667, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.7:1). */
    public static let sky50 = Color(.sRGB, red: 0.9412, green: 0.9765, blue: 1, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.3:1). */
    public static let sky100 = Color(.sRGB, red: 0.8784, green: 0.949, blue: 0.9961, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.8:1). */
    public static let sky200 = Color(.sRGB, red: 0.7294, green: 0.902, blue: 0.9922, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 12.6:1). */
    public static let sky300 = Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 9.8:1). */
    public static let sky400 = Color(.sRGB, red: 0.2196, green: 0.7412, blue: 0.9725, opacity: 1)
    /** Solid fills, buttons, brand accents. Use dark text on it (black 7.6:1). */
    public static let sky500 = Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (4.1:1); black 5.1:1. */
    public static let sky600 = Color(.sRGB, red: 0.0078, green: 0.5176, blue: 0.7804, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (5.9:1). */
    public static let sky700 = Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.6:1). */
    public static let sky800 = Color(.sRGB, red: 0.0275, green: 0.349, blue: 0.5216, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.5:1). */
    public static let sky900 = Color(.sRGB, red: 0.0471, green: 0.2902, blue: 0.4314, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (13.9:1). */
    public static let sky950 = Color(.sRGB, red: 0.0314, green: 0.1843, blue: 0.2863, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.3:1). */
    public static let blue50 = Color(.sRGB, red: 0.9373, green: 0.9647, blue: 1, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.2:1). */
    public static let blue100 = Color(.sRGB, red: 0.8588, green: 0.9176, blue: 0.9961, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 14.8:1). */
    public static let blue200 = Color(.sRGB, red: 0.749, green: 0.8588, blue: 0.9961, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.6:1). */
    public static let blue300 = Color(.sRGB, red: 0.5765, green: 0.7725, blue: 0.9922, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 8.3:1). */
    public static let blue400 = Color(.sRGB, red: 0.3765, green: 0.6471, blue: 0.9804, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.7:1); black 5.7:1. */
    public static let blue500 = Color(.sRGB, red: 0.2314, green: 0.5098, blue: 0.9647, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (5.2:1). */
    public static let blue600 = Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (6.7:1). */
    public static let blue700 = Color(.sRGB, red: 0.1137, green: 0.3059, blue: 0.8471, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (8.7:1). */
    public static let blue800 = Color(.sRGB, red: 0.1176, green: 0.251, blue: 0.6863, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (10.4:1). */
    public static let blue900 = Color(.sRGB, red: 0.1176, green: 0.2275, blue: 0.5412, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (14.7:1). */
    public static let blue950 = Color(.sRGB, red: 0.0902, green: 0.1451, blue: 0.3294, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.8:1). */
    public static let indigo50 = Color(.sRGB, red: 0.9333, green: 0.949, blue: 1, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.0:1). */
    public static let indigo100 = Color(.sRGB, red: 0.8784, green: 0.9059, blue: 1, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 14.1:1). */
    public static let indigo200 = Color(.sRGB, red: 0.7804, green: 0.8235, blue: 0.9961, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 10.5:1). */
    public static let indigo300 = Color(.sRGB, red: 0.6471, green: 0.7059, blue: 0.9882, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.0:1). */
    public static let indigo400 = Color(.sRGB, red: 0.5059, green: 0.549, blue: 0.9725, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (4.5:1); black 4.7:1. */
    public static let indigo500 = Color(.sRGB, red: 0.3882, green: 0.4, blue: 0.9451, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (6.3:1). */
    public static let indigo600 = Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.9:1). */
    public static let indigo700 = Color(.sRGB, red: 0.2627, green: 0.2196, blue: 0.7922, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.9:1). */
    public static let indigo800 = Color(.sRGB, red: 0.2157, green: 0.1882, blue: 0.6392, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (11.4:1). */
    public static let indigo900 = Color(.sRGB, red: 0.1922, green: 0.1804, blue: 0.5059, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (16.0:1). */
    public static let indigo950 = Color(.sRGB, red: 0.1176, green: 0.1059, blue: 0.2941, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.1:1). */
    public static let violet50 = Color(.sRGB, red: 0.9608, green: 0.9529, blue: 1, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.7:1). */
    public static let violet100 = Color(.sRGB, red: 0.9294, green: 0.9137, blue: 0.9961, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.1:1). */
    public static let violet200 = Color(.sRGB, red: 0.8667, green: 0.8392, blue: 0.9961, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.4:1). */
    public static let violet300 = Color(.sRGB, red: 0.7686, green: 0.7098, blue: 0.9922, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.7:1). */
    public static let violet400 = Color(.sRGB, red: 0.6549, green: 0.5451, blue: 0.9804, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (4.2:1); black 5.0:1. */
    public static let violet500 = Color(.sRGB, red: 0.5451, green: 0.3608, blue: 0.9647, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (5.7:1). */
    public static let violet600 = Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.1:1). */
    public static let violet700 = Color(.sRGB, red: 0.4275, green: 0.1569, blue: 0.851, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.0:1). */
    public static let violet800 = Color(.sRGB, red: 0.3569, green: 0.1294, blue: 0.7137, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (11.0:1). */
    public static let violet900 = Color(.sRGB, red: 0.298, green: 0.1137, blue: 0.5843, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (15.2:1). */
    public static let violet950 = Color(.sRGB, red: 0.1804, green: 0.0627, blue: 0.3961, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.6:1). */
    public static let purple50 = Color(.sRGB, red: 0.9804, green: 0.9608, blue: 1, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.8:1). */
    public static let purple100 = Color(.sRGB, red: 0.9529, green: 0.9098, blue: 1, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.4:1). */
    public static let purple200 = Color(.sRGB, red: 0.9137, green: 0.8353, blue: 1, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.9:1). */
    public static let purple300 = Color(.sRGB, red: 0.8471, green: 0.7059, blue: 0.9961, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.9:1). */
    public static let purple400 = Color(.sRGB, red: 0.7529, green: 0.5176, blue: 0.9882, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (4.0:1); black 5.3:1. */
    public static let purple500 = Color(.sRGB, red: 0.6588, green: 0.3333, blue: 0.9686, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (5.4:1). */
    public static let purple600 = Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.0:1). */
    public static let purple700 = Color(.sRGB, red: 0.4941, green: 0.1333, blue: 0.8078, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (8.7:1). */
    public static let purple800 = Color(.sRGB, red: 0.4196, green: 0.1294, blue: 0.6588, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (10.9:1). */
    public static let purple900 = Color(.sRGB, red: 0.3451, green: 0.1098, blue: 0.5294, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (15.0:1). */
    public static let purple950 = Color(.sRGB, red: 0.2314, green: 0.0275, blue: 0.3922, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.6:1). */
    public static let fuchsia50 = Color(.sRGB, red: 0.9922, green: 0.9569, blue: 1, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 18.1:1). */
    public static let fuchsia100 = Color(.sRGB, red: 0.9804, green: 0.9098, blue: 1, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.3:1). */
    public static let fuchsia200 = Color(.sRGB, red: 0.9608, green: 0.8157, blue: 0.9961, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.9:1). */
    public static let fuchsia300 = Color(.sRGB, red: 0.9412, green: 0.6706, blue: 0.9882, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 8.5:1). */
    public static let fuchsia400 = Color(.sRGB, red: 0.9098, green: 0.4745, blue: 0.9765, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.5:1); black 6.1:1. */
    public static let fuchsia500 = Color(.sRGB, red: 0.851, green: 0.2745, blue: 0.9373, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.7:1). */
    public static let fuchsia600 = Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (6.3:1). */
    public static let fuchsia700 = Color(.sRGB, red: 0.6353, green: 0.1098, blue: 0.6863, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (8.2:1). */
    public static let fuchsia800 = Color(.sRGB, red: 0.5255, green: 0.098, blue: 0.5608, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (10.0:1). */
    public static let fuchsia900 = Color(.sRGB, red: 0.4392, green: 0.102, blue: 0.4588, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (14.8:1). */
    public static let fuchsia950 = Color(.sRGB, red: 0.2902, green: 0.0157, blue: 0.3059, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.2:1). */
    public static let pink50 = Color(.sRGB, red: 0.9922, green: 0.949, blue: 0.9725, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.9:1). */
    public static let pink100 = Color(.sRGB, red: 0.9882, green: 0.9059, blue: 0.9529, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 15.2:1). */
    public static let pink200 = Color(.sRGB, red: 0.9843, green: 0.8118, blue: 0.9098, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.6:1). */
    public static let pink300 = Color(.sRGB, red: 0.9765, green: 0.6588, blue: 0.8314, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.9:1). */
    public static let pink400 = Color(.sRGB, red: 0.9569, green: 0.4471, blue: 0.7137, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.5:1); black 6.0:1. */
    public static let pink500 = Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.6:1). */
    public static let pink600 = Color(.sRGB, red: 0.8588, green: 0.1529, blue: 0.4667, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (6.0:1). */
    public static let pink700 = Color(.sRGB, red: 0.7451, green: 0.0941, blue: 0.3647, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (7.9:1). */
    public static let pink800 = Color(.sRGB, red: 0.6157, green: 0.0902, blue: 0.302, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.6:1). */
    public static let pink900 = Color(.sRGB, red: 0.5137, green: 0.0941, blue: 0.2627, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (15.0:1). */
    public static let pink950 = Color(.sRGB, red: 0.3137, green: 0.0275, blue: 0.1412, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 19.1:1). */
    public static let rose50 = Color(.sRGB, red: 1, green: 0.9451, blue: 0.949, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 17.5:1). */
    public static let rose100 = Color(.sRGB, red: 1, green: 0.8941, blue: 0.902, opacity: 1)
    /** Tints, subtle backgrounds. Use dark text on it (black 14.9:1). */
    public static let rose200 = Color(.sRGB, red: 0.9961, green: 0.8039, blue: 0.8275, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 11.1:1). */
    public static let rose300 = Color(.sRGB, red: 0.9922, green: 0.6431, blue: 0.6863, opacity: 1)
    /** Borders, accents, decorative fills. Use dark text on it (black 7.8:1). */
    public static let rose400 = Color(.sRGB, red: 0.9843, green: 0.4431, blue: 0.5216, opacity: 1)
    /** Solid fills, buttons, brand accents. White passes only for large text/icons (3.7:1); black 5.7:1. */
    public static let rose500 = Color(.sRGB, red: 0.9569, green: 0.2471, blue: 0.3686, opacity: 1)
    /** Solid fills, buttons, brand accents. Text: white passes on it (4.7:1). */
    public static let rose600 = Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (6.3:1). */
    public static let rose700 = Color(.sRGB, red: 0.7451, green: 0.0706, blue: 0.2353, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (8.0:1). */
    public static let rose800 = Color(.sRGB, red: 0.6235, green: 0.0706, blue: 0.2235, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (9.6:1). */
    public static let rose900 = Color(.sRGB, red: 0.5333, green: 0.0745, blue: 0.2157, opacity: 1)
    /** Text, dark surfaces. Text: white passes on it (15.6:1). */
    public static let rose950 = Color(.sRGB, red: 0.298, green: 0.0196, blue: 0.098, opacity: 1)
}

/// The alias colors, one set per theme: SerupaColors.amberDark.accent.
public struct SerupaColors {
    /** Alias. Recessed areas inside the page or a surface: wells, filled Cards, sidebars (zinc-50 light, black dark). One step below `bg`. */
    public let bgSunken: Color
    /** Alias. The page (white light, zinc-950 dark). Cards and panels on it are `bg-raised`, recessed areas `bg-sunken`. */
    public let bg: Color
    /** Alias. Cards, panels and bars on the page, and everything that floats: menus, popovers, listboxes, dialogs, drawers and toasts (white light, zinc-900 dark, zinc-800 with more contrast). One step above `bg` in dark, with a border or shadow in light; what floats adds a separator hairline and its shadow. */
    public let bgRaised: Color
    /** Alias. The strongest fill: tracks (Switch, Slider, Progress, Meter), small shapes that must stand out, and the pressed layer. zinc-500 at 16% in light and 52% in dark, over whatever is behind it. */
    public let fill: Color
    /** Alias. The hover layer, and quiet fills: IconTile, Avatar's fallback, a disabled control's background. zinc-500 at 8% in light (about zinc-100 on white) and 28% in dark (about zinc-800 on the page). */
    public let fillSecondary: Color
    /** Alias. A large quiet area one step off what's behind it: Table and DataGrid headers, striped Table rows, the subtle gray Badge. zinc-500 at 4% in light (about zinc-50 on white) and 16% in dark (about zinc-900 on the page). */
    public let fillTertiary: Color
    /** Alias. What sits up off a surface, solid in light: fields, Checkbox and Radio boxes, the secondary Button, SegmentedControl's thumb. White in light; zinc-500 at 16% in dark. */
    public let fillQuaternary: Color
    /** Alias. A dark surface in light, light in dark: Tooltip, the inverse Toast. */
    public let bgInverse: Color
    /** Alias. The dimmed backdrop behind dialogs and drawers (zinc-900 at 50% in light themes, zinc-950 at 70% in dark). */
    public let backdrop: Color
    /** Alias. Body text and headings. */
    public let fg: Color
    /** Alias. Secondary text: descriptions, labels of less importance. */
    public let fgSecondary: Color
    /** Alias. On its way out: Serupa's components no longer use it. Use `fg-secondary` for text a person reads and `fg-tertiary` for placeholders, icons and disabled text. */
    public let fgMuted: Color
    /** Alias. The quietest text: placeholders, empty-state hints, icons, disabled text. zinc-900 at 52% in light and zinc-50 at 44% in dark: 3:1 or more on every surface, below 4.5:1 on purpose. */
    public let fgTertiary: Color
    /** Alias. Text on `bg-inverse`. */
    public let fgInverse: Color
    /** Alias. Success text: messages, the outline Badge's label, icons. */
    public let fgSuccess: Color
    /** Alias. Warning text: messages, the outline Badge's label, icons. */
    public let fgWarning: Color
    /** Alias. Danger text: messages, the outline Badge's label, icons. */
    public let fgDanger: Color
    /** Alias. Info text: messages, the outline Badge's label, icons. */
    public let fgInfo: Color
    /** Alias. The brand color as a fill: the primary Button, checked boxes, Slider's range. Each brand's own system color. Hover is it at 88%, pressed at 76%; a subtle tint is it at 8% in light and 20% in dark. */
    public let accent: Color
    /** Alias. The brand color as text and edges: links, the secondary Button's label, selected tabs, the focus ring, outline edges. */
    public let fgAccent: Color
    /** Alias. Text on `accent`: white, and yellow-950 on yellow. On the bright brands (orange, amber, lime, green, emerald, teal, cyan, sky, pink) white is under 4.5:1, an accepted exception, as Apple's filled buttons do; with more contrast it passes. */
    public let fgOnAccent: Color
    /** Alias. The accent laid over whatever is behind it: selection (a selected row, day, tag or cell, an on toggle) and the brand tint (a marked line, a mention, an icon tile). The accent at 8% in light and 20% in dark; text on it is fg-accent or fg. */
    public let accentSubtle: Color
    /** Alias. The danger fill: the same values as the red system color, so a status fill and a red Badge or chart series match. */
    public let danger: Color
    /** Alias. The success fill: the same values as the green system color, so a status fill and a green Badge or chart series match. */
    public let success: Color
    /** Alias. The warning fill: the same values as the amber system color, so a status fill and an amber Badge or chart series match. White text on it is under 4.5:1, an accepted exception. */
    public let warning: Color
    /** Alias. The info fill: the same values as the sky system color, so a status fill and a sky Badge or chart series match. White text on it is under 4.5:1 (2.77:1), an accepted exception. */
    public let info: Color
    /** Alias. The danger tint: a danger Alert, ErrorSummary, IconTile or event. danger at 8% in light and 20% in dark; text on it is fg-danger or fg. */
    public let dangerSubtle: Color
    /** Alias. The success tint: a success Alert, IconTile or event. success at 8% in light and 20% in dark; text on it is fg-success or fg. */
    public let successSubtle: Color
    /** Alias. The warning tint: a warning Alert, IconTile, event, Stepper step, and Highlight's mark. warning at 8% in light and 20% in dark; text on it is fg-warning or fg. */
    public let warningSubtle: Color
    /** Alias. The info tint: an info Alert, IconTile or event. info at 8% in light and 20% in dark; text on it is fg-info or fg. */
    public let infoSubtle: Color
    /** Alias. Dividers, card and menu hairlines, the picture edge. zinc-500 at 20% in light and 28% in dark. */
    public let separator: Color
    /** Alias. Quiet edges at rest: SegmentedControl's selection, a disabled outline Button. zinc-500 at 20% in light and 28% in dark, the same step as separator, named for an edge. */
    public let borderSubtle: Color
    /** Alias. Control and field edges at rest (the outline Button and ToggleGroup, card-style Checkbox and Radio), swatches, outline Badges, Kbd, blockquote bars, connector lines, the chart axis. zinc-500 at 32% in light and 52% in dark. With more contrast, 76% and 88%, 3:1 on the page. */
    public let border: Color
    /** Alias. An edge under the pointer: a field's, a card-style Checkbox's or Radio's, a swatch's ring. zinc-500 at 48% in light and 72% in dark; with more contrast a step past border. */
    public let borderStrong: Color
    /** System color. Red as a fill, light and dark, with white text on it at 4.5:1 or more. The red brand's accent, and a color Chart and the colored Badges pick. */
    public let red: Color
    /** System color. Orange as a fill, light and dark, with white text on it at 4.5:1 or more. The orange brand's accent, and a color Chart and the colored Badges pick. */
    public let orange: Color
    /** System color. Amber as a fill, light and dark, with white text on it at 4.5:1 or more. The amber brand's accent, and a color Chart and the colored Badges pick. */
    public let amber: Color
    /** System color. Yellow as a fill, light and dark, with dark text (#422006) on it at 4.5:1 or more. The yellow brand's accent, and a color Chart and the colored Badges pick. */
    public let yellow: Color
    /** System color. Lime as a fill, light and dark, with white text on it at 4.5:1 or more. The lime brand's accent, and a color Chart and the colored Badges pick. */
    public let lime: Color
    /** System color. Green as a fill, light and dark, with white text on it at 4.5:1 or more. The green brand's accent, and a color Chart and the colored Badges pick. */
    public let green: Color
    /** System color. Emerald as a fill, light and dark, with white text on it at 4.5:1 or more. The emerald brand's accent, and a color Chart and the colored Badges pick. */
    public let emerald: Color
    /** System color. Teal as a fill, light and dark, with white text on it at 4.5:1 or more. The teal brand's accent, and a color Chart and the colored Badges pick. */
    public let teal: Color
    /** System color. Cyan as a fill, light and dark, with white text on it at 4.5:1 or more. The cyan brand's accent, and a color Chart and the colored Badges pick. */
    public let cyan: Color
    /** System color. Sky as a fill, light and dark, with white text on it at 4.5:1 or more. The sky brand's accent, and a color Chart and the colored Badges pick. */
    public let sky: Color
    /** System color. Blue as a fill, light and dark, with white text on it at 4.5:1 or more. The blue brand's accent, and a color Chart and the colored Badges pick. */
    public let blue: Color
    /** System color. Indigo as a fill, light and dark, with white text on it at 4.5:1 or more. The indigo brand's accent, and a color Chart and the colored Badges pick. */
    public let indigo: Color
    /** System color. Violet as a fill, light and dark, with white text on it at 4.5:1 or more. The violet brand's accent, and a color Chart and the colored Badges pick. */
    public let violet: Color
    /** System color. Purple as a fill, light and dark, with white text on it at 4.5:1 or more. The purple brand's accent, and a color Chart and the colored Badges pick. */
    public let purple: Color
    /** System color. Fuchsia as a fill, light and dark, with white text on it at 4.5:1 or more. The fuchsia brand's accent, and a color Chart and the colored Badges pick. */
    public let fuchsia: Color
    /** System color. Pink as a fill, light and dark, with white text on it at 4.5:1 or more. The pink brand's accent, and a color Chart and the colored Badges pick. */
    public let pink: Color
    /** System color. Rose as a fill, light and dark, with white text on it at 4.5:1 or more. The rose brand's accent, and a color Chart and the colored Badges pick. */
    public let rose: Color

    public static let amberDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.9843, green: 0.749, blue: 0.1412, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let amberLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let blueDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.3765, green: 0.6471, blue: 0.9804, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let blueLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let cyanDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.1333, green: 0.8275, blue: 0.9333, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let cyanLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.0549, green: 0.4549, blue: 0.5647, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let emeraldDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.2039, green: 0.8275, blue: 0.6, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let emeraldLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.0157, green: 0.4706, blue: 0.3412, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let fuchsiaDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.9098, green: 0.4745, blue: 0.9765, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let fuchsiaLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.6353, green: 0.1098, blue: 0.6863, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let greenDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.2902, green: 0.8706, blue: 0.502, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let greenLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let indigoDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.6471, green: 0.7059, blue: 0.9882, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let indigoLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let limeDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.6392, green: 0.902, blue: 0.2078, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let limeLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.302, green: 0.4863, blue: 0.0588, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let orangeDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.9843, green: 0.5725, blue: 0.2353, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let orangeLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.7608, green: 0.2549, blue: 0.0471, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let pinkDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.9569, green: 0.4471, blue: 0.7137, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let pinkLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.7451, green: 0.0941, blue: 0.3647, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let purpleDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.7529, green: 0.5176, blue: 0.9882, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let purpleLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let redDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.9725, green: 0.4431, blue: 0.4431, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let redLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let roseDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.9843, green: 0.4431, blue: 0.5216, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let roseLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.7451, green: 0.0706, blue: 0.2353, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let skyDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.2196, green: 0.7412, blue: 0.9725, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let skyLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let tealDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.1765, green: 0.8314, blue: 0.749, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let tealLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.0588, green: 0.4627, blue: 0.4314, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let violetDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.6549, green: 0.5451, blue: 0.9804, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let violetLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let yellowDark = SerupaColors(
        bgSunken: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1),
        bg: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 1),
        bgRaised: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillQuaternary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        bgInverse: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0353, green: 0.0353, blue: 0.0431, opacity: 0.702),
        fg: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.722),
        fgMuted: Color(.sRGB, red: 0.6314, green: 0.6314, blue: 0.6667, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 0.439),
        fgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.5255, green: 0.9373, blue: 0.6745, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.9882, green: 0.8275, blue: 0.302, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.9882, green: 0.6471, blue: 0.6471, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.4902, green: 0.8275, blue: 0.9882, opacity: 1),
        accent: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 0.2588, green: 0.1255, blue: 0.0235, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 0.2),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.2),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.2),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.2),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.2),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.278),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.522),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.722),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1686, green: 0.4157, blue: 0.949, opacity: 1),
        indigo: Color(.sRGB, red: 0.3647, green: 0.3529, blue: 0.9804, opacity: 1),
        violet: Color(.sRGB, red: 0.5255, green: 0.2824, blue: 0.9804, opacity: 1),
        purple: Color(.sRGB, red: 0.6039, green: 0.2353, blue: 0.949, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )

    public static let yellowLight = SerupaColors(
        bgSunken: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        bg: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgRaised: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        fill: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.161),
        fillSecondary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.082),
        fillTertiary: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.039),
        fillQuaternary: Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1),
        bgInverse: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        backdrop: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.502),
        fg: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1),
        fgSecondary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.761),
        fgMuted: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 1),
        fgTertiary: Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.522),
        fgInverse: Color(.sRGB, red: 0.9804, green: 0.9804, blue: 0.9804, opacity: 1),
        fgSuccess: Color(.sRGB, red: 0.0824, green: 0.502, blue: 0.2392, opacity: 1),
        fgWarning: Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1),
        fgDanger: Color(.sRGB, red: 0.7255, green: 0.1098, blue: 0.1098, opacity: 1),
        fgInfo: Color(.sRGB, red: 0.0118, green: 0.4118, blue: 0.6314, opacity: 1),
        accent: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        fgAccent: Color(.sRGB, red: 0.6314, green: 0.3843, blue: 0.0275, opacity: 1),
        fgOnAccent: Color(.sRGB, red: 0.2588, green: 0.1255, blue: 0.0235, opacity: 1),
        accentSubtle: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 0.078),
        danger: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        success: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        warning: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        info: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        dangerSubtle: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 0.078),
        successSubtle: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 0.078),
        warningSubtle: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.078),
        infoSubtle: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 0.078),
        separator: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        borderSubtle: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.2),
        border: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.322),
        borderStrong: Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.478),
        red: Color(.sRGB, red: 0.8627, green: 0.149, blue: 0.149, opacity: 1),
        orange: Color(.sRGB, red: 0.9176, green: 0.3451, blue: 0.0471, opacity: 1),
        amber: Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 1),
        yellow: Color(.sRGB, red: 0.9804, green: 0.8, blue: 0.0824, opacity: 1),
        lime: Color(.sRGB, red: 0.5176, green: 0.8, blue: 0.0863, opacity: 1),
        green: Color(.sRGB, red: 0.0863, green: 0.6392, blue: 0.2902, opacity: 1),
        emerald: Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 1),
        teal: Color(.sRGB, red: 0.0784, green: 0.7216, blue: 0.651, opacity: 1),
        cyan: Color(.sRGB, red: 0.0235, green: 0.7137, blue: 0.8314, opacity: 1),
        sky: Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1),
        blue: Color(.sRGB, red: 0.1451, green: 0.3882, blue: 0.9216, opacity: 1),
        indigo: Color(.sRGB, red: 0.3098, green: 0.2745, blue: 0.898, opacity: 1),
        violet: Color(.sRGB, red: 0.4863, green: 0.2275, blue: 0.9294, opacity: 1),
        purple: Color(.sRGB, red: 0.5765, green: 0.2, blue: 0.9176, opacity: 1),
        fuchsia: Color(.sRGB, red: 0.7529, green: 0.149, blue: 0.8275, opacity: 1),
        pink: Color(.sRGB, red: 0.9255, green: 0.2824, blue: 0.6, opacity: 1),
        rose: Color(.sRGB, red: 0.8824, green: 0.1137, blue: 0.2824, opacity: 1)
    )
}

/// The alias colors from SerupaColors.xcassets (in the release's native archive), a brand's light and dark in one
/// color, so the system picks by the appearance: SerupaAssetColors(brand: "amber").accent.
public struct SerupaAssetColors {
    public let brand: String
    public let bundle: Bundle?
    public init(brand: String, bundle: Bundle? = nil) { self.brand = brand; self.bundle = bundle }
    /** Alias. Recessed areas inside the page or a surface: wells, filled Cards, sidebars (zinc-50 light, black dark). One step below `bg`. */
    public var bgSunken: Color { Color("\(brand)/bg-sunken", bundle: bundle) }
    /** Alias. The page (white light, zinc-950 dark). Cards and panels on it are `bg-raised`, recessed areas `bg-sunken`. */
    public var bg: Color { Color("\(brand)/bg", bundle: bundle) }
    /** Alias. Cards, panels and bars on the page, and everything that floats: menus, popovers, listboxes, dialogs, drawers and toasts (white light, zinc-900 dark, zinc-800 with more contrast). One step above `bg` in dark, with a border or shadow in light; what floats adds a separator hairline and its shadow. */
    public var bgRaised: Color { Color("\(brand)/bg-raised", bundle: bundle) }
    /** Alias. The strongest fill: tracks (Switch, Slider, Progress, Meter), small shapes that must stand out, and the pressed layer. zinc-500 at 16% in light and 52% in dark, over whatever is behind it. */
    public var fill: Color { Color("\(brand)/fill", bundle: bundle) }
    /** Alias. The hover layer, and quiet fills: IconTile, Avatar's fallback, a disabled control's background. zinc-500 at 8% in light (about zinc-100 on white) and 28% in dark (about zinc-800 on the page). */
    public var fillSecondary: Color { Color("\(brand)/fill-secondary", bundle: bundle) }
    /** Alias. A large quiet area one step off what's behind it: Table and DataGrid headers, striped Table rows, the subtle gray Badge. zinc-500 at 4% in light (about zinc-50 on white) and 16% in dark (about zinc-900 on the page). */
    public var fillTertiary: Color { Color("\(brand)/fill-tertiary", bundle: bundle) }
    /** Alias. What sits up off a surface, solid in light: fields, Checkbox and Radio boxes, the secondary Button, SegmentedControl's thumb. White in light; zinc-500 at 16% in dark. */
    public var fillQuaternary: Color { Color("\(brand)/fill-quaternary", bundle: bundle) }
    /** Alias. A dark surface in light, light in dark: Tooltip, the inverse Toast. */
    public var bgInverse: Color { Color("\(brand)/bg-inverse", bundle: bundle) }
    /** Alias. The dimmed backdrop behind dialogs and drawers (zinc-900 at 50% in light themes, zinc-950 at 70% in dark). */
    public var backdrop: Color { Color("\(brand)/backdrop", bundle: bundle) }
    /** Alias. Body text and headings. */
    public var fg: Color { Color("\(brand)/fg", bundle: bundle) }
    /** Alias. Secondary text: descriptions, labels of less importance. */
    public var fgSecondary: Color { Color("\(brand)/fg-secondary", bundle: bundle) }
    /** Alias. On its way out: Serupa's components no longer use it. Use `fg-secondary` for text a person reads and `fg-tertiary` for placeholders, icons and disabled text. */
    public var fgMuted: Color { Color("\(brand)/fg-muted", bundle: bundle) }
    /** Alias. The quietest text: placeholders, empty-state hints, icons, disabled text. zinc-900 at 52% in light and zinc-50 at 44% in dark: 3:1 or more on every surface, below 4.5:1 on purpose. */
    public var fgTertiary: Color { Color("\(brand)/fg-tertiary", bundle: bundle) }
    /** Alias. Text on `bg-inverse`. */
    public var fgInverse: Color { Color("\(brand)/fg-inverse", bundle: bundle) }
    /** Alias. Success text: messages, the outline Badge's label, icons. */
    public var fgSuccess: Color { Color("\(brand)/fg-success", bundle: bundle) }
    /** Alias. Warning text: messages, the outline Badge's label, icons. */
    public var fgWarning: Color { Color("\(brand)/fg-warning", bundle: bundle) }
    /** Alias. Danger text: messages, the outline Badge's label, icons. */
    public var fgDanger: Color { Color("\(brand)/fg-danger", bundle: bundle) }
    /** Alias. Info text: messages, the outline Badge's label, icons. */
    public var fgInfo: Color { Color("\(brand)/fg-info", bundle: bundle) }
    /** Alias. The brand color as a fill: the primary Button, checked boxes, Slider's range. Each brand's own system color. Hover is it at 88%, pressed at 76%; a subtle tint is it at 8% in light and 20% in dark. */
    public var accent: Color { Color("\(brand)/accent", bundle: bundle) }
    /** Alias. The brand color as text and edges: links, the secondary Button's label, selected tabs, the focus ring, outline edges. */
    public var fgAccent: Color { Color("\(brand)/fg-accent", bundle: bundle) }
    /** Alias. Text on `accent`: white, and yellow-950 on yellow. On the bright brands (orange, amber, lime, green, emerald, teal, cyan, sky, pink) white is under 4.5:1, an accepted exception, as Apple's filled buttons do; with more contrast it passes. */
    public var fgOnAccent: Color { Color("\(brand)/fg-on-accent", bundle: bundle) }
    /** Alias. The accent laid over whatever is behind it: selection (a selected row, day, tag or cell, an on toggle) and the brand tint (a marked line, a mention, an icon tile). The accent at 8% in light and 20% in dark; text on it is fg-accent or fg. */
    public var accentSubtle: Color { Color("\(brand)/accent-subtle", bundle: bundle) }
    /** Alias. The danger fill: the same values as the red system color, so a status fill and a red Badge or chart series match. */
    public var danger: Color { Color("\(brand)/danger", bundle: bundle) }
    /** Alias. The success fill: the same values as the green system color, so a status fill and a green Badge or chart series match. */
    public var success: Color { Color("\(brand)/success", bundle: bundle) }
    /** Alias. The warning fill: the same values as the amber system color, so a status fill and an amber Badge or chart series match. White text on it is under 4.5:1, an accepted exception. */
    public var warning: Color { Color("\(brand)/warning", bundle: bundle) }
    /** Alias. The info fill: the same values as the sky system color, so a status fill and a sky Badge or chart series match. White text on it is under 4.5:1 (2.77:1), an accepted exception. */
    public var info: Color { Color("\(brand)/info", bundle: bundle) }
    /** Alias. The danger tint: a danger Alert, ErrorSummary, IconTile or event. danger at 8% in light and 20% in dark; text on it is fg-danger or fg. */
    public var dangerSubtle: Color { Color("\(brand)/danger-subtle", bundle: bundle) }
    /** Alias. The success tint: a success Alert, IconTile or event. success at 8% in light and 20% in dark; text on it is fg-success or fg. */
    public var successSubtle: Color { Color("\(brand)/success-subtle", bundle: bundle) }
    /** Alias. The warning tint: a warning Alert, IconTile, event, Stepper step, and Highlight's mark. warning at 8% in light and 20% in dark; text on it is fg-warning or fg. */
    public var warningSubtle: Color { Color("\(brand)/warning-subtle", bundle: bundle) }
    /** Alias. The info tint: an info Alert, IconTile or event. info at 8% in light and 20% in dark; text on it is fg-info or fg. */
    public var infoSubtle: Color { Color("\(brand)/info-subtle", bundle: bundle) }
    /** Alias. Dividers, card and menu hairlines, the picture edge. zinc-500 at 20% in light and 28% in dark. */
    public var separator: Color { Color("\(brand)/separator", bundle: bundle) }
    /** Alias. Quiet edges at rest: SegmentedControl's selection, a disabled outline Button. zinc-500 at 20% in light and 28% in dark, the same step as separator, named for an edge. */
    public var borderSubtle: Color { Color("\(brand)/border-subtle", bundle: bundle) }
    /** Alias. Control and field edges at rest (the outline Button and ToggleGroup, card-style Checkbox and Radio), swatches, outline Badges, Kbd, blockquote bars, connector lines, the chart axis. zinc-500 at 32% in light and 52% in dark. With more contrast, 76% and 88%, 3:1 on the page. */
    public var border: Color { Color("\(brand)/border", bundle: bundle) }
    /** Alias. An edge under the pointer: a field's, a card-style Checkbox's or Radio's, a swatch's ring. zinc-500 at 48% in light and 72% in dark; with more contrast a step past border. */
    public var borderStrong: Color { Color("\(brand)/border-strong", bundle: bundle) }
    /** System color. Red as a fill, light and dark, with white text on it at 4.5:1 or more. The red brand's accent, and a color Chart and the colored Badges pick. */
    public var red: Color { Color("\(brand)/red", bundle: bundle) }
    /** System color. Orange as a fill, light and dark, with white text on it at 4.5:1 or more. The orange brand's accent, and a color Chart and the colored Badges pick. */
    public var orange: Color { Color("\(brand)/orange", bundle: bundle) }
    /** System color. Amber as a fill, light and dark, with white text on it at 4.5:1 or more. The amber brand's accent, and a color Chart and the colored Badges pick. */
    public var amber: Color { Color("\(brand)/amber", bundle: bundle) }
    /** System color. Yellow as a fill, light and dark, with dark text (#422006) on it at 4.5:1 or more. The yellow brand's accent, and a color Chart and the colored Badges pick. */
    public var yellow: Color { Color("\(brand)/yellow", bundle: bundle) }
    /** System color. Lime as a fill, light and dark, with white text on it at 4.5:1 or more. The lime brand's accent, and a color Chart and the colored Badges pick. */
    public var lime: Color { Color("\(brand)/lime", bundle: bundle) }
    /** System color. Green as a fill, light and dark, with white text on it at 4.5:1 or more. The green brand's accent, and a color Chart and the colored Badges pick. */
    public var green: Color { Color("\(brand)/green", bundle: bundle) }
    /** System color. Emerald as a fill, light and dark, with white text on it at 4.5:1 or more. The emerald brand's accent, and a color Chart and the colored Badges pick. */
    public var emerald: Color { Color("\(brand)/emerald", bundle: bundle) }
    /** System color. Teal as a fill, light and dark, with white text on it at 4.5:1 or more. The teal brand's accent, and a color Chart and the colored Badges pick. */
    public var teal: Color { Color("\(brand)/teal", bundle: bundle) }
    /** System color. Cyan as a fill, light and dark, with white text on it at 4.5:1 or more. The cyan brand's accent, and a color Chart and the colored Badges pick. */
    public var cyan: Color { Color("\(brand)/cyan", bundle: bundle) }
    /** System color. Sky as a fill, light and dark, with white text on it at 4.5:1 or more. The sky brand's accent, and a color Chart and the colored Badges pick. */
    public var sky: Color { Color("\(brand)/sky", bundle: bundle) }
    /** System color. Blue as a fill, light and dark, with white text on it at 4.5:1 or more. The blue brand's accent, and a color Chart and the colored Badges pick. */
    public var blue: Color { Color("\(brand)/blue", bundle: bundle) }
    /** System color. Indigo as a fill, light and dark, with white text on it at 4.5:1 or more. The indigo brand's accent, and a color Chart and the colored Badges pick. */
    public var indigo: Color { Color("\(brand)/indigo", bundle: bundle) }
    /** System color. Violet as a fill, light and dark, with white text on it at 4.5:1 or more. The violet brand's accent, and a color Chart and the colored Badges pick. */
    public var violet: Color { Color("\(brand)/violet", bundle: bundle) }
    /** System color. Purple as a fill, light and dark, with white text on it at 4.5:1 or more. The purple brand's accent, and a color Chart and the colored Badges pick. */
    public var purple: Color { Color("\(brand)/purple", bundle: bundle) }
    /** System color. Fuchsia as a fill, light and dark, with white text on it at 4.5:1 or more. The fuchsia brand's accent, and a color Chart and the colored Badges pick. */
    public var fuchsia: Color { Color("\(brand)/fuchsia", bundle: bundle) }
    /** System color. Pink as a fill, light and dark, with white text on it at 4.5:1 or more. The pink brand's accent, and a color Chart and the colored Badges pick. */
    public var pink: Color { Color("\(brand)/pink", bundle: bundle) }
    /** System color. Rose as a fill, light and dark, with white text on it at 4.5:1 or more. The rose brand's accent, and a color Chart and the colored Badges pick. */
    public var rose: Color { Color("\(brand)/rose", bundle: bundle) }
}

/// An easing curve, CSS's cubic-bezier(): .animation(SerupaEasing.easeEnter.animation(duration: SerupaTokens.duration150)).
public struct SerupaEasing {
    public let x1: Double, y1: Double, x2: Double, y2: Double
    public func animation(duration: TimeInterval) -> Animation { .timingCurve(x1, y1, x2, y2, duration: duration) }

    /** Constant speed: spinners, progress bars. */
    public static let easeLinear = SerupaEasing(x1: 0, y1: 0, x2: 1, y2: 1)
    /** Something appearing: quick off the mark, then a long smooth landing. */
    public static let easeEnter = SerupaEasing(x1: 0.25, y1: 1, x2: 0.5, y2: 1)
    /** Something leaving: at full speed from the first frame, then easing off as it fades, so a closed surface is out of the way at once. An ease-in starts slowly, and the first frames after a close are the ones people watch. */
    public static let easeExit = SerupaEasing(x1: 0.25, y1: 1, x2: 0.5, y2: 1)
    /** Something that stays on screen and changes: a thumb sliding, a panel resizing, a color changing. A smooth start and finish. */
    public static let easeMove = SerupaEasing(x1: 0.65, y1: 0, x2: 0.35, y2: 1)
    /** Something arriving at a new value or let go by the hand: a fill, a slide, a drawer dropped. Most of the travel at once, then a long glide to rest. */
    public static let easeSettle = SerupaEasing(x1: 0.16, y1: 1, x2: 0.3, y2: 1)
    /** Something small popping into place: a check mark, a count, a dot. Overshoots a touch, then settles. */
    public static let easePop = SerupaEasing(x1: 0.34, y1: 1.36, x2: 0.64, y2: 1)
    /** Something the hand let go of mid-motion carrying on to rest: a drawer or carousel slide flicked. It starts at three times its average speed, so a settle timed as 3 × distance ÷ the hand’s speed starts exactly at that speed and slows from there (`settleTime()` in the components). */
    public static let easeFling = SerupaEasing(x1: 0.33, y1: 1, x2: 0.68, y2: 1)
}

/// A drop shadow, layer by layer as CSS draws it, in points: view.serupaShadow(SerupaShadow.elevationRaised). SwiftUI's
/// radius is half the CSS blur; it has no spread, so a layer's spread is kept for drawing it yourself.
public struct SerupaShadow {
    public struct Layer {
        public let color: Color
        public let x: CGFloat, y: CGFloat, blur: CGFloat, spread: CGFloat
        public var radius: CGFloat { blur / 2 }
    }
    public let layers: [Layer]

    /** `shadow-2xs`. Hairline lift under flat controls. */
    public static let shadow2xs = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.05), x: 0, y: 1, blur: 0, spread: 0)])
    /** `shadow-xs`. Buttons and inputs (Button uses it). */
    public static let shadowXs = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.05), x: 0, y: 1, blur: 2, spread: 0)])
    /** `shadow-sm`. Cards at rest. */
    public static let shadowSm = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 1, blur: 3, spread: 0), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 1, blur: 2, spread: -1)])
    /** `shadow-md`. Raised cards, hover states. */
    public static let shadowMd = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 4, blur: 6, spread: -1), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 2, blur: 4, spread: -2)])
    /** `shadow-lg`. Dropdowns, popovers. */
    public static let shadowLg = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 10, blur: 15, spread: -3), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 4, blur: 6, spread: -4)])
    /** `shadow-xl`. Dialogs, floating panels. */
    public static let shadowXl = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 20, blur: 25, spread: -5), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 8, blur: 10, spread: -6)])
    /** `shadow-2xl`. Modals, the highest elevation. */
    public static let shadow2xl = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.25), x: 0, y: 25, blur: 50, spread: -12)])
    /** `shadow-none`. Removes a shadow. */
    public static let shadowNone = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0), x: 0, y: 0, blur: 0, spread: 0)])
    /** Level 1, resting: something sitting on the page with a hairline lift, such as an outline card. */
    public static let elevationRest = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.05), x: 0, y: 1, blur: 2, spread: 0)])
    /** A part raised over the control or content it sits on: a slider thumb, the indicator of a segmented control, carousel arrows, a table head once the rows scroll under it. */
    public static let elevationPart = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 1, blur: 3, spread: 0), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 1, blur: 2, spread: -1)])
    /** Level 2, raised: a card raised by hover or on purpose, an item being dragged, a navbar once the page scrolls under it, a tooltip. */
    public static let elevationRaised = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 4, blur: 6, spread: -1), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 2, blur: 4, spread: -2)])
    /** Level 3, floating: menus, popovers, list boxes, date and time pickers, hover cards, toasts, a floating action button. */
    public static let elevationOverlay = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 10, blur: 15, spread: -3), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 4, blur: 6, spread: -4)])
    /** Level 4, modal: dialogs and drawers, over the overlay backdrop. */
    public static let elevationModal = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 20, blur: 25, spread: -5), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: 8, blur: 10, spread: -6)])
    /** Level 4 for a panel against the bottom edge (a bottom sheet): `elevation-modal` cast upward, toward the page, from the same light. */
    public static let elevationModalUp = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: -20, blur: 25, spread: -5), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 0, y: -8, blur: 10, spread: -6)])
    /** Level 4 for a panel against the right edge: `elevation-modal` cast to the left, toward the page. */
    public static let elevationModalLeft = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: -20, y: 0, blur: 25, spread: -5), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: -8, y: 0, blur: 10, spread: -6)])
    /** Level 4 for a panel against the left edge: `elevation-modal` cast to the right, toward the page. */
    public static let elevationModalRight = SerupaShadow(layers: [Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 20, y: 0, blur: 25, spread: -5), Layer(color: Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0.1), x: 8, y: 0, blur: 10, spread: -6)])
}

public extension View {
    /// Draws each layer of a Serupa shadow, the first on top.
    func serupaShadow(_ shadow: SerupaShadow) -> some View {
        shadow.layers.reversed().reduce(AnyView(self)) { view, l in AnyView(view.shadow(color: l.color, radius: l.radius, x: l.x, y: l.y)) }
    }
}

/// A type style in points: the family (add the font to the app, or the system font stands in), size, line height
/// (the whole line, as CSS sets it), weight and tracking. Text(…).font(SerupaTypeStyle.typeHeading1.font).
public struct SerupaTypeStyle {
    public let family: String
    public let size: CGFloat, lineHeight: CGFloat
    public let weight: Font.Weight
    public let tracking: CGFloat
    public var font: Font { .custom(family, size: size).weight(weight) }
    /// The space between lines that makes up the line height with the font's own (about 1.2 times its size).
    public var lineSpacing: CGFloat { max(0, lineHeight - size * 1.2) }

    /** `type-xs`: the whole 12px style in one class (Inter 400, line height 1rem). Same size as `text-xs`. */
    public static let typeXs = SerupaTypeStyle(family: "Inter", size: 12, lineHeight: 16, weight: .regular, tracking: 0)
    /** `type-sm`: the whole 14px style in one class (Inter 400, line height 1.25rem). Same size as `text-sm`. */
    public static let typeSm = SerupaTypeStyle(family: "Inter", size: 14, lineHeight: 20, weight: .regular, tracking: 0)
    /** `type-base`: the whole 16px style in one class (Inter 400, line height 1.5rem). Same size as `text-base`. */
    public static let typeBase = SerupaTypeStyle(family: "Inter", size: 16, lineHeight: 24, weight: .regular, tracking: 0)
    /** `type-lg`: the whole 18px style in one class (Inter 400, line height 1.75rem). Same size as `text-lg`. */
    public static let typeLg = SerupaTypeStyle(family: "Inter", size: 18, lineHeight: 28, weight: .regular, tracking: 0)
    /** `type-xl`: the whole 20px style in one class (Inter 400, line height 1.75rem). Same size as `text-xl`. */
    public static let typeXl = SerupaTypeStyle(family: "Inter", size: 20, lineHeight: 28, weight: .regular, tracking: 0)
    /** `type-2xl`: the whole 24px style in one class (Inter 400, line height 2rem). Same size as `text-2xl`. */
    public static let type2xl = SerupaTypeStyle(family: "Inter", size: 24, lineHeight: 32, weight: .regular, tracking: -0.6)
    /** `type-3xl`: the whole 30px style in one class (Inter 400, line height 2.25rem). Same size as `text-3xl`. */
    public static let type3xl = SerupaTypeStyle(family: "Inter", size: 30, lineHeight: 36, weight: .regular, tracking: -0.7504)
    /** `type-4xl`: the whole 36px style in one class (Inter 400, line height 2.5rem). Same size as `text-4xl`. */
    public static let type4xl = SerupaTypeStyle(family: "Inter", size: 36, lineHeight: 40, weight: .regular, tracking: -0.9008)
    /** `type-5xl`: the whole 48px style in one class (Inter 400, line height 1). Same size as `text-5xl`. */
    public static let type5xl = SerupaTypeStyle(family: "Inter", size: 48, lineHeight: 48, weight: .regular, tracking: -1.2)
    /** `type-6xl`: the whole 60px style in one class (Inter 400, line height 1). Same size as `text-6xl`. */
    public static let type6xl = SerupaTypeStyle(family: "Inter", size: 60, lineHeight: 60, weight: .regular, tracking: -3)
    /** `type-7xl`: the whole 72px style in one class (Inter 400, line height 1). Same size as `text-7xl`. */
    public static let type7xl = SerupaTypeStyle(family: "Inter", size: 72, lineHeight: 72, weight: .regular, tracking: -3.6)
    /** `type-8xl`: the whole 96px style in one class (Inter 400, line height 1). Same size as `text-8xl`. */
    public static let type8xl = SerupaTypeStyle(family: "Inter", size: 96, lineHeight: 96, weight: .regular, tracking: -4.8)
    /** `type-9xl`: the whole 128px style in one class (Inter 400, line height 1). Same size as `text-9xl`. */
    public static let type9xl = SerupaTypeStyle(family: "Inter", size: 128, lineHeight: 128, weight: .regular, tracking: -6.4)
    /** `type-display`: hero numbers and landing headlines (36px, bold, tracked tight). Pages only: no component uses it. */
    public static let typeDisplay = SerupaTypeStyle(family: "Inter", size: 36, lineHeight: 40, weight: .bold, tracking: -0.9008)
    /** `type-title-1`: a page title. What a level 1 `Heading` renders. Pages only. */
    public static let typeTitle1 = SerupaTypeStyle(family: "Inter", size: 30, lineHeight: 36, weight: .semibold, tracking: -0.7504)
    /** `type-title-2`: a section title. What a level 2 `Heading` renders. Pages only. */
    public static let typeTitle2 = SerupaTypeStyle(family: "Inter", size: 24, lineHeight: 32, weight: .semibold, tracking: -0.6)
    /** `type-title-3`: Dialog, Drawer and Sheet titles. What a level 3 `Heading` renders. */
    public static let typeTitle3 = SerupaTypeStyle(family: "Inter", size: 18, lineHeight: 28, weight: .semibold, tracking: 0)
    /** `type-title-4`: Card, Popover, Accordion and EmptyState titles, a small section heading. What a level 4 `Heading` renders. In reading text, headings above `type-body-large` use `type-title-3` or `type-title-2` instead. */
    public static let typeTitle4 = SerupaTypeStyle(family: "Inter", size: 16, lineHeight: 24, weight: .semibold, tracking: 0)
    /** `type-headline`: a row title or a label that leads, at the size of `type-body`. */
    public static let typeHeadline = SerupaTypeStyle(family: "Inter", size: 14, lineHeight: 20, weight: .semibold, tracking: 0)
    /** `type-body`: UI text: controls, table cells, menus, descriptions. */
    public static let typeBody = SerupaTypeStyle(family: "Inter", size: 14, lineHeight: 20, weight: .regular, tracking: 0)
    /** `type-body-large`: reading text: articles, long descriptions, docs paragraphs. */
    public static let typeBodyLarge = SerupaTypeStyle(family: "Inter", size: 16, lineHeight: 26, weight: .regular, tracking: 0)
    /** `type-label`: a form label (Field), table headers, tabs. */
    public static let typeLabel = SerupaTypeStyle(family: "Inter", size: 14, lineHeight: 20, weight: .medium, tracking: 0)
    /** `type-caption`: hints, timestamps, help and meta text, and small labels. Regular; add `font-medium` or `font-semibold` for a label. */
    public static let typeCaption = SerupaTypeStyle(family: "Inter", size: 12, lineHeight: 16, weight: .regular, tracking: 0)
    /** `type-overline`: an eyebrow above a title. Uppercase and tracked widest. */
    public static let typeOverline = SerupaTypeStyle(family: "Inter", size: 12, lineHeight: 16, weight: .semibold, tracking: 1.2)
    /** `type-code`: inline code and code blocks, in `font-mono`. */
    public static let typeCode = SerupaTypeStyle(family: "ui-monospace", size: 14, lineHeight: 20, weight: .regular, tracking: 0)
}
