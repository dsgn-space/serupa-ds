import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Progress } from './Progress';
import { Button } from '../Button/Button';

const meta = {
  title: 'Components/Feedback/Progress',
  component: Progress,
  args: { value: 45, label: 'Uploading report.pdf', showValue: true, variant: 'bar', size: 'md', tone: 'primary' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['bar', 'circle'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    tone: { control: 'inline-radio', options: ['primary', 'success', 'warning', 'danger'] },
    value: { control: { type: 'range', min: 0, max: 100 } },
  },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** A tone for done, nearly full, and at its limit. */
export const Tones: Story = {
  render: () => <div className="flex flex-col gap-4">
    <Progress value={45} label="Uploading" showValue />
    <Progress tone="success" value={100} label="Uploaded" showValue />
    <Progress tone="warning" value={92} label="Storage" showValue formatValue={(v) => `${v} of 100 GB`} />
    <Progress tone="danger" value={100} label="Quota reached" showValue />
  </div>,
};
/** A ring, for a small place. */
export const Circle: Story = {
  render: () => <div className="flex items-center gap-4">
    <Progress variant="circle" size="sm" value={30} aria-label="Storage used" />
    <Progress variant="circle" value={30} showValue aria-label="Storage used" />
    <Progress variant="circle" size="lg" value={72} showValue aria-label="Course progress" />
    <Progress variant="circle" aria-label="Loading" />
  </div>,
};
/** Without a value, the bar moves until the work is done. */
export const Indeterminate: Story = { args: { value: undefined, label: 'Preparing your export', showValue: false } };
/** `announceComplete` says "Upload: complete" when the value reaches max; press Start to watch it fill. */
export const AnnounceComplete: Story = {
  name: 'Announce complete',
  render: function Render() {
    const [v, setV] = React.useState(0);
    const [on, setOn] = React.useState(false);
    // As a real upload goes: small, uneven steps at an uneven pace (the bar glides between them), from 0 to 100.
    React.useEffect(() => {
      if (!on) return;
      if (v >= 100) { setOn(false); return; }
      const t = setTimeout(() => setV((x) => Math.min(100, x + 2 + Math.round(Math.random() * 6))), 120 + Math.random() * 260);
      return () => clearTimeout(t);
    }, [on, v]);
    return <div className="grid gap-3 max-w-xs">
      <Progress label="Upload" value={v} showValue announceComplete />
      {/* The system's Button, not a bare <button>: WebKit draws a bare one in the dark themes with text that fails contrast. */}
      <Button variant="secondary" onClick={() => { setV(0); setOn(true); }}>Start</Button>
    </div>;
  },
};

/** Text that's longer than there's room for. */
export const LongLabel: Story = {
  args: { label: 'Uploading quarterly-report-Donaudampfschifffahrtsgesellschaftskapitänskajüte-final-v2.pdf' },
  decorators: [(Story) => <div style={{ width: 200 }}><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: the label says what's in progress, and the value says how far in useful units. */
export const DoSayWhat: Story = {
  name: "Do: say what's in progress",
  args: { value: 3, max: 8, label: 'Importing contacts', formatValue: (v: number) => `${v} of 8 files` },
};
/** Don't: a bare "Loading", which doesn't say what is loading or how far along it is. */
export const DontJustLoading: Story = { tags: ['!visual'],
  name: "Don't: just say loading",
  args: { value: 3, max: 8, label: 'Loading', showValue: false },
};
