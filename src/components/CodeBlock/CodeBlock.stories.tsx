import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CodeBlock } from './CodeBlock';

const APP = `import { Button, Field, Input } from "@diki-stwn/serupa-ds";

export function SignIn() {
  return (
    <form>
      <Field label="Email"><Input type="email" autoComplete="email" /></Field>
      <Button type="submit">Sign in</Button>
    </form>
  );
}`;
const meta = {
  title: 'Components/Content/CodeBlock',
  component: CodeBlock,
  args: { code: APP, language: 'tsx', title: 'SignIn.tsx' },
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
} satisfies Meta<typeof CodeBlock>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** A title, the code, and a button that copies it. */
export const Default: Story = {};
/** Without a title, the language names the block. */
export const LanguageOnly: Story = { name: 'Language, no title', args: { title: undefined, language: 'sh', code: 'npm install serupa-ds\nnpx serupa-brand acme "#0f766e" -o src/acme-theme.css' } };
/** Numbers beside the lines, with some of them highlighted. Copying leaves the numbers out. Colors from a highlighter you add need 4.5:1 on the block's background. */
export const LineNumbers: Story = { args: { lineNumbers: true, highlight: [1, [6, 7]] } };
/** `startLine` keeps the numbers of the file the code comes from. */
export const StartLine: Story = { name: 'Numbered from line 41', args: { lineNumbers: true, startLine: 41, highlight: [44], code: APP.split('\n').slice(2, 9).join('\n'), title: 'SignIn.tsx, lines 41 to 47' } };
/** `wrap` breaks a long line instead of scrolling sideways. */
export const Wrap: Story = { name: 'Wrapping long lines', args: { wrap: true, code: 'const message = "A line long enough that it would scroll sideways in a narrow box, unless the block wraps it onto the next line instead.";' } };
/** For code people read but don't need to copy. */
export const NoCopy: Story = { name: 'Without the copy button', args: { copyable: false, title: undefined, language: undefined, code: 'SELECT name, email FROM users WHERE active = true;' } };
// The stress story (G14): long words, long lines and a narrow column; the visual baselines show how it copes.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: {
    title: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung.config.ts and a title long enough to wrap',
    lineNumbers: true,
    code: Array.from({ length: 12 }, (_, i) => `const line${i + 1} = "Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung";`).join('\n'),
  },
  decorators: [(Story) => <div className="w-full" style={{ maxWidth: 280 }}><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a title that names the file, and the lines the step is about highlighted. */
export const DoTitleAndHighlight: Story = { name: 'Do: name it and mark what matters', args: { lineNumbers: true, highlight: [[6, 7]] } };
/** Don't: no title and no highlight, so people hunt for what changed. */
export const DontBareCode: Story = { tags: ['!visual'], name: "Don't: leave people to find the change", args: { title: undefined, language: undefined } };
