import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionItem } from './Accordion';

const faq = [
  ['shipping', 'How long does shipping take?', 'Orders ship within 2 business days, and arrive in 3 to 5.'],
  ['returns', 'Can I return an item?', 'Yes, within 30 days of delivery, as long as it is unused.'],
  ['warranty', 'Is there a warranty?', 'Every product has a one-year warranty against defects.'],
];
const items = faq.map(([v, t, c]) => <AccordionItem key={v} value={v} title={t}>{c}</AccordionItem>);

const meta = {
  title: 'Components/Content/Accordion',
  component: Accordion,
  subcomponents: { AccordionItem },
  args: { defaultValue: ['shipping'], children: items },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] },
    variant: { control: 'inline-radio', options: ['plain', 'card'] },
    children: { control: false },
  },
  render: (args) => <div style={{ maxWidth: 480 }}><Accordion {...args} /></div>,
} satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Several sections can stay open at once, for people who compare answers. */
export const Multiple: Story = { args: { selectionMode: 'multiple', defaultValue: ['shipping', 'returns'] } };

/** A frame around the sections, for an accordion that stands on its own. */
export const Card: Story = { args: { variant: 'card' } };

/** A section that can't open yet stays in place, so people know it's there. Keep what people must not miss out of a closed section. */
export const WithDisabled: Story = {
  args: { children: [...items, <AccordionItem key="gift" value="gift" title="Gift wrapping (coming soon)" disabled>Not yet available.</AccordionItem>] },
};

/** `selectionMode="multiple"` with `showExpandAll`: one button opens every item, then closes them all. */
export const ExpandAll: Story = { args: { selectionMode: 'multiple', showExpandAll: true, defaultValue: [] } };

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: {
    children: [
      <AccordionItem key="a" value="a" title="How long does shipping take to every region outside the European Union?">Orders ship within 2 business days. Donaudampfschifffahrtsgesellschaftskapitänskajüte customers get theirs within a week.</AccordionItem>,
      <AccordionItem key="b" value="b" title="Donaudampfschifffahrtsgesellschaftskapitänskajüte">A title with no place to break.</AccordionItem>,
    ],
    defaultValue: ['a'],
  },
  render: (args) => <div className="w-60"><Accordion {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: each title says what's inside, so people open only the one they need. */
export const DoSayWhatsInside: Story = {
  name: "Do: titles say what's inside",
  args: { defaultValue: [] },
};
/** Don't: titles like "Details" and "More", which make people open each one to find out. */
export const DontVagueTitles: Story = { tags: ['!visual'],
  name: "Don't: vague titles",
  args: { defaultValue: [], children: faq.map(([v, , c], i) => <AccordionItem key={v} value={v} title={['Details', 'More information', 'Other'][i]}>{c}</AccordionItem>) },
};
