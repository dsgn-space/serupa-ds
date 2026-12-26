# KeyboardShortcuts

Keyboard shortcuts for an app, in one place: `useShortcut` sets one up where it's used, and `<KeyboardShortcuts>` is the help dialog that lists them all, opened with <kbd>?</kbd>.

**Also called:** shortcut help, hotkeys dialog, cheat sheet.

```tsx
import { KeyboardShortcuts, useShortcut } from "@diki-stwn/serupa-ds";

function Inbox() {
  useShortcut(["mod", "K"], openSearch, { description: "Search", group: "Navigation" });
  useShortcut(["C"], compose, { description: "New message", group: "Messages" });
  return …;
}

// Once, in the app's layout:
<KeyboardShortcuts />
```

## When to use

- An app people use every day, where shortcuts save time: a mail client, an editor, a dashboard.
- Listing shortcuts so people can find them, instead of a page in the docs.

## When not to use

- Keys inside one widget, such as arrows in a list or Escape in a popup: the component handles those, on its own element.
- Showing one shortcut in help text or a tooltip: use [Kbd](../Kbd/README.md).

## Anatomy

Drawn from the `WithListedShortcuts` story.

1. **Group** (`.srp-keyboard-shortcuts__group`): the shortcuts for one part of the app.
2. **Heading** (`.srp-keyboard-shortcuts__heading`): names the group.
3. **Shortcut** (`.srp-keyboard-shortcuts__row`): one shortcut: what it does and its keys.
4. **What it does** (`.srp-description-list__term`): the row's action, in words.
5. **Keys** (`.srp-description-list__details`): the keys to press for it.

## How to use

- Call `useShortcut(keys, handler, { description, group })` in the component the shortcut belongs to. It works while that component is mounted, so a page's shortcuts come and go with the page.
- Write keys as [Kbd](../Kbd/README.md) takes them, pressed together: `["mod", "K"]`, `["shift", "up"]`, `["?"]`. `mod` is ⌘ on Apple devices and Ctrl elsewhere. One key plus its modifiers: two keys in a row such as `["G", "I"]` aren't supported, so that shortcut isn't set up, and a development warning says so.
- Give it a `description` to list it, and a `group` to put it under a heading. Without a description, it works but isn't listed.
- Put one `<KeyboardShortcuts />` in the app's layout. Also open it from a help menu or button (`open` and `onOpenChange`), since many people don't know <kbd>?</kbd>.
- List shortcuts you don't set up with `useShortcut`, such as an editor's, with `shortcuts`.
- Use the shortcuts people already know for what they already do: `mod`+K to search or open a command list, `mod`+Z to undo (a [Toast](../Toast/README.md)'s `toast.undo` answers it), `mod`+, for settings, <kbd>?</kbd> for this list, <kbd>Esc</kbd> to close. Don't give those keys another job, and don't make a new shortcut by adding Shift or Alt to one of them for something unrelated: people expect a modifier to vary the same command.
- Keep custom shortcuts for what people do most. Everything a shortcut does must also be reachable with a button or a menu item.
- Prefer shortcuts with `mod`. A single character key (<kbd>?</kbd>, <kbd>N</kbd>) is quick, but speech input or a stray key can set it off, so [WCAG 2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) asks that people can turn it off. The dialog has a **Single-key shortcuts** switch for that whenever one is set up (<kbd>?</kbd> itself, by default): off, every shortcut that is one character key with no mod, ctrl, cmd or alt stops working on every page of the app (kept in `localStorage`), and named keys such as <kbd>F2</kbd> or <kbd>Esc</kbd> keep working. With it off, <kbd>?</kbd> no longer opens the dialog, so keep a help menu item or button that opens it.

### Behavior

- A shortcut runs when its keys are pressed anywhere on the page, and the browser's default for those keys is prevented.
- It doesn't run while someone types in a text field (an input, a textarea, a select or an editable area, also inside a web component's shadow root), unless it has `mod`, ctrl or cmd, or `inInputs`. So <kbd>C</kbd> and <kbd>/</kbd> still type.
- It doesn't run when it's one character key and the person turned **Single-key shortcuts** off in the dialog.
- It doesn't run while a modal (a Dialog, a Drawer or this help) is open, since the page behind it is inert. It also doesn't run while an input method is composing, or when another handler already handled the key.
- When two set up the same keys, the newest wins. A panel that opens can take a key from the page, and the page gets it back when the panel closes.
- Symbols such as <kbd>?</kbd> match whatever the keyboard layout needs to type them, so Shift isn't checked. Letters and digits also match by their position, so <kbd>alt</kbd>+<kbd>K</kbd> works on a Mac, where Option changes the character. A letter matches by position only when the key types no Latin letter (Option on a Mac, a Cyrillic or Greek layout), so on AZERTY or Dvorak it goes by the letter typed.
- The dialog lists each group in the order its first shortcut was set up, with "Show keyboard shortcuts" under General. With one group, it has no heading. The same keys and description are listed once, however many components set them up.

