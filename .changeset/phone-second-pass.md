---
'@diki-stwn/serupa-ds': patch
---

- Fixed: ContextMenu opens on a long press on an iPhone and iPad too. Safari sends no `contextmenu` event for one, so it never opened there.
- Fixed: a Menu opened by touch no longer shows its first item gray, as if it were chosen already. An item fills while it's held, and from the keyboard.
- Fixed: DataGrid's cells take a double tap to edit, rather than zoom the page in Safari.
- Fixed: FileUpload leaves out "Drag a file here" on a phone, where there's nothing to drag. A `title` of your own stays.
- Fixed: Lightbox keeps its picture and arrows inside the dialog on a phone with large text.
- Fixed: a Table with `pinStart` and `pinEnd` keeps only its first column in view on a 320px screen, or a wider phone with large text, where the two left almost no room for the columns between them.
