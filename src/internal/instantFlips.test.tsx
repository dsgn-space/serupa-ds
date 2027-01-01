import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { css, settled, withMotion } from '../../tools/test/vitest/helpers';
import { Checkbox } from '../components/Checkbox/Checkbox';
import { List, ListItem } from '../components/List/List';
import { Radio, RadioGroup } from '../components/Radio/Radio';
import { Table, TableBody, TableCell, TableRow, TableSelectCell } from '../components/Table/Table';
import { TagGroup } from '../components/TagGroup/TagGroup';
import { ToggleButton } from '../components/ToggleButton/ToggleButton';
import { ToggleGroup } from '../components/ToggleGroup/ToggleGroup';

// A flip of color is instant (docs/foundations.md, Motion): what's turned on, picked or checked has its new look in the
// next frame, with the pointer still on it, and only the pointer's own tint fades. Things that move (Switch,
// SegmentedControl) keep a short transition. A new control people turn on or pick goes in this list.
const q = (sel: string) => document.querySelector(sel) as HTMLElement;
const FLIPS: Record<string, { ui: React.ReactNode; el: () => HTMLElement; press?: () => HTMLElement }> = {
  'ToggleButton, outline': { ui: <ToggleButton id="t">Bold</ToggleButton>, el: () => q('#t') },
  'ToggleButton, ghost': { ui: <ToggleButton id="t" variant="ghost">Bold</ToggleButton>, el: () => q('#t') },
  ToggleGroup: { ui: <ToggleGroup aria-label="Style" selectionMode="multiple"><ToggleButton value="b" id="t">Bold</ToggleButton><ToggleButton value="i">Italic</ToggleButton></ToggleGroup>, el: () => q('#t') },
  TagGroup: { ui: <TagGroup label="Kinds" selectionMode="multiple" items={[{ id: 'a', label: 'Bug' }, { id: 'b', label: 'Design' }]} />, el: () => q('[role=row]') },
  Checkbox: { ui: <Checkbox id="t">Agree</Checkbox>, el: () => q('#t') },
  'Checkbox, card': { ui: <Checkbox id="t" variant="card">Agree</Checkbox>, el: () => q('#t').closest('label')!, press: () => q('#t') },
  'ListItem, picked by its row': { ui: <List aria-label="People" selectionMode="multiple"><ListItem value="a" title="Ada" /><ListItem value="b" title="Bo" /></List>, el: () => q('[role=row], li') },
  'TableRow, by its checkbox': { ui: <Table aria-label="People"><TableBody><Picked /></TableBody></Table>, el: () => q('tr'), press: () => q('tr input') },
};
function Picked() {
  const [on, set] = React.useState(false);
  return <TableRow><TableSelectCell checked={on} onChange={() => set(!on)} label="Ada" /><TableCell>Ada</TableCell></TableRow>;
}
const look = (e: HTMLElement) => { const s = css(e); return [s.backgroundColor, s.backgroundImage, s.color, s.borderTopColor].join(' | '); };

describe('a flip of color is instant, under the pointer too', () => {
  for (const [name, { ui, el, press }] of Object.entries(FLIPS)) test(`${name} takes its new colors in the next frame`, async () => {
    await withMotion(async () => {
      await render(<>{ui}</>);
      await userEvent.hover((press || el)());
      for (const to of ['on', 'off']) {
        await settled();
        const before = look(el());
        (press || el)().click();
        await new Promise((r) => requestAnimationFrame(r));
        const first = look(el());
        await settled();
        expect(first, to).not.toBe(before);
        expect(first, to).toBe(look(el()));
      }
    });
  });

  test('Radio', async () => {
    await withMotion(async () => {
      await render(<RadioGroup aria-label="Size" defaultValue="s"><Radio value="s">S</Radio><Radio value="m" id="m">M</Radio></RadioGroup>);
      await userEvent.hover(q('#m'));
      await settled();
      q('#m').click();
      await new Promise((r) => requestAnimationFrame(r));
      const first = look(q('#m'));
      await settled();
      expect(first).toBe(look(q('#m')));
    });
  });

  test('the pointer\'s own tint still fades in', async () => {
    await withMotion(async () => {
      await render(<ToggleButton id="t">Bold</ToggleButton>);
      await settled();
      await userEvent.hover(q('#t'));
      expect(css(q('#t')).transitionProperty).toContain('--srp-hover');
      expect(css(q('#t')).transitionProperty).not.toContain('background-color');
    });
  });
});
