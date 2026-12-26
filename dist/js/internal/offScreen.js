// src/internal/offScreen.ts
var seen;
function watchOffScreen(el) {
  if (!el || typeof IntersectionObserver === "undefined") return void 0;
  const all = seen ||= new IntersectionObserver(function(list) {
    for (const e of list) e.target.toggleAttribute("data-off-screen", !e.isIntersecting);
  });
  all.observe(el);
  return function() {
    all.unobserve(el);
  };
}
export {
  watchOffScreen
};
//# sourceMappingURL=offScreen.js.map
