// What the built site needs to be served as a website (Cloudflare Pages reads these files; a host that doesn't simply
// ignores them). The build (tools/site/vite.config.mjs) calls writeHostFiles after it writes index.html:
// - a copy of index.html for every address (/components/button is components/button.html), each with its own title,
//   description, canonical address and link-preview tags (tools/site/head.mjs), so a crawler or a chat app that
//   reads the page without running it gets that page, not the front page's, with the page itself drawn in it
//   (prerender.mjs) so it shows before the scripts run;
// - 404.html, which the host sends with a 404 for an address the site has no page for: the site's own "no page here";
// - frame/<story>.html for each story the site shows in a frame of its own (a pattern's screens, a whole-screen
//   example on a docs page), drawn ahead of time too;
// - each component's guide as Markdown at its page's address with .md (/components/button.md), for "Copy page"'s menu
//   and an agent that reads the page;
// - _headers: hashed assets cached for a year, and the security headers, the Content-Security-Policy with the hash of
//   each inline script (theme.js, which sets the theme before the first paint);
// - _redirects: the address of each page that is gone leads to the one that took its place (redirects.json);
// - sitemap.xml and robots.txt. The sitemap, the canonical addresses and the preview image need the site's own
//   address: SERUPA_SITE_URL (https://serupa.example.com), set where the site is built for going live.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { guideText } from '../../site/src/guideText.ts';
import { LANGUAGES, pathIn, siteRoutes } from './head.mjs';
import { sitePages } from './pages.mjs';

/** The addresses of pages that are gone, and the page that has their content now. */
export const REDIRECTS = /** @type {Record<string, string>} */ (JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'redirects.json'), 'utf8')));

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The component pages, with their guide as the Markdown the site serves. */
export function guidePages(root) {
  const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  return sitePages(root).filter((p) => p.component).map((p) => ({
    path: p.path,
    /** @param {string} site where the site is, for the links in it */
    markdown: (site) => guideText(p.component, fs.readFileSync(path.join(root, path.dirname(p.file), 'README.md'), 'utf8'), version, site),
  }));
}

