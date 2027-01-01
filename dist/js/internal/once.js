// src/internal/once.ts
import * as React from "react";
function useAlive() {
  const alive = React.useRef(true);
  React.useEffect(function() {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  return alive;
}
function usePressOnce(until) {
  const taken = React.useRef(/* @__PURE__ */ new Set());
  React.useEffect(function() {
    taken.current.clear();
  }, [until]);
  const [press] = React.useState(() => ({
    take(key = "") {
      if (taken.current.has(key)) return false;
      taken.current.add(key);
      setTimeout(() => {
        taken.current.delete(key);
      }, 0);
      return true;
    }
  }));
  return press;
}
export {
  useAlive,
  usePressOnce
};
//# sourceMappingURL=once.js.map
