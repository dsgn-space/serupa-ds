// The color pairs the system puts on screen, each with the WCAG 2.2 contrast it needs: 4.5:1 for text, 3:1 for
// icons, borders and the focus ring (and large text). tools/test/foundation.mjs checks every pair in every theme,
// and the Foundations/Contrast matrix page in Storybook shows each one's ratio, so the two can't disagree.
// Each entry is [foreground, background, needed ratio, what it is], and for a translucent background (the bg-control
// family) a fifth: the surface it is drawn over. A pair on a control fill is checked over each of CONTROL_SURFACES.
/** @type {Array<[string, string, number, string]>} */
const LISTED = [
  ['fg', 'bg', 4.5, 'Body text'],
  ['fg', 'bg-sunken', 4.5, 'Body text on a muted surface'],
  ['fg', 'bg-raised', 4.5, 'Body text on a raised card'],
  ['fg-muted', 'bg', 4.5, 'Muted text'],
  ['fg-muted', 'bg-sunken', 4.5, 'Muted text on a muted surface'],
  ['fg-muted', 'bg-raised', 4.5, 'Muted text on a raised card'],
  ['fg-inverse', 'bg-inverse', 4.5, 'Text on an inverse surface (Tooltip)'],
  ['fg', 'bg-neutral', 4.5, 'Secondary button text'],
  ['fg', 'bg-neutral-hover', 4.5, 'Secondary button text on hover'],
  ['fg', 'bg-neutral-pressed', 4.5, 'AvatarGroup\'s +N while it\'s held'],
  ['fg', 'bg-raised-pressed', 4.5, 'Text on a pressed control'],
  ['fg', 'bg-control', 4.5, 'Text in a field'],
  ['fg-muted', 'bg-control', 4.5, 'Placeholder in a field'],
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
  ['white', 'success', 4.5, 'Text on a success fill (a solid Badge)'],
  ['fg-warning', 'bg', 4.5, 'Warning text'],
  ['fg-warning', 'bg-sunken', 4.5, 'Warning text on a muted surface'],
  ['fg-warning', 'warning-subtle', 4.5, 'Warning text on its tint'],
  ['white', 'warning', 4.5, 'Text on a warning fill (a solid Badge)'],
  ['fg-info', 'bg', 4.5, 'Info text'],
  ['fg-info', 'bg-sunken', 4.5, 'Info text on a muted surface'],
  ['fg-info', 'info-subtle', 4.5, 'Info text on its tint'],
  ['white', 'info', 4.5, 'Text on an info fill'],
  ['info', 'bg', 3, 'An info icon or fill on the page (a graphic, WCAG 1.4.11; info text uses fg-info)'],
  ['info', 'bg-raised', 3, 'An info fill on a raised card (a dark theme lightens the light theme\'s sky-700 only this far)'],
  ['fg-accent', 'bg-raised', 4.5, 'Brand text and icons on a raised card'],
  ['danger', 'bg', 3, 'Destructive secondary button border'],
  // The resting control border (border-control) is soft by design (black at 15% in light, white at 15% in dark, so it
  // follows the surface): below the 3:1 WCAG 1.4.11 asks of a control's boundary, a deliberate exception. These pairs
  // hold it to 1.3:1, so it never fades out entirely; the focus ring and more contrast keep 3:1. Foundations and the
  // ACR state its floor in each mode, which tools/test/foundation.mjs keeps in step with the tokens.
  ['border-control', 'bg-control', 1.3, 'Field border, soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception, see Foundations, Form fields'],
  ['border-control', 'bg', 1.3, 'Field border on the page, soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception, see Foundations, Form fields'],
  ['fg-accent', 'bg-control', 3, 'The focus ring on a field'],
  ['danger', 'bg-control', 3, 'An invalid field border'],
  ['fg', 'bg-control-hover', 4.5, 'Text or an icon on a button in a field under the pointer'],
  ['fg', 'bg-control-pressed', 4.5, 'Text or an icon on a button in a field held down'],
  ['border-strong', 'bg', 1.3, 'A control edge (Meter and Progress track edge, Carousel dot, Stepper ring), soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception'],
  ['fg-secondary', 'bg-control-disabled', 4.5, 'A placeholder, affix or count in a read-only field'],
  ['fg-muted', 'bg-disabled', 3, 'The mark on a disabled control\'s fill (a checked box, a switch\'s thumb)'],
  ['fg-muted', 'bg-control-disabled', 3, 'Text in a disabled field'],
  ['chart-1', 'bg', 3, 'Chart series 1'],
  ['chart-1', 'bg-raised', 3, 'Chart series 1 on a raised card'],
  ['chart-2', 'bg', 3, 'Chart series 2'],
  ['chart-2', 'bg-raised', 3, 'Chart series 2 on a raised card'],
  ['chart-3', 'bg', 3, 'Chart series 3'],
  ['chart-3', 'bg-raised', 3, 'Chart series 3 on a raised card'],
  ['chart-4', 'bg', 3, 'Chart series 4'],
  ['chart-4', 'bg-raised', 3, 'Chart series 4 on a raised card'],
  ['chart-5', 'bg', 3, 'Chart series 5'],
  ['chart-5', 'bg-raised', 3, 'Chart series 5 on a raised card'],
  ['chart-6', 'bg', 3, 'Chart series 6'],
  ['chart-6', 'bg-raised', 3, 'Chart series 6 on a raised card'],
  ['chart-7', 'bg', 3, 'Chart series 7'],
  ['chart-7', 'bg-raised', 3, 'Chart series 7 on a raised card'],
  ['chart-8', 'bg', 3, 'Chart series 8'],
  ['chart-8', 'bg-raised', 3, 'Chart series 8 on a raised card'],
  ['chart-seq-5', 'bg', 3, 'The strong end of a sequential chart ramp'],
  ['chart-div-1', 'bg', 3, 'The low end of a diverging chart ramp'],
  ['chart-div-7', 'bg', 3, 'The high end of a diverging chart ramp'],
  ['chart-axis', 'bg', 3, 'Chart axis lines and ticks'],
  ['chart-label', 'bg', 4.5, 'Chart labels and legend text'],
  ['chart-label', 'bg-raised', 4.5, 'Chart labels on a raised card'],
  ['success', 'bg', 3, 'A Meter or Progress fill in success, on the page (its track is the page with a border-control edge)'],
  ['warning', 'bg', 3, 'A Meter or Progress fill in warning, on the page'],
  ['success', 'bg-raised', 3, 'A success fill on a raised card'],
  ['warning', 'bg-raised', 3, 'A warning fill on a raised card'],
  ['danger', 'bg-sunken', 3, 'A Meter fill in danger on a muted surface'],
  ['border-control', 'bg-sunken', 1.3, 'A field border on a muted surface, soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception, see Foundations, Form fields'],
  ['border-control', 'bg-raised', 1.3, 'A field border on a raised card, soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception, see Foundations, Form fields'],
  ['border-control', 'accent-subtle', 1.25, 'A field border on a primary-subtle row or zone, soft by design, under the 3:1 of WCAG 1.4.11, a deliberate exception, see Foundations, Form fields (the floor is the lowest theme, Cyan Dark at 1.28)'],
  ['border-strong', 'bg-sunken', 1.3, 'A control edge, or a Meter track edge, on a muted surface, soft by design'],
  ['border-strong', 'bg-raised', 1.3, 'A control edge, or a Meter track edge, on a raised card, soft by design'],
  ['separator-strong', 'accent-subtle', 1.25, 'A control edge on a selected row or tinted zone, soft by design'],
  ['fg-danger', 'bg-raised', 4.5, 'An error message on a raised card'],
  ['danger', 'bg-raised', 3, 'A danger border on a raised card'],
  ['fg-muted', 'bg-neutral', 3, 'A muted icon on a secondary fill (IconTile, EmptyState): icons only, not text'],
];

