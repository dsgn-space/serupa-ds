// Stylelint: the recommended rules for all the CSS, and for the components the system's own conventions
// (tools/lint/stylelint-serupa.mjs) and logical properties, so they work in right-to-left text.
/** @type {import('stylelint').Config} */
export default {
  extends: 'stylelint-config-recommended',
  plugins: ['./tools/lint/stylelint-serupa.mjs'],
  ignoreFiles: ['dist/**', 'storybook-static/**', 'site-static/**', 'node_modules/**', 'tokens.css', 'brands/**', 'src/styles/utilities.template.css'],
  rules: {
    'no-descending-specificity': null,
    'no-duplicate-selectors': null,
    'property-no-deprecated': [true, { ignoreProperties: ['-webkit-box-orient'] }],
    'declaration-property-value-no-unknown': [true, { ignoreProperties: { 'mix-blend-mode': ['plus-darker'], 'justify-content': ['baseline'] } }],
  },
  overrides: [
    {
      files: ['src/components/**/*.css'],
      rules: {
        'serupa/component-layer': true,
        'serupa/no-raw-value': true,
        'serupa/color-through-component-token': true,
        'serupa/focus-ring-outline': true,
        'serupa/no-physical-shorthand': true,
        'serupa/radius-through-role': true,
        'serupa/shadow-through-role': true,
        'serupa/outline-width-token': true,
        // No accent bar beside the selected or current row (GR407): the fill marks it. known: what keeps the accent by
        // design, by the component token each reads it through: the filled picks (a chosen value drawn as a primary
        // fill, like a checked Checkbox), and the markers Diki kept on 14 Nov 2026: the Tabs line, the Contents line,
        // BottomNav's current page and the Carousel's current dot.
        'serupa/no-accent-on-current': [true, { known: ['calendar-bg-selected', 'data-grid-bg-selected', 'pagination-bg-current', 'period-picker-current', 'period-picker-bg-selected', 'tabs-pill-bg-selected', 'tag-group-border-selected', 'tag-group-bg-selected', 'tag-group-text-selected', 'tabs-indicator', 'table-of-contents-line-current', 'bottom-nav-text-active', 'sidebar-item-text-active', 'navbar-link-text-active', 'bottom-nav-icon-bg-active', 'carousel-dot-active', 'calendar-edge-selected', 'pagination-edge-current', 'period-picker-edge-selected', 'tabs-pill-edge-selected', 'carousel-dot-edge-active'] }],
        // Colors come from tokens too (GR276): no hex, no named color (transparent and currentColor are fine), no
        // color function with literal channels. A relative color, oklch(from var(--token) …), says why in a comment.
        'color-no-hex': [true, { message: (c) => `${c} is a raw color: read a token, var(--<component>-<part>, var(--<color>))` }],
        'color-named': ['never', { ignoreProperties: ['/^mask/', '/^--srp-/'], message: (c) => `${c} is a raw color: read a token, var(--<component>-<part>, var(--<color>))` }],
        'function-disallowed-list': [['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'], { message: (f) => `${f}() makes a raw color: read a token, or mix tokens with color-mix()` }],
        // Selectors that reach into another block's elements today: the Input-based fields style .srp-input__field,
        // AvatarGroup .srp-avatar__frame, Image the dialog's body. Each goes
        // when Input, Avatar and Dialog get the component token or modifier it needs (SG2 follow-ups).
        'serupa/own-block': [true, { known: { Combobox: ['srp-input'], NumberInput: ['srp-input'], PasswordInput: ['srp-input'], SearchInput: ['srp-input'], AvatarGroup: ['srp-avatar'], Image: ['srp-dialog'] } }],
        // A specificity budget (79): no component selector above 0,5,0 (classes, attributes and pseudo-classes; no
        // IDs). An app's own CSS outside a layer beats srp.components at any specificity, but an app that puts its
        // styles in a layer after srp still has to match these, and a component that styles another (Field's Input)
        // has to outrank it. Today 29 selectors sit at 0,5,0; Card and Table each have one at 0,6,0 (below).
        'selector-max-specificity': ['0,5,0', { message: (s, max) => `"${s}" is more specific than ${max}: wrap the conditions in :where() or give the state a modifier class (79, specificity budget)` }],
        // BEM-style names: srp-block, srp-block__element, srp-block--modifier (and srp-block__element--modifier).
        'selector-class-pattern': ['^srp-[a-z0-9]+(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$', { resolveNestedSelectors: true, message: (c) => `"${c}" isn't a Serupa class name: srp-block, srp-block__element or srp-block--modifier, lowercase with hyphens` }],
        'property-disallowed-list': [
          ['left', 'right', '/^margin-(left|right)$/', '/^padding-(left|right)$/', '/^border-(left|right)(-|$)/', '/^border-(top|bottom)-(left|right)-radius$/', '/^scroll-(margin|padding)-(left|right)$/'],
          { message: 'Use the logical property (inset-inline-*, margin-inline-*, padding-inline-*, border-inline-*, border-*-start/end-radius), so the component works in right-to-left text.' },
        ],
        'declaration-property-value-disallowed-list': [
          { float: ['/^(left|right)$/'], clear: ['/^(left|right)$/'], 'text-align': ['/^(left|right)$/'] },
          { message: 'Use inline-start or inline-end (start or end for text-align), so the component works in right-to-left text.' },
        ],
      },
    },
    {
      // Over the 0,5,0 budget, each by one selector: Card's press (scale on :active, unless the press is on a control
      // inside the card) and Table's selected-row indicator in right-to-left text. They only go down.
      files: ['src/components/Card/Card.css', 'src/components/Table/Table.css'],
      rules: { 'selector-max-specificity': '0,6,0' },
    },
    {
      // Status and palette tones use fixed palette steps, checked for contrast in tools/test/badge.mjs, and the
      // state layer is black or white.
      files: ['src/components/Badge/Badge.css'],
      rules: { 'serupa/color-through-component-token': [true, { allowPalette: true }] },
    },
  ],
};
