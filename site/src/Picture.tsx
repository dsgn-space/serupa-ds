// A pattern or a block as a small picture, for its card on the index. It is the story's own page (/frame/…), which the
// build draws ahead of time (tools/site/prerender.mjs), put in a frame without its scripts: always the screen as it is
// now, laid out at a laptop's width, in the page's theme, and as light as a page of text, so 88 of them cost little.
import * as React from 'react';
import { href } from './router';
import { useTheme } from './theme';

const THEME = ['data-brand', 'data-mode', 'data-theme'];

/** Draws the story `page--story` at width × height, shrunk to fill its box. It loads as it comes near the screen. */
export function Picture({ story, width, height }: { story: string; width: number; height: number }) {
  const box = React.useRef<HTMLDivElement>(null);
  const frame = React.useRef<HTMLIFrameElement>(null);
  const address = href(`/frame/${story}`);
  const [scale, setScale] = React.useState(0);
  // The story's page without its scripts. null where none was drawn ahead of time (npm run site): the live page then.
  const [drawn, setDrawn] = React.useState<string | null | undefined>(undefined);
  const { brand, mode, theme } = useTheme();
  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const size = new ResizeObserver(() => setScale(el.clientWidth / width));
    size.observe(el);
    let live = true;
    const near = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      near.disconnect();
      void fetch(address).then(async (r) => {
        const page = new DOMParser().parseFromString(r.ok ? await r.text() : '', 'text/html');
        for (const e of page.querySelectorAll('script, link[rel="modulepreload"]')) e.remove();
        if (live) setDrawn(page.querySelector('#root > *') ? `<!doctype html>${page.documentElement.outerHTML}` : null);
      }).catch(() => { /* offline: the card keeps its name and what it's for */ });
    }, { rootMargin: '600px 0px' });
    near.observe(el);
    return () => { live = false; size.disconnect(); near.disconnect(); };
  }, [address, width]);
  // No script runs in the picture to follow the theme, so it takes the page's.
  const paint = React.useCallback(() => {
    const page = frame.current?.contentDocument?.documentElement;
    for (const name of THEME) page?.setAttribute(name, document.documentElement.getAttribute(name) ?? '');
  }, []);
  React.useEffect(paint, [paint, brand, mode, theme]);
  return <div ref={box} className="site-card__preview site-card__preview--screen" style={{ aspectRatio: `${width} / ${height}` }} aria-hidden="true" inert>
    {/* eslint-disable-next-line jsx-a11y-x/iframe-has-title -- a picture, hidden from assistive technology with its box */}
    {drawn !== undefined && <iframe ref={frame} className="site-screen__page" tabIndex={-1} onLoad={paint} {...(drawn === null ? { src: address } : { srcDoc: drawn, sandbox: 'allow-same-origin' })}
      style={{ inlineSize: width, blockSize: height, transform: `scale(${scale})` }} />}
  </div>;
}
