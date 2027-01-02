# Serupa

A design system by **Diki**. Tokens, themes, utility classes and accessible React components that every project starts from, so new projects are quicker to build, look consistent, and pick up fixes with a version bump.

- **Token-driven.** Every color, size, space, radius, shadow, motion and type value is a design token. Components never hardcode a value.
- **A theme for every accent color.** Blue (the default), Violet, Emerald and 14 more, each light and dark and the same in everything but the brand color, switched with one attribute and no component changes.
- **Accessible by default.** WCAG 2.2 AA in every theme (contrast, target size, focus), full keyboard support, visible focus, correct roles and labels, checked by the test suite on every story in every theme.
- **Works anywhere.** ES modules for React 19 apps, or one script tag on a plain page. Fonts and icons ship inside the package; nothing loads from another server.

The documentation is Storybook: run `npm run storybook` in this repo and open http://localhost:6006. The same pages are also a site built with Serupa itself: `npm run site`, at http://localhost:6007. The foundations (colors, themes, type, spacing, motion and the utility classes) are written in `docs/foundations.md`; each component's guide is `src/components/<Name>/README.md`.

## Getting started

### 1. Install a released version from GitHub

```sh
npm install github:dsgn-space/serupa-ds#v21.5.0
```

Each release is a tag on [GitHub](https://github.com/dsgn-space/serupa-ds). From 14.3.0, the Releases page also carries the release file, its SHA-256 and a build attestation, GitHub's signed record that this repository's Release workflow built the file from the tagged commit.

**Or from GitHub Packages.** From 15.0.0 the package is `@diki-stwn/serupa-ds` on GitHub's npm registry too (never on the public npm registry). Add two lines to your project's `.npmrc`, with a GitHub token with the read:packages scope in `GITHUB_TOKEN`, then install it by version:

```ini
@diki-stwn:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```sh
npm install @diki-stwn/serupa-ds
```

Installed either way, the package is `@diki-stwn/serupa-ds` in your imports (`import { Button } from '@diki-stwn/serupa-ds'`). Before 15.0.0 it was `serupa-ds`: `npx serupa-migrate src --from 14 --write` rewrites the imports.

Always pin a tag (`#v21.5.0`), never `#main`, so an update only reaches your project when you choose it. Each release tag is prebuilt: it carries `dist/` and nothing runs on install, so npm only copies files. Released versions and what changed in each are in [CHANGELOG.md](CHANGELOG.md) and on the repository's Releases page.

To update later, change the tag in `package.json` (or run the install again with the new tag) and read the changelog entries in between. Major versions come with migration notes, collected under Upgrading on the docs' Changelog page, and `npx serupa-migrate src --from <your major>` makes the renames a script can make.

**Starting a new app?** `serupa-create` makes one with React, Vite and TypeScript, this release already installed, the stylesheets loaded in order, `theme.js` first in the page, a skip link and main landmark, a theme switch, and the CSS trimmed in `npm run build`:

```sh
npx --package=github:dsgn-space/serupa-ds#v21.5.0 serupa-create my-app
cd my-app
npm install
npm run dev
```

Add `--brand violet`, `--brand emerald` or any other accent color for another brand. Then steps 2 and 3 below are done for you.

To start on a whole page instead of the small form, add `--template` and a pattern's name: `--template dashboard`, `--template settings-form`, `--template sign-in`, or any other pattern `--template` alone lists. The pattern and the blocks it builds on go into `src/serupa/` as source the app owns, the way `serupa-add` writes them, and `App.tsx` renders it with its demo data.

### 2. Load the styles and use the components

In a React app (Vite, Next.js, Remix):

```js
import '@diki-stwn/serupa-ds/tokens.css';
// import '@diki-stwn/serupa-ds/brands/violet.css';   // a brand other than blue: its own file, after tokens.css
import '@diki-stwn/serupa-ds/base.css';     // page defaults; leave out when adding the system to an existing app
import '@diki-stwn/serupa-ds/bundle.css';   // or components.css, plus utilities.css if you use the classes
import { Button, Field, Input } from '@diki-stwn/serupa-ds';

export function SignUp() {
  return (
    <form>
      <Field label="Email" required><Input type="email" /></Field>
      <Button type="submit">Create account</Button>
    </form>
  );
}
```

React 19 is a peer dependency, so the components use your app's React, and they render on the server too. Types ship with the package. They build on React's, so a TypeScript project also needs `@types/react` 19, an optional peer dependency that a JavaScript project can leave out.

In React Server Components (the Next.js App Router), import them straight into a server component. The interactive ones (Button, Dialog, Combobox…) are client components (`"use client"`); layout and text (Container, Stack, Grid, Heading, Text, Divider…) render on the server, and so do the helpers `buttonClass`, `paginationRange`, `formatFileSize` and `initials`.

Load `tokens.css` first: the styles read every value from it. The styles sit in cascade layers, in this order: `srp.tokens`, `srp.base`, `srp.components`, `srp.utilities`. Your own CSS outside a layer always wins over them, whatever order the files load in, so overriding a component needs no `!important` or extra specificity. If your app uses layers too, place the system's where you want them, such as `@layer reset, srp, app;` (the `srp.*` layers sit inside `srp`).

On a plain page without a bundler:

```html
<html lang="en" data-brand="blue" data-mode="auto">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Hello · Example</title>
  <script src="dist/theme.js"></script>
  <link rel="preload" href="fonts/InterVariable-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="tokens.css">
  <link rel="stylesheet" href="dist/base.css">
  <link rel="stylesheet" href="dist/components.css">   <!-- not bundle.css: 1.1 MB of utility classes would hold up the first paint -->
</head>
<body>
  <main id="root"></main>
  <script src="dist/lib/react.production.min.js"></script>
  <script src="dist/lib/react-dom.production.min.js"></script>
  <script src="dist/serupa.iife.js"></script>   <!-- puts the components on window.Serupa -->
</body>
</html>
```

### 3. Pick a theme

Set the brand and mode on `<html>` and load `theme.js` first in `<head>`, so the page follows the visitor's light or dark setting without a flash:

```html
<html data-brand="blue" data-mode="auto">   <!-- brand: blue, violet, emerald… any accent color; mode: auto | light | dark -->
```

A server-rendered app can save the request by pasting the text of `dist/theme.js` into an inline `<script>` in `<head>` (give it a nonce under a strict Content Security Policy); the file is written so it works inline. If both the inline copy and the file end up on a page, the second one does nothing, so the first keeps running the theme.

Or set one theme directly on any element: `data-theme="violet-dark"`. A theme switch with theme.js changes every color at once: after the first paint, where the browser has View Transitions, the whole page crossfades to the new theme in one piece (style it with `:active-view-transition-type(serupa-theme)`); elsewhere, and with reduced motion, it switches at once. Either way each control's own color transition is finished, so controls don't each fade on their own, while motion runs on (a menu fading out as "Dark" is picked, a switch sliding). `onChange` runs once the new theme is on. To switch a section yourself, do it inside `withoutTransitions(() => section.setAttribute("data-theme", "violet-dark"), section)` for the same effect. With theme.js loaded, a `data-theme` on `<html>` (and no `data-brand` or `data-mode`) is the page default, so it isn't replaced. See Foundations › Themes in Storybook (`docs/foundations.md`).

### 4. Ship it

`bundle.css` holds the utility classes (about 1.1 MB). For production, trim it to the classes your code uses. With Vite, add the plugin that comes with the package, and keep importing `bundle.css` as above:

```js
// vite.config.js
import react from '@vitejs/plugin-react';
import { serupaPurge } from '@diki-stwn/serupa-ds/purge';

export default { plugins: [react(), serupaPurge()] };
```

`vite build` then ships the component styles (about 590 KB) and only the utility classes your code uses; the dev server keeps every class, so a class you add shows at once. It reads whichever of `src/`, `index.html`, `app/`, `pages/` and `components/` your project has (or `content: ['src', 'docs']`), and trims only Serupa's stylesheets, never your own CSS. With Next.js, name it as a PostCSS plugin (with options: `['@diki-stwn/serupa-ds/purge', { components: true }]`):

```js
// postcss.config.mjs
export default { plugins: ['@diki-stwn/serupa-ds/purge'] };
```

With webpack, or a stylesheet that `@import`s `bundle.css`, call the plugin:

```js
// postcss.config.mjs
import { serupaPurgePostcss } from '@diki-stwn/serupa-ds/purge';

export default { plugins: [serupaPurgePostcss()] };
```

Without a bundler, run `serupa-purge` from your project's folder; it reads the installed `bundle.css` (or `--css <file>`):

```sh
npx serupa-purge src -o public/bundle.min.css
```

Class names must appear whole in your code: name the ones it builds at runtime (`"grid-cols-" + n`) with `keep: ['grid-cols-2', '@safelist.txt']` in either plugin, or `--keep` on the command line.

To also drop the styles of components your code never names, pass `components: true` (or `--components`): an app that only uses Button gets about 47 KB instead of 590 KB. An app made with `serupa-create` has it on. A component counts as used when its name appears in your sources (`<Button`, `import { Button }`, `Serupa.Button`), and the components it needs come along (IconButton brings Button and Icon).

```sh
npx serupa-purge src -o public/bundle.min.css --components
```

To start a screen from a ready-made one, `serupa-add` writes a pattern (Dashboard, Sign in, Settings form, Team members, …) or a block (Page header, Pricing, Stats row, …) into the app as source to change, with the blocks it builds on and its imports pointed at the package. Each one's Storybook page shows it working. A file the app has already changed is left alone unless you pass `--force`:

```sh
npx serupa-add                     # every pattern and block, with what it's for
npx serupa-add Dashboard           # src/serupa/Dashboard.tsx, with PageHeader, StatsRow, ActivityFeed and EmptyStates
npx serupa-add sign-in --to app/ui # another folder
```

To see how a product uses Serupa, run `serupa-usage` on its sources. It lists each component it renders, how often, in how many files and with which props, the components it never uses, and the plain elements it writes where a component would do (a `<button>` where Button gives the focus ring, loading state and theme). `--json` prints the same numbers for a dashboard or a comparison between releases:

```sh
npx serupa-usage src
```

### What's in the package

| File | What it is |
| --- | --- |
| `tokens.css` | Every token as a CSS variable, the blue themes, and the fonts. Load it first. |
| `brands/<brand>.css` | One brand other than blue (`brands/violet.css`): its light and dark themes, about 0.6 KB gzipped. Load it after `tokens.css` for each brand the app uses. `brands/all.css` holds every one, for an app where people switch brands. |
| `dist/base.css` | Page defaults (font, colors, focus style, reduced motion, print), all inside `:where()` so any class wins. When printing, filled controls (Button, Badge, Progress, checked boxes) keep their colors, toasts, tooltips and open menus and pickers are left out, `data-print="hide"` leaves out anything marked only for the screen, and `data-print-urls` on a container prints each outside link's address after it. |
| `dist/components.css` | The component styles (`srp-*`), about 590 KB (76 KB gzipped, 58 KB with Brotli). |
| `dist/utilities.css` | The utility classes: layout, spacing, sizing, type, the role colors (`bg-bg-brand`, `text-fg-muted`), borders, shadows, motion and interaction. No palette steps, masks, gradients, filters or rotate and scale: write those in your own CSS from the tokens (`var(--red-500)`). |
| `dist/bundle.css` | `components.css` + `utilities.css`. |
| `dist/index.js`, `dist/index.d.ts` | The components as ES modules, with types. |
| `dist/serupa.iife.js` | The components for a plain page (`window.Serupa`). |
| `dist/serupa-icons.iife.js` | Every Material Symbol by name, for a plain page. `serupa.iife.js` loads it from its own folder when an Icon needs it, so keep the two together. |
| `dist/theme.js` | Automatic dark mode and the theme switcher API. |
| `dist/debug.js` | A debug overlay for finding why a screen looks off. Load it, then add `?serupa-debug` to the page's address: every component gets a dashed outline, and pointing at one shows its name, variant and size, its state and the component tokens set on it. It also checks the color pairs against WCAG contrast where they're drawn, so a color token you override can't quietly fail: the console lists the failures on the page, and the panel adds those on the component. A Theme panel in the corner switches brand, mode, contrast, density, radius, shadow and type scale live, and checks the colors again in each. Escape turns it off. `Serupa.debug.inspect(element)`, `Serupa.debug.contrast(element)` and `Serupa.debug.theme(settings)` do the same from code. Leave it out of production. |
| `dist/eslint.js` (`@diki-stwn/serupa-ds/eslint`) | Tells eslint-plugin-jsx-a11y what each component renders, so your lint checks `<Image>` and `<IconButton>` as it checks `img` and `button`. See Getting started in Storybook. |
| `dist/stylelint.js` (`@diki-stwn/serupa-ds/stylelint`) | A Stylelint config for your own CSS: it flags a color, a spacing length, a radius, or a duration or easing written out where a token belongs. See Getting started in Storybook. |
| `dist/testing.js` (`@diki-stwn/serupa-ds/testing`) | For your app's own tests. Testers that drive a widget as people do: `combobox()`, `menu()`, `tabs()`, `table()`, `calendar()` and `datePicker()` (`await combobox(field, { user }).choose('Canada')`), finding parts by role and name so your tests don't depend on Serupa's markup. And `forEachTheme(page, fn)`, which draws a Playwright page in each theme, with transitions off and the color scheme to match, and calls `fn` so you can take a screenshot in each. See Guides › Testing your app in Storybook. |
| `dist/purge.js` (`@diki-stwn/serupa-ds/purge`) | `serupaPurge()` for Vite and `serupaPurgePostcss()` for PostCSS: they trim `bundle.css` in your build to the utility classes your code uses, as `serupa-purge` does. See Ship it above. |
| `tokens.json`, `design-tokens/` | The tokens as data, and in the W3C format for Figma and Style Dictionary. Both are made from `tokens/serupa.tokens.json` in the repository. |

### For your own components

The package also exports what the components use themselves, so a component you build follows the same settings. Guides › Customizing components in the docs gives each one an example (`docs/Customizing.mdx`):

| Export | What it gives |
| --- | --- |
| `useSerupa()` | The nearest `SerupaProvider`'s settings: `locale`, `labels` (the built-in words), `icons` and `platform`. |
| `useLocale(own?)` | The locale the components use: `own` when given, else the provider's, else the browser's (`en-US` in server HTML until hydrated). |
| `useCollator(options?)` | An `Intl.Collator` for that locale, to sort the way people expect. |
| `plural(locale, count, forms)` | The words for `count` in that language's plural rules (`one`, `few`, `many`, … and `other`), with `#` replaced by the count: for labels in languages with more than "1" and "the rest". |
| `announce(text, { assertive? })` | Says `text` to screen readers through the components' live regions, which move into an open Dialog or Drawer so it's heard there too. `assertive` interrupts: only for errors. |
| `announcePage({ title?, focus? })` | After a client-side route change, does what a full page load would: focuses the new page's main heading (the `h1` in `<main>`, made focusable with `tabindex="-1"`) and says its title (`document.title` by default) to screen readers, unless the focused heading already says it. `focus` takes an element or a selector, or `false` to leave focus where it is. Call it in an effect once the new page has rendered. |
| `withViewTransition(update, { types? })` | Runs a state change as a View Transition, so what it moves glides to its new place instead of jumping: a list reordered or filtered, a card expanded, a layout switched. Mark what should travel with `view-transition-name` or the `view-transition-match` class. It uses `motion-change-md` with `ease-move`, only crossfades under reduced motion, and applies the change at once where View Transitions are missing. |
| `withoutTransitions(change, element?)` | Runs `change`, such as setting `data-theme` on a section, and finishes the color transitions it starts inside `element` (the whole page by default), so a section's new theme arrives at once instead of fading control by control. Motion runs on. `theme.js` does this for the page's own theme switch. |
| `useBreakpoint(name, { serverValue? })` | Whether the screen is at least `'sm'` (640px), `'md'` (768px), `'lg'` (1024px), `'xl'` (1280px) or `'2xl'` (1536px) wide: the `screen-*` tokens, so markup the hook picks switches at the same width as the `md:` utilities around it. Kept up to date as the window resizes. |
| `useMediaQuery(query, { serverValue? })` | Whether any CSS media query matches now, such as `'(hover: hover)'`, kept up to date. Server HTML and hydration use `serverValue` (default `false`) and the browser's answer follows right after, so nothing mismatches. Prefer CSS where it can do the job: a hook is for when the markup itself changes. |
| `useReducedMotion()` | Whether to show less motion: the visitor asked for it, or your app's own setting put `data-motion="reduce"` on `<html>`. Use it to skip an animation you run from JavaScript (a smooth scroll, a count going up). CSS transitions already follow both through the motion tokens. |
| `prefersReducedMotion(el?)` | The same answer once, outside rendering (an event handler, an effect), for `el`'s section of the page. |
| `useCopyToClipboard({ copiedLabel?, announce?, timeout? })` | CopyButton's copying for a control that isn't a CopyButton, such as a "Copy link" menu item: `copy(value)` resolves `true` once it's on the clipboard (`false` when the browser refuses), `copied` stays true for `timeout` ms, and it says "Copied", or why it couldn't, to screen readers unless `announce` is `false`. It works inside a modal Dialog and where the clipboard API is refused. |

```tsx
import { announce, useLocale } from "@diki-stwn/serupa-ds";

function SavedAt({ at }: { at: Date }) {
  const locale = useLocale();
  return <span>{at.toLocaleTimeString(locale)}</span>;
}

announce("Draft saved");
```

```tsx
import { announcePage } from "@diki-stwn/serupa-ds";

// In the app's layout, with your router's location
function RouteAnnouncer({ path }: { path: string }) {
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) { first.current = false; return; }   // the first load is the browser's to announce
    announcePage();
  }, [path]);
  return null;
}
```

```tsx
import { Button, Menu, MenuItem, toast, useBreakpoint, useCopyToClipboard } from "@diki-stwn/serupa-ds";

function ShareMenu({ url }: { url: string }) {
  const wide = useBreakpoint("md");
  const { copy } = useCopyToClipboard({ announce: false });   // the toast says it
  return (
    <Menu trigger={<Button variant="secondary">{wide ? "Share project" : "Share"}</Button>}>
      <MenuItem icon="link" onSelect={() => { void copy(url).then((ok) => toast(ok ? "Link copied" : "Couldn't copy the link")); }}>Copy link</MenuItem>
    </Menu>
  );
}
```

```tsx
import { withViewTransition } from "@diki-stwn/serupa-ds";

function Cards({ items }: { items: { id: string; title: string }[] }) {
  const [sorted, setSorted] = React.useState(items);
  const sortByTitle = () => withViewTransition(() => setSorted((s) => [...s].sort((a, b) => a.title.localeCompare(b.title))));
  return <>
    <button onClick={sortByTitle}>Sort by title</button>
    <ul className="stagger">{sorted.map((c) => <li key={c.id} className="view-transition-match animate-enter">{c.title}</li>)}</ul>
  </>;
}
```

[Localization](docs/Localization.mdx) has more on the provider.

### How the utility classes read tokens

Every utility class works on its own, with no framework or build step, and every class whose value is on a scale reads it from its token: `p-4` is `var(--spacing-4)`, `duration-300` is `var(--duration-300)`. Change a token on a page and its classes follow. Three deliberate exceptions: breakpoints (CSS can't read variables inside `@media`), shadow classes (they write the token's shape out so a color class can recolor it), and `rounded-full` (9999px). Border and divide style classes (`border-dashed`) only change a line that a width class draws, so the system needs no CSS reset.

The palette has 19 color families with 11 shades each (`50`–`950`) plus `white` and `black`, and alias tokens that give colors a job (`accent`, `fg`, `separator`…). Build with the aliases; they change per theme.

## Components

React components, styled only with this system's tokens. Each one's guide (when to use it, when not to, props, keyboard and accessibility notes, component tokens) is on its Storybook page and in `src/components/<Name>/README.md`.

Storybook's sidebar lists them by group: Actions, Forms, Feedback, Overlays, Navigation, Content, and Layout and type (each component's stories file names its group in its `title`). The folders are in [`src/components/`](src/components/).

