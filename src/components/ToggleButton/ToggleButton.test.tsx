import * as React from 'react';
import { beforeAll, describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, color, contrast, fillOf, press, settled } from '../../../tools/test/vitest/helpers';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';
import { ToggleButton } from './ToggleButton';

const el = (id: string) => document.getElementById(id) as HTMLElement;
const pressed = (id: string) => el(id).getAttribute('aria-pressed');

// Measured at rest, as the script did: no transitions or animations.
beforeAll(() => {
  const still = document.createElement('style');
  still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }';
  document.head.appendChild(still);
});

function Formatting({ boldRef }: { boldRef?: React.Ref<HTMLButtonElement> }) {
  return <ButtonGroup id="gfmt" aria-label="Text formatting">
    <ToggleButton id="tbold" icon="format_bold" aria-label="Bold" ref={boldRef} className="extra" />
    <ToggleButton id="titalic" icon="format_italic" aria-label="Italic" defaultPressed />
    <ToggleButton id="tghost" icon="format_underlined" aria-label="Underline" variant="ghost" defaultPressed />
  </ButtonGroup>;
}

describe('ToggleButton', () => {
  test('a button with aria-pressed="false", outline by default, icon-only with aria-label; ref and className reach it', async () => {
    const ref = React.createRef<HTMLButtonElement>();
    await render(<Formatting boldRef={ref} />);
    const e = el('tbold') as HTMLButtonElement;
    expect([e.tagName, e.type, pressed('tbold'), e.getAttribute('aria-label'), e.dataset.component, (e.querySelector<HTMLElement>('[data-icon]'))?.dataset.icon]).toEqual(['BUTTON', 'button', 'false', 'Bold', 'button', 'format_bold']);
    expect(e.className).toMatch(/srp-btn--outline/);
    expect(e.className).toMatch(/srp-toggle-button extra/);
    expect(ref.current).toBe(e);
  });

  test('pressing it turns it on: aria-pressed="true", accent-subtle with accent text and border; hover keeps the pressed colors; Space turns it off again', async () => {
    await render(<Formatting />);
    await userEvent.click(el('tbold'));
    const s = getComputedStyle(el('tbold')), on = [s.backgroundColor, s.color, s.borderTopColor];
    expect(pressed('tbold')).toBe('true');
    expect(on).toEqual([color('var(--accent-subtle)'), color('var(--fg-accent)'), color('var(--fg-accent)')]);
    await userEvent.hover(el('tbold'));
    expect(getComputedStyle(el('tbold')).backgroundColor).toBe(on[0]);
    el('tbold').focus();
    await userEvent.keyboard(' ');
    expect(pressed('tbold')).toBe('false');
  });

  test('held down, a toggle keeps its fill, on or off, at rest and under the pointer: no third color between the two looks', async () => {
    await render(<><ToggleButton id="ho">Off</ToggleButton><ToggleButton id="hg" variant="ghost">Off</ToggleButton><ToggleButton id="hoo" defaultPressed>On</ToggleButton><ToggleButton id="hgo" variant="ghost" defaultPressed>On</ToggleButton></>);
    for (const id of ['ho', 'hg', 'hoo', 'hgo']) {
      await userEvent.unhover(document.body); await settled();
      const rest = fillOf(el(id));
      el(id).setAttribute('data-pressed', '');   // held with Space or Enter
      await settled();
      expect(fillOf(el(id)), `${id} held with a key`).toBe(rest);
      el(id).removeAttribute('data-pressed');
      await userEvent.hover(el(id)); await settled();
      const hovered = fillOf(el(id));
      // On, the pointer adds nothing: a toggle just clicked is still under it, and a darker fill there reads as held.
      if (pressed(id) === 'true') expect(hovered, `${id} hovered`).toBe(rest); else expect(hovered, `${id} hovered`).not.toBe(rest);
      expect(await press(el(id), async () => { await settled(); return fillOf(el(id)); }), `${id} held`).toBe(hovered);
    }
  });

  test('keyboard table: Tab reaches the button; Enter and Space each turn it on or off (FH1)', async () => {
    await render(<div><button id="tb-before">before</button><Formatting /></div>);
    el('tb-before').focus();
    await userEvent.tab();
    const at = document.activeElement?.id, seen: Array<string | null> = [];
    for (const k of ['{Enter}', '{Enter}', ' ', ' ']) { await userEvent.keyboard(k); seen.push(pressed('tbold')); }
    expect([at, seen]).toEqual(['tbold', ['true', 'false', 'true', 'false']]);
  });

  test('defaultPressed starts on; variant="ghost"; an unknown variant falls back to outline', async () => {
    await render(<>
      <Formatting />
      {/* @ts-expect-error: not a ToggleButton variant */}
      <ToggleButton id="tbad" variant="primary">Bad</ToggleButton>
    </>);
    expect([pressed('tghost'), /srp-btn--ghost/.test(el('tghost').className), pressed('titalic')]).toEqual(['true', true, 'true']);
    expect(el('tbad').className).toMatch(/srp-btn--outline/);
  });

  test('controlled: onPressedChange gets the new state, the parent sets it', async () => {
    const calls: boolean[] = [];
    function Controlled() {
      const [on, setOn] = React.useState(true);
      return <ToggleButton id="tctl" pressed={on} onPressedChange={(v) => { calls.push(v); setOn(v); }}>Grid</ToggleButton>;
    }
    await render(<Controlled />);
    await userEvent.click(el('tctl'));
    expect([pressed('tctl'), calls]).toEqual(['false', [false]]);
  });

  test('onClick with preventDefault stops the toggle; disabled doesn\'t toggle', async () => {
    await render(<>
      <ToggleButton id="tprev" onClick={(e) => e.preventDefault()}>Prevented</ToggleButton>
      <ToggleButton id="tdis" disabled>Disabled</ToggleButton>
    </>);
    await userEvent.click(el('tprev'));
    await userEvent.click(el('tdis'), { force: true });
    expect([pressed('tprev'), pressed('tdis')]).toEqual(['false', 'false']);
  });

  test('on and disabled, it is drawn in neutrals in every theme: no primary color, a fill the off ones lack (outline keeps its border), and text at 3:1 or more (GR418)', async () => {
    await render(<>
      <ToggleButton id="don" disabled defaultPressed>On</ToggleButton>
      <ToggleButton id="doff" disabled>Off</ToggleButton>
      <ToggleButton id="dghost" disabled defaultPressed variant="ghost">Ghost</ToggleButton>
    </>);
    for (const theme of THEMES) {
      document.documentElement.setAttribute('data-theme', theme);
      const on = getComputedStyle(el('don')), off = getComputedStyle(el('doff')), ghost = getComputedStyle(el('dghost'));
      expect([theme, on.backgroundColor, on.color, on.borderTopColor]).toEqual([theme, color('var(--fill-secondary)'), color('var(--fg-tertiary)'), color('var(--border)')]);
      expect([theme, off.backgroundColor, off.borderTopStyle]).toEqual([theme, 'rgba(0, 0, 0, 0)', 'solid']);
      expect(contrast(on.color, on.backgroundColor, color('var(--bg)')), theme).toBeGreaterThanOrEqual(3);
      expect(contrast(on.borderTopColor, color('var(--bg-raised)')), theme).toBeGreaterThanOrEqual(1.3);
      expect([theme, ghost.backgroundColor, ghost.color]).toEqual([theme, color('var(--fill-secondary)'), color('var(--fg-tertiary)')]);
    }
    document.documentElement.removeAttribute('data-theme');
  });

  test('tokens: --toggle-button-bg-pressed-disabled, --toggle-button-text-pressed-disabled, --toggle-button-border-pressed-disabled', async () => {
    await render(<ToggleButton id="tdtok" disabled defaultPressed style={{ '--toggle-button-bg-pressed-disabled': 'rgb(1, 2, 3)', '--toggle-button-text-pressed-disabled': 'rgb(4, 5, 6)', '--toggle-button-border-pressed-disabled': 'rgb(7, 8, 9)' } as React.CSSProperties}>Tok</ToggleButton>);
    const s = getComputedStyle(el('tdtok'));
    expect([s.backgroundColor, s.color, s.borderTopColor]).toEqual(['rgb(1, 2, 3)', 'rgb(4, 5, 6)', 'rgb(7, 8, 9)']);
  });

  test('token: --toggle-button-bg-pressed', async () => {
    await render(<ToggleButton id="ttok" defaultPressed style={{ '--toggle-button-bg-pressed': 'rgb(1, 2, 3)' } as React.CSSProperties}>Tok</ToggleButton>);
    expect(getComputedStyle(el('ttok')).backgroundColor).toBe('rgb(1, 2, 3)');
  });

  test('contrast: pressed text 4.5:1 on its background, the pressed border 3:1 on surface, in every theme', async () => {
    await render(<Formatting />);
    const low: string[] = [];
    let n = 0;
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const s = getComputedStyle(el('titalic'));
      for (const [name, fg, bg, min] of [['pressed text', s.color, s.backgroundColor, 4.5], ['pressed border on surface', s.borderTopColor, 'var(--bg-raised)', 3]] as const) {
        const r = contrast(fg, bg); n++;
        if (r < min) low.push(`${th} ${name}: ${r.toFixed(2)}`);
      }
    }
    expect([low, n]).toEqual([[], 12]);
  });
});

