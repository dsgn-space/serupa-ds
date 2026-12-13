---
"@diki-stwn/serupa-ds": minor
---

- Fixed (AvatarGroup): the gap between overlapping avatars is now cut out rather than painted as a 2px ring, so it shows whatever is behind the group, on any surface. In dark mode the rings no longer look doubled on a box that doesn't set `--surface-behind`, and in light mode the gap no longer vanishes. `--avatar-group-ring` still fills the gap with a color when you set it.
- Fixed (AvatarGroup): initials and the person icon sit on the stronger neutral fill (`fill`), and every avatar has a hairline edge like a photo's, so they stand off a white page. "+N" is now a lighter chip (`fill-tertiary`) with a stronger edge (`separator-strong`), so it reads as a count rather than one more person.
- Added (AvatarGroup): component tokens `--avatar-group-bg`, `--avatar-group-edge` and `--avatar-group-more-edge`.
