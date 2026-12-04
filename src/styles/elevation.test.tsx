import { afterEach, describe, expect, test } from 'vitest';
import { contrast, THEMES } from '../../tools/test/vitest/helpers';

// The elevation levels (docs/foundations.md, "Elevation and layers") in every theme: recessed (bg-sunken) sits a
// step below the page (bg), and raised (bg-raised) and floating (bg-overlay) a step above or level with it, so depth
// reads the same way round in dark as in light. A field (bg-control) is translucent: it is read composited over the
// surface under it. Lightness is read as contrast against black: the lighter, the higher.
const light = (v: string, under?: string) => (under ? contrast('#000', v, under) : contrast(v, '#000'));
const root = document.documentElement;
afterEach(() => root.removeAttribute('data-theme'));

describe('Elevation', () => {
  test('recessed is darker than the page and raised, floating and fields are not, in every theme', () => {
    const wrong: string[] = [];
    for (const th of THEMES) {
      root.setAttribute('data-theme', th);
      const page = light('var(--bg)');
      if (!(light('var(--bg-sunken)') < page)) wrong.push(`${th}: bg-sunken is not below bg`);
      for (const up of ['bg-raised', 'bg-overlay']) if (light(`var(--${up})`) < page) wrong.push(`${th}: ${up} is below bg`);
      if (light('var(--bg-control)', 'var(--bg)') < page) wrong.push(`${th}: bg-control is below bg`);
      // In dark a raised card is told from a filled one by its surface alone, so the two must differ.
      if (light('var(--bg-raised)') === light('var(--bg-sunken)')) wrong.push(`${th}: raised and recessed are one colour`);
    }
    expect(wrong).toEqual([]);
  });

  test('a row under the pointer shows on a card (bg-hover) and on raised and floating surfaces (bg-raised-hover), with text and the grey text of a shaded row (fg-secondary) at 4.5:1, in every theme', () => {
    const low: string[] = [];
    for (const th of THEMES) {
      root.setAttribute('data-theme', th);
      for (const [fill, under] of [['bg-raised-hover', 'bg-raised'], ['bg-overlay-hover', 'bg-overlay']]) {
        if (contrast(`var(--${fill})`, `var(--${under})`) < 1.04) low.push(`${th} ${fill} on ${under}`);
        // Grey text in a shaded row reads fg-secondary: fg-muted on zinc-100 is 4.4:1 in light.
        for (const t of ['fg', 'fg-secondary']) {
          const r = contrast(`var(--${t})`, `var(--${fill})`);
          if (r < 4.5) low.push(`${th} ${t} on ${fill} ${r.toFixed(2)}`);
        }
      }
    }
    expect(low).toEqual([]);
  });

  test('a field (bg-control) is never below the page, card, popover or recess it sits on, with its text, muted text and a text action at 4.5:1 and an invalid border at 3:1, in every theme', () => {
    const wrong: string[] = [];
    for (const th of THEMES) {
      root.setAttribute('data-theme', th);
      for (const under of ['bg', 'bg-raised', 'bg-overlay', 'bg-sunken']) {
        if (light('var(--bg-control)', `var(--${under})`) < light(`var(--${under})`)) wrong.push(`${th}: bg-control is below ${under}`);
        for (const t of ['fg', 'fg-muted', 'fg-brand']) if (contrast(`var(--${t})`, 'var(--bg-control)', `var(--${under})`) < 4.5) wrong.push(`${th}: ${t} on bg-control over ${under}`);
        if (contrast('var(--border-danger)', 'var(--bg-control)', `var(--${under})`) < 3) wrong.push(`${th}: border-danger on bg-control over ${under}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
