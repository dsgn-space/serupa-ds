---
"@diki-stwn/serupa-ds": patch
---

- Fixed (icons): the icons in `@diki-stwn/serupa-ds/icons/outlined` are drawn outlined. Most of them (Home, Favorite, Mail and Settings among them) looked the same as the filled icon. Imports don't change. `JamboardKiosk` and `Subway` look the same outlined and filled, so they are now the filled icons, without `:outlined` in their name.
- Fixed (TimePicker): the button's clock is an open face like DatePicker's calendar, not a solid disc.