<!-- components:start (written by tools/build/registry.mjs) -->

### Actions

| Component | What it's for |
| --- | --- |
| [Button](src/components/Button/README.md) | Triggers an action: submitting a form, opening a dialog, confirming or canceling. |
| [ButtonGroup](src/components/ButtonGroup/README.md) | Related buttons side by side, or stacked: joined into one control with shared borders (the default), or spaced apart. |
| [CopyButton](src/components/CopyButton/README.md) | A button that copies text to the clipboard: an API key, an invite link, a command. |
| [Fab](src/components/Fab/README.md) | A floating action button: the one main action of a screen, such as "New project" or "Compose", in a round, raised button fixed to a corner. |
| [FabMenu](src/components/FabMenu/README.md) (beta) | A floating action button that opens a few related actions, such as "New document", "New folder" and "Upload a file", when a screen's main action comes in kinds. |
| [IconButton](src/components/IconButton/README.md) | A button that shows only an icon: a menu trigger, a close button, a toolbar action. |
| [Link](src/components/Link/README.md) | An inline text link: underlined, in the primary color or the surrounding text's. |
| [SplitButton](src/components/SplitButton/README.md) (beta) | A main action joined to an arrow button that opens a menu of other ways to do it: Publish, with Schedule and Save as draft one click away. |
| [ToggleButton](src/components/ToggleButton/README.md) | A Button that stays on or off, for a setting that applies right away: bold in a text editor, mute, show the grid. |
| [ToggleGroup](src/components/ToggleGroup/README.md) | A set of [ToggleButtons](src/components/ToggleButton/README.md) that share one value: one on at a time, such as text alignment or a view mode, or any number, such as bold, italic and underline. |
| [Toolbar](src/components/Toolbar/README.md) | A set of controls, such as an editor's formatting buttons, that takes one Tab stop instead of one per control. |

