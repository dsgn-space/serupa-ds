---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** The color tokens are a smaller set named for their job: `bg-` for a fill, `fg-` for text and icons, `border-` for an edge. `--surface` is `--bg-raised`, `--surface-raised` `--bg-overlay`, `--background` `--bg`, `--surface-sunken` `--bg-sunken`, `--surface-secondary` `--bg-neutral`, `--surface-highlight` `--bg-overlay-hover`, `--text` `--fg`, `--text-muted` `--fg-muted`, `--text-brand` `--fg-brand`, `--text-danger` `--fg-danger`, `--field` and `--field-raised` `--bg-control`, `--field-border` `--border-control`, `--field-border-invalid` `--border-danger`, `--track` `--bg-control-sunken` (translucent: black at 10% in light, white at 20% in dark; solid zinc-200 and zinc-700 with more contrast, so text on it keeps 4.5:1), `--border-picture` `--picture-edge`, and 70 more. The four `--text-on-<status>` are one `--fg-on-status` (white), `--field-placeholder` and `--text-disabled` are `--fg-muted`, and the read-only, disabled and raised field tokens join `--bg-control-disabled` and `--border-control`. The other old names (`--text`, `--background`, `--control`, `--track` and the like), and their utility classes, still work and are deprecated until 22.0.0; the surface and field names are removed now (below). The names 20.0.0 deprecated are removed, and so is `--surface-highlight-indicator` with the 2px bar it colored (it matched the highlight by default; with more contrast a 2px bar stays, in `--fg`).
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
