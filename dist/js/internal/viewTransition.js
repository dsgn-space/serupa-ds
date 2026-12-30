"use client";

// src/internal/viewTransition.ts
import { flushSync } from "react-dom";
function withViewTransition(update, options = {}) {
  const run = () => flushSync(update);
  if (typeof document === "undefined" || typeof document.startViewTransition !== "function") {
    run();
    return Promise.resolve();
  }
  let t;
  try {
    t = document.startViewTransition(options.types ? { update: run, types: options.types } : run);
  } catch {
    t = document.startViewTransition(run);
  }
  t.ready.catch(() => {
  });
  return t.finished.catch(() => {
  });
}
export {
  withViewTransition
};
//# sourceMappingURL=viewTransition.js.map
