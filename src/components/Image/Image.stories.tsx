import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Image } from './Image';
import { DUSK } from './imagePictures';


const meta = {
  title: 'Components/Content/Image',
  component: Image,
  args: { src: DUSK, alt: 'A hillside at dusk', ratio: 'video', fit: 'cover', rounded: true, viewable: false, frameProps: { style: { width: '100%', maxWidth: 320 } } },
  argTypes: { ratio: { control: 'inline-radio', options: ['auto', 'square', '4:3', 'video'] }, fit: { control: 'inline-radio', options: ['cover', 'contain'] } },
} satisfies Meta<typeof Image>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** `ratio` keeps the picture's room while it loads, so the page doesn't jump. */
export const Ratios: Story = {
  render: (args) => <div className="flex flex-wrap items-start gap-4">
    {(['auto', 'square', '4:3', 'video'] as const).map((r) => <Image key={r} {...args} ratio={r} alt={'A hillside at dusk, ' + r} frameProps={{ style: { width: 180 } }} />)}
  </div>,
};
/** The whole picture shows, with room around it, instead of being cropped. */
export const Contain: Story = { args: { ratio: 'square', fit: 'contain' } };
/** A press opens the picture at full size. */
export const Viewable: Story = { args: { viewable: true } };
/** `onRemove` adds a button that takes the picture away. Ask for confirmation yourself when that can't be undone. */
export const Removable: Story = {
  render: function Render(args) {
    const [shown, setShown] = React.useState(true);
    return shown ? <Image {...args} alt={args.alt} viewable onRemove={() => setShown(false)} /> : <button type="button" onClick={() => setShown(true)}>Put it back</button>;
  },
};
/** When the picture can't load, its alt text shows. */
export const Fallback: Story = { args: { src: 'data:image/png;base64,broken', ratio: 'square', frameProps: { style: { width: 160 } } } };

/** Long words and many items, in a narrow space. */
export const Overflow: Story = {
  name: 'Overflow: narrow frame',
  args: { ratio: 'auto', frameProps: { style: { width: 120 } } },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: alt text that says what the picture shows. */
export const DoDescribe: Story = { name: 'Do: describe the picture', args: { alt: 'A green hillside under an orange evening sky' } };
/** Don't: a file name as alt text, which screen readers read out letter by letter. */
export const DontFileName: Story = { tags: ['!visual'], name: "Don't: use the file name as alt", args: { alt: 'IMG_2041.jpg' } };