### Content

| Component | What it's for |
| --- | --- |
| [Accordion](src/components/Accordion/README.md) | A stack of items whose content shows and hides under a title button: FAQs, settings groups, long forms split into sections. |
| [Attachment](src/components/Attachment/README.md) (beta) | A file shown as one compact row: an icon for its kind, the name, the kind and size, and, while it uploads, a bar. |
| [Avatar](src/components/Avatar/README.md) | A small picture of a person (a circle) or of a team, project or organization (a square). |
| [AvatarGroup](src/components/AvatarGroup/README.md) | Avatars in an overlapping row, such as the people on a project or the assignees of a task. |
| [Card](src/components/Card/README.md) | A surface that groups related content and its actions: a summary, a settings panel, an item in a grid. |
| [Carousel](src/components/Carousel/README.md) | One slide at a time, with previous and next buttons, a dot per slide and swipe. |
| [Chat](src/components/Chat/README.md) (beta) | A conversation: messages in a log that stays at the newest one while the reader is there, day dividers, and a composer where Enter sends. |
| [CodeBlock](src/components/CodeBlock/README.md) (beta) | Code for people to read and copy: an install command, a config file, an example. |
| [DataGrid](src/components/DataGrid/README.md) (beta) | A grid of cells people work on in place, like a spreadsheet: move with the arrow keys, edit a cell where it is, select a range, and copy or paste a block to and from a spreadsheet. |
| [DescriptionList](src/components/DescriptionList/README.md) (beta) | A list of terms and their details: a record's fields on a detail page, an order's subtotal and total, a dialog of keyboard shortcuts. |
| [Duration](src/components/Duration/README.md) | How long something takes or took, written the way the reader's locale writes it: "1 hr, 30 min", "1 jam, 30 menit", "1 hour, 30 minutes", "1h 30m" or "1:30:00". |
| [FormattedDate](src/components/FormattedDate/README.md) | Writes a date, a time or a range of dates the way the reader's language does: "November 20, 2026" in English, "20 November 2026" in Indonesian, "٢٠ نوفمبر ٢٠٢٦" in Egyptian Arabic. |
| [FormattedNumber](src/components/FormattedNumber/README.md) | Writes a number the way the reader's language does: `1.234,5` in Indonesian, `1,234.5` in English, `١٬٢٣٤٫٥` in Egyptian Arabic. |
| [Highlight](src/components/Highlight/README.md) | Shows text with the parts that match a search marked, ignoring case and accents, for search results, [Combobox](src/components/Combobox/README.md) options and a command palette. |
| [Icon](src/components/Icon/README.md) | Shows one icon as an inline SVG: from Material Symbols, always in the **Rounded** style with **Fill** on, or one of your own custom icons. |
| [IconTile](src/components/IconTile/README.md) | An icon centered in a tinted rounded square (or a circle), to mark what a card, a settings row or an empty state is about at a glance. |
| [Image](src/components/Image/README.md) | A picture in a frame: a fixed ratio, rounded corners, a placeholder while it loads and a fallback if it fails. |
| [Kanban](src/components/Kanban/README.md) (beta) | A board of columns of cards, such as a sprint or a sales pipeline, that people move by dragging a handle, by keyboard, or from each card's "Move to…" menu. |
| [Kbd](src/components/Kbd/README.md) | Shows a keyboard key or shortcut as keycaps, in help text, tooltips, menus and empty states. |
| [Lightbox](src/components/Lightbox/README.md) | A set of pictures shown full size, one at a time, over the page. |
| [List](src/components/List/README.md) | Rows of related things: people, files, notifications, settings. |
| [Logo](src/components/Logo/README.md) (beta) | The product's logo at a set height, with a version for dark themes and a small mark for narrow screens. |
| [MaskedValue](src/components/MaskedValue/README.md) (beta) | Shows a sensitive value with most of it hidden behind bullets, keeping just enough for its owner to recognize it: "•••• 1208" for a card, "a••••" for an email. |
| [QRCode](src/components/QRCode/README.md) (beta) | Draws a QR code from a value, such as a payment link, a sign-in link or an authenticator setup string, so a phone can pick it up from the screen. |
| [Quote](src/components/Quote/README.md) (beta) | Quoted words with who said them, for a testimonial, a pull quote, or a quote in a page that isn't [Prose](src/components/Prose/README.md). |
| [RelativeTime](src/components/RelativeTime/README.md) | Says how long ago, or how far ahead, a moment is, in the reader's language: "3 minutes ago", "yesterday", "in 2 hours". |
| [ShowMore](src/components/ShowMore/README.md) (beta) | Long text cut after a few lines, with a "Show more" button at the end of the last line that shows the rest. |
| [SortableList](src/components/SortableList/README.md) | A list people put in their own order: tasks by priority, steps in a flow, columns in a table. |
| [Table](src/components/Table/README.md) | A data table built on native table markup: a header row, body rows and an optional footer, in a bordered frame that scrolls sideways when the table is too wide. |
| [TagGroup](src/components/TagGroup/README.md) (beta) | Short labels people remove or pick: the labels on a ticket, the recipients of a message, the skills on a profile. |
| [Watermark](src/components/Watermark/README.md) (beta) | Repeats the viewer's name, or a word such as "Draft", faintly across a document preview or a whole screen, so a screenshot, a photo of the screen or a printout shows where it came from. |

