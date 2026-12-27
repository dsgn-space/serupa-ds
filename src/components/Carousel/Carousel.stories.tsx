import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Carousel } from './Carousel';
import { Image } from '../Image/Image';
import { Card, CardBody } from '../Card/Card';
import { DUSK, NIGHT, NOON, SUNSET } from './carouselPictures';

const PICS = [
  { src: DUSK, alt: 'Hills at dusk' },
  { src: NOON, alt: 'Hills at noon' },
  { src: SUNSET, alt: 'Desert at sunset' },
  { src: NIGHT, alt: 'Hills at night' },
];

const meta = {
  title: 'Components/Content/Carousel',
  component: Carousel,
  args: { 'aria-label': 'Landscape photos', loop: false, arrows: true, dots: true },
  render: (args) => <div style={{ maxWidth: 480 }}><Carousel {...args}>{PICS.map((p) => <Image key={p.alt} {...p} alt={p.alt} ratio="4:3" rounded={false} />)}</Carousel></div>,
} satisfies Meta<typeof Carousel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** After the last slide comes the first, so both arrows stay. */
export const Loop: Story = { args: { loop: true } };
/** You choose what shows, from your own state. */
export const Controlled: Story = {
  render: function Render(args) {
    const [i, setI] = React.useState(2);
    return <div style={{ maxWidth: 480 }}>
      <Carousel {...args} index={i} onIndexChange={setI}>{PICS.map((p) => <Image key={p.alt} {...p} alt={p.alt} ratio="4:3" rounded={false} />)}</Carousel>
      <p>Showing {PICS[i]!.alt}.</p>
    </div>;
  },
};
/** Slides can hold anything. Here the dots move between them, without arrows. Name the carousel with `aria-label`, and give every picture in it alt text. */
export const Cards: Story = {
  args: { 'aria-label': 'Plans', arrows: false },
  render: (args) => <div style={{ maxWidth: 360 }}><Carousel {...args}>
    {['Starter', 'Team', 'Business'].map((n) => <Card key={n}><CardBody><strong>{n}</strong><p>Everything in the plan before, and more.</p></CardBody></Card>)}
  </Carousel></div>,
};
/** `perView`: three cards side by side from 1024px up, two from 768px, one on a phone; the dots count pages. */
export const PerView: Story = {
  args: { 'aria-label': 'Products', perView: { base: 1, md: 2, lg: 3 } },
  render: (args) => <Carousel {...args}>
    {['Desk', 'Chair', 'Lamp', 'Shelf', 'Rug', 'Plant', 'Clock'].map((n) => <Card key={n}><CardBody><strong>{n}</strong><p>Ships in two days.</p></CardBody></Card>)}
  </Carousel>,
};

/** `peek`: the edge of the next card shows at the end, so people can tell there's more to swipe to. */
export const Peek: Story = {
  args: { 'aria-label': 'Products', peek: true, arrows: false },
  render: (args) => <div style={{ maxWidth: 360 }}><Carousel {...args}>
    {['Desk', 'Chair', 'Lamp', 'Shelf'].map((n) => <Card key={n}><CardBody><strong>{n}</strong><p>Ships in two days.</p></CardBody></Card>)}
  </Carousel></div>,
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <div className="w-60">
      <Carousel {...args} aria-label="Customer stories from every region we work in">
        <Card><CardBody>Our team cut its release time in half, and Donaudampfschifffahrtsgesellschaftskapitänskajüte now ships every week.</CardBody></Card>
        <Card><CardBody>A second slide with a much longer quote that wraps over several lines in a narrow column.</CardBody></Card>
      </Carousel>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: every slide the same ratio, so the controls stay put. */
export const DoSameRatio: Story = { name: 'Do: give every slide one ratio' };
/** Don't: slides of different ratios, so the height and the controls jump as people move. */
export const DontMixedRatios: Story = { tags: ['!visual'],
  name: "Don't: mix slide ratios",
  render: (args) => <div style={{ maxWidth: 480 }}><Carousel {...args}>{PICS.map((p, i) => <Image key={p.alt} {...p} alt={p.alt} ratio={(['square', '4:3', 'video'] as const)[i % 3]} rounded={false} />)}</Carousel></div>,
};
