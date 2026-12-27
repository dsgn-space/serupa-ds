import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon } from './Icon';
import { iconArg } from '../../../.storybook/icon-arg';

const meta = {
  title: 'Components/Content/Icon',
  component: Icon,
  args: { name: 'home' },
  argTypes: { name: iconArg, size: { control: 'number' } },
} satisfies Meta<typeof Icon>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Sizes: the five steps of the icon scale (xs 14px, sm 16px, md 20px, lg 24px, xl 40px), the icon-size tokens. */
export const Sizes: Story = {
  render: () => <div className="flex items-end gap-4">{(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <Icon key={s} name="favorite" size={s} />)}</div>,
};

/** Weights: regular beside body text, semibold beside font-semibold text, bold beside bold text and headings. */
export const Weights: Story = {
  render: () => <div className="flex items-center gap-4">{(['regular', 'semibold', 'bold'] as const).map((w) => <Icon key={w} name="settings" size="lg" weight={w} />)}</div>,
};

/** An icon takes the color of the text around it. */
export const Color: Story = {
  render: () => <div className="flex gap-4 text-2xl">
    <span className="text-fg"><Icon name="info" /></span>
    <span className="text-fg-accent"><Icon name="check_circle" /></span>
    <span className="text-fg-danger"><Icon name="error" /></span>
    <span className="text-fg-tertiary"><Icon name="schedule" /></span>
  </div>,
};

/** The ones most apps need. An icon you name loads after the page. To draw it on the server, pass the imported icon. */
export const CommonIcons: Story = {
  name: 'Common icons',
  render: () => <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
    {['add', 'close', 'check', 'search', 'menu', 'more_horiz', 'edit', 'delete', 'download', 'upload', 'settings', 'person', 'home', 'arrow_back', 'arrow_forward', 'expand_more', 'info', 'warning'].map((n) =>
      <div key={n} className="flex flex-col items-center gap-1 text-xs"><Icon name={n} aria-label={n} /><code className="wrap-anywhere text-center">{n}</code></div>)}
  </div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
const row = (items: Array<[string, string]>) => (
  <ul role="list" className="grid gap-2 m-0 p-0 list-none">
    {items.map(([name, label]) => <li key={label} className="flex items-center gap-2"><Icon name={name} />{label}</li>)}
  </ul>
);
/** Do: one icon for one meaning everywhere: `delete` wherever something is deleted. */
export const DoOneMeaning: Story = { name: 'Do: one icon per meaning', render: () => row([['delete', 'Delete file'], ['delete', 'Delete comment'], ['delete', 'Delete project']]) };
/** Don't: different icons for the same action, so people wonder whether they do different things. */
export const DontMixedIcons: Story = { tags: ['!visual'], name: "Don't: mix icons for one action", render: () => row([['delete', 'Delete file'], ['remove', 'Delete comment'], ['close', 'Delete project']]) };
