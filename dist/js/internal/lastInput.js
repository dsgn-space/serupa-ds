// src/internal/lastInput.ts
import { activeIn } from "./root.js";
var keyed = false;
var pointed = false;
var listening = false;
var pressed = null;
var downOn = null;
var was = null;
var down = null;
var quiet = null;
var QUIET = "data-srp-quiet";
var noOption;
var marked = null;
function lacksOption() {
  if (noOption === void 0) {
    let read = false;
    document.createElement("div").focus({ get focusVisible() {
      read = true;
      return false;
    } });
    noOption = !read;
  }
  return noOption;
}
function unmark() {
  marked?.removeAttribute(QUIET);
  marked = null;
}
function focusPressed(e) {
  const b = e.composedPath()[0].closest?.("button"), now = b && activeIn(b);
  if (b && now !== b && now === was && down && !down.defaultPrevented) b.focus({ preventScroll: true, focusVisible: false });
}
function showRing(el) {
  const types = ["blur", "focusout", "focus", "focusin"], hush = (e) => {
    e.stopImmediatePropagation();
  };
  for (const t of types) window.addEventListener(t, hush, true);
  el.blur();
  el.focus({ preventScroll: true, focusVisible: true });
  for (const t of types) window.removeEventListener(t, hush, true);
}
function listenForInput() {
  if (listening || typeof document === "undefined") return;
  listening = true;
  document.addEventListener("keydown", (e) => {
    keyed = true;
    pointed = false;
    const on = e.composedPath()[0];
    if (on === quiet && !on.matches(":focus-visible")) showRing(on);
    quiet = null;
    unmark();
    if (!e.repeat) downOn = e.target;
    else if (e.key === "Enter" && e.target !== downOn) e.preventDefault();
  }, true);
  document.addEventListener("pointerdown", (e) => {
    keyed = false;
    pointed = true;
    was = activeIn(e.composedPath()[0]);
    down = null;
  }, true);
  document.addEventListener("mousedown", (e) => {
    down = e;
  }, true);
  document.addEventListener("click", (e) => {
    const p = pressed;
    keyed = !e.detail && !(p && Array.from(e.target.labels || []).some((l) => l.contains(p)));
    pointed = !keyed;
    if (e.detail) {
      focusPressed(e);
      pressed = e.target;
      setTimeout(() => {
        pressed = null;
      });
    }
  }, true);
}
function lastInputKeyboard() {
  return keyed;
}
var TYPED = "input:not([type=button], [type=checkbox], [type=color], [type=file], [type=image], [type=radio], [type=range], [type=reset], [type=submit]), select, textarea, [contenteditable]";
function moveFocus(el, how) {
  const calm = pointed && !el.matches(TYPED) && !Object.hasOwn(el, "focus");
  if (calm && activeIn(el) === el && el.matches(":focus-visible")) el.blur();
  if (calm) quiet = el;
  const mark = calm && lacksOption() && activeIn(el) !== el;
  if (mark) {
    unmark();
    el.setAttribute(QUIET, "");
    marked = el;
  }
  el.focus(calm ? { ...how, focusVisible: false } : how);
  if (mark && activeIn(el) !== el) unmark();
  else if (mark) el.addEventListener("blur", () => {
    if (marked === el) unmark();
  }, { once: true });
}
export {
  lastInputKeyboard,
  listenForInput,
  moveFocus
};
//# sourceMappingURL=lastInput.js.map
