---
"@diki-stwn/serupa-ds": minor
---

- Added (tokens): `--accent-subtle`, `--danger-subtle`, `--success-subtle`, `--warning-subtle` and `--info-subtle`, each its color at 8% in light and 20% in dark, laid over whatever is behind it.
- Changed (components): subtle fills and selected states read them: selection and the brand tint are `--accent-subtle`, and the status tints `--danger-subtle` and the rest. That covers Alert, ErrorSummary, IconTile, Timeline, Stepper's warning step, Highlight, EventCalendar's events, Calendar's range, DataGrid's selected cell, TagGroup, CascadeSelect, ToggleButton when on, BottomNav's current item, FileUpload's drop zone, Kanban's held handle, MentionInput's mentions, CodeBlock's marked lines, Chat's own bubbles, Table's action bar, Input's text action, Menu's danger item, and the hover fill of Button's secondary, outline and ghost variants. Held down, those and an on ToggleButton lay `--fill-secondary` over it, as every neutral item does, so a state is always a layer. One subtle fill now reads the same on the page, a card or a menu. Each component reads them through its own tokens, so `--alert-bg-danger` and the rest still take any color.
- Changed (components): an Alert's success, warning and danger icon is its tone's text color (`--fg-success` and the rest), as the info icon already was, so it keeps 3:1 on the subtle fill.
- Fixed (components): the edge between two attached primary buttons in a ButtonGroup is their text color at 75% (`--button-group-divider`), up from 40%, which was about 2:1 on the fill. It now keeps 3:1 in every theme.
