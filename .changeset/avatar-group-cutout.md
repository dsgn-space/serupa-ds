---
"@diki-stwn/serupa-ds": patch
---

- Fixed (AvatarGroup): the gap between overlapping avatars is now cut out rather than painted as a 2px ring, so it shows whatever is behind the group, on any surface. In dark mode the rings no longer look doubled on a box that doesn't set `--surface-behind`, and in light mode the gap no longer vanishes. `--avatar-group-ring` still fills the gap with a color when you set it.
