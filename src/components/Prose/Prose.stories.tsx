import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Prose } from './Prose';

// What Markdown renders to: headings, paragraphs, lists, a quote, code, a table, a rule and an image, with no classes.
// Written as elements here, since a story may not write HTML from a string (Trusted Types); an app passes its
// sanitized HTML the same way, or renders its Markdown to elements.
function Article() {
  // Its own id (useId), so the link leads to this article's heading wherever else an article is shown.
  const install = React.useId();
  return <>
    <h2>Getting started</h2>
    <p>Serupa styles your app's screens with components. Content written in Markdown, such as this help page, has <a href={`#${install}`}>plain links</a>, <strong>bold</strong>, <em>emphasis</em> and <code>inline code</code>.</p>
    <ul><li>Install the package.</li><li>Import the styles once.<ul><li>Or link the CSS file from a plain page.</li></ul></li><li>Render a component.</li></ul>
    <h3 id={install}>Install</h3>
    <ol><li>Run the installer.</li><li>Restart the dev server.</li></ol>
    <pre><code>{'npm install @diki-stwn/serupa-ds\nimport "@diki-stwn/serupa-ds/styles.css";'}</code></pre>
    <blockquote><p>Good defaults make the right thing the easy thing.</p></blockquote>
    <table><thead><tr><th>Plan</th><th align="right">Seats</th><th align="right">Price</th></tr></thead><tbody><tr><td>Free</td><td align="right">3</td><td align="right">$0</td></tr><tr><td>Team</td><td align="right">25</td><td align="right">$12 a seat</td></tr></tbody></table>
    <hr />
    <dl><dt>Token</dt><dd>A named value, such as a color or a space.</dd></dl>
    <p><img src={DIAGRAM} alt="A diagram of the install steps: install, import the styles, then use a component" width={320} height={120} /></p>
  </>;
}

// Three steps joined by arrows, drawn in gray so it reads on a light and a dark page.
const DIAGRAM = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120"><g fill="none" stroke="#71717a" stroke-width="2"><rect x="8" y="36" width="72" height="48" rx="8"/><rect x="124" y="36" width="72" height="48" rx="8"/><rect x="240" y="36" width="72" height="48" rx="8"/><path d="M84 60h32m-8-8 8 8-8 8M200 60h32m-8-8 8 8-8 8"/></g></svg>');

const meta = {
  title: 'Components/Layout and type/Prose',
  component: Prose,
  args: { as: 'article' },
  render: (args) => <Prose {...args}><Article /></Prose>,
} satisfies Meta<typeof Prose>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

// The stress story (G14): an unbroken URL, a long word, a wide table and a long code line in a narrow column. The
// text wraps; the table and the code scroll in their own boxes, not the page.
export const LongContent: Story = {
  render: (args) => <div style={{ maxWidth: 280 }}><Prose {...args}>
    <h2>Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung</h2>
    <p>See https://example.com/a/very/long/path/that/does/not/break/anywhere/on/its/own/without/help/from/css for details.</p>
    <pre><code>const veryLongVariableName = someFunctionWithALongName(argumentNumberOne, argumentNumberTwo, argumentNumberThree);</code></pre>
    <table><thead><tr><th>Name</th><th>Role</th><th>Team</th><th>Location</th><th>Started</th><th align="right">Calls</th></tr></thead><tbody><tr><td>Maximiliana Wolfeschlegelsteinhausen</td><td>Administrator</td><td>Billing and invoicing</td><td>Jakarta Selatan</td><td>2024-03-01</td><td align="right">1,204</td></tr></tbody></table>
  </Prose></div>,
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: the default column, capped at about 65 characters a line. */
export const DoReadingWidth: Story = { name: 'Do: keep the reading width' };
/** Don't: text across the whole width, where lines get too long to follow. */
export const DontFullWidth: Story = { tags: ['!visual'], name: "Don't: stretch text across the page", args: { className: 'max-w-none' } };
