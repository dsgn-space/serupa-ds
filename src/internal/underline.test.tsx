import * as React from 'react';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { color, css } from '../../tools/test/vitest/helpers';
import { Breadcrumb, BreadcrumbItem } from '../components/Breadcrumb/Breadcrumb';
import { Button } from '../components/Button/Button';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { Link } from '../components/Link/Link';

// One underline everywhere, Link's: 1px, 2px under the text, soft at rest and full under the pointer. Link buttons show it
// under the pointer only.
const line = (id: string) => { const s = css(document.getElementById(id)); return [s.textDecorationLine, s.textDecorationThickness, s.textUnderlineOffset, s.textDecorationColor]; };
const accent = () => color('var(--fg-accent)');
const soft = () => color('color-mix(in srgb, var(--fg-accent) 40%, transparent)');

test('a link-style Button has no underline at rest, and a hovered Link\'s under the pointer; a disabled one doesn\'t answer', async () => {
  await render(<><Link id="a" href="#a">Terms</Link><br /><Button id="b" variant="link">Show more</Button><br /><Button id="c" variant="link" disabled>Off</Button></>);
  expect(line('a')).toEqual(['underline', '1px', '2px', soft()]);
  expect([line('b')[0], line('c')[0]]).toEqual(['none', 'none']);
  for (const id of ['a', 'b']) { await userEvent.hover(document.getElementById(id)!); await expect.poll(() => line(id)).toEqual(['underline', '1px', '2px', accent()]); }
  await userEvent.hover(document.getElementById('c')!, { force: true });
  expect(line('c')[0]).toBe('none');
});

test('EmptyState\'s suggestions stand in a sentence, so they are underlined at rest as a Link is', async () => {
  await render(<><Link id="a" href="#a">Terms</Link><EmptyState title="No results" suggestions={['mars']} onSuggestion={() => {}} /></>);
  const s = document.querySelector<HTMLElement>('[id="a"] ~ * button')!;
  s.id = 's';
  expect(line('s')).toEqual(line('a'));
  await userEvent.hover(s);
  await expect.poll(() => line('s')).toEqual(['underline', '1px', '2px', accent()]);
});

test('an underline that shows only under the pointer has the same thickness and place', async () => {
  await render(<Breadcrumb><BreadcrumbItem href="#p" id="p">Projects</BreadcrumbItem><BreadcrumbItem>Apollo</BreadcrumbItem></Breadcrumb>);
  await userEvent.hover(document.getElementById('p')!);
  await expect.poll(() => line('p').slice(0, 3)).toEqual(['underline', '1px', '2px']);
});
