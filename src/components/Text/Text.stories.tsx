import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from './Text';
import { Link } from '../Link/Link';

const meta = {
  title: 'Components/Layout and type/Text',
  component: Text,
  args: { children: 'Invite people to work on this project with you.' },
  argTypes: {
    as: { control: 'select', options: ['p', 'span', 'div', 'label', 'strong', 'em', 'small', 'li', 'figcaption'] },
    size: { control: 'select', options: [undefined, 'xs', 'sm', 'base', 'lg', 'xl'] },
    tone: { control: 'select', options: [undefined, 'neutral', 'muted', 'primary', 'danger'] },
    weight: { control: 'select', options: [undefined, 'normal', 'medium', 'semibold', 'bold'] },
  },
} satisfies Meta<typeof Text>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Every size of the type scale. */
export const Sizes: Story = {
  render: () => <div className="flex flex-col gap-2">{(['xs', 'sm', 'base', 'lg', 'xl'] as const).map((s) => <Text key={s} size={s}>text-{s}: The quick brown fox</Text>)}</div>,
};

/** Muted for text that matters less, and danger for errors. */
export const Tones: Story = {
  render: () => <div className="flex flex-col gap-2">{(['neutral', 'muted', 'primary', 'danger'] as const).map((t) => <Text key={t} tone={t}>{t}: The quick brown fox</Text>)}</div>,
};

/** From normal to bold. */
export const Weights: Story = {
  render: () => <div className="flex flex-col gap-2">{(['normal', 'medium', 'semibold', 'bold'] as const).map((w) => <Text key={w} weight={w}>{w}: The quick brown fox</Text>)}</div>,
};

/** One line that ends in an ellipsis. */
export const Truncate: Story = {
  render: () => <div style={{ width: 200 }}><Text truncate>quarterly-report-final-version-2.pdf</Text></div>,
};

/** Lines: a long review cut after three lines; the rest is still in the page. */
export const Lines: Story = {
  render: () => <div className="max-w-xs"><Text lines={3}>Arrived two days early and well packed. The coffee is fresher than what I buy at the market: bright, a little fruity, and not bitter even as a strong espresso. I've ordered it three times now and it has been the same every time, which matters more to me than anything else. The 250 g bag lasts about two weeks.</Text></div>,
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <div style={{ width: 200 }}>
      <Text {...args}>Invite people to work on this project with you, and give each of them only the access they need.</Text>
      <Text {...args}>{'Donaudampfschifffahrtsgesellschaftskapitänskajüte'}</Text>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
const REVIEW = 'Arrived two days early and well packed. The coffee is fresher than what I buy at the market: bright, a little fruity, and not bitter even as a strong espresso. I have ordered it three times now and it has been the same every time.';
/** Do: a cut preview with a link to the full review. */
export const DoLinesWithLink: Story = {
  name: 'Do: lines with a link',
  render: () => <div className="max-w-xs"><Text lines={2}>{REVIEW}</Text><Link href="#review-1">Read the whole review</Link></div>,
};
/** Don't: a cut preview with no way to the rest. */
export const DontLinesAlone: Story = { tags: ['!visual'],
  name: "Don't: lines alone",
  render: () => <div className="max-w-xs"><Text lines={2}>{REVIEW}</Text></div>,
};
