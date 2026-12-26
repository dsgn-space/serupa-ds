---
"@diki-stwn/serupa-ds": minor
---

- Fixed (purge): CSS trimming works in Next.js. Name the plugin in `postcss.config.mjs`, `plugins: ['@diki-stwn/serupa-ds/purge']`, or with options, `[['@diki-stwn/serupa-ds/purge', { components: true }]]`. With Turbopack the plugin left the stylesheet whole, and with webpack Next.js refused it. A page's CSS goes from 1.1 MB to about 160 KB with `components: true`.
- Added (utilities): `placeholder-<color>` for every color role, such as `placeholder-fg-tertiary`. The names from before 21.0.0, such as `placeholder-text-muted`, still work, and `serupa-migrate` renames them.
- Fixed (serupa-brand): the report names the shades the theme uses for the accent and the focus ring. It named a hover shade and a focus ring that no theme draws.
- Fixed (serupa-create): the new project's README names the package `@diki-stwn/serupa-ds`.
