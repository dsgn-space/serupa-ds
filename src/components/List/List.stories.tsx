import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { List, ListItem, ListSection, ListLoadingItems, ListSelectAll, ListVirtualItems, type ListProps } from './List';
import { Stack } from '../Stack/Stack';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { EmptyState } from '../EmptyState/EmptyState';
import { Avatar } from '../Avatar/Avatar';
import { Badge } from '../Badge/Badge';
import { IconButton } from '../IconButton/IconButton';
import { Input } from '../Input/Input';
import { Select } from '../Select/Select';
import { Switch } from '../Switch/Switch';
import { Text } from '../Text/Text';
import { usePeople } from '../../../.storybook/content';

// The people come from the Content menu in the toolbar (demo, worst case, empty, one), so the same story can be
// checked with a long name, a missing email or role, right-to-left text, and no one at all.
function Members({ links, ...args }: ListProps & { links?: boolean }) {
  const people = usePeople();
  if (!people.length) return <Text tone="muted">No members yet</Text>;
  return (
    <List {...args}>
      {people.map((p, i) => links
        ? <ListItem key={p.name} href="#" selected={i === 0} leading={<Avatar name={p.name} alt="" size="sm" />} title={p.name} description={p.email}
            trailing={<IconButton icon="more_vert" label={`More for ${p.name}`} size="sm" />} />
        : <ListItem key={p.name} leading={<Avatar name={p.name} alt="" size="sm" />} title={p.name} description={p.email} trailing={p.role ? <Badge>{p.role}</Badge> : undefined} />)}
    </List>
  );
}

const meta = {
  title: 'Components/Content/List',
  component: List,
  subcomponents: { ListItem, ListVirtualItems },
  args: { 'aria-label': 'Members' },
  argTypes: { variant: { control: 'inline-radio', options: ['plain', 'card'] }, children: { control: false } },
  render: (args) => <div style={{ maxWidth: 480 }}><List {...args} /></div>,
} satisfies Meta<typeof List>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => <div style={{ maxWidth: 480 }}><Members {...args} /></div>,
};

/** Each row opens a page. */
export const Links: Story = {
  args: { variant: 'card' },
  render: (args) => <div style={{ maxWidth: 480 }}><Members {...args} links /></div>,
};

/** The lines start at the text, so the pictures read as one column. */
export const InsetDividers: Story = {
  name: 'Inset dividers',
  args: { divided: 'inset' },
  render: (args) => <div style={{ maxWidth: 480 }}><Members {...args} /></div>,
};

/** An icon for each file, with its size and date. Put a row's own actions in `trailing`, and name them for the row ("More for Ada Lovelace"). */
export const Files: Story = {
  args: {
    'aria-label': 'Files',
    children: [
      <ListItem key="a" leading="description" title="Quarterly report.pdf" description="2.4 MB" trailing="Yesterday" />,
      <ListItem key="b" leading="image" title="Logo.png" description="320 KB" trailing="Mar 3" />,
      <ListItem key="c" leading="folder" title="Archive" description="12 files" trailing="Feb 18" />,
    ],
  },
};

/** Each row opens a setting. */
export const Settings: Story = {
  args: {
    variant: 'card', 'aria-label': 'Settings',
    children: [
      <ListItem key="a" leading="person" title="Profile" description="Name, photo and email" href="#profile" indicator="next" />,
      <ListItem key="b" leading="language" title="Language" detail="English" indicator="choose" onClick={() => {}} />,
      <ListItem key="c" leading="lock" title="Security" description="Password and two-step sign-in" trailing={<Badge>New</Badge>} disabled href="#" indicator="next" />,
      <ListItem key="d" leading="help" title="Help center" href="#help" indicator="external" />,
    ],
  },
};

/** Rows under headers of their own, each with its total at the end. */
export const Sections: Story = {
  args: {
    'aria-label': 'Transactions', divided: 'inset',
    children: [
      <ListSection key="oct" title="October" detail="$38.25">
        <ListItem leading="directions_subway" title="Metro card" description="October 6" detail="$2.90" href="#a" />
        <ListItem leading="restaurant" title="Mokafe" description="October 5" detail="$9.98" href="#b" />
        <ListItem leading="local_parking" title="City parking" description="October 2" detail="$25.37" href="#c" />
      </ListSection>,
      <ListSection key="sep" title="September" detail="$12.40">
        <ListItem leading="restaurant" title="Heytea" description="September 30" detail="$7.45" href="#d" />
        <ListItem leading="directions_subway" title="Metro card" description="September 29" detail="$4.95" href="#e" />
      </ListSection>,
    ],
  },
};

