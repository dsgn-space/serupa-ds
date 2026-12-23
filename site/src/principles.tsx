// The design principles as the site lists them, read from their page (tools/site/facts.mjs).
import * as React from 'react';
import facts from 'virtual:site-facts';
import { PrinciplePicture } from '../../docs/illustrations';
import { Heading } from '../../src/components/Heading/Heading';

export const PRINCIPLES = facts.principles.filter((p) => p.name !== 'Influences');

/** One principle as a list item: its picture, number, name and line. */
export function Principle({ name, line, n }: { name: string; line: string; n: number }) {
  return <li className="site-principle">
    <PrinciplePicture name={name} />
    <span className="site-principle__n" aria-hidden="true">{String(n).padStart(2, '0')}</span>
    <Heading level={3} className="site-principle__name">{name}</Heading>
    <p className="site-principle__line">{line}</p>
  </li>;
}
