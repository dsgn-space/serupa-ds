---
"@diki-stwn/serupa-ds": patch
---

- Fixed (Kanban): a card dragged with the pointer lifts above the board, so it's no longer cut off at its column's edge or lost between columns. A dashed slot the card's size shows where it will land (`--kanban-slot-border`, new).
- Changed (Kanban): the column a card would land in gets a light neutral edge (`--kanban-target-border` is `border-strong`, was `border-brand`), and the card being moved carries one focus ring around the whole card with its handle's own ring hidden, as SortableList's rows do (`--kanban-card-border-active` is `focus-ring`, was `border-brand`, and is now the ring's color rather than the card's border).
- Changed (Kanban, SortableList): the focus ring around a picked-up card or row sits on its edge, in place of its border, so there's one line around it rather than a ring around a border. Once picked up, a Kanban card can be dragged from anywhere on it, not only by its handle, by touch too.
