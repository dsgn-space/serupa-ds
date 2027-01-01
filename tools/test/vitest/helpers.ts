import { afterAll, beforeAll, expect } from 'vitest';
import type { ReactElement } from 'react';
import { cdp, commands, userEvent } from 'vitest/browser';
import { TOUCH } from './touch';

declare module 'vitest/browser' {
  interface BrowserCommands {
    pointerDrag: (selector: string, from: { x: number; y: number }, to: { x: number; y: number }, steps?: number) => Promise<void>;
    pointerDown: (selector: string, at: { x: number; y: number }) => Promise<void>;
    pointerUp: () => Promise<void>;
    forcedColors: (on: boolean) => Promise<void>;
    printMedia: (on: boolean) => Promise<void>;
    coarsePointer: (on: boolean) => Promise<void>;
    safeArea: (insets: { top: number; right: number; bottom: number; left: number } | null) => Promise<void>;
    ariaSnapshot: (selector: string) => Promise<string>;
    ariaMode: () => Promise<'check' | 'update' | 'off'>;
    writeAriaBaseline: (name: string, text: string) => Promise<void>;
    recordBench: (suite: 'mount' | 'update' | 'inp', times: Record<string, number>) => Promise<void>;
  }
}

// Helpers for the component tests: resolved colors, WCAG contrast, and the themes the tests run in. A theme is a brand
// color and a mode and nothing else, so three brands stand for all of them: blue (the default), yellow (a light accent)
// and violet (a dark one), as in tools/design-qa.mjs. Every theme's own colors are checked in tools/test/foundation.mjs.
export const THEMES = ['blue-light', 'blue-dark', 'yellow-light', 'yellow-dark', 'violet-light', 'violet-dark'] as const;

/** One translucent color laid over another (both as computed, rgb() or color(srgb …)): the rgba color the two make. */
export function layered(top: string, under: string): string {
  const [r, g, b, a] = rgba(top), [ur, ug, ub, ua] = rgba(under), out = a + ua * (1 - a);
  if (!out) return 'rgba(0, 0, 0, 0)';
  const ch = (x: number, y: number) => (x * a + y * ua * (1 - a)) / out;
  return `rgba(${ch(r, ur)}, ${ch(g, ug)}, ${ch(b, ub)}, ${out})`;
}

/**
 * An element's fill as the screen shows it: its background-color with the layer a state lays over it (a held fill's
 * linear-gradient of one color, such as --fill-secondary over --accent-subtle), as one rgba color for contrast().
 * A held tint is laid more than once: each layer counts, the last one first.
 */
export function fillOf(el: Element): string {
  const s = getComputedStyle(el), layers = Array.from(s.backgroundImage.matchAll(/linear-gradient\((rgba?\([^)]*\)|color\([^)]*\))/g), (m) => m[1]!);
  return layers.reduceRight((under, top) => layered(top, under), s.backgroundColor);
}

/** A tint laid `times` over itself: 2 is a chosen item under the pointer, 3 one held down (docs/foundations.md). */
export function tinted(times: 1 | 2 | 3, token = '--accent-subtle', under = 'transparent'): string {
  let fill = color(under);
  for (let i = 0; i < times; i++) fill = layered(color(`var(${token})`), fill);
  return fill;
}

/** A computed color in one form, "rgba(r, g, b, a)", so one a color-mix() made ("color(srgb …)") equals the same color
 *  written as rgb(). The channels are rounded to whole numbers and the alpha to two decimals. */
export function plain(computed: string): string {
  const [r, g, b, a] = rgba(computed);
  return a ? `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${Math.round(a * 100) / 100})` : 'rgba(0, 0, 0, 0)';
}

/** A CSS color (or var()) as the browser resolves it, "rgb(r, g, b)", in the page's current theme. */
export function color(value: string): string {
  const d = document.createElement('div');
  d.style.color = value;
  document.body.appendChild(d);
  const c = getComputedStyle(d).color;
  d.remove();
  return c;
}

