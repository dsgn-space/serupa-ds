import type { Meta, StoryObj } from '@storybook/react-vite';
import * as React from 'react';
import { Button } from '../Button/Button';
import { OfflineBanner } from './OfflineBanner';

const meta = {
  title: 'Components/Feedback/OfflineBanner',
  component: OfflineBanner,
  args: { online: false, placement: 'inline' },
} satisfies Meta<typeof OfflineBanner>;
export default meta;
type Story = StoryObj<typeof meta>;

// Offline, so the bar shows. Clear online in the controls and it follows the browser instead: turn the network off in
// the developer tools (Network, Offline) to see it. Online it renders nothing, so a story left online is an empty page.
// Inline, so the docs page's example holds the bar in its frame; set placement to top or bottom in the controls to pin it to the window.
export const Playground: Story = { args: { online: false, placement: 'inline', children: "Changes are kept and sent when you're back." } };

// The stories set online={false} so the bar shows; an app leaves it out.
/** Shows at the edge of the screen while there's no connection. Put it once, near the root of the app, and keep what people type while offline. */
export const Default: Story = {};

/** Say what happens to people's work. */
export const WithMoreWords: Story = {
  args: { children: "Changes are kept on this device and sent when you're back." },
};

// Drops and comes back on a button, as it would on the network: "Back online" shows for a moment, then it slides away.
/** When the connection comes back, it says so and leaves. */
export const DropAndReturn: Story = {
  tags: ['!visual'],
  args: { online: undefined },
  render: function Render(args) {
    const [online, setOnline] = React.useState(true);
    return (
      <div className="grid gap-3 justify-items-start">
        <Button size="sm" variant="secondary" onClick={() => setOnline(!online)}>{online ? 'Drop the connection' : 'Bring it back'}</Button>
        <OfflineBanner {...args} online={online} placement="inline" />
      </div>
    );
  },
};

// The stress story (G14): long words in a narrow column wrap under the first line, the icon stays on it.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: { children: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung forms are kept on this device and sent when the connection comes back.' },
  render: (args) => <div style={{ maxWidth: 260 }}><OfflineBanner {...args} /></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Don't: a paragraph, which people won't read in a banner. */
export const DontParagraph: Story = { tags: ['!visual'],
  name: "Don't: explain at length",
  args: { children: "Changes are kept on this device. When your connection comes back, we send them in the order you made them. If someone else changed the same thing meanwhile, you'll be asked which to keep. Files over 10 MB wait until you're on Wi-Fi." },
};
