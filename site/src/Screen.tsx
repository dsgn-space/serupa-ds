// A story as a screen: the story's own page (Frame.tsx) in a frame as wide as a phone, a tablet or a laptop, so its
// layout answers the frame's width. Where the page is narrower than the device, the screen is scaled down to fit.
import * as React from 'react';
import { ENGLISH, inLanguage, type ExampleLanguage } from './language';
import { href } from './router';

export interface Device { value: string; label: string; width: number; height: number }
export const DEVICES: Device[] = [
  { value: 'phone', label: 'Phone', width: 390, height: 760 },
  { value: 'tablet', label: 'Tablet', width: 820, height: 900 },
  { value: 'desktop', label: 'Desktop', width: 1280, height: 800 },
];

export function Screen({ story, device = DEVICES[2]!, title, address, language = ENGLISH }: { story: string; device?: Device; title: string; address?: string; language?: ExampleLanguage }) {
  const view = React.useRef<HTMLDivElement>(null);
  const [room, setRoom] = React.useState(0);
  React.useEffect(() => {
    const el = view.current;
    if (!el) return;
    const measure = () => setRoom(el.clientWidth);
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const scale = room ? Math.min(1, room / device.width) : 1;
  // A story id is letters, digits and hyphens: nothing else reaches the frame's address, whatever a caller passes.
  const id = story.toLowerCase().replace(/[^a-z0-9-]/g, '');
  const src = href(inLanguage(`/frame/${id}`, language));
  return <div className="site-screen" style={{ maxInlineSize: device.width }}>
    <div className="site-screen__bar" aria-hidden="true">
      <span className="site-screen__dots"><span /><span /><span /></span>
      <span className="site-screen__address">{address ?? 'acme.example'}</span>
    </div>
    <div ref={view} className="site-screen__view" style={{ blockSize: Math.round(device.height * scale) }}>
      {/* A new address gets a frame of its own: Chrome can drop a new src given to a lazy frame that is still loading,
          and the screen then stays in the language before. */}
      <iframe key={src} className="site-screen__page" title={title} src={src} loading="lazy"
        style={{ inlineSize: device.width, blockSize: device.height, transform: scale < 1 ? `scale(${scale})` : undefined }} />
    </div>
  </div>;
}
