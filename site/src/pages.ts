// The site's pages and its navigation, from the list tools/site/pages.mjs makes of Storybook's .mdx pages.
import type * as React from 'react';
import list, { patternJobs } from 'virtual:site-pages';
import propsOf from 'virtual:site-props';
import { fromSite } from './reload';
import SECTIONS from './sections.json';

export interface Page {
  /** The .mdx file, from the repository's root. */
  file: string;
  /** Its Storybook title: "Components/Actions/Button". */
  title: string;
  /** Its Storybook id, without "--docs". */
  id: string;
  /** Its address on the site: "/components/button". */
  path: string;
  section: string;
  /** A component's group ("Actions"), a pattern's job ("Money"), or "". */
  group: string;
  name: string;
  /** The first sentence of its guide, for a component, block or pattern. */
  summary: string;
  /** The other names its guide gives ("**Also called:**"), which the search matches too. */
  also: string[];
  status: 'alpha' | 'beta' | 'stable' | 'deprecated';
  /** Its stories file, when its <Meta /> names one. */
  stories: string | null;
  /** The id part of its first story: "default". */
  example: string | null;
  /** The component folder it documents, for a page under src/components/. */
  component: string | null;
  /** The folder of the block or pattern it documents, for a page under src/blocks/ or src/patterns/. */
  part: string | null;
  /** Whether `npx serupa-add` writes it into an app. */
  adds: boolean;
  /** The story its "Languages and RTL" section shows, by its export name, for a component a language changes. */
  languages: string | null;
}
export interface PropDoc { name: string; type: string; required: boolean; default: string | null; description: string; deprecated: string | null }
export interface ComponentDoc { name: string; description: string; props: PropDoc[] }
/** The pages of what a block or pattern is built with, and of the patterns built with a block, by address. */
export interface BuiltWith { blocks: string[]; components: string[]; patterns: string[] }

export const pages: Page[] = list;
const byPath = new Map(pages.map((p) => [p.path, p]));
const byId = new Map(pages.map((p) => [p.id, p]));
export const pageAt = (path: string): Page | undefined => byPath.get(path);
/** The page for a Storybook id ("components-actions-button"), as the docs' own links name them. */
export const pageForStorybook = (id: string): Page | undefined => byId.get(id)
  // A link written without the component's group ("components-stepper") still finds it by name.
  ?? pages.find((p) => p.section === 'Components' && `components-${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '')}` === id);
// The site's own pages, whose names a docs page may share (Foundations' Themes and /themes).
const OWN_NAMES = ['The story', 'Theme gallery', 'Showcase'];
/** A docs page's title: with its section too when another page has its name, as tools/site/head.mjs pageTitle gives it. */
export const titleOf = (page: Page): string => (page.section !== page.name && (OWN_NAMES.includes(page.name) || pages.some((q) => q !== page && q.name === page.name))
  ? `${page.name} · ${page.section} · Serupa` : `${page.name} · Serupa`);
/** The page whose .mdx file a link written for GitHub names, relative to its own file: "../../blocks/StatsRow/StatsRow.mdx"
 *  (with the ../ steps taken off) is src/blocks/StatsRow/StatsRow.mdx's page. */
export const pageForFile = (file: string): Page | undefined => pages.find((p) => p.file === file || p.file.endsWith('/' + file));

type MdxModule = { default: React.ComponentType<{ components?: Record<string, React.ElementType> }> };
const loaders = import.meta.glob<MdxModule>(['../../docs/**/*.mdx', '../../src/**/*.mdx']);
/** Loads a page's content: the same .mdx file Storybook shows. */
export const loadPage = (page: Page): Promise<MdxModule> => {
  const load = loaders[`../../${page.file}`];
  return load ? fromSite(load) : Promise.reject(new Error(`${page.file} is not one of the site's pages`));
};
/** Loads a component's props, or a block's or pattern's, as read from its types. */
export const loadProps = (name: string | null): Promise<ComponentDoc[]> => {
  const load = name ? propsOf[name] : undefined;
  return load ? fromSite(load).then((m) => m.default) : Promise.resolve([]);
};

/** Loads what a block or pattern is built with, read from its imports. */
export const loadBuiltWith = (part: string | null): Promise<BuiltWith | null> => {
  const load = part ? propsOf[part] : undefined;
  return load ? fromSite(load).then((m) => m.builtWith) : Promise.resolve(null);
};

const az = (a: Page, b: Page) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
const inSection = (section: string) => pages.filter((p) => p.section === section);
// The reading order Storybook's sidebar gives the Foundations pages (.storybook/preview.tsx); the rest follow A to Z.
const FOUNDATIONS = ['Design principles', 'Colors', 'Themes', 'Theme playground', 'Typography', 'Spacing', 'Layout', 'Corner radius', 'Effects and borders', 'Elevation and layers', 'Motion',
  'Content and voice', 'Data formats', 'Ethical design', 'Accessibility', 'Utility classes', 'Icons', 'Illustration'];
const ordered = (list: Page[], order: string[]) => [...list].sort((a, b) => {
  const i = order.indexOf(a.name), j = order.indexOf(b.name);
  return (i < 0 ? order.length : i) - (j < 0 ? order.length : j) || az(a, b);
});

export interface NavGroup { title: string; pages: Page[] }
export interface NavSection {
  id: string;
  label: string;
  /** Where the top bar's link goes. */
  path: string;
  /** What its index page says under the title, with {count} for how many components there are; a section without one
   *  has no index page. */
  lead?: string;
  groups: NavGroup[];
}

// The Guides that build an app come first, in the order to read them (.storybook/main.ts); the rest follow A to Z.
const GUIDES = ['Choose a component', 'Build a page', 'Build a form', 'Forms', 'Customizing components'];
const START = ['Introduction', 'Getting started', 'Versioning and tools', 'Upgrading', 'Changelog', 'Accessibility statement', 'Health'];
const components = inSection('Components');
// The sections' names, addresses and leads are in sections.json, which the build reads too for each index page's
// description (tools/site/head.mjs).
/** How many components there are. */
export const COUNT = components.filter((p) => p.component).length;
// The patterns by the job they are for, in the order src/patterns/Introduction.mdx gives the jobs (tools/site/pages.mjs).
const patterns = inSection('Patterns');
const GROUPS: Record<string, NavGroup[]> = {
  start: [{ title: '', pages: ordered(pages.filter((p) => START.includes(p.title)), START) }],
  foundations: [{ title: '', pages: ordered(inSection('Foundations'), FOUNDATIONS) }],
  components: [...new Set(components.map((p) => p.group))].sort().map((g) => ({ title: g, pages: components.filter((p) => p.group === g).sort(az) })),
  patterns: ['', ...patternJobs].map((g) => ({ title: g, pages: patterns.filter((p) => p.group === g).sort(az) })),
  blocks: [{ title: '', pages: ordered(inSection('Blocks'), ['Introduction']) }],
  guides: [{ title: '', pages: ordered(inSection('Guides'), GUIDES) }],
};
export const sections: NavSection[] = SECTIONS.map((s) => ({ id: s.id, label: s.label, path: s.path, lead: s.lead, groups: GROUPS[s.id] ?? [] }));
/** A group's place on its section's index page (/components#forms). */
export const groupId = (title: string): string => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
/** The section a path belongs to: a page's, or a section's own index. */
export const sectionOf = (path: string): NavSection | undefined => sections.find((s) => s.path === path || s.groups.some((g) => g.pages.some((p) => p.path === path)));
/** A section's pages in reading order, for "previous" and "next". */
export const pagesOf = (s: NavSection): Page[] => s.groups.flatMap((g) => g.pages);
