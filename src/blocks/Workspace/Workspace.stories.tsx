import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '../../components/Badge/Badge';
import { Card } from '../../components/Card/Card';
import { Grid } from '../../components/Grid/Grid';
import { Heading } from '../../components/Heading/Heading';
import { Stack } from '../../components/Stack/Stack';
import { Text } from '../../components/Text/Text';
import { useName } from '../../../.storybook/content';
import { Workspace } from './Workspace';

/* Workspace: the frame of a signed-in app, as a block an app copies. Workspace.mdx says what each part is for. */
const meta = {
  title: 'Blocks/Workspace',
  component: Workspace,
  parameters: { layout: 'fullscreen', docs: { story: { height: '26rem' } } },
  args: {
    current: 'Projects',
    children: (
      <Stack gap={6}>
        <Heading level={1}>Projects</Heading>
        <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={4}>
          {['Website redesign', 'Mobile app', 'Billing migration'].map((name) => (
            <Card key={name}><Heading level={2} size="lg">{name}</Heading><Text tone="muted" size="sm">Changed this week</Text></Card>
          ))}
        </Grid>
      </Stack>
    ),
  },
} satisfies Meta<typeof Workspace>;
export default meta;
type Story = StoryObj<typeof meta>;

/** An app's places down the side, the product above them and the person below. Under 1024px they fold into a menu. */
export const Default: Story = {};

const Bank = (args: React.ComponentProps<typeof Workspace>) => <Workspace {...args} person={{ name: useName('Budi Santoso'), detail: 'Everyday account' }} />;
/** Your own places, in titled groups, with a count of what's waiting. */
export const YourPlaces: Story = { render: (args) => <Bank {...args} />, args: {
  product: 'Acme Bank',
  current: 'Cards',
  nav: [
    { links: [
      { label: 'Home', href: '#home', icon: 'home' },
      { label: 'Payments', href: '#payments', icon: 'swap_horiz' },
      { label: 'Cards', href: '#cards', icon: 'credit_card' },
      { label: 'Messages', href: '#messages', icon: 'mail', badge: <Badge tone="danger" count={2} /> },
    ] },
    { title: 'Money', links: [{ label: 'Savings', href: '#savings', icon: 'savings' }, { label: 'Invoices', href: '#invoices', icon: 'receipt_long' }] },
  ],
} };

/** Nobody at the bottom, and a plain page for reading or filling in. */
export const NoPerson: Story = { args: { person: null, background: 'plain' } };
