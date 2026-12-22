// The live example at the top of a component's page, with its options beside it: a visitor changes the size, turns on
// loading, sees it happen and copies the code that does it. The stories file says which props to offer (tryIt) and the
// component's types say what each can be, so an option here is always one the component takes.
import * as React from 'react';
import { Checkbox } from '../../src/components/Checkbox/Checkbox';
import { CodeBlock } from '../../src/components/CodeBlock/CodeBlock';
import { SegmentedControl } from '../../src/components/SegmentedControl/SegmentedControl';
import { DocsContext, Primary } from './blocks';

type Value = string | boolean;
// A prop that takes any content (a description) is offered as on or off, with this text while it's on.
const SAMPLE = 'A line that says more';
const quoted = (type: string) => [...type.matchAll(/["']([^"']+)["']/g)].map((m) => m[1]!);

/** The JSX someone would write for these props. */
function codeFor(name: string, props: Record<string, unknown>, children: unknown): string {
  const attributes = Object.entries(props).filter(([, v]) => v !== false && v != null).map(([k, v]) => (v === true ? ` ${k}` : typeof v === 'string' ? ` ${k}="${v}"` : ` ${k}={${JSON.stringify(v)}}`));
  return typeof children === 'string' ? `<${name}${attributes.join('')}>${children}</${name}>` : `<${name}${attributes.join('')} />`;
}

export function TryIt() {
  const { componentStories, docs, page } = React.useContext(DocsContext);
  const [changed, setChanged] = React.useState<Record<string, Value>>({});
  const first = componentStories()[0];
  const Component = first?.meta.component;
  const offered = (first?.meta.parameters?.tryIt as string[] | undefined) ?? [];
  // A story that draws itself, or a file that offers nothing to change, shows as it is.
  if (!first || !Component || !offered.length || !page?.component || first.moduleExport.render || first.meta.render) return <Primary placed />;

  const start = { ...first.meta.args, ...first.moduleExport.args };
  const props = docs.find((d) => d.name === page.component)?.props ?? [];
  const options = offered.map((name) => {
    const type = props.find((p) => p.name === name)?.type ?? 'boolean';
    return { name, values: quoted(type), sample: /ReactNode/.test(type) };
  });
  const { children, ...rest } = { ...start, ...changed };
  // The code names only what differs from what the component does by itself: the story's own args are its defaults.
  const written = Object.fromEntries(Object.entries(changed).filter(([k, v]) => v !== start[k]));
  const set = (name: string, value: Value) => setChanged((c) => ({ ...c, [name]: value }));

  return <div className="site-try">
    <div className="site-try__stage" data-site-demo=""><Component {...rest}>{children as React.ReactNode}</Component></div>
    <div className="site-try__options" role="group" aria-label="Options" data-print="hide">
      {options.filter((o) => o.values.length).map((o) => <div key={o.name} className="site-try__choice">
        <span id={`try-${o.name}`}>{o.name}</span>
        <SegmentedControl aria-labelledby={`try-${o.name}`} size="sm" value={String(rest[o.name as keyof typeof rest] ?? o.values[0])} onValueChange={(v) => set(o.name, v)} options={o.values.map((v) => ({ value: v, label: v }))} />
      </div>)}
      <div className="site-try__switches">
        {options.filter((o) => !o.values.length).map((o) => <Checkbox key={o.name} size="sm" checked={!!changed[o.name]} onChange={(e) => set(o.name, e.currentTarget.checked && o.sample ? SAMPLE : e.currentTarget.checked)}>{o.name}</Checkbox>)}
      </div>
    </div>
    <CodeBlock className="site-try__code" language="tsx" wrap code={codeFor(page.component, written, children)} />
  </div>;
}
