import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './Badge';
import { iconArg } from '../../../.storybook/icon-arg';

const meta = {
  title: 'Components/Feedback/Badge',
  component: Badge,
  args: { children: 'Active', variant: 'subtle', tone: 'success' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['subtle', 'solid', 'outline'] },
    tone: { control: 'select', options: ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'] },
    startIcon: iconArg,
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap items-center gap-2">{children}</div>;
const STATUS = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;

export const Playground: Story = {};

/** `subtle` for most badges, `solid` for one that must stand out, and `outline` for busy surfaces. */
export const Styles: Story = {
  render: () => <div className="flex flex-col gap-3">
    {(['subtle', 'solid', 'outline'] as const).map((v) => <Row key={v}>{STATUS.map((t) => <Badge key={t} variant={v} tone={t}>{t}</Badge>)}</Row>)}
  </div>,
};

/** Palette tones, for categories such as teams or topics. */
export const CategoryTones: Story = {
  name: 'Category tones',
  render: () => <Row>{(['red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'] as const).map((t) => <Badge key={t} tone={t}>{t}</Badge>)}</Row>,
};

/** A dot, a live dot, an icon, a count, and a button that removes the badge. Turn a live dot off when what it marks ends. */
export const Extras: Story = {
  render: () => <Row>
    <Badge tone="success" dot>Online</Badge>
    <Badge tone="danger" dot ping>Live</Badge>
    <Badge tone="info" startIcon="schedule">Scheduled</Badge>
    <Badge tone="primary" count={8} />
    <Badge variant="solid" tone="danger" count={120} />
    <Badge onRemove={() => {}}>Design</Badge>
    <Badge variant="solid" tone="primary" onRemove={() => {}}>Primary</Badge>
    <Badge variant="solid" onRemove={() => {}}>Neutral</Badge>
    <Badge tone="danger" dot aria-label="New messages" />
  </Row>,
};

/** With `onClick` or `href`, a badge becomes a button or a link and reacts to hover. */
export const Interactive: Story = {
  render: () => <Row>
    <Badge onClick={() => {}}>Filter: Open</Badge>
    <Badge href="#tag" tone="violet">Link badge</Badge>
    <Badge onClick={() => {}} loading>Saving</Badge>
    <Badge onClick={() => {}} disabled>Archived</Badge>
  </Row>,
};

/** Text that's longer than there's room for. */
export const LongLabel: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-2 w-40">
      <Badge {...args}>Waiting for approval from finance</Badge>
      <Badge {...args}>{'Donaudampfschifffahrtsgesellschaft'}</Badge>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a word or two. */
export const DoShortLabel: Story = {
  name: 'Do: a word or two',
  render: () => <Row><Badge tone="warning">Overdue</Badge></Row>,
};
/** Don't: a sentence in a badge. */
export const DontSentence: Story = { tags: ['!visual'],
  name: "Don't: a sentence",
  render: () => <div className="max-w-40"><Badge tone="warning">This invoice is overdue by 3 days</Badge></div>,
};
/** Do: palette tones for categories, status tones for status. */
export const DoPaletteForCategories: Story = {
  name: 'Do: palette tones for categories',
  render: () => <Row><Badge tone="violet">Design</Badge><Badge tone="sky">Engineering</Badge><Badge tone="amber">Marketing</Badge></Row>,
};
/** Don't: status tones for categories, which read as good and bad. */
export const DontStatusForCategories: Story = { tags: ['!visual'],
  name: "Don't: status tones for categories",
  render: () => <Row><Badge tone="success">Design</Badge><Badge tone="danger">Engineering</Badge><Badge tone="warning">Marketing</Badge></Row>,
};
