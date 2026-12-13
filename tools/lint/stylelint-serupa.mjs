// The system's own CSS conventions as Stylelint rules, so the editor shows them while a component's CSS is written,
// not only the checks after a build. stylelint.config.mjs turns them on for src/components/; tools/test/stylelint-rules.mjs
// checks each one against CSS that should pass and CSS that shouldn't.
//   serupa/component-layer          every rule in the file is inside one @layer srp.components { … }
//   serupa/no-raw-value             values come from tokens: no number outside a var() but 0, 1em and fr shares, and
//                                   no pointer, not-allowed, grab or grabbing cursor that a cursor token names
//   serupa/color-through-component-token
//                                   a shared color (an alias like --fg, or a palette step like --blue-600) is read only
//                                   as a component token's default, var(--card-text, var(--fg)), so every color can be
//                                   overridden per component. Option allowPalette: palette steps are fine (Badge's tones)
//   serupa/focus-ring-outline       a focus ring is an outline (focus-ring-width, focus-ring-offset), not a box-shadow
//                                   ring, whose gap paints in one color and shows as a band on a tinted background.
//                                   Inset rings, for elements a scrolling container would clip (Tabs), are allowed
//   serupa/no-physical-shorthand    a box shorthand (padding, margin, inset, scroll-margin/padding, border-width/
//                                   color/style) whose right and left values differ, or a border-radius whose corners
//                                   differ left to right, is physical: it stays put in right-to-left text. Use the
//                                   -block / -inline longhands (padding-block, padding-inline-start) instead
//   serupa/radius-through-role      a component's corners read a radius role (radius-inner, -control, -surface,
//                                   -container, -pill), not a step of the rounded scale, so a brand that makes its
//                                   controls or surfaces rounder (or squarer) reaches every component (GR244).
//                                   rounded-none, rounded-xs (a hairline curve on a text mark) and rounded-full pass
//   serupa/shadow-through-role      a component's shadows read an elevation role (elevation-rest, -part, -raised,
//                                   -overlay, -modal), not a step of the shadow scale, so a theme that lifts its
//                                   surfaces differently reaches every component. shadow-none passes
//   serupa/outline-width-token     an outline is sized by an outline-width token (or focus-ring-width for a ring), not a
//                                   border-width one, so the outline scale (and its contrast-more step) reaches it
//   serupa/no-accent-on-current    where a selector marks an item as the selected, current or active one (aria-selected,
//                                   aria-current, --selected, --current, --active, --highlighted), no declaration reads
//                                   the accent (primary and its steps): the fill (--fill-secondary) marks a row, a neutral
//                                   line a tab, and the accent is kept for focus and for a chosen value. Option known:
//                                   ['calendar-bg-selected', …], the component tokens of filled picks that stay accent
//   serupa/own-block                a component's CSS styles its own blocks' elements (srp-block__element) only. Another
//                                   block it may position or size, or feed through that block's custom properties,
//                                   but not reach into, so a change inside one component can't break another. A block
//                                   belongs to the component whose CSS starts the most selectors with it. Option known:
//                                   { Folder: ['srp-block', …] } for the crossings not fixed yet
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import stylelint from 'stylelint';
import valueParser from 'postcss-value-parser';

const { createPlugin, utils: { report, ruleMessages, validateOptions } } = stylelint;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// The shared colors (tokens.json) and the component tokens (each folder's <name>.tokens.json), read once.
const colors = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens.json'), 'utf8')).color.tokens;
// An alias has a value per theme; a deprecated name of one ({bg-raised}) is an alias too. The rest is the palette.
const ALIASES = new Set(colors.filter((x) => (x.value && typeof x.value === 'object' && Object.keys(x.value).length > 1) || /^\{[^}]+\}$/.test(String(x.value))).map((x) => x.name));
const PALETTE = new Set(colors.filter((x) => !ALIASES.has(x.name)).map((x) => x.name));
const COMPONENT_TOKENS = new Set();
const components = path.join(ROOT, 'src', 'components');
for (const c of fs.readdirSync(components)) {
  for (const f of fs.readdirSync(path.join(components, c)).filter((f) => f.endsWith('.tokens.json'))) {
    const walk = (tree) => {
      for (const [k, v] of Object.entries(tree)) {
        if (k.startsWith('$') || !v || typeof v !== 'object') continue;
        if ('$value' in v) COMPONENT_TOKENS.add(v.$extensions['com.serupa'].cssVar.slice(2));
        else walk(v);
      }
    };
    walk(JSON.parse(fs.readFileSync(path.join(components, c, f), 'utf8')));
  }
}