// A color-mix() resolves to color(srgb r g b / a) with channels from 0 to 1 (a tint: tools/tokens/tint.mjs); rgb() is 0 to 255.
const numbers = (c: string) => { const v = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); return c.startsWith('color(srgb') ? v.map((x, i) => (i < 3 ? x * 255 : x)) : v; };
const channels = (c: string) => numbers(c).slice(0, 3);
const luminance = (c: string) => {
  const [r, g, b] = channels(c).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

const rgba = (c: string) => { const v = numbers(c); return [v[0] ?? 0, v[1] ?? 0, v[2] ?? 0, v.length > 3 ? v[3]! : 1] as const; };
/** A color drawn over an opaque one, as the screen shows it: a translucent fill or edge (bg-control, border-control) over what's under it. */
const over = (top: string, under: string) => {
  const [r, g, b, a] = rgba(top), [ur, ug, ub] = rgba(under);
  return `rgb(${r * a + ur * (1 - a)}, ${g * a + ug * (1 - a)}, ${b * a + ub * (1 - a)})`;
};

/**
 * The WCAG 2.1 contrast ratio of two colors (CSS values or var()), in the current theme. A translucent background
 * (the bg-control family) is drawn over `under`, the surface it sits on, bg-raised by default, and a
 * translucent foreground over that.
 */
export function contrast(fg: string, bg: string, under = 'var(--bg-raised)'): number {
  const back = over(color(bg), color(under)), front = over(color(fg), back);
  const [x, y] = [luminance(front), luminance(back)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
}

const opaque = (c: string) => !/^(transparent|rgba\(.*,\s*0\))$/.test(c);


/**
 * The color a field's placeholder is drawn in. Chrome 129 doesn't read ::placeholder in getComputedStyle and gives
 * back the field's own color, though it draws the rule. Then the last ::placeholder rule the field matches is read,
 * its color resolved on a probe beside the field, so the custom properties it reads are the field's.
 */
export function placeholderColor(el: Element): string {
  const read = getComputedStyle(el, '::placeholder').color;
  if (read !== getComputedStyle(el).color) return read;
  let value = '';
  const walk = (rules: CSSRuleList) => {
    for (const r of Array.from(rules)) {
      if (r instanceof CSSMediaRule && !matchMedia(r.conditionText).matches) continue;
      if (r instanceof CSSSupportsRule && !CSS.supports(r.conditionText)) continue;
      if (r instanceof CSSStyleRule && r.style.color && r.selectorText.split(',').some((p) => p.trim().endsWith('::placeholder') && el.matches(p.trim().slice(0, -'::placeholder'.length) || '*'))) value = r.style.color;
      if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules);
  if (!value) return read;
  const probe = document.createElement('span');
  probe.style.color = value;
  el.parentElement!.append(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}

/**
 * What marks an element's fill off from the page: the edge it draws round the fill (the first box-shadow or the
 * border, when one has a color), else its background. For a mark that takes primary-edge.
 */
export function seen(el: Element, pseudo?: string): string {
  const s = getComputedStyle(el, pseudo), shadow = /^rgba?\([^)]*\)/.exec(s.boxShadow)?.[0];
  if (shadow && opaque(shadow)) return shadow;
  if (parseFloat(s.borderTopWidth) > 0 && opaque(s.borderTopColor)) return s.borderTopColor;
  return s.backgroundColor;
}

/**
 * Every pair below its minimum, in every theme, as "theme name ratio". Empty when all pass.
 * Each pair is [name, foreground, background, minimum]; a foreground can be a function, read in each theme.
 */
export function lowContrast(pairs: Array<[string, string | (() => string), string, number]>): string[] {
  const low: string[] = [];
  for (const th of THEMES) {
    document.documentElement.setAttribute('data-theme', th);
    for (const [name, fg, bg, need] of pairs) {
      const r = contrast(typeof fg === 'function' ? fg() : fg, bg);
      if (r < need) low.push(`${th} ${name} ${r.toFixed(2)}`);
    }
  }
  document.documentElement.setAttribute('data-theme', 'blue-light');
  return low;
}

// What steps back in fg-tertiary: a calendar's days of another month, a Stepper's steps not reached yet, and the placeholder of a control that isn't an input.
const STEPS_BACK = '.srp-calendar__day--outside, .srp-event-calendar__day--outside .srp-event-calendar__date, .srp-select[data-empty] .srp-select__field, :is(.srp-cascade-select__value, .srp-period-picker__value)[data-empty], .srp-inline-edit__text--placeholder, .srp-stepper__step[data-state="upcoming"] :is(.srp-stepper__indicator, .srp-stepper__title, .srp-stepper__description)';
/** Whether an axe contrast finding is one of those, which keep 3:1 rather than 4.5:1 (Diki, 23 and 24 December 2026, 1 January 2027;
 *  tools/test/storybook.mjs and site.mjs have the same rule). */
export function stepsBack(node: { target: unknown[]; any: { data?: unknown }[] }): boolean {
  return !!document.querySelector(node.target.join(' '))?.matches(STEPS_BACK) && (node.any[0]?.data as { contrastRatio: number }).contrastRatio >= 3;
}

/** The places in a table where a line between two cells is drawn twice, by both cells or by a collapsed table (Safari
 *  paints a collapsed table's shared border twice, which shows with a see-through color). */
export function linesDrawnTwice(table: Element): string[] {
  if (getComputedStyle(table).borderCollapse !== 'separate') return ['collapsed'];
  const out: string[] = [], width = (e: Element, side: 'left' | 'right' | 'top' | 'bottom') => parseFloat(getComputedStyle(e).getPropertyValue(`border-${side}-width`));
  const rows = [...table.querySelectorAll('tr')].map((r) => [...r.children]);
  rows.forEach((r, y) => r.forEach((c, x) => {
    const next = r[x + 1], under = rows[y + 1]?.[x];
    if (next && width(c, 'right') && width(next, 'left')) out.push(`${y},${x} right`);
    if (under && width(c, 'bottom') && width(under, 'top')) out.push(`${y},${x} below`);
  }));
  return out;
}

/** The computed style of the element a selector finds (fails loudly when nothing matches). */
/** A computed alignment as Firefox, WebKit and Chromium before 158 write it: Chromium 158 reports `flex-start` and
 * `flex-end` as `flow-start` and `flow-end` (the boxes sit where they did; only the name changed). */
export const flexAlign = (v: string) => v.replace(/\bflow-(start|end)\b/g, 'flex-$1');
export function css(el: Element | null): CSSStyleDeclaration {
  if (!el) throw new Error('No element to measure');
  return getComputedStyle(el);
}

/** The words in el that a line break cuts in two although they'd fit in `room` px ("Storag/e", "zurücksetze/n"): pass
 * the width the component was given. A word longer than that may still break, so it isn't counted. */
export function splitWords(el: Element, room: number): string[] {
  const out: string[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const text = node.textContent || '';
    for (const m of text.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, m.index!); range.setEnd(node, m.index! + m[0].length);
      const tops = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
      if (tops.size < 2) continue;
      // The word's own width on one line, measured in a copy of its parent's font.
      const probe = document.createElement('span');
      probe.textContent = m[0]; probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
      node.parentElement!.append(probe);
      const width = probe.getBoundingClientRect().width;
      probe.remove();
      if (width <= room) out.push(m[0]);
    }
  }
  return out;
}

/** How many px of el's focus ring the nearest ancestor that clips (overflow hidden, clip, auto or scroll) cuts off,
 * on its worst side; 0 when the whole ring shows. Measures the outline as drawn now, so focus el first (tabTo). An
 * outline that is none, 0 wide or transparent (a ring drawn inside, as Tabs does) has nothing to cut. */
export function ringCut(el: Element): number {
  const s = getComputedStyle(el);
  const width = parseFloat(s.outlineWidth) || 0;
  if (s.outlineStyle === 'none' || !width || /rgba\([^)]*,\s*0\)|transparent/.test(s.outlineColor)) return 0;
  const reach = width + (parseFloat(s.outlineOffset) || 0);
  const r = el.getBoundingClientRect();
  for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
    const o = getComputedStyle(a);
    if (o.overflowX === 'visible' && o.overflowY === 'visible') continue;
    const b = a.getBoundingClientRect();
    // To a hundredth of a px: Firefox can leave a scroll 0.0000153px short of its end, which cuts nothing you can see.
    return Math.round(Math.max(0, b.left - (r.left - reach), b.top - (r.top - reach), r.right + reach - b.right, r.bottom + reach - b.bottom) * 100) / 100;
  }
  return 0;
}

