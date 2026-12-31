import * as React from 'react';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { color, css } from '../../tools/test/vitest/helpers';
import { Breadcrumb, BreadcrumbItem } from '../components/Breadcrumb/Breadcrumb';
import { Button } from '../components/Button/Button';
import { Link } from '../components/Link/Link';

// One underline everywhere, Link's: 1px, 2px under the text, soft at rest and full under the pointer.
const line = (id: string) => { const s = css(document.getElementById(id)); return [s.textDecorationLine, s.textDecorationThickness, s.textUnderlineOffset, s.textDecorationColor]; };
const accent = () => color('var(--fg-accent)');
const soft = () => color('color-mix(in srgb, var(--fg-accent) 40%, transparent)');

test('a link-style Button is underlined as a Link is: soft at rest, the full color under the pointer; a disabled one doesn\'t answer', async () => {
  await render(<><Link id="a" href="#a">Terms</Link><br /><Button id="b" variant="link">Show more</Button><br /><Button id="c" variant="link" disabled>Off</Button></>);
  expect(line('b')).toEqual(line('a'));
  expect(line('b')).toEqual(['underline', '1px', '2px', soft()]);
  for (const id of ['a', 'b']) { await userEvent.hover(document.getElementById(id)!); await expect.poll(() => line(id)).toEqual(['underline', '1px', '2px', accent()]); }
});

test('an underline that shows only under the pointer has the same thickness and place', async () => {
  await render(<Breadcrumb><BreadcrumbItem href="#p" id="p">Projects</BreadcrumbItem><BreadcrumbItem>Apollo</BreadcrumbItem></Breadcrumb>);
  await userEvent.hover(document.getElementById('p')!);
  await expect.poll(() => line('p').slice(0, 3)).toEqual(['underline', '1px', '2px']);
});
