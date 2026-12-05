import * as React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { FileUpload } from '../components/FileUpload/FileUpload';
import { SegmentedControl } from '../components/SegmentedControl/SegmentedControl';
import { THEMES, color, contrast } from '../../tools/test/vitest/helpers';

// In dark, the page (zinc-950) sits below its cards and bars (zinc-900). SegmentedControl's track is the recessed control
// fill (bg-control-sunken), translucent, so it sits a step into whatever it's on. FileUpload's drop zone is that fill too (Diki,
// 2026-12-05), and in dark it never drops below the page. Lightness is read as contrast against black.
const light = (c: string) => contrast(c, '#000');
const root = document.documentElement;
afterEach(() => root.removeAttribute('data-theme'));

describe('the dark page', () => {
  test('the page is below its cards in every dark theme, and a SegmentedControl track is the sunken control fill and a FileUpload drop zone is never below the page in dark, with the unselected labels and the zone\'s hint at 4.5:1 in every theme', async () => {
    const { container } = await render(<div>
      <SegmentedControl aria-label="View" options={[{ value: 'list', label: 'List' }, { value: 'board', label: 'Board' }]} defaultValue="list" />
      <FileUpload aria-label="Files" />
    </div>);
    const track = container.querySelector<HTMLElement>('[role=radiogroup]')!;
    const zone = container.querySelector<HTMLElement>('[role=presentation]')!;
    const wrong: string[] = [];
    for (const th of THEMES) {
      root.setAttribute('data-theme', th);
      const page = getComputedStyle(document.body).backgroundColor;
      if (th.endsWith('-dark')) if (!(light(page) < light('var(--bg-raised)'))) wrong.push(`${th}: the page is not below surface`);
      for (const [name, el] of [['SegmentedControl track', track], ['FileUpload zone', zone]] as const) {
        const bg = getComputedStyle(el).backgroundColor;
        if (th.endsWith('-dark') && name === 'FileUpload zone' && light(bg) < light(page)) wrong.push(`${th}: ${name} is below the page`);
        if (name === 'SegmentedControl track' && bg !== color('var(--bg-control-sunken)')) wrong.push(`${th}: ${name} is not the recessed control fill`);
        // The track's own unselected label color, and the drop zone's hint (both fg-secondary): fg-muted fell under 4.5:1 on the fill.
        const ink = getComputedStyle(name === 'SegmentedControl track' ? el.querySelectorAll('button')[1]! : [...el.querySelectorAll('p')].at(-1)!).color;
        const r = contrast(ink, bg);
        if (r < 4.5) wrong.push(`${th}: the quiet text on ${name} ${r.toFixed(2)}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
