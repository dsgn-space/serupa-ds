import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Image } from '../Image/Image';
import { Lightbox, type LightboxItem } from './Lightbox';
import { DUSK, FIELD, SEA, TOWER } from './lightboxPictures';


const photos: LightboxItem[] = [
  { src: DUSK, alt: 'A hillside at dusk', caption: 'Bromo, before sunrise', width: 800, height: 504 },
  { src: SEA, alt: 'A sailing boat on a blue sea', caption: 'Lombok', width: 800, height: 504 },
  { src: TOWER, alt: 'A tall violet tower with a clock, above the roofs', width: 480, height: 720 },
  { src: FIELD, alt: 'Sunflowers under a blue sky, with a red barn behind them', caption: 'Sunflower fields near Lembang', width: 640, height: 640 },
];

const meta = {
  title: 'Components/Content/Lightbox',
  component: Lightbox,
  args: { items: photos, defaultOpen: true },
  argTypes: { items: { control: false } },
} satisfies Meta<typeof Lightbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Open on the second of four, with a caption; the arrows stand over the picture's sides, and "2 of 4" sits under it. */
export const Default: Story = { args: { defaultIndex: 1 } };

// A grid of thumbnails, each opening the Lightbox at its own picture.
function Gallery(args: React.ComponentProps<typeof Lightbox>) {
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  return (
    <>
      <ul role="list" className="grid gap-2 list-none m-0 p-0" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', maxWidth: 560 }}>
        {photos.map((p, i) => (
          <li key={p.src}>
            <button type="button" aria-haspopup="dialog" onClick={() => { setIndex(i); setOpen(true); }} className="block m-0 p-0 border-0 rounded-lg" style={{ background: 'none', font: 'inherit', cursor: 'zoom-in' }}>
              <Image src={p.src} alt={p.alt} ratio="square" />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox {...args} defaultOpen={undefined} open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} />
    </>
  );
}
/** A gallery: each thumbnail opens the Lightbox at its picture, and closing it puts focus back on that thumbnail. Give each picture alt text that says what it shows. */
export const FromAGallery: Story = { name: 'From a gallery', args: { defaultOpen: false }, render: (args) => <Gallery {...args} /> };
/** `loop`: after the last picture comes the first, so neither arrow is ever off. */
export const Loop: Story = { args: { loop: true, defaultIndex: 3 } };
/** One picture: no arrows and no count, only the picture and its caption. */
export const Single: Story = { args: { items: [photos[0]!] } };
/** A tall picture: the stage keeps its shape within the screen's height. */
export const Tall: Story = { args: { defaultIndex: 2 } };
/** A picture that fails to load: a broken-image icon on the stage, and the arrows still move on. */
export const Failed: Story = { args: { items: [{ src: 'data:image/png;base64,broken', alt: 'A receipt from March', caption: 'Couldn’t load this picture.' }, ...photos] } };
// The stress story (G14): long words, long labels, more items than fit; the visual baselines show how it copes.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: { items: [{ ...photos[0]!, alt: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung and a title long enough to wrap twice', caption: 'A caption long enough to wrap onto a second and a third line in a narrow dialog, with Donaudampfschifffahrtsgesellschaftskapitän in it' }, ...photos] },
};
/** Do: open it from the picture people pressed, and name each picture in its alt text: it's the dialog's title. */
export const DoName: Story = { name: 'Do: name each picture', args: { defaultIndex: 0 } };
/** Don't: title pictures with their file names. The alt text is the dialog's title and what a screen reader says on each move. */
export const DontFileNames: Story = { tags: ['!visual'], name: "Don't: name pictures by file", args: { items: photos.map((p, i) => ({ ...p, alt: ['IMG_final.jpg', 'IMG_final_copy.jpg', 'IMG_edit.jpg', 'IMG_edit_copy.jpg'][i] ?? 'IMG.jpg' })) } };
