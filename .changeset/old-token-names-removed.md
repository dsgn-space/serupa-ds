---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** The 31 old color token names 21.0.0 would have kept as deprecated aliases until 22.0.0 are removed, with their utility classes (`text-text-muted`, `bg-control`). Every value is the same under its new name:

  | Old | New |
  | --- | --- |
  | `--background` | `--bg` |
  | `--border-disabled` | `--border` |
  | `--border-picture` | `--separator` |
  | `--control` | `--bg-sunken` |
  | `--control-disabled` | `--fill-secondary` |
  | `--control-hover` | `--fill-secondary` |
  | `--control-pressed` | `--fill` |
  | `--control-raised` | `--bg-sunken` |
  | `--control-raised-disabled` | `--fill-secondary` |
  | `--control-raised-hover` | `--fill-secondary` |
  | `--control-raised-pressed` | `--fill` |
  | `--text` | `--fg` |
  | `--text-brand` | `--fg-accent` |
  | `--text-brand-hover` | `--fg-accent` |
  | `--text-danger` | `--fg-danger` |
  | `--text-disabled` | `--fg-muted` |
  | `--text-info` | `--fg-info` |
  | `--text-inverse` | `--fg-inverse` |
  | `--text-link-visited` | `--fg-accent` |
  | `--text-muted` | `--fg-muted` |
  | `--text-on-brand` | `--fg-on-accent` |
  | `--text-on-danger` | `--white` |
  | `--text-on-info` | `--white` |
  | `--text-on-success` | `--white` |
  | `--text-on-warning` | `--white` |
  | `--text-secondary` | `--fg-secondary` |
  | `--text-success` | `--fg-success` |
  | `--text-warning` | `--fg-warning` |
  | `--track` | `--fill` |
  | `--track-hover` | `--fill` |
  | `--track-pressed` | `--fill` |

- **Breaking.** `--sidebar-item-bg-active-hover` and `--navbar-link-bg-active-hover` are removed. Nothing is laid over the current page's item under the pointer any more, so they had no effect.

**Migration:** run `npx serupa-migrate src --write` (`token-names-bg-fg-border`): it renames each old color name where it's read, where a theme of your own sets it, and as a utility class. Remove the two component tokens if you set them.
