// src/internal/latePart.ts
import * as React from "react";
function latePart(load) {
  let ready = null;
  let pending = null;
  const fetch = () => pending ||= load().then((c) => ready = c, (e) => {
    pending = null;
    throw e;
  });
  const nothing = () => null;
  const lazy2 = () => React.lazy(() => fetch().then((c) => ({ default: c }), () => {
    Late = lazy2();
    return { default: nothing };
  }));
  let Late = lazy2();
  function Part(props) {
    const [Now] = React.useState(() => ready);
    const [Wait] = React.useState(() => Late);
    return Now ? React.createElement(Now, props) : React.createElement(React.Suspense, { fallback: null }, React.createElement(Wait, props));
  }
  const warm = () => {
    if (!ready) fetch().catch(() => {
    });
  };
  const whenReady = (go) => {
    if (ready) go();
    else fetch().then(go, go);
  };
  return { Part, warm, whenReady };
}
export {
  latePart
};
//# sourceMappingURL=latePart.js.map
