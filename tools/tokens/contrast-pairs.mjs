// The color pairs the system puts on screen, each with the WCAG 2.2 contrast it needs: 4.5:1 for text, 3:1 for
// icons, borders and the focus ring (and large text). tools/test/foundation.mjs checks every pair in every theme,
// and the Foundations/Contrast matrix page in Storybook shows each one's ratio, so the two can't disagree.
// Each entry is [foreground, background, needed ratio, what it is], and for a translucent background (the fills)
// a fifth: the surface it is drawn over. A pair on a control fill is checked over each of CONTROL_SURFACES.
/** @type {Array<[string, string, number, string]>} */
const LISTED = [
  ['fg', 'bg', 4.5, 'Body text'],
  ['fg', 'bg-sunken', 4.5, 'Body text on a muted surface'],
  ['fg', 'bg-raised', 4.5, 'Body text on a raised card'],
  ['fg-muted', 'bg', 4.5, 'Muted text'],
  ['fg-muted', 'bg-sunken', 4.5, 'Muted text on a muted surface'],
  ['fg-muted', 'bg-raised', 4.5, 'Muted text on a raised card'],
  ['fg-inverse', 'bg-inverse', 4.5, 'Text on an inverse surface (Tooltip)'],
  ['fg', 'fill-secondary', 4.5, 'Text on the hover layer or a quiet fill (a hovered row, a gray Badge)'],
  ['fg', 'fill', 4.5, 'Text on the pressed layer (a held row, AvatarGroup\'s +N while it\'s held)'],
  ['fg', 'fill-quaternary', 4.5, 'Text in a field'],
  ['fg-muted', 'fill-quaternary', 4.5, 'Placeholder in a field'],
  ['fg', 'accent-subtle', 4.5, 'Text on a selected row'],
  ['fg-on-accent', 'accent', 4.5, 'Primary button text'],
  ['fg-accent', 'bg', 4.5, 'Brand text, links and icons, and the secondary button'],
  ['fg-accent', 'bg-sunken', 4.5, 'A link or brand text on a muted surface (a Dashboard card\'s "All projects")'],
  ['fg-accent', 'accent-subtle', 4.5, 'Brand text on its tint: a primary subtle Badge, a selected TagGroup tag, a pressed outline ToggleButton'],
  ['fg', 'info-subtle', 4.5, 'A link in an info Alert (fg, underlined)'],
  ['fg', 'success-subtle', 4.5, 'A link in a success Alert (fg, underlined)'],
  ['fg', 'warning-subtle', 4.5, 'A link in a warning Alert (fg, underlined)'],
  ['fg', 'danger-subtle', 4.5, 'A link in a danger Alert (fg, underlined: Billing\'s "Update card")'],
  ['white', 'danger', 4.5, 'Danger button text'],
  ['fg-danger', 'bg', 4.5, 'Error text'],
  ['fg-danger', 'bg-sunken', 4.5, 'Error text on a muted surface'],
  ['fg-danger', 'danger-subtle', 4.5, 'Error text on its tint (Alert)'],
  ['fg-success', 'bg', 4.5, 'Success text'],
  ['fg-success', 'bg-sunken', 4.5, 'Success text on a muted surface'],
  ['fg-success', 'success-subtle', 4.5, 'Success text on its tint'],
  ['white', 'success', 3, 'Text on a success fill (a solid Badge): white, 3.3:1 on the bright green, an accepted exception (Diki, 13 December 2026)'],
  ['fg-warning', 'bg', 4.5, 'Warning text'],
  ['fg-warning', 'bg-sunken', 4.5, 'Warning text on a muted surface'],
  ['fg-warning', 'warning-subtle', 4.5, 'Warning text on its tint'],
  ['white', 'warning', 2, 'Text on a warning fill (a solid Badge): white, 2.15:1 on the bright amber, an accepted exception (Diki, 13 December 2026)'],
  ['fg-info', 'bg', 4.5, 'Info text'],
  ['fg-info', 'bg-sunken', 4.5, 'Info text on a muted surface'],
  ['fg-info', 'info-subtle', 4.5, 'Info text on its tint'],
  ['white', 'info', 2.5, 'Text on an info fill: white, 2.77:1 on the bright sky, an accepted exception (Diki, 13 December 2026)'],
  ['info', 'bg', 2.5, 'An info icon or fill on the page (a graphic; info text uses fg-info): the bright sky is 2.77:1 on white, an accepted exception (Diki, 13 December 2026)'],
  ['info', 'bg-raised', 2.5, 'An info fill on a raised card (2.77:1 on white, the same accepted exception)'],
  ['fg-accent', 'bg-raised', 4.5, 'Brand text and icons on a raised card'],
  ['danger', 'bg', 3, 'Destructive secondary button border'],
  // The resting control edge (separator-strong) is soft by design (zinc-500 at 32% in light and 52% in dark, so it
  // follows the surface): below the 3:1 WCAG 1.4.11 asks of a control's boundary, a deliberate exception. These pairs
  // hold it to 1.3:1, so it never fades out entirely; the focus ring and more contrast keep 3:1. Foundations and the
  // ACR state its floor in each mode, which tools/test/foundation.mjs keeps in step with the tokens.
  ['separator-strong', 'fill-quaternary', 1.3, 'Field border, soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception, see Foundations, Form fields'],
  ['separator-strong', 'bg', 1.3, 'Field border on the page, soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception, see Foundations, Form fields'],
  ['fg-accent', 'fill-quaternary', 3, 'The focus ring on a field'],
  ['danger', 'fill-quaternary', 3, 'An invalid field border'],
  ['fg-secondary', 'fill-secondary', 4.5, 'A placeholder, affix or count in a read-only field'],
  ['fg-muted', 'fill-secondary', 3, 'The mark on a disabled control\'s fill (a checked box, a switch\'s thumb)'],
  ['blue', 'bg', 3, 'Chart series 1 (blue)'],
  ['blue', 'bg-raised', 3, 'Chart series 1 (blue) on a raised card'],
  ['red', 'bg', 3, 'Chart series 2 (red)'],
  ['red', 'bg-raised', 3, 'Chart series 2 (red) on a raised card'],
  ['fuchsia', 'bg', 3, 'Chart series 3 (fuchsia)'],
  ['fuchsia', 'bg-raised', 3, 'Chart series 3 (fuchsia) on a raised card'],
  ['green', 'bg', 3, 'Chart series 4 (green)'],
  ['green', 'bg-raised', 3, 'Chart series 4 (green) on a raised card'],
  ['indigo', 'bg', 3, 'Chart series 5 (indigo)'],
  ['indigo', 'bg-raised', 3, 'Chart series 5 (indigo) on a raised card'],
  ['orange', 'bg', 3, 'Chart series 6 (orange)'],
  ['orange', 'bg-raised', 3, 'Chart series 6 (orange) on a raised card'],
  ['violet', 'bg', 3, 'Chart series 7 (violet)'],
  ['violet', 'bg-raised', 3, 'Chart series 7 (violet) on a raised card'],
  ['pink', 'bg', 3, 'Chart series 8 (pink)'],
  ['pink', 'bg-raised', 3, 'Chart series 8 (pink) on a raised card'],
  ['fg-secondary', 'bg', 4.5, 'Secondary text: help text, captions, chart labels and the legend'],
  ['fg-secondary', 'bg-raised', 4.5, 'Secondary text on a raised card (a chart\'s labels in a Card)'],
  ['success', 'bg', 3, 'A Meter or Progress fill in success, on the page (its track is a fill)'],
  ['warning', 'bg', 2, 'A Meter or Progress fill in warning, on the page: the bright amber is 2.15:1 on white, an accepted exception as the amber brand fill is (Diki, 13 December 2026)'],
  ['success', 'bg-raised', 3, 'A success fill on a raised card'],
  ['warning', 'bg-raised', 2, 'A warning fill on a raised card (2.15:1 on white, the same accepted exception)'],
  ['danger', 'bg-sunken', 3, 'A Meter fill in danger on a muted surface'],
  ['separator-strong', 'bg-sunken', 1.3, 'A field border on a muted surface, soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception, see Foundations, Form fields'],
  ['separator-strong', 'bg-raised', 1.3, 'A field border on a raised card, soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception, see Foundations, Form fields'],
  ['separator-strong', 'accent-subtle', 1.25, 'A field border on a primary-subtle row or zone, soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception, see Foundations, Form fields (the floor is the lowest theme, Cyan Dark at 1.28)'],
  ['fg-danger', 'bg-raised', 4.5, 'An error message on a raised card'],
  ['danger', 'bg-raised', 3, 'A danger border on a raised card'],
];

