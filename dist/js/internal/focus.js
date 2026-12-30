// src/internal/focus.ts
import * as React from "react";
import { useIsoLayoutEffect } from "./cn.js";
import { listenForInput, moveFocus } from "./lastInput.js";
import { activeIn } from "./root.js";
function delegateFocus(el, target) {
  if (el) Object.defineProperty(el, "focus", { configurable: true, value: (options) => {
    const t = target();
    if (t) t.focus(options);
  } });
}
function windowBlur(e) {
  return activeIn(e.currentTarget) === e.currentTarget;
}
function useAutoFocus(on, target) {
  const first = React.useRef({ on, target });
  React.useEffect(() => {
    if (first.current.on) first.current.target()?.focus();
  }, []);
}
function useFocusHandover() {
  useIsoLayoutEffect(listenForInput, []);
  const pending = React.useRef(null);
  useIsoLayoutEffect(() => {
    const p = pending.current;
    pending.current = null;
    if (!p) return;
    const a = activeIn(p.from);
    const lost = a === p.from ? !p.from.isConnected || p.from.matches(':disabled, [aria-disabled="true"]') : !a || a === document.body;
    const t = lost ? p.to() : null;
    if (t && t !== p.from) moveFocus(t);
  });
  return React.useCallback((from, to) => {
    if (activeIn(from) === from) pending.current = { from, to };
  }, []);
}
function useFocusBack(open, controlled, button, popup) {
  const pending = React.useRef(false);
  useIsoLayoutEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    const a = document.activeElement, b = button();
    if (!open && b && (!a || a === document.body || !!popup()?.contains(a))) moveFocus(b);
  });
  return (focus) => {
    if (!focus) return;
    if (controlled) pending.current = true;
    else {
      const b = button();
      if (b) moveFocus(b);
    }
  };
}
export {
  delegateFocus,
  useAutoFocus,
  useFocusBack,
  useFocusHandover,
  windowBlur
};
//# sourceMappingURL=focus.js.map
