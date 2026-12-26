// What Markdown becomes on the site: Serupa's own components. The .mdx pages get these for their elements, and the
// Markdown the docs' blocks render (a component's README.md, the changelog) goes through the same ones.
import * as React from 'react';
import MarkdownToJsx from 'markdown-to-jsx';
import { Heading } from '../../src/components/Heading/Heading';
import { Kbd } from '../../src/components/Kbd/Kbd';
import { Link } from '../../src/components/Link/Link';
import { CodeBlock } from '../../src/components/CodeBlock/CodeBlock';
import { Divider } from '../../src/components/Divider/Divider';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../src/components/Table/Table';
import { resolve } from './router';
import { proseTags } from './prose';

type Props<T extends keyof React.JSX.IntrinsicElements> = React.ComponentProps<T>;
const cx = (...names: Array<string | undefined>) => names.filter(Boolean).join(' ');

// The text of a heading or a cell, for its id or its name.
const textOf = (node: React.ReactNode): string => (typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(textOf).join('')
  : React.isValidElement<{ children?: React.ReactNode }>(node) ? textOf(node.props.children) : '');

const heading = (level: 1 | 2 | 3 | 4 | 5 | 6) => function H({ children, id, className }: Props<'h2'>) {
  return <Heading level={level} id={id} className={cx(`site-h site-h${level}`, className)}>{children}</Heading>;
};

function A({ href = '', children, ...rest }: Props<'a'>) {
  const to = resolve(href);
  const outside = /^[a-z][a-z0-9+.-]*:/i.test(to) && !to.startsWith('mailto:');
  return <Link href={to} external={outside || undefined} {...rest}>{children}</Link>;
}

// Inline code, and the code inside a fenced block (which Pre below turns into a CodeBlock).
function Code({ className, children }: Props<'code'>) {
  return <code className={cx('site-code', className)}>{children}</code>;
}
function Pre({ children }: Props<'pre'>) {
  const code = React.Children.toArray(children).find((c) => React.isValidElement(c)) as React.ReactElement<Props<'code'>> | undefined;
  const language = /(?:lang|language)-([\w-]+)/.exec(code?.props.className ?? '')?.[1];
  return <CodeBlock className="site-pre" language={language} code={textOf(code?.props.children ?? children).replace(/\n$/, '')} />;
}

// Markdown's column alignment, which arrives as an align attribute (MDX) or a text-align style (markdown-to-jsx).
const alignOf = (p: { align?: string; style?: React.CSSProperties }) => {
  const a = p.align ?? p.style?.textAlign;
  return a === 'right' || a === 'end' ? 'end' as const : a === 'center' ? 'center' as const : undefined;
};
/* eslint-disable jsx-a11y-x/no-interactive-element-to-noninteractive-role -- on a phone CSS draws this table as blocks (site.css), and a browser that then drops its table semantics gets them back from the roles */
function Td(p: Props<'td'> & { 'data-label'?: string }) { return <TableCell align={alignOf(p)} role="cell" data-label={p['data-label']}>{p.children}</TableCell>; }
function Th(p: Props<'th'>) { return <TableHeaderCell align={alignOf(p)} role="columnheader">{p.children}</TableHeaderCell>; }

// A keyboard table's first column draws its keys as keys: "Shift+Tab" is one group, "Enter, Space" two, and what isn't
// a key ("on the button", "A letter") stays text. The guides write plain words, for GitHub and for an agent.
const NAMES = 'Escape|Esc|Enter|Return|Space|Tab|Backspace|Delete|Home|End|Page ?Up|Page ?Down|Arrow ?(?:Up|Down|Left|Right)|Shift|Ctrl|Cmd|Alt|Option|Mod|F\\d{1,2}|Up|Down|Left|Right|[↑↓←→]';
const KEYS = new RegExp(`(?<![\\w+])(?:(?:Shift|Ctrl|Cmd|Alt|Option|Mod)\\+)*(?:${NAMES}|(?<=\\+)[A-Z0-9?/\\\\])(?![\\w+])|⌘[A-Z]`, 'g');
const ARROWS: Record<string, string> = { '↑': 'up', '↓': 'down', '←': 'left', '→': 'right' };
function withKeys(node: React.ReactNode): React.ReactNode {
  if (Array.isArray(node)) return node.map((n: React.ReactNode, i) => <React.Fragment key={i}>{withKeys(n)}</React.Fragment>);
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return node.type === 'kbd' || node.type === React.Fragment ? withKeys(node.props.children) : node;
  if (typeof node !== 'string') return node;
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of node.matchAll(KEYS)) {
    const keys = m[0].startsWith('⌘') ? ['cmd', m[0].slice(1)] : m[0].split('+').map((k) => ARROWS[k] ?? k);
    out.push(node.slice(at, m.index), <Kbd key={m.index} keys={keys} size="sm" />);
    at = m.index + m[0].length;
  }
  return at ? [...out, node.slice(at)] : node;
}