/** In a card List each section gets the frame, with its header above it. */
export const SectionsInCards: Story = {
  name: 'Sections, in cards',
  args: {
    variant: 'card', divided: 'inset', 'aria-label': 'Settings',
    children: [
      <ListSection key="you" title="Account">
        <ListItem leading="person" title="Profile" href="#profile" indicator="next" />
        <ListItem leading="lock" title="Security" href="#security" indicator="next" />
      </ListSection>,
      <ListSection key="app" title="App">
        <ListItem leading="language" title="Language" detail="English" indicator="choose" onClick={() => {}} />
        <ListItem leading="dark_mode" title="Appearance" detail="Same as device" indicator="choose" onClick={() => {}} />
      </ListSection>,
    ],
  },
};

/** Settings people change in place: what it is at the start, the control at the end, in `trailing`. Name each control for its row. Save as it changes, so there's no Save button to find. */
export const SettingsRows: Story = {
  name: 'Settings, changed in place',
  args: {
    variant: 'card', divided: 'inset', 'aria-label': 'Workspace settings',
    children: [
      <ListSection key="a" title="Workspace">
        <ListItem title="Logo" description="Square, at least 256 px" trailing={<Avatar name="Atlas Studio" shape="square" size="sm" />} />
        <ListItem title="Name" trailing={<div className="w-44"><Input aria-label="Name" defaultValue="Atlas Studio" /></div>} />
        <ListItem title="Web address" trailing={<div className="w-44"><Input aria-label="Web address" prefix="atlas.app/" defaultValue="studio" /></div>} />
      </ListSection>,
      <ListSection key="b" title="Time and region">
        <ListItem title="First month of the year" description="Groups reports by quarter and year" trailing={<div className="w-32"><Select aria-label="First month of the year" defaultValue="1" options={[{ value: '1', label: 'January' }, { value: '4', label: 'April' }]} /></div>} />
        <ListItem title="Region" description="Set when the workspace was created" detail="Singapore" />
        <ListItem title="Open invites" description="Members can invite other people" trailing={<Switch aria-label="Open invites" defaultChecked />} />
      </ListSection>,
    ],
  },
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: {
    children: [
      <ListItem key="a" leading={<Avatar name="Maria Magdalena von Hohenzollern" alt="" size="sm" />} title="Maria Magdalena von Hohenzollern-Sigmaringen" description="maria.magdalena.hohenzollern@example.com" trailing={<Badge>Administrator</Badge>} />,
      <ListItem key="b" leading={<Avatar name="Grace Hopper" alt="" size="sm" />} title="Donaudampfschifffahrtsgesellschaftskapitänskajüte" description="no-place-to-break@Donaudampfschifffahrtsgesellschaftskapitänskajüte.example" trailing={<Badge>Editor</Badge>} />,
    ],
  },
  render: (args) => <div style={{ width: 260 }}><List {...args} /></div>,
};

// Loading, empty and failed: the placeholders have the rows' shape, and a failure offers Retry.
function States(args: ListProps) {
  const [state, setState] = React.useState<'loading' | 'loaded' | 'empty' | 'failed'>('loading');
  return (
    <div className="grid gap-3" style={{ maxWidth: 480 }}>
      <div className="flex gap-2">
        <SegmentedControl aria-label="State" size="sm" value={state} onValueChange={setState} options={(['loading', 'loaded', 'empty', 'failed'] as const).map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))} />
      </div>
      {state === 'failed' ? <Alert tone="danger" actions={<Button size="sm" variant="outline" onClick={() => setState('loading')}>Retry</Button>}>Members didn't load. Check your connection and try again.</Alert>
        : state === 'empty' ? <EmptyState size="sm" title="No members yet" description="Invite people to work on this project with you." />
        : state === 'loaded' ? <Members {...args} />
        : <List {...args} loading><ListLoadingItems rows={4} showDescription leading="sm" label="Loading members" /></List>}
    </div>
  );
}
/** Placeholders as tall as the rows, an empty list, and a failure with a retry. */
export const LoadingAndErrors: Story = { name: 'Loading, empty and failed', render: (args) => <States {...args} /> };

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a short title, with the detail in the description and the status at the end. */
export const DoTitleAndDetail: Story = {
  name: 'Do: keep the title short',
  args: { children: [
    <ListItem key="a" leading="person" title="Ana Ruiz" description="ana@example.com" trailing={<Badge>Admin</Badge>} />,
    <ListItem key="b" leading="person" title="Kenji Mori" description="kenji@example.com" trailing={<Badge>Editor</Badge>} />,
  ] },
};
/** Don't: everything in the title, so it wraps and the names stop lining up. */
export const DontCrammedTitle: Story = { tags: ['!visual'],
  name: "Don't: cram everything into the title",
  args: { children: [
    <ListItem key="a" leading="person" title="Ana Ruiz, ana@example.com, Admin since March" />,
    <ListItem key="b" leading="person" title="Kenji Mori, kenji@example.com, Editor since June" />,
  ] },
};