// White text on the accent of these bright brands is under 4.5:1 (about 2:1 on lime to 3.6:1 on orange), an accepted
// exception (Diki, 13 December 2026), as Apple's filled buttons do: the `fg-on-accent` on `accent` pair is held to
// BRIGHT_WHITE_FLOOR in their themes instead. More contrast darkens the fill, and white passes 4.5:1 there.
export const BRIGHT_WHITE = ['orange', 'amber', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'pink'];
export const BRIGHT_WHITE_FLOOR = 1.9;

// An `accent` fill with no text on it (a checked box, a Switch that's on, a Progress, Slider or Meter fill, the selected
// day) is 3:1 on each of these (WCAG 1.4.11) in every theme but Yellow Light, whose yellow 500 the token plan keeps
// (1.9:1 on white). tools/test/foundation.mjs checks it in every theme.
export const FILL_SURFACES = ['bg', 'bg-raised', 'bg-sunken'];

// The surfaces a translucent fill (a fill, a tint) sits on: the page, a card and a recess.
export const CONTROL_SURFACES = ['bg', 'bg-raised', 'bg-sunken'];

// The surfaces a tint (accent-subtle and the status tints, 8% light · 20% dark) is measured over: the page and a card.
// Over bg-sunken (zinc-50) status text on a light tint is about 4.3:1, so a tint is kept off bg-sunken (Diki, 12 December 2026).
export const TINT_SURFACES = ['bg', 'bg-raised'];

/** @type {Array<[string, string, number, string] | [string, string, number, string, string]>} */
export const PAIRS = LISTED.flatMap((p) => /** @type {Array<[string, string, number, string] | [string, string, number, string, string]>} */ (p[1].startsWith('fill')
  ? CONTROL_SURFACES.map((over) => [...p, over])
  : p[1].endsWith('-subtle') ? TINT_SURFACES.map((over) => [...p, over]) : [p]));
