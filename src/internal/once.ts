import * as React from 'react';

/* Two guards that screens with a button to press share.

   React draws what a press changed only after the press's handler returns, and an app's answer can take longer: a
   second press before then would ask again. Button holds a press whose onClick returns a promise until it settles;
   a handler that hands the app a callback and returns nothing holds itself with usePressOnce. */

/** True while the component is on the page: an answer that comes after it has gone says and sets nothing. */
export function useAlive(): React.RefObject<boolean> {
  const alive = React.useRef(true);
  React.useEffect(function () {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  return alive;
}

/** Takes each press once: `take(key)` is true the first time, and false for the same key until `until` changes (the
 *  app's answer: the list without the row, the loading flag, a new onDismiss) or the press's task is over, so a later
 *  press the app left as it was (a load that failed, the same onDismiss for the next notice) asks again. */
export function usePressOnce(until: unknown): { take: (key?: string) => boolean } {
  const taken = React.useRef<Set<string>>(new Set());
  React.useEffect(function () { taken.current.clear(); }, [until]);
  const [press] = React.useState(() => ({
    take(key = '') {
      if (taken.current.has(key)) return false;
      taken.current.add(key);
      setTimeout(() => { taken.current.delete(key); }, 0);
      return true;
    },
  }));
  return press;
}
