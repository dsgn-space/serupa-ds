import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SortableList } from './SortableList';

type Task = { id: string; title: string; owner: string };
const TASKS: Task[] = [
  { id: 't1', title: 'Write the launch brief', owner: 'Ada' },
  { id: 't2', title: 'Review the design tokens', owner: 'Grace' },
  { id: 't3', title: 'Record the demo', owner: 'Alan' },
  { id: 't4', title: 'Update the changelog', owner: 'Katherine' },
];
function Tasks(props: { disabled?: boolean; dragFrom?: 'handle' | 'item' }) {
  const [items, setItems] = React.useState(TASKS);
  return <div className="max-w-sm">
    <SortableList aria-label="Launch tasks" items={items} getKey={(t) => t.id} getLabel={(t) => t.title} onReorder={setItems} disabled={props.disabled} dragFrom={props.dragFrom}
      renderItem={(t) => <div className="flex justify-between gap-3"><span>{t.title}</span><span className="shrink-0 text-fg-secondary">{t.owner}</span></div>} />
  </div>;
}

const meta = {
  title: 'Components/Content/SortableList',
  component: SortableList,
  args: { items: TASKS, getKey: (t: unknown) => (t as Task).id, getLabel: (t: unknown) => (t as Task).title, renderItem: (t: unknown) => (t as Task).title, onReorder: () => undefined },
  render: () => <Tasks />,
} satisfies Meta<typeof SortableList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/**
 * `dragFrom="item"`: a row can be taken anywhere on it (a finger holds it for a moment first), as well as by its
 * handle, which keyboards and screen readers use. `getKey` must return a stable id, not the index.
 */
export const DragFromItem: Story = { name: 'Drag from the item', render: () => <Tasks dragFrom="item" /> };
/** The items can't be moved. */
export const Disabled: Story = { render: () => <Tasks disabled /> };

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: () => (
    <div style={{ width: 220 }}>
      <SortableList aria-label="Launch tasks" items={[{ id: 'a', title: 'Write the launch brief for every region and partner', owner: 'Ada' }, { id: 'b', title: 'Donaudampfschifffahrtsgesellschaftskapitänskajüte', owner: 'Grace' }]} getKey={(t) => t.id} getLabel={(t) => t.title} onReorder={() => undefined} renderItem={(t) => t.title} />
    </div>
  ),
};

const COLUMNS = [{ id: 'todo', title: 'To do' }, { id: 'doing', title: 'Doing' }, { id: 'review', title: 'Review' }, { id: 'done', title: 'Done' }];
/** `orientation="horizontal"`: the items run in a row, such as a board's columns or a set of tabs. */
export const Horizontal: Story = {
  render: function Render() {
    const [items, setItems] = React.useState(COLUMNS);
    return <SortableList aria-label="Board columns" orientation="horizontal" items={items} getKey={(c) => c.id} getLabel={(c) => c.title} onReorder={setItems} renderItem={(c) => c.title} />;
  },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
const WORDY: Task[] = [
  { id: 'w1', title: 'Write the launch brief for marketing before the Friday planning meeting', owner: 'Ada' },
  { id: 'w2', title: 'Review every design token against the new dark theme and fix what fails', owner: 'Grace' },
];
/** Do: short item names, read on each handle ("Reorder Write the brief"). */
export const DoShortNames: Story = { name: 'Do: keep item names short' };
/** Don't: long names, which every handle and announcement repeats in full. */
export const DontLongNames: Story = { tags: ['!visual'],
  name: "Don't: name items in sentences",
  render: () => <div className="max-w-sm"><SortableList aria-label="Launch tasks" items={WORDY} getKey={(t) => t.id} getLabel={(t) => t.title} onReorder={() => undefined} renderItem={(t) => t.title} /></div>,
};
