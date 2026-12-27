import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Loader } from './Loader';

const meta = {
  title: 'Components/Feedback/Loader',
  component: Loader,
  args: { variant: 'ring', size: 'md', tone: 'neutral', delay: 0 },
  argTypes: {
    variant: { control: 'inline-radio', options: ['ring', 'dots', 'text'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    tone: { control: 'inline-radio', options: ['neutral', 'primary', 'muted', 'inverse'] },
  },
} satisfies Meta<typeof Loader>;
export default meta;
type Story = StoryObj<typeof meta>;

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap items-center gap-6">{children}</div>;

export const Playground: Story = {};

/** A ring or dots, in three sizes. */
export const VariantsAndSizes: Story = {
  name: 'Variants and sizes',
  render: () => <div className="flex flex-col gap-4">
    {(['ring', 'dots'] as const).map((v) => <Row key={v}>{(['sm', 'md', 'lg'] as const).map((s) => <Loader key={s} variant={v} size={s} delay={0} />)}</Row>)}
  </div>,
};

/** `inverse` is for a dark surface. */
export const Tones: Story = {
  render: () => <Row>
    <Loader delay={0} />
    <Loader tone="primary" delay={0} />
    <Loader tone="muted" delay={0} />
    <span className="p-3 rounded-md" style={{ background: 'var(--zinc-950)' }}><Loader tone="inverse" delay={0} /></span>   {/* inverse is white: on media that stays dark in every theme */}
  </Row>,
};

// KW22: which spinner speed feels quickest? The ring at the old motion-loop-spinner (1s a turn) beside 800ms and
// 700ms, set on a wrapper so only these three change. A faster turn can make a wait feel shorter; too fast reads as
// alarm. 700ms was picked (the token now, KW22): the quickest of the three that still reads as steady. Reduced motion
// keeps its breathe at any speed.
/** One token sets how fast the ring turns. */
export const SpinnerSpeeds: Story = {
  name: 'Spinner speeds',
  render: () => <Row>
    {([1000, 800, 700] as const).map((ms) => <div key={ms} className="flex flex-col items-center gap-2 text-sm text-fg-secondary" style={{ '--motion-loop-spinner': `${ms}ms` } as React.CSSProperties}>
      <Loader size="lg" delay={0} label={`Loading, one turn every ${ms}ms`} />
      <span aria-hidden="true">{ms === 1000 ? '1000ms (today)' : `${ms}ms`}</span>
    </div>)}
  </Row>,
};

/** Words with a moving shine, for longer work such as a reply being written. */
export const Text: Story = { args: { variant: 'text', label: 'Generating summary' } };

/** Text that's longer than there's room for. */
export const LongLabel: Story = {
  args: { variant: 'text', label: 'Loading every report for the last twelve months' },
  render: (args) => <div className="w-40"><Loader {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
const ROWS = ['Atlas', 'Northwind', 'Lumen'];
/** Do: one ring for the area that's loading. */
export const DoOnePerArea: Story = {
  name: 'Do: one per area',
  render: () => <div className="grid place-items-center w-full max-w-xs border border-separator" style={{ height: 132, borderRadius: 'var(--radius-surface)' }}><Loader label="Loading projects" /></div>,
};
/** Don't: a ring on every row, which spins in many places at once. */
export const DontOnePerRow: Story = { tags: ['!visual'],
  name: "Don't: one per row",
  render: () => <div className="flex flex-col w-full max-w-xs border border-separator" style={{ borderRadius: 'var(--radius-surface)' }}>
    {ROWS.map((r) => <div key={r} className="flex justify-between items-center p-3">{r}<Loader size="sm" label={`Loading ${r}`} /></div>)}
  </div>,
};
