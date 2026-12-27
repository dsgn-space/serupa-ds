import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from './Avatar';
import { useName } from '../../../.storybook/content';
import { ADA, ATLAS, DESIGN } from './avatarPictures';


const meta = {
  title: 'Components/Content/Avatar',
  component: Avatar,
  args: { name: 'Grace Hopper', size: 'md', shape: 'circle' },
  argTypes: {
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    status: { control: 'select', options: [undefined, 'online', 'busy', 'away', 'offline'] },
  },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex gap-3 items-center">{children}</div>;

export const Playground: Story = {};

// The names follow Storybook's Content menu (.storybook/content.ts): the worst case's initials and words.
const Kind = () => { const ada = useName('Ada Lovelace'), grace = useName('Grace Hopper'); return <Row><Avatar src={ADA} name={ada} /><Avatar name={grace} /><Avatar /><Avatar src={ATLAS} name="Atlas" shape="square" /></Row>; };
/** A picture, or the person's initials without one, or an icon without a name. */
export const Kinds: Story = {
  name: 'Picture, initials and icon',
  render: () => <Kind />,
};

const Sized = () => { const grace = useName('Grace Hopper'); return <Row>{(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <Avatar key={s} size={s} name={grace} />)}</Row>; };
/** Five sizes, from beside text to a profile page. */
export const Sizes: Story = {
  render: () => <Sized />,
};

/** The dot says whether the person is online, busy, away or offline, and so does the avatar's name. */
export const Status: Story = {
  render: () => <Row>{(['online', 'busy', 'away', 'offline'] as const).map((s) => <Avatar key={s} status={s} src={ADA} name="Ada Lovelace" />)}</Row>,
};

const Named = () => { const ada = useName('Ada Lovelace'); return <div className="flex items-center gap-2 text-sm"><Avatar src={ADA} name={ada} alt="" size="sm" />{ada}</div>; };
/** Beside the person's name, the avatar repeats it, so screen readers hear the name once. Pass `alt=""` there. */
export const WithName: Story = {
  name: 'Next to a name',
  render: () => <Named />,
};

/** Text that's longer than there's room for. */
export const LongName: Story = {
  render: (args) => (
    <div className="flex gap-2">
      <Avatar {...args} name="Maria Magdalena Wilhelmina von Hohenzollern-Sigmaringen" />
      <Avatar {...args} name={'Donaudampfschifffahrtsgesellschaftskapitänskajüte'} />
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: circles for people, squares for a team, workspace or app. */
export const DoShapeByKind: Story = {
  name: 'Do: circles for people, squares for things',
  render: () => <Row><Avatar src={ADA} name="Ada Lovelace" /><Avatar name="Grace Hopper" /><Avatar src={ATLAS} name="Atlas" shape="square" /><Avatar src={DESIGN} name="Design team" shape="square" /></Row>,
};
/** Don't: a workspace in a circle among people, where it reads as one more person. */
export const DontMixShapes: Story = { tags: ['!visual'],
  name: "Don't: one shape for everything",
  render: () => <Row><Avatar src={ADA} name="Ada Lovelace" /><Avatar name="Grace Hopper" /><Avatar src={ATLAS} name="Atlas" /><Avatar src={DESIGN} name="Design team" /></Row>,
};
