import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kanban, type KanbanColumn } from './Kanban';
import { CheckCircle, Circle, Schedule, Visibility } from '../../material/icons';
import { Icon } from '../Icon/Icon';
import { Badge } from '../Badge/Badge';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';

type Task = { id: string; title: string; tag?: string };
const BOARD: KanbanColumn<Task>[] = [
  { id: 'todo', title: 'To do', items: [{ id: 't1', title: 'Fix login on Safari', tag: 'Bug' }, { id: 't2', title: 'Write the release notes' }, { id: 't3', title: 'Translate checkout into Indonesian' }] },
  { id: 'doing', title: 'In progress', limit: 2, items: [{ id: 't4', title: 'Dark mode for charts' }, { id: 't5', title: 'Invoice PDF export', tag: 'Feature' }, { id: 't6', title: 'Audit form labels' }] },
  { id: 'review', title: 'In review', limit: 3, items: [{ id: 't7', title: 'Cart summary block' }] },
  { id: 'done', title: 'Done', items: [] },
];

const Card = (t: Task) => <div className="flex flex-col items-start gap-1"><span>{t.title}</span>{t.tag ? <Badge tone={t.tag === 'Bug' ? 'danger' : 'info'}>{t.tag}</Badge> : null}</div>;
function Board(props: { columns?: KanbanColumn<Task>[]; disabled?: boolean; width?: number; dragFrom?: 'handle' | 'item'; headingLevel?: 2 }) {
  const [cols, setCols] = React.useState(props.columns || BOARD);
  return <div style={{ maxWidth: props.width }}><Kanban aria-label="Sprint 42" columns={cols} getKey={(t) => t.id} getLabel={(t) => t.title} renderCard={Card} onMove={setCols} disabled={props.disabled} dragFrom={props.dragFrom || 'item'} headingLevel={props.headingLevel} /></div>;
}

const meta = {
  title: 'Components/Content/Kanban',
  component: Kanban,
  args: { 'aria-label': 'Sprint 42', columns: BOARD, getKey: (t: unknown) => (t as Task).id, getLabel: (t: unknown) => (t as Task).title, renderCard: (t: unknown) => Card(t as Task), onMove: () => {} },
} satisfies Meta<typeof Kanban>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Board /> };
// "In progress" is over its limit of 2: the count says so in words, not only in red.
// The columns' headings are h2 here: the story sits right under the docs page's h1, and an h3 would skip a level.
/** Drag a card by its handle, or move it with the keyboard. If a move can't be saved, put the card back and say so. */
export const Default: Story = { render: () => <Board headingLevel={2} /> };
// Narrower than the board: it scrolls sideways in its own box.
/** Narrower than its columns, the board scrolls sideways. */
export const Narrow: Story = { render: () => <Board width={420} /> };
/** `dragFrom="handle"`, the default: only the handle drags, so the words on a card can be selected. */
export const DragFromHandle: Story = { name: 'Drag from the handle', render: () => <Board dragFrom="handle" /> };
/** Each column's `icon` shows its stage at a glance; its title says it in words. */
export const ColumnIcons: Story = { name: 'Column icons', render: () => <Board columns={BOARD.map((c, i) => ({ ...c, icon: <Icon icon={[Circle, Schedule, Visibility, CheckCircle][i]} /> }))} /> };
/** The cards can't be moved. */
export const Disabled: Story = { render: () => <Board disabled /> };
/** `headingLevel` fits the columns' headings into the page's outline. */
export const HeadingLevel: Story = { name: 'Heading level', render: () => <Kanban aria-label="Board" headingLevel={2} columns={BOARD.slice(0, 2)} getKey={(t) => t.id} getLabel={(t) => t.title} renderCard={Card} onMove={() => {}} /> };
// The stress story (G14): long titles and words, many cards in a column.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: () => <Board columns={[
    { id: 'a', title: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung', items: [{ id: 'l1', title: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung 🎉 and a title long enough to wrap twice' }] },
    { id: 'b', title: 'Many', limit: 4, items: Array.from({ length: 12 }, (_, i) => ({ id: 'm' + i, title: 'Card ' + (i + 1) })) },
  ]} />,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Don't: cards all called "Task", which screen readers can't tell apart as they move. */
export const DontVagueCards: Story = { tags: ['!visual'],
  name: "Don't: give cards the same name",
  render: () => <Board columns={[
    { id: 'todo', title: 'To do', items: [{ id: 'v1', title: 'Task' }, { id: 'v2', title: 'Task' }] },
    { id: 'doing', title: 'In progress', items: [{ id: 'v3', title: 'Task' }] },
    { id: 'done', title: 'Done', items: [] },
  ]} />,
};

// Loading and failed: the columns keep their titles with placeholder cards and no counts, and a failure offers Retry.
function States() {
  const [state, setState] = React.useState<'loading' | 'loaded' | 'failed'>('loading');
  return (
    <div className="grid gap-3">
      <SegmentedControl aria-label="State" size="sm" value={state} onValueChange={setState}
        options={[{ value: 'loading', label: 'Loading' }, { value: 'loaded', label: 'Loaded' }, { value: 'failed', label: 'Failed' }]} />
      {state === 'failed' ? <Alert tone="danger" actions={<Button size="sm" variant="outline" onClick={() => setState('loading')}>Retry</Button>}>The board didn't load. Check your connection and try again.</Alert>
        : state === 'loaded' ? <Board />
        : <Kanban aria-label="Sprint 42" loading loadingLabel="Loading tasks" columns={BOARD.map((c) => ({ ...c, items: [] }))} getKey={(t) => t.id} getLabel={(t) => t.title} renderCard={Card} onMove={() => {}} />}
    </div>
  );
}
/** Loading: each column's title and two placeholder cards, with no count. Failed: an Alert with Retry. */
export const LoadingAndErrors: Story = { name: 'Loading and failed', render: () => <States /> };