// An `accent` fill with no text on it (a checked box, a Switch that's on, a Progress, Slider or Meter fill, the selected
// day) is 3:1 on each of these (WCAG 1.4.11), or the theme gives it a `border-brand` edge that is: Yellow Light's yellow
// 500 is 1.9:1 on white inside a yellow 700 edge. tools/test/foundation.mjs checks it in every theme.
export const FILL_SURFACES = ['bg', 'bg-raised', 'bg-sunken'];

// The surfaces a translucent fill (bg-control and its states, a fill, a tint) sits on: the page, a card and a recess.
export const CONTROL_SURFACES = ['bg', 'bg-raised', 'bg-sunken'];

// The surfaces a tint (accent-subtle and the status tints, 8% light · 20% dark) is measured over: the page and a card.
// Over bg-sunken (zinc-50) text on a light tint falls to about 4.3–4.45:1; that gap is open in the token plan.
export const TINT_SURFACES = ['bg', 'bg-raised'];

/** @type {Array<[string, string, number, string] | [string, string, number, string, string]>} */
export const PAIRS = LISTED.flatMap((p) => /** @type {Array<[string, string, number, string] | [string, string, number, string, string]>} */ (p[1].startsWith('bg-control') || p[1].startsWith('fill')
  ? CONTROL_SURFACES.map((over) => [...p, over])
  : p[1].endsWith('-subtle') ? TINT_SURFACES.map((over) => [...p, over]) : [p]));
