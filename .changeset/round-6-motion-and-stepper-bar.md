---
"@diki-stwn/serupa-ds": minor
---

Design feedback, round 6: smoother dragging, sliding, and Stepper's bars.

- **SortableList:** the row being dragged keeps up with the finger, by its handle or by the row (`dragFrom="item"`): it moves with the pointer itself, and the list is drawn again only when its place changes. Let go, it glides into its slot.
- **Kanban:** cards glide. The others make room with a glide, a card let go of glides into its slot, and one sent to another column by keyboard or from "Move to…" glides there above the board. With reduced motion they move at once.
- **Rating:** slide a finger, or the mouse held down, across the stars to pick a rating; letting go picks it, once.
- **StatusTracker:** slide a finger along the strip to go through its days. A strip that scrolls sideways keeps its swipe: hold still for a moment first.
- **Stepper:** `variant="bar"` draws a thin bar over each title in place of the circles and lines, and `status: 'loading'` on a step shows a spinner and is read out ("Check, Loading…", `labels.loading`). New tokens: `--stepper-bar-height`, `--stepper-bar-spacing`, `--stepper-mark`, `--stepper-mark-error` and `--stepper-mark-warning`.
