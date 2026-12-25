'use client';
import * as React from 'react';
import { useIsoLayoutEffect } from './cn';

/* The errors of a whole form, by field name, as a server sends them after a submit (FormErrors). Each Field inside
   finds its own message by its control's name, and an ErrorSummary with no errors of its own lists them all. A field's
   message clears as soon as it's edited; a new errors object (the next submit) brings every message back. */
export interface FormErrorsValue {
  /** The message for a field name, unless it has been edited since the errors came. */
  message: (name: string) => React.ReactNode;
  /** The field with this name was edited: its message goes. */
  clear: (name: string) => void;
  /** A Field says which control id holds a name, so the summary's links go there. Returns the undo. */
  place: (name: string, id: string) => () => void;
  /** The messages still showing, each with the id of its control (or its name, when no Field holds it). */
  list: () => Array<{ name: string; field: string; message: React.ReactNode }>;
  /** Changes with each new errors object, so a summary takes focus for a new submit but not for a cleared message. */
  version: number;
  /** Changes when a field mounts or goes (FormErrors: one with a message showing), so the summary's links follow it. */
  placed?: number | undefined;
  /** Form only: the words a field shows while its answer is being checked ("Checking…"), or null. */
  checking?: ((name: string) => React.ReactNode) | undefined;
  /** Form only: the value a field starts with, from the form's defaultValues (or a restored draft). Undefined once
   *  the form has mounted, so a field added later (a new FieldList row) starts empty. */
  defaultValue?: ((name: string) => unknown) | undefined;
}
export const FormErrorsContext = /* @__PURE__ */ React.createContext<FormErrorsValue | null>(null);

/** True while a Form is sending: a submit Button inside shows loading, as it does for a React form action. */
export const FormSubmittingContext = /* @__PURE__ */ React.createContext(false);

const shown = (m: React.ReactNode) => m != null && m !== false && m !== '';
// A field's own message: a field named "toString" has none unless the errors give it one.
const own = (errors: Readonly<Record<string, React.ReactNode>>, name: string): React.ReactNode => (Object.prototype.hasOwnProperty.call(errors, name) ? errors[name] : undefined);

/** Holds a form's server errors for the Fields and ErrorSummary inside it. */
export function useFormErrors(errors: Readonly<Record<string, React.ReactNode>> | null | undefined): FormErrorsValue {
  // A new errors object is a new submit: every message shows again, and the version moves on.
  const [state, setState] = React.useState({ errors, cleared: new Set<string>(), version: 0 });
  if (state.errors !== errors) setState({ errors, cleared: new Set<string>(), version: state.version + 1 });
  const clear = React.useCallback((name: string) => {
    setState((s) => (s.errors && shown(own(s.errors, name)) && !s.cleared.has(name) ? { ...s, cleared: new Set(s.cleared).add(name) } : s));
  }, []);
  // Which control holds each name, for the summary's links. Kept in place, not in state: a thousand Fields mounting
  // each copied the whole map and drew every Field again, so mounting took time growing with the square of their
  // number. Only a name with a message in the summary draws it again (placed), once for all the Fields that mount together.
  const ids = React.useRef(new Map<string, string>());
  const errorsNow = React.useRef(errors);
  useIsoLayoutEffect(() => { errorsNow.current = errors; }, [errors]);
  const [placed, setPlaced] = React.useState(0);
  const place = React.useCallback((name: string, id: string) => {
    const m = ids.current, listed = () => { const e = errorsNow.current; return !!e && shown(own(e, name)); };
    if (m.get(name) !== id) { m.set(name, id); if (listed()) setPlaced((n) => n + 1); }
    return () => { if (m.get(name) === id) { m.delete(name); if (listed()) setPlaced((n) => n + 1); } };
  }, []);
  // A setState during render (above) renders again at once with the new state, before anything is shown.
  const { errors: errs, cleared, version } = state;
  return React.useMemo(() => {
    const now = { errors: errs, cleared, version };
    const message = (name: string) => (now.errors && !now.cleared.has(name) && shown(own(now.errors, name)) ? own(now.errors, name) : null);
    const list = () => Object.keys(now.errors || {}).filter((n) => shown(message(n))).map((n) => ({ name: n, field: ids.current.get(n) || n, message: message(n) }));
    return { message, clear, place, list, version: now.version, placed };
  }, [errs, cleared, version, placed, clear, place]);
}
