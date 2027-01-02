import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox, CheckboxGroup } from './Checkbox';
import { Field } from '../Field/Field';
import { Call, Mail } from '../../material/icons';

const meta = {
  title: 'Components/Forms/Checkbox',
  component: Checkbox,
  args: { children: 'Email me about updates', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

const Col = ({ children }: { children: React.ReactNode }) => <div className="flex flex-col gap-3">{children}</div>;

export const Playground: Story = {};
/** A second line under the label, read out with it. */
export const WithDescription: Story = { name: 'With a description', args: { defaultChecked: true, description: 'About once a month. Unsubscribe any time.' } };

/** Use the size of the controls beside it. The large one suits touch screens. */
export const Sizes: Story = {
  render: () => <Col><Checkbox size="sm">Small</Checkbox><Checkbox>Medium</Checkbox><Checkbox size="lg">Large</Checkbox></Col>,
};

/** Checked, partly checked, invalid, read-only and disabled. */
export const States: Story = {
  render: () => <Col>
    <Checkbox defaultChecked>Checked</Checkbox>
    <Checkbox indeterminate>Some selected</Checkbox>
    <Checkbox invalid>Accept the terms</Checkbox>
    <Checkbox readOnly defaultChecked>Read-only and checked</Checkbox>
    <Checkbox disabled>Disabled</Checkbox>
    <Checkbox disabled defaultChecked>Disabled and checked</Checkbox>
  </Col>,
};

/** The first box is partly checked while only some of the others are. */
export const SelectAll: Story = {
  name: 'Select all',
  render: function SelectAllDemo() {
    const [picked, setPicked] = React.useState<string[]>(['Design']);
    const all = ['Design', 'Engineering', 'Marketing'];
    return <Col>
      <Checkbox checked={picked.length === all.length} indeterminate={picked.length > 0 && picked.length < all.length}
        onChange={(e) => setPicked(e.target.checked ? all : [])}>All teams</Checkbox>
      <div className="flex flex-col gap-2 pl-6">{all.map((t) => <Checkbox key={t} checked={picked.includes(t)}
        onChange={(e) => setPicked(e.target.checked ? [...picked, t] : picked.filter((x) => x !== t))}>{t}</Checkbox>)}</div>
    </Col>;
  },
};

/** `CheckboxGroup` keeps the picked values in one list. */
export const Group: Story = {
  name: 'CheckboxGroup',
  render: function GroupDemo() {
    const [teams, setTeams] = React.useState<string[]>(['design']);
    return <Field group label="Teams to notify" hint={`${teams.length} picked`}>
      <CheckboxGroup name="teams" value={teams} onValueChange={setTeams}>
        <Checkbox selectAll>All teams</Checkbox>
        <Checkbox value="design">Design</Checkbox>
        <Checkbox value="engineering">Engineering</Checkbox>
        <Checkbox value="legal" disabled>Legal (always notified)</Checkbox>
      </CheckboxGroup>
    </Field>;
  },
};

/** Text that's longer than there's room for. */
export const LongLabel: Story = {
  render: (args) => (
    <div className="w-60">
      <Checkbox {...args} description="We send about one email a month, and you can unsubscribe from any of them with one click.">
        Email me about product updates, security notices and {'Donaudampfschifffahrtsgesellschaft'} news
      </Checkbox>
    </div>
  ),
};

/** Short choices in a row. They wrap when there's no room. */
export const GroupHorizontal: Story = {
  name: 'CheckboxGroup in a row',
  render: () => <Field group label="Days">
    <CheckboxGroup name="days" orientation="horizontal" defaultValue={['mon']}>
      <Checkbox value="mon">Monday</Checkbox>
      <Checkbox value="tue">Tuesday</Checkbox>
      <Checkbox value="wed">Wednesday</Checkbox>
    </CheckboxGroup>
  </Field>,
};

/** Each box a bordered card, for a few choices that each need a sentence or a price. */
export const Cards: Story = {
  render: () => <Field group label="Add-ons">
    <CheckboxGroup name="addons" variant="card" orientation="horizontal" defaultValue={['wrap']}>
      <Checkbox value="wrap" description="Rp 15.000">Gift wrap</Checkbox>
      <Checkbox value="card" description="A printed note, free">Greeting card</Checkbox>
      <Checkbox value="insure" description="Not for this shipping method" disabled>Insurance</Checkbox>
    </CheckboxGroup>
  </Field>,
};
/** Small centered cards with no box, for answers people know at a glance. */
export const Tiles: Story = {
  render: () => (
    <CheckboxGroup aria-label="Remind me on" variant="tile" orientation="horizontal" defaultValue={['mon', 'wed']}>
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => <Checkbox key={d} value={d.toLowerCase()}>{d}</Checkbox>)}
    </CheckboxGroup>
  ),
};
/** The box at the end of each card, with the titles lined up at the edge. */
export const CardsLabelFirst: Story = {
  render: () => <div className="max-w-sm"><Field group label="Add-ons">
    <CheckboxGroup name="addons" variant="card" labelPlacement="start" defaultValue={['wrap']}>
      <Checkbox value="wrap" description="Rp 15.000">Gift wrap</Checkbox>
      <Checkbox value="card" description="A printed note, free">Greeting card</Checkbox>
      <Checkbox value="insure" description="Not for this shipping method" disabled>Insurance</Checkbox>
    </CheckboxGroup>
  </Field></div>,
};
/** An icon in its own column: the title and description share one edge. */
export const CardsWithIcon: Story = {
  render: () => <div className="grid gap-6 sm:grid-cols-2">
    {(['end', 'start'] as const).map((side) => <CheckboxGroup key={side} aria-label={'Notify me by, label at the ' + side} name={'channels-' + side} variant="card" labelPlacement={side} defaultValue={['mail']}>
      <Checkbox value="mail" icon={Mail} description="A summary every morning">Email</Checkbox>
      <Checkbox value="phone" icon={Call} description="Only when something needs you">Phone</Checkbox>
    </CheckboxGroup>)}
  </div>,
};
/** The error turns every card's edge red, since any of them would fix it. */
export const CardsInvalid: Story = {
  render: () => <Field group label="Interests" error="Choose at least one.">
    <CheckboxGroup name="interests" variant="card">
      <Checkbox value="design" description="Components, tokens and patterns">Design</Checkbox>
      <Checkbox value="code">Engineering</Checkbox>
    </CheckboxGroup>
  </Field>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: the label says what a tick turns on. */
export const DoPositiveLabel: Story = { name: 'Do: a positive label', args: { children: 'Email me about orders' } };
/** Don't: a negative label, where a tick means no. */
export const DontNegativeLabel: Story = { tags: ['!visual'], name: "Don't: a negative label", args: { children: "Don't email me about orders" } };
/** Do: cards for add-ons that each carry a detail. */
export const DoCardsWithDetails: Story = {
  name: 'Do: cards with details',
  render: () => <CheckboxGroup aria-label="Add-ons" variant="card" defaultValue={['wrap']}>
    <Checkbox value="wrap" description="Rp 15.000">Gift wrap</Checkbox>
    <Checkbox value="card" description="A printed note, free">Greeting card</Checkbox>
  </CheckboxGroup>,
};
/** Don't: cards for options that need no explanation. */
export const DontCardsForShortOptions: Story = { tags: ['!visual'],
  name: "Don't: cards for short options",
  render: () => <CheckboxGroup aria-label="Color" variant="card" defaultValue={['red']}>
    {['Red', 'Green', 'Blue'].map((c) => <Checkbox key={c} value={c.toLowerCase()}>{c}</Checkbox>)}
  </CheckboxGroup>,
};
