// src/internal/clearButton.tsx
import * as React from "react";
import { cn } from "./cn.js";
import { fieldName } from "./fieldName.js";
import { useSettings } from "./provider.js";
import { Icon } from "../components/Icon/Icon.js";
import { en as words } from "../components/Input/labels.js";
import * as icons from "../material/builtin.js";
var never = () => () => {
};
function ClearButton({ field, className, tabStop, onClear }) {
  const sds = useSettings(words);
  const name = React.useSyncExternalStore(never, () => fieldName(field.current), () => "");
  return /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      tabIndex: tabStop ? void 0 : -1,
      className: cn("srp-input-action srp-input-action--icon srp-input-action--clear", className),
      "aria-label": sds.labels.clearValue(name),
      onMouseDown: (e) => e.preventDefault(),
      onClick: onClear
    },
    /* @__PURE__ */ React.createElement("span", { className: "srp-input-action__icon", "aria-hidden": true }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.Close }))
  );
}
function emptyNative(el) {
  const select = el.tagName === "SELECT", proto = select ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  const value = Object.getOwnPropertyDescriptor(proto, "value");
  if (value && value.set) value.set.call(el, "");
  else el.value = "";
  el.dispatchEvent(new Event("input", { bubbles: true }));
  if (select) el.dispatchEvent(new Event("change", { bubbles: true }));
}
export {
  ClearButton,
  emptyNative
};
//# sourceMappingURL=clearButton.js.map
