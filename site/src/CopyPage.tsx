// "Copy page", right of a component's title: its guide as Markdown, on the clipboard with one press, or opened as
// Markdown or in an assistant from the menu beside it.
import * as React from 'react';
import { MenuItem } from '../../src/components/Menu/Menu';
import { SplitButton } from '../../src/components/SplitButton/SplitButton';
import { VisuallyHidden } from '../../src/components/VisuallyHidden/VisuallyHidden';
import { guideText } from './guideText';
import type { Page } from './pages';
import { fromSite } from './reload';

const guides = import.meta.glob<string>('../../src/components/*/README.md', { query: '?raw', import: 'default' });
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function CopyPage({ page, component }: { page: Page; component: string }) {
  const [said, setSaid] = React.useState('');
  React.useEffect(() => {
    if (!said) return undefined;
    const t = setTimeout(() => setSaid(''), 2000);
    return () => clearTimeout(t);
  }, [said]);
  // The Markdown is one file for every language of the site: the guides are in English.
  const file = `${base}${page.path}.md`;
  const [site, setSite] = React.useState('');
  React.useEffect(() => { setSite(window.location.origin); }, []);
  const copy = async () => {
    try {
      const load = guides[`../../src/components/${component}/README.md`];
      if (!load) throw new Error(`${component} has no guide`);
      // Handed over as a promise: Safari only lets a page write what was asked for in the press itself.
      const text = fromSite(load).then((source) => guideText(component, source, __VERSION__, window.location.origin + base));
      if (typeof ClipboardItem === 'undefined') await navigator.clipboard.writeText(await text);
      else await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then((t) => new Blob([t], { type: 'text/plain' })) })]);
      setSaid('Copied');
    } catch { setSaid('Couldn’t copy'); }
  };
  const ask = encodeURIComponent(`Read ${site}${file}, the guide to the ${component} component of the Serupa design system. I want to use it in my app: help me with it.`);
  return <div className="site-copy" data-print="hide">
    <SplitButton variant="outline" size="sm" aria-label="This page as Markdown" menuLabel="More ways to use this page" startIcon={said === 'Copied' ? 'check' : 'content_copy'} onClick={() => void copy()}
      menu={<>
        <MenuItem icon="article" href={file} target="_blank">View as Markdown</MenuItem>
        <MenuItem icon="open_in_new" href={`https://claude.ai/new?q=${ask}`} target="_blank">Open in Claude</MenuItem>
        <MenuItem icon="open_in_new" href={`https://chatgpt.com/?q=${ask}`} target="_blank">Open in ChatGPT</MenuItem>
      </>}>{said || 'Copy page'}</SplitButton>
    <VisuallyHidden role="status">{said && `${said}.`}</VisuallyHidden>
  </div>;
}
