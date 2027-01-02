---
'@diki-stwn/serupa-ds': minor
---

Every pattern had a visual pass, after a closer comparison with best-in-class products.

- Changed (DescriptionList): terms are regular weight in the secondary text color, so the details stand out. An `emphasis` row is unchanged. For the old look, set `--description-list-term` to `var(--fg)`.
- Changed: buttons in patterns and blocks are 32px or taller. Forms no longer explain what the `*` means.
- Changed: Leaderboard shows gold, silver and bronze medals. Dashboard charts tasks done alone, so `weekly` no longer takes `opened`. Transactions have an icon for each category. Course overview starts each lesson with its checkbox. Accept invite is one centered column. Settings offers the named colors only.
- Added (Radio): `unavailable` draws a line across a card or tile that can't be had now and says why to a screen reader. It can still be picked.
- Changed (Product page pattern): colors are swatches, a size that's out of stock has a line across it and offers Notify me (`onNotify`), and the quantity sits beside Add to bag.
- Changed: patterns share one page title size, field size and page width, and a summary beside the content always sits in a card. Product page, Stay page, Class schedule, Order status and Support ticket changed most.
- Changed (Site header block): search is a field where there's room, the cart's count sits on its icon, and `bag` is now `cart`. `person={false}` leaves the account out. The patterns say "cart", not "bag".
- Changed (Table toolbar block): the search field's name is inside it instead of above it.
- Changed: patterns say less. Subtitles that repeated the title are gone, an old price is struck through with no "Was" before it, and product comparison, Leaderboard, Security and Contact us use icons where they used words.
- Changed: Reviews has one line for each star rating and the helpful count in its button. Profile changes the photo with a button and has no preview. Support ticket attaches files from the reply box.
- Changed: card and account numbers use MaskedValue. Send money takes the recipient's `last4`, Late payment and Repayment schedule take `bank: { name, last4 }`, Order status takes `payment: { brand, last4 }`, and Billing takes the method's parts instead of its text.
- Fixed (MaskedValue): a masked number without a Show button sits on the same line as the text around it.
- Changed: Help center opens with a large search, Recipe with its picture beside the title and times, and What's new shows a `picture` for its bigger changes and no longer filters by kind. Write a review adds photos as tiles.
- Changed: titles and labels use the common word, such as "Recipient", "Reason" and "Change due date", and error pages say "Something went wrong".
- Changed: Dashboard shows its key numbers as tabs over one chart. `data` takes `weeks` and `metrics` in place of `stats`, `weekly`, `storage` and `goal`, and activity shows the latest five.
- Changed (Settings section block): the fields sit in a card under the heading, with Save at its foot. Settings no longer has an avatar color, and Security has a row for each thing to set, with the password changed in a dialog.
- Added (Activity feed block): leave `onLoadMore` out for a short feed with no button.
- Added (Page layout block): a page on its own, with the product’s bar and the page’s parts 32px apart. `layout="panes"` fills the space under the bar edge to edge, as Messages does.
- Changed: patterns show only the product’s bar, with no sidebar, menus, cart or breadcrumbs around them, and share one spacing: 32px between parts, 16px under a heading, 48px between columns. Dashboard and Landing page keep their own frame. Product page no longer takes `cartCount`, and Article no longer takes `footer`.
- Changed (Table toolbar block): a filter’s label is its accessible name and no longer shows above it, so start its choices with one that says what it filters: "All statuses".
- Changed (Flow layout block): the bar is as tall and as wide as the App header. (Page header block) The header no longer adds 8px under itself.
- Added (Kanban): a column takes an `icon`, shown before its title.
- Changed (Kanban): with `dragFrom="item"` and a mouse, a card’s handle and "Move to…" button show over its corner while it’s pointed at or focused. Touch keeps them in view.
- Changed (Task board pattern): cards lead with the task’s code and who has it, and columns start with a status icon. `BoardTask` takes `code` and `tagTone`.
