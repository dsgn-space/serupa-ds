import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconTile } from './IconTile';
import * as icons from '../../material/icons';
import { Card } from '../Card/Card';
import { Text } from '../Text/Text';

const meta = {
  title: 'Components/Content/IconTile',
  component: IconTile,
  args: { icon: icons.CloudDone, tone: 'primary', size: 'md' },
  argTypes: {
    icon: { control: false },
    tone: { control: 'select', options: ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    shape: { control: 'inline-radio', options: ['square', 'circle'] },
  },
} satisfies Meta<typeof IconTile>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** A tone for each kind of subject. */
export const Tones: Story = {
  render: (args) => <div className="flex flex-wrap gap-3">
    <IconTile {...args} tone="neutral" icon={icons.Description} />
    <IconTile {...args} tone="primary" icon={icons.CloudDone} />
    <IconTile {...args} tone="success" icon={icons.CheckCircle} />
    <IconTile {...args} tone="warning" icon={icons.Warning} />
    <IconTile {...args} tone="danger" icon={icons.Error} />
    <IconTile {...args} tone="info" icon={icons.Info} />
  </div>,
};

/** Every size, side by side. */
export const Sizes: Story = {
  render: (args) => <div className="flex flex-wrap items-end gap-3">
    {(['sm', 'md', 'lg', 'xl'] as const).map((s) => <IconTile key={s} {...args} size={s} />)}
    {(['sm', 'md', 'lg', 'xl'] as const).map((s) => <IconTile key={'c' + s} {...args} size={s} shape="circle" />)}
  </div>,
};

// The usual place: at the start of a card's header or a settings row, beside the title that says what it is.
/** Beside a title, to tell a few subjects apart. */
export const InACard: Story = {
  name: 'In a card',
  render: (args) => <div className="flex flex-col gap-3" style={{ maxWidth: 420 }}>
    {[
      { icon: icons.CloudDone, tone: 'primary' as const, title: 'Backups', text: 'Every night at 02:00, kept for 30 days.' },
      { icon: icons.Schedule, tone: 'warning' as const, title: 'Trial ends in 3 days', text: 'Add a payment method to keep your projects.' },
      { icon: icons.Person, tone: 'neutral' as const, title: 'Members', text: '12 people in Kartini’s workspace.' },
    ].map((r) => (
      <Card key={r.title}>
        <div className="flex items-start gap-3">
          <IconTile {...args} icon={r.icon} tone={r.tone} />
          <div><Text as="p" weight="semibold">{r.title}</Text><Text as="p" tone="muted" size="sm">{r.text}</Text></div>
        </div>
      </Card>
    ))}
  </div>,
};
// Stress: a long unbroken title and text in a narrow card. The tile keeps its size and doesn't shrink as the text wraps.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <Card style={{ maxWidth: 280 }}>
      <div className="flex items-start gap-3">
        <IconTile {...args} icon={icons.Schedule} tone="warning" size="lg" />
        <div className="min-w-0" style={{ overflowWrap: 'anywhere' }}>
          <Text as="p" weight="semibold">Donaudampfschifffahrtsgesellschaftskapitänskajüte renewal</Text>
          <Text as="p" tone="muted" size="sm">Your subscription for Kartini’s workspace, with 48 members and 312 projects, ends in 3 days unless you add a payment method.</Text>
        </div>
      </div>
    </Card>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
const tiles = (rows: Array<[React.ComponentProps<typeof IconTile>['tone'], React.ComponentProps<typeof IconTile>['icon'], string]>) => (
  <ul role="list" className="flex flex-col gap-3 list-none m-0 p-0">
    {rows.map(([tone, icon, label]) => <li key={label} className="flex items-center gap-3"><IconTile icon={icon} tone={tone} size="sm" />{label}</li>)}
  </ul>
);
/** Do: `neutral` for most rows, with a status tone only where the row is about that status. */
export const DoNeutralTones: Story = { name: 'Do: keep most tiles neutral', render: () => tiles([['neutral', icons.Description, 'Documents'], ['neutral', icons.Person, 'People'], ['neutral', icons.Schedule, 'Schedule'], ['danger', icons.Error, '2 failed uploads']]) };
/** Don't: tones picked for decoration, so a real warning doesn't stand out. */
export const DontDecorativeTones: Story = { tags: ['!visual'], name: "Don't: color tiles for decoration", render: () => tiles([['success', icons.Description, 'Documents'], ['warning', icons.Person, 'People'], ['info', icons.Schedule, 'Schedule'], ['danger', icons.Error, '2 failed uploads']]) };
