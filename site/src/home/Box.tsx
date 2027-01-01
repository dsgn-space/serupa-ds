// A box of the front page: a field of color with something live in it, and under it the name, one line and the choices.
import * as React from 'react';
import { Heading } from '../../../src/components/Heading/Heading';
import type { IconSource } from '../../../src/components/Icon/Icon';
import { ToggleButton } from '../../../src/components/ToggleButton/ToggleButton';
import { ToggleGroup } from '../../../src/components/ToggleGroup/ToggleGroup';
import { useMedia } from './settings';
import { Squares } from './Squares';

// Where a row of choices has no room, so they stand in a column.
/** A small phone. */
export const SMALL = '(max-width: 22rem)';
/** Boxes half a phone wide. */
export const HALF = '(min-width: 24.01rem) and (max-width: 47.99rem)';
/** Three choices in the narrow boxes of a small laptop, or on a small phone. */
export const SNUG = `${SMALL}, (min-width: 75rem) and (max-width: 83.99rem)`;

export interface Choice { value: string; label: string; icon?: IconSource; lang?: string }
/** One choice of a few. They stand in a column where the media query stack matches. In a Field, the
 *  id it gives goes to the group. */
export function Choices({ label, value, onChange, options, stack = 'not all', ...field }: { label: string; value: string; onChange: (value: string) => void; options: Choice[]; stack?: string } & { id?: string; 'aria-describedby'?: string }) {
  const column = useMedia(stack);
  return <ToggleGroup {...field} className="site-choices" aria-label={label} required orientation={column ? 'vertical' : 'horizontal'} value={[value]} onValueChange={([v]) => { if (v) onChange(v); }}>
    {options.map((o) => <ToggleButton key={o.value} value={o.value} startIcon={o.icon} lang={o.lang}>{o.label}</ToggleButton>)}
  </ToggleGroup>;
}

/** The field takes a brand color of its own, and a seed for its squares; without them it is the child's to fill.
 *  controlFirst puts the choices over the field instead of under the words. */
export function Box({ name, title, text, field, control, controlFirst, children }: { name: string; title: string; text: string; field?: { brand: string; seed: number }; control?: React.ReactNode; controlFirst?: boolean; children: React.ReactNode }) {
  return <section className={`site-box site-box--${name}`}>
    {controlFirst && <div className="site-box__first">{control}</div>}
    <div className="site-box__field" data-brand={field?.brand}>{field && <Squares seed={field.seed} />}{children}</div>
    <div className="site-box__text">
      <div><Heading level={2}>{title}</Heading><p>{text}</p></div>
      {!controlFirst && control}
    </div>
  </section>;
}
