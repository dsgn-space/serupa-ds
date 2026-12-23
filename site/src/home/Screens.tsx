// The showcase box: any pattern as a whole page, at three widths, with the settings the other boxes changed.
import * as React from 'react';
import { Heading } from '../../../src/components/Heading/Heading';
import { Select } from '../../../src/components/Select/Select';
import { pageLanguage } from '../language';
import { pages } from '../pages';
import { DEVICES, Screen } from '../Screen';
import { say } from '../words';
import { Choices, SMALL } from './Box';
import type { SiteIcons } from './icons';
import { type Settings, useFramed } from './settings';
import { Squares } from './Squares';

/** The patterns that are pages, by name. */
export const SCREENS = pages.filter((p) => p.section === 'Patterns' && p.example).sort((a, b) => a.name.localeCompare(b.name, 'en'));
const FIRST = SCREENS.find((p) => p.name === 'Product page') ?? SCREENS[0]!;
// Shorter than the showcase page's own, so the boxes under it are near; each page scrolls inside its window.
const HEIGHTS: Record<string, number> = { phone: 640, tablet: 760, desktop: 660 };
const WINDOWS = DEVICES.map((d) => ({ ...d, height: HEIGHTS[d.value] ?? d.height }));

export function Screens({ settings, icons }: { settings: Settings; icons: SiteIcons }) {
  const language = pageLanguage();
  const [path, setPath] = React.useState(FIRST.path);
  const page = SCREENS.find((p) => p.path === path) ?? FIRST;
  // The page drawn ahead of time has the laptop, so the first render draws it too; then a phone gets a phone's.
  const [width, setWidth] = React.useState('desktop');
  React.useLayoutEffect(() => { if (window.innerWidth < 640) setWidth('phone'); }, []);
  const device = WINDOWS.find((d) => d.value === width)!;
  const ref = useFramed(settings);
  return <section className="site-box site-box--screens">
    <div className="site-box__text">
      <div><Heading level={2}>{say('Showcase')}</Heading><p>{say('{count} example pages. Choose one and see it at three widths.', { count: SCREENS.length })}</p></div>
      <div className="site-box__controls">
        <Select aria-label={say('Page')} value={page.path} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPath(e.target.value)} options={SCREENS.map((p) => ({ value: p.path, label: p.name }))} />
        <Choices label={say('Width')} stack={SMALL} value={width} onChange={setWidth} options={[
          { value: 'phone', label: say('Phone'), icon: icons.Smartphone },
          { value: 'tablet', label: say('Tablet'), icon: icons.TabletMac },
          { value: 'desktop', label: say('Desktop'), icon: icons.DesktopWindows },
        ]} />
      </div>
    </div>
    <div className="site-box__field" data-brand="amber"><Squares seed={5} />
      <div ref={ref} className="site-box__stage" style={{ maxInlineSize: device.width }}>
        <Screen key={page.id} story={`${page.id}--${page.example}`} device={device} language={language} title={say('{page}, an example page', { page: page.name })} address={`acme.example/${page.path.split('/').pop()}`} />
      </div>
    </div>
  </section>;
}