describe('ToggleButton surface', () => {
  test('takes Button\'s surface: white over dark media, black over light, in its fill or its text', async () => {
    await render(<div><ToggleButton id="om-dark" icon="format_bold" aria-label="Bold" surface="dark" /><ToggleButton id="om-light" icon="format_italic" aria-label="Italic" surface="light" /></div>);
    const inks = (id: string) => { const s = getComputedStyle(document.getElementById(id)!); return [s.color, s.backgroundColor]; };
    expect(document.getElementById('om-dark')!.className).toContain('srp-btn--on-dark');
    expect(inks('om-dark')).toContain('rgb(255, 255, 255)');
    expect(document.getElementById('om-light')!.className).toContain('srp-btn--on-light');
    expect(inks('om-light')).toContain('rgb(0, 0, 0)');
  });
});

describe('ToggleButton: quick presses', () => {
  test('two clicks before it renders turn it on and off again', async () => {
    const calls: boolean[] = [];
    await render(<ToggleButton id="tb-dbl" onPressedChange={(p) => calls.push(p)}>Bold</ToggleButton>);
    el('tb-dbl').click();
    el('tb-dbl').click();
    expect(calls).toEqual([true, false]);
    await expect.poll(() => pressed('tb-dbl')).toBe('false');
  });
});
