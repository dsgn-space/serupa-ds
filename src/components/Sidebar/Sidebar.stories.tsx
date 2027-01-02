import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sidebar, SidebarItem, SidebarSection } from './Sidebar';
import { Badge } from '../Badge/Badge';
import { Avatar } from '../Avatar/Avatar';
import { IconButton } from '../IconButton/IconButton';
import { useName } from '../../../.storybook/content';

const items = [
  <SidebarSection key="a">
    <SidebarItem href="#" icon="home" label="Home" current />
    <SidebarItem href="#" icon="inbox" label="Inbox" badge={<Badge count={4} />} />
  </SidebarSection>,
  <SidebarSection key="b" title="Workspace">
    <SidebarItem icon="folder" label="Projects" defaultOpen>
      <SidebarItem href="#" label="Website" />
      <SidebarItem href="#" label="Mobile app" />
    </SidebarItem>
    <SidebarItem href="#" icon="group" label="Team" />
    <SidebarItem href="#" icon="bar_chart" label="Reports" />
  </SidebarSection>,
];

// The signed-in person follows Storybook's Content menu (.storybook/content.ts): a long name in the worst case.
const Me = ({ nameShown = true }: { nameShown?: boolean }) => { const name = useName('Ada Lovelace'); return nameShown ? <div className="flex items-center gap-2 text-sm text-fg"><Avatar name={name} size="sm" /><span>{name}</span></div> : <div className="flex justify-center"><Avatar name={name} size="sm" /></div>; };
const meta = {
  title: 'Components/Navigation/Sidebar',
  component: Sidebar,
  subcomponents: { SidebarSection, SidebarItem },
  parameters: { layout: 'fullscreen', docs: { story: { height: '34rem' } } },
  args: {
    header: <strong className="block px-3 py-1 text-base text-fg">Acme</strong>,
    footer: <Me />,
    children: items,
  },
  argTypes: { header: { control: false }, footer: { control: false }, children: { control: false } },
  render: (args) => <div className="flex" style={{ height: 520 }}><Sidebar {...args} /></div>,
} satisfies Meta<typeof Sidebar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Only the icons. Each link keeps its name. */
export const Collapsed: Story = {
  args: { collapsed: true, header: <strong className="block text-center text-base text-fg">A</strong>, footer: <Me nameShown={false} /> },
};

/** A button folds the sidebar and opens it again. */
export const Toggle: Story = {
  render: function Render(args) {
    const [collapsed, setCollapsed] = React.useState(false);
    return (
      <div className="flex" style={{ height: 520 }}>
        <Sidebar {...args} collapsed={collapsed} footer={<IconButton icon={collapsed ? 'left_panel_open' : 'left_panel_close'} label={collapsed ? 'Expand the sidebar' : 'Collapse the sidebar'} onClick={() => setCollapsed(!collapsed)} />} />
      </div>
    );
  },
};

/** Text that's longer than there's room for. */
export const LongLabels: Story = {
  args: {
    children: [
      <SidebarSection key="a" title="Workspace settings for every team">
        <SidebarItem href="#" icon="home" label="Home and recent activity across projects" current />
        <SidebarItem href="#" icon="inbox" label="Donaudampfschifffahrtsgesellschaftskapitänskajüte" badge={<Badge count={1234} />} />
      </SidebarSection>,
    ],
  },
  render: (args) => <div className="flex h-80" style={{ width: 200 }}><Sidebar {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: related pages grouped under short section titles. */
export const DoGroupSections: Story = { name: 'Do: group pages into sections' };
/** Don't: every page in one long list, which people have to read top to bottom. */
export const DontFlatList: Story = { tags: ['!visual'],
  name: "Don't: list every page in one run",
  args: { children: (
    <SidebarSection>
      {[['home', 'Home'], ['inbox', 'Inbox'], ['folder', 'Website'], ['folder', 'Mobile app'], ['group', 'Team'], ['bar_chart', 'Reports'], ['description', 'Invoices'], ['settings', 'Settings'], ['help', 'Help']].map(([icon, label]) => <SidebarItem key={label} href="#" icon={icon} label={label} />)}
    </SidebarSection>
  ) },
};
