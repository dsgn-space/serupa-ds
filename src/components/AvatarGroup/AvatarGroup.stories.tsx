import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AvatarGroup } from './AvatarGroup';
import { Avatar } from '../Avatar/Avatar';
import { useNames } from '../../../.storybook/content';
import { ADA, ALAN, GRACE, KATHERINE } from './avatarGroupPictures';

// The first four have a picture; the rest show their initials.
const FACES = [ADA, GRACE, ALAN, KATHERINE];
const DEMO = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Linus Torvalds', 'Margaret Hamilton'];
// The names follow the toolbar's Content menu: these, the worst case, none or one (.storybook/content.ts). The
// Avatars are AvatarGroup's own children (it counts them for max and +N), so each render maps the names itself.
const avatars = (names: string[], { pictures = false, status = false } = {}) => names.map((n, i) =>
  <Avatar key={n} name={n} src={pictures ? FACES[i] : undefined} status={status ? (['online', 'away', 'busy'] as const)[i] : undefined} />);

const meta = {
  title: 'Components/Content/AvatarGroup',
  component: AvatarGroup,
  args: { 'aria-label': 'Assigned to', size: 'md', max: 4 },
  argTypes: { size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg', 'xl'] } },
  render: function Render(args) { return <AvatarGroup {...args}>{avatars(useNames(DEMO), { pictures: true })}</AvatarGroup>; },
} satisfies Meta<typeof AvatarGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** Every size, side by side. Name the group with `aria-label`, and give every Avatar a `name`. */
export const Sizes: Story = {
  render: function Render(args) {
    const names = useNames(DEMO);
    return <div className="flex flex-col items-start gap-4">
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <AvatarGroup key={s} {...args} size={s} aria-label={'Assigned to, ' + s}>{avatars(names)}</AvatarGroup>)}
    </div>;
  },
};
/** Without `max`, every avatar shows. */
export const AllShown: Story = { args: { max: undefined } };
/** Set `total` when you load only the first few people: "+N" counts everyone else. */
export const Total: Story = {
  args: { 'aria-label': 'Members', max: undefined, total: 120, size: 'sm' },
  render: function Render(args) { return <AvatarGroup {...args}>{avatars(useNames(DEMO).slice(0, 5))}</AvatarGroup>; },
};
/** Each avatar keeps its own status dot. */
export const WithStatus: Story = {
  render: function Render(args) { return <AvatarGroup {...args}>{avatars(useNames(DEMO).slice(0, 3), { status: true })}</AvatarGroup>; },
};
/** `showMore`: "+N" is a button that lists the people not shown, for keyboard and touch users too. */
export const ShowMore: Story = { args: { max: 3, showMore: true } };

/** Long words and many items, in a narrow space. */
export const Overflow: Story = {
  args: { max: 3 },
  render: (args) => (
    <div className="w-40">
      <AvatarGroup {...args}>{[...DEMO, ...DEMO.map((n) => n + ' II'), 'Donaudampfschifffahrtsgesellschaftskapitänskajüte'].map((n) => <Avatar key={n} name={n} />)}</AvatarGroup>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a small `max`, so the row still reads as people, with "+N" for the rest. */
export const DoSmallMax: Story = { name: 'Do: keep max small' };
/** Don't: every avatar in the row; past five or so it reads as texture, not people. */
export const DontShowEveryone: Story = { tags: ['!visual'],
  name: "Don't: show everyone",
  args: { max: undefined },
  render: function Render(args) { return <AvatarGroup {...args}>{avatars([...DEMO, 'Barbara Liskov', 'Dennis Ritchie', 'Frances Allen', 'Ken Thompson', 'Radia Perlman', 'Tim Berners-Lee'])}</AvatarGroup>; },
};
