import * as React from 'react';
import { drawing, type Drawing } from './drawings';
import { Pixels } from './pixels';

/** A drawing, in the brand color around it or in one of its own. */
export function Art({ name, brand }: { name: Drawing; brand?: string }) {
  return <span className="site-art" data-brand={brand}><Pixels rows={drawing(name)} /></span>;
}
