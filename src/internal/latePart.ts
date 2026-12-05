import * as React from 'react';

/** A part a component draws only after a press, loaded as a chunk of its own (ADR-0027), which the host fetches
 *  ahead as soon as the person shows intent (the pointer over it, or focus in it) and waits for before it shows the
 *  popup, so the popup never opens empty. `Part` draws it: at once when it's loaded, otherwise through Suspense with
 *  no fallback (an app that sets `open` itself). Which of the two a mount uses stays fixed, so the part keeps its state.
 *  `warm` starts the fetch (a failed one is tried again next time); `whenReady` runs a callback once it's loaded,
 *  or at once when it already is, and also when the fetch fails, so a press still opens the popup (without the part). */
export function latePart<P extends object>(load: () => Promise<React.ComponentType<P>>) {
  let ready: React.ComponentType<P> | null = null;
  let pending: Promise<React.ComponentType<P>> | null = null;
  const fetch = () => (pending ||= load().then((c) => (ready = c), (e: unknown) => { pending = null; throw e; }));
  // A failed fetch draws nothing rather than throwing to the app's error boundary, and the next mount gets a new lazy
  // part that fetches again (React.lazy keeps a failure for good).
  const nothing = () => null;
  const lazy = () => React.lazy(() => fetch().then((c) => ({ default: c }), () => { Late = lazy(); return { default: nothing }; }));
  let Late = lazy();
  function Part(props: P) {
    const [Now] = React.useState(() => ready);
    const [Wait] = React.useState(() => Late);
    return Now ? React.createElement(Now, props) : React.createElement(React.Suspense, { fallback: null }, React.createElement(Wait, props));
  }
  const warm = () => { if (!ready) fetch().catch(() => {}); };
  const whenReady = (go: () => void) => { if (ready) go(); else fetch().then(go, go); };
  return { Part, warm, whenReady };
}
