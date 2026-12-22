// The site's illustrations: a component drawn in square dots, as nitik batik draws its motifs and as Serupa's own mark
// is drawn (brand/README.md). Each drawing is a few rows of text, so it weighs next to nothing, follows the theme and
// stays sharp at any size. The mark itself is never redrawn here.
//   #  the theme's brand color      +  the quiet tone, for a shadow or what's behind      .  nothing
import * as React from 'react';

const DOT = 0.775;   // a dot's share of its cell, as the mark has at 48px and up

const path = (rows: readonly string[], mark: string) => rows.flatMap((row, y) => [...row].map((c, x) => (c === mark ? `M${x} ${y}h${DOT}v${DOT}h-${DOT}z` : ''))).join('');

/** A drawing in dots. It decorates: the words beside it say the same, so assistive technology skips it. */
export function Nitik({ rows, className }: { rows: readonly string[]; className?: string }) {
  const width = Math.max(...rows.map((r) => r.length));
  return <svg className={['site-nitik', className].filter(Boolean).join(' ')} viewBox={`0 0 ${width} ${rows.length}`} aria-hidden="true" focusable="false">
    <path className="site-nitik__quiet" d={path(rows, '+')} />
    <path className="site-nitik__ink" d={path(rows, '#')} />
  </svg>;
}

/** Each component's drawing, by its name. */
export const DRAWINGS: Record<string, readonly string[]> = {
  // Two switches: one off, quiet, and one on.
  Switch: [
    '..+++++++++++++.....',
    '.+.....+++++++++....',
    '+.......+++++++++...',
    '+.......+++++++++...',
    '+.......+++++++++...',
    '.+.....+++++++++....',
    '..+++++++++++++.....',
    '....................',
    '.....#############..',
    '....#########.....#.',
    '...#########.......#',
    '...#########.......#',
    '...#########.......#',
    '....#########.....#.',
    '.....#############..',
  ],
};