### Data display

| Component | What it's for |
| --- | --- |
| [Chart](src/components/Chart/README.md) (beta) | A line, bar or area chart of a few series over the same categories, such as visitors per month or orders per region, a donut of one series' shares, such as traffic by source, or a heatmap of a grid of values, such as orders by weekday and hour. |
| [Countdown](src/components/Countdown/README.md) | Shows the time left until a moment, as a clock ("4:59") or in words ("4 minutes, 59 seconds"), and keeps itself up to date. |
| [EventCalendar](src/components/EventCalendar/README.md) (beta) | A month of events: meetings, deadlines, bookings. |
| [Sparkline](src/components/Sparkline/README.md) (beta) | A small trend line that sits in a sentence, a table cell or a stat card, with a dot on the latest value. |
| [StatTile](src/components/StatTile/README.md) (beta) | One key number on a card, for the top of a dashboard: what it is, the number, how it changed since the period before (in words, with an arrow), and an optional trend line. |
| [StatusTracker](src/components/StatusTracker/README.md) (beta) | A strip of bars, one a day, for uptime or a job's history: up, degraded, down or no data. |
| [Timeline](src/components/Timeline/README.md) | An ordered list of events, each with a marker on a line that joins them, a title, a time and optional content. |

### Feedback

| Component | What it's for |
| --- | --- |
| [Alert](src/components/Alert/README.md) | A message about the page or a task: something saved, something to know, something that went wrong. |
| [Badge](src/components/Badge/README.md) | A short label for a status, a count or a category. |
| [EmptyState](src/components/EmptyState/README.md) | What a page or a panel shows when there's nothing in it yet, or nothing matches: an icon, a few words saying what's empty, what it means, and the action that fills it. |
| [ErrorBoundary](src/components/ErrorBoundary/README.md) | Catches an error thrown while rendering anything inside it and shows a message with "Try again" in its place, so one broken widget doesn't blank the whole page. |
| [Illustration](src/components/Illustration/README.md) (beta) | A small pixel drawing for an empty state, an error page or a finished flow. |
| [Loader](src/components/Loader/README.md) | Shows that something is loading when you can't say how far along it is. |
| [Meter](src/components/Meter/README.md) | Shows a measurement within a known range: storage used, a plan's seats, a password's strength, a battery level. |
| [OfflineBanner](src/components/OfflineBanner/README.md) (beta) | Says when the connection drops and when it comes back, on screen and to screen readers. |
| [Progress](src/components/Progress/README.md) | Shows how far along a task is when you can tell: an upload, a setup, a quota. |
| [SaveStatus](src/components/SaveStatus/README.md) | A small line that says whether autosaved changes are safe: "Saving…", "Saved 2 minutes ago", or "Couldn't save" with a Try again button. |
| [Skeleton](src/components/Skeleton/README.md) (beta) | Gray placeholder shapes where content is loading, so the layout is already in place and nothing jumps when the content arrives. |
| [Toast](src/components/Toast/README.md) | A short message that confirms something happened ("Changes saved", "Moved to trash") without getting in the way. |

### Forms