/** Focuses el the way a keyboard does, with Tab from a stand-in just before it, so it matches :focus-visible in
 * every engine. Firefox and WebKit don't count el.focus() after a click as keyboard focus; Chromium does. */
export async function tabTo(el: HTMLElement): Promise<void> {
  const from = document.createElement('button');
  el.before(from);
  try { from.focus(); await userEvent.tab(); } finally { from.remove(); }
  if (document.activeElement !== el) throw new Error('tabTo: Tab from just before the element went elsewhere');
}

/** Waits a fixed 200ms: for color transitions to finish (the components animate colors for 150ms), or to show that
 * nothing happens within that time. To wait for something to happen, poll for it with expect.poll instead. */
export const settle = (ms = 200) => new Promise((ok) => setTimeout(ok, ms));

/** Waits for the finite animations and transitions running now to finish (or be cancelled): on the whole page by
 * default, or on one element (and, with subtree, everything inside it). Endless ones (spinners, pings) are left out,
 * since they never finish. */
export function settled(scope: Document | Element = document, { subtree = false }: { subtree?: boolean } = {}): Promise<void> {
  const runs = scope instanceof Document ? scope.getAnimations() : scope.getAnimations({ subtree });
  return Promise.all(runs.filter((a) => a.effect && a.effect.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))).then(() => {});
}

