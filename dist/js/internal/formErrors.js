"use client";

// src/internal/formErrors.ts
import * as React from "react";
import { useIsoLayoutEffect } from "./cn.js";
var FormErrorsContext = /* @__PURE__ */ React.createContext(null);
var FormSubmittingContext = /* @__PURE__ */ React.createContext(false);
var shown = (m) => m != null && m !== false && m !== "";
var own = (errors, name) => Object.prototype.hasOwnProperty.call(errors, name) ? errors[name] : void 0;
function useFormErrors(errors) {
  const [state, setState] = React.useState({ errors, cleared: /* @__PURE__ */ new Set(), version: 0 });
  if (state.errors !== errors) setState({ errors, cleared: /* @__PURE__ */ new Set(), version: state.version + 1 });
  const clear = React.useCallback((name) => {
    setState((s) => s.errors && shown(own(s.errors, name)) && !s.cleared.has(name) ? { ...s, cleared: new Set(s.cleared).add(name) } : s);
  }, []);
  const ids = React.useRef(/* @__PURE__ */ new Map());
  const errorsNow = React.useRef(errors);
  useIsoLayoutEffect(() => {
    errorsNow.current = errors;
  }, [errors]);
  const [placed, setPlaced] = React.useState(0);
  const place = React.useCallback((name, id) => {
    const m = ids.current, listed = () => {
      const e = errorsNow.current;
      return !!e && shown(own(e, name));
    };
    if (m.get(name) !== id) {
      m.set(name, id);
      if (listed()) setPlaced((n) => n + 1);
    }
    return () => {
      if (m.get(name) === id) {
        m.delete(name);
        if (listed()) setPlaced((n) => n + 1);
      }
    };
  }, []);
  const { errors: errs, cleared, version } = state;
  return React.useMemo(() => {
    const now = { errors: errs, cleared, version };
    const message = (name) => now.errors && !now.cleared.has(name) && shown(own(now.errors, name)) ? own(now.errors, name) : null;
    const list = () => Object.keys(now.errors || {}).filter((n) => shown(message(n))).map((n) => ({ name: n, field: ids.current.get(n) || n, message: message(n) }));
    return { message, clear, place, list, version: now.version, placed };
  }, [errs, cleared, version, placed, clear, place]);
}
export {
  FormErrorsContext,
  FormSubmittingContext,
  useFormErrors
};
//# sourceMappingURL=formErrors.js.map
