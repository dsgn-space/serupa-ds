import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ShowMore } from './ShowMore';

const REVIEW = 'Arrived two days early and well packed. The coffee is fresher than what I buy at the market: bright, a little fruity, and not bitter even as a strong espresso. I have ordered it three times now and it has been the same every time, which matters more to me than anything else. The 250 g bag lasts about two weeks for two people, so I have set up a monthly order.';

const meta = {
  title: 'Components/Content/ShowMore',
  component: ShowMore,
  args: { lines: 3, children: REVIEW },
  decorators: [(Story) => <div className="w-80 max-w-full"><Story /></div>],
} satisfies Meta<typeof ShowMore>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Open: all of the text, and the button says Show less. */
export const Expanded: Story = { args: { defaultExpanded: true } };
/** Short text that fits: no button. */
export const Short: Story = { args: { children: 'Fresh and well packed.' } };
/** Two paragraphs, cut after two lines. */
export const Paragraphs: Story = {
  args: { lines: 2, children: <><p>Our Toraja beans are grown at 1,400 m on smallholder farms around Rantepao, picked by hand and washed the same day.</p><p>We roast them medium on Mondays and ship within two days, so they reach you at their best.</p></> },
};
// The stress story (G14): long words and a long label; the visual baselines show how it copes.
/** Long words and many items, in a narrow space. */
export const LongText: Story = { args: { children: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung ' + REVIEW } };

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: three lines, enough to judge whether to read on. */
export const DoEnoughLines: Story = { name: 'Do: enough lines', args: { lines: 3 } };
/** Don't: one line, which says too little. */
export const DontOneLine: Story = { tags: ['!visual'], name: "Don't: one line", args: { lines: 1 } };
