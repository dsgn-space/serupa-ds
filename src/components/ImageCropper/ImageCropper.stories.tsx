import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ImageCropper, cropImage, type CropArea } from './ImageCropper';
import { Field } from '../Field/Field';
import { Button } from '../Button/Button';
import { PHOTO, STRIP } from './imageCropperPictures';


const meta = {
  title: 'Components/Forms/ImageCropper',
  component: ImageCropper,
  args: { src: PHOTO, shape: 'circle', 'aria-label': 'Profile photo' },
  // '' (the same as 'anonymous') would be a radio with no name in the controls.
  argTypes: { crossOrigin: { control: 'inline-radio', options: ['anonymous', 'use-credentials'] } },
} satisfies Meta<typeof ImageCropper>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
// A cover picture: wide, square-cornered, zoomed in a little to start.
/** A wide frame, for a cover picture. */
export const Cover: Story = { args: { shape: 'rect', aspect: 16 / 9, defaultZoom: 1.25, 'aria-label': 'Cover picture' } };
// A portrait crop of a landscape picture: the frame is the full height, and the picture moves sideways.
/** A tall frame, cut from a wide picture. */
export const Portrait: Story = { args: { shape: 'rect', aspect: 3 / 4, 'aria-label': 'Card picture' } };
/** Zoomed in, so the picture can move every way. */
export const Zoomed: Story = { args: { defaultZoom: 2.5 } };
/** It can't be used now. */
export const Disabled: Story = { args: { disabled: true } };
/** Says so when the picture can't load. */
export const Failed: Story = { args: { src: 'data:image/png;base64,broken' } };

// In a Field, with the cropped picture made on Save (cropImage) and shown beside it. Save is always on: the crop
// arrives as the picture loads, and a button turning on just after mount would flash.
function ProfilePhotoDemo(args: React.ComponentProps<typeof ImageCropper>) {
  const [area, setArea] = React.useState<CropArea | null>(null);
  const [out, setOut] = React.useState<string | null>(null);
  return (
    <div className="flex flex-wrap gap-6 items-start">
      <Field label="Profile photo" hint="Shown round, beside your name." style={{ inlineSize: '100%', maxInlineSize: 320 }}>
        <ImageCropper {...args} aria-label={undefined} onCropChange={setArea} />
      </Field>
      <div className="grid gap-2 justify-items-start">
        <Button size="sm" onClick={async () => { if (!area) return; const b = await cropImage(args.src, area, { width: 160 }); if (b) setOut(URL.createObjectURL(b)); }}>Save</Button>
        {out ? <img src={out} alt="Your new avatar, cropped" width={80} height={80} style={{ borderRadius: '50%' }} /> : null}
      </div>
    </div>
  );
}
/** Save makes the cropped picture and shows it. A picture from another site needs `crossOrigin="anonymous"`, here and in `cropImage`'s options. */
export const ProfilePhoto: Story = { render: (args) => <ProfilePhotoDemo {...args} /> };

// The stress story (G14): a strip twelve times wider than tall, in a narrow column; the frame stays square and the
// picture still covers it, and the zoom row fits.
/** A very wide picture in a narrow column still fills the frame. */
export const StressNarrowStrip: Story = { name: 'In a narrow column', args: { src: STRIP, shape: 'rect', 'aria-label': 'Banner' }, render: (args) => <div style={{ inlineSize: 180 }}><ImageCropper {...args} /></div> };