| Component | What it's for |
| --- | --- |
| [Calendar](src/components/Calendar/README.md) | A month of days to pick one from, with full keyboard navigation. |
| [CascadeSelect](src/components/CascadeSelect/README.md) (beta) | One choice made through a hierarchy, such as Provinsi › Kabupaten/Kota › Kecamatan or Category › Subcategory › Item. |
| [Checkbox](src/components/Checkbox/README.md) | A native checkbox with its label, for turning one option on or off, or picking any number from a list: as plain rows, as cards with a sentence or a price, or as small tiles. |
| [ColorPicker](src/components/ColorPicker/README.md) | Picks a color from a set of swatches, or any color by its hex code or with the browser's own picker. |
| [Combobox](src/components/Combobox/README.md) | A text field with a list of options that narrows as you type: pick a country, an assignee, a project. |
| [DateField](src/components/DateField/README.md) (beta) | A date people know or copy from a document, such as a date of birth or a passport's expiry, typed as day, month and year in three boxes, in the locale's order. |
| [DatePicker](src/components/DatePicker/README.md) | A date field: people type a date, or pick one from a calendar that opens under the field. |
| [DateRangePicker](src/components/DateRangePicker/README.md) | Two date fields for the start and end of a range (a stay, a report period, a filter), with a popup of two months to pick both. |
| [ErrorSummary](src/components/ErrorSummary/README.md) | After a form fails to submit, a box at the top of the form that says what's wrong, with each error a link to its field. |
| [Field](src/components/Field/README.md) | A label, an optional hint and a message (an error, a warning or "checking…") around one form control, wired up for screen readers. |
| [FieldList](src/components/FieldList/README.md) (beta) | Rows people add and remove in a form, such as phone numbers, emergency contacts or the lines of an invoice. |
| [FileUpload](src/components/FileUpload/README.md) | A drop area with a button for choosing files, and the chosen files listed under it with their size and a remove button. |
| [FilterBar](src/components/FilterBar/README.md) (beta) | The filters on a list or a table, as a row of chips. |
| [Form](src/components/Form/README.md) (beta) | A `<form>` checked against one schema. |
| [ImageCropper](src/components/ImageCropper/README.md) (beta) | A picture in a frame of a fixed shape, which people move and zoom to choose the part to keep: a profile photo, a team logo, a cover. |
| [InlineEdit](src/components/InlineEdit/README.md) | Text people can change where it is: a project name, a card title, a slug. |
| [Input](src/components/Input/README.md) | A single-line text field in three sizes (24, 32 and 44px, like Button), with room for icons, a prefix or suffix, a mask, a count and buttons inside it. |
| [MentionInput](src/components/MentionInput/README.md) (beta) | A multi-line text field where typing "@" opens a list of people to mention, at the caret. |
| [NumberInput](src/components/NumberInput/README.md) | A field for a number, with − and + buttons at the end. |
| [PasswordInput](src/components/PasswordInput/README.md) | A password field with a button at the end that shows and hides what was typed, so people can check it before they submit. |
| [PeriodPicker](src/components/PeriodPicker/README.md) (beta) | A month, a quarter or a year, picked from a grid: for a report's month, a billing period or a dashboard's quarter. |
| [PhoneInput](src/components/PhoneInput/README.md) | A phone number field with a country menu at the start. |
| [PinInput](src/components/PinInput/README.md) | A one-time code or PIN, shown as one box per character, such as the 6-digit code texted at sign-in. |
| [Radio](src/components/Radio/README.md) | Native radios for one choice from a short list: as plain rows, as cards with a sentence or a price, or as small tiles. |
| [RangeCalendar](src/components/RangeCalendar/README.md) (beta) | A calendar on the page that picks a range of days: the check-in and check-out of a booking, a report's period, the first and last day of a leave request. |
| [Rating](src/components/Rating/README.md) | Stars to pick a score (how was your stay, how useful was this article) or to show one (a product's average). |
| [SearchInput](src/components/SearchInput/README.md) | A search field: a search icon at the start, and a × at the end once something is typed. |
| [SegmentedControl](src/components/SegmentedControl/README.md) | Picks one of a few options shown side by side, such as a view (List, Board) or a period (Day, Week, Month). |
| [Select](src/components/Select/README.md) | A native `<select>` in Input's three sizes, with a chevron and an optional start icon. |
| [SignaturePad](src/components/SignaturePad/README.md) (beta) | A place to sign: people draw their signature with a mouse, pen or finger, or type their full name instead. |
| [Slider](src/components/Slider/README.md) | Picks a number, or a range with two thumbs, by dragging along a track or with the keyboard. |
| [Switch](src/components/Switch/README.md) | An on/off setting that takes effect at once. |
| [Textarea](src/components/Textarea/README.md) | A multi-line text field, Input's sibling. |
| [TimePicker](src/components/TimePicker/README.md) | A time-of-day field: people type a time, or pick one from a list. |
| [TimeZonePicker](src/components/TimeZonePicker/README.md) (beta) | A searchable list of time zones, by city, with each one's offset now and its name in the reader's language. |
| [TransferList](src/components/TransferList/README.md) | Two lists, Available and Chosen, with Add and Remove between them, for picking a set out of many: the columns a table shows, the permissions a role has, the people on a team. |
| [TypeToConfirm](src/components/TypeToConfirm/README.md) | A field and a destructive button for an action that can't be undone: the button works only once the person types a phrase, usually the name of what's being deleted. |

### Layout and type

| Component | What it's for |
| --- | --- |
| [AppShell](src/components/AppShell/README.md) (beta) | The frame around an app's pages: a skip link, the header, the sidebar, main, the footer and a bottom navigation, laid out and kept in place as the page scrolls. |
| [Center](src/components/Center/README.md) (beta) | Keeps content to a maximum width in the middle of the space it's in, and with `vertical`, in the middle of the screen's height too. |
| [Container](src/components/Container/README.md) | Centers a page's content with a maximum width, and side padding that grows with the screen: 16px, 24px from 640px and 32px from 1024px wide. |
| [Divider](src/components/Divider/README.md) | A 1px line between content, horizontal or vertical, with an optional label in the middle such as "or". |
| [Grid](src/components/Grid/README.md) | Cells in equal columns, or as many columns as fit, with the same space between them from the spacing scale. |
| [Heading](src/components/Heading/README.md) | A heading, `h1` to `h6`, in the system's type. |
| [PageSection](src/components/PageSection/README.md) (beta) | One full-width band of a long page, such as a landing page's hero, features, pricing or questions. |
| [Prose](src/components/Prose/README.md) | Styles for content nobody wrote in components: HTML from Markdown, a CMS or a rich-text editor, such as a help article, a changelog or a blog post. |
| [ScrollArea](src/components/ScrollArea/README.md) (beta) | A box whose content scrolls inside it, such as a long activity list in a card or a row of chips in a narrow column. |
| [SidebarLayout](src/components/SidebarLayout/README.md) (beta) | Puts a narrow column beside a wide one, and stacks them once the space gets too narrow for both. |
| [Splitter](src/components/Splitter/README.md) | Two panes with a handle between them that people drag, or move with the keys, to give one pane more room: a list and its detail, a sidebar and an editor, code and its output. |
| [Stack](src/components/Stack/README.md) | Lays its children out in a column, or a row, with the same space between each, taken from the spacing scale. |
| [Text](src/components/Text/README.md) | Body text in the system's type: a paragraph, a caption, an error line. |
| [TruncatedText](src/components/TruncatedText/README.md) (beta) | Text that may not fit its space, such as a file name in a narrow column: cut with an ellipsis, with the whole text shown beside it on hover, keyboard focus or a tap. |
| [VisuallyHidden](src/components/VisuallyHidden/README.md) | Content that screen readers announce but nobody sees: "(opens in a new tab)", the label of an icon-only control you build yourself, a heading for a section that's obvious by sight. |

### Navigation

| Component | What it's for |
| --- | --- |
| [BottomNav](src/components/BottomNav/README.md) (beta) | A bar of three to five main destinations fixed along the bottom of a phone screen, where a thumb reaches: each an icon over a short label, the current page marked. |
| [Breadcrumb](src/components/Breadcrumb/README.md) | Shows where the current page sits: links to the pages above it, from the top level down, with chevrons between them. |
| [LoadMore](src/components/LoadMore/README.md) | The end of a list that loads in pages: "Showing 20 of 134" over a Load more button, or infinite scroll, and an announcement of what each load added. |
| [Navbar](src/components/Navbar/README.md) | The bar across the top of an app: the brand on the left, the main page links, and actions on the right (search, a user menu, sign in). |
| [Pagination](src/components/Pagination/README.md) | Moves through pages of results: previous and next arrows around the page numbers, with … where pages are skipped. |
| [Sidebar](src/components/Sidebar/README.md) | A vertical nav for an app's pages: an optional header (a logo, a workspace switcher), sections of items with icons, badges and nested groups, and a footer pinned to the bottom (settings, the signed-in user). |
| [SkipLink](src/components/SkipLink/README.md) | The "Skip to content" link that keyboard and screen reader users need first on every page (WCAG 2.4.1 Bypass Blocks). |
| [Stepper](src/components/Stepper/README.md) | Shows where people are in a task split into steps, such as sign-up, checkout or setup. |
| [TabNav](src/components/TabNav/README.md) (beta) | Moves between the sub-pages of one thing, such as a project's Overview, Activity and Settings, when each has its own URL. |
| [TableOfContents](src/components/TableOfContents/README.md) (beta) | An "On this page" list of links to the sections of a long page, as a navigation landmark. |
| [Tabs](src/components/Tabs/README.md) | Switches between related panels in one place, such as a project's Overview, Activity and Settings. |
| [TreeView](src/components/TreeView/README.md) | Nested items that open and close, such as folders and files, a table of contents or categories. |

### Overlays

| Component | What it's for |
| --- | --- |
| [CommandPalette](src/components/CommandPalette/README.md) (beta) | A search over the app's commands and pages in a dialog, opened with ⌘K (Ctrl+K off Apple devices) from anywhere: type a few letters, move with the arrows, press Enter. |
| [ContextualHelp](src/components/ContextualHelp/README.md) (beta) | A small "?" or "i" button beside a label, heading or value that opens a sentence or two of explanation in a panel next to it: a toggletip. |
| [Dialog](src/components/Dialog/README.md) | A modal window over a dimmed page, for a task or a decision that needs attention before people go on: inviting someone, confirming a delete, editing a few fields. |
| [Drawer](src/components/Drawer/README.md) | A modal panel that slides in from an edge of the screen: navigation on small screens, filters, or details and edits without leaving the page. |
| [HoverCard](src/components/HoverCard/README.md) | A preview of what a link points to: a person, a page, a repository. |
| [KeyboardShortcuts](src/components/KeyboardShortcuts/README.md) | Keyboard shortcuts for an app, in one place: `useShortcut` sets one up where it's used, and `<KeyboardShortcuts>` is the help dialog that lists them all, opened with <kbd>?</kbd>. |
| [Menu](src/components/Menu/README.md) | A list of actions behind a button: a row's "More" menu, an "Actions" dropdown, a user menu. |
| [Menubar](src/components/Menubar/README.md) (beta) | An application's menu bar: File, Edit, View along the top of an editor or tool, each opening a menu. |
| [NotificationCenter](src/components/NotificationCenter/README.md) | A drawer of past notifications with read states: newest first, unread ones with a dot and a bolder title, and buttons to mark them read or clear the list. |
| [Popover](src/components/Popover/README.md) | A small panel next to its trigger for content people interact with: a short form, filters, details with links. |
| [Tooltip](src/components/Tooltip/README.md) | A short hint about one element, shown while it's hovered or focused: what an icon button does, a keyboard shortcut, why something is unavailable. |
| [Tour](src/components/Tour/README.md) | A short guided walk through a page: one step at a time, a small panel points at a part of the page, says what it's for, and offers Back, Next and Done. |

<!-- components:end -->

Shared conventions, so learning one component teaches the rest:

- `size` is `'sm' | 'md' | 'lg'` at the control heights 24, 32 and 44px (some components have only `sm` and `md`).
- Form controls take `invalid` and `disabled`, and get their label, hint and error from `Field`.
- Components read their own component tokens (`--button-*`, `--input-*`), which default to the shared aliases. Override one on a page, a container or a single instance.
- For router links, set the link component once at startup: `configure({ link: Link })`. In the Next.js App Router, call it in `app/layout.tsx` and again in a `'use client'` file.

Not every component is in a release yet: check the changelog for the version that added it.

## Versioning

The system follows [Semantic Versioning](https://semver.org): the version is in `package.json`, at the top of every shipped file and in `Serupa.version`, and every release is listed in `CHANGELOG.md`.

| Release | When | Examples |
| --- | --- | --- |
| **Major** (2.0.0) | Something that worked stops working | A token, class, prop or file removed or renamed; a default that changes existing screens; removing a deprecated name |
| **Minor** (1.1.0) | Something new; everything existing keeps working | New tokens, classes, components or props; a new theme |
| **Patch** (1.0.1) | A fix that doesn't change what correct code gets | A contrast fix inside the rules, a bug in a component, docs |

From 16.0.0, the classes of a component's inner parts (`.srp-btn__label`, `.srp-card__header`, any `srp-<block>__<part>`) are private too: they may change in any release. The styling API that keeps the major-only promise is the component tokens, `data-component`, `data-state` and the ARIA states, and the block and modifier classes (`.srp-btn`, `.srp-btn--primary`); `npx serupa-migrate` lists the lines that select an inner class.

From 15.0.0, the palette and effect primitives that no component or theme reads are a tier of their own: they may change in a minor release, and they stay out of the Figma and native exports. Read the semantic tokens instead, which keep the major-only promise with every component token.

Each component is **stable** unless it says otherwise. A component marked **beta** is ready to use, but its API may still change in a minor release, and that release's changeset says how. It becomes stable once it has shipped, its bug bash has nothing left open, and its API has gone four weeks without a breaking change ([CONTRIBUTING](CONTRIBUTING.md)); an **alpha** one is still taking shape and may change in any release. A **deprecated** one keeps working until the next major removes it. The status is in the doc comment on the component's export (`@beta`, `@alpha` or `@deprecated`), so your editor shows it on hover, and it also appears above the component's guide in Storybook and after its name in the README's component index.

Names are never removed in a minor or patch release: they're marked deprecated in `CHANGELOG.md`, keep working, and go in the next major, which says how to move off them (`npx serupa-migrate` makes the renames). A name is deprecated at least four weeks before a major removes it (the wait was suspended through 18.0.0, while the API was still being adjusted). Breaking changes are held for one scheduled major at a time, each proposed in [docs/rfcs/](docs/rfcs/), and the previous major gets bug and security fixes for four weeks after a new one ships. [CONTRIBUTING.md](CONTRIBUTING.md#release-cadence-and-support) has the details. The test suite enforces it: a utility class that disappears is reported as a breaking change. To release: each pull request carries a changeset (`npx changeset`: patch, minor or major, and the note); on `main` a "Release" pull request gathers them into the next version and `CHANGELOG.md`, and merging it tags the version and makes a GitHub release (see `tools/README.md`).

## Design tokens for design tools

`design-tokens/` holds the same tokens in the W3C Design Tokens format (DTCG 2025.10), which Figma plugins (Tokens Studio and others), Style Dictionary and other token tools read:

| File | Holds |
| --- | --- |
| `serupa.tokens.json` | The palette and every scale: colors, dimensions, durations, easings, font families and weights, numbers, shadows, and the type styles as typography tokens |
| `themes/light.tokens.json`, `themes/dark.tokens.json` | The alias colors in light and in dark, as references into the palette (`"{color.blue-600}"`): the default brand's |
| `brands/<theme>.tokens.json` | A brand's overlay: the aliases it sets apart from its mode's file. A theme is `serupa.tokens.json`, then its mode's file, then its overlay (`brands/violet-dark.tokens.json` over `themes/dark.tokens.json`) |
| `css-values.json` | Values the format has no type for yet (degrees, `em`, percentages of a box, viewport units, keywords, CSS shorthands, text shadows), as plain CSS |
| `components/<component>.tokens.json` | A component's own tokens (Button's `--button-*` tokens), as references to the shared ones. Copied from `src/components/<Name>/<name>.tokens.json` |
| `tokens.schema.json` | A JSON Schema (2020-12) for the token files above, except `css-values.json`: the types and value shapes they use |

Each token keeps its CSS variable in `$extensions["com.serupa"].cssVar`. The files are generated from the token source, `tokens/serupa.tokens.json` in the repository, through `tokens.json` (`npm run tokens`) and the tests fail if they fall out of step. `tools/tokens/style-dictionary.config.mjs` builds them back into CSS, one file per theme, with the system's own variable names; the tests check that every one of its 3,500 values equals the token.

To check a token file of your own (a theme you add, a component's overrides) as you write it, map the schema in the project's `.vscode/settings.json`:

```json
{
  "json.schemas": [{ "fileMatch": ["*.tokens.json"], "url": "./node_modules/@diki-stwn/serupa-ds/design-tokens/tokens.schema.json" }]
}
```

### In Figma

`node tools/tokens/figma-variables.mjs --send` puts the tokens in a Figma file as variables: three collections (Serupa palette, Serupa themes with a mode per theme, Serupa scales), each variable named by its path (`spacing/spacing-4`) with its description and its CSS variable as the code syntax Dev Mode shows. Run it yourself with `FIGMA_TOKEN` (with the `file_variables:read` and `file_variables:write` scopes) and `FIGMA_FILE` set; Figma's Variables REST API needs an Enterprise plan. Without `--send` it shows what it would send.

## Tokens for native apps

`dist/native/` (`@diki-stwn/serupa-ds/native/…`) holds the colors, spacing, radii, border widths, sizes, font sizes, opacities and durations for an iOS or Android app that sits beside a web app on Serupa, made from the same tokens by `npm run build`. A rem is 16 points (dp).

| File | Holds |
| --- | --- |
| `ios/SerupaTokens.swift` | SwiftUI: `SerupaTokens.spacing4` (points), `SerupaTokens.motionHover` (seconds), `SerupaPalette.blue600`, and `SerupaColors.blueLight.accent`: the alias colors, one set per theme |
| `android/SerupaTokens.kt` | Jetpack Compose (package `com.serupa.tokens`): the same in `dp`, `sp` and milliseconds, and `SerupaColors.BlueLight.accent` |
| `android/res/values/serupa_tokens.xml` | Android resources: the palette, `@dimen/serupa_spacing_4`, durations as integers and opacities as float dimens |
| `android/res-<brand>/values/` and `values-night/` | One brand's alias colors (`@color/serupa_accent`), light and dark. Add the brand's folder as a resource directory and night mode picks the dark ones |

Swift and Kotlin also carry the motion, depth and type:

- **Easings**: `SerupaEasing.easeEnter`, a cubic Bézier curve. In SwiftUI, `.animation(SerupaEasing.easeEnter.animation(duration: SerupaTokens.duration150))`; in Compose, `tween(150, easing = SerupaEasing.easeEnter)`.
- **Drop shadows**: `SerupaShadow.elevationRaised` in Swift, layer by layer as the web draws it (`view.serupaShadow(SerupaShadow.elevationRaised)`), and `SerupaShadows.elevationRaised`, a list of `SerupaShadowLayer`, in Kotlin. SwiftUI has no spread, so each layer keeps it for drawing it yourself. Inset shadows stay web-only.
- **Type styles**: `SerupaTypeStyle.typeHeading1` in Swift (its `font`, `lineHeight` in points and `tracking`) and `SerupaType.typeHeading1`, a `TextStyle`, in Kotlin. Add Inter to the app for the web's look; without it the system font stands in.

Each GitHub release also attaches the kits as archives, for a project that doesn't install the package: `serupa-native-<version>.tar.gz` holds `dist/native/` and an Xcode asset catalog, `ios/SerupaColors.xcassets`, with a folder per brand whose colors hold the light and the dark value, so iOS picks by the appearance: `Color("blue/accent")`, or `SerupaAssetColors(brand: "blue").accent`. `serupa-email-<version>.tar.gz` holds `dist/email/`.

## Tokens for email

Most email clients drop CSS variables, `rem`, colors with alpha and `<link>`ed stylesheets, so the components' CSS can't go in an email. `dist/email/` (`@diki-stwn/serupa-ds/email/…`) has Serupa's colors, type and spacing written out in hex and px instead, made from the same tokens by `npm run build`.

| File | Holds |
| --- | --- |
| `<brand>.css` | The email classes: `serupa-body`, `serupa-container`, `serupa-content`, `serupa-h1`, `serupa-h2`, `serupa-text`, `serupa-muted`, `serupa-link`, `serupa-button` in a `serupa-button-cell`, `serupa-callout-info` (and `-success`, `-warning`, `-danger`, each with an `-rtl` twin whose bar is on the right, for a right-to-left email), `serupa-divider` and `serupa-footer`. Light first, then the dark theme under `prefers-color-scheme: dark`. Inline it with your sender's inliner (or juice, or Premailer) and keep the dark block in `<style>` |
| `<brand>.html` | A starting email with those styles already inline: a 600px table layout, a preview line, a heading, text, a button, a callout, a divider and a footer |
| `tokens.json` | Every theme's colors in hex (a color with alpha mixed over its surface), and the type sizes, spacing and radii in px, for a template language or an email builder |

Text, links, the button and the callouts pass WCAG 2.2 AA (4.5:1) in every theme, and the email fits a 375px phone. Clients that ignore `prefers-color-scheme` (Gmail, Outlook) show the light theme, or darken it in their own way. Outlook for Windows ignores padding on a link, so the button's padding is also on its `serupa-button-cell` as `mso-padding-alt`, which only Outlook reads: keep the link inside that cell.

## Editor autocomplete

The package carries [VS Code custom data](https://code.visualstudio.com/api/extension-guides/custom-data-extension) for the utility classes and the tokens. With it, VS Code offers every utility class in `class="…"` with what it sets, the themes in `data-theme`, and every token where a stylesheet sets one (`:root { --accent: … }`). Add this to the project's `.vscode/settings.json`:

```json
{
  "html.customData": ["./node_modules/@diki-stwn/serupa-ds/dist/vscode/serupa.html-data.json"],
  "css.customData": ["./node_modules/@diki-stwn/serupa-ds/dist/vscode/serupa.css-data.json"]
}
```

The class list works in HTML files. JSX's `className` and `var(--…)` inside a value are completed by other means: VS Code offers inside `var()` only the custom properties of the stylesheet being edited.

## For coding agents

The package carries a skill for coding agents: `skills/serupa/SKILL.md`. It tells an agent how to install and theme Serupa, which component fits which job, to style with tokens only, what the app must do for accessibility, and to run the project's check before calling a change done. Point the project's agents at it with `serupa-agents`:

```sh
npx serupa-agents
```

It adds a short section to the project's `AGENTS.md` (read by Codex, Cursor, Copilot and others), telling agents to read `node_modules/@diki-stwn/serupa-ds/skills/serupa/SKILL.md` before any UI work, and adds `@AGENTS.md` to `CLAUDE.md` for Claude Code. It makes either file when it's missing, and running it again changes nothing. Because the skill is read from the installed package, it always matches the release the project pinned. An app made with `serupa-create` already has both files.

Agents (and people) look up a component's guide from the installed release with `serupa-docs`, offline and for the exact version the project pinned. `dist/llms.txt` is the short summary an agent reads first; it points to the same command:

```sh
npx serupa-docs                     # every component, by group
npx serupa-docs Button props        # one part of a guide: props, keyboard, accessibility, "when not to use"
npx serupa-docs search date range   # components, topics and tokens that match
```

A second skill, `skills/serupa-review/SKILL.md`, reviews a change to an app's UI. It checks what lint can't judge: a widget built by hand where a component exists, the app's part of accessibility, the right feedback for a message, and the words. Findings come grouped as Must fix, Should fix and Nice to have, each with its problem, fix and what happens if it's skipped, and end with a one-line verdict. The `serupa-agents` section points agents at it too.

Or install the skill with the `skills` command, `npx skills add dsgn-space/serupa-ds`. That takes it from `main`, which can name components and props newer than the release the project installed.

## Browser support

Current Chrome, Edge, Safari and Firefox. The tests run in Chromium, and every night in Firefox and WebKit (Safari's engine) too, with the pictures of each kept apart. A few classes depend on newer CSS that not every browser has yet; they do nothing where it's missing:

| Classes | Where they don't work yet |
| --- | --- |
| `justify-self-*`, `place-self-*` on a child of a plain block (in flex and grid they work everywhere) | Safari |
| `touch-pan-up`, `-down`, `-left`, `-right` | Safari (use `touch-pan-x` / `touch-pan-y`) |
| `place-content-baseline` | Safari |
| `field-sizing-*` | Firefox (Textarea's `autoResize` measures in script there) |

Command buttons (`command`), `text-wrap: pretty`, phrase breaks in Japanese headings (`word-break: auto-phrase`), scroll-driven animations and `view-transition-name: match-element` are progressive: browsers without them ignore them and the page still works.

Two features set the oldest versions that get the whole system, so the baseline is Chrome and Edge 129, Safari 26.4 and Firefox 147 (from 15.0.0; 14.x supports Chrome and Edge 123, Safari 17.5 and Firefox 128). The numbers live in `package.json`'s `browserslist`, so a project's own tools can read them. A check (`tools/test/browser-baseline.mjs`) holds every property, value and at-rule in `bundle.css` to them, with MDN's compatibility data, and lists what is newer on purpose. Every night the component tests also run in Chrome at that version:

| Feature | Needs | Without it |
| --- | --- | --- |
| CSS anchor positioning (`anchor()`, `position-area`, `position-try-fallbacks`) | Chrome and Edge 129, Safari 26, Firefox 147 | Menus, popovers, tooltips and the picker lists can't be placed by CSS next to what opens them. |
| `@scope`, which keeps Prose's styles from reaching components nested inside it | Chrome and Edge 118, Safari 26.4, Firefox 146 | Prose's styles don't apply where `@scope` isn't supported. |
| `light-dark()`, behind `data-brand` and `data-mode` | Chrome and Edge 123, Safari 17.5, Firefox 120 | A page or section themed only by `data-brand` / `data-mode` loses its theme colors. |
| `@property`, which gives the `--srp-*` variables their starting values | Chrome and Edge 85, Safari 16.4, Firefox 128 | The utilities that combine through those variables (`translate-*`, `rotate-*`, `scale-*`, `skew-*`, `shadow-*`, `ring-*`, gradients, filters and `mask-*`) do nothing unless every part is set. |
| The `popover` attribute (the top layer) | Chrome and Edge 114, Safari 17, Firefox 125 | Menu, Popover, Tooltip and the picker lists open in the page instead of the top layer, where a parent's `overflow: hidden` can clip them. |

Every browser at the baseline also has `@starting-style`, `transition-behavior`, view transitions, `content-visibility`, scrollbar styling, `scrollbar-gutter`, `round()` and `*-safe` alignment, so the components use them without asking first.

## Maintaining the system

The source is in `src/`: one folder per component in `src/components/<Name>/` (the component in TypeScript, its CSS, its component tokens, its guidelines and its preview), the utility classes in `src/styles/utilities.template.css` (expanded over the tokens by `tools/utilities/build.mjs`), and `base.css` and `theme.js`. `npm run build` makes `dist/`, which is never edited or committed: `index.js` and `index.d.ts` (ES modules and types), `serupa.iife.js` (the browser script), `components.css`, `utilities.css`, `bundle.css`, `base.css`, `theme.js` and `lib/`. `npm run typecheck` checks the types.

`npm run new-component -- <Name> --group <Storybook group>` starts one: it writes the folder with every file the contract asks for, already wired to the tokens, the layers and the docs, plus its server-render case, and marks each place that needs your words `TODO(new-component)` (the contract check fails while one is left), then prints the remaining steps. A new component lives in its own folder and nothing else needs a line for it: its `index.ts` says what the package exports, its words go in its `labels.ts` (with the Indonesian), and `tools/build/registry.mjs` builds the export list, the CSS import list and the label sets from the folders into `src/generated/` (not committed). Its stylesheet joins `components.css` after the ones listed in `src/styles/cascade.txt`; list it there only when it must come before another component's styles. Its server-render case is `tools/test/ssr/<Name>.mjs`, and `node tools/test/api.mjs --update` writes its `tools/test/baseline-api/<Name>.d.ts`, and `node tools/test/size.mjs --update <Name>` its size budgets, `tools/test/baseline-size/<Name>.json`. So two pull requests that add or change different components don't conflict.

What's coming next, by theme: [ROADMAP.md](ROADMAP.md). How to make a change, and a new component, step by step: [CONTRIBUTING.md](CONTRIBUTING.md). `tools/` holds the build, the test suite, the design tokens export, the release script and the CSS trimmer; see `tools/README.md`. Run `npm test` before publishing a change; it builds first. It checks the package (every export exists, the components render on the server, the types), audits the foundation (every value reads its token, fallbacks match, contrast in every theme, one version everywhere, nothing loads from outside), checks the design tokens export and builds it through Style Dictionary, draws every Storybook story on `main` and on the branch and shows what differs (ADR-0016), runs every component's tests, the custom icon build and the page groundwork, and opens every Storybook story and page, checking each story against WCAG 2.2 AA in the six themes that stand for every brand (blue, yellow and violet, each light and dark). The documentation is Storybook: `npm run storybook`. Products don't need `tools/`.

## Credits

Serupa is designed and built by **Diki** ([@diki-stwn](https://github.com/diki-stwn)). It was called the Diki Design System up to version 4. It isn't open source: all rights are reserved ([LICENSE](LICENSE)), and `package.json` says so with `"license": "UNLICENSED"`.

The system is self-contained: every file it needs is in it, and nothing loads from another server. It builds on these open-source works; their licenses are in `licenses/`.

| Work | Used for | License |
| --- | --- | --- |
| Tailwind CSS (Tailwind Labs) | The naming and values of the utility classes, the palette and the scales, checked against its compiler (v4.3.3) | MIT, `licenses/TailwindCSS-MIT.txt` |
| Inter (Rasmus Andersson) | `font-sans`: Inter's variable fonts split by script, `fonts/InterVariable-*.woff2` | SIL Open Font License 1.1, `licenses/Inter-OFL-1.1.txt` |
| Material Symbols (Google) | Icons, as SVG in the components and `@diki-stwn/serupa-ds/icons`: the Rounded, filled, weight-400 style | Apache 2.0, `licenses/MaterialSymbols-Apache-2.0.txt` |
| React 19.3.1 (Meta) | Running the components on plain pages: `dist/lib/`, built from the `react` and `react-dom` packages by the build | MIT, `licenses/React-MIT.txt` |
