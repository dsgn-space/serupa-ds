// An example's code (tools/site/example-code.mjs), in color. The colors are CSS highlights over the text rather than an
// element around each word, so the code stays the text a reader selects and a screen reader reads; a browser without
// highlights shows it plain.
import * as React from 'react';
import codes from 'virtual:site-code';
import { CodeBlock } from '../../src/components/CodeBlock/CodeBlock';
import { CopyButton } from '../../src/components/CopyButton/CopyButton';
import { fromSite } from './reload';
import type { StoryEntry } from './stories';
import { say } from './words';

type Kind = 'keyword' | 'tag' | 'attribute' | 'string' | 'comment';
export interface Snippet { code: string; colors: Array<[from: number, to: number, kind: Kind]> }
/** A stories file's snippets, by the name each story is exported under. */
export type ExampleCode = Record<string, Snippet>;

/** A story's code, fetched when someone asks to see it; null for one there is no code to show for. */
export async function codeOf(entry: StoryEntry): Promise<Snippet | null> {
  const load = codes[entry.file];
  return load ? (await fromSite(load)).default[entry.exportName] ?? null : null;
}

function paint(root: HTMLElement, colors: Snippet['colors']): (() => void) | undefined {
  if (typeof Highlight === 'undefined' || !CSS.highlights) return undefined;
  const texts: Array<{ node: Node; from: number; to: number }> = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let at = 0;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) { const length = n.textContent?.length ?? 0; texts.push({ node: n, from: at, to: at + length }); at += length; }
  const made: Array<[Highlight, Range]> = [];
  let i = 0;
  for (const [from, to, kind] of colors) {
    const name = `site-code-${kind}`;
    let all = CSS.highlights.get(name);
    if (!all) CSS.highlights.set(name, (all = new Highlight()));
    while (i < texts.length && texts[i]!.to <= from) i++;
    // A string or a comment may run over several lines, each a text of its own.
    for (let j = i; j < texts.length && texts[j]!.from < to; j++) {
      const t = texts[j]!, range = new Range();
      range.setStart(t.node, Math.max(from, t.from) - t.from);
      range.setEnd(t.node, Math.min(to, t.to) - t.from);
      all.add(range);
      made.push([all, range]);
    }
  }
  return () => { for (const [all, range] of made) all.delete(range); };
}

/** The code under an example, with its copy button. */
export function ExampleCodeBlock({ snippet, name }: { snippet: Snippet; name: string }) {
  const box = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { const code = box.current?.querySelector('code'); return code ? paint(code, snippet.colors) : undefined; }, [snippet]);
  return <div ref={box} className="site-snippet">
    <CodeBlock code={snippet.code} lineNumbers copyable={false} />
    <CopyButton className="site-snippet__copy" value={snippet.code} variant="ghost" size="sm" iconOnly>{`${say('Copy code')}: ${name}`}</CopyButton>
  </div>;
}
