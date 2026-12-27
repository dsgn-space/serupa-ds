import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, type ButtonAsButtonProps } from './Button';
import { iconArg } from '../../../.storybook/icon-arg';
import { Tooltip } from '../Tooltip/Tooltip';
import { IconButton } from '../IconButton/IconButton';
import { DUSK, NOON } from './buttonPictures';

const meta = {
  title: 'Components/Actions/Button',
  component: Button as React.ComponentType<ButtonAsButtonProps>,   // the <button> form; links are in As a link
  args: { children: 'Save changes', variant: 'primary', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'outline', 'ghost', 'link'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    startIcon: iconArg,
    endIcon: iconArg,
  },
} satisfies Meta<ButtonAsButtonProps>;
export default meta;
type Story = StoryObj<typeof meta>;

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap items-center gap-3">{children}</div>;

export const Playground: Story = {};

/** From most to least emphasis. Use one `primary` button per view. */
export const Variants: Story = {
  render: () => <Row>
    <Button>Primary</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="outline">Outline</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="link">Link</Button>
  </Row>,
};

// Over a photo: surface="dark" draws every variant in white, surface="light" in black, the same in all six themes.
// Each photo has a scrim (a dark or light wash) under the controls, so they keep 4.5:1 at its lightest or darkest point.
const Photo = ({ src, scrim, children }: { src: string; scrim: string; children: React.ReactNode }) => (
  <div className="p-6 rounded-xl" style={{ backgroundImage: `linear-gradient(${scrim}, ${scrim}), url("${src}")`, backgroundSize: 'cover', backgroundPosition: 'center' }}>{children}</div>
);
/** `surface` keeps the button black or white over a picture, whatever the theme. */
export const OnMedia: Story = {
  render: () => <div className="grid gap-4">
    <Photo src={DUSK} scrim="rgb(0 0 0 / 0.6)"><Row>
      <Button surface="dark">Book the tour</Button>
      <Button variant="outline" surface="dark">Tour details</Button>
      <Button variant="ghost" surface="dark">Save the tour</Button>
      <IconButton icon="share" label="Share the tour" surface="dark" />
    </Row></Photo>
    <Photo src={NOON} scrim="rgb(255 255 255 / 0.55)"><Row>
      <Button surface="light">Book a table</Button>
      <Button variant="outline" surface="light">See the menu</Button>
      <Button variant="ghost" surface="light">Save the place</Button>
      <IconButton icon="share" label="Share the place" surface="light" />
    </Row></Photo>
  </div>,
};

/** For actions that delete or can't be undone. Choose the variant by emphasis, as for any other button. */
export const Destructive: Story = {
  render: () => <Row>
    <Button destructive>Delete</Button>
    <Button variant="secondary" destructive>Delete</Button>
    <Button variant="outline" destructive>Delete</Button>
    <Button variant="ghost" destructive>Remove</Button>
    <Button variant="link" destructive>Revoke</Button>
  </Row>,
};

/** Every size, side by side. */
export const Sizes: Story = {
  render: () => <Row>
    <Button size="sm">Small</Button>
    <Button size="md">Medium</Button>
    <Button size="lg">Large</Button>
  </Row>,
};

/** A label, an icon before or after it, or an icon alone, which is an IconButton. */
export const Content: Story = {
  render: () => <Row>
    <Button>Label only</Button>
    <Button startIcon="add">New project</Button>
    <Button variant="outline" endIcon="arrow_forward">Next</Button>
    <IconButton icon="more_horiz" label="More actions" />
    <IconButton variant="primary" icon="add" label="Add" size="lg" />
  </Row>,
};

/** A disabled button takes no clicks. A loading one keeps its width and its focus. */
export const States: Story = {
  render: () => <Row>
    <Button>Default</Button>
    <Button disabled>Disabled</Button>
    <Button loading>Saving</Button>
    <Button variant="outline" startIcon="download">Export</Button>
    <IconButton variant="outline" icon="refresh" label="Refresh" loading />
  </Row>,
};

/** With `href`, the button is a real link, so it opens in a new tab and shows its address. For your router's links, call `configure({ link: Link })` once at startup. */
export const AsLink: Story = {
  name: 'As a link',
  render: () => <Row>
    <Button href="#docs" variant="outline" endIcon="arrow_forward">Read the docs</Button>
    <Button href="#docs" variant="link">Inline link</Button>
    <Button href="#docs" disabled>Disabled link</Button>
  </Row>,
};

/** Clicks do nothing while `loading` is true, so a slow request can't be sent twice. */
export const Loading: Story = {
  name: 'Loading on click',
  render: function LoadingDemo() {
    const [busy, setBusy] = React.useState(false);
    return <Button loading={busy} loadingLabel="Saving" onClick={() => { setBusy(true); setTimeout(() => setBusy(false), 2000); }}>Save</Button>;
  },
};

/** `disabledReason`: a disabled button that stays focusable and says why, here with a Tooltip showing the same words. */
export const DisabledWithReason: Story = {
  render: (args) => (
    <Tooltip content="Enter your name first"><Button {...args} disabled disabledReason="Enter your name first">Save</Button></Tooltip>
  ),
};

/** An `onClick` that returns a promise: loading until it settles, then the `successText` with a check for 2 seconds. */
export const AsyncSuccess: Story = {
  render: (args) => <Button {...args} successText="Saved" onClick={() => new Promise((ok) => setTimeout(ok, 1200))}>Save changes</Button>,
};

/** A long label in a narrow column: cut with an ellipsis (the full label shows as its title on hover), or with wrap, on as many lines as it needs. */
export const LongLabel: Story = {
  render: (args) => (
    <div className="flex flex-col gap-2 w-40">
      <Button {...args}>Save every change to this document</Button>
      <Button {...args} wrap>Save every change to this document</Button>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: one primary button, the main action; the others quieter. */
export const DoOnePrimary: Story = {
  name: 'Do: one primary',
  render: () => <Row><Button variant="outline">Cancel</Button><Button variant="secondary">Preview</Button><Button>Publish</Button></Row>,
};
/** Don't: three primary buttons, so none reads as the main action. */
export const DontManyPrimaries: Story = { tags: ['!visual'],
  name: "Don't: many primaries",
  render: () => <Row><Button>Cancel</Button><Button>Preview</Button><Button>Publish</Button></Row>,
};
/** Do: labels that say what happens. */
export const DoVerbLabels: Story = {
  name: 'Do: verb labels',
  render: () => <Row><Button variant="outline">Keep project</Button><Button destructive>Delete project</Button></Row>,
};
/** Don't: Yes and No, which make people read the question again. */
export const DontVagueLabels: Story = { tags: ['!visual'],
  name: "Don't: vague labels",
  render: () => <Row><Button variant="outline">No</Button><Button destructive>Yes</Button></Row>,
};
