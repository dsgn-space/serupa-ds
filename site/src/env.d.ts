/// <reference types="vite/client" />
declare const __VERSION__: string;
/** Each language pack's name in English and in itself, from the build (tools/site/vite.config.mjs). */
declare const __LANGUAGE_NAMES__: Record<string, { en: string; own: string }>;

declare module '*.mdx' {
  import type * as React from 'react';
  const Page: React.ComponentType<{ components?: Record<string, React.ElementType> }>;
  export default Page;
}

declare module 'virtual:site-pages' {
  const pages: import('./pages').Page[];
  /** The jobs the patterns are grouped by, in the order their introduction gives them. */
  export const patternJobs: string[];
  export default pages;
}

declare module 'virtual:site-props' {
  const props: Record<string, () => Promise<{ default: import('./pages').ComponentDoc[]; builtWith: import('./pages').BuiltWith }>>;
  export default props;
}

declare module 'virtual:site-facts' {
  const facts: { principles: Array<{ name: string; line: string }> };
  export default facts;
}

declare module 'virtual:site-code' {
  const code: Record<string, () => Promise<{ default: Record<string, import('./code').Snippet> }>>;
  export default code;
}