/** Runs fn with more contrast asked for on the page (data-contrast="more" on <html>, as the system setting would), then puts it back. */
export async function withMoreContrast<T>(fn: () => T | Promise<T>): Promise<T> {
  const html = document.documentElement;
  html.setAttribute('data-contrast', 'more');
  try { return await fn(); } finally { html.removeAttribute('data-contrast'); }
}

/**
 * Runs fn with the page's motion back on (setup.ts turns transitions and animations off), for a test that reads
 * which animation a part runs or watches it move. fn may be async; motion goes off again once it settles.
 */
export function withMotion<T>(fn: () => T): T {
  const still = document.getElementById('serupa-still') as HTMLStyleElement | null;
  const off = (on: boolean) => { if (still) still.disabled = on; };
  off(true);
  let r: T;
  try { r = fn(); } catch (e) { off(false); throw e; }
  if (r instanceof Promise) return r.finally(() => off(false)) as T;
  off(false);
  return r;
}

/** For a whole test file about motion (ripples, spinners, slides): keeps transitions and animations on throughout. */
export function keepMotion(): void {
  const still = () => document.getElementById('serupa-still') as HTMLStyleElement | null;
  beforeAll(() => { const s = still(); if (s) s.disabled = true; });
  afterAll(() => { const s = still(); if (s) s.disabled = false; });
}

const selector = (el: Element) => {
  if (!el.id) el.id = 'serupa-target-' + Math.random().toString(36).slice(2);
  return `#${CSS.escape(el.id)}`;
};

/** Drags with the real mouse from one point to another, each relative to the element's top-left corner, in `steps`
 *  moves (commands.ts says why not userEvent.dragAndDrop). */
export function drag(el: Element, from: { x: number; y: number }, to: { x: number; y: number }, steps = 5): Promise<void> {
  return commands.pointerDrag(selector(el), from, to, steps);
}