// Which component's CSS each block (srp-input, srp-btn …) belongs to: the folder whose CSS starts the most selectors
// with it, so a block named unlike its folder (Button's srp-btn, Toast's srp-toaster) needs no list.
const OWNER = new Map();
{
  const starts = new Map();
  for (const c of fs.readdirSync(components)) {
    for (const f of fs.readdirSync(path.join(components, c)).filter((f) => f.endsWith('.css'))) {
      const css = fs.readFileSync(path.join(components, c, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const m of css.matchAll(/(?:^|[{},]\s*)\.srp-([a-z0-9]+(?:-[a-z0-9]+)*)(?![\w-])/g)) {
        const per = starts.get(m[1]) || new Map();
        per.set(c, (per.get(c) || 0) + 1);
        starts.set(m[1], per);
      }
    }
  }
  for (const [block, per] of starts) OWNER.set(block, [...per].sort((a, b) => b[1] - a[1])[0][0]);
}

const rule = (name, messages, check) => {
  const fn = (primary, secondary) => (root, result) => {
    if (!validateOptions(result, name, { actual: primary, possible: [true] })) return;
    check(root, (node, message, word) => report({ result, ruleName: name, message, node, word }), fn.messages, secondary || {});
  };
  fn.ruleName = name;
  fn.messages = ruleMessages(name, messages);
  return createPlugin(name, fn);
};

const layer = rule('serupa/component-layer', {
  outside: 'Put every rule in the one @layer srp.components { … } block, so a page\'s own CSS outside a layer wins over it',
  name: (n) => `A component's CSS goes in @layer srp.components, not @layer ${n}`,
  second: 'One @layer srp.components block per file: join this one to the first',
}, (root, flag, m) => {
  let seen = false;
  root.each((node) => {
    if (node.type === 'comment') return;
    if (node.type === 'atrule' && node.name === 'layer' && node.nodes) {
      if (node.params !== 'srp.components') flag(node, m.name(node.params));
      else if (seen) flag(node, m.second);
      seen = true;
      return;
    }
    flag(node, m.outside);
  });
});

// A number with or without a unit, as tools/test/foundation.mjs counts them in the built CSS.
const NUMBER = /^-?\d*\.?\d+(?:[a-z]+|%)?$/i;
// 0 = none or off; 1em = an icon box that follows its own font size; and any share of a grid's free space (1fr).
const ALLOWED = new Set(['0', '1em']);
// An opacity of 1 is shown in full, as 0 is hidden: the on and off of a fade, not a design value.
const OPACITY = new Set(['opacity', 'fill-opacity', 'stroke-opacity']);
// A number token turned into a percentage: var(--x, 0.2) * 100%, the token alone and nothing else in the calc().
const SHARE = /^var\([^()]*(?:\([^()]*\)[^()]*)*\)\s*\*\s*100%$/;
// The cursors with a token (cursor-interactive, -disabled, -grab, -grabbing): a raw one doesn't follow a theme's choice.
const CURSORS = { pointer: 'cursor-interactive', 'not-allowed': 'cursor-disabled', grab: 'cursor-grab', grabbing: 'cursor-grabbing' };
const raw = rule('serupa/no-raw-value', {
  rejected: (v, d) => `${v} in "${d}" isn't a token: use a var() (a spacing, sizing, border-width, radius, motion … token), or say why in a stylelint-disable comment`,
  cursor: (v) => `cursor: ${v} has a token: use var(--${CURSORS[v]}), so a theme that sets the arrow for buttons, or nothing for disabled, reaches it`,
}, (root, flag, m) => {
  root.walkDecls((decl) => {
    if (decl.prop.startsWith('--srp')) return;   // internal variables carry computed values between rules
    if (decl.prop === 'cursor' && CURSORS[decl.value.trim()]) flag(decl, m.cursor(decl.value.trim()), decl.value.trim());
    const full = OPACITY.has(decl.prop) && decl.value.trim() === '1';   // shown in full, as 0 is hidden
    valueParser(decl.value).walk((n) => {
      if (n.type === 'function' && n.value === 'var') return false;   // a token, with its default
      // A number token as a percentage, for color-mix(): calc(var(--badge-hover-layer, 0.1) * 100%).
      if (n.type === 'function' && n.value === 'calc' && SHARE.test(valueParser.stringify(n.nodes))) return false;
      if (full) return;
      if (n.type === 'word' && NUMBER.test(n.value) && !ALLOWED.has(n.value) && !n.value.endsWith('fr')) flag(decl, m.rejected(n.value, `${decl.prop}: ${decl.value.slice(0, 60)}`), n.value);
    });
  });
});

const color = rule('serupa/color-through-component-token', {
  rejected: (n) => `var(--${n}) is a shared color: read it through a component token, var(--<component>-<part>, var(--${n})), so it can be overridden per component`,
}, (root, flag, m, { allowPalette }) => {
  root.walkDecls((decl) => {
    valueParser(decl.value).walk((n) => {
      if (n.type !== 'function' || n.value !== 'var') return;
      const name = (n.nodes[0]?.value || '').replace(/^--/, '').replace(/\\/g, '');
      if (COMPONENT_TOKENS.has(name)) return false;   // its default is where the shared color belongs
      if (ALIASES.has(name) || (PALETTE.has(name) && !allowPalette)) flag(decl, m.rejected(name), `--${name}`);
    });
  });
});

const focus = rule('serupa/focus-ring-outline', {
  rejected: 'A focus ring is an outline (outline-width: var(--focus-ring-width), outline-offset: var(--focus-ring-offset)), not a box-shadow ring',
}, (root, flag, m) => {
  root.walkRules((r) => {
    if (!/:focus(?:-visible)?(?![\w-])/.test(r.selector) || /:focus-within/.test(r.selector)) return;
    r.walkDecls('box-shadow', (decl) => {
      if (/ring/.test(decl.value) && !/^\s*inset/.test(decl.value)) flag(decl, m.rejected, 'box-shadow');
    });
  });
});

// The box shorthands, top right bottom left, and border-radius, top-left top-right bottom-right bottom-left.
const BOX = /^(padding|margin|inset|scroll-(margin|padding)|border-(width|color|style))$/;
const physical = rule('serupa/no-physical-shorthand', {
  box: (p) => `${p} sets different right and left values, which don't swap in right-to-left text; use ${p.replace(/^(border)-(\w+)$/, '$1-inline-$2').replace(/^(?!border)(.*)$/, '$1-inline')} (and -block) instead`,
  radius: 'border-radius sets different corners on the left and right, which don\'t swap in right-to-left text; use border-start-start-radius and the other logical corners',
}, (root, flag, m) => {
  root.walkDecls((decl) => {
    const prop = decl.prop.toLowerCase();
    if (!BOX.test(prop) && prop !== 'border-radius') return;
    // The values around a "/" (border-radius's vertical radii) are compared on their own.
    const groups = [[]];
    for (const n of valueParser(decl.value).nodes) {
      if (n.type === 'div' && n.value === '/') groups.push([]);
      else if (n.type !== 'space' && n.type !== 'comment') groups.at(-1).push(valueParser.stringify(n));
    }
    if (BOX.test(prop)) {
      const v = groups[0];
      if (v.length === 4 && v[1] !== v[3]) flag(decl, m.box(prop), decl.value);
    } else if (groups.some((v) => (v.length === 2 && v[0] !== v[1]) || (v.length === 3 && (v[0] !== v[1] || v[1] !== v[2])) || (v.length === 4 && (v[0] !== v[1] || v[2] !== v[3])))) {
      flag(decl, m.radius, decl.value);
    }
  });
});

// Corners through the radius roles (GR244): the rounded scale's middle steps are what the roles point at, so a
// component that names one directly keeps its corners when a brand changes the role.
const RADIUS_PROP = /^(border(-(start|end)-(start|end)|-(top|bottom)-(left|right))?-radius|--[a-z0-9-]+-radius)$/;
const SCALE_STEP = /^--rounded-(sm|md|lg|xl|2xl|3xl|4xl)?$/;
const radiusRole = rule('serupa/radius-through-role', {
  rejected: (n) => `var(--${n}) is a step of the rounded scale: use the radius role it stands for (radius-inner, radius-control, radius-surface, radius-container or radius-pill), so a brand's corners reach this component`,
}, (root, flag, m) => {
  root.walkDecls((decl) => {
    if (!RADIUS_PROP.test(decl.prop.toLowerCase())) return;
    valueParser(decl.value).walk((n) => {
      if (n.type !== 'function' || n.value !== 'var') return;
      const name = n.nodes[0]?.value || '';
      if (SCALE_STEP.test(name)) flag(decl, m.rejected(name.slice(2)), name);
    });
  });
});

const SHADOW_STEP = /^--shadow-(2xs|xs|sm|md|lg|xl|2xl)$/;
const ELEVATION = { '2xs': 'elevation-rest', xs: 'elevation-rest', sm: 'elevation-part', md: 'elevation-raised', lg: 'elevation-overlay', xl: 'elevation-modal', '2xl': 'elevation-modal' };
const shadowRole = rule('serupa/shadow-through-role', {
  rejected: (n, role) => `var(--${n}) is a step of the shadow scale: use the elevation role it stands for (${role} is the same shadow today), so a theme's elevation reaches this component`,
}, (root, flag, m) => {
  root.walkDecls((decl) => {
    valueParser(decl.value).walk((n) => {
      if (n.type !== 'function' || n.value !== 'var') return;
      const name = n.nodes[0]?.value || '';
      const step = SHADOW_STEP.exec(name);
      if (step) flag(decl, m.rejected(name.slice(2), ELEVATION[step[1]]), name);
    });
  });
});

// The last compound of a selector (what the rule styles), past any combinator, with :is()/:where()/:not() kept.
const subject = (sel) => sel.split(/\s*[>+~]\s*|\s+(?![^(]*\))/).filter(Boolean).at(-1) || '';
const ownBlock = rule('serupa/own-block', {
  foreign: (cls, owner) => `.${cls} is inside ${owner}: style it there (a component token or a modifier on ${owner}), not from here, so a change inside ${owner} can't break this one`,
  stale: (block, folder) => `${block} is listed as known for ${folder}, but nothing here reaches into it any more: take it out of the list in stylelint.config.mjs`,
}, (root, flag, m, opts) => {
  const file = root.source?.input?.file;
  const folder = file && path.relative(components, file).split(path.sep)[0];
  if (!folder || folder.startsWith('..')) return;
  const known = new Set(opts.known?.[folder] || []), used = new Set();
  root.walkRules((r) => {
    if (r.parent?.type === 'atrule' && /keyframes/i.test(r.parent.name)) return;
    for (const sel of r.selectors) {
      const last = subject(sel).replace(/:(?:not|has)\((?:[^()]|\([^()]*\))*\)/g, '');
      for (const [, block] of last.matchAll(/\.srp-([a-z0-9]+(?:-[a-z0-9]+)*)__/g)) {
        const owner = OWNER.get(block);
        if (!owner || owner === folder) continue;
        if (known.has(`srp-${block}`)) used.add(`srp-${block}`);
        else flag(r, m.foreign(`srp-${block}__…`, owner), sel);
      }
    }
  });
  for (const k of known) if (!used.has(k)) flag(root, m.stale(k, folder));
});

// Outlines through the outline scale: a border-width token in an outline happens to match today, but the outline
// scale is the one a brand or contrast-more changes for outlines.
const outlineWidth = rule('serupa/outline-width-token', {
  rejected: (n) => `var(--${n}) is a border width: size an outline with an outline-width token (outline-width-1, -2) or focus-ring-width`,
}, (root, flag, m) => {
  root.walkDecls((decl) => {
    if (!/^outline(-width)?$/.test(decl.prop.toLowerCase())) return;
    valueParser(decl.value).walk((n) => {
      if (n.type !== 'function' || n.value !== 'var') return;
      const name = (n.nodes[0]?.value || '').replace(/^--/, '');
      if (/^border-width-/.test(name)) flag(decl, m.rejected(name), `--${name}`);
    });
  });
});

// The accent stays off "where you are" (GR407): a blue bar beside the current row, or a blue line under the current
// tab, competes with the focus ring, which is the one thing the accent is for there. The rule reads each selector's
// subject, so a selected parent's child (a tick inside a selected option) is the child's own business.
const CURRENT = /\[aria-(?:selected|current)|--(?:selected|current|active|highlighted)(?![a-z0-9-])/;
const noAccent = rule('serupa/no-accent-on-current', {
  rejected: (n, token) => `var(--${n}) is the accent on a selected or current item${token ? ` (the default of --${token})` : ''}: mark it with a fill (--fill-secondary or --accent-subtle), or --fg for a bar or line; the accent is for focus`,
}, (root, flag, m, opts) => {
  const known = new Set(opts.known || []);
  const name = (n) => (n.nodes[0]?.value || '').replace(/^--/, '');
  // top: the component token a nested default is read through, var(--tabs-indicator, var(--old-name, var(--accent))).
  const read = (decl, nodes, top) => {
    for (const n of nodes) {
      if (n.type !== 'function') continue;
      if (n.value !== 'var') { read(decl, n.nodes, top); continue; }
      const v = name(n);
      if (/^(?:accent|fg-accent)$/.test(v)) { if (!known.has(top) && !/(?:^|-)ring$/.test(top || '')) flag(decl, m.rejected(v, top), `--${v}`); } else read(decl, n.nodes.slice(1), top || v);
    }
  };
  root.walkRules((r) => {
    if (!r.selectors.some((sel) => CURRENT.test(subject(sel).replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '')))) return;
    r.walkDecls((decl) => { if (!/^outline/.test(decl.prop)) read(decl, valueParser(decl.value).nodes, ''); });
  });
});

export default [layer, raw, color, focus, physical, radiusRole, shadowRole, outlineWidth, ownBlock, noAccent];
