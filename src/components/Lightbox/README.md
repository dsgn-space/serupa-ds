# Lightbox

A set of pictures shown full size, one at a time, over the page. People move through them with the arrows, the arrow keys or a swipe, and see where they are ("2 of 5"), so a gallery, a product's photos or the screenshots in a report can be looked at closely without leaving the page.

**Also called:** image viewer, media viewer, photo gallery viewer, slideshow.

```tsx
import { Image, Lightbox } from "@diki-stwn/serupa-ds";

const photos = [
  { src: "/photos/bromo.jpg", alt: "A hillside at dusk", caption: "Bromo, before sunrise", width: 1600, height: 1000 },
  { src: "/photos/lombok.jpg", alt: "The sea under a pale sky", width: 1600, height: 1000 },
];
const [open, setOpen] = React.useState(false);
const [index, setIndex] = React.useState(0);

{photos.map((p, i) => (
  <button key={p.src} type="button" aria-haspopup="dialog" onClick={() => { setIndex(i); setOpen(true); }}>
    <Image src={p.src} alt={p.alt} ratio="square" />
  </button>
))}
<Lightbox items={photos} open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} />
```

## When to use

- A gallery or a set of photos people open to see each one large and move on to the next.
- A product's pictures, or the screenshots attached to a report or a ticket.

## When not to use

- One picture on its own: give the [Image](../Image/README.md) `viewable`, which opens it full size by itself.
- Pictures people should see together on the page, side by side, with no need to enlarge them: a [Grid](../Grid/README.md) of Images, or a [Carousel](../Carousel/README.md) with `perView`.
- Files that aren't pictures, such as PDFs: list them as [Attachments](../Attachment/README.md), each opening in its own viewer.

## Anatomy

Drawn from the `Default` story.

1. **Stage** (`.srp-lightbox__stage`): the picture, as large as the screen lets it be, with its own shape.
2. **Caption** (`.srp-lightbox__caption`): the picture's `caption`, under it.
3. **Arrows** (`.srp-lightbox__nav`): the previous and next buttons, over the picture's sides, with "2 of 4" under the picture.

## How to use

- Open it from the thumbnail people pressed, at that picture's `index`. Closing it puts focus back on the thumbnail.
- Write each picture's `alt` as you would for an [Image](../Image/README.md): it's the dialog's title while that picture shows, and what a screen reader says on each move. A file name ("IMG_2041.jpg") tells nobody anything.
- Pass `width` and `height` when you know them: the stage takes the picture's shape before it arrives, so nothing jumps.
- Pass the large version as `src`, and a small one to the thumbnails. The pictures on either side load ahead, so moving on is quick.
- `loop` suits a slideshow people go round; without it, the arrows stop at the ends, which says when the set is done. The arrow that reaches an end turns off, and focus moves to the other one.

### Behavior

- It's a [Dialog](../Dialog/README.md) (size lg): Escape, the × or a click on the backdrop close it, and focus comes back to where it was.
- A picture that fails to load shows a broken-image icon on its stage; the arrows still move on.
- A sideways swipe with a finger or a pen moves to the next or previous picture. A mouse drag doesn't, so the page can still be selected as usual.
- With one picture there are no arrows and no count.
- The arrows stand halfway up the picture's stage, 8px from its sides, so they stay under the pointer from one picture to the next, whatever its shape.

### Do and don't

- **Do:** Name each picture by what it shows: "A hillside at dusk". It's the dialog's title, and what a screen reader says on each move. (`DoName`)
- **Don't:** Name pictures by their file ("IMG_final.jpg"), which tells nobody which one they're on. (`DontFileNames`)

## Accessibility

- **Role and name:** a modal dialog titled with the shown picture's `alt`, and described by "2 of 5". The picture itself has empty alt text, so it isn't read twice.
- **Keyboard:** see below. Focus starts on the × and stays in the dialog.
- **Moves are said:** each move says the new picture's alt text and where it is ("The sea under a pale sky, 2 of 4").
- **Contrast:** the caption and the count read 4.5:1 on the dialog in every theme (`Lightbox.test.tsx`).
- **What's still yours:** alt text that says what each picture shows, and the button that opens it.

### Keyboard

| Key | Does |
| --- | --- |
| Right arrow, Left arrow | The next or previous picture (the other way round in right-to-left text) |
| Home, End | The first or last picture |
| Escape | Closes it, and focus goes back to the button that opened it |

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `items` | `LightboxItem[]` | | `{ src, alt, caption?, width?, height? }`: the pictures, in order. |
| `open` | `boolean` | | Whether it's open (controlled). |
| `defaultOpen` | `boolean` | `false` | Whether it's open at first. |
| `onOpenChange` | `(open: boolean, details) => void` | | Asked to open or close: Escape, the × or the backdrop. |
| `index` | `number` | | The picture shown, from 0 (controlled). |
| `defaultIndex` | `number` | `0` | The picture shown at first. |
| `onIndexChange` | `(index: number) => void` | | Another picture was asked for: the arrows, the keys or a swipe. |
| `loop` | `boolean` | `false` | After the last picture comes the first again. |
| `id` | string | none | Goes to the `<dialog>`. |

It leaves out `title` of the `<dialog>` it renders. It takes no `children`.

`className`, `ref` and other props go to the `<dialog>`.

## Component tokens

Each is an optional override: set it on the page, a container or one Lightbox. The list lives in `src/components/Lightbox/lightbox.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from lightbox.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--lightbox-stage-bg` | `bg-sunken` | The stage behind a picture while it loads, or if it fails. |
| `--lightbox-caption-color` | `fg-secondary` | The caption and the count (4.5:1 on the dialog). |
| `--lightbox-fallback-color` | `fg-tertiary` | The broken-image icon when a picture fails. |
| `--lightbox-edge` | `separator` | A faint line around the picture, so a white one stays apart from a white dialog. |
| `--lightbox-arrow-bg` | `bg-raised` | The arrows' background: solid, so the picture never shows through. |
| `--lightbox-stage-radius` | `radius-surface` | The stage's corners (8px). |
| `--lightbox-fallback-icon` | `spacing-6` | The broken-image icon's size (24px). |
| `--lightbox-stage-max-height` | `spacing-40` | Space kept free above and below the stage: the title, the caption, the count and the screen's edges (160px). |
| `--lightbox-gap` | `spacing-3` | Space between the picture, its caption and the count (12px). |
| `--lightbox-arrow-offset` | `spacing-2` | The arrows' distance from the sides (8px). |
| `--lightbox-arrow-shadow` | `elevation-part` | The arrows' shadow, so they stand out on any picture. |
<!-- token-table:end -->