const files = [
  { id: 'budget', name: 'Budget 2027.xlsx', size: '48 KB', icon: 'table_chart' },
  { id: 'notes', name: 'Meeting notes.md', size: '6 KB', icon: 'description' },
  { id: 'photo', name: 'Team photo.jpg', size: '2.4 MB', icon: 'image' },
  { id: 'plan', name: 'Launch plan.pdf', size: '310 KB', icon: 'picture_as_pdf' },
];
function PickFiles({ start = ['notes', 'photo'], single = false }: { start?: string[]; single?: boolean }) {
  const [picked, setPicked] = React.useState<string[]>(start);
  return (
    <div style={{ maxWidth: 480 }}>
      {single ? null : (
        <Stack direction="row" gap={3} align="center" className="mb-2">
          <ListSelectAll values={files.map((f) => f.id)} selected={picked} onSelectedChange={setPicked} />
          <Text tone="muted" size="sm">{picked.length} selected</Text>
        </Stack>
      )}
      <List aria-label="Files" variant="card" selectionMode={single ? 'single' : 'multiple'} selected={picked} onSelectedChange={setPicked}>
        {files.map((f) => <ListItem key={f.id} value={f.id} leading={f.icon} title={f.name} description={f.size}
          trailing={<IconButton icon="more_vert" label={`More for ${f.name}`} size="sm" />} />)}
      </List>
    </div>
  );
}
/** Files picked to act on: a checkbox per row, Select all above. Tab to the list, Up and Down between rows, Space picks, Shift+Down picks a run, Ctrl+A picks all. */
export const Selectable: Story = { name: 'Picking rows', render: () => <PickFiles /> };
/** One row at a time, with no checkboxes: the picked row has the primary bar. */
export const SelectableSingle: Story = { name: 'Picking one row', render: () => <PickFiles single start={['photo']} /> };

// Thousands of rows: ListVirtualItems draws only those in view. 10,000 made-up people, the same every time, so the
// screenshots stay the same.
const FIRST = ['Ada', 'Grace', 'Linus', 'Margaret', 'Alan', 'Barbara', 'Dennis', 'Frances', 'Ken', 'Radia'];
const LAST = ['Lovelace', 'Hopper', 'Torvalds', 'Hamilton', 'Turing', 'Liskov', 'Ritchie', 'Allen', 'Thompson', 'Perlman'];
const ROLES = ['Admin', 'Editor', 'Viewer'];
const person = (i: number) => {
  const name = `${FIRST[i % 10]} ${LAST[Math.floor(i / 10) % 10]} ${i + 1}`;
  return { name, email: name.toLowerCase().replace(/ /g, '.') + '@example.com', role: ROLES[i % 3]! };
};
/** Ten thousand rows, with only the ones in view drawn. The browser's find and printing miss rows out of view, so offer a search. */
export const Virtual: Story = {
  name: 'Thousands of rows',
  render: (args) => <div style={{ maxWidth: 480 }}>
    <List {...args} variant="card">
      <ListVirtualItems count={10000} renderItem={(i) => { const p = person(i); return <ListItem leading={<Avatar name={p.name} alt="" size="sm" />} title={p.name} description={p.email} trailing={<Badge>{p.role}</Badge>} />; }} />
    </List>
  </div>,
};
// Rows that are links: Tab moves through the drawn rows, and the one with focus stays drawn when scrolled away.
/** The same with links. Tab moves through the rows in view. */
export const VirtualLinks: Story = {
  name: 'Thousands of links',
  render: (args) => <div style={{ maxWidth: 480 }}>
    <List {...args}>
      <ListVirtualItems count={10000} renderItem={(i) => { const p = person(i); return <ListItem href="#" selected={i === 0} title={p.name} description={p.email} />; }} />
    </List>
  </div>,
};
// Rows of different heights: each is measured once drawn.
/** Rows can be of different heights. */
export const VirtualMixedHeights: Story = {
  name: 'Thousands of rows, different heights',
  render: (args) => <div style={{ maxWidth: 480 }}>
    <List {...args}>
      <ListVirtualItems count={10000} renderItem={(i) => { const p = person(i); return <ListItem title={p.name} description={i % 4 === 0 ? `${p.email}, on the ${p.role.toLowerCase()} team since ${2000 + (i % 25)}, working across design, engineering and support` : p.email} />; }} />
    </List>
  </div>,
};
