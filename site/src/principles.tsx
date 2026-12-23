// The design principles, read from their page (tools/site/facts.mjs), as the story lists them.
import * as React from 'react';
import facts from 'virtual:site-facts';
import { Heading } from '../../src/components/Heading/Heading';
import { Icon } from '../../src/components/Icon/Icon';
import { Diversity3, Extension, Favorite, PartnerExchange, Target } from '../../src/material';
import type { IconData } from '../../src/material';

export const PRINCIPLES = facts.principles.filter((p) => p.name !== 'Influences');
// Each principle's icon, by its heading on the principles page. A principle not named here shows without one.
const PRINCIPLE_ICONS: Record<string, IconData> = { Purpose: Target, Trust: PartnerExchange, Familiarity: Extension, Inclusion: Diversity3, Craft: Favorite };

/** One principle: its icon, number, name and line. */
export function Principle({ name, line, n }: { name: string; line: string; n: number }) {
  const icon = PRINCIPLE_ICONS[name];
  return <li className="site-principle">
    {icon && <span className="site-principle__icon"><Icon icon={icon} size="lg" /></span>}
    <span className="site-principle__n" aria-hidden="true">{String(n).padStart(2, '0')}</span>
    <Heading level={3} className="site-principle__name">{name}</Heading>
    <p className="site-principle__line">{line}</p>
  </li>;
}
