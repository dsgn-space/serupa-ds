// Before anything loads TypeScript: react-docgen-typescript (the props tables below) needs TypeScript 6's compiler API.
import '../tools/typescript/api.mjs';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';
import { buildUtilities } from '../tools/utilities/build.mjs';
import { buildRegistry } from '../tools/build/registry.mjs';
import { writeLocalHealth } from '../tools/health.mjs';
import { docgenOptions } from '../tools/site/props.mjs';

// src/styles/index.css imports the generated utilities.css; make it from the template and tokens first.
buildUtilities(fileURLToPath(new URL('..', import.meta.url)));
// …and the export, style and label lists from the component folders (src/generated/).
buildRegistry(fileURLToPath(new URL('..', import.meta.url)));
// …and the Health page's numbers from the repository, unless a run's are there (node tools/health.mjs --from-nightly).
writeLocalHealth(fileURLToPath(new URL('..', import.meta.url)));

// Storybook is the system's documentation: npm run storybook (on your computer), npm run build-storybook (CI).
const config: StorybookConfig = {
  framework: { name: '@storybook/react-vite', options: {} },
  stories: ['../docs/**/*.mdx', '../src/**/*.mdx', '../src/**/*.stories.tsx'],
  // The docs pages write their tables in Markdown ("| Block | Use it for |"), which is GitHub's extension, not
  // CommonMark: without remark-gfm, MDX 3 printed them as raw text.
  addons: ['@storybook/addon-a11y', { name: '@storybook/addon-docs', options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } }],
  core: { disableTelemetry: true },
  // Storybook 11 reads the props server-side by default, through the `typescript` package's compiler API, which
  // TypeScript 7 doesn't have: every props table came out empty. The builder's docgen (below) reads them through
  // TypeScript 6's instead (tools/typescript/api.mjs). Storybook 12 drops this switch: by then, either TypeScript 7
  // has its tools API or package.json makes `typescript` TypeScript 6, as Storybook's TypeScript 7 guide shows.
  features: { docgenServer: false },
  docs: { defaultName: 'Docs' },
  // The props tables (<Controls /> on each Docs page) come from the TypeScript types and their TSDoc, inherited and
  // imported props included. react-docgen, the default, reads only an interface in the same file, so most tables
  // were empty. React's own DOM attributes stay out: every component takes them, and they'd bury its own props.
  typescript: {
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      // The components only (tsconfig.json's project, src/): the docs' own blocks and Storybook's preview have no props
      // table, and outside that project the plugin skipped them with a warning each.
      include: ['src/**/*.tsx'],
      // The site's props tables read the types with the same options (tools/site/props.mjs), so the two agree: what
      // is an enum's value, which props are left out (undefined-only, @internal, React's own DOM attributes).
      ...docgenOptions,
    },
  },
  viteFinal: async (cfg) => {
    // The source reads the version from package.json at build time, as tsup does.
    const { readFileSync } = await import('node:fs');
    const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    cfg.define = { ...(cfg.define || {}), __VERSION__: JSON.stringify(version) };
    // Vite's CSS minifier (Lightning CSS) rewrites :dir(rtl) as a list of right-to-left :lang()s for older browsers,
    // so a page with dir="rtl" but no such lang wouldn't flip its chevrons and arrows. Keep :dir() as the package ships it.
    const { Features } = await import('lightningcss');
    cfg.css = { ...cfg.css, lightningcss: { ...cfg.css?.lightningcss, exclude: (cfg.css?.lightningcss?.exclude ?? 0) | Features.DirSelector } };
    return cfg;
  },
  // The docs pages, the Foundations pages and the first Guides keep their reading order; the component groups and the components in
  // them go A-Z. Stories in one component keep the order of their file. (In preview.tsx's options.storySort until
  // Storybook 11, which takes it here.)
  storySorts: [
    (a, b) => {
      const order = ['Introduction', 'Getting started', 'Foundations', 'Components', 'Versioning and tools', 'Upgrading', 'Changelog', 'Health'];
      const foundations = ['Design principles', 'Colors', 'Themes', 'Theme playground', 'Typography', 'Spacing', 'Layout', 'Corner radius', 'Effects and borders', 'Elevation and layers', 'Motion',
        'Content and voice', 'Data formats', 'Ethical design', 'Accessibility', 'Utility classes', 'Icons', 'Illustration'];
      const guides = ['Choose a component', 'Build a page', 'Build a form', 'Forms', 'Customizing components'];
      const at = (list, name) => { const i = list.indexOf(name); return i < 0 ? list.length : i; };
      const x = a.title.split('/'), y = b.title.split('/');
      if (x[0] !== y[0]) return at(order, x[0]) - at(order, y[0]);
      if (x[0] === 'Foundations') return at(foundations, x[1]) - at(foundations, y[1]);
      if (x[0] === 'Guides') return at(guides, x[1]) - at(guides, y[1]) || x[1].localeCompare(y[1], 'en', { sensitivity: 'base' });
      if (x[0] !== 'Components') return 0;
      for (let i = 1; i < Math.min(x.length, y.length); i++) {
        const c = x[i].localeCompare(y[i], 'en', { sensitivity: 'base' });
        if (c) return c;
      }
      return x.length - y.length;
    },
  ],
};
export default config;
