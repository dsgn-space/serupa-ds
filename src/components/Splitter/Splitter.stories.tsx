import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Splitter } from './Splitter';

const Pane = (p: { children: React.ReactNode }) => <div className="p-4 text-fg" style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)' }}>{p.children}</div>;
const meta = {
  title: 'Components/Layout and type/Splitter',
  component: Splitter,
  args: { orientation: 'horizontal', defaultSize: 40, min: 15, max: 70, collapsible: true, separatorLabel: 'Folders', children: [<Pane key="a">Folders</Pane>, <Pane key="b">Messages</Pane>] },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
  decorators: [(Story) => <div className="h-64 border border-separator rounded-md overflow-hidden"><Story /></div>],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Splitter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: (args) => <Splitter {...args} style={{ height: 'var(--sizing-full)' }} /> };
/** One panel above the other. Give it a height. */
export const Vertical: Story = {
  render: () => <Splitter orientation="vertical" defaultSize={60} separatorLabel="Editor" style={{ height: 'var(--sizing-full)' }}>
    <Pane>Editor</Pane><Pane>Terminal</Pane>
  </Splitter>,
};
/** Enter on the handle folds the panel and brings it back. */
export const Collapsed: Story = {
  render: () => <Splitter collapsible defaultSize={0} separatorLabel="Sidebar" style={{ height: 'var(--sizing-full)' }}>
    <Pane>Sidebar</Pane><Pane>Press Enter on the handle to bring the sidebar back.</Pane>
  </Splitter>,
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <div className="w-full h-full" style={{ maxWidth: 280 }}>
      <Splitter {...args} style={{ height: 'var(--sizing-full)' }}>
        <Pane>Donaudampfschifffahrtsgesellschaftskapitänskajüte</Pane>
        <Pane>Messages from every team, with long subjects that wrap over several lines</Pane>
      </Splitter>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: the handle named after the pane it resizes, so screen readers say what moving it changes. */
export const DoNameHandle: Story = { ...Playground, name: 'Do: name the handle after its pane' };
/** Don't: a generic name, which says nothing about which pane it resizes. */
export const DontGenericHandle: Story = { tags: ['!visual'], ...Playground, name: "Don't: give the handle a generic name", args: { separatorLabel: 'Resize' } };
