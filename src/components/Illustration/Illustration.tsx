import * as React from 'react';
import { cn, oneOf, omit } from '../../internal/cn';
import { named } from '../../internal/component';
import { Dots } from '../../internal/dots';
import { PICTURES } from './pictures';

const NAMES = ['empty', 'search', 'error', 'offline', 'no-access', 'success'] as const;
export type IllustrationName = (typeof NAMES)[number];

export interface IllustrationProps extends Omit<React.SVGAttributes<SVGSVGElement>, 'name'> {
  /** Which picture: 'empty' (default, an open box), 'search' (a page under a lens, nothing found), 'error'
      (a computer that broke), 'offline' (a cloud and an unplugged cable), 'no-access' (a lock) or 'success' (a rosette
      with a check). */
  name?: IllustrationName | undefined;
  /** 'sm' (80px wide), 'md' (default, 160px) or 'lg' (240px): one, two or three pixels a dot. The height is three
      quarters of the width. */
  size?: 'sm' | 'md' | 'lg' | undefined;
  /** What the picture says, for a screen reader, when it adds something the text beside it doesn't. Without one
      (the usual case, next to an EmptyState title) it's hidden from screen readers. */
  label?: string | undefined;
}

function IllustrationRender({ ref, ...props }: IllustrationProps & React.RefAttributes<SVGSVGElement>) {
  const rest = omit(props, { className: 1, name: 1, size: 1, label: 1 });
  // Named by label, or by an aria-label or aria-labelledby of its own (as Icon is): an image then, else decorative.
  const label = props.label?.trim();
  const name = oneOf(NAMES, props.name, 'empty');
  const size = oneOf(['sm', 'md', 'lg'] as const, props.size, 'md');
  const a11y = label ? { role: 'img', 'aria-label': label } : props['aria-label']?.trim() || props['aria-labelledby']?.trim() ? { role: 'img' } : { 'aria-hidden': true };
  return (
    <svg viewBox="0 0 80 60" width="1em" height="0.75em" focusable="false" {...a11y} {...rest} ref={ref} className={cn('srp-illustration', size !== 'md' && 'srp-illustration--' + size, props.className)} data-component="illustration" data-name={name}>
      <Dots rows={PICTURES[name]} />
    </svg>
  );
}

/* Illustration: a small pixel drawing for an empty state, an error page or a finished flow, in tones of the theme's
   own accent so it fits every theme. Decorative by default (aria-hidden), since the text beside it says the same;
   with label it's an image with that name. className and every other prop go to the <svg>. */
/** A small themed drawing for an empty state: empty, search, error, offline, no-access or success.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const Illustration = /* @__PURE__ */ named('Illustration', IllustrationRender);
