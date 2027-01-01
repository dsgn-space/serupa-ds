import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CommandPalette, type Command, type CommandPaletteProps } from './CommandPalette';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import { Kbd } from '../Kbd/Kbd';

const COMMANDS: Command[] = [
  { id: 'home', label: 'Home', group: 'Pages', icon: 'home' },
  { id: 'projects', label: 'Projects', group: 'Pages', icon: 'folder' },
  { id: 'settings', label: 'Settings', group: 'Pages', icon: 'settings', description: 'Profile, notifications and appearance', keywords: ['preferences', 'account'] },
  { id: 'new', label: 'New project', group: 'Actions', icon: 'add', shortcut: ['mod', 'N'] },
  { id: 'invite', label: 'Invite people', group: 'Actions', icon: 'person_add' },
  { id: 'theme', label: 'Switch to dark theme', group: 'Actions', icon: 'dark_mode', shortcut: ['mod', 'shift', 'L'] },
  { id: 'export', label: 'Export as PDF', group: 'Actions', icon: 'download', disabled: true },
];

const meta = {
  title: 'Components/Overlays/CommandPalette',
  component: CommandPalette,
  args: { commands: COMMANDS },
  render: function Render(args: CommandPaletteProps) {
    const [open, setOpen] = React.useState(!!args.defaultOpen);
    const [ran, setRan] = React.useState('Nothing yet.');
    return <div className="flex flex-col items-start gap-3">
      <p className="m-0">Press <Kbd keys={['mod', 'K']} /> anywhere, or the button. Last chosen: {ran}</p>
      <Button variant="outline" onClick={() => setOpen(true)}>Search commands</Button>
      <CommandPalette {...args} open={open} onOpenChange={setOpen} onSelect={(c) => setRan(c.label)} />
    </div>;
  },
} satisfies Meta<typeof CommandPalette>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
// Open, before anything is typed: every command, by group, the first one active.
/** Commands in groups, with their shortcuts. Type to narrow them. Give people a visible way to open it too, such as a Button showing the keys. */
export const Default: Story = { args: { defaultOpen: true } };
// No groups: one list under "Commands".
/** Without groups, every command is in one list. */
export const Ungrouped: Story = { args: { defaultOpen: true, commands: COMMANDS.map(({ group: _g, ...c }) => c) } };
// Searching a server: filter={false} lists what the search found, and loading shows a row until it comes back.
// Type "inv" or "1042": the answer takes half a second.
const RECORDS: Command[] = [
  { id: 'i1042', label: 'Invoice 1042, Acme Corp', group: 'Invoices', icon: 'receipt' },
  { id: 'i1043', label: 'Invoice 1043, Globex', group: 'Invoices', icon: 'receipt' },
  { id: 'r1042', label: 'Refund for invoice 1042', group: 'Refunds', icon: 'undo' },
];
/** Your server does the search. Type "inv" to try it. */
export const ServerSearch: Story = {
  render: function Render(args: CommandPaletteProps) {
    const [open, setOpen] = React.useState(true);
    const [query, setQuery] = React.useState('');
    const [found, setFound] = React.useState<Command[]>([]);
    const [loading, setLoading] = React.useState(false);
    React.useEffect(() => {
      const q = query.trim().toLowerCase();
      if (!q) { setFound([]); setLoading(false); return; }
      setLoading(true);
      const t = setTimeout(() => { setFound(RECORDS.filter((r) => r.label.toLowerCase().includes(q))); setLoading(false); }, 500);
      return () => clearTimeout(t);
    }, [query]);
    return <>
      <Button variant="outline" onClick={() => setOpen(true)}>Search records</Button>
      <CommandPalette {...args} open={open} onOpenChange={setOpen} placeholder="Search invoices and refunds" filter={false}
        commands={query.trim() ? found : COMMANDS} loading={loading} onQueryChange={setQuery} />
    </>;
  },
};
// Loading before anything is listed, as the first answer comes back.
/** A row says the results are on their way. */
export const Loading: Story = { args: { defaultOpen: true, commands: [], filter: false, loading: true } };
// The stress story (G14): long words, long labels, more items than fit; the visual baselines show how it copes.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: {
    defaultOpen: true,
    commands: [
      { id: 'long', label: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung', group: 'A group name long enough to wrap twice in a narrow column', shortcut: ['mod', 'shift', 'alt', 'K'] },
      ...Array.from({ length: 30 }, (_, i) => ({ id: 'p' + i, label: 'Project number ' + (i + 1), group: 'Projects' })),
    ],
  },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't"). A modal CommandPalette
// opens over the whole page, so these draw its panel in place, with its own classes, to sit side by side.
function Sketch({ commands }: { commands: { label: string; icon: string }[] }) {
  return (
    <div className="srp-dialog__panel w-full border border-separator" style={{ maxWidth: 420, boxShadow: 'none', '--srp-dialog-bleed': 'var(--space-surface)' } as React.CSSProperties}>
      <div className="srp-command-palette__search"><input className="srp-command-palette__field" type="search" readOnly aria-label="Search commands and pages" placeholder="Search commands and pages" /></div>
      <div className="srp-command-palette__list">
        <div className="srp-command-palette__group">
          <div className="srp-command-palette__heading">Actions</div>
          {commands.map((c, i) => (
            <div key={c.label} className="srp-command-palette__option" data-active={i === 0 ? '' : undefined}>
              <span className="srp-command-palette__icon" aria-hidden="true"><Icon name={c.icon} /></span>
              <span className="srp-command-palette__label">{c.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
/** Do: labels that start with the word people type ("New project"). */
export const DoActionFirst: Story = {
  name: 'Do: start with the word people type',
  render: () => <Sketch commands={[
    { label: 'New project', icon: 'add' },
    { label: 'Invite people', icon: 'person_add' },
    { label: 'Export as PDF', icon: 'download' },
  ]} />,
};
/** Don't: wordy labels, which take longer to type toward and to scan. */
export const DontWordyLabels: Story = {
  tags: ['!visual'],
  name: "Don't: write wordy labels",
  render: () => <Sketch commands={[
    { label: 'Click here to create a brand new project', icon: 'add' },
    { label: 'Use this to invite more people to the workspace', icon: 'person_add' },
    { label: 'This exports the current page as a PDF file', icon: 'download' },
  ]} />,
};
