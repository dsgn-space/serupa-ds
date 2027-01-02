import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardBody, CardFooter, CardHeader } from './Card';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { Text } from '../Text/Text';

const meta = {
  title: 'Components/Content/Card',
  component: Card,
  args: { variant: 'outline', padding: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'elevated', 'filled'] },
    padding: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
    as: { control: 'inline-radio', options: ['div', 'section', 'article', 'li'] },
  },
  render: (args) => (
    <Card {...args} style={{ maxWidth: 360 }}>
      <CardHeader title="Team plan" description="Up to 10 members" action={<Badge tone="success">Active</Badge>} />
      <CardBody>Renews on 1 March. You're using 6 of 10 seats.</CardBody>
      <CardFooter>
        <Button variant="secondary">Manage seats</Button>
        <Button>Upgrade</Button>
      </CardFooter>
    </Card>
  ),
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

const Grid = ({ children }: { children: React.ReactNode }) => <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>{children}</div>;

export const Playground: Story = {};

/** The frame can be a border, a shadow or a fill. */
export const Variants: Story = {
  render: () => <Grid>
    <Card><CardHeader title="Outline" description="A border and a hairline shadow" /></Card>
    <Card variant="elevated"><CardHeader title="Elevated" description="A raised shadow" /></Card>
    <Card variant="filled"><CardHeader title="Filled" description="Muted and flat" /></Card>
  </Grid>,
};

/** Three amounts of space inside the card. For a picture that reaches the edges, set `padding="none"` and pad the parts yourself. */
export const Padding: Story = {
  render: () => <Grid>
    <Card padding="sm"><CardHeader title="Small" description="12px" /></Card>
    <Card><CardHeader title="Medium" description="20px" /></Card>
    <Card padding="lg"><CardHeader title="Large" description="24px" /></Card>
  </Grid>,
};

/** With `href`, the whole card is one link. */
export const AsLink: Story = {
  name: 'As a link',
  render: () => <ul role="list" className="grid gap-4 list-none m-0 p-0" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
    <li><Card href="#atlas"><CardHeader title="Atlas" description="Updated 2 hours ago" /></Card></li>
    <li><Card href="#beacon"><CardHeader title="Beacon" description="Updated yesterday" /></Card></li>
  </ul>,
};

/** The card is a link, and the buttons inside it still work on their own. */
export const LinkWithActions: Story = {
  name: 'As a link, with actions',
  render: () => <Card href="#atlas" style={{ maxWidth: 360 }}>
    <CardHeader title="Atlas" description="Updated 2 hours ago" />
    <CardBody>Six open tasks, two due this week.</CardBody>
    <CardFooter><Button variant="secondary" size="sm">Star</Button><Button size="sm">Open board</Button></CardFooter>
  </Card>,
};

/** The footer's buttons at the end, or Back at one side and the rest at the other. */
export const FooterLayouts: Story = {
  name: 'Footer layouts',
  render: () => <div className="flex flex-col gap-4" style={{ maxWidth: 400 }}>
    <Card><CardHeader title="Delete project?" description="This removes every file in Atlas." /><CardFooter><Button variant="secondary">Cancel</Button><Button destructive>Delete</Button></CardFooter></Card>
    <Card><CardBody>Step 2 of 3</CardBody><CardFooter justify="between"><Button variant="ghost">Back</Button><div className="flex gap-2"><Button variant="secondary">Skip</Button><Button>Next</Button></div></CardFooter></Card>
  </div>,
};

/** A settings card's Save on its own band, with a short note beside it. */
export const FooterBand: Story = {
  name: 'Footer on a band',
  render: () => <div className="flex flex-col gap-4" style={{ maxWidth: 480 }}>
    <Card>
      <CardHeader title="Workspace name" description="Shown to everyone you invite." />
      <CardBody><Input aria-label="Workspace name" defaultValue="Atlas Studio" /></CardBody>
      <CardFooter band justify="between"><Text size="sm" tone="muted">Up to 32 characters</Text><Button size="sm">Save</Button></CardFooter>
    </Card>
    <Card variant="filled">
      <CardHeader title="Delete workspace" description="Removes every project and file. You can't undo this." />
      <CardFooter band><Button size="sm" destructive>Delete workspace</Button></CardFooter>
    </Card>
  </div>,
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  render: (args) => (
    <Card {...args} style={{ maxWidth: 280 }}>
      <CardHeader title="Enterprise plan for the whole organisation, billed yearly" description={'Donaudampfschifffahrtsgesellschaftskapitänskajüte'} action={<Badge tone="warning">Renewing soon</Badge>} />
      <CardBody>Renews on 1 March. You're using 96 of 100 seats across 14 teams, and 3 invitations are still waiting for an answer.</CardBody>
      <CardFooter>
        <Button variant="secondary">Manage every seat</Button>
        <Button>Upgrade the plan</Button>
      </CardFooter>
    </Card>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a linked card named by its CardHeader title, so the link is "Atlas". */
export const DoTitleNamesLink: Story = {
  name: 'Do: name the link with a title',
  render: () => <div style={{ maxWidth: 260 }}><Card href="#atlas"><CardHeader title="Atlas" description="Updated 2 hours ago" /></Card></div>,
};
/** Don't: a linked card with no title, so screen readers read its whole text as the link's name. */
export const DontUntitledLink: Story = { tags: ['!visual'],
  name: "Don't: leave a linked card untitled",
  render: () => <div style={{ maxWidth: 260 }}><Card href="#atlas"><CardBody>Atlas. Updated 2 hours ago by the design team, 14 open tasks, due Friday.</CardBody></Card></div>,
};
