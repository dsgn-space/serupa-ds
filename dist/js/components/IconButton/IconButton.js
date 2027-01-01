// src/components/IconButton/IconButton.tsx
import * as React from "react";
import { warnOnce } from "../../internal/warn.js";
import { cn } from "../../internal/cn.js";
import { ButtonBase } from "../Button/Button.js";
import { named } from "../../internal/component.js";
import { Tooltip } from "../Tooltip/Tooltip.js";
function IconButtonRender({ ref, ...props }) {
  const { icon, label, shape, hideTitle, className, ...rest } = props;
  const round = shape === "circle" || shape === "round";
  if (process.env.NODE_ENV !== "production" && shape === "round") warnOnce("shape-round", 'IconButton: shape="round" is now shape="circle", the name Avatar and Skeleton use. "round" goes in the next major release.', "shape-round:IconButton");
  const own = hideTitle || rest.title != null || rest["aria-describedby"] != null || rest["aria-labelledby"] != null;
  const name = label || rest["aria-label"];
  const button = /* @__PURE__ */ React.createElement(
    ButtonBase,
    {
      variant: "ghost",
      ...rest,
      "aria-label": name,
      "data-shape": round ? "round" : "square",
      ref,
      icon,
      className: cn("srp-icon-btn", round && "srp-icon-btn--round", className)
    }
  );
  return own || !name ? button : /* @__PURE__ */ React.createElement(Tooltip, { content: name, role: "label", disabled: !!rest.disabled }, button);
}
var IconButton = /* @__PURE__ */ named("IconButton", IconButtonRender);
export {
  IconButton
};
//# sourceMappingURL=IconButton.js.map
