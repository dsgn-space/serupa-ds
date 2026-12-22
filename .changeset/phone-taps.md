---
"@diki-stwn/serupa-ds": patch
---

- Fixed (Dialog): opened with a tap or a click in Safari, the first button no longer shows the keyboard's focus ring, and closing it puts focus back on the button that opened it, without a ring. The same goes for Drawer, Menu, FabMenu, Popover, Calendar, the pickers and removed tags. From the keyboard the ring shows as before, and a text field keeps its own.
- Fixed (Slider, Splitter, ImageCropper): dragged with a finger or a mouse, they no longer keep the keyboard's focus ring after you let go. The next key brings it back.
- Fixed (Tooltip): in Chrome, a menu or dialog closed by a tap no longer leaves its button's tooltip popping up.
- Fixed (Tabs): in the pill variant, the fill slides under the labels it crosses instead of blanking them, and the new tab's label changes color as the fill arrives.
- Fixed (AvatarGroup): the avatars in the "+N" popup are whole; each had a bite cut out of its side.
- Fixed (Table): in Safari, a pinned column and a sticky header lift with a shadow while cells scroll under them, as they do in Chrome, so the cells no longer look chopped off.
- Fixed (Calendar): the `monthYearPicker` menus no longer cut their text off in Safari, look the same in every browser, and don't make an iPhone zoom in.
- Fixed (SearchInput): the browser's own clear button no longer shows, or takes room, beside this one.
- Fixed (Lightbox): on a phone the arrows stay under your finger as you go through pictures of different shapes. It stands at the bottom of the screen there, where its height used to move them up and down.
- Fixed (Toast): a toast swiped away leaves straight sideways, instead of sinking as the others close up.
- Fixed (AI chat block): the suggested questions line up with the text above them, without list bullets.
