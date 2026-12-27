import { activeIn } from './root';

// module state: whether the last input was a key rather than a pointer, which a layer reads as it opens or closes and
// an indicator as it moves (KW1). Only a browser sets it, from listeners on its own document added when the first
// component that asks mounts, so a server render always reads false and no request sees another's keys. pressed: what a
// pointer clicked last, until that task ends, as a label passes its click on to its control within it.
// downOn: what a key went down on, for a held Enter. Enter on a button opens a dialog and focus moves to its first
// button; held half a second, the key repeats there and presses it, the dialog closes, focus comes back, and the next
// repeat opens it again, 30 times a second (or submits the form a popover opened on). A press belongs to what it
// went down on, so a repeat of Enter that lands on anything else does nothing. Held on one button, it still repeats.
// pointed: whether the last input was a pointer or a touch; neither is set before the first input. was and down: what had
// focus as a press began, and the press's mousedown. quiet: what was last given focus without a ring.
let keyed = false, pointed = false, listening = false, pressed: EventTarget | null = null, downOn: EventTarget | null = null;
let was: Element | null = null, down: Event | null = null, quiet: Element | null = null;

// Older Chrome (129, the oldest supported) has no focusVisible in focus()'s options: it reads nothing there and draws the ring anyway. There,
// what moveFocus gives focus without a ring carries data-srp-quiet until the next key or until it loses focus, and the
// ring styles and Tooltip's focus leave it out. noOption: whether the browser lacks the option, asked once.
// module state: both are set only in a browser, by moveFocus and the key and blur listeners, so a server render never
// reads or writes them and no request sees another's.
const QUIET = 'data-srp-quiet';
let noOption: boolean | undefined, marked: Element | null = null;
function lacksOption(): boolean {
  if (noOption === undefined) {
    let read = false;
    document.createElement('div').focus({ get focusVisible() { read = true; return false; } });
    noOption = !read;
  }
  return noOption;
}
function unmark(): void { marked?.removeAttribute(QUIET); marked = null; }

// Safari leaves focus where it was when a button is clicked or tapped; every other browser moves it to the button. A
// dialog opened there had no button to give focus back to, and focus moved by script next drew the keyboard's ring, as
// nothing had been focused before it. So the button takes focus here too, unless its press said no or moved focus itself.
function focusPressed(e: MouseEvent): void {
  const b = (e.composedPath()[0] as Element).closest?.<HTMLElement>('button'), now = b && activeIn(b);
  if (b && now !== b && now === was && down && !down.defaultPrevented) b.focus({ preventScroll: true, focusVisible: false });
}

// A key pressed on what has focus without a ring shows the ring, as after a click. Chromium doesn't do that by itself
// for focus() with focusVisible: false, and asking again on what already has focus changes nothing there. So focus
// leaves and comes back, with nobody told: it never went anywhere.
function showRing(el: HTMLElement): void {
  const types = ['blur', 'focusout', 'focus', 'focusin'], hush = (e: Event) => { e.stopImmediatePropagation(); };
  for (const t of types) window.addEventListener(t, hush, true);
  el.blur();
  el.focus({ preventScroll: true, focusVisible: true });
  for (const t of types) window.removeEventListener(t, hush, true);
}

/** Starts noting the last input, once for the page. Call it from a layout effect when the component mounts. */
export function listenForInput(): void {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  document.addEventListener('keydown', (e) => {
    keyed = true; pointed = false;
    const on = e.composedPath()[0] as HTMLElement;
    if (on === quiet && !on.matches(':focus-visible')) showRing(on);
    quiet = null; unmark();
    if (!e.repeat) downOn = e.target;
    else if (e.key === 'Enter' && e.target !== downOn) e.preventDefault();
  }, true);
  document.addEventListener('pointerdown', (e) => { keyed = false; pointed = true; was = activeIn(e.composedPath()[0] as Element); down = null; }, true);
  document.addEventListener('mousedown', (e) => { down = e; }, true);
  // A click with no presses (detail 0) came from a key or a screen reader, as Enter on a button does. Except where a
  // label passes a pointer's click on to its control: Safari sends that click with detail 0 too.
  document.addEventListener('click', (e) => {
    const p = pressed as Node | null;
    keyed = !e.detail && !(p && Array.from((e.target as HTMLInputElement).labels || []).some((l) => l.contains(p)));
    pointed = !keyed;
    if (e.detail) { focusPressed(e); pressed = e.target; setTimeout(() => { pressed = null; }); }
  }, true);
}

/** Whether the last input was a key (or a click a key or screen reader made), not a pointer or a touch. */
export function lastInputKeyboard(): boolean { return keyed; }

const TYPED = 'input:not([type=button], [type=checkbox], [type=color], [type=file], [type=image], [type=radio], [type=range], [type=reset], [type=submit]), select, textarea, [contenteditable]';

/** Moves focus to el for a layer or a view that just opened, closed or changed. After a pointer or a touch the keyboard's
 *  ring stays off, which the browsers don't work out on their own when what was pressed is gone, or for a dialog's first
 *  button in Safari; the next key brings it back. A field keeps its ring: people type there. The component calls listenForInput on mount. */
export function moveFocus(el: HTMLElement, how?: FocusOptions): void {
  const calm = pointed && !el.matches(TYPED) && !Object.hasOwn(el, 'focus');   // its own focus(): a control inside takes it (delegateFocus)
  // focus() on what already has it changes nothing, so the ring goes only with a new one.
  if (calm && activeIn(el) === el && el.matches(':focus-visible')) el.blur();
  if (calm) quiet = el;
  // Marked before focus arrives, as a tooltip decides on the focus event whether to show.
  const mark = calm && lacksOption() && activeIn(el) !== el;
  if (mark) { unmark(); el.setAttribute(QUIET, ''); marked = el; }
  el.focus(calm ? { ...how, focusVisible: false } : how);
  if (mark && activeIn(el) !== el) unmark();
  else if (mark) el.addEventListener('blur', () => { if (marked === el) unmark(); }, { once: true });
}
