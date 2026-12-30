// src/components/Illustration/Illustration.tsx
import * as React from "react";
import { cn, oneOf, omit } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { Dots } from "../../internal/dots.js";
import { PICTURES } from "./pictures.js";
var NAMES = ["empty", "search", "error", "offline", "no-access", "success"];
function IllustrationRender({ ref, ...props }) {
  const rest = omit(props, { className: 1, name: 1, size: 1, label: 1 });
  const label = props.label?.trim();
  const name = oneOf(NAMES, props.name, "empty");
  const size = oneOf(["sm", "md", "lg"], props.size, "md");
  const a11y = label ? { role: "img", "aria-label": label } : props["aria-label"]?.trim() || props["aria-labelledby"]?.trim() ? { role: "img" } : { "aria-hidden": true };
  return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 80 60", width: "1em", height: "0.75em", focusable: "false", ...a11y, ...rest, ref, className: cn("srp-illustration", size !== "md" && "srp-illustration--" + size, props.className), "data-component": "illustration", "data-name": name }, /* @__PURE__ */ React.createElement(Dots, { rows: PICTURES[name] }));
}
var Illustration = /* @__PURE__ */ named("Illustration", IllustrationRender);
export {
  Illustration
};
//# sourceMappingURL=Illustration.js.map