### Do and don't

- **Do:** Give each shortcut a `description` and a `group`, so the list has headings to scan by. (`WithListedShortcuts`)
- **Don't:** Leave shortcuts without a group: they pile up in one long list. (`DontUngrouped`)

## Accessibility

- The dialog is a [Dialog](../Dialog/README.md), titled "Keyboard shortcuts". Each group is a heading over a `<dl>`: what a shortcut does, then its keys in [Kbd](../Kbd/README.md), so screen readers hear "Search, Control K".
- **Contrast:** group headings read 4.5:1 on the dialog in every theme (`KeyboardShortcuts.test.tsx`).
- **What's still yours:** don't take keys the browser or screen readers use (such as Ctrl+L, Ctrl+T, or a screen reader's single-letter keys in browse mode, which it handles before the page), and let people turn off single-key shortcuts (WCAG 2.1.4).

### Keyboard

| Key | Does |
| --- | --- |
| <kbd>?</kbd> | Opens the list (`helpKeys`), unless **Single-key shortcuts** is off. |
| <kbd>Tab</kbd> | Moves through the dialog: its close button, then the **Single-key shortcuts** switch when one is set up. |
| <kbd>Escape</kbd> | Closes it, and focus goes back to where it was. |

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the `<dialog>`. |
| `title` | ReactNode | `"Keyboard shortcuts"` | The dialog's title. |
| `shortcuts` | `{ keys, description, group? }[]` | | Shortcuts to list that aren't set up with `useShortcut`. |
| `helpKeys` | `string[] \| false` | `["?"]` | The keys that open it; `false` for none. |
| `open` | boolean | | Controlled: whether it's open. |
| `defaultOpen` | boolean | `false` | Uncontrolled: open at first. |
| `onOpenChange` | `(open, details) => void` | | Called when it opens or closes. |

It leaves out `alert`, `closeButton`, `closeLabel`, `closeOnBackdrop`, `description`, `finalFocus`, `footer`, `fullScreen`, `initialFocus`, `size` and `unsaved` of Dialog's props. It takes no `children`.

`className`, `ref` and other `<dialog>` attributes go to the [Dialog](../Dialog/README.md).

### useShortcut(keys, handler, options)

| Argument or option | Type | Default | Notes |
| --- | --- | --- | --- |
| `keys` | `string \| string[]` | | The keys, pressed together, as Kbd takes them. |
| `handler` | `(event: KeyboardEvent) => void` | | Runs when they're pressed. |
| `description` | string | | Lists it in the dialog. |
| `group` | string | `"General"` | The heading it's listed under. |
| `enabled` | boolean | `true` | `false` turns it off for now. |
| `inInputs` | boolean | `false` | Also runs while typing in a text field. |

## Component tokens

Each is an optional override: set it on the page, a container or one KeyboardShortcuts. The list lives in `src/components/KeyboardShortcuts/keyboard-shortcuts.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from keyboard-shortcuts.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--keyboard-shortcuts-heading` | `fg-secondary` | A group's heading (4.5:1 on the dialog). |
| `--keyboard-shortcuts-divider` | `separator` | The line between rows. |
| `--keyboard-shortcuts-row-padding` | `spacing-2` | Space above and below each row (8px). |
| `--keyboard-shortcuts-group-gap` | `spacing-5` | Space between groups (20px). |
| `--keyboard-shortcuts-heading-weight` | `font-semibold` | A group's heading. |
<!-- token-table:end -->
