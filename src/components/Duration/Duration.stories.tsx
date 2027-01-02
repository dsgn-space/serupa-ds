import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Duration } from './Duration';
import { SerupaProvider } from '../../internal/provider';

const meta = {
  title: 'Components/Content/Duration',
  component: Duration,
  args: { value: 5400 },
  argTypes: { unit: { control: 'inline-radio', options: ['millisecond', 'second', 'minute', 'hour', 'day'] } },
} satisfies Meta<typeof Duration>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

// The same 75 minutes in each display.
/** Short, long and narrow words for the same length of time. */
export const Displays: Story = {
  render: () => (
    <dl className="grid gap-x-4 gap-y-1 m-0" style={{ gridTemplateColumns: 'auto 1fr' }}>
      <dt>short</dt><dd className="m-0"><Duration value={75} unit="minute" /></dd>
      <dt>long</dt><dd className="m-0"><Duration value={75} unit="minute" display="long" /></dd>
      <dt>narrow</dt><dd className="m-0"><Duration value={75} unit="minute" display="narrow" /></dd>
      <dt>digital</dt><dd className="m-0"><Duration value={75} unit="minute" display="digital" /></dd>
    </dl>
  ),
};

// Media lengths as a clock, in a column: tabular digits keep them lined up.
/** As a clock, for a video's length or a timer. */
export const Digital: Story = {
  render: () => (
    <ul role="list" className="list-none p-0 m-0 grid gap-1 justify-items-end w-max">
      {[45, 724, 3725, 11.4].map((s) => <li key={s}><Duration value={s} display="digital" /></li>)}
    </ul>
  ),
};

// A timesheet's week: hours keep counting past a day.
/** Hours keep counting past a day, for a timesheet. */
export const LargestHour: Story = { args: { value: 2310, unit: 'minute', largest: 'hour', display: 'long' } };
/** `unit` says what the number counts. */
export const Milliseconds: Story = { args: { value: 93_500, unit: 'millisecond' } };
/** Zero still has its unit. */
export const Zero: Story = { args: { value: 0, unit: 'minute' } };

// Each display in Indonesian and Egyptian Arabic (its own digits).
/** The words and digits follow the locale, here Indonesian and Egyptian Arabic. */
export const Locales: Story = {
  render: () => (
    <div className="grid gap-2">
      <SerupaProvider locale="id"><p className="m-0">Persiapan <Duration value={75} unit="minute" /> · <Duration value={75} unit="minute" display="long" /></p></SerupaProvider>
      <SerupaProvider locale="ar-EG"><p dir="rtl" className="m-0"><Duration value={75} unit="minute" /> · <Duration value={4530} display="digital" /></p></SerupaProvider>
    </div>
  ),
};

// The stress story (G14): days to seconds in long words in a narrow column; it wraps only between units.
/** Long words and many items, in a narrow space. */
export const LongWordsNarrow: Story = { name: 'Long text', args: { value: 2 * 86400 + 3 * 3600 + 4 * 60 + 5, display: 'long' }, render: (args) => <p className="m-0" style={{ inlineSize: 140 }}>Ran for <Duration {...args} /></p> };
