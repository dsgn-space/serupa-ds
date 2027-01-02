import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { HoverCard, type HoverCardProps } from './HoverCard';
import { Avatar } from '../Avatar/Avatar';
import { Link } from '../Link/Link';
import { useName } from '../../../.storybook/content';

// Room on every side of the link, so the card opens where the story asks instead of flipping.
const centered = (Story: React.ComponentType) => <div data-room-for-overlay="" className="flex items-center justify-center" style={{ minHeight: 420 }}><Story /></div>;

// The person follows Storybook's Content menu (.storybook/content.ts): a long name in the worst case.
const Person = () => { const name = useName('Dewi Lestari'); return (
  <div className="flex flex-col gap-3">
    <div className="flex items-center gap-3">
      <Avatar name={name} size="lg" />
      <div className="flex flex-col">
        <strong>{name}</strong>
        <span className="text-fg-secondary">Design lead, Payments</span>
      </div>
    </div>
    <p className="m-0">Owns the checkout and invoice screens. In Jakarta, usually online 9 to 5 WIB.</p>
    <Link href="#dewi-projects">See Dewi's projects</Link>
  </div>
); };
const person = <Person />;

const meta = {
  title: 'Components/Overlays/HoverCard',
  component: HoverCard,
  args: { trigger: <Link href="#dewi">@dewi</Link>, children: person },
  argTypes: { placement: { control: 'select', options: ['bottom', 'bottom-start', 'bottom-end', 'top', 'top-start', 'top-end', 'right', 'left'] }, trigger: { control: false }, children: { control: false } },
  // A story with open: true shows its card open in its own canvas, where the Storybook test checks it in all six
  // themes. On the docs page it opens on hover instead, so the open cards don't cover the page.
  render: function Render(args: HoverCardProps, ctx) {
    const card = <HoverCard {...args} open={ctx.viewMode === 'docs' ? undefined : args.open} />;
    return ctx.parameters.centered ? card : <div data-room-for-overlay="" className="py-6 px-4 sm:px-32" style={{ minHeight: 260 }}>Reviewed by {card} on Monday.</div>;
  },
} satisfies Meta<typeof HoverCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
// The card, open. In the docs it waits for the pointer as the first example does, so it isn't among the examples there.
/** The card open under its link. */
export const Open: Story = { tags: ['!autodocs'], args: { open: true }, decorators: [centered], parameters: { centered: true } };
/** The parts of a hover card: the link, and the card open beside it. Open in the docs too, where the other stories wait for the pointer. */
export const Anatomy: Story = { decorators: [centered], parameters: { centered: true }, render: (args) => <HoverCard {...args} open><p className="m-0">Dewi owns the checkout and invoice screens.</p></HoverCard> };
/** The card opens above the link, and moves to the other side when there's no room. */
export const Top: Story = { name: 'Placement: top', args: { open: true, placement: 'top' }, decorators: [centered], parameters: { centered: true } };
/** Below the link, lined up with its start edge. */
export const BottomStart: Story = { name: 'Placement: bottom-start', args: { open: true, placement: 'bottom-start' }, decorators: [centered], parameters: { centered: true } };
// Disabled: it never opens, for example while the link is disabled; hovering or focusing the link shows nothing.
/** `disabled` turns the card off and leaves the link as it was. */
export const Disabled: Story = { args: { disabled: true } };
// The stress story (G14): a long unbroken name and a long summary; the card wraps them inside its 320px.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: {
    open: true,
    children: <div className="flex flex-col gap-2"><strong>Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung</strong><p className="m-0">A summary long enough to wrap several times inside the card, so the card grows taller rather than wider, and scrolls inside itself once it would be taller than the screen.</p></div>,
  },
  decorators: [centered], parameters: { centered: true },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Don't: a page of content, which hides what it was hovering over; link to the full page instead. */
export const DontLongCard: Story = { tags: ['!visual'],
  name: "Don't: fill the card",
  args: { open: true, children: <div className="flex flex-col gap-3">
    {person}
    <p className="m-0">Dewi joined in 2019 from the agency side, led the 2023 checkout redesign, and now runs the weekly design critique for Payments, Billing and Invoicing.</p>
    <p className="m-0">Current projects: invoice PDF export, the refund flow, the card form's error states and the dark theme for receipts.</p>
    <Link href="#dewi-calendar">Dewi's calendar</Link>
    <Link href="#dewi-reviews">Reviews by Dewi</Link>
  </div> },
  decorators: [centered], parameters: { centered: true },
};