/** Holds the real mouse button down on an element (at a point relative to its top-left corner, its center by
 *  default) and runs `during` once it is pressed, then lets go. */
export async function press<T>(el: Element, during: () => Promise<T> | T, at?: { x: number; y: number }): Promise<T> {
  const r = el.getBoundingClientRect();
  await commands.pointerDown(selector(el), at || { x: r.width / 2, y: r.height / 2 });
  try {
    return await during();
  } finally {
    await commands.pointerUp();
  }
}

/** Runs `during` with forced colors (Windows high contrast) on, as the browser applies them (system colors, and a
 *  backplate behind text), then turns them off. `active` is false where the engine can't emulate them, or matches
 *  the media query but has no forced-color-adjust (WebKit), so a test can't check what a component keeps as is. */
export async function forcedColors<T>(during: (active: boolean) => Promise<T> | T): Promise<T> {
  await commands.forcedColors(true);
  try {
    return await during(matchMedia('(forced-colors: active)').matches && CSS.supports('forced-color-adjust', 'none'));
  } finally {
    await commands.forcedColors(false);
  }
}

/** Runs `during` on a touch screen ((pointer: coarse), as on a phone), then turns it off. `active` is false where
 *  the engine can't emulate one, so a test can skip its touch checks there. */
export async function coarsePointer<T>(during: (active: boolean) => Promise<T> | T): Promise<T> {
  // Its page keeps (hover: none) afterwards, so only the files in their own instance may use it.
  const file = expect.getState().testPath || '';
  if (!TOUCH.some((t) => file.endsWith(t))) throw new Error(`coarsePointer: add ${file} to TOUCH in tools/test/vitest/touch.ts, so it runs in pages of its own`);
  let on = true;
  try { await commands.coarsePointer(true); } catch { on = false; }
  try {
    return await during(on && matchMedia('(pointer: coarse)').matches);
  } finally {
    if (on) await commands.coarsePointer(false);
  }
}

/** Runs `during` on a screen with a phone's safe-area insets (a 47px notch on top, a 34px home bar below; on the
 *  sides when `landscape`), then takes them away. `active` is false where the engine can't emulate them. */
export async function safeArea<T>(during: (active: boolean) => Promise<T> | T, landscape = false): Promise<T> {
  const insets = landscape ? { top: 0, right: 47, bottom: 21, left: 47 } : { top: 47, right: 0, bottom: 34, left: 0 };
  let on = true;
  try { await commands.safeArea(insets); } catch { on = false; }
  try {
    return await during(on);
  } finally {
    if (on) await commands.safeArea(null);
  }
}

/** Which way a chevron or arrow icon points as drawn: its name's way ("chevron_left", "arrow_forward"), turned around
 * when Icon flips it for right-to-left text (scale: -1 1 on its svg). */
export function iconPoints(icon: Element): 'left' | 'right' {
  const name = (icon as HTMLElement).dataset.icon || '';
  const right = /right|forward|next|last/.test(name);
  return right !== (getComputedStyle(icon.querySelector('svg')!).scale === '-1 1') ? 'right' : 'left';
}

// A paste of `text`, as the browser sends it, without the system clipboard: test files run side by side in one
// browser and share its clipboard, so a copy in one could land in another's paste (it came through empty in CI). The
// data is set on the event itself, since Firefox keeps a made-up ClipboardEvent's clipboardData unreadable.
export const pasteText = (target: HTMLElement, text: string) => {
  const data = new DataTransfer();
  data.setData('text/plain', text);
  const e = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(e, 'clipboardData', { value: data });
  // What the browser does with a paste no handler stopped: the text goes in where the caret is.
  if (target.dispatchEvent(e)) document.execCommand('insertText', false, text);
};

/**
 * How a disabled control looks: 'neutral' when it is drawn at full opacity in the disabled text color (the
 * disabled-text token, as Serupa draws disabled controls), otherwise the opacity and color it has.
 */
