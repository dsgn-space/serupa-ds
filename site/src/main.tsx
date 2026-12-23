// The docs site's entry (npm run site): the system's own styles, then the page for the address.
import * as React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '../../tokens.css';
import '../../brands/all.css';
import '../../src/styles/base.css';
import '../../src/styles/index.css';
import '../../.storybook/docs.css';
import './site.css';
import './component-page.css';
import { App, preload } from './App';
import { takeOver } from './drawn';
import { reloadWhenFilesAreGone } from './reload';
import { current, languageAsked } from './router';
import { speak } from './words';

// A tab opened before a new version went live loads the new one when it moves to another page (reload.ts).
reloadWhenFilesAreGone();

// Each page's HTML already holds the page, drawn when the site was built (tools/site/prerender.mjs), so it shows before
// any script has run. React takes it over once the page's own content has loaded, rather than drawing it again.
const root = document.getElementById('root')!;
const app = (initial: Awaited<ReturnType<typeof preload>>) => <React.StrictMode><App initial={initial} /></React.StrictMode>;
void speak(languageAsked()).then(() => {
  if (root.hasChildNodes()) void preload(current()).then((initial) => { takeOver(true); hydrateRoot(root, app(initial)); });
  else createRoot(root).render(app(null));
});