/** The Content-Security-Policy for a page whose only inline scripts are these. */
export function contentSecurityPolicy(inlineScripts) {
  const hashes = inlineScripts.map((s) => `'sha256-${crypto.createHash('sha256').update(s).digest('base64')}'`);
  return [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')}`,
    // The components set inline styles (positions, sizes, custom properties), and some stories write a <style>.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-src 'self' blob:",
    "frame-ancestors 'self'",
    "worker-src 'self' blob:",
    "media-src 'self' data: blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

/** A script that adds the module at src once the page has drawn its first frame (requestAnimationFrame runs just
 *  before that frame, and the timeout after it), or at the page's load event if that comes first: a page that draws
 *  no frames, in a tab opened behind this one or a frame out of view, gets no animation frames until it shows. */
export const afterDraw = (src) => `(function(){var d=0;function go(){if(d)return;d=1;var s=document.createElement('script');s.type='module';s.crossOrigin='';s.src=${JSON.stringify(src).replace(/[<>&\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))};document.head.appendChild(s)}requestAnimationFrame(function(){setTimeout(go)});addEventListener('load',go)})()`;

/** The inline scripts of a page: what a CSP hash has to cover. */
export const inlineScripts = (html) => [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

/**
 * Writes the host's files beside the built index.html.
 * @param {string} outDir
 * @param {{ base?: string, siteUrl?: string, root?: string, draw?: (paths: string[]) => Promise<Map<string, string>> }} [options]
 *   draw: each page drawn as HTML (prerender.mjs), put inside its <div id="root"> so it shows before the scripts run.
 */
export async function writeHostFiles(outDir, { base = '/', siteUrl = '', root, draw } = {}) {
  const url = siteUrl.replace(/\/+$/, '');
  const at = (p) => base.replace(/\/$/, '') + p;
  const absolute = (p) => url + at(p);
  // The page's script waits for the page to draw. Asked for at once, its 300 KB took the phone's slow line from the
  // stylesheet and the font, and nothing showed until all three were in: 2.5 to 3.5 s on a slowed phone (Gemini's site
  // review, 25 December). The page is drawn already (prerender.mjs), so it shows first, and the script comes next.
  const built = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
  const entry = /<script type="module" crossorigin src="([^"]+)"><\/script>/.exec(built);
  if (!entry) throw new Error('index.html has no <script type="module" crossorigin src="…"> for host.mjs to start after the page has drawn');
  const index = built.replace(entry[0], () => `<script>${afterDraw(entry[1])}</script>`);

  // The text's font, asked for before the stylesheet that names it: without it, text drawn first in the fallback font
  // took other lines and the page jumped as the font came.
  const assets = path.join(outDir, 'assets');
  const font = fs.existsSync(assets) ? fs.readdirSync(assets).find((f) => /^InterVariable-latin-(?!ext)[\w-]+\.woff2$/.test(f)) : undefined;

  /** index.html with this title and description, and the tags that go with them. */
  const page = (title, description, p, { noindex = false, body = '', language = 'en', also = /** @type {[string, string][]} */ ([]) } = {}) => {
    const tags = [
      ...(font ? [`<link rel="preload" href="${at(`/assets/${font}`)}" as="font" type="font/woff2" crossorigin />`] : []),
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="Serupa" />`,
      `<meta property="og:title" content="${escape(title)}" />`,
      `<meta property="og:description" content="${escape(description)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      ...(url && p ? [`<link rel="canonical" href="${escape(absolute(p))}" />`, `<meta property="og:url" content="${escape(absolute(p))}" />`] : []),
      ...(url ? [`<meta property="og:image" content="${escape(absolute('/og.png'))}" />`, `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`, `<meta property="og:image:alt" content="Serupa, a design system" />`] : []),
      ...(url ? also.map(([lang, to]) => `<link rel="alternate" hreflang="${lang}" href="${escape(absolute(to))}" />`) : []),
      ...(noindex ? ['<meta name="robots" content="noindex" />'] : []),
    ];
    const dir = LANGUAGES.find((l) => l.id === language)?.dir;
    return index
      .replace('<html lang="en"', `<html lang="${language}"${dir ? ` dir="${dir}"` : ''}`)
      .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${escape(description)}" />`)
      .replace('</head>', () => `    ${tags.join('\n    ')}\n  </head>`)
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  };

  const routes = siteRoutes(root);
  if (!index.includes('<div id="root"></div>')) throw new Error('index.html has no empty <div id="root"></div> to draw the pages into');
  const drawn = draw ? await draw(routes.map((r) => r.path)) : new Map();
  for (const r of routes) {
    const file = r.path === '/' ? 'index.html' : r.path.slice(1) + '.html';
    fs.mkdirSync(path.dirname(path.join(outDir, file)), { recursive: true });
    // A page still in English points a search engine to the English address, and is no other language's version of it.
    const versions = routes.filter((v) => v.english === r.english && v.translated);
    /** @type {[string, string][]} */
    const also = r.translated && versions.length > 1 ? [...versions.map((v) => /** @type {[string, string]} */ ([v.language, v.path])), ['x-default', r.english]] : [];
    fs.writeFileSync(path.join(outDir, file), page(r.title, r.description, r.translated ? r.path : r.english, { body: drawn.get(r.path) ?? '', language: r.language, also }));
  }
  fs.writeFileSync(path.join(outDir, '404.html'), page('Page not found · Serupa', 'There’s no page at this address on the Serupa site.', '', { noindex: true }));
  // Each story the site shows in a frame of its own (a pattern's screens, a whole-screen example on a docs page), drawn
  // ahead of time: /frame/patterns-dashboard--default is frame/patterns-dashboard--default.html.
  for (const [p, body] of drawn) {
    if (!p.startsWith('/frame/')) continue;
    fs.mkdirSync(path.join(outDir, 'frame'), { recursive: true });
    fs.writeFileSync(path.join(outDir, p.slice(1) + '.html'), page('Example · Serupa', 'One example from the Serupa docs, on a page of its own.', '', { noindex: true, body }));
  }
  if (root) for (const p of guidePages(root)) fs.writeFileSync(path.join(outDir, p.path.slice(1) + '.md'), p.markdown(url + base.replace(/\/$/, '')));
  // Where each page that is gone sends its visitors, in every language. Only addresses with no page: Pages follows a rule
  // even where a file matches, so one for a page there is would hide it.
  fs.writeFileSync(path.join(outDir, '_redirects'), LANGUAGES.flatMap(({ id }) => Object.entries(REDIRECTS).map(([from, to]) => `${at(pathIn(from, id))} ${at(pathIn(to, id))} 301\n`)).join(''));
  fs.writeFileSync(path.join(outDir, '_headers'), [
    `${at('/assets/*')}`,
    '  Cache-Control: public, max-age=31536000, immutable',
    `${at('/*')}`,
    `  Content-Security-Policy: ${contentSecurityPolicy(inlineScripts(index))}`,
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    `${at('/frame/*')}`,
    '  X-Robots-Tag: noindex',
    // Shown as text in every browser: some download a file called text/markdown. The page itself is what a search finds.
    `${at('/components/*.md')}`,
    '  Content-Type: text/plain; charset=utf-8',
    '  X-Robots-Tag: noindex',
    '',
  ].join('\n'));

  fs.writeFileSync(path.join(outDir, 'robots.txt'), ['User-agent: *', 'Allow: /', ...(url ? ['', `Sitemap: ${absolute('/sitemap.xml')}`] : []), ''].join('\n'));
  if (url) {
    fs.writeFileSync(path.join(outDir, 'sitemap.xml'), [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...routes.filter((r) => r.translated).map((r) => `  <url><loc>${escape(absolute(r.path))}</loc></url>`),
      '</urlset>',
      '',
    ].join('\n'));
  }
  return routes;
}