type El = React.ReactElement<{ children?: React.ReactNode }>;
const kids = (node: React.ReactNode) => React.Children.toArray(node).filter(React.isValidElement) as El[];
/** A written table. With three columns or more, on a phone each row stands as a block, its first cell as the row's
 * name and each other cell under its column's name (site.css): squeezed into a phone's width, such a table broke
 * words a letter a line or ran rows hundreds of pixels tall. Each cell carries its column's name for that, and every
 * part keeps its table role, so a screen reader still reads a table when CSS draws it as blocks. */
function DocTable({ children }: Props<'table'>) {
  const [head, ...rest] = kids(children);
  const names = kids(kids(head?.props.children)[0]?.props.children).map((th) => textOf(th.props.children).trim());
  const stack = names.length >= 3, keys = names[0] === 'Key';
  const body = stack || keys ? rest.map((section) => React.cloneElement(section, undefined, kids(section.props.children).map((row) =>
    React.cloneElement(row, undefined, kids(row.props.children).map((cell, i) => {
      const td = cell as React.ReactElement<{ children?: React.ReactNode; 'data-label'?: string }>, label = stack ? { 'data-label': names[i] } : {};
      return keys && !i ? React.cloneElement(td, label, withKeys(td.props.children)) : React.cloneElement(td, label);
    }))))) : rest;
  return <Table size="sm" role="table" containerProps={{ className: stack ? 'site-table site-table--stack' : 'site-table' }}>{head}{body}</Table>;
}
/* eslint-enable jsx-a11y-x/no-interactive-element-to-noninteractive-role */

/** The elements of a docs page, as Serupa components. */
export const elements = {
  h1: heading(1), h2: heading(2), h3: heading(3), h4: heading(4), h5: heading(5), h6: heading(6),
  p: ({ children }: Props<'p'>) => <p className="site-p">{children}</p>,
  a: A,
  ul: ({ children }: Props<'ul'>) => <ul className="site-list">{children}</ul>,
  ol: ({ children, start }: Props<'ol'>) => <ol className="site-list" start={start}>{children}</ol>,
  blockquote: ({ children }: Props<'blockquote'>) => <blockquote className="site-quote">{children}</blockquote>,
  hr: () => <Divider className="site-hr" />,
  img: ({ src, alt = '' }: Props<'img'>) => <img className="site-img" src={src} alt={alt} />,
  code: Code,
  pre: Pre,
  table: DocTable,
  thead: ({ children }: Props<'thead'>) => <TableHead role="rowgroup">{children}</TableHead>,
  tbody: ({ children }: Props<'tbody'>) => <TableBody role="rowgroup">{children}</TableBody>,
  tr: ({ children }: Props<'tr'>) => <TableRow role="row">{children}</TableRow>,
  th: Th,
  td: Td,
};

const overrides = Object.fromEntries(Object.entries(elements).map(([tag, component]) => [tag, { component }]));

export interface MarkdownOptions { slugify?: (text: string, base: (text: string) => string) => string }
/** Markdown text as the site's elements. Takes the options the docs' blocks pass Storybook's Markdown block. */
export function Markdown({ children, options, plain = false }: { children: string; options?: MarkdownOptions; plain?: boolean }) {
  return <MarkdownToJsx options={{ ...options, overrides, wrapper: React.Fragment, forceBlock: true }}>{proseTags(children, plain)}</MarkdownToJsx>;
}