export function disabledLook(el: Element | null, prop: 'color' | 'backgroundColor' | 'borderTopColor' = 'color', token = '--fg-tertiary'): string {
  const s = css(el);
  return s.opacity === '1' && s[prop] === color(`var(${token})`) ? 'neutral' : `${s.opacity} ${s[prop]}`;
}

/** Renders `ui` to HTML as a server would, runs `between` (the visitor's saved data, their clock), then hydrates that
 *  HTML in the page and returns the hydration errors React reported, and the host to look at. */
export async function hydrateAfterServer(ui: ReactElement, between: () => void = () => {}) {
  const { renderToString } = await import('react-dom/server');
  const { hydrateRoot } = await import('react-dom/client');
  const { flushSync } = await import('react-dom');
  const host = document.createElement('div');
  host.innerHTML = renderToString(ui);
  document.body.appendChild(host);
  between();
  const errors: string[] = [], logError = console.error;
  console.error = (...a: unknown[]) => { errors.push(a.map(String).join(' ')); };
  let root: { unmount: () => void } | undefined;
  try {
    flushSync(() => { root = hydrateRoot(host, ui, { onRecoverableError: (e) => errors.push(String(e)) }); });
    await new Promise((r) => setTimeout(r, 50));
  } finally { console.error = logError; }
  return { host, errors, done: () => { root?.unmount(); host.remove(); } };
}

/**
 * Yellow Light's accent fill is the bright yellow 400, 1.5:1 on white, with no edge of its own (Diki, 12 and 13 December
 * 2026). planFill drops that one known entry from a list of low contrasts; any other entry still fails.
 */
export const planFill = (low: string[]): string[] => low.filter((x) => !/^yellow-light .*1\.53$/.test(x));

/**
 * The warning and info fills are the bright amber 500 and sky 500, 2.15:1 and 2.77:1 on white and under white text, and
 * Diki accepts them (13 December 2026). planBright drops entries of exactly those ratios from a list of low contrasts;
 * any other entry still fails.
 */
export const planBright = (low: string[]): string[] => low.filter((x) => !/ 2\.(15|77)$/.test(x));

/** A real finger on the page (Chromium only, through its devtools protocol): down at `from`, held for `hold` ms, moved to
 *  `to` in steps, then let go. The browser scrolls, cancels the pointer and sends touch events as on a phone, which a
 *  dispatched PointerEvent doesn't. */
export async function finger(from: { x: number; y: number }, to: { x: number; y: number }, hold = 0): Promise<void> {
  const session = cdp() as unknown as { send: (method: string, params: object) => Promise<unknown> };
  const frame = window.frameElement?.getBoundingClientRect(), wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const at = (type: string, i: number) => session.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: (frame?.x ?? 0) + from.x + (to.x - from.x) * i / 8, y: (frame?.y ?? 0) + from.y + (to.y - from.y) * i / 8 }] });
  await at('touchStart', 0);
  await wait(hold);
  for (let i = 1; i <= 8; i++) { await at('touchMove', i); await wait(20); }
  await at('touchEnd', 8);
  await wait(50);
}

/** Runs fn where scrollHeight leaves out the lines past a line-clamp, as WebKit's does (Playwright 1.66.1's build): an
 *  element cut with line-clamp reports its scrollHeight as the height it shows. */
export async function withClampLeftOut<T>(fn: () => Promise<T>): Promise<T> {
  const own = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollHeight')!;
  Object.defineProperty(Element.prototype, 'scrollHeight', {
    configurable: true,
    get(this: Element) {
      // display: block in its own style ends a clamp, in every engine.
      const s = getComputedStyle(this), clamp = s.webkitLineClamp || s.getPropertyValue('line-clamp');
      const ended = (this as HTMLElement).style?.getPropertyValue('display') === 'block';
      return clamp && clamp !== 'none' && !ended ? this.clientHeight : (own.get!.call(this) as number);
    },
  });
  try { return await fn(); } finally { Object.defineProperty(Element.prototype, 'scrollHeight', own); }
}
