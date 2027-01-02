import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Radio, RadioGroup } from './Radio';
import { Apartment, Group, Person } from '../../material/icons';

const meta = {
  title: 'Components/Forms/Radio',
  component: RadioGroup,
  subcomponents: { Radio },
  args: { 'aria-label': 'Plan', defaultValue: 'pro', orientation: 'vertical', size: 'md' },
  argTypes: { variant: { control: 'inline-radio', options: ['plain', 'card', 'tile'] }, labelPlacement: { control: 'inline-radio', options: ['end', 'start'] }, orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (args) => <RadioGroup {...args}>
    <Radio value="free">Free</Radio>
    <Radio value="pro" description="Everything in Free, plus unlimited projects">Pro</Radio>
    <Radio value="team">Team</Radio>
  </RadioGroup>,
} satisfies Meta<typeof RadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `sm` for dense settings, `md` by default, `lg` for a touch-first form. */
export const Sizes: Story = {
  render: (args) => <div className="flex gap-8 flex-wrap">
    {(['sm', 'md', 'lg'] as const).map((s) => <RadioGroup key={s} {...args} aria-label={'Plan, ' + s} size={s}>
      <Radio value="free">Free</Radio>
      <Radio value="pro" description="Unlimited projects">Pro</Radio>
    </RadioGroup>)}
  </div>,
};

/** Each radio a bordered card, for a few choices that each need a sentence or a price. */
export const Cards: Story = {
  args: { 'aria-label': 'Delivery', variant: 'card', orientation: 'horizontal', defaultValue: 'standard' },
  render: (args) => <RadioGroup {...args}>
    <Radio value="standard" description="3 to 5 days, free">Standard</Radio>
    <Radio value="express" description="Next day, Rp 25.000">Express</Radio>
    <Radio value="pickup" description="Collect from the Bandung store today" disabled>Pick up</Radio>
  </RadioGroup>,
};
/** Small centered cards with no circle, for answers people know at a glance. */
export const Tiles: Story = {
  args: { 'aria-label': 'Size', variant: 'tile', orientation: 'horizontal', defaultValue: 'm' },
  render: (args) => <RadioGroup {...args}>
    {['XS', 'S', 'M', 'L', 'XL'].map((v) => <Radio key={v} value={v.toLowerCase()} disabled={v === 'XL'}>{v}</Radio>)}
  </RadioGroup>,
};
/** `unavailable`: a line across a choice that can't be had now. It can still be picked, so the page can offer a way on. */
export const Unavailable: Story = {
  args: { 'aria-label': 'Size', variant: 'tile', orientation: 'horizontal', defaultValue: 'm' },
  render: (args) => <RadioGroup {...args}>
    {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((v) => <Radio key={v} value={v.toLowerCase()} unavailable={v.length > 1 && v !== 'XS' ? 'Out of stock' : undefined}>{v}</Radio>)}
  </RadioGroup>,
};
/** The radio at the end of each card, with the titles lined up at the edge. */
export const CardsLabelFirst: Story = {
  args: { 'aria-label': 'Delivery', variant: 'card', labelPlacement: 'start', defaultValue: 'standard' },
  render: (args) => <div className="max-w-sm"><RadioGroup {...args}>
    <Radio value="standard" description="3 to 5 days, free">Standard</Radio>
    <Radio value="express" description="Next day, Rp 25.000">Express</Radio>
    <Radio value="pickup" description="Collect from the Bandung store today" disabled>Pick up</Radio>
  </RadioGroup></div>,
};
/** An icon in its own column: the title and description share one edge, whichever side the radio is on. */
export const CardsWithIcon: Story = {
  args: { 'aria-label': 'Type of business', variant: 'card', defaultValue: 'sole' },
  render: (args) => <div className="grid gap-6 sm:grid-cols-2">
    {(['end', 'start'] as const).map((side) => <RadioGroup key={side} {...args} aria-label={'Type of business, label at the ' + side} labelPlacement={side}>
      <Radio value="sole" icon={Person} description="One person runs it and is the business.">Sole trader</Radio>
      <Radio value="company" icon={Apartment} description="Registered with its own registration number.">Limited company</Radio>
      <Radio value="partnership" icon={Group} description="Two or more people run it together.">Partnership</Radio>
    </RadioGroup>)}
  </div>,
};
/** The error turns every card's edge red. */
export const CardsInvalid: Story = { args: { variant: 'card', invalid: true, defaultValue: undefined } };
/** Short choices in a row. They wrap when there's no room. */
export const Horizontal: Story = { args: { orientation: 'horizontal' } };
/** The red edge goes with an error message from Field. */
export const Invalid: Story = { args: { invalid: true, defaultValue: undefined } };
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', args: { readOnly: true } };

/** You keep the value in state, and can change it from outside. */
export const Controlled: Story = {
  render: function ControlledDemo() {
    const [value, setValue] = React.useState<string>('email');
    return <div className="flex flex-col gap-3">
      <RadioGroup aria-label="Contact by" value={value} onValueChange={setValue} orientation="horizontal">
        <Radio value="email">Email</Radio><Radio value="phone">Phone</Radio><Radio value="post">Post</Radio>
      </RadioGroup>
      <p className="text-sm">Picked: <code>{value}</code></p>
    </div>;
  },
};

/** Text that's longer than there's room for. */
export const LongLabels: Story = {
  render: (args) => (
    <div className="w-60">
      <RadioGroup {...args}>
        <Radio value="free">Free, for one person working on a handful of projects</Radio>
        <Radio value="pro" description="Everything in Free, plus unlimited projects, guests and a full year of version history">Pro</Radio>
        <Radio value="team">{'Donaudampfschifffahrtsgesellschaft'}</Radio>
      </RadioGroup>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: cards whose options each carry a detail to choose by. */
export const DoCardsWithDetails: Story = {
  name: 'Do: cards with details',
  args: { 'aria-label': 'Delivery', variant: 'card', orientation: 'horizontal', defaultValue: 'standard' },
  render: (args) => <RadioGroup {...args}>
    <Radio value="standard" description="3 to 5 days, free">Standard</Radio>
    <Radio value="express" description="Next day, Rp 25.000">Express</Radio>
  </RadioGroup>,
};
/** Don't: cards for options that need no explanation. */
export const DontCardsForShortOptions: Story = { tags: ['!visual'],
  name: "Don't: cards for short options",
  args: { 'aria-label': 'Size', variant: 'card', orientation: 'horizontal', defaultValue: 'm' },
  render: (args) => <RadioGroup {...args}>
    {['S', 'M', 'L'].map((v) => <Radio key={v} value={v.toLowerCase()}>{v}</Radio>)}
  </RadioGroup>,
};
/** Do: a few options, all in view. */
export const DoFewOptions: Story = {
  name: 'Do: a few options',
  args: { 'aria-label': 'Contact me by', defaultValue: 'email' },
  render: (args) => <RadioGroup {...args}>
    <Radio value="email">Email</Radio>
    <Radio value="phone">Phone</Radio>
    <Radio value="post">Post</Radio>
  </RadioGroup>,
};
const PROVINCES = ['Aceh', 'Bali', 'Banten', 'Bengkulu', 'Gorontalo', 'Jakarta', 'Jambi', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'Kalimantan Barat', 'Lampung'];
/** Don't: a long column of radios a Select or Combobox would search. */
export const DontLongList: Story = { tags: ['!visual'],
  name: "Don't: a long list",
  args: { 'aria-label': 'Province', defaultValue: 'Bali' },
  render: (args) => <RadioGroup {...args}>
    {PROVINCES.map((p) => <Radio key={p} value={p}>{p}</Radio>)}
  </RadioGroup>,
};
