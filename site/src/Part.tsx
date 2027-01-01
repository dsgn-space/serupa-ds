// What the site adds under a block's or pattern's own page, read from its code: its props, and what it is built with. So
// no page writes either by hand, and neither can fall behind the code.
import * as React from 'react';
import { Heading } from '../../src/components/Heading/Heading';
import { Link } from '../../src/components/Link/Link';
import { Controls } from './blocks';
import { pageAt, type BuiltWith, type ComponentDoc, type Page } from './pages';

// A block that most patterns use names this many of them, and says how many more there are.
const MOST = 12;

function Names({ paths, most = Infinity }: { paths: string[]; most?: number }) {
  const pages = paths.map(pageAt).filter((p): p is Page => !!p);
  const shown = pages.length > most + 1 ? pages.slice(0, most) : pages;
  return <>{shown.map((p, i) => <React.Fragment key={p.path}>{i > 0 && ', '}<Link href={p.path}>{p.name}</Link></React.Fragment>)}{pages.length > shown.length && ` and ${pages.length - shown.length} more`}</>;
}

export function PartDetails({ docs, builtWith }: { docs: ComponentDoc[]; builtWith: BuiltWith | null }) {
  const { blocks = [], components = [], patterns = [] } = builtWith ?? {};
  return <>
    {docs.length > 0 && <>
      <Heading level={2} id="props" className="site-h site-h2">Props</Heading>
      <Controls placed />
    </>}
    {blocks.length + components.length + patterns.length > 0 && <>
      <Heading level={2} id="built-with" className="site-h site-h2">Built with</Heading>
      {blocks.length > 0 && <p className="site-p"><strong>Blocks:</strong> <Names paths={blocks} /></p>}
      {components.length > 0 && <p className="site-p"><strong>Components:</strong> <Names paths={components} /></p>}
      {patterns.length > 0 && <p className="site-p"><strong>Used in these patterns:</strong> <Names paths={patterns} most={MOST} /></p>}
    </>}
  </>;
}
