import * as React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { FileUpload } from '../components/FileUpload/FileUpload';
import { SegmentedControl } from '../components/SegmentedControl/SegmentedControl';
import { THEMES, contrast } from '../../tools/test/vitest/helpers';

// In dark, the page (zinc-950) sits below its cards and bars (zinc-900). Only a recessed surface (bg-sunken, black) is
// below the page: SegmentedControl's track is one, an inset the thumb rides in. FileUpload's drop zone is not recessed,
// so it never drops below the page. In light the track stays a zinc-50 tint on the white page. Lightness is read as contrast against black.
const light = (c: string) => contrast(c, '#000');
const root = document.documentElement;
afterEach(() => root.removeAttribute('data-theme'));

describe('the dark page', () => {
  test('the page is below its cards in every dark theme, and a SegmentedControl track is the recessed surface and a FileUpload drop zone is never below the page in dark, with muted text at 4.5:1 in every theme', async () => {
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
        if (name === 'SegmentedControl track' && light(bg) !== light('var(--bg-sunken)')) wrong.push(`${th}: ${name} is not the recessed surface`);
        const r = contrast('var(--fg-muted)', bg);
        if (r < 4.5) wrong.push(`${th}: text-muted on ${name} ${r.toFixed(2)}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
