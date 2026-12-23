// The brand colors, each named on hover, and in the last square the slot machine that picks one of them.
import * as React from 'react';
import { Tooltip } from '../../../src/components/Tooltip/Tooltip';
import { BRANDS, brandName, useTheme } from '../theme';
import { say } from '../words';
import type { SiteIcons } from './icons';
import { SlotMachine } from './SlotMachine';

export function Colors({ icons }: { icons: SiteIcons }) {
  const { brand, set } = useTheme();
  return <div className="site-colors">
    <div role="radiogroup" aria-label={say('Color')}>
      {BRANDS.map((b) => <span key={b} className="site-colors__one" data-brand={b}>
        <Tooltip content={say(brandName(b))} role="label" openDelay={150}><input type="radio" name="site-brand" value={b} checked={b === brand} onChange={() => set({ brand: b })} /></Tooltip>
      </span>)}
    </div>
    <SlotMachine icons={icons} />
  </div>;
}
